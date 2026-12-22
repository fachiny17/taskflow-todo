"use client";

import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronRight,
  CircleCheck,
  Layers3,
  LayoutDashboard,
  ListTodo,
  Menu,
  Palette,
  Pencil,
  Plus,
  Rocket,
  Trash2,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { FeedbackToast, type FeedbackNotice } from "@/components/feedback-toast";
import { TaskflowMark } from "@/components/taskflow-mark";
import { ListDialog } from "@/components/list-dialog";
import { TaskDialog } from "@/components/task-dialog";
import { TaskRow, type TaskActions } from "@/components/task-row";
import {
  getListProgress,
  previewLists,
  type WorkspaceList,
  type WorkspaceTask,
} from "@/lib/preview-workspace";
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
        <p className={styles.eyebrow}>Team workspace</p>
        <h1>Workspace overview</h1>
        <p>Track progress across your team’s lists and tasks.</p>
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

function ListDetails({ list, onRename, onDelete, onAddTask, taskActions }: {
  list: WorkspaceList;
  onRename: () => void;
  onDelete: () => void;
  onAddTask: () => void;
  taskActions: TaskActions;
}) {
  const { outstanding, total } = getListProgress(list);
  const [nameExpanded, setNameExpanded] = useState(false);
  return (
    <>
      <a className={styles.backLink} href="#overview">
        <ArrowLeft size={16} aria-hidden="true" /> Back to overview
      </a>
      <div className={styles.heading}>
        <p className={styles.eyebrow}>Task list</p>
        <h1 id="list-detail-title" className={list.name.length > 35 && !nameExpanded ? styles.collapsedName : undefined}>{list.name}</h1>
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
        {list.items.length ? (
          <ul className={styles.taskPanel}>
            {list.items.map((task) => (
              <TaskRow task={task} list={list} actions={taskActions} showListName={false} key={task.id} />
            ))}
          </ul>
        ) : (
          <p className={styles.emptyState}>This list has no tasks yet.</p>
        )}
      </section>
    </>
  );
}

type TaskDialogState =
  | { mode: "create"; listId: string }
  | { mode: "edit" | "delete"; listId: string; taskId: string };

type ListDialogState =
  | { mode: "create" }
  | { mode: "rename" | "delete"; listId: string };

export function WorkspaceDashboard() {
  const [lists, setLists] = useState(previewLists);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<ListDialogState | null>(null);
  const [taskDialog, setTaskDialog] = useState<TaskDialogState | null>(null);
  const [notice, setNotice] = useState<FeedbackNotice | null>(null);
  const nextNoticeId = useRef(1);
  const dismissNotice = useCallback(() => setNotice(null), []);

  function notify(message: string, action?: FeedbackNotice["action"]) {
    setNotice({ id: nextNoticeId.current++, message, action });
  }
  const menuButton = useRef<HTMLButtonElement>(null);
  const nextListId = useRef(1);
  const nextTaskId = useRef(1);
  const selectedList = lists.find((list) => list.id === selectedId);
  const dialogList = dialog && dialog.mode !== "create"
    ? lists.find((list) => list.id === dialog.listId)
    : undefined;
  const taskDialogList = taskDialog ? lists.find((list) => list.id === taskDialog.listId) : undefined;
  const taskDialogTask = taskDialog && taskDialog.mode !== "create"
    ? taskDialogList?.items.find((task) => task.id === taskDialog.taskId)
    : undefined;

  function updateTaskItems(listId: string, update: (items: WorkspaceTask[]) => WorkspaceTask[]) {
    setLists((current) => current.map((list) =>
      list.id === listId ? { ...list, items: update(list.items) } : list
    ));
  }

  const taskActions: TaskActions = {
    onToggle(listId, taskId) {
      const task = lists.find((list) => list.id === listId)?.items.find((item) => item.id === taskId);
      if (!task) return;
      updateTaskItems(listId, (items) => items.map((item) =>
        item.id === taskId ? { ...item, done: !item.done } : item
      ));
      notify(task.done ? "Task marked outstanding." : "Task marked complete.");
    },
    onEdit(listId, taskId) {
      setTaskDialog({ mode: "edit", listId, taskId });
    },
    onDelete(listId, taskId) {
      setTaskDialog({ mode: "delete", listId, taskId });
    },
  };

  function saveTask(text: string) {
    if (!taskDialog || taskDialog.mode === "delete") return;
    if (taskDialog.mode === "create") {
      const task: WorkspaceTask = { id: "task-" + nextTaskId.current++, text, done: false };
      updateTaskItems(taskDialog.listId, (items) => [...items, task]);
      notify("Task added.");
    } else {
      const taskId = taskDialog.taskId;
      updateTaskItems(taskDialog.listId, (items) => items.map((item) =>
        item.id === taskId ? { ...item, text } : item
      ));
      notify("Task updated.");
    }
    setTaskDialog(null);
  }

  function deleteTask() {
    if (!taskDialog || taskDialog.mode !== "delete") return;
    const { listId, taskId } = taskDialog;
    const items = lists.find((list) => list.id === listId)?.items;
    const index = items?.findIndex((item) => item.id === taskId) ?? -1;
    const task = items?.[index];
    if (!task) return;
    updateTaskItems(listId, (current) => current.filter((item) => item.id !== taskId));
    setTaskDialog(null);
    notify("Task deleted.", {
      label: "Undo",
      run() {
        updateTaskItems(listId, (current) => {
          if (current.some((item) => item.id === taskId)) return current;
          const restored = [...current];
          restored.splice(Math.min(index, restored.length), 0, task);
          return restored;
        });
        notify("Task restored.");
      },
    });
  }

  function saveList(name: string) {
    if (!dialog || dialog.mode === "delete") return;
    if (dialog.mode === "create") {
      const id = "custom-" + nextListId.current++;
      const tones = ["indigo", "teal", "amber"] as const;
      const list: WorkspaceList = { id, name, tone: tones[lists.length % tones.length], items: [] };
      setLists((current) => [...current, list]);
      setSelectedId(id);
      window.location.hash = listHref(id);
      notify("List created.");
    } else {
      const id = dialog.listId;
      setLists((current) => current.map((list) => list.id === id ? { ...list, name } : list));
      notify("List renamed.");
    }
    setDialog(null);
  }

  function deleteList() {
    if (!dialog || dialog.mode !== "delete") return;
    const id = dialog.listId;
    const index = lists.findIndex((list) => list.id === id);
    const deleted = lists[index];
    if (!deleted) return;
    setLists((current) => current.filter((list) => list.id !== id));
    if (selectedId === id) {
      setSelectedId(null);
      window.location.hash = "overview";
    }
    setDialog(null);
    notify("List deleted.", {
      label: "Undo",
      run() {
        setLists((current) => {
          if (current.some((list) => list.id === id)) return current;
          const restored = [...current];
          restored.splice(Math.min(index, restored.length), 0, deleted);
          return restored;
        });
        notify("List restored.");
      },
    });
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

        <div className={styles.workspaceCard}>
          <span className={styles.workspaceIcon} aria-hidden="true"><UsersRound size={20} /></span>
          <div>
            <strong>Sample workspace</strong>
            <span>Resets on refresh</span>
          </div>
        </div>
      </aside>

      <div className={styles.mainArea}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb} aria-label="Current location">
            <span>Workspace</span>
            <ChevronRight size={16} aria-hidden="true" />
            <strong>{selectedList?.name ?? "Overview"}</strong>
          </div>
          <span className={styles.previewBadge}><span /> Sample data</span>
        </header>
        <main className={styles.mainContent}>
          {selectedList ? (
            <ListDetails
              key={selectedList.id}
              list={selectedList}
              onRename={() => setDialog({ mode: "rename", listId: selectedList.id })}
              onDelete={() => setDialog({ mode: "delete", listId: selectedList.id })}
              onAddTask={() => setTaskDialog({ mode: "create", listId: selectedList.id })}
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
      {notice && <FeedbackToast key={notice.id} notice={notice} onDismiss={dismissNotice} />}
    </div>
  );
}
