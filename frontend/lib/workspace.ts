import type { ApiItem, ApiList } from "@/lib/api";

export type Tone = "indigo" | "teal" | "amber";
export const TONES: Tone[] = ["indigo", "teal", "amber"];

export type WorkspaceTask = {
  id: string;
  text: string;
  done: boolean;
  dueDate: string | null;
  position: number;
  createdAt: string;
};

export type WorkspaceList = {
  id: string;
  name: string;
  tone: Tone;
  items: WorkspaceTask[];
  shareToken: string | null;
  createdAt: string;
};

export type TaskFilter = "all" | "open" | "done";

function percent(value: number, total: number) {
  return total ? Math.round((value / total) * 100) : 0;
}

export function getListProgress(list: WorkspaceList) {
  const completed = list.items.filter((item) => item.done).length;
  const total = list.items.length;
  return {
    completed,
    total,
    outstanding: total - completed,
    percent: percent(completed, total),
  };
}

export function mapTask(item: ApiItem): WorkspaceTask {
  return {
    id: item.id,
    text: item.text,
    done: item.done,
    dueDate: item.due_date ?? null,
    position: item.position ?? 0,
    createdAt: item.created_at,
  };
}

export function toWorkspaceList(list: ApiList, items: ApiItem[]): WorkspaceList {
  return {
    id: list.id,
    name: list.name,
    tone: toneForId(list.id),
    items: items.map(mapTask),
    shareToken: list.share_token ?? null,
    createdAt: list.created_at,
  };
}

export function toneForId(id: string): Tone {
  let hash = 0;
  for (const char of id) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  }
  return TONES[hash % TONES.length];
}

export function filterTasks(items: WorkspaceTask[], filter: TaskFilter) {
  if (filter === "open") return items.filter((item) => !item.done);
  if (filter === "done") return items.filter((item) => item.done);
  return items;
}

export function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isOverdue(dueDate: string | null, done: boolean, today = dateKey()) {
  return Boolean(dueDate) && !done && dueDate! < today;
}

export function formatDueDate(dueDate: string) {
  const date = new Date(`${dueDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dueDate;
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
