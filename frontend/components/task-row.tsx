import { CalendarDays, Pencil, Trash2 } from "lucide-react";
import type { CSSProperties, ReactNode, Ref } from "react";
import type { WorkspaceList, WorkspaceTask } from "@/lib/workspace";
import { formatDueDate, isOverdue } from "@/lib/workspace";
import styles from "./task-controls.module.css";

export type TaskActions = {
  onToggle: (listId: string, taskId: string) => void;
  onEdit: (listId: string, taskId: string) => void;
  onDelete: (listId: string, taskId: string) => void;
};

export function TaskRow({
  task,
  list,
  actions,
  showListName = true,
  dragHandle,
  rowRef,
  style,
  isDragging = false,
}: {
  task: WorkspaceTask;
  list: WorkspaceList;
  actions: TaskActions;
  showListName?: boolean;
  dragHandle?: ReactNode;
  rowRef?: Ref<HTMLLIElement>;
  style?: CSSProperties;
  isDragging?: boolean;
}) {
  const overdue = isOverdue(task.dueDate, task.done);

  return (
    <li
      ref={rowRef}
      style={style}
      className={styles.row + (isDragging ? " " + styles.dragging : "")}
    >
      {dragHandle}
      <div className={styles.content}>
        <label className={styles.toggle + (task.done ? " " + styles.complete : "")}>
          <input
            type="checkbox"
            checked={task.done}
            aria-label={task.text}
            onChange={() => actions.onToggle(list.id, task.id)}
          />
          <span>{task.text}</span>
        </label>

        {(task.dueDate || showListName) && (
          <div className={styles.meta}>
            {task.dueDate && (
              <time
                className={styles.dueDate + (overdue ? " " + styles.dueOverdue : "")}
                dateTime={task.dueDate}
                title={"Due " + task.dueDate}
              >
                <CalendarDays size={13} aria-hidden="true" />
                {overdue ? "Overdue · " : "Due "}
                {formatDueDate(task.dueDate)}
              </time>
            )}
            {showListName && (
              <span className={styles.tag}>
                <span className={styles.dot + " " + styles[list.tone]} aria-hidden="true" />
                {list.name}
              </span>
            )}
          </div>
        )}
      </div>

      <div className={styles.rowActions}>
        <button
          className={styles.iconButton}
          type="button"
          title="Edit task"
          aria-label={"Edit task: " + task.text}
          onClick={() => actions.onEdit(list.id, task.id)}
        >
          <Pencil size={17} aria-hidden="true" />
        </button>
        <button
          className={styles.iconButton + " " + styles.deleteAction}
          type="button"
          title="Delete task"
          aria-label={"Delete task: " + task.text}
          onClick={() => actions.onDelete(list.id, task.id)}
        >
          <Trash2 size={17} aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
