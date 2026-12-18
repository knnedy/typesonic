"use client";

import { useEffect, useState } from "react";
import { Copy, Download, Share, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CARD, drawCard, type CardResult } from "./draw-card";
import { shareSummary } from "./share-text";

/** "Share result": a picture of the result to copy, save or send. */
export function ShareResult({ result }: { result: CardResult }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="ghost" />}>
        <Share2 />
        Share result
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Share your result</DialogTitle>
          <DialogDescription>
            A picture of this test, in your current theme.
          </DialogDescription>
        </DialogHeader>
        <CardActions result={result} />
      </DialogContent>
    </Dialog>
  );
}

function CardActions({ result }: { result: CardResult }) {
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);
  const [status, setStatus] = useState("");
  const { text, fileName } = shareSummary(result);
  const file = image && new File([image.blob], fileName, { type: "image/png" });
  const canShare =
    file !== null &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] });

  useEffect(() => {
    let url = "";
    drawCard(result)
      .then((blob) => {
        url = URL.createObjectURL(blob);
        setImage({ blob, url });
      })
      .catch((error) => {
        console.error(error);
        setStatus("The picture could not be drawn.");
      });
    return () => URL.revokeObjectURL(url);
  }, [result]);

  const copy = async () => {
    if (!image) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": image.blob }),
      ]);
      setStatus("Picture copied");
    } catch {
      // Some browsers can't copy pictures; the words still help.
      await navigator.clipboard.writeText(text).catch(() => {});
      setStatus("This browser can't copy pictures, so the result was copied as text");
    }
  };

  const save = () => {
    if (!image) return;
    const link = document.createElement("a");
    link.href = image.url;
    link.download = fileName;
    link.click();
    setStatus("Picture saved");
  };

  const send = () =>
    file && navigator.share({ files: [file], text }).catch(() => {});

  return (
    <div className="space-y-4">
      <div
        className="overflow-hidden rounded-lg border bg-secondary/40"
        style={{ aspectRatio: `${CARD.width} / ${CARD.height}` }}>
        {image && (
          // A blob URL, which next/image can't optimise.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.url}
            alt={`${Math.round(result.wpm)} words per minute at ${Math.round(result.accuracy)}% accuracy`}
            className="size-full animate-in duration-200 fade-in motion-reduce:animate-none"
          />
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={copy} disabled={!image}>
          <Copy />
          Copy picture
        </Button>
        <Button variant="secondary" onClick={save} disabled={!image}>
          <Download />
          Save
        </Button>
        {canShare && (
          <Button variant="secondary" onClick={send}>
            <Share />
            Share…
          </Button>
        )}
        <p role="status" className="ml-auto text-sm text-muted-foreground">
          {status}
        </p>
      </div>
    </div>
  );
}
