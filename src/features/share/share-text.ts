import { contentLabel } from "@/features/content/choices";
import { SITE } from "@/lib/site";

export type ShareableResult = {
  wpm: number;
  accuracy: number;
  content: string;
  duration: number;
};

/** "Words, punctuation · 30 seconds", as shown on the card. */
export function testName({ content, duration }: ShareableResult): string {
  return `${contentLabel(content)} · ${duration} seconds`;
}

/** The words that go with a shared card, and the card's file name. */
export function shareSummary(result: ShareableResult) {
  const wpm = Math.round(result.wpm);
  const accuracy = Math.round(result.accuracy);
  return {
    text: `${wpm} wpm at ${accuracy}% accuracy on TypeSonic (${testName(result)}). ${SITE.url}`,
    fileName: `typesonic-${wpm}-wpm.png`,
  };
}
