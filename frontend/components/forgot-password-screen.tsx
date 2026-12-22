"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { AuthShell } from "@/components/auth-shell";
import { useAuth } from "@/components/auth-provider";
import { ScreenState } from "@/components/screen-state";
import { messageForAuthError } from "@/lib/auth-messages";
import { getSupabaseClient } from "@/lib/supabase";
import styles from "./auth-screen.module.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordScreen() {
  const { configError } = useAuth();
  const emailId = useId();
  const errorId = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (configError) {
    return <ScreenState title="Configuration needed" message={configError} />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setError("");
    setSuccess("");
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setError("Enter your email address.");
      emailRef.current?.focus();
      return;
    }
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError("Enter a valid email address.");
      emailRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const { error: resetError } = await getSupabaseClient().auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: window.location.origin + "/reset-password",
      });
      if (resetError) throw resetError;
      setSuccess(
        "If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.",
      );
    } catch (resetError) {
      setError(messageForAuthError(resetError, "reset"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Password help"
      title="Reset your password"
      description="Enter your account email and we’ll send you a link to choose a new password."
    >
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {error && (
          <p className={styles.formError} role="alert">
            {error}
          </p>
        )}
        {success && (
          <p className={styles.success} role="status">
            {success}
          </p>
        )}

        <div className={styles.field}>
          <label className={styles.label} htmlFor={emailId}>
            Email address
          </label>
          <input
            ref={emailRef}
            id={emailId}
            className={styles.input}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            placeholder="you@example.com"
            onChange={(event) => {
              setEmail(event.target.value);
              if (error) setError("");
            }}
          />
        </div>

        <button className={styles.submit} type="submit" disabled={submitting}>
          {submitting ? "Sending link…" : "Send reset link"}
        </button>

        <p className={styles.alternate}>
          Remembered it?{" "}
          <Link className={styles.link} href="/login">
            Back to login
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
