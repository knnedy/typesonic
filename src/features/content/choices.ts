export const MODES = {
  words: "Words",
  prose: "Prose",
  quotes: "Quotes",
  code: "Code",
  practice: "Weak keys",
  custom: "My texts",
} as const;
export const DIFFICULTIES = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
} as const;
export const LANGUAGES = {
  typescript: "TypeScript",
  python: "Python",
  go: "Go",
  rust: "Rust",
  sql: "SQL",
  web: "HTML and CSS",
} as const;

export type Mode = keyof typeof MODES;
export type Difficulty = keyof typeof DIFFICULTIES;
export type Language = keyof typeof LANGUAGES;

/** Everything that decides which texts a test uses. */
export type ContentChoice = {
  mode: Mode;
  /** For prose. */
  difficulty: Difficulty;
  /** For code. */
  language: Language;
  /** For common words. */
  punctuation: boolean;
  numbers: boolean;
  /** For the user's own texts. */
  textId: string | null;
};

/** The readable form of a `contentKey`. */
export function contentLabel(key: string): string {
  const [mode, ...options] = key.split("-");
  const names: Record<string, string> = { ...MODES, ...DIFFICULTIES, ...LANGUAGES };
  return [mode, ...options].map((part) => names[part] ?? part).join(", ");
}

/** Names one kind of content, such as "prose-easy". Results compare within it. */
export function contentKey(choice: ContentChoice): string {
  switch (choice.mode) {
    case "prose":
      return `prose-${choice.difficulty}`;
    case "code":
      return `code-${choice.language}`;
    case "quotes":
    case "practice":
      return choice.mode;
    case "custom":
      return choice.textId ? `custom-${choice.textId}` : "custom";
    case "words":
      return [
        "words",
        choice.punctuation && "punctuation",
        choice.numbers && "numbers",
      ]
        .filter(Boolean)
        .join("-");
  }
}
