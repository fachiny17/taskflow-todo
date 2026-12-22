export type ApiList = {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  share_token?: string | null;
  open_count?: number;
};

export type ApiItem = {
  id: string;
  list_id: string;
  text: string;
  done: boolean;
  due_date: string | null;
  position: number;
  created_at: string;
};

export type ApiSharedList = {
  name: string;
  created_at: string;
  items: ApiItem[];
};

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");

function apiMessage(status: number, data: unknown): string {
  if (data && typeof data === "object" && "detail" in data) {
    const detail = (data as { detail: unknown }).detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0] as { msg?: unknown };
      if (typeof first?.msg === "string") return first.msg;
    }
  }

  if (status === 401) return "Your session has expired. Please log in again.";
  if (status === 404) return "That item could not be found.";
  if (status >= 500) return "The server had a problem. Please try again.";
  return "The request failed. Please try again.";
}

async function request<T>(
  path: string,
  options: { method?: string; token?: string; body?: unknown } = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method: options.method ?? "GET",
      headers: {
        ...(options.token ? { Authorization: "Bearer " + options.token } : {}),
        ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "Could not reach the API. Check your connection and try again.");
  }

  if (!response.ok) {
    let data: unknown = null;
    try {
      data = await response.json();
    } catch {
      // Keep the fallback message when the response is not JSON.
    }
    throw new ApiError(response.status, apiMessage(response.status, data));
  }

  return (await response.json()) as T;
}

export const api = {
  getLists(token: string) {
    return request<ApiList[]>("/lists", { token });
  },

  createList(token: string, name: string) {
    return request<ApiList>("/lists", {
      method: "POST",
      token,
      body: { name },
    });
  },

  renameList(token: string, listId: string, name: string) {
    return request<ApiList>("/lists/" + encodeURIComponent(listId), {
      method: "PATCH",
      token,
      body: { name },
    });
  },

  deleteList(token: string, listId: string) {
    return request<{ ok: boolean }>("/lists/" + encodeURIComponent(listId), {
      method: "DELETE",
      token,
    });
  },

  getItems(token: string, listId: string) {
    return request<ApiItem[]>("/lists/" + encodeURIComponent(listId) + "/items", { token });
  },

  createItem(token: string, listId: string, text: string, dueDate: string | null) {
    return request<ApiItem>("/lists/" + encodeURIComponent(listId) + "/items", {
      method: "POST",
      token,
      body: dueDate ? { text, due_date: dueDate } : { text },
    });
  },

  updateItem(
    token: string,
    itemId: string,
    changes: { text?: string; done?: boolean; dueDate?: string | null },
  ) {
    const body: Record<string, unknown> = {};
    if (changes.text !== undefined) body.text = changes.text;
    if (changes.done !== undefined) body.done = changes.done;
    if (changes.dueDate !== undefined) body.due_date = changes.dueDate;

    return request<ApiItem>("/items/" + encodeURIComponent(itemId), {
      method: "PATCH",
      token,
      body,
    });
  },

  deleteItem(token: string, itemId: string) {
    return request<{ ok: boolean }>("/items/" + encodeURIComponent(itemId), {
      method: "DELETE",
      token,
    });
  },

  reorderItems(token: string, listId: string, itemIds: string[]) {
    return request<ApiItem[]>("/lists/" + encodeURIComponent(listId) + "/items/reorder", {
      method: "POST",
      token,
      body: { item_ids: itemIds },
    });
  },

  shareList(token: string, listId: string) {
    return request<{ share_token: string }>("/lists/" + encodeURIComponent(listId) + "/share", {
      method: "POST",
      token,
    });
  },

  unshareList(token: string, listId: string) {
    return request<{ ok: boolean }>("/lists/" + encodeURIComponent(listId) + "/share", {
      method: "DELETE",
      token,
    });
  },

  getSharedList(token: string) {
    return request<ApiSharedList>("/shared/" + encodeURIComponent(token));
  },
};

export function getApiUrl() {
  return API_URL;
}
