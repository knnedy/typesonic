import english from "./words.json";

const MIN_SENTENCE = 4;

type Options = {
  punctuation: boolean;
  numbers: boolean;
  /** The language's common words; English when left out. */
  words?: readonly string[];
  /** Spanish opens questions and exclamations with "¿" and "¡". */
  opensQuestions?: boolean;
  random?: () => number;
};

const OPENING: Record<string, string> = { "?": "¿", "!": "¡" };

/** Random everyday words, so no two tests are the same. */
export function makeWords(count: number, options: Options): string {
  const { punctuation, numbers, words = english, random = Math.random } = options;
  const result: string[] = [];
  let previous = "";
  let sentence = 0;
  let sentenceStart = 0;

  for (let i = 0; i < count; i++) {
    let word: string;
    do word = pick(words, random);
    while (word === previous);
    previous = word;

    if (numbers && random() < 0.12) {
      word = String(Math.floor(random() * 10 ** (1 + Math.floor(random() * 4))));
    }
    if (punctuation) {
      if (sentence === 0) {
        word = word[0].toUpperCase() + word.slice(1);
        sentenceStart = i;
      }
      sentence++;
      const left = count - 1 - i;
      const ends =
        left === 0 ||
        (sentence >= MIN_SENTENCE && left >= MIN_SENTENCE && random() < 0.14);
      word = punctuate(word, ends, random);
      result.push(word);
      const mark = OPENING[word.at(-1) ?? ""];
      if (ends && mark && options.opensQuestions) {
        result[sentenceStart] = mark + result[sentenceStart];
      }
      if (ends) sentence = 0;
      continue;
    }
    result.push(word);
  }
  return result.join(" ");
}

/** Common words, favouring those that contain the given letters. */
export function makePractice(
  count: number,
  letters: readonly string[],
  random: () => number = Math.random
): string {
  const words = english;
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    // Rare letters need words chosen for them, so take the letters in turn.
    const letter = letters[Math.floor(random() * letters.length)];
    const choices =
      letter !== undefined && random() < 0.8
        ? words.filter((word) => word.includes(letter))
        : words;
    let word: string;
    let tries = 0;
    do word = pick(choices.length ? choices : words, random);
    while (word === result.at(-1) && ++tries < 10);
    result.push(word);
  }
  return result.join(" ");
}

function punctuate(word: string, endsSentence: boolean, random: () => number) {
  if (endsSentence) return word + pick([".", ".", ".", "?", "!"], random);
  const chance = random();
  if (chance < 0.1) return `${word},`;
  if (chance < 0.13) return `"${word}"`;
  if (chance < 0.15) return `(${word})`;
  if (chance < 0.17) return `${word};`;
  return word;
}

const pick = <T>(items: readonly T[], random: () => number): T =>
  items[Math.floor(random() * items.length)];
