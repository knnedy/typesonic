import { expect, test } from "./helpers";

test("typing starts the test, and ending it saves a result", async ({
  app,
  page,
}) => {
  await app.open();
  await app.type((await app.text()).slice(0, 100));
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();
  const { entries } = await app.history();
  expect(entries).toHaveLength(1);
  expect(entries[0]).toMatchObject({ content: "words", accuracy: 100, errors: 0 });
});

test("the text keeps going for a fast typist", async ({ app }) => {
  // 600 key presses: slow when the other tests run beside it.
  test.slow();
  await app.open({ mode: "prose", difficulty: "easy" });
  for (let i = 0; i < 4; i++) {
    const typed = (await app.input.inputValue()).length;
    await app.type((await app.text()).slice(typed, typed + 150));
  }
  await expect(app.input).toHaveJSProperty("readOnly", false);
  expect((await app.text()).length).toBeGreaterThanOrEqual(800);
});

test("code fills in its own indentation", async ({ app, page }) => {
  await app.open({ mode: "code", language: "python", duration: 60 });
  const text = await app.text();
  const part = text.slice(0, text.search(/\n +\S/) + 1);
  const indent = text.slice(part.length).match(/^ +/)![0];
  await app.type(part);
  await expect(app.input).toHaveValue(part + indent);
  await page.keyboard.press("Backspace");
  await expect(app.input).toHaveValue(part.trimEnd());
});

test("results credit the source of the text", async ({ app, page }) => {
  await app.open({ mode: "prose" });
  await app.type("ab");
  await page.keyboard.press("Escape");
  await expect(page.getByText(/^From .+ by .+ \(.+\)/)).toBeVisible();
});

test("a failed download offers common words instead", async ({ app, page }) => {
  await app.open();
  await page.route("**/content/**", (route) => route.abort());
  await page.getByRole("tab", { name: "Prose" }).click();
  await expect(page.getByRole("alert").getByText("downloaded")).toBeVisible();
  await page.getByRole("button", { name: "Type common words" }).click();
  await app.input.focus();
  await app.type("a");
  await expect(app.input).toHaveValue("a");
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

test("the key that wakes blurred text is not typed", async ({ app }) => {
  await app.open();
  await app.type("a");
  await app.input.blur();
  await app.type("x");
  await expect(app.input).toBeFocused();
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
  const typed = page.locator("[data-index].text-foreground, [data-index].text-mistake");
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

test("a result can be shared as a picture", async ({ app, page }) => {
  await app.open();
  await app.type((await app.text()).slice(0, 40));
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Share result" }).click();
  const dialog = page.getByRole("dialog", { name: "Share your result" });
  await expect(dialog.getByRole("img", { name: /words per minute/ })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Copy picture" })).toBeEnabled();
  await page.keyboard.press("Escape");
  // Tab then Enter still starts a new test after a result.
  await app.input.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Results" })).toHaveCount(0);
});
