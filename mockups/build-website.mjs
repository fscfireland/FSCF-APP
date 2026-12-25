// Builds mockups/website.html from website.src.html with the logo and theme picture built in.
import { readFileSync, writeFileSync } from 'fs';
import { BRAND_ROUND, BRAND_BANNER } from '../src/brandlogo.js';
import { THEME_BG } from '../src/themebg.js';
let h = readFileSync(new URL('./website.src.html', import.meta.url), 'utf8');
h = h.replaceAll('__ROUND__', BRAND_ROUND.data || BRAND_ROUND).replaceAll('__BANNER__', BRAND_BANNER.data).replace('<style>', `<style>:root{--themebg:url("${THEME_BG}")}`);
writeFileSync(new URL('./website.html', import.meta.url), h);
console.log('website.html', Math.round(h.length / 1024), 'KB');
