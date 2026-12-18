import { expect, test } from "./helpers";

test("words, prose and quotes come in other languages", async ({ app, page }) => {
  await app.open();
  await page.getByRole("combobox", { name: "Text language" }).click();
  await page.getByRole("option", { name: "Spanish" }).click();
  const text = page.locator("p[lang=es]");
  await expect(text).toBeVisible();
  await app.input.focus();

  await app.type((await app.text()).slice(0, 30));
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();
  const { entries } = await app.history();
  expect(entries[0]).toMatchObject({ content: "words-es" });
});
