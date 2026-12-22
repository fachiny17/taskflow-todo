"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { AuthShell } from "@/components/auth-shell";
import { useAuth } from "@/components/auth-provider";
import { ScreenState } from "@/components/screen-state";
import { messageForAuthError, type AuthMode } from "@/lib/auth-messages";
import { getSupabaseClient } from "@/lib/supabase";
import styles from "./auth-screen.module.css";

type FieldErrors = { email?: string; password?: string; confirm?: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthScreen({ mode }: { mode: "login" | "signup" }) {
  const { session, loading, configError } = useAuth();
  const router = useRouter();
  const emailId = useId();
  const passwordId = useId();
  const confirmId = useId();
  const emailErrorId = useId();
  const passwordErrorId = useId();
  const confirmErrorId = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isLogin = mode === "login";

  useEffect(() => {
    if (!loading && !configError && session) {
      router.replace("/");
    }
  }, [loading, configError, session, router]);

  if (loading) {
    return <ScreenState title="Checking your session" loading />;
  }

  if (configError) {
    return <ScreenState title="Configuration needed" message={configError} />;
  }

  if (session) {
    return <ScreenState title="Opening your workspace" loading />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setFormError("");
    setSuccess("");

    const nextErrors: FieldErrors = {};
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      nextErrors.email = "Enter your email address.";
    } else if (!EMAIL_PATTERN.test(cleanEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = isLogin ? "Enter your password." : "Create a password.";
    } else if (!isLogin && password.length < 6) {
      nextErrors.password = "Use a password with at least 6 characters.";
    }

    if (!isLogin) {
      if (!confirm) {
        nextErrors.confirm = "Enter your password again.";
      } else if (confirm !== password) {
        nextErrors.confirm = "Passwords do not match.";
      }
    }

    setErrors(nextErrors);

    if (nextErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.password) {
      passwordRef.current?.focus();
      return;
    }
    if (nextErrors.confirm) {
      confirmRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const supabase = getSupabaseClient();
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
        if (!data.session) {
          setSuccess("Account created. Check your email to confirm, then log in.");
          setPassword("");
          setConfirm("");
        }
      }
    } catch (error) {
      setFormError(messageForAuthError(error, mode as AuthMode));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow={isLogin ? "Welcome back" : "Get started"}
      title={isLogin ? "Log in to Taskflow" : "Create your workspace"}
      description={
        isLogin
          ? "Pick up where you left off. Your lists and tasks are waiting."
          : "Start with a free account. Your first list takes less than a minute."
      }
    >
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className={styles.formError} role="alert">
            {formError}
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
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? emailErrorId : undefined}
            placeholder="you@example.com"
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email) setErrors((current) => ({ ...current, email: undefined }));
            }}
          />
          {errors.email && (
            <p id={emailErrorId} className={styles.fieldError} role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <div className={styles.labelRow}>
            <label className={styles.label} htmlFor={passwordId}>
              Password
            </label>
            {isLogin && (
              <Link className={styles.inlineLink} href="/forgot-password">
                Forgot password?
              </Link>
            )}
          </div>
          <input
            ref={passwordRef}
            id={passwordId}
            className={styles.input}
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            value={password}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? passwordErrorId : undefined}
            placeholder={isLogin ? "Enter your password" : "At least 6 characters"}
            onChange={(event) => {
              setPassword(event.target.value);
              if (errors.password) setErrors((current) => ({ ...current, password: undefined }));
            }}
          />
          {errors.password && (
            <p id={passwordErrorId} className={styles.fieldError} role="alert">
              {errors.password}
            </p>
          )}
        </div>

        {!isLogin && (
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
              aria-invalid={Boolean(errors.confirm)}
              aria-describedby={errors.confirm ? confirmErrorId : undefined}
              placeholder="Type it again"
              onChange={(event) => {
                setConfirm(event.target.value);
                if (errors.confirm) setErrors((current) => ({ ...current, confirm: undefined }));
              }}
            />
            {errors.confirm && (
              <p id={confirmErrorId} className={styles.fieldError} role="alert">
                {errors.confirm}
              </p>
            )}
          </div>
        )}

        <button className={styles.submit} type="submit" disabled={submitting}>
          {submitting
            ? isLogin
              ? "Logging in…"
              : "Creating account…"
            : isLogin
              ? "Log in"
              : "Create account"}
        </button>

        <p className={styles.alternate}>
          {isLogin ? "New to Taskflow?" : "Already have an account?"}{" "}
          <Link className={styles.link} href={isLogin ? "/signup" : "/login"}>
            {isLogin ? "Create an account" : "Log in"}
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
