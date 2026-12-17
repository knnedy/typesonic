import type { Metadata } from "next";
import { HistoryView } from "@/features/history/history-view";
import { DataControls } from "@/features/backup/data-controls";

export const metadata: Metadata = {
  title: "History",
  description: "Your typing tests, progress and personal bests.",
};

export default function HistoryPage() {
  return (
    <main className="container mx-auto w-full max-w-5xl space-y-12 px-4 py-12">
      <HistoryView />
      <DataControls />
    </main>
  );
}
