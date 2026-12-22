"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { WorkspaceTask } from "@/lib/preview-workspace";
import styles from "./task-controls.module.css";

export function TaskDialog({ mode, task, listName, busy, preview, submitError, onClose, onSave, onDelete }: {
  mode: "create" | "edit" | "delete";
  task?: WorkspaceTask;
  listName: string;
  busy: boolean;
  preview: boolean;
  submitError: string;
  onClose: () => void;
  onSave: (text: string) => void;
  onDelete: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const inputId = useId();
  const errorId = useId();
  const [text, setText] = useState(task?.text ?? "");
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    inputRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "delete") {
      onDelete();
      return;
    }
    const trimmed = text.trim();
    if (!trimmed || trimmed.length > 500) {
      setError("Enter a task description between 1 and 500 characters.");
      inputRef.current?.focus();
      return;
    }
    onSave(trimmed);
  }

  const title = mode === "create" ? "Add task" : mode === "edit" ? "Edit task" : "Delete task?";

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-busy={busy}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <h2 id={titleId}>{title}</h2>
        <p id={descriptionId} className={styles.description}>
          {mode === "delete"
            ? preview
              ? "Remove “" + (task?.text ?? "this task") + "” from the preview? You can undo after deleting."
              : "Delete “" + (task?.text ?? "this task") + "”? This cannot be undone here."
            : mode === "create" ? "Add a task to " + listName + "." : "Update this task’s description."}
        </p>
        {mode !== "delete" && (
          <div className={styles.field}>
            <label htmlFor={inputId}>Task description</label>
            <textarea
              ref={inputRef}
              disabled={busy}
              id={inputId}
              rows={3}
              maxLength={500}
              value={text}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              placeholder="What needs to be done?"
              onChange={(event) => {
                setText(event.target.value);
                if (error) setError("");
              }}
            />
            {error && <p className={styles.error} id={errorId} role="alert">{error}</p>}
          </div>
        )}
        {submitError && <p className={styles.error} role="alert">{submitError}</p>}
        <div className={styles.dialogActions}>
          <button className={styles.cancel} type="button" disabled={busy} onClick={onClose}>Cancel</button>
          <button className={mode === "delete" ? styles.danger : styles.primary} type="submit" disabled={busy}>
            {busy ? "Working…" : mode === "create" ? "Add task" : mode === "edit" ? "Save changes" : "Delete task"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
