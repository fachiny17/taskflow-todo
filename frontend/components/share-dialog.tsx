"use client";

import { Check, Copy, Link2, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { errorMessage } from "@/lib/workspace";
import styles from "./share-dialog.module.css";

export function ShareDialog({
  listName,
  initialToken,
  onCreate,
  onRevoke,
  onClose,
}: {
  listName: string;
  initialToken: string | null;
  onCreate: () => Promise<string>;
  onRevoke: () => Promise<void>;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const linkId = useId();
  const errorId = useId();
  const [token, setToken] = useState(initialToken);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareUrl =
    token && typeof window !== "undefined"
      ? window.location.origin + "/shared/" + encodeURIComponent(token)
      : "";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  async function createLink() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const nextToken = await onCreate();
      setToken(nextToken);
      setCopied(false);
    } catch (createError) {
      setError(errorMessage(createError));
    } finally {
      setBusy(false);
    }
  }

  async function revokeLink() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await onRevoke();
      setToken(null);
      setCopied(false);
    } catch (revokeError) {
      setError(errorMessage(revokeError));
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  async function copyLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      inputRef.current?.focus();
      inputRef.current?.select();
      setError("Could not copy automatically. Select the link and copy it.");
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
        if (!busy) onClose();
      }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className={styles.headingRow}>
          <span className={styles.icon} aria-hidden="true"><Link2 size={20} /></span>
          <div>
            <h2 id={titleId}>Share this list</h2>
            <p id={descriptionId} className={styles.description}>
              Create a read-only link to “{listName}”. Anyone with the link can view it without signing in.
            </p>
          </div>
        </div>

        {error && <p id={errorId} className={styles.error} role="alert">{error}</p>}

        {token ? (
          <>
            <div className={styles.field}>
              <label htmlFor={linkId}>Share link</label>
              <div className={styles.linkRow}>
                <input
                  ref={inputRef}
                  id={linkId}
                  type="url"
                  value={shareUrl}
                  readOnly
                  onFocus={(event) => event.currentTarget.select()}
                />
                <button
                  className={styles.copyButton}
                  type="button"
                  onClick={() => void copyLink()}
                  disabled={busy}
                >
                  {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
            <div className={styles.actions}>
              <button
                className={styles.danger}
                type="button"
                onClick={() => void revokeLink()}
                disabled={busy}
              >
                <Trash2 size={16} aria-hidden="true" /> Stop sharing
              </button>
              <button className={styles.cancel} type="button" onClick={onClose} disabled={busy}>
                Done
              </button>
            </div>
          </>
        ) : (
          <div className={styles.actions}>
            <button className={styles.cancel} type="button" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button className={styles.primary} type="button" onClick={() => void createLink()} disabled={busy}>
              {busy ? "Creating…" : "Create share link"}
            </button>
          </div>
        )}
      </form>
    </dialog>
  );
}
