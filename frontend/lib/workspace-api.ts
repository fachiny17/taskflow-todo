import type { WorkspaceList, WorkspaceTask } from "./preview-workspace";

type JsonRecord = Record<string, unknown>;
type ListTone = WorkspaceList["tone"];

const tones: ListTone[] = ["indigo", "teal", "amber"];

export function listTone(index: number): ListTone {
  return tones[index % tones.length];
}

function record(value: unknown): JsonRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Unexpected API response.");
  }
  return value as JsonRecord;
}

function readList(value: unknown, tone: ListTone): WorkspaceList {
  const row = record(value);
  if (typeof row.id !== "string" || typeof row.name !== "string") {
    throw new Error("Unexpected list response.");
  }
  return { id: row.id, name: row.name, tone, items: [] };
}

function readTask(value: unknown): WorkspaceTask {
  const row = record(value);
  if (typeof row.id !== "string" || typeof row.text !== "string" || typeof row.done !== "boolean") {
    throw new Error("Unexpected task response.");
  }
  return { id: row.id, text: row.text, done: row.done };
}

export class WorkspaceApiError extends Error {
  readonly status: number;

  constructor(status: number) {
    super("Workspace request failed.");
    this.name = "WorkspaceApiError";
    this.status = status;
  }
}

export function createWorkspaceApi(baseUrl: string, fetcher: typeof fetch = fetch) {
  const base = baseUrl.trim().replace(/\/+$/, "");

  async function request(path: string, options: RequestInit = {}): Promise<unknown> {
    const response = await fetcher(base + path, options);
    if (!response.ok) throw new WorkspaceApiError(response.status);
    if (response.status === 204) return null;
    return response.json();
  }

  function json(method: "POST" | "PATCH", body: object): RequestInit {
    return {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    };
  }

  function pathId(id: string) {
    return encodeURIComponent(id);
  }

  return {
    async load(signal?: AbortSignal): Promise<WorkspaceList[]> {
      const result = await request("/lists", { signal });
      if (!Array.isArray(result)) throw new Error("Unexpected lists response.");
      const lists = result.map((row, index) => readList(row, listTone(index)));
      return Promise.all(lists.map(async (list) => {
        const items = await request("/lists/" + pathId(list.id) + "/items", { signal });
        if (!Array.isArray(items)) throw new Error("Unexpected tasks response.");
        return { ...list, items: items.map(readTask) };
      }));
    },
    async createList(name: string, tone: ListTone) {
      return readList(await request("/lists", json("POST", { name })), tone);
    },
    async renameList(id: string, name: string, tone: ListTone) {
      return readList(await request("/lists/" + pathId(id), json("PATCH", { name })), tone);
    },
    async deleteList(id: string) {
      await request("/lists/" + pathId(id), { method: "DELETE" });
    },
    async createTask(listId: string, text: string) {
      return readTask(await request("/lists/" + pathId(listId) + "/items", json("POST", { text })));
    },
    async updateTask(id: string, changes: { text?: string; done?: boolean }) {
      return readTask(await request("/items/" + pathId(id), json("PATCH", changes)));
    },
    async deleteTask(id: string) {
      await request("/items/" + pathId(id), { method: "DELETE" });
    },
  };
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
export const workspaceApi = apiUrl ? createWorkspaceApi(apiUrl) : null;
