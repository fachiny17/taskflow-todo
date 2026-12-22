import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

// Compile the TypeScript module in memory so tests also run on Node 20.
const source = await readFile(new URL("../lib/workspace-api.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const moduleUrl = "data:text/javascript;base64," + Buffer.from(compiled).toString("base64");
const { createWorkspaceApi, WorkspaceApiError } = await import(moduleUrl);

function mockApi(responses) {
  const calls = [];
  const api = createWorkspaceApi("https://example.invalid/", async (url, options = {}) => {
    calls.push({ url, ...options });
    const response = responses.shift();
    if (!response) throw new Error("Unexpected request");
    return Response.json(response.body, { status: response.status ?? 200 });
  });
  return { api, calls };
}

test("loads lists and their tasks", async () => {
  const { api, calls } = mockApi([
    { body: [{ id: "list-1", name: "Planning", open_count: 1 }] },
    { body: [{ id: "task-1", text: "Draft", done: false }] },
  ]);
  const controller = new AbortController();
  assert.deepEqual(await api.load(controller.signal), [{
    id: "list-1", name: "Planning", tone: "indigo",
    items: [{ id: "task-1", text: "Draft", done: false }],
  }]);
  assert.deepEqual(calls.map((call) => call.url), [
    "https://example.invalid/lists",
    "https://example.invalid/lists/list-1/items",
  ]);
  assert.equal(calls[0].signal, controller.signal);
});

test("sends list and task changes using the documented methods", async () => {
  const list = { id: "list-1", name: "Planning" };
  const task = { id: "task-1", text: "Draft", done: false };
  const { api, calls } = mockApi([
    { body: list }, { body: { ...list, name: "Launch" } },
    { body: task }, { body: { ...task, done: true } },
    { body: { ok: true } }, { body: { ok: true } },
  ]);
  assert.equal((await api.createList("Planning", "teal")).tone, "teal");
  assert.equal((await api.renameList("list-1", "Launch", "teal")).name, "Launch");
  assert.equal((await api.createTask("list-1", "Draft")).id, "task-1");
  assert.equal((await api.updateTask("task-1", { done: true })).done, true);
  await api.deleteTask("task-1");
  await api.deleteList("list-1");
  assert.deepEqual(calls.map((call) => [call.method, call.url]), [
    ["POST", "https://example.invalid/lists"],
    ["PATCH", "https://example.invalid/lists/list-1"],
    ["POST", "https://example.invalid/lists/list-1/items"],
    ["PATCH", "https://example.invalid/items/task-1"],
    ["DELETE", "https://example.invalid/items/task-1"],
    ["DELETE", "https://example.invalid/lists/list-1"],
  ]);
  assert.deepEqual(JSON.parse(calls[3].body), { done: true });
});

test("reports failed requests and rejects unexpected response shapes", async () => {
  const failed = mockApi([{ status: 401, body: { detail: "Please log in" } }]);
  await assert.rejects(failed.api.load(), (error) =>
    error instanceof WorkspaceApiError && error.status === 401
  );
  const malformed = mockApi([{ body: [{ name: "Missing ID" }] }]);
  await assert.rejects(malformed.api.load(), /Unexpected list response/);
});
