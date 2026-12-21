"use client";

import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  CircleCheck,
  Layers3,
  LayoutDashboard,
  ListTodo,
  Menu,
  Palette,
  Rocket,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TaskflowMark } from "@/components/taskflow-mark";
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

function TaskRow({ task, list }: { task: WorkspaceTask; list: WorkspaceList }) {
  return (
    <li className={styles.taskRow}>
      <span
        className={styles.taskState + (task.done ? " " + styles.taskDone : "")}
        aria-hidden="true"
      >
        {task.done && <Check size={14} strokeWidth={3} />}
      </span>
      <span className={styles.taskName}>{task.text}</span>
      <span className={styles.srOnly}>{task.done ? "Completed" : "Outstanding"}</span>
      <span className={styles.taskListName}>
        <span className={styles.dot + " " + styles[list.tone]} />
        {list.name}
      </span>
    </li>
  );
}

function Overview() {
  const progress = previewLists.map(getListProgress);
  const outstanding = progress.reduce((sum, list) => sum + list.outstanding, 0);
  const completed = progress.reduce((sum, list) => sum + list.completed, 0);
  const stats = [
    { label: "Outstanding tasks", value: outstanding, icon: ListTodo, tone: "indigo" },
    { label: "Completed tasks", value: completed, icon: CircleCheck, tone: "teal" },
    { label: "Task lists", value: previewLists.length, icon: Layers3, tone: "amber" },
  ] as const;
  const taskPreview = Array.from(
    { length: Math.max(0, ...previewLists.map((list) => list.items.length)) },
    (_, index) => previewLists.flatMap((list) => {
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
          <span className={styles.sectionCount}>{previewLists.length} lists</span>
        </div>
        <div className={styles.listGrid}>
          {previewLists.map((list) => <ListCard list={list} key={list.id} />)}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="tasks-heading">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="tasks-heading">Tasks at a glance</h2>
            <p>A selection of tasks across your lists.</p>
          </div>
        </div>
        <ul className={styles.taskPanel}>
          {taskPreview.map(({ task, list }) => <TaskRow task={task} list={list} key={task.id} />)}
        </ul>
      </section>
    </>
  );
}

function ListDetails({ list }: { list: WorkspaceList }) {
  const { outstanding, total } = getListProgress(list);
  return (
    <>
      <a className={styles.backLink} href="#overview">
        <ArrowLeft size={16} aria-hidden="true" /> Back to overview
      </a>
      <div className={styles.heading}>
        <p className={styles.eyebrow}>Task list</p>
        <h1>{list.name}</h1>
        <p>{outstanding} outstanding · {total} total tasks</p>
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
        </div>
        {list.items.length ? (
          <ul className={styles.taskPanel}>
            {list.items.map((task) => <TaskRow task={task} list={list} key={task.id} />)}
          </ul>
        ) : (
          <p className={styles.emptyState}>This list has no tasks yet.</p>
        )}
      </section>
    </>
  );
}

export function WorkspaceDashboard() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const selectedList = previewLists.find((list) => list.id === selectedId);

  useEffect(() => {
    function syncLocation() {
      const hash = window.location.hash;
      const list = previewLists.find((entry) => listHref(entry.id) === hash);
      setSelectedId(list?.id ?? null);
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
          {previewLists.map((list) => (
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
            <span>Preview data</span>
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
          {selectedList ? <ListDetails list={selectedList} /> : <Overview />}
        </main>
      </div>
    </div>
  );
}
