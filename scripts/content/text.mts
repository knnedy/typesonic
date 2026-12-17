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

export const isTypeable = (text: string) => /^[\x20-\x7e\n]+$/.test(text);

/** Groups whole sentences of a paragraph into passages of a similar length. */
export function toPassages(
  paragraph: string,
  { min, max }: { min: number; max: number }
): string[] {
  // Not after initials or titles such as "J." and "Mr."
  const sentences = paragraph.split(
    /(?<=[.!?]["']?)(?<!\b(?:[A-Z]|Mr|Mrs|Ms|Dr|St|Jr|Sr|No|vs|Lt|Col|Gen|Capt|Prof|Rev|Hon|Mt|Esq|etc|c|ca|e\.g|i\.e)\.) (?=["']?[A-Z])/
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
  return passages.filter(isWhole);
}

export function isWhole(passage: string): boolean {
  const quotes = passage.match(/"/g)?.length ?? 0;
  return (
    /^["']?[A-Z]/.test(passage) &&
    /[.!?]["']?$/.test(passage) &&
    quotes % 2 === 0 &&
    count(passage, "(") === count(passage, ")") &&
    !/[[\]{}<>|\\^~_*=]/.test(passage)
  );
}

export const count = (text: string, part: string) => text.split(part).length - 1;

export const wordsOf = (text: string) =>
  text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) ?? [];

/**
 * How hard a passage is to type: long words, rare words, and anything that
 * needs Shift or the number row.
 */
export function hardness(text: string, common: ReadonlySet<string>): number {
  const words = wordsOf(text);
  const letters = words.reduce((sum, word) => sum + word.length, 0);
  const rare = words.filter((word) => !common.has(word)).length;
  const special = text.match(/[^a-z ]/g)?.length ?? 0;
  return (
    letters / words.length +
    6 * (rare / words.length) +
    15 * (special / text.length)
  );
}
