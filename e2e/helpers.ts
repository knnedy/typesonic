import { test as base, expect, type Page } from "@playwright/test";

type Saved = Record<string, unknown>;

export class App {
  constructor(readonly page: Page) {}

  get input() {
    return this.page.getByLabel("Typing input");
  }

  /** Opens the test page with these settings saved and no history. */
  async open(settings: Saved = {}, expected = { text: true }) {
    await this.page.goto("/about");
    await this.page.evaluate((state) => {
      localStorage.clear();
      const saved = { state, version: 1 };
      localStorage.setItem("typesonic:settings", JSON.stringify(saved));
    }, { mode: "words", soundEnabled: false, ...settings });
    await this.page.goto("/");
    await expect(this.input).toBeFocused();
    if (!expected.text) return;
    await expect(this.page.locator("[data-index]").first()).toBeVisible();
  }

  async text() {
    const shown = await this.page
      .locator("p", { has: this.page.locator("[data-index]") })
      .textContent();
    return (shown ?? "").replaceAll("↵", "");
  }

  /** The app fills in indentation itself, like an editor. */
  type(text: string) {
    return this.page.keyboard.type(text.replace(/\n\s+/g, "\n"));
  }

  history(): Promise<{ entries: Saved[]; bests: Saved }> {
    return this.page.evaluate(() => {
      const saved = localStorage.getItem("typesonic:history");
      return saved ? JSON.parse(saved).state : { entries: [], bests: {} };
    });
  }
}

/** Every test also fails on uncaught page errors. */
export const test = base.extend<{ app: App }>({
  app: async ({ page }, run) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    await run(new App(page));
    expect(errors).toEqual([]);
  },
});

export { expect };

/** Saves key totals where v and k are clearly the weakest. */
export const seedKeys = (page: Page) =>
  page.evaluate(() => {
    const keys = Object.fromEntries(
      "abcdefghijklmnopqrstuvwxyz"
        .split("")
        .map((key) => [
          key,
          "vk".includes(key) ? [60, 15, 40, 16_000] : [200, 4, 190, 26_000],
        ])
    );
    localStorage.setItem(
      "typesonic:keys",
      JSON.stringify({ state: { keys }, version: 1 })
    );
  });
