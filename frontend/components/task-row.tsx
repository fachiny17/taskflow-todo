import { Pencil, Trash2 } from "lucide-react";
import type { WorkspaceList, WorkspaceTask } from "@/lib/preview-workspace";
import styles from "./task-controls.module.css";

export type TaskActions = {
  onToggle: (listId: string, taskId: string) => void;
  onEdit: (listId: string, taskId: string) => void;
  onDelete: (listId: string, taskId: string) => void;
};

export function TaskRow({ task, list, actions, showListName = true, disabled = false }: {
  task: WorkspaceTask;
  list: WorkspaceList;
  actions: TaskActions;
  showListName?: boolean;
  disabled?: boolean;
}) {
  return (
    <li className={styles.row}>
      <label className={styles.toggle + (task.done ? " " + styles.complete : "")}>
        <input
          type="checkbox"
          disabled={disabled}
          checked={task.done}
          aria-label={task.text}
          onChange={() => actions.onToggle(list.id, task.id)}
        />
        <span>{task.text}</span>
      </label>
      {showListName && (
        <span className={styles.tag}>
          <span className={styles.dot + " " + styles[list.tone]} aria-hidden="true" />
          {list.name}
        </span>
      )}
      <div className={styles.rowActions}>
        <button
          className={styles.iconButton}
          type="button"
          disabled={disabled}
          title="Edit task"
          aria-label={"Edit task: " + task.text}
          onClick={() => actions.onEdit(list.id, task.id)}
        >
          <Pencil size={17} aria-hidden="true" />
        </button>
        <button
          className={styles.iconButton + " " + styles.deleteAction}
          type="button"
          disabled={disabled}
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
