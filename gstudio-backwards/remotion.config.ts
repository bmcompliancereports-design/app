import {existsSync} from "node:fs";
import {Config} from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(96);
Config.setColorSpace("bt709");
Config.setOverwriteOutput(true);
const local = process.env.REMOTION_BROWSER ?? "/opt/pw-browsers/chromium_headless_shell";
if (existsSync(local)) Config.setBrowserExecutable(local);
