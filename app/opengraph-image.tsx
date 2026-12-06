import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// nothing here is dynamic, so next renders the png once at build.
export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "russell jiang, in a windows 98 window";

// the link preview is the site in miniature: one 98 window on a white page.
// the font is the pixel one 98.css ships (satori reads woff, not woff2), read
// from disk so the card never depends on a network fetch. it has latin only:
// no japanese in here, satori would draw it as tofu.
const font = (name: string) => readFile(join(process.cwd(), "node_modules", "98.css", "dist", name));

const SILVER = "#c0c0c0";
// 98's two-tone bevels, as borders: light on the top-left, dark bottom-right
const raised = {
  borderTop: "4px solid #ffffff",
  borderLeft: "4px solid #ffffff",
  borderRight: "4px solid #0a0a0a",
  borderBottom: "4px solid #0a0a0a",
};
const sunken = {
  borderTop: "4px solid #808080",
  borderLeft: "4px solid #808080",
  borderRight: "4px solid #ffffff",
  borderBottom: "4px solid #ffffff",
};

function Control({ glyph }: { glyph: string }) {
  return (
    <div
      style={{
        ...raised,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 44,
        height: 40,
        marginLeft: 6,
        background: SILVER,
        color: "#000",
        fontSize: 26,
        fontWeight: 700,
      }}
    >
      {glyph}
    </div>
  );
}

export default async function OpengraphImage() {
  const [regular, bold] = await Promise.all([font("ms_sans_serif.woff"), font("ms_sans_serif_bold.woff")]);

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
          background: "#ffffff",
          fontFamily: "MS Sans Serif",
        }}
      >
        <div style={{ ...raised, display: "flex", flexDirection: "column", width: 1040, background: SILVER, padding: 6 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "8px 8px 8px 16px",
              background: "linear-gradient(90deg, #000080, #1084d0)",
              color: "#ffffff",
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            <div style={{ display: "flex" }}>c:\personal\overview - russell explorer</div>
            <div style={{ display: "flex" }}>
              <Control glyph="_" />
              <Control glyph="□" />
              <Control glyph="×" />
            </div>
          </div>

          <div
            style={{
              ...sunken,
              display: "flex",
              flexDirection: "column",
              marginTop: 8,
              padding: "44px 48px 52px",
              background: "#ffffff",
              color: "#000000",
            }}
          >
            <div style={{ display: "flex", fontSize: 96, fontWeight: 700 }}>russell jiang</div>
            <div style={{ display: "flex", marginTop: 8, height: 4, background: "#808080" }} />
            <div style={{ display: "flex", flexDirection: "column", marginTop: 28 }}>
              {rows.map(([k, v]) => (
                <div key={k} style={{ display: "flex", fontSize: 34, marginTop: 10 }}>
                  <div style={{ display: "flex", width: 210, color: "#000080" }}>{k}</div>
                  <div style={{ display: "flex" }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "MS Sans Serif", data: regular, weight: 400, style: "normal" },
        { name: "MS Sans Serif", data: bold, weight: 700, style: "normal" },
      ],
    }
  );
}
