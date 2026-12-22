import type { Metadata } from "next";
import { Suspense } from "react";
import { ScreenState } from "@/components/screen-state";
import { SharedListView } from "@/components/shared-list-view";
import { api, ApiError, type ApiSharedList } from "@/lib/api";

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
  let list: ApiSharedList | null = null;
  let unavailable = false;

  try {
    list = await api.getSharedList(token);
  } catch (error) {
    unavailable = error instanceof ApiError && (error.status === 404 || error.status === 422);
  }

  if (!list) {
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

  return <SharedListView list={list} />;
}
