import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useSettings } from "@/features/settings/settings-store";
import { createStorage, isRecord } from "@/lib/storage";
import { contentLabel } from "./choices";

/** Together these stay well below what a browser lets a site save. */
export const MAX_LENGTH = 50_000;
export const MAX_TEXTS = 20;
const MAX_TITLE = 60;
/** Pieces end at a sentence or line once they are this long. */
const PIECE = { min: 150, max: 400 };

export type CustomText = {
  id: string;
  title: string;
  text: string;
  /** The piece to go on with. */
  position: number;
};

type State = { texts: CustomText[] };

export const useTexts = create<State>()(
  persist((): State => ({ texts: [] }), {
    name: "typesonic:texts",
    version: 1,
    storage: createStorage(parseTexts),
  })
);

/** The text chosen in the settings, unless it was deleted. */
export function useCustomText(): CustomText | undefined {
  const id = useSettings((s) => s.textId);
  return useTexts((s) => s.texts.find((text) => text.id === id));
}

/** Like `contentLabel`, but names the user's own texts by their title. */
export function useContentLabel(): (key: string) => string {
  const texts = useTexts((s) => s.texts);
  return (key) => {
    if (!key.startsWith("custom-")) return contentLabel(key);
    const id = key.slice("custom-".length);
    return texts.find((text) => text.id === id)?.title ?? "Deleted text";
  };
}

/** Adds a text, or changes the one with this id. Returns its id. */
export function saveText(
  { title, text }: { title: string; text: string },
  id?: string
): string {
  const { texts } = useTexts.getState();
  const tidy = tidyText(text).slice(0, MAX_LENGTH).trimEnd();
  const before = texts.find((saved) => saved.id === id);
  const next: CustomText = {
    id: before?.id ?? newId(),
    title: title.trim().slice(0, MAX_TITLE) || titleFor(tidy),
    text: tidy,
    position: before?.text === tidy ? before.position : 0,
  };
  useTexts.setState({
    texts: before
      ? texts.map((saved) => (saved === before ? next : saved))
      : [...texts, next],
  });
  return next.id;
}

export function deleteText(id: string) {
  useTexts.setState(({ texts }) => ({
    texts: texts.filter((text) => text.id !== id),
  }));
}

export function setPosition(id: string, position: number) {
  useTexts.setState(({ texts }) => ({
    texts: texts.map((text) => (text.id === id ? { ...text, position } : text)),
  }));
}

/** Adds the texts that aren't here yet, as far as there is room. */
export function mergeTexts(added: CustomText[]) {
  useTexts.setState(({ texts }) => {
    const known = new Set(texts.map(({ id }) => id));
    const missing = added.filter(({ id }) => !known.has(id));
    return { texts: [...texts, ...missing].slice(0, MAX_TEXTS) };
  });
}

/** Turns pasted text into something a keyboard can type. */
export function tidyText(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s*\u2014\s*/g, " - ")
    .replace(/[\u2010-\u2013\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\t/g, "  ")
    .replace(/[\u00a0\u2000-\u200a\u202f\u3000]/g, " ")
    // Emoji, invisible and control characters.
    .replace(/[\u{10000}-\u{10ffff}]|\p{Extended_Pictographic}|[\p{Cf}\ufe0f]|(?!\n)\p{Cc}/gu, "")
    .replace(/ +$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .normalize("NFC");
}

/** Cuts a text into pieces that add up to it, ready to start over after. */
export function splitText(text: string): string[] {
  const pieces: string[] = [];
  let current = "";
  for (const word of text.match(/\S+\s*/g) ?? []) {
    current += word;
    const ends = /\n|[.!?]["')]*\s*$/.test(word);
    if ((ends && current.length >= PIECE.min) || current.length >= PIECE.max) {
      pieces.push(current);
      current = "";
    }
  }
  if (current) pieces.push(current);
  if (pieces.length === 0) return [];
  const gap = text.includes("\n") ? "\n" : " ";
  pieces.push(pieces.pop()!.trimEnd() + gap);
  return pieces;
}

export function parseTexts(value: unknown): State | null {
  if (!isRecord(value) || !Array.isArray(value.texts)) return null;
  const texts = value.texts.flatMap((saved): CustomText[] => {
    if (!isRecord(saved)) return [];
    const { id, title, position } = saved;
    if (typeof id !== "string" || !/^[a-z0-9]+$/.test(id)) return [];
    if (typeof title !== "string" || typeof saved.text !== "string") return [];
    const text = tidyText(saved.text).slice(0, MAX_LENGTH).trimEnd();
    if (!text) return [];
    const valid = Number.isInteger(position) && (position as number) >= 0;
    return [
      {
        id,
        title: title.slice(0, MAX_TITLE) || titleFor(text),
        text,
        position: valid ? (position as number) : 0,
      },
    ];
  });
  return { texts: texts.slice(0, MAX_TEXTS) };
}

function titleFor(text: string): string {
  const line = text.split("\n")[0];
  return line.length <= 30 ? line : `${line.slice(0, 30).trimEnd()}...`;
}

const newId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
