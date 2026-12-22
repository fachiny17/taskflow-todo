"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { AuthShell } from "@/components/auth-shell";
import { useAuth } from "@/components/auth-provider";
import { ScreenState } from "@/components/screen-state";
import { messageForAuthError } from "@/lib/auth-messages";
import { getSupabaseClient } from "@/lib/supabase";
import styles from "./auth-screen.module.css";

export function ResetPasswordScreen() {
  const { session, loading, configError, signOut } = useAuth();
  const passwordId = useId();
  const confirmId = useId();
  const errorId = useId();
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <ScreenState title="Checking your reset link" loading />;
  }

  if (configError) {
    return <ScreenState title="Configuration needed" message={configError} />;
  }

  if (done) {
    return (
      <AuthShell
        eyebrow="Password updated"
        title="You’re all set"
        description="Your password has been changed. Log in with your new password to get back to your lists."
      >
        <p className={styles.success} role="status">
          Password updated successfully.
        </p>
        <Link className={styles.submit} href="/login">
          Back to login
        </Link>
      </AuthShell>
    );
  }

  if (!session) {
    return (
      <ScreenState
        title="Reset link unavailable"
        message="This password reset link is invalid or has expired. Request a new one to continue."
        action={{ href: "/forgot-password", label: "Request a new link" }}
      />
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setError("");
    if (!password) {
      setError("Create a new password.");
      passwordRef.current?.focus();
      return;
    }
    if (password.length < 6) {
      setError("Use a password with at least 6 characters.");
      passwordRef.current?.focus();
      return;
    }
    if (!confirm) {
      setError("Enter your password again.");
      confirmRef.current?.focus();
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      confirmRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const { error: updateError } = await getSupabaseClient().auth.updateUser({ password });
      if (updateError) throw updateError;
      setDone(true);
      await signOut();
    } catch (updateError) {
      setError(messageForAuthError(updateError, "reset"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Account security"
      title="Choose a new password"
      description="Enter a new password for your account. Use at least 6 characters."
    >
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {error && (
          <p id={errorId} className={styles.formError} role="alert">
            {error}
          </p>
        )}

        <div className={styles.field}>
          <label className={styles.label} htmlFor={passwordId}>
            New password
          </label>
          <input
            ref={passwordRef}
            id={passwordId}
            className={styles.input}
            type="password"
            autoComplete="new-password"
            value={password}
            placeholder="At least 6 characters"
            aria-invalid={Boolean(error) && error.toLowerCase().includes("password")}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => {
              setPassword(event.target.value);
              if (error) setError("");
            }}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={confirmId}>
            Confirm password
          </label>
          <input
            ref={confirmRef}
            id={confirmId}
            className={styles.input}
            type="password"
            autoComplete="new-password"
            value={confirm}
            placeholder="Type it again"
            aria-invalid={Boolean(error) && error.toLowerCase().includes("match")}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => {
              setConfirm(event.target.value);
              if (error) setError("");
            }}
          />
        </div>

        <button className={styles.submit} type="submit" disabled={submitting}>
          {submitting ? "Updating password…" : "Update password"}
        </button>
      </form>
    </AuthShell>
  );
}
