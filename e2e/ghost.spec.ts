import { expect, test } from "./helpers";

test("a ghost races at the pace of the best run", async ({ app, page }) => {
  await app.open({ duration: 15 });
  await expect(page.getByRole("button", { name: "Race your best" })).toHaveCount(0);
  await page.evaluate(() => {
    const pace = Array.from({ length: 15 }, (_, i) => (i + 1) * 10);
    const state = {
      entries: [],
      bests: { "words-15": 120 },
      paces: { "words-15": pace },
      streak: 0,
    };
    localStorage.setItem("typesonic:history", JSON.stringify({ state, version: 2 }));
  });
  await page.reload();
  await page.getByRole("button", { name: "Race your best" }).click();
  const ghost = page.locator("[data-slot=ghost]");
  await expect(ghost).toHaveCount(1);
  const start = await ghost.evaluate((el) => (el as HTMLElement).style.transform);
  await app.input.focus();
  await app.type((await app.text()).slice(0, 3));
  await expect(page.getByText("behind your best")).toBeVisible();
  expect(
    await ghost.evaluate((el) => (el as HTMLElement).style.transform)
  ).not.toBe(start);
  await page.keyboard.press("Escape");
  await expect(ghost).toHaveCount(0);
});
