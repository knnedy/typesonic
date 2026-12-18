export type CaretShape = "line" | "block" | "underline";

/** Each theme is a complete look: colours, fonts, caret and corners. */
export const THEMES = {
  sonic: { name: "Sonic", description: "Violet, clean and quick", caret: "line" },
  graphite: {
    name: "Graphite",
    description: "Black and white, wide and stark",
    caret: "block",
  },
  ember: {
    name: "Ember",
    description: "Warm, like a typewriter",
    caret: "underline",
  },
  lagoon: {
    name: "Lagoon",
    description: "Calm cyan, easy to read",
    caret: "line",
  },
  bloom: { name: "Bloom", description: "Pink, soft and round", caret: "underline" },
  moss: { name: "Moss", description: "Green, a terminal", caret: "block" },
  midnight: {
    name: "Midnight",
    description: "Gold on navy, set like a book",
    caret: "line",
  },
  dusk: { name: "Dusk", description: "Coral on plum, quirky letters", caret: "line" },
} as const satisfies Record<
  string,
  { name: string; description: string; caret: CaretShape }
>;

export type ThemeId = keyof typeof THEMES;

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
