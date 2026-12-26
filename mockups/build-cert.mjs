// Builds mockups/install-cert.html from install-cert.src.html with the logos built in.
import { readFileSync, writeFileSync } from 'fs';
import { BRAND_ROUND, BRAND_BANNER } from '../src/brandlogo.js';
let h = readFileSync(new URL('./install-cert.src.html', import.meta.url), 'utf8');
h = h.replaceAll('__ROUND__', BRAND_ROUND.data).replaceAll('__BANNER__', BRAND_BANNER.data);
writeFileSync(new URL('./install-cert.html', import.meta.url), h);
console.log('install-cert.html', Math.round(h.length / 1024), 'KB');
