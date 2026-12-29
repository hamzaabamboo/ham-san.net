import { chromium } from 'playwright';

export const launch = () => chromium.launch({ headless: true, args: ['--mute-audio', '--force-color-profile=srgb', '--hide-scrollbars'] });
