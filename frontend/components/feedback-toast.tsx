"use client";

import { CircleCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "./feedback-toast.module.css";

export type FeedbackNotice = {
  id: number;
  message: string;
  action?: { label: string; run: () => void };
};

export function FeedbackToast({ notice, onDismiss }: {
  notice: FeedbackNotice;
  onDismiss: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (notice.action || hovered || focused) return;
    const timer = window.setTimeout(onDismiss, 5000);
    return () => window.clearTimeout(timer);
  }, [notice, onDismiss, hovered, focused]);

  return (
    <div
      className={styles.toast}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <CircleCheck className={styles.icon} size={20} aria-hidden="true" />
      <span className={styles.message} role="status">{notice.message}</span>
      {notice.action && (
        <button className={styles.action} type="button" onClick={notice.action.run}>
          {notice.action.label}
        </button>
      )}
      <button className={styles.dismiss} type="button" aria-label="Dismiss notification" onClick={onDismiss}>
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
