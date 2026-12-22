"use client";

import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "./feedback-toast.module.css";

export type FeedbackNotice = {
  id: number;
  message: string;
  tone?: "success" | "error";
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

  const error = notice.tone === "error";
  const Icon = error ? CircleAlert : CircleCheck;

  return (
    <div
      className={styles.toast + (error ? " " + styles.errorToast : "")}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <Icon
        className={styles.icon + (error ? " " + styles.errorIcon : "")}
        size={20}
        aria-hidden="true"
      />
      <span className={styles.message} role={error ? "alert" : "status"}>{notice.message}</span>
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
