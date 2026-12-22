"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { WorkspaceList } from "@/lib/preview-workspace";
import styles from "./list-dialog.module.css";

type ListDialogProps = {
  mode: "create" | "rename" | "delete";
  list?: WorkspaceList;
  busy: boolean;
  preview: boolean;
  submitError: string;
  onClose: () => void;
  onSave: (name: string) => void;
  onDelete: () => void;
};

export function ListDialog({ mode, list, busy, preview, submitError, onClose, onSave, onDelete }: ListDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const inputId = useId();
  const errorId = useId();
  const [name, setName] = useState(list?.name ?? "");
  const [error, setError] = useState("");
  const deleting = mode === "delete";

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
    if (deleting) {
      onDelete();
      return;
    }
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 500) {
      setError("Enter a list name between 1 and 500 characters.");
      inputRef.current?.focus();
      return;
    }
    onSave(trimmed);
  }

  const title = mode === "create" ? "Create a list" : mode === "rename" ? "Rename list" : "Delete list?";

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
          {deleting
            ? preview
              ? "This removes “" + (list?.name ?? "this list") + "” and its " + (list?.items.length ?? 0) + " tasks from the preview. You can undo after deleting."
              : "Delete “" + (list?.name ?? "this list") + "”? This cannot be undone here."
            : mode === "create" ? "Give your new task list a name." : "Update the name of this task list."}
        </p>
        {!deleting && (
          <div className={styles.field}>
            <label htmlFor={inputId}>List name</label>
            <input
              id={inputId}
              ref={inputRef}
              disabled={busy}
              value={name}
              maxLength={500}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Launch planning"
            />
            {error && <p id={errorId} className={styles.error} role="alert">{error}</p>}
          </div>
        )}
        {submitError && <p className={styles.error} role="alert">{submitError}</p>}
        <div className={styles.actions}>
          <button className={styles.cancel} type="button" disabled={busy} onClick={onClose}>Cancel</button>
          <button className={deleting ? styles.danger : styles.primary} type="submit" disabled={busy}>
            {busy ? "Working…" : mode === "create" ? "Create list" : mode === "rename" ? "Save name" : "Delete list"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
