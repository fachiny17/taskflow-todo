import os
from datetime import date
from typing import Annotated
from uuid import UUID, uuid4

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer
from pydantic import BaseModel, StringConstraints
from supabase import create_client

load_dotenv()
db = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SECRET_KEY"])


def cors_origins() -> list[str]:
    raw = os.getenv("FRONTEND_URL", "http://localhost:3000")
    origins = [origin.strip().rstrip("/") for origin in raw.split(",") if origin.strip()]
    return origins or ["http://localhost:3000"]


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_origins=cors_origins(),
)
bearer = HTTPBearer(auto_error=False)
Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]


class ListBody(BaseModel):
    name: Text


class ItemBody(BaseModel):
    text: Text
    due_date: date | None = None


class ItemUpdate(BaseModel):
    text: Text | None = None
    done: bool | None = None
    due_date: date | None = None


class ItemOrderBody(BaseModel):
    item_ids: list[UUID]


def current_user(auth=Depends(bearer)):
    if auth is None:
        raise HTTPException(401, "Please log in")
    try:
        return db.auth.get_user(auth.credentials).user.id
    except Exception:
        raise HTTPException(401, "Please log in")


def own_list(list_id, user):
    rows = (
        db.table("lists")
        .select("id")
        .eq("id", str(list_id))
        .eq("user_id", user)
        .execute()
        .data
    )
    if not rows:
        raise HTTPException(404, "List not found")


def own_item(item_id, user):
    rows = db.table("items").select("list_id").eq("id", str(item_id)).execute().data
    if not rows:
        raise HTTPException(404, "Item not found")
    own_list(rows[0]["list_id"], user)


def next_item_position(list_id) -> int:
    rows = (
        db.table("items")
        .select("position")
        .eq("list_id", str(list_id))
        .order("position", desc=True)
        .limit(1)
        .execute()
        .data
    )
    if rows and rows[0].get("position") is not None:
        return int(rows[0]["position"]) + 1
    return 0


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/lists")
def get_lists(user=Depends(current_user)):
    rows = (
        db.table("lists")
        .select("*, items(done)")
        .eq("user_id", user)
        .order("created_at")
        .execute()
        .data
    )
    for row in rows:
        row["open_count"] = sum(not item["done"] for item in row.pop("items"))
    return rows


@app.post("/lists")
def add_list(body: ListBody, user=Depends(current_user)):
    return db.table("lists").insert({"name": body.name, "user_id": user}).execute().data[0]


@app.patch("/lists/{list_id}")
def rename_list(list_id: UUID, body: ListBody, user=Depends(current_user)):
    own_list(list_id, user)
    return (
        db.table("lists")
        .update({"name": body.name})
        .eq("id", str(list_id))
        .eq("user_id", user)
        .execute()
        .data[0]
    )


@app.delete("/lists/{list_id}")
def delete_list(list_id: UUID, user=Depends(current_user)):
    own_list(list_id, user)
    db.table("lists").delete().eq("id", str(list_id)).eq("user_id", user).execute()
    return {"ok": True}


@app.get("/lists/{list_id}/items")
def get_items(list_id: UUID, user=Depends(current_user)):
    own_list(list_id, user)
    return (
        db.table("items")
        .select("*")
        .eq("list_id", str(list_id))
        .order("position")
        .order("created_at")
        .execute()
        .data
    )


@app.post("/lists/{list_id}/items/reorder")
def reorder_items(list_id: UUID, body: ItemOrderBody, user=Depends(current_user)):
    own_list(list_id, user)
    rows = db.table("items").select("id").eq("list_id", str(list_id)).execute().data
    existing = {row["id"] for row in rows}
    requested = [str(item_id) for item_id in body.item_ids]
    if len(requested) != len(set(requested)) or set(requested) != existing:
        raise HTTPException(400, "Send every item in this list exactly once")
    for position, item_id in enumerate(requested):
        (
            db.table("items")
            .update({"position": position})
            .eq("id", item_id)
            .eq("list_id", str(list_id))
            .execute()
        )
    return (
        db.table("items")
        .select("*")
        .eq("list_id", str(list_id))
        .order("position")
        .order("created_at")
        .execute()
        .data
    )


@app.post("/lists/{list_id}/items")
def add_item(list_id: UUID, body: ItemBody, user=Depends(current_user)):
    own_list(list_id, user)
    item = {
        "text": body.text,
        "list_id": str(list_id),
        "position": next_item_position(list_id),
    }
    if body.due_date is not None:
        item["due_date"] = body.due_date.isoformat()
    return db.table("items").insert(item).execute().data[0]


@app.patch("/items/{item_id}")
def update_item(item_id: UUID, body: ItemUpdate, user=Depends(current_user)):
    own_item(item_id, user)
    raw = body.model_dump(exclude_unset=True)
    changes = {key: value for key, value in raw.items() if key != "due_date" and value is not None}
    if "due_date" in raw:
        changes["due_date"] = raw["due_date"].isoformat() if raw["due_date"] else None
    if not changes:
        raise HTTPException(400, "Nothing to update")
    return db.table("items").update(changes).eq("id", str(item_id)).execute().data[0]


@app.delete("/items/{item_id}")
def delete_item(item_id: UUID, user=Depends(current_user)):
    own_item(item_id, user)
    db.table("items").delete().eq("id", str(item_id)).execute()
    return {"ok": True}


@app.post("/lists/{list_id}/share")
def share_list(list_id: UUID, user=Depends(current_user)):
    own_list(list_id, user)
    rows = db.table("lists").select("share_token").eq("id", str(list_id)).execute().data
    token = rows[0].get("share_token") if rows else None
    if not token:
        token = str(uuid4())
        (
            db.table("lists")
            .update({"share_token": token})
            .eq("id", str(list_id))
            .eq("user_id", user)
            .execute()
        )
    return {"share_token": token}


@app.delete("/lists/{list_id}/share")
def unshare_list(list_id: UUID, user=Depends(current_user)):
    own_list(list_id, user)
    (
        db.table("lists")
        .update({"share_token": None})
        .eq("id", str(list_id))
        .eq("user_id", user)
        .execute()
    )
    return {"ok": True}


@app.get("/shared/{token}")
def get_shared_list(token: UUID):
    rows = (
        db.table("lists")
        .select("id, name, created_at")
        .eq("share_token", str(token))
        .execute()
        .data
    )
    if not rows:
        raise HTTPException(404, "Shared list not found")
    list_row = rows[0]
    items = (
        db.table("items")
        .select("id, text, done, due_date, position, created_at")
        .eq("list_id", list_row["id"])
        .order("position")
        .order("created_at")
        .execute()
        .data
    )
    return {
        "name": list_row["name"],
        "created_at": list_row["created_at"],
        "items": items,
    }
