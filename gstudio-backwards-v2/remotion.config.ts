import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg'); Config.setJpegQuality(96); Config.setMuted(true); Config.setConcurrency(4); Config.setOverwriteOutput(true);
Config.setBrowserExecutable('/opt/pw-browsers/chromium'); Config.setChromiumOpenGlRenderer('swangle');
