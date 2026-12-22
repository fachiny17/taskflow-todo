import Link from "next/link";
import { TaskflowMark } from "@/components/taskflow-mark";
import styles from "./screen-state.module.css";

export function ScreenState({
  title,
  message,
  loading = false,
  action,
}: {
  title: string;
  message?: string;
  loading?: boolean;
  action?: { href: string; label: string };
}) {
  return (
    <main className={styles.screen} role={loading ? "status" : undefined} aria-live={loading ? "polite" : undefined}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <TaskflowMark size={34} className={styles.mark} />
          <span>Taskflow</span>
        </div>
        <h1>{title}</h1>
        {message && <p className={styles.message}>{message}</p>}
        {loading && <span className={styles.spinner} aria-hidden="true" />}
        {action && (
          <Link className={styles.action} href={action.href}>
            {action.label}
          </Link>
        )}
      </div>
    </main>
  );
}
