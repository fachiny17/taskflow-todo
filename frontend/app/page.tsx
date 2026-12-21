import { ArrowRight, Check, ListTodo } from "lucide-react";
import { TaskflowMark } from "@/components/taskflow-mark";
import styles from "./page.module.css";

const previewTasks = [
  { title: "Finalize project brief", category: "Planning", complete: true },
  { title: "Review onboarding flow", category: "Design", complete: false },
  { title: "Prepare launch assets", category: "Marketing", complete: false },
];

export default function Home() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brand}>
            <TaskflowMark className={styles.brandMark} />
            <span>Taskflow</span>
          </div>
          <span className={styles.previewBadge}>
            <span className={styles.badgeDot} />
            Design preview
          </span>
        </div>
      </header>

      <main className={styles.content}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              Team task management
            </p>
            <h1 id="hero-title" className={styles.title}>
              Work together,
              <span>with clarity.</span>
            </h1>
            <p className={styles.intro}>
              Taskflow brings your team’s lists and tasks into one focused
              workspace, so everyone knows what’s next.
            </p>
            <div className={styles.actions}>
              <a className={styles.primaryAction} href="#workspace-preview">
                View workspace preview <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a className={styles.textAction} href="#design-system">
                Explore design system
              </a>
            </div>
          </div>

          <figure className={styles.preview} id="workspace-preview">
            <figcaption className={styles.previewCaption}>
              <span className={styles.captionDot} />
              Workspace preview
            </figcaption>
            <div className={styles.board}>
              <div className={styles.boardHeader}>
                <div className={styles.boardIcon}>
                  <ListTodo size={22} aria-hidden="true" />
                </div>
                <div>
                  <h2>Launch checklist</h2>
                  <p>Shared task list</p>
                </div>
              </div>
              <ul className={styles.taskList}>
                {previewTasks.map((task) => (
                  <li className={styles.task} key={task.title}>
                    <span
                      className={task.complete ? styles.checked : styles.unchecked}
                      aria-hidden="true"
                    >
                      {task.complete && <Check size={14} strokeWidth={3} />}
                    </span>
                    <span className={styles.taskTitle}>
                      {task.complete && <span className={styles.srOnly}>Completed: </span>}
                      <span className={task.complete ? styles.completed : undefined}>
                        {task.title}
                      </span>
                    </span>
                    <span className={styles.category}>{task.category}</span>
                  </li>
                ))}
              </ul>
              <div className={styles.progress}>
                <div className={styles.progressLabel}>
                  <span>Progress</span>
                  <strong>1 of 3 complete</strong>
                </div>
                <div
                  className={styles.progressTrack}
                  role="progressbar"
                  aria-label="Example list progress"
                  aria-valuenow={1}
                  aria-valuemin={0}
                  aria-valuemax={3}
                >
                  <span />
                </div>
              </div>
            </div>
          </figure>
        </section>

        <section className={styles.foundation} id="design-system" aria-labelledby="foundation-title">
          <div className={styles.sectionHeading}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              Design system
            </p>
            <h2 id="foundation-title">The Taskflow foundation</h2>
            <p>A consistent palette and type scale for every workspace view.</p>
          </div>
          <div className={styles.foundationGrid}>
            <article className={styles.foundationCard}>
              <div className={styles.swatches} aria-hidden="true">
                <span className={styles.swatchPrimary} />
                <span className={styles.swatchInk} />
                <span className={styles.swatchSoft} />
              </div>
              <h3>Color palette</h3>
              <p>Indigo accents, deep ink, and soft neutral surfaces.</p>
            </article>
            <article className={styles.foundationCard}>
              <div className={styles.typeSample} aria-hidden="true">Aa</div>
              <h3>Typography</h3>
              <p>Geist gives headings and everyday text a clear rhythm.</p>
            </article>
            <article className={styles.foundationCard}>
              <div className={styles.surfaceSample} aria-hidden="true">
                <span />
              </div>
              <h3>Surfaces</h3>
              <p>Rounded cards, subtle borders, and restrained shadows.</p>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
