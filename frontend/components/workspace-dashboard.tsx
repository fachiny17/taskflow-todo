"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  GripVertical,
  Layers3,
  LayoutDashboard,
  ListTodo,
  LoaderCircle,
  LogOut,
  Menu,
  Palette,
  Pencil,
  Plus,
  Rocket,
  Share2,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { FeedbackToast, type FeedbackNotice } from "@/components/feedback-toast";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ListDialog } from "@/components/list-dialog";
import { ShareDialog } from "@/components/share-dialog";
import { TaskDialog } from "@/components/task-dialog";
import { TaskRow, type TaskActions } from "@/components/task-row";
import { TaskflowMark } from "@/components/taskflow-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { api, ApiError } from "@/lib/api";
import {
  errorMessage,
  filterTasks,
  getListProgress,
  mapTask,
  toWorkspaceList,
  type TaskFilter,
  type WorkspaceList,
  type WorkspaceTask,
} from "@/lib/workspace";
import styles from "./workspace-dashboard.module.css";

const listIcons: Record<WorkspaceList["tone"], LucideIcon> = {
  indigo: Rocket,
  teal: Palette,
  amber: BriefcaseBusiness,
};

function listHref(id: string) {
  return "#list/" + encodeURIComponent(id);
}

function ListIcon({ list }: { list: WorkspaceList }) {
  const Icon = listIcons[list.tone];
  return (
    <span className={styles.listIcon + " " + styles[list.tone]} aria-hidden="true">
      <Icon size={20} strokeWidth={1.9} />
    </span>
  );
}

function ProgressBar({ list }: { list: WorkspaceList }) {
  const { completed, total, percent } = getListProgress(list);
  return (
    <div className={styles.progressGroup}>
      <div className={styles.progressLabels}>
        <span>Progress</span>
        <strong>{completed} of {total} complete</strong>
      </div>
      <div
        className={styles.progressTrack}
        role="progressbar"
        aria-label={list.name + " progress"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <span className={styles[list.tone]} style={{ width: percent + "%" }} />
      </div>
    </div>
  );
}

function ListCard({ list }: { list: WorkspaceList }) {
  const { outstanding, total } = getListProgress(list);
  return (
    <a className={styles.listCard} href={listHref(list.id)}>
      <div className={styles.cardTop}>
        <ListIcon list={list} />
        <ArrowUpRight className={styles.cardArrow} size={19} aria-hidden="true" />
      </div>
      <h3>{list.name}</h3>
      <p className={styles.cardDescription}>
        {outstanding} outstanding · {total} total
      </p>
      <ProgressBar list={list} />
    </a>
  );
}

function Overview({ lists, onCreate, taskActions }: {
  lists: WorkspaceList[];
  onCreate: () => void;
  taskActions: TaskActions;
}) {
  const progress = lists.map(getListProgress);
  const outstanding = progress.reduce((sum, list) => sum + list.outstanding, 0);
  const completed = progress.reduce((sum, list) => sum + list.completed, 0);
  const stats = [
    { label: "Outstanding tasks", value: outstanding, icon: ListTodo, tone: "indigo" },
    { label: "Completed tasks", value: completed, icon: CircleCheck, tone: "teal" },
    { label: "Task lists", value: lists.length, icon: Layers3, tone: "amber" },
  ] as const;
  const taskPreview = Array.from(
    { length: Math.max(0, ...lists.map((list) => list.items.length)) },
    (_, index) => lists.flatMap((list) => {
      const task = list.items[index];
      return task ? [{ task, list }] : [];
    }),
  ).flat().slice(0, 5);

  return (
    <>
      <div className={styles.heading}>
        <p className={styles.eyebrow}>Your workspace</p>
        <h1>Workspace overview</h1>
        <p>Track progress across your lists and tasks.</p>
      </div>

      <section className={styles.statsGrid} aria-label="Workspace statistics">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <article className={styles.statCard} key={label}>
            <span className={styles.statIcon + " " + styles[tone]} aria-hidden="true">
              <Icon size={22} strokeWidth={1.9} />
            </span>
            <div>
              <p className={styles.statLabel}>{label}</p>
              <p className={styles.statValue}>{value}</p>
            </div>
          </article>
        ))}
      </section>

      <section className={styles.section} aria-labelledby="lists-heading">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="lists-heading">Task lists</h2>
            <p>Choose a list to view its tasks.</p>
          </div>
          <div className={styles.sectionActions}>
            <span className={styles.sectionCount}>{lists.length} {lists.length === 1 ? "list" : "lists"}</span>
            <button className={styles.primaryButton} type="button" onClick={onCreate}>
              <Plus size={17} aria-hidden="true" /> New list
            </button>
          </div>
        </div>
        {lists.length ? (
          <div className={styles.listGrid}>
            {lists.map((list) => <ListCard list={list} key={list.id} />)}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <p>No lists yet. Create a list to start organizing tasks.</p>
            <button className={styles.secondaryButton} type="button" onClick={onCreate}>
              <Plus size={16} aria-hidden="true" /> Create your first list
            </button>
          </div>
        )}
      </section>

      <section className={styles.section} aria-labelledby="tasks-heading">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="tasks-heading">Tasks at a glance</h2>
            <p>A selection of tasks across your lists.</p>
          </div>
        </div>
        {taskPreview.length ? (
          <ul className={styles.taskPanel}>
            {taskPreview.map(({ task, list }) => (
              <TaskRow task={task} list={list} actions={taskActions} key={task.id} />
            ))}
          </ul>
        ) : (
          <p className={styles.emptyState}>Tasks will appear here when lists contain tasks.</p>
        )}
      </section>
    </>
  );
}

function SortableTaskRow({
  task,
  list,
  actions,
}: {
  task: WorkspaceTask;
  list: WorkspaceList;
  actions: TaskActions;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  return (
    <TaskRow
      task={task}
      list={list}
      actions={actions}
      showListName={false}
      rowRef={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      isDragging={isDragging}
      dragHandle={
        <button
          type="button"
          className={styles.dragHandle}
          aria-label={"Reorder task: " + task.text}
          title="Drag to reorder, or focus and use the arrow keys"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={16} aria-hidden="true" />
        </button>
      }
    />
  );
}

function SortableTaskList({
  list,
  items,
  actions,
  onReorder,
}: {
  list: WorkspaceList;
  items: WorkspaceTask[];
  actions: TaskActions;
  onReorder: (itemIds: string[]) => Promise<void>;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    void onReorder(arrayMove(items, oldIndex, newIndex).map((item) => item.id));
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext
        items={items.map((item) => item.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className={styles.taskPanel}>
          {items.map((task) => (
            <SortableTaskRow task={task} list={list} actions={actions} key={task.id} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function ListDetails({
  list,
  onRename,
  onDelete,
  onAddTask,
  onShare,
  onClearCompleted,
  onReorder,
  taskActions,
}: {
  list: WorkspaceList;
  onRename: () => void;
  onDelete: () => void;
  onAddTask: () => void;
  onShare: () => void;
  onClearCompleted: () => Promise<void>;
  onReorder: (itemIds: string[]) => Promise<void>;
  taskActions: TaskActions;
}) {
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [nameExpanded, setNameExpanded] = useState(false);
  const { outstanding, total } = getListProgress(list);
  const completed = Math.max(0, total - outstanding);
  const visibleItems = filterTasks(list.items, filter);
  const emptyMessage =
    filter === "open"
      ? "No open tasks — everything is complete."
      : filter === "done"
        ? "No completed tasks yet."
        : "This list has no tasks yet.";

  return (
    <>
      <a className={styles.backLink} href="#overview">
        <ArrowLeft size={16} aria-hidden="true" /> Back to overview
      </a>
      <div className={styles.heading}>
        <p className={styles.eyebrow}>Task list</p>
        <h1
          id="list-detail-title"
          className={list.name.length > 35 && !nameExpanded ? styles.collapsedName : undefined}
        >
          {list.name}
        </h1>
        {list.name.length > 35 && (
          <button
            className={styles.nameToggle}
            type="button"
            aria-expanded={nameExpanded}
            aria-controls="list-detail-title"
            onClick={() => setNameExpanded(!nameExpanded)}
          >
            {nameExpanded ? "Show less" : "Show full name"}
          </button>
        )}
        <p>{outstanding} outstanding · {total} total tasks</p>
      </div>
      <div className={styles.detailActions}>
        <button className={styles.secondaryButton} type="button" onClick={onRename}>
          <Pencil size={16} aria-hidden="true" /> Rename
        </button>
        <button className={styles.secondaryButton} type="button" onClick={onShare}>
          <Share2 size={16} aria-hidden="true" /> Share
        </button>
        <button className={styles.deleteButton} type="button" onClick={onDelete}>
          <Trash2 size={16} aria-hidden="true" /> Delete
        </button>
      </div>
      <div className={styles.detailProgress}>
        <ListIcon list={list} />
        <ProgressBar list={list} />
      </div>
      <section className={styles.section} aria-labelledby="list-tasks-heading">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="list-tasks-heading">Tasks</h2>
            <p>Tasks in this list.</p>
          </div>
          <button className={styles.primaryButton} type="button" onClick={onAddTask}>
            <Plus size={17} aria-hidden="true" /> Add task
          </button>
        </div>

        <div className={styles.taskToolbar}>
          <div className={styles.filters} role="group" aria-label="Filter tasks">
            <button
              type="button"
              className={styles.filterButton + (filter === "all" ? " " + styles.filterButtonActive : "")}
              aria-pressed={filter === "all"}
              onClick={() => setFilter("all")}
            >
              All <span className={styles.filterCount}>{total}</span>
            </button>
            <button
              type="button"
              className={styles.filterButton + (filter === "open" ? " " + styles.filterButtonActive : "")}
              aria-pressed={filter === "open"}
              onClick={() => setFilter("open")}
            >
              Open <span className={styles.filterCount}>{outstanding}</span>
            </button>
            <button
              type="button"
              className={styles.filterButton + (filter === "done" ? " " + styles.filterButtonActive : "")}
              aria-pressed={filter === "done"}
              onClick={() => setFilter("done")}
            >
              Done <span className={styles.filterCount}>{completed}</span>
            </button>
          </div>
          {completed > 0 && (
            <button
              className={styles.clearCompleted}
              type="button"
              onClick={() => setShowClearDialog(true)}
            >
              Clear completed
            </button>
          )}
        </div>
        {filter !== "all" && list.items.length > 1 && (
          <p className={styles.reorderHint}>Clear the filter to drag and reorder tasks.</p>
        )}

        {list.items.length === 0 ? (
          <p className={styles.emptyState}>{emptyMessage}</p>
        ) : visibleItems.length === 0 ? (
          <p className={styles.emptyState}>{emptyMessage}</p>
        ) : filter === "all" && list.items.length > 1 ? (
          <SortableTaskList list={list} items={list.items} actions={taskActions} onReorder={onReorder} />
        ) : (
          <ul className={styles.taskPanel}>
            {visibleItems.map((task) => (
              <TaskRow
                task={task}
                list={list}
                actions={taskActions}
                showListName={false}
                key={task.id}
              />
            ))}
          </ul>
        )}
      </section>

      {showClearDialog && (
        <ConfirmDialog
          title="Clear completed tasks?"
          description={
            "This permanently deletes " +
            completed +
            " completed task" +
            (completed === 1 ? "" : "s") +
            " from “" +
            list.name +
            "”."
          }
          confirmLabel="Clear completed"
          onClose={() => setShowClearDialog(false)}
          onConfirm={async () => {
            await onClearCompleted();
            setShowClearDialog(false);
          }}
        />
      )}
    </>
  );
}

function WorkspaceStatus({
  status,
  message,
  onRetry,
}: {
  status: "loading" | "error";
  message: string;
  onRetry: () => void;
}) {
  if (status === "loading") {
    return (
      <div className={styles.statusPanel} role="status" aria-live="polite">
        <LoaderCircle className={styles.spinnerIcon} size={28} aria-hidden="true" />
        <h2>Loading your workspace</h2>
        <p>Fetching your lists and tasks…</p>
      </div>
    );
  }

  return (
    <div className={styles.statusPanel} role="alert">
      <CircleAlert className={styles.statusErrorIcon} size={28} aria-hidden="true" />
      <h2>We couldn’t load your workspace</h2>
      <p>{message}</p>
      <div className={styles.statusActions}>
        <button className={styles.primaryButton} type="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    </div>
  );
}

type TaskDialogState =
  | { mode: "create"; listId: string }
  | { mode: "edit" | "delete"; listId: string; taskId: string };

type ListDialogState =
  | { mode: "create" }
  | { mode: "rename" | "delete"; listId: string };

type NotifyOptions = {
  tone?: "success" | "error";
  action?: FeedbackNotice["action"];
};

export function WorkspaceDashboard() {
  const { session, signOut } = useAuth();
  const router = useRouter();
  const [lists, setLists] = useState<WorkspaceList[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<ListDialogState | null>(null);
  const [taskDialog, setTaskDialog] = useState<TaskDialogState | null>(null);
  const [shareListId, setShareListId] = useState<string | null>(null);
  const [notice, setNotice] = useState<FeedbackNotice | null>(null);
  const nextNoticeId = useRef(1);
  const dismissNotice = useCallback(() => setNotice(null), []);
  const [signingOut, setSigningOut] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pendingToggles = useRef(new Set<string>());

  const selectedList = lists.find((list) => list.id === selectedId);
  const dialogList = dialog && dialog.mode !== "create"
    ? lists.find((list) => list.id === dialog.listId)
    : undefined;
  const taskDialogList = taskDialog ? lists.find((list) => list.id === taskDialog.listId) : undefined;
  const taskDialogTask = taskDialog && taskDialog.mode !== "create"
    ? taskDialogList?.items.find((task) => task.id === taskDialog.taskId)
    : undefined;
  const shareList = shareListId ? lists.find((list) => list.id === shareListId) : undefined;
  const accountEmail = session?.user.email ?? "Your account";

  function notify(message: string, options?: NotifyOptions) {
    setNotice({
      id: nextNoticeId.current++,
      message,
      tone: options?.tone,
      action: options?.action,
    });
  }

  useEffect(() => {
    const currentSession = session;
    if (!currentSession) return;
    let active = true;

    async function loadWorkspace() {
      try {
        const token = currentSession?.access_token;
        if (!token) return;
        const summaries = await api.getLists(token);
        const detailed = await Promise.all(
          summaries.map(async (list) => {
            const items = await api.getItems(token, list.id);
            return toWorkspaceList(list, items);
          }),
        );
        if (!active) return;
        setLists(detailed);
        setLoadError("");
        setStatus("ready");
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          await signOut();
          router.replace("/login");
          return;
        }
        setLoadError(errorMessage(error));
        setStatus("error");
      }
    }

    void loadWorkspace();
    return () => {
      active = false;
    };
  }, [session, reloadKey, signOut, router]);

  async function withToken<T>(action: (token: string) => Promise<T>): Promise<T> {
    if (!session) throw new ApiError(401, "Please log in.");
    try {
      return await action(session.access_token);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await signOut();
        router.replace("/login");
      }
      throw error;
    }
  }

  function updateTaskItems(listId: string, update: (items: WorkspaceTask[]) => WorkspaceTask[]) {
    setLists((current) => current.map((list) =>
      list.id === listId ? { ...list, items: update(list.items) } : list
    ));
  }

  const taskActions: TaskActions = {
    onToggle(listId, taskId) {
      void toggleTask(listId, taskId);
    },
    onEdit(listId, taskId) {
      setTaskDialog({ mode: "edit", listId, taskId });
    },
    onDelete(listId, taskId) {
      setTaskDialog({ mode: "delete", listId, taskId });
    },
  };

  async function toggleTask(listId: string, taskId: string) {
    if (pendingToggles.current.has(taskId)) return;
    const list = lists.find((item) => item.id === listId);
    const task = list?.items.find((item) => item.id === taskId);
    if (!task) return;

    pendingToggles.current.add(taskId);
    const nextDone = !task.done;
    updateTaskItems(listId, (items) => items.map((item) =>
      item.id === taskId ? { ...item, done: nextDone } : item
    ));
    try {
      const updated = await withToken((token) => api.updateItem(token, taskId, { done: nextDone }));
      updateTaskItems(listId, (items) => items.map((item) =>
        item.id === taskId ? mapTask(updated) : item
      ));
      notify(nextDone ? "Task marked complete." : "Task marked outstanding.");
    } catch (error) {
      updateTaskItems(listId, (items) => items.map((item) =>
        item.id === taskId ? { ...item, done: task.done } : item
      ));
      if (!(error instanceof ApiError && error.status === 401)) {
        notify(errorMessage(error), { tone: "error" });
      }
    } finally {
      pendingToggles.current.delete(taskId);
    }
  }

  async function saveTask(text: string, dueDate: string | null) {
    if (!taskDialog || taskDialog.mode === "delete") return;
    if (taskDialog.mode === "create") {
      const created = await withToken((token) =>
        api.createItem(token, taskDialog.listId, text, dueDate)
      );
      updateTaskItems(taskDialog.listId, (items) => [...items, mapTask(created)]);
      notify("Task added.");
    } else {
      const taskId = taskDialog.taskId;
      const updated = await withToken((token) =>
        api.updateItem(token, taskId, { text, dueDate })
      );
      updateTaskItems(taskDialog.listId, (items) => items.map((item) =>
        item.id === taskId ? mapTask(updated) : item
      ));
      notify("Task updated.");
    }
    setTaskDialog(null);
  }

  async function restoreTask(listId: string, task: WorkspaceTask) {
    try {
      let created = await withToken((token) =>
        api.createItem(token, listId, task.text, task.dueDate)
      );
      if (task.done) {
        created = await withToken((token) => api.updateItem(token, created.id, { done: true }));
      }
      updateTaskItems(listId, (items) => [...items, mapTask(created)]);
      notify("Task restored.");
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        notify(errorMessage(error), { tone: "error" });
      }
    }
  }

  async function restoreList(deleted: WorkspaceList) {
    let createdListId: string | null = null;
    try {
      const list = await withToken((token) => api.createList(token, deleted.name));
      createdListId = list.id;
      for (const item of deleted.items) {
        const createdItem = await withToken((token) =>
          api.createItem(token, list.id, item.text, item.dueDate)
        );
        if (item.done) {
          await withToken((token) => api.updateItem(token, createdItem.id, { done: true }));
        }
      }
      const items = await withToken((token) => api.getItems(token, list.id));
      setLists((current) => {
        if (current.some((existing) => existing.id === list.id)) return current;
        return [...current, toWorkspaceList(list, items)];
      });
      notify("List restored.");
    } catch (error) {
      if (createdListId) {
        try {
          await withToken((token) => api.deleteList(token, createdListId as string));
        } catch {
          // The API may already have removed the half-restored list.
        }
      }
      if (!(error instanceof ApiError && error.status === 401)) {
        notify(errorMessage(error), { tone: "error" });
      }
    }
  }

  async function deleteTask() {
    if (!taskDialog || taskDialog.mode !== "delete") return;
    const { listId, taskId } = taskDialog;
    const task = lists.find((list) => list.id === listId)?.items.find((item) => item.id === taskId);
    if (!task) return;
    await withToken((token) => api.deleteItem(token, taskId));
    updateTaskItems(listId, (items) => items.filter((item) => item.id !== taskId));
    setTaskDialog(null);
    notify("Task deleted.", {
      action: {
        label: "Undo",
        run() {
          setNotice(null);
          void restoreTask(listId, task);
        },
      },
    });
  }

  async function saveList(name: string) {
    if (!dialog || dialog.mode === "delete") return;
    if (dialog.mode === "create") {
      const created = await withToken((token) => api.createList(token, name));
      const list = toWorkspaceList(created, []);
      setLists((current) => [...current, list]);
      setSelectedId(list.id);
      window.location.hash = listHref(list.id);
      notify("List created.");
    } else {
      const listId = dialog.listId;
      const updated = await withToken((token) => api.renameList(token, listId, name));
      setLists((current) => current.map((list) =>
        list.id === listId ? { ...list, name: updated.name } : list
      ));
      notify("List renamed.");
    }
    setDialog(null);
  }

  async function deleteList() {
    if (!dialog || dialog.mode !== "delete") return;
    const listId = dialog.listId;
    const deleted = lists.find((list) => list.id === listId);
    if (!deleted) return;
    await withToken((token) => api.deleteList(token, listId));
    setLists((current) => current.filter((list) => list.id !== listId));
    if (selectedId === listId) {
      setSelectedId(null);
      window.location.hash = "overview";
    }
    setDialog(null);
    notify("List deleted.", {
      action: {
        label: "Undo",
        run() {
          setNotice(null);
          void restoreList(deleted);
        },
      },
    });
  }

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
      router.replace("/login");
    } catch (error) {
      notify(errorMessage(error), { tone: "error" });
      setSigningOut(false);
    }
  }

  async function reorderTasks(listId: string, orderedIds: string[]) {
    const list = lists.find((item) => item.id === listId);
    if (!list) return;
    const previousItems = list.items;
    if (orderedIds.length !== previousItems.length) return;
    const byId = new Map(previousItems.map((item) => [item.id, item]));
    const next = orderedIds
      .map((id) => byId.get(id))
      .filter((item): item is WorkspaceTask => Boolean(item));
    if (next.length !== previousItems.length) return;

    updateTaskItems(listId, () => next.map((task, index) => ({ ...task, position: index })));
    try {
      const saved = await withToken((token) => api.reorderItems(token, listId, orderedIds));
      updateTaskItems(listId, () => saved.map(mapTask));
    } catch (error) {
      updateTaskItems(listId, () => previousItems);
      if (!(error instanceof ApiError && error.status === 401)) {
        notify(errorMessage(error), { tone: "error" });
      }
    }
  }

  async function clearCompleted(listId: string) {
    const list = lists.find((item) => item.id === listId);
    const completed = list?.items.filter((item) => item.done) ?? [];
    if (!completed.length) return;

    const deleted = new Set<string>();
    try {
      for (const task of completed) {
        await withToken((token) => api.deleteItem(token, task.id));
        deleted.add(task.id);
      }
    } catch (error) {
      if (deleted.size) {
        updateTaskItems(listId, (items) => items.filter((item) => !deleted.has(item.id)));
      }
      throw error;
    }

    updateTaskItems(listId, (items) => items.filter((item) => !deleted.has(item.id)));
    notify("Cleared " + deleted.size + " completed task" + (deleted.size === 1 ? "." : "s."));
  }

  async function createShare(listId: string) {
    const result = await withToken((token) => api.shareList(token, listId));
    setLists((current) => current.map((list) =>
      list.id === listId ? { ...list, shareToken: result.share_token } : list
    ));
    return result.share_token;
  }

  async function revokeShare(listId: string) {
    await withToken((token) => api.unshareList(token, listId));
    setLists((current) => current.map((list) =>
      list.id === listId ? { ...list, shareToken: null } : list
    ));
    notify("Sharing stopped.");
  }

  function retryLoad() {
    setStatus("loading");
    setLoadError("");
    setReloadKey((key) => key + 1);
  }

  useEffect(() => {
    function syncLocation() {
      const hash = window.location.hash;
      let id: string | null = null;
      if (hash.startsWith("#list/")) {
        try {
          id = decodeURIComponent(hash.slice(6));
        } catch {
          id = null;
        }
      }
      setSelectedId(id);
      setMenuOpen(false);
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    syncLocation();
    window.addEventListener("hashchange", syncLocation);
    return () => window.removeEventListener("hashchange", syncLocation);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#main-content">Skip to main content</a>
      <div className={styles.mobileBar}>
        <a className={styles.brand} href="#overview" onClick={() => setMenuOpen(false)}>
          <TaskflowMark className={styles.brandMark} />
          <span>Taskflow</span>
        </a>
        <button
          className={styles.menuButton}
          type="button"
          ref={menuButton}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="workspace-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <aside
        id="workspace-navigation"
        className={styles.sidebar + (menuOpen ? " " + styles.sidebarOpen : "")}
      >
        <a className={styles.brand + " " + styles.desktopBrand} href="#overview">
          <TaskflowMark className={styles.brandMark} />
          <span>Taskflow</span>
        </a>

        <nav aria-label="Workspace navigation" className={styles.navigation}>
          <p className={styles.navLabel}>Workspace</p>
          <a
            className={styles.navLink + (!selectedList ? " " + styles.active : "")}
            href="#overview"
            aria-current={!selectedList ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            <LayoutDashboard size={19} aria-hidden="true" />
            Overview
          </a>
          <p className={styles.navLabel + " " + styles.listNavLabel}>Your lists</p>
          {lists.map((list) => (
            <a
              key={list.id}
              className={styles.navLink + (selectedId === list.id ? " " + styles.active : "")}
              href={listHref(list.id)}
              aria-current={selectedId === list.id ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              <span className={styles.dot + " " + styles[list.tone]} />
              <span className={styles.navText}>{list.name}</span>
              <span className={styles.navCount}>{getListProgress(list).outstanding}</span>
            </a>
          ))}
        </nav>

        <div className={styles.accountCard}>
          <span className={styles.accountAvatar} aria-hidden="true">
            {accountEmail.slice(0, 1).toUpperCase()}
          </span>
          <div className={styles.accountInfo}>
            <strong title={accountEmail}>{accountEmail}</strong>
            <span>Signed in</span>
          </div>
          <button
            className={styles.logoutButton}
            type="button"
            aria-label="Log out"
            title="Log out"
            onClick={() => void handleSignOut()}
            disabled={signingOut}
          >
            <LogOut size={17} aria-hidden="true" />
          </button>
        </div>
      </aside>

      <div className={styles.mainArea}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb} aria-label="Current location">
            <span>Workspace</span>
            <ChevronRight size={16} aria-hidden="true" />
            <strong>{selectedList?.name ?? "Overview"}</strong>
          </div>
          <div className={styles.topbarActions}>
            <ThemeToggle />
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className={styles.mainContent}>
          {status !== "ready" ? (
            <WorkspaceStatus status={status} message={loadError} onRetry={retryLoad} />
          ) : selectedList ? (
            <ListDetails
              key={selectedList.id}
              list={selectedList}
              onRename={() => setDialog({ mode: "rename", listId: selectedList.id })}
              onDelete={() => setDialog({ mode: "delete", listId: selectedList.id })}
              onAddTask={() => setTaskDialog({ mode: "create", listId: selectedList.id })}
              onShare={() => setShareListId(selectedList.id)}
              onClearCompleted={() => clearCompleted(selectedList.id)}
              onReorder={(itemIds) => reorderTasks(selectedList.id, itemIds)}
              taskActions={taskActions}
            />
          ) : (
            <Overview lists={lists} onCreate={() => setDialog({ mode: "create" })} taskActions={taskActions} />
          )}
        </main>
      </div>

      {dialog && (dialog.mode === "create" || dialogList) && (
        <ListDialog
          mode={dialog.mode}
          list={dialogList}
          onClose={() => setDialog(null)}
          onSave={saveList}
          onDelete={deleteList}
        />
      )}
      {taskDialog && taskDialogList && (taskDialog.mode === "create" || taskDialogTask) && (
        <TaskDialog
          mode={taskDialog.mode}
          task={taskDialogTask}
          listName={taskDialogList.name}
          onClose={() => setTaskDialog(null)}
          onSave={saveTask}
          onDelete={deleteTask}
        />
      )}
      {shareList && (
        <ShareDialog
          key={shareList.id}
          listName={shareList.name}
          initialToken={shareList.shareToken}
          onClose={() => setShareListId(null)}
          onCreate={() => createShare(shareList.id)}
          onRevoke={() => revokeShare(shareList.id)}
        />
      )}
      {notice && <FeedbackToast key={notice.id} notice={notice} onDismiss={dismissNotice} />}
    </div>
  );
}
