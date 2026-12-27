// Run: (cd dist && python3 -m http.server 8765) then  node tests/screen-check.cjs <scratch dir> [S9|Tab]
// Needs ?qa=1 (window.__qa) in the app. Every line it prints is a problem to fix before publishing.
// Full screen sweep: every page and the main pop-ups, phone + tablet, light + dark.
// Reports anything wider than the screen, page errors, and saves a screenshot per page.
const { chromium, devices } = require('playwright');
const spacing = require('./spacing.cjs'); // button spacing / alignment (owner, 12 Dec 2026)
const layout = require('./layout.cjs'); // mixed sizes, wrapped words, half-empty rows, … (owner, 27 Dec 2026)
const VIEWS = process.env.VIEWS ? process.env.VIEWS.split(',') : null; // only these pages (quick re-checks)
const SCHEMES = process.env.SCHEMES ? process.env.SCHEMES.split(',') : ['light', 'dark'];
const fs = require('fs');
const SP = process.argv[2];
const ONLY = process.argv[3];
const OUT = SP + '/sweep';
const LIB = process.env.LIB || SP + '/t/lib'; // local copies of xlsx / jspdf / autotable / jszip
const BOOK = process.env.BOOK || SP + '/wb/book.xlsx'; // a copy of the owner's workbook (never commit it)
fs.mkdirSync(OUT, { recursive: true });

const overflow = (p) => p.evaluate(() => {
  const W = document.documentElement.clientWidth;
  const out = [];
  const docW = document.documentElement.scrollWidth;
  if (docW > W + 1) out.push(`PAGE ${docW}>${W}`);
  const scroller = (e) => { for (let a = e.parentElement; a; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if ((o === 'auto' || o === 'scroll' || o === 'hidden') && a !== document.body && a !== document.documentElement) return a; } return null; };
  for (const e of document.querySelectorAll('body *')) {
    if (e.closest('svg') && e.tagName !== 'svg') continue;
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const sc = scroller(e);
    const lim = sc ? Math.min(W, sc.getBoundingClientRect().right) : W;
    if (sc && ['auto', 'scroll'].includes(getComputedStyle(sc).overflowX)) continue; // meant to scroll sideways
    if (r.right > lim + 1.5 && r.left < lim) {
      if ([...e.children].some((c) => c.getBoundingClientRect().right > lim + 1.5)) continue;
      out.push(`${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}.${String(e.className?.baseVal ?? e.className).split(' ').slice(0, 2).join('.')} r=${Math.round(r.right)} lim=${Math.round(lim)} "${(e.innerText || e.value || '').trim().slice(0, 40)}"`);
    }
    // text cut off inside a box that doesn't scroll and has no ellipsis
    if (e.children.length === 0 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX === 'hidden' && getComputedStyle(e).textOverflow !== 'ellipsis' && !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.tagName)) {
      out.push(`CUT ${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} "${(e.innerText || '').trim().slice(0, 40)}"`);
    }
  }
  return [...new Set(out)].slice(0, 30);
});

(async () => {
  const b = await chromium.launch();
  const report = [];
  for (const dev of ['Galaxy S9+', 'Galaxy Tab S4']) {
    if (ONLY && !dev.includes(ONLY)) continue;
    const ctx = await b.newContext({ ...devices[dev], deviceScaleFactor: 1, acceptDownloads: true });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.route(/xlsx.full.min.js/, (r) => r.fulfill({ path: LIB + '/package/dist/xlsx.full.min.js', contentType: 'application/javascript' }));
    await p.route(/jspdf.umd.min.js/, (r) => r.fulfill({ path: LIB + '/jspdf-2.5.1/package/dist/jspdf.umd.min.js', contentType: 'application/javascript' }));
    await p.route(/jspdf.plugin.autotable.min.js/, (r) => r.fulfill({ path: LIB + '/jspdf-autotable-3.8.2/package/dist/jspdf.plugin.autotable.min.js', contentType: 'application/javascript' }));
    await p.route(/jszip.min.js/, (r) => r.fulfill({ path: LIB + '/jszip/dist/jszip.min.js', contentType: 'application/javascript' }));
    const U = 'http://localhost:8765/index.html?qa=1';
    await p.goto(U); await p.waitForTimeout(1500);
    await p.click('#demo'); await p.waitForTimeout(2500);
    const closeModals = async () => { await p.evaluate(() => document.querySelectorAll('.lightbox').forEach((x) => x.querySelector('#lb-close')?.click())); for (let i = 0; i < 4 && await p.locator('.modal-wrap').count(); i++) { await p.evaluate(() => { const w = [...document.querySelectorAll('.modal-wrap')].pop(); (w.querySelector('.modal-actions button') || w.querySelector('button')).click(); }); await p.waitForTimeout(500); } };
    await closeModals();
    // no Saturday timesheet reminder in the way (it opens 9 s after the app starts on a Saturday)
    await p.evaluate(() => { const d = new Date(); window.__qa.saveLists({ tsRemindDay: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }); }); await p.waitForTimeout(300);
    // workbook for the Business pages
    await p.goto(U); await p.waitForTimeout(1500);
    await p.evaluate(() => window.__qa.go({ view: 'business' })); await p.waitForTimeout(1200);
    if (await p.locator('#biz-import').count()) { await p.setInputFiles('#biz-import', BOOK); await p.waitForTimeout(25000); await closeModals(); }
    // a live visit on the demo drawing, so the pin can be recorded on (RAMS lock)
    await p.evaluate(async () => { const db = window.__qa.db; for (const pr of await db.all('projects')) { const pls = (await db.all('plans')).filter((x) => x.projectId === pr.id); const services = { ...(pr.services || {}) }; for (const pl of pls) services['plan:' + pl.id] = { startedAt: new Date().toISOString(), sessions: [{ start: new Date().toISOString(), end: null }], work: 'insp' }; await db.put('projects', { ...pr, services }); } });
    const ids = await p.evaluate(async () => {
      const open = (n) => new Promise((res) => { const r = indexedDB.open('fscf-doors'); r.onsuccess = () => { const d = r.result; const tx = d.transaction(n); const g = tx.objectStore(n).getAll(); g.onsuccess = () => res(g.result); }; });
      const projects = await open('projects'); const plans = await open('plans'); const doors = await open('doors'); const quotes = await open('quotes').catch(() => []);
      const pr = projects[0]; const pl = plans.find((x) => x.projectId === pr.id); const dr = doors.filter((x) => x.planId === pl.id).sort((a, b) => (b.defects?.length || 0) - (a.defects?.length || 0))[0];
      return { pid: pr.id, plid: pl.id, did: dr.id, qid: quotes[0]?.id };
    });
    // make the demo site look like a real one: second collection + drawing, long names, photos of every kind, repairs done, files
    await p.evaluate(async (ids) => {
      const db = window.__qa.db; const pr = await db.get('projects', ids.pid);
      await db.put('projects', { ...pr, site: 'ST MARYS HOSPITAL CASTLEBLAYNEY – DROMORE UNIT', client: 'HSE ESTATES NORTH EAST', frequency: 'monthly' });
      const pl = await db.get('plans', ids.plid);
      if (!(await db.get('plans', 'pl-rich-2'))) {
        await db.put('plans', { ...pl, collection: 'JANUARY 2027' });
        await db.put('plans', { ...pl, id: 'pl-rich-2', name: 'FIRST FLOOR – WARD B AND CROSS CORRIDOR DOORS', order: 1, collection: 'JANUARY 2027' });
        await db.put('plans', { ...pl, id: 'pl-rich-3', name: 'Ground floor', order: 0, collection: 'FEBRUARY 2027' });
        const cv = document.createElement('canvas'); cv.width = 320; cv.height = 240; const g = cv.getContext('2d');
        const pic = async (c) => { g.fillStyle = c; g.fillRect(0, 0, 320, 240); g.fillStyle = '#fff'; g.fillRect(100, 40, 120, 160); return new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.8)); };
        const doors = (await db.all('doors')).filter((d) => d.planId === ids.plid);
        let k = 0;
        for (const d of doors.slice(0, 5)) {
          for (const [stage, extra, col] of [['before', {}, '#866'], ['after', {}, '#686'], ['', { defectKey: 'd:' + (d.defects?.[0]?.label || 'x') }, '#a44'], ['repair', { ba: 'after' }, '#468']]) {
            const b = await pic(col); await db.put('photos', { id: 'ph-rich-' + (k++), projectId: ids.pid, doorId: d.id, blob: b, thumb: b, stage, ...extra, createdAt: new Date(Date.now() - k * 6e4).toISOString() });
          }
        }
        for (const d of doors.filter((x) => x.defects?.length)) await db.put('doors', { ...d, location: d.location + ' – LONG CORRIDOR NAME BESIDE NURSES STATION' });
        const fb = new Blob(['%PDF-1.4'], { type: 'application/pdf' });
        await db.put('files', { id: 'f-rich-1', projectId: ids.pid, name: 'FSCF_INSPECTION_REPORT_ST_MARYS_DROMORE_UNIT_JANUARY_2027_REV_A.PDF', folder: 'Reports', blob: fb, size: 8, createdAt: new Date().toISOString() });
        await db.put('files', { id: 'f-rich-2', projectId: ids.pid, name: 'RAMS FSCF-RAMS-23.pdf', folder: 'RAMS', blob: fb, size: 8, createdAt: new Date().toISOString() });
      }
    }, ids);
    // PINKIND=emlight (etc.): the demo pin uses that check, to look at another checklist's questions on the pin
    if (process.env.PINKIND) await p.evaluate(async ([id, k]) => { const db = window.__qa.db; const d = await db.get('doors', id); await db.put('doors', { ...d, kind: k }); }, [ids.did, process.env.PINKIND]);
    const views = [
      ['home', { view: 'projects' }],
      ['schedule', { view: 'schedule' }],
      ['schedule-tasks', { view: 'schedule', schedTab: 'tasks' }, async () => { await p.evaluate(async () => { const db = window.__qa.db; if (!(await db.get('settings', 'task-sc-a'))) { await db.put('settings', { id: 'task-sc-a', kind: 'task', title: 'Order intumescent seals and drop seals from Exitex for the St Marys Castleblayney remedials', due: '2026-12-01' }); await db.put('settings', { id: 'task-sc-b', kind: 'task', title: 'SEND_REPORT_FSCF_DUNBOYNE_HEALTH_CENTRE_REV_C_FINAL.PDF', due: '' }); } }); await p.evaluate(() => window.__qa.go({ view: 'schedule' })); await p.waitForTimeout(600); await p.click('.sch-tab[data-st=tasks]'); await p.waitForTimeout(800); }],
      ['schedule-insp', { view: 'schedule', schedTab: 'insp' }, async () => { await p.evaluate(async () => { const db = window.__qa.db; if (!(await db.get('projects', 'p-sc-long'))) { await db.put('projects', { id: 'p-sc-long', site: 'ST_MARYS_HOSPITAL_CASTLEBLAYNEY_DROMORE_UNIT_EXTENSION_BLOCK' }); await db.put('plans', { id: 'pl-sc-long', projectId: 'p-sc-long', name: 'GROUND_FLOOR_FIRE_DOOR_LAYOUT_REV_C_MARKUP_FINAL.PDF' }); await db.put('doors', { id: 'd-sc-long', projectId: 'p-sc-long', planId: 'pl-sc-long', pinNo: 1, location: 'CORRIDOR_BETWEEN_WARD_A_AND_WARD_B_CROSS_CORRIDOR', nextDue: '2026-11-01' }); } }); await p.evaluate(() => window.__qa.go({ view: 'schedule' })); await p.waitForTimeout(600); await p.click('.sch-tab[data-st=insp]'); await p.waitForTimeout(800); }],
      ['repairs-all', { view: 'repairsAll' }],
      ['bizhub', { view: 'bizhub' }],
      ['customers', { view: 'customers' }],
      ['health-safety', { view: 'hs' }],
      ['voice-notes', { view: 'notes' }],
      ['voice-note-new', { view: 'note', noteId: '' }],
      ['tools', { view: 'tools' }],
      ['stock', { view: 'stock' }],
      ['timesheet', { view: 'time' }],
      ['portal-admin', { view: 'portalAdmin' }],
      ['business', { view: 'business' }],
      ['quotes', { view: 'quotes' }],
      ['pricing', { view: 'pricing' }],
      ['pos', { view: 'pos' }, async () => { await p.evaluate(async () => { const db = window.__qa.db; if (!(await db.get('settings', 'po-sc-a'))) await db.put('settings', { id: 'po-sc-a', kind: 'po', type: 'materials', status: 'approved', no: 1, ref: 'FSCF-PO-0001', date: '2026-12-18', approvedAt: '2026-12-18T10:00:00Z', approvedBy: 'OWNER', driveFor: 'issued', supName: 'SAMPLE SUPPLIER WITH A LONG NAME LTD', job: 'A-101', items: [{ name: 'Intumescent seal 15 x 4 graphite brush pile', code: 'SEA-002', qty: 10, unit: 'each', price: 1.2 }], files: [], deliveries: [], invoices: [], log: [] }); }); await p.evaluate(() => window.__qa.go({ view: 'pos' })); await p.waitForTimeout(800); }],
      ['po', { view: 'po', poId: 'po-sc-a' }],
      ['onboard', { view: 'onboard' }, async () => { await p.evaluate(async () => { const db = window.__qa.db; if (!(await db.get('settings', 'onb-sc-a'))) await db.put('settings', { id: 'onb-sc-a', kind: 'onboard', name: 'SAMPLE STARTER WITH A LONG NAME', role: 'Fire door inspector', start: '2026-12-01', trainer: 'MARK CROSBY', status: 'active', ticks: { 'd1-1': { d: 'done', at: '2026-12-01', by: 'MARK CROSBY' }, 'd1-2': { d: 'na', at: '2026-12-01' } } }); }); await p.evaluate(() => window.__qa.go({ view: 'onboard' })); await p.waitForTimeout(800); }],
      ['onboarder', { view: 'onboarder', onbId: 'onb-sc-a' }],
      ['settings', { view: 'settings' }, async () => { await p.evaluate(() => document.querySelectorAll('.panel.fold.is-closed').forEach((x) => x.classList.remove('is-closed'))); }],
      ['defect-list', { view: 'settings', focus: 's-defs', openDefs: true }],
      ['library', { view: 'library' }],
      ['assistant', { view: 'assistant' }],
      ['links', { view: 'links' }],
      ['forms', { view: 'forms' }],
      ['form-new', { view: 'forms' }, async () => { await p.locator('.form-tpl, [data-tpl]').first().click().catch(() => {}); await p.waitForTimeout(1200); await p.locator('.modal-wrap button.btn.primary[type=submit]').first().click().catch(() => {}); await p.waitForTimeout(1200); }],
      ['form-tpl', { view: 'formTpl', tplId: '' }],
      ['docreg', { view: 'docreg' }],
      ['cdocs', { view: 'cdocs' }],
      ['spend', { view: 'spend' }],
      ['costing', { view: 'costing' }],
      ['claims', { view: 'claims' }],
      ['quality', { view: 'quality' }],
      ['qpolicy', { view: 'qpolicy' }],
      ['qfeedback', { view: 'qfeedback' }],
      ['qsuppliers', { view: 'qsuppliers' }],
      ['qtrain', { view: 'qtrain' }],
      ['qrisk', { view: 'qrisk' }],
      ['qaudit', { view: 'qaudit' }],
      ['qmr', { view: 'qmr' }],
      ['fuel', { view: 'fuel' }],
      ['vat', { view: 'vat' }],
      ['vat-period', { view: 'vatPeriod', vatP: '2026-6' }],
      ['drawings', { view: 'drawings' }],
      ['ownpaid', { view: 'ownpaid' }],
      ['sitemap', { view: 'sitemap' }],
      ['site-plans', { view: 'project', projectId: ids.pid, tab: 'plans' }],
      ['site-doors', { view: 'project', projectId: ids.pid, tab: 'doors' }],
      ['site-repairs', { view: 'project', projectId: ids.pid, tab: 'repairs' }],
      ['site-photos', { view: 'project', projectId: ids.pid, tab: 'photos', coll: '*' }],
      ['site-files', { view: 'project', projectId: ids.pid, tab: 'files' }],
      ['site-export', { view: 'project', projectId: ids.pid, tab: 'export' }],
      ['drawing', { view: 'plan', projectId: ids.pid, planId: ids.plid }],
      ['pin', { view: 'plan', projectId: ids.pid, planId: ids.plid, doorId: ids.did }],
    ];
    if (ids.qid) views.push(['quote-doc', { view: 'quote', quoteId: ids.qid }]);
    const dialogs = {
      home: ['#qk-new', '#qk-quote'],
      pin: ['#add-defect', '#sh-copyfrom', '#sh-kind', '#sh-copyto'],
      'defect-list': ['.def-cost, [data-act="cost"], button:has-text("Set cost")'],
      business: ['.biz-cust:not(.biz-site)|.biz-soa'],
      'site-plans': ['.coll-copy', '.site-cust', '#proj-edit'],
      'site-doors': ['#door-labels', '#door-logbook', '#site-icert', '#site-mats', '#door-types', '#site-sfpack'],
      customers: ['.cu-row', '#cu-new'],
      'health-safety': ['.hs-tpl', '#lad-add'],
      tools: ['#tool-add'],
      stock: ['#st-own'],
      'site-files': ['#file-newf'],
      'site-export': ['#pdf'],
    };
    for (const scheme of SCHEMES) {
      await p.emulateMedia({ colorScheme: scheme });
      for (const [name, st, prep] of views) {
        if (VIEWS && !VIEWS.includes(name)) continue;
        await closeModals();
        await p.evaluate((st) => window.__qa.go(st), st); await p.waitForTimeout(1300);
        if (prep) await prep();
        // open every fold so hidden parts are checked too
        await p.evaluate(() => document.querySelectorAll('details:not([open])').forEach((d) => { d.open = true; }));
        await p.waitForTimeout(300);
        const tag = `${dev.replace(/\W+/g, '')}-${scheme}-${name}`;
        let o = await overflow(p);
        if (name === 'pin') { // the pin is a scrolling sheet: check it at several depths
          const H = await p.evaluate(() => document.getElementById('sheet')?.scrollHeight || 0);
          for (let y = 0; y < H; y += 600) { await p.evaluate((y) => document.getElementById('sheet').scrollTo(0, y), y); await p.waitForTimeout(80); o = o.concat(await overflow(p)); }
          o = [...new Set(o)];
          await p.evaluate(() => document.getElementById('sheet').scrollTo(0, 0));
        }
        if (scheme === 'light') o = o.concat((await layout(p)).map((x) => 'LAYOUT ' + x));
        if (scheme === 'light') { let sp = await spacing(p); if (name === 'pin') { const H2 = await p.evaluate(() => document.getElementById('sheet')?.scrollHeight || 0); for (let y = 600; y < H2; y += 600) { await p.evaluate((y) => document.getElementById('sheet').scrollTo(0, y), y); await p.waitForTimeout(60); sp = sp.concat(await spacing(p)); } await p.evaluate(() => document.getElementById('sheet').scrollTo(0, 0)); } o = o.concat([...new Set(sp)].map((x) => 'SPACING ' + x)); }
        if (scheme === 'light' || o.length) await p.screenshot({ path: `${OUT}/${tag}.png`, fullPage: name !== 'pin' && name !== 'drawing' });
        if (name === 'pin' && process.env.PINKIND && scheme === 'light') { await p.evaluate(() => document.getElementById('sj-insp')?.scrollIntoView()); await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/${tag}-insp.png` }); }
        report.push([tag, o]);
        if (scheme === 'light') for (const sel of dialogs[name] || []) {
          let s2 = sel;
          if (sel.includes('|')) { const [pre, post] = sel.split('|'); await p.locator(pre).first().click().catch(() => {}); await p.waitForTimeout(500); s2 = post; }
          const btn = p.locator(s2).first();
          if (!(await btn.count()) || !(await btn.isVisible().catch(() => false))) { report.push([`${tag} dialog ${sel}`, ['(button not found)']]); continue; }
          await btn.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(900);
          const has = await p.locator('.modal-wrap').count();
          const d = has ? (await overflow(p)).concat((await spacing(p)).map((x) => 'SPACING ' + x), (await layout(p)).map((x) => 'LAYOUT ' + x)) : ['(no dialog opened)'];
          report.push([`${tag} dialog ${sel}`, d]);
          if (has) await p.screenshot({ path: `${OUT}/${tag}-dlg-${sel.replace(/\W+/g, '')}.png` });
          await closeModals();
          if (name === 'pin') { await p.evaluate((st) => window.__qa.go(st), st); await p.waitForTimeout(1000); }
        }
      }
    }
    report.push([`${dev} page errors`, errs]);
    await ctx.close();
  }
  for (const [k, v] of report) if (v.length) console.log(`\n## ${k}\n  ` + v.join('\n  '));
  console.log('\nchecked', report.length, 'screens/dialogs');
  await b.close();
})();
