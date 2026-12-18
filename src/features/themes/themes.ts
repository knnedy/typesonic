/** Each theme is a complete look: colours, typing font, caret and corners. */
export const THEMES = {
  sonic: { name: "Sonic", description: "Violet on cool grey" },
  graphite: { name: "Graphite", description: "Black and white, block caret" },
  ember: { name: "Ember", description: "Orange on warm grey" },
  lagoon: { name: "Lagoon", description: "Cyan on blue grey" },
  bloom: { name: "Bloom", description: "Pink and round" },
  moss: { name: "Moss", description: "Green on olive, block caret" },
  midnight: { name: "Midnight", description: "Gold on deep navy" },
} as const;

export type ThemeId = keyof typeof THEMES;

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
