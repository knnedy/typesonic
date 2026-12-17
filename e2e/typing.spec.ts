import { expect, test } from "./helpers";

test("typing starts the test, and finishing the text saves a result", async ({
  app,
  page,
}) => {
  await app.open({ difficulty: "code", duration: 120 });
  const text = await app.text();
  expect(text).toContain("\n");
  await app.type(text);

  await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();
  const { entries } = await app.history();
  expect(entries).toHaveLength(1);
  expect(entries[0]).toMatchObject({ accuracy: 100, errors: 0 });
});

test("running out of time saves once", async ({ app, page }) => {
  await app.open({ duration: 15 });
  await app.type("ab");
  await expect(page.getByRole("heading", { name: "Results" })).toBeVisible({
    timeout: 17_000,
  });
  expect((await app.history()).entries).toHaveLength(1);
});

test("tab then enter restarts, escape ends", async ({ app, page }) => {
  await app.open();
  await app.type("ab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(app.input).toHaveValue("");
  await expect(app.input).toBeFocused();
  expect((await app.history()).entries).toHaveLength(0);

  await app.type("ab");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();
  await app.type("c");
  await expect(app.input).toHaveValue("ab");
});

test("a key resumes typing after the text loses focus", async ({ app }) => {
  await app.open();
  await app.type("a");
  await app.input.blur();
  await app.type("b");
  await expect(app.input).toHaveValue("ab");
});

test("text can only be added or removed at the end", async ({ app, page }) => {
  await app.open();
  await app.type("abc");
  for (const key of ["ArrowLeft", "Home", "Control+a"]) {
    await page.keyboard.press(key);
    await app.type("x");
  }
  await expect(app.input).toHaveValue("abcxxx");
});

test("pasting is blocked", async ({ app, context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await app.open();
  await page.evaluate(() => navigator.clipboard.writeText("pasted"));
  await page.keyboard.press("Control+v");
  await app.type("a");
  await expect(app.input).toHaveValue("a");
});

test("an accent being composed is not counted yet", async ({ app, page }) => {
  await app.open();
  const typed = page.locator("[data-index].text-primary, [data-index].text-red-500");
  const client = await page.context().newCDPSession(page);
  await client.send("Input.imeSetComposition", {
    text: "´",
    selectionStart: 1,
    selectionEnd: 1,
  });
  await expect(typed).toHaveCount(0);
  await client.send("Input.insertText", { text: "é" });
  await expect(typed).toHaveCount(1);
});
