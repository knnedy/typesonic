import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { expect, seedKeys, test } from "./helpers";

/** Saves made-up results, newest first. */
const seed = (page: Page, count: number) =>
  page.evaluate((count) => {
    const entries = Array.from({ length: count }, (_, i) => ({
      id: `test-${i}`,
      date: new Date(Date.UTC(2026, 11, 18) - i * 3_600_000).toISOString(),
      content: i % 3 ? "words" : "prose-easy",
      duration: i % 2 ? 30 : 60,
      wpm: 70 - i / 2 + (i % 5),
      rawWpm: 75 - i / 2,
      accuracy: 92 + (i % 7),
      consistency: 70,
      errors: 1,
      mistakes: 3,
      correctWords: 30,
      elapsedMs: i === 1 ? 5_000 : 60_000,
    }));
    const state = { entries, bests: { "words-30": 72, "prose-easy-60": 70 }, streak: 0 };
    localStorage.setItem("typesonic:history", JSON.stringify({ state, version: 2 }));
  }, count);

test("results show numbers and a chart that can be read by keyboard", async ({
  app,
  page,
}) => {
  await app.open({ mode: "prose", duration: 15 });
  await app.type((await app.text()).slice(0, 60));
  await page.waitForTimeout(2_200);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("status")).toContainText("words per minute");
  for (const name of ["Raw WPM", "Consistency", "Mistakes"]) {
    await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
  }
  const chart = page.getByRole("img", { name: "Speed during the test" });
  await chart.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("figure").getByText("WPM so far")).toHaveCount(2);
  await page.getByRole("button", { name: "Table" }).click();
  await expect(page.getByRole("columnheader", { name: "WPM so far" })).toBeVisible();

  await app.input.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Results" })).toHaveCount(0);
  await expect(app.input).toBeFocused();
});

test("history filters, pages and deletes", async ({ app, page }) => {
  await app.open();
  await seed(page, 45);
  await page.goto("/history");
  const rows = page.getByRole("button", { name: /^Delete the test from/ });
  await expect(rows).toHaveCount(20);
  await page.getByRole("button", { name: "Show more" }).click();
  await expect(rows).toHaveCount(40);

  await page.getByRole("combobox", { name: "Content" }).click();
  await page.getByRole("option", { name: "Prose, Easy" }).click();
  await expect(rows).toHaveCount(15);
  await rows.first().click();
  await expect(rows).toHaveCount(14);
  await page.reload();
  await expect(rows).toHaveCount(20);
  expect((await app.history()).entries).toHaveLength(44);
});

test("data can be exported, deleted and imported again", async ({ app, page }) => {
  await app.open();
  await seed(page, 5);
  await page.goto("/history");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export" }).click();
  const file = await (await download).path();
  expect(JSON.parse(await readFile(file, "utf8")).app).toBe("typesonic");

  await page.getByRole("button", { name: "Delete all results" }).click();
  await page.getByRole("button", { name: "Keep them" }).click();
  expect((await app.history()).entries).toHaveLength(5);
  await page.getByRole("button", { name: "Delete all results" }).click();
  await page.getByRole("button", { name: "Delete results" }).click();
  await expect(page.getByText("No results yet")).toBeVisible();

  const input = page.getByLabel("Backup file");
  await input.setInputFiles({
    name: "other.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await expect(page.getByText("not a TypeSonic backup")).toBeVisible();
  await input.setInputFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: await readFile(file),
  });
  await expect(page.getByText("5 new results")).toBeVisible();
  expect((await app.history()).bests).toEqual({ "words-30": 72, "prose-easy-60": 70 });
});

test("nothing is wider than a phone", async ({ app, page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await app.open();
  await seed(page, 30);
  for (const path of ["/", "/history", "/about"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth
    );
    expect(extra, path).toBeLessThanOrEqual(0);
  }
});

test("the keyboard shows how each key is doing", async ({ app, page }) => {
  await app.open();
  await seedKeys(page);
  await seed(page, 1);
  await page.goto("/history");
  const section = page.locator("section", {
    has: page.getByRole("heading", { name: "Your keys" }),
  });
  await section.getByText("V", { exact: true }).first().hover();
  await expect(section.getByText("V: 75% accurate, 400 ms")).toBeVisible();
  await section.getByRole("button", { name: "Speed" }).click();
  await expect(section.getByText("Over 280 ms")).toBeVisible();
  await section.getByRole("button", { name: "Table" }).click();
  await expect(section.getByRole("row")).toHaveCount(27);
});
