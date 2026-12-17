import { count, isTypeable } from "./text.mts";
import type { Language } from "./sources.mts";

const LIMITS = { minLines: 3, maxLines: 16, minChars: 60, maxChars: 480, width: 72 };

const SKIP: Record<Language, RegExp> = {
  typescript: /^(import|export \*|export \{|declare|\/\/)/,
  python: /^(import|from|if __name__|@pytest|doctest)/,
  go: /^(package|import|\/\/)/,
  rust: /^(use|mod|pub mod|pub use|#\[cfg|#!\[|macro_rules)/,
  sql: /^(?!(select|with|insert|update|delete|create|alter|merge|values)\b)/i,
  web: /^(@import|<!--|<!doctype)/i,
};

/** Cuts a source file into short, complete pieces without comments. */
export function toSnippets(source: string, language: Language): string[] {
  const clean = stripComments(source.replace(/\r/g, ""), language)
    .replace(/\t/g, "    ")
    .replace(/[ ]+$/gm, "")
    .replace(/\n{2,}/g, "\n\n");
  const blocks =
    language === "sql"
      ? clean.split(/(?<=;)\n+/)
      : language === "web"
        ? clean.split(/\n\n|(?<=\n\s*\})\n/)
        : // A new piece starts at an unindented line after a blank one.
          clean.split(/\n\n(?=\S)/);
  return blocks
    .map((block) => dedent(block.replace(/^\n+|\s+$/g, "")))
    .filter((block) => isGood(block, language));
}

function stripComments(source: string, language: Language): string {
  switch (language) {
    case "python":
      return source
        .replace(/^[ ]*[rbf]?"""[\s\S]*?"""[ ]*\n/gm, "")
        .replace(/^[ ]*#.*\n/gm, "")
        .replace(/[ ]{2}# .*$/gm, "")
        // Docstrings leave a gap behind.
        .replace(/:\n\n+(?=[ ])/g, ":\n");
    case "sql":
      return source.replace(/^\s*--.*\n/gm, "").replace(/\s+-- .*$/gm, "");
    case "web":
      return source
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/\/\*[\s\S]*?\*\//g, "");
    default:
      return source
        .replace(/^[ \t]*\/\*[\s\S]*?\*\/[ \t]*\n/gm, "")
        .replace(/^[ \t]*\/\/.*\n/gm, "")
        .replace(/[ \t]+\/\/ .*$/gm, "");
  }
}

function dedent(block: string): string {
  const lines = block.split("\n");
  const indents = lines
    .filter(Boolean)
    .map((line) => line.length - line.trimStart().length);
  const shared = Math.min(...indents);
  return lines.map((line) => line.slice(shared)).join("\n");
}

function isGood(block: string, language: Language): boolean {
  const lines = block.split("\n");
  return (
    lines.length >= LIMITS.minLines &&
    lines.length <= LIMITS.maxLines &&
    block.length >= LIMITS.minChars &&
    block.length <= LIMITS.maxChars &&
    lines.every((line) => line.length <= LIMITS.width) &&
    isTypeable(block) &&
    !SKIP[language].test(block) &&
    !/lorem|https?:|data:|\/\*|base64/i.test(block) &&
    ["()", "[]", "{}"].every(
      ([open, close]) => count(block, open) === count(block, close)
    ) &&
    isComplete(block, language)
  );
}

function isComplete(block: string, language: Language): boolean {
  const last = block.split("\n").at(-1) ?? "";
  if (language === "sql") {
    return last.endsWith(";") && count(block, "$$") % 2 === 0;
  }
  if (language === "python") return !/[:,(\\]$/.test(last);
  if (language === "web") {
    return block.startsWith("<")
      ? hasClosedTags(block)
      : last === "}" && !/^[^{]*</.test(block);
  }
  return /[};)]$/.test(last);
}

function hasClosedTags(html: string): boolean {
  if (!html.endsWith(">")) return false;
  const open: string[] = [];
  for (const [tag, slash, name] of html.matchAll(/<(\/?)([a-z][\w-]*)[^>]*>/gi)) {
    if (/^(br|hr|img|input|link|meta|source|col|area|wbr)$/i.test(name)) continue;
    if (!slash) {
      if (!tag.endsWith("/>")) open.push(name);
    } else if (open.pop() !== name) return false;
  }
  return open.length === 0;
}
