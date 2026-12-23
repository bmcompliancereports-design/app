import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";

export const ASSETS = "public/assets/";
export const run = (cmd, args) => execFileSync(cmd, args, {maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"]}).toString();
export const sha256 = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");
export const probe = (f) => JSON.parse(run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", f]));
export const loadTs = async (f) => import("data:text/javascript;base64," + Buffer.from(stripTypeScriptTypes(readFileSync(f, "utf8"))).toString("base64"));
export const {SHOTS} = await loadTs("src/config/shots.ts");
export const {MASTER_V11} = await loadTs("src/config/master.ts");
export const {MUSIC_MAP, MUSIC_RAMP_FRAMES, SFX_MAP} = await loadTs("src/config/audio.ts");
export const isVideo = (s) => s.layerStack === "native" || s.layerStack === "live";
