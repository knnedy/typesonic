/** Straight quotes, plain dashes and single spaces, as a keyboard types them. */
export function toPlain(text: string): string {
  return text
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s*(\u2014|--+)\s*/g, " - ")
    .replace(/[\u2010-\u2013\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u00a0\u2009\u202f]/g, " ")
    .replace(/[ \t\r\n]+/g, " ")
    .trim();
}

/** What a language writes beyond plain ASCII, and how its sentences start. */
export type Script = {
  /** Letters and marks a keyboard for the language types, in both cases. */
  letters: string;
  /** Character class body of capital letters. */
  upper: string;
  /** Marks that may open a sentence, such as Spanish "¿". */
  opening: string;
  /** Words ending in a full stop that don't end a sentence. */
  abbreviations: string;
};

export const ENGLISH: Script = {
  letters: "",
  upper: "A-Z",
  opening: "",
  abbreviations:
    "[A-Z]|Mr|Mrs|Ms|Dr|St|Jr|Sr|No|vs|Lt|Col|Gen|Capt|Prof|Rev|Hon|Mt|Esq|etc|c|ca|e\\.g|i\\.e",
};

const lowerOf = (script: Script) =>
  [...script.letters].filter((c) => c !== c.toUpperCase()).join("");

export const isTypeable = (text: string, script = ENGLISH) =>
  new RegExp(`^[\\x20-\\x7e\\n${script.letters}]+$`).test(text);

/** Groups whole sentences of a paragraph into passages of a similar length. */
export function toPassages(
  paragraph: string,
  { min, max }: { min: number; max: number },
  script = ENGLISH
): string[] {
  // Not after initials or titles such as "J." and "Mr."
  const { abbreviations, opening, upper } = script;
  const sentences = paragraph.split(
    new RegExp(
      `(?<=[.!?]["']?)(?<!\\b(?:${abbreviations})\\.) (?=["'${opening}]?[${upper}])`
    )
  );
  const passages: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    const next = current ? `${current} ${sentence}` : sentence;
    if (next.length > max) {
      if (current.length >= min) passages.push(current);
      current = sentence.length <= max ? sentence : "";
    } else {
      current = next;
    }
  }
  if (current.length >= min) passages.push(current);
  return passages.filter((passage) => isWhole(passage, script));
}

export function isWhole(passage: string, script = ENGLISH): boolean {
  const quotes = passage.match(/"/g)?.length ?? 0;
  return (
    new RegExp(`^["'${script.opening}]?[${script.upper}]`).test(passage) &&
    /[.!?]["']?$/.test(passage) &&
    quotes % 2 === 0 &&
    count(passage, "(") === count(passage, ")") &&
    !/[[\]{}<>|\\^~_*=]/.test(passage)
  );
}

export const count = (text: string, part: string) => text.split(part).length - 1;

export function wordsOf(text: string, script = ENGLISH): string[] {
  const letter = `[a-z${lowerOf(script)}]`;
  return text.toLowerCase().match(new RegExp(`${letter}+(?:'${letter}+)?`, "g")) ?? [];
}

/**
 * How hard a passage is to type: long words, rare words, and anything that
 * needs Shift or the number row.
 */
export function hardness(
  text: string,
  common: ReadonlySet<string>,
  script = ENGLISH
): number {
  const words = wordsOf(text, script);
  const letters = words.reduce((sum, word) => sum + word.length, 0);
  const rare = words.filter((word) => !common.has(word)).length;
  const special =
    text.match(new RegExp(`[^a-z${lowerOf(script)} ]`, "g"))?.length ?? 0;
  return (
    letters / words.length +
    6 * (rare / words.length) +
    15 * (special / text.length)
  );
}
