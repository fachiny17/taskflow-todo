import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenState } from "@/components/screen-state";
import { SharedListView } from "@/components/shared-list-view";
import { api, ApiError } from "@/lib/api";

export const metadata: Metadata = {
  title: "Shared list · Taskflow",
  robots: { index: false, follow: false },
};

type SharedPageProps = {
  params: Promise<{ token: string }>;
};

export default function SharedListPage({ params }: SharedPageProps) {
  return (
    <Suspense
      fallback={
        <ScreenState
          title="Opening shared list"
          message="Fetching the list…"
          loading
        />
      }
    >
      <SharedListContent params={params} />
    </Suspense>
  );
}

async function SharedListContent({ params }: SharedPageProps) {
  const { token } = await params;

  try {
    const list = await api.getSharedList(token);
    return <SharedListView list={list} />;
  } catch (error) {
    const unavailable =
      error instanceof ApiError && (error.status === 404 || error.status === 422);
    return (
      <ScreenState
        title={unavailable ? "This shared link is unavailable" : "Could not load the shared list"}
        message={
          unavailable
            ? "The owner may have stopped sharing this list, or the link is incomplete."
            : "Please try again in a moment."
        }
        action={{ href: "/", label: "Go to Taskflow" }}
      />
    );
  }
}
