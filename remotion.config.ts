import { Config } from '@remotion/cli/config';
Config.setPublicDir('./assets'); Config.setVideoImageFormat('jpeg'); Config.setJpegQuality(95); Config.setOverwriteOutput(true); Config.setBrowserExecutable(process.env.CHROME_BIN || null);
