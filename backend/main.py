import os
from typing import Annotated
from uuid import UUID
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer
from pydantic import BaseModel, StringConstraints
from supabase import create_client

load_dotenv()
db = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SECRET_KEY"])
app = FastAPI()
app.add_middleware(CORSMiddleware, allow_methods=["*"], allow_headers=["*"],
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:3000")])
bearer = HTTPBearer()
Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]

class ListBody(BaseModel):
    name: Text

class ItemBody(BaseModel):
    text: Text

class ItemUpdate(BaseModel):
    text: Text | None = None
    done: bool | None = None

def current_user(auth=Depends(bearer)):
    try:
        return db.auth.get_user(auth.credentials).user.id
    except Exception:
        raise HTTPException(401, "Please log in")

def own_list(list_id, user):
    r = db.table("lists").select("id").eq("id", str(list_id)).eq("user_id", user).execute()
    if not r.data:
        raise HTTPException(404, "List not found")

def own_item(item_id, user):
    r = db.table("items").select("list_id").eq("id", str(item_id)).execute()
    if not r.data:
        raise HTTPException(404, "Item not found")
    own_list(r.data[0]["list_id"], user)

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/lists")
def get_lists(user=Depends(current_user)):
    rows = db.table("lists").select("*, items(done)").eq("user_id", user).order("created_at").execute().data
    for row in rows:
        row["open_count"] = sum(not i["done"] for i in row.pop("items"))
    return rows

@app.post("/lists")
def add_list(body: ListBody, user=Depends(current_user)):
    return db.table("lists").insert({"name": body.name, "user_id": user}).execute().data[0]

@app.patch("/lists/{list_id}")
def rename_list(list_id: UUID, body: ListBody, user=Depends(current_user)):
    own_list(list_id, user)
    return db.table("lists").update({"name": body.name}).eq("id", str(list_id)).execute().data[0]

@app.delete("/lists/{list_id}")
def delete_list(list_id: UUID, user=Depends(current_user)):
    own_list(list_id, user)
    db.table("lists").delete().eq("id", str(list_id)).execute()
    return {"ok": True}

@app.get("/lists/{list_id}/items")
def get_items(list_id: UUID, user=Depends(current_user)):
    own_list(list_id, user)
    return db.table("items").select("*").eq("list_id", str(list_id)).order("created_at").execute().data

@app.post("/lists/{list_id}/items")
def add_item(list_id: UUID, body: ItemBody, user=Depends(current_user)):
    own_list(list_id, user)
    return db.table("items").insert({"text": body.text, "list_id": str(list_id)}).execute().data[0]

@app.patch("/items/{item_id}")
def update_item(item_id: UUID, body: ItemUpdate, user=Depends(current_user)):
    own_item(item_id, user)
    changes = body.model_dump(exclude_none=True)
    if not changes:
        raise HTTPException(400, "Nothing to update")
    return db.table("items").update(changes).eq("id", str(item_id)).execute().data[0]

@app.delete("/items/{item_id}")
def delete_item(item_id: UUID, user=Depends(current_user)):
    own_item(item_id, user)
    db.table("items").delete().eq("id", str(item_id)).execute()
    return {"ok": True}