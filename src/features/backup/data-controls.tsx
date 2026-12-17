"use client";

import { useRef, useState } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { clearEntries, resetBests } from "@/features/history/history-store";
import { clearKeyStats } from "@/features/history/key-stats-store";
import { createBackup, restoreBackup } from "./backup";

export function DataControls() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  const restore = async (file: File) => {
    try {
      const added = restoreBackup(await file.text());
      setMessage(
        added === 0
          ? "Backup loaded. There were no new results in it."
          : `Backup loaded. ${added} new ${added === 1 ? "result" : "results"}.`
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not read it.");
    }
  };

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Your data</h2>
      <p className="max-w-prose text-muted-foreground">
        Results and settings are saved in this browser only. Export them to a
        file to keep a copy or move them to another device.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={download}>
          <Download />
          Export
        </Button>
        <Button variant="outline" onClick={() => fileRef.current?.click()}>
          <Upload />
          Import
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          aria-label="Backup file"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Cleared so the same file can be chosen again.
            event.target.value = "";
            if (file) void restore(file);
          }}
        />
        <DeleteAll onDeleted={() => setMessage("All results deleted.")} />
      </div>
      <p role="status" className="text-sm">
        {message}
      </p>
    </section>
  );
}

function DeleteAll({ onDeleted }: { onDeleted: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <Trash2 />
        Delete all results
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete all results?</AlertDialogTitle>
          <AlertDialogDescription>
            This deletes every test, personal best and key statistic in this
            browser. Your settings stay. It can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep them</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              clearEntries();
              resetBests();
              clearKeyStats();
              setOpen(false);
              onDeleted();
            }}>
            Delete results
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function download() {
  const url = URL.createObjectURL(
    new Blob([createBackup()], { type: "application/json" })
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `typesonic-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
