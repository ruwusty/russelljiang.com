import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// nothing here is dynamic, so next renders the png once at build.
export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "russell jiang, in a message box on a lined grid";

// the link preview is the site in miniature: one grey chat window on the
// lined grid, a black title bar, a white message box with a name tab. the
// font is the one the site uses (public/ds, from ds.css), read from disk so
// the card never depends on a network fetch. satori has no border-image, so
// the stepped pixel corners are plain rounded ones here.
const EDGE = "#494949";

export default async function OpengraphImage() {
  const font = await readFile(join(process.cwd(), "public", "ds", "nitrods-font.ttf"));

  const rows: [string, string][] = [
    ["degree", "data science & decisions @ unsw"],
    ["writing", "essays, mostly data-science-adjacent"],
    ["address", "russelljiang.com"],
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f1f1f1",
          backgroundImage:
            "linear-gradient(#c3c3c3 4px, transparent 4px), linear-gradient(90deg, #c3c3c3 4px, transparent 4px)",
          backgroundSize: "70px 70px",
          fontFamily: "ds-system",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 1040,
            padding: 16,
            background: "#aaaaaa",
            border: `6px solid ${EDGE}`,
            borderRadius: 18,
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "6px 22px",
              background: "#000000",
              border: "4px solid #fbfbfb",
              borderRadius: 14,
              color: "#ffffff",
              fontSize: 34,
            }}
          >
            overview
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 12,
              background: "#ffffff",
              border: `4px solid ${EDGE}`,
              borderRadius: 14,
              color: "#000000",
            }}
          >
            {/* the name tab in the box's corner */}
            <div
              style={{
                display: "flex",
                alignSelf: "flex-start",
                padding: "4px 28px 4px 18px",
                background: "#80acf9",
                borderRight: `4px solid ${EDGE}`,
                borderBottom: `4px solid ${EDGE}`,
                borderTopLeftRadius: 10,
                fontSize: 34,
              }}
            >
              russell
            </div>
            <div style={{ display: "flex", flexDirection: "column", padding: "18px 44px 44px" }}>
              <div style={{ display: "flex", fontSize: 104 }}>russell jiang</div>
              <div style={{ display: "flex", marginTop: 10, height: 4, background: "#c3c3c3" }} />
              <div style={{ display: "flex", flexDirection: "column", marginTop: 22 }}>
                {rows.map(([k, v]) => (
                  <div key={k} style={{ display: "flex", fontSize: 32, marginTop: 10 }}>
                    <div style={{ display: "flex", flexShrink: 0, width: 200, color: "#0059f3" }}>{k}</div>
                    <div style={{ display: "flex" }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "ds-system", data: font, weight: 400, style: "normal" }],
    }
  );
}
