// Draws the favicon and app icons from the mark: `node scripts/icons.mjs`.
// Needs the Chrome that Playwright uses for the e2e tests.
import { writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const WAVE = "M3 16c2.2-9 6.3-9 8.5 0s6.3 9 8.5 0";
const CARET = "M26.5 5.5v21";
const DARK = { tile: "#0b0b0d", wave: "#ededf0", caret: "#9483ff" };

/** The mark on a dark tile; `scale` is how much of the tile it fills. */
const tile = ({ radius, scale }) => {
  const size = 32 * scale;
  const offset = (32 - size) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="${radius}" fill="${DARK.tile}"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})" fill="none" stroke-width="3" stroke-linecap="round">
    <path d="${WAVE}" stroke="${DARK.wave}"/><path d="${CARET}" stroke="${DARK.caret}"/>
  </g></svg>`;
};

// Browser tabs: no tile, coloured for the tab's light or dark theme.
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke-width="3" stroke-linecap="round">
  <style>.w{stroke:#0b0b0c}.c{stroke:#6449f5}@media (prefers-color-scheme:dark){.w{stroke:#ededf0}.c{stroke:#9483ff}}</style>
  <path class="w" d="${WAVE}"/><path class="c" d="${CARET}"/>
</svg>
`;

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
const png = async (svg, size) => {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`
  );
  return page.screenshot({ omitBackground: true });
};

/** An .ico holding PNG images, which every current browser reads. */
const ico = (images) => {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size % 256, entry);
    header.writeUInt8(size % 256, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.data)]);
};

const rounded = tile({ radius: 7, scale: 0.62 });
const fullBleed = tile({ radius: 0, scale: 0.62 });
const maskable = tile({ radius: 0, scale: 0.5 });

await writeFile("src/app/icon.svg", favicon);
// One page draws them all, so one at a time.
const sizes = [];
for (const size of [16, 32, 48]) {
  sizes.push({ size, data: await png(tile({ radius: 6, scale: 0.78 }), size) });
}
await writeFile("src/app/favicon.ico", ico(sizes));
await writeFile("src/app/apple-icon.png", await png(fullBleed, 180));
await writeFile("public/icon-192.png", await png(rounded, 192));
await writeFile("public/icon-512.png", await png(rounded, 512));
await writeFile("public/icon-maskable.png", await png(maskable, 512));
await browser.close();
