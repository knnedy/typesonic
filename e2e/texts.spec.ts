import { expect, test } from "./helpers";

test("quotes credit the person", async ({ app, page }) => {
  await app.open({ mode: "quotes" });
  await app.type((await app.text()).slice(0, 20));
  await page.keyboard.press("Escape");
  await expect(page.getByRole("link", { name: /^Quotes by/ })).toBeVisible();
});

test("a text of your own can be added, typed, continued and deleted", async ({
  app,
  page,
}) => {
  const body = Array.from({ length: 30 }, (_, i) => `This is line ${i}.`).join(" ");
  await app.open();
  await page.getByRole("tab", { name: "My texts" }).click();
  await page.getByRole("button", { name: "Add a text" }).click();
  await page.getByLabel("Title (optional)").fill("My speech");
  await page.getByLabel("Text", { exact: true }).fill(body);
  await page.getByRole("button", { name: "Save and type" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(app.input).toBeFocused();

  await expect.poll(() => app.text()).toContain("This is line 0.");
  await app.type((await app.text()).slice(0, 170));
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();
  await page.getByRole("button", { name: "New test" }).click();
  await expect.poll(() => app.text()).not.toContain("line 0.");
  await page.getByRole("button", { name: "Back to the start" }).click();
  await expect.poll(() => app.text()).toContain("line 0.");

  await page.getByRole("link", { name: "History" }).click();
  await expect(page.getByRole("cell", { name: "My speech" })).toBeVisible();

  await page.goto("/");
  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete for good?" }).click();
  await expect(page.getByText("Practise with a text of your own")).toBeVisible();
});

test("the text dialog fits on a phone", async ({ app, page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await app.open({ mode: "custom" }, { text: false });
  await page.getByRole("button", { name: "Add a text" }).click();
  await page.getByLabel("Text", { exact: true }).fill("A line of text.\n".repeat(80));
  const save = page.getByRole("button", { name: "Save and type" });
  await save.scrollIntoViewIfNeeded();
  await save.click();
  await expect(page.locator("[data-index]").first()).toBeVisible();
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - innerWidth
  );
  expect(extra).toBeLessThanOrEqual(0);
});
