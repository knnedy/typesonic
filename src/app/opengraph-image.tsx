import { ImageResponse } from "next/og";

export const alt = "TypeSonic: typing speed test";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: "#09090b",
          color: "#fafafa",
        }}>
        <div style={{ fontSize: 112, fontWeight: 700 }}>TypeSonic</div>
        <div style={{ fontSize: 44, color: "#a1a1aa", marginTop: 16 }}>
          How fast can you type?
        </div>
      </div>
    ),
    size
  );
}
