import { expect, test } from "./helpers";

test("settings survive a reload", async ({ app, page }) => {
  await app.open();
  await page.getByRole("tab", { name: "60 seconds" }).click();
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("switch", { name: "Live WPM" }).click();
  await page.reload();
  await expect(page.getByRole("tab", { name: "60 seconds" })).toHaveAttribute(
    "aria-selected",
    "true"
  );
  await expect(page.getByText("wpm", { exact: true })).toHaveCount(0);
});

test("history survives a reload", async ({ app, page }) => {
  await app.open();
  await app.type("ab");
  await page.keyboard.press("Escape");
  await page.reload();
  await page.getByRole("link", { name: "History" }).click();
  await expect(
    page.getByRole("button", { name: /^Delete the test from/ })
  ).toHaveCount(1);
});

test("damaged saved data falls back to defaults", async ({ app, page }) => {
  await app.open({ duration: 7, theme: "gone" });
  await page.evaluate(() =>
    localStorage.setItem("typesonic:history", "{broken")
  );
  await page.reload();
  await expect(page.getByRole("tab", { name: "30 seconds" })).toHaveAttribute(
    "aria-selected",
    "true"
  );
});

test("a chosen layout remaps the keyboard", async ({ app, page }) => {
  await app.open();
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("combobox", { name: "Keyboard layout" }).click();
  await page.getByRole("option", { name: "Dvorak" }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  for (const key of ["KeyJ", "KeyD", "KeyP", "KeyP", "KeyS"]) {
    await page.keyboard.press(key);
  }
  await expect(app.input).toHaveValue("hello");
});

test("key sounds play, and stay off when disabled", async ({ app, page }) => {
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      document.documentElement.dataset.sounds = "played";
      return start.apply(this, args);
    };
  });
  const html = page.locator("html");
  await app.open();
  await app.type("a");
  await expect(app.input).toHaveValue("a");
  await expect(html).not.toHaveAttribute("data-sounds");

  await app.open({ soundEnabled: true });
  await page.waitForLoadState("networkidle");
  await app.type("a");
  await expect(html).toHaveAttribute("data-sounds", "played");
});

test("a theme applies at once and after a reload", async ({ app, page }) => {
  await app.open({ theme: "vaporwave" });
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "sonic");
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("button", { name: /^Ember/ }).click();
  await expect(html).toHaveAttribute("data-theme", "ember");
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "ember");
});
