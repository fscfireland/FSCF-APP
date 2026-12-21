import * as s from '/home/user/FSCF-APP/src/stock-seed.js';
import fs from 'fs';
const rows = [];
for (const r of [...s.SEED_STOCK, ...s.SEED_STOCK2, ...s.SEED_STOCK3]) rows.push({ code: r[0], cat: r[1], name: r[2], unit: r[3], sup: r[5], supCode: r[6] });
for (const r of s.RT_STOCK) rows.push({ code: r[0], cat: 'Intumescent & smoke seals, hinge pads, fire protection', name: r[1], unit: r[2], sup: 'Roundtower Hardware', supCode: r[3] });
rows.sort((a, b) => a.code.localeCompare(b.code));
fs.writeFileSync(process.argv[2], JSON.stringify(rows));
console.log(rows.length);
