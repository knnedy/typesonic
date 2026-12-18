import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "TypeSonic: a typing test that feels good to type in, above a half-typed line";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (file: string) =>
  readFile(join(process.cwd(), "node_modules/geist/dist/fonts", file));

// The Sonic theme in dark mode.
const C = {
  background: "#0b0b0d",
  foreground: "#ededf0",
  muted: "#8e8e98",
  untyped: "#686872",
  sonic: "#9483ff",
  mistake: "#ff6369",
};

export default async function OpenGraphImage() {
  const [semibold, mono] = await Promise.all([
    font("geist-sans/Geist-SemiBold.ttf"),
    font("geist-mono/GeistMono-Regular.ttf"),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 88,
          background: C.background,
          color: C.foreground,
          fontFamily: "Geist",
        }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg
            width="52"
            height="52"
            viewBox="0 0 32 32"
            fill="none"
            strokeWidth="3"
            strokeLinecap="round">
            <path d="M3 16c2.2-9 6.3-9 8.5 0s6.3 9 8.5 0" stroke={C.foreground} />
            <path d="M26.5 5.5v21" stroke={C.sonic} />
          </svg>
          <span style={{ fontSize: 44, letterSpacing: "-0.02em" }}>
            TypeSonic
          </span>
        </div>
        <div
          style={{
            fontSize: 76,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            maxWidth: 900,
          }}>
          A typing test that feels good to type in.
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontFamily: "Geist Mono",
            fontSize: 34,
            color: C.untyped,
          }}>
          <span style={{ color: C.foreground }}>the sea was calm, and the&nbsp;</span>
          <span style={{ color: C.mistake }}>w</span>
          <span style={{ color: C.foreground }}>ind&nbsp;</span>
          <span
            style={{
              width: 4,
              height: 42,
              borderRadius: 2,
              background: C.sonic,
              marginRight: 2,
            }}
          />
          <span>came softly</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: semibold, weight: 600 },
        { name: "Geist Mono", data: mono, weight: 400 },
      ],
    }
  );
}
