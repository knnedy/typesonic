import { expect, seedKeys, test } from "./helpers";

test("weak key practice explains itself, then favours weak letters", async ({
  app,
  page,
}) => {
  await app.open({ mode: "practice" });
  await expect(page.getByText("Type a few more tests")).toBeVisible();
  await seedKeys(page);
  await page.reload();
  await expect(page.getByText(/^Practising/)).toContainText(/v k|k v/);
  const words = (await app.text()).split(" ");
  const weak = words.filter((word) => /[vk]/.test(word));
  expect(weak.length / words.length).toBeGreaterThan(0.2);
});
