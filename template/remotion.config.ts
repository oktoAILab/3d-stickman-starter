import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCrf(24);
Config.setOverwriteOutput(true);
// Draws with the graphics card. On a computer without one, use 'swangle' (slower).
Config.setChromiumOpenGlRenderer('angle');
