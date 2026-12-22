"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/components/auth-provider";
import { ScreenState } from "@/components/screen-state";

export function AuthGuard({ children }: { children: ReactNode }) {
  const { session, loading, configError } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !configError && !session) {
      router.replace("/login");
    }
  }, [loading, session, configError, router]);

  if (loading) {
    return <ScreenState title="Opening your workspace" message="Checking your session…" loading />;
  }

  if (configError) {
    return <ScreenState title="Configuration needed" message={configError} />;
  }

  if (!session) {
    return <ScreenState title="Redirecting to login" loading />;
  }

  return <>{children}</>;
}
