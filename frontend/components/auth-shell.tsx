import { CalendarDays, CheckCircle2, LayoutDashboard, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { TaskflowMark } from "@/components/taskflow-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import styles from "./auth-screen.module.css";

const points = [
  { icon: LayoutDashboard, label: "Shared lists with progress at a glance" },
  { icon: CalendarDays, label: "Due dates and overdue highlights" },
  { icon: CheckCircle2, label: "A calm, focused way to finish tasks" },
];

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className={styles.page}>
      <section className={styles.intro}>
        <Link className={styles.introBrand} href="/">
          <TaskflowMark size={42} className={styles.introMark} />
          <span>Taskflow</span>
        </Link>

        <div className={styles.introCopy}>
          <p className={styles.kicker}>A calmer way to get things done</p>
          <h2>Lists that keep up with your day.</h2>
          <p>
            Bring every task into one focused workspace. Plan together, finish what
            matters, and see your progress at a glance.
          </p>
        </div>

        <ul className={styles.points}>
          {points.map(({ icon: Icon, label }) => (
            <li key={label}>
              <span className={styles.pointIcon}>
                <Icon size={17} aria-hidden="true" />
              </span>
              <span>{label}</span>
            </li>
          ))}
        </ul>

        <p className={styles.trust}>
          <ShieldCheck size={17} aria-hidden="true" />
          Secure sign-in with Supabase. Your lists stay private to your account.
        </p>
      </section>

      <section className={styles.formPanel} aria-labelledby="auth-form-title">
        <div className={styles.topBar}>
          <Link className={styles.mobileBrand} href="/">
            <TaskflowMark size={32} className={styles.mobileMark} />
            <span>Taskflow</span>
          </Link>
          <ThemeToggle />
        </div>

        <div className={styles.card}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h1 id="auth-form-title">{title}</h1>
          <p className={styles.description}>{description}</p>
          {children}
        </div>

        <p className={styles.footer}>Taskflow · One calm place for lists and tasks.</p>
      </section>
    </main>
  );
}
