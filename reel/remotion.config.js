import {existsSync} from 'node:fs';
import {Config} from '@remotion/cli/config';

Config.setCrf(16);
Config.setJpegQuality(96);
Config.setColorSpace('bt709');
Config.setAudioBitrate('320k');
Config.setConcurrency(4);
Config.setOffthreadVideoCacheSizeInBytes(1_500_000_000);
const chromium = '/opt/pw-browsers/chromium';
if (existsSync(chromium)) Config.setBrowserExecutable(chromium);
