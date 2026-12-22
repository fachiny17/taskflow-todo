"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { WorkspaceTask } from "@/lib/workspace";
import { errorMessage } from "@/lib/workspace";
import styles from "./task-controls.module.css";

export function TaskDialog({
  mode,
  task,
  listName,
  onClose,
  onSave,
  onDelete,
}: {
  mode: "create" | "edit" | "delete";
  task?: WorkspaceTask;
  listName: string;
  onClose: () => void;
  onSave: (text: string, dueDate: string | null) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dueDateRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const inputId = useId();
  const dueDateId = useId();
  const errorId = useId();
  const [text, setText] = useState(task?.text ?? "");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    inputRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    if (mode === "delete") {
      setError("");
      setSubmitting(true);
      try {
        await onDelete();
      } catch (deleteError) {
        setError(errorMessage(deleteError));
        setSubmitting(false);
      }
      return;
    }

    const trimmed = text.trim();
    if (!trimmed || trimmed.length > 500) {
      setError("Enter a task description between 1 and 500 characters.");
      inputRef.current?.focus();
      return;
    }
    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      setError("Enter a valid due date.");
      dueDateRef.current?.focus();
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await onSave(trimmed, dueDate || null);
    } catch (saveError) {
      setError(errorMessage(saveError));
      inputRef.current?.focus();
      setSubmitting(false);
    }
  }

  const title = mode === "create" ? "Add task" : mode === "edit" ? "Edit task" : "Delete task?";

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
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
            ? "Remove “" + (task?.text ?? "this task") + "” from the preview? You can undo after deleting."
            : mode === "create" ? "Add a task to " + listName + "." : "Update this task’s description."}
        </p>
        {error && <p id={errorId} className={styles.error} role="alert">{error}</p>}
        {mode !== "delete" && (
          <>
            <div className={styles.field}>
              <label htmlFor={inputId}>Task description</label>
              <textarea
                ref={inputRef}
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
            </div>
            <div className={styles.field}>
              <label htmlFor={dueDateId}>Due date <span className={styles.optional}>(optional)</span></label>
              <div className={styles.dateRow}>
                <input
                  ref={dueDateRef}
                  id={dueDateId}
                  type="date"
                  value={dueDate}
                  onChange={(event) => {
                    setDueDate(event.target.value);
                    if (error) setError("");
                  }}
                />
                {dueDate && (
                  <button
                    type="button"
                    className={styles.clearDate}
                    onClick={() => setDueDate("")}
                  >
                    Clear date
                  </button>
                )}
              </div>
            </div>
          </>
        )}
        <div className={styles.dialogActions}>
          <button className={styles.cancel} type="button" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button className={mode === "delete" ? styles.danger : styles.primary} type="submit" disabled={submitting}>
            {submitting
              ? "Working…"
              : mode === "create" ? "Add task" : mode === "edit" ? "Save changes" : "Delete task"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
