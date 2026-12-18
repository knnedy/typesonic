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

/** The languages of words, prose and quotes. */
export const TEXT_LANGUAGES = {
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  sw: "Swahili",
} as const;

export type Mode = keyof typeof MODES;
export type TextLanguage = keyof typeof TEXT_LANGUAGES;
export type Difficulty = keyof typeof DIFFICULTIES;
export type Language = keyof typeof LANGUAGES;

/** Everything that decides which texts a test uses. */
export type ContentChoice = {
  mode: Mode;
  /** For prose. */
  difficulty: Difficulty;
  /** For code. */
  language: Language;
  /** For words, prose and quotes. */
  textLanguage: TextLanguage;
  /** For common words. */
  punctuation: boolean;
  numbers: boolean;
  /** For the user's own texts. */
  textId: string | null;
};

/** The readable form of a `contentKey`. */
export function contentLabel(key: string): string {
  const [mode, ...options] = key.split("-");
  const names: Record<string, string> = {
    ...MODES,
    ...DIFFICULTIES,
    ...LANGUAGES,
    ...TEXT_LANGUAGES,
  };
  return [mode, ...options].map((part) => names[part] ?? part).join(", ");
}

/** Whether a mode comes in the text languages. */
export const hasTextLanguage = (mode: Mode) =>
  mode === "words" || mode === "prose" || mode === "quotes";

/**
 * Names one kind of content, such as "prose-easy", or "prose-easy-es" in
 * Spanish. Results compare within it.
 */
export function contentKey(choice: ContentChoice): string {
  const key = baseKey(choice);
  const language = choice.textLanguage;
  return hasTextLanguage(choice.mode) && language !== "en"
    ? `${key}-${language}`
    : key;
}

function baseKey(choice: ContentChoice): string {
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
