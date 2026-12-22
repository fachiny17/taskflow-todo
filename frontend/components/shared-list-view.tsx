import { CalendarDays, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import type { ApiSharedList } from "@/lib/api";
import { formatDueDate, isOverdue } from "@/lib/workspace";
import { TaskflowMark } from "@/components/taskflow-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import styles from "./shared-list.module.css";

export function SharedListView({ list }: { list: ApiSharedList }) {
  const completed = list.items.filter((item) => item.done).length;
  const total = list.items.length;
  const outstanding = total - completed;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <Link className={styles.brand} href="/">
          <TaskflowMark size={36} className={styles.brandMark} />
          <span>Taskflow</span>
        </Link>
        <div className={styles.topActions}>
          <ThemeToggle />
          <Link className={styles.loginLink} href="/login">
            Sign in
          </Link>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <p className={styles.eyebrow}>Shared list</p>
              <h1>{list.name}</h1>
              <p className={styles.description}>
                {outstanding} outstanding · {completed} complete · {total} total
              </p>
            </div>
            <span className={styles.readOnlyBadge}>Read-only</span>
          </div>

          <div
            className={styles.progressTrack}
            role="progressbar"
            aria-label={list.name + " progress"}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <span style={{ width: percent + "%" }} />
          </div>

          {list.items.length ? (
            <ul className={styles.tasks}>
              {list.items.map((item) => {
                const overdue = isOverdue(item.due_date, item.done);
                return (
                  <li key={item.id} className={styles.task}>
                    <label className={styles.toggle + (item.done ? " " + styles.complete : "")}>
                      <input type="checkbox" checked={item.done} disabled aria-label={item.text} />
                      <span>{item.text}</span>
                    </label>
                    {item.due_date && (
                      <time
                        className={styles.dueDate + (overdue ? " " + styles.overdue : "")}
                        dateTime={item.due_date}
                      >
                        <CalendarDays size={13} aria-hidden="true" />
                        {overdue ? "Overdue · " : "Due "}
                        {formatDueDate(item.due_date)}
                      </time>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className={styles.empty}>This list has no tasks yet.</p>
          )}
        </section>

        <p className={styles.footer}>
          <CheckCircle2 size={15} aria-hidden="true" />
          Shared with you as a read-only list.
        </p>
      </main>
    </div>
  );
}
