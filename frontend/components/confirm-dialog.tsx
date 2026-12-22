"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { errorMessage } from "@/lib/workspace";
import styles from "./list-dialog.module.css";

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const errorId = useId();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    cancelRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      await onConfirm();
    } catch (confirmError) {
      setError(errorMessage(confirmError));
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        if (!submitting) onClose();
      }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <h2 id={titleId}>{title}</h2>
        <p id={descriptionId} className={styles.description}>
          {description}
        </p>
        {error && <p id={errorId} className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}>
          <button
            ref={cancelRef}
            className={styles.cancel}
            type="button"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button className={styles.danger} type="submit" disabled={submitting}>
            {submitting ? "Working…" : confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
