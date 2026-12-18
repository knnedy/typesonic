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

test("plain letters count for accented ones unless asked", async ({ app, page }) => {
  await app.open({ mode: "prose", textLanguage: "fr" });
  const plain = (await app.text())
    .slice(0, 60)
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
  await app.type(plain);
  await page.keyboard.press("Escape");
  const { entries } = await app.history();
  expect(entries[0]).toMatchObject({ content: "prose-medium-fr", errors: 0 });
});

test("accents can be required in the settings", async ({ app, page }) => {
  await app.open({ mode: "prose", textLanguage: "fr", exactAccents: true });
  const text = (await app.text()).slice(0, 200);
  const accented = text.search(/[àâçéèêëîïôùûüÿ]/i);
  test.skip(accented < 0, "no accented letter near the start");
  const typed = text.slice(0, accented + 1).normalize("NFD").replace(/\p{M}/gu, "");
  await app.type(typed);
  await page.keyboard.press("Escape");
  const { entries } = await app.history();
  expect(entries[0]).toMatchObject({ errors: 1 });
});
