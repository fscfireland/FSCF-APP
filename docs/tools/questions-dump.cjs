const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ ...devices['Galaxy S9+'] });
await p.goto('http://localhost:8765/?qa=1'); await p.waitForTimeout(3000);
const out = await p.evaluate(() => { const q = window.__qa; return q.kindIds().map((k) => { const kit = q.kitOf(k); return { id: k, name: kit.name, base: kit.base, questions: kit.questions || [], defects: kit.defects || [] }; }); });
require('fs').writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(out.map(k => k.id + ':' + k.questions.length + '/' + k.defects.length).join(' '));
await b.close(); })();
