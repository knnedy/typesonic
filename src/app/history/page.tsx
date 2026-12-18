import type { Metadata } from "next";
import { HistoryView } from "@/features/history/history-view";
import { DataControls } from "@/features/backup/data-controls";
import { pageMetadata } from "@/lib/site";

// Personal and saved in the browser, so there is nothing here to index.
export const metadata: Metadata = {
  ...pageMetadata({
    title: "History",
    description: "Your typing tests, progress and personal bests.",
    path: "/history",
  }),
  robots: { index: false, follow: true },
};

export default function HistoryPage() {
  return (
    <main className="container mx-auto w-full max-w-5xl space-y-12 px-4 py-12">
      <HistoryView />
      <DataControls />
    </main>
  );
}
