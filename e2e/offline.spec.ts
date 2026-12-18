import { expect, test } from "./helpers";

test.use({ serviceWorkers: "allow" });

const saveSettings = (page: import("@playwright/test").Page, settings: object) =>
  page.evaluate((state) => {
    const saved = { state: { soundEnabled: false, ...state }, version: 2 };
    localStorage.setItem("typesonic:settings", JSON.stringify(saved));
  }, settings);

test("the app works offline after one visit", async ({ app, page, context }) => {
  await app.open();
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Fonts reach the cache after the page reports them.
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const keys = await (await caches.open("files-v1")).keys();
        return keys.some((request) => request.url.endsWith(".woff2"));
      })
    )
    .toBe(true);

  await context.setOffline(true);
  await saveSettings(page, { mode: "prose" });
  await page.reload();
  await app.input.focus();
  await app.type((await app.text()).slice(0, 40));
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();
  expect((await app.history()).entries[0]).toMatchObject({ content: "prose-medium" });

  await page.getByRole("link", { name: "History" }).click();
  await expect(page).toHaveURL(/\/history$/);
  await expect(page.getByText("prose", { exact: false }).first()).toBeVisible();

  await saveSettings(page, { mode: "quotes", textLanguage: "de" });
  await page.goto("/");
  await expect(page.getByText("You're offline.")).toBeVisible();
});
