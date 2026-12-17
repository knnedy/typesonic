import { expect, test } from "./helpers";

test("quotes credit the person", async ({ app, page }) => {
  await app.open({ mode: "quotes" });
  await app.type((await app.text()).slice(0, 20));
  await page.keyboard.press("Escape");
  await expect(page.getByRole("link", { name: /^Quotes by/ })).toBeVisible();
});
