import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

const at = (...p: string[]) => join(process.cwd(), ...p);
const svg = async (n: string) => `data:image/svg+xml;base64,${(await readFile(at("public/art", `${n}.svg`))).toString("base64")}`;
export const OG = { width: 1200, height: 630 };

/** The picture Messenger and Facebook show for a link. Never contains the message itself. */
export async function preview(line: string) {
  const [giant, bough, garland, display, ui] = await Promise.all([svg("parol-giant"), svg("bough"), svg("garland"), readFile(at("app/fonts/og-display.ttf")), readFile(at("app/fonts/og-ui.ttf"))]);
  const size = Math.min(118, Math.floor(2300 / Math.max(20, line.length)));
  /* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#B51E36", color: "#FFF5E4", position: "relative", fontFamily: "ui" }}>
      <img src={giant} width={860} height={860} style={{ position: "absolute", left: 690, top: -120 }} />
      <img src={bough} width={390} height={371} style={{ position: "absolute", left: -20, top: -30 }} />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", position: "absolute", left: 70, top: 170, width: 640, height: 310 }}>
        <div style={{ fontFamily: "display", fontSize: size, lineHeight: 1, letterSpacing: -2, textShadow: "0 5px 0 #7d1026" }}>{line}</div>
        <div style={{ fontSize: 34, marginTop: 26 }}>Namamasko Po! Barangay Batong Malake</div>
      </div>
      <img src={garland} width={1200} height={330} style={{ position: "absolute", left: 0, top: 400 }} />
    </div>,
    { ...OG, fonts: [{ name: "display", data: display, weight: 800 }, { name: "ui", data: ui, weight: 700 }] },
  );
}
