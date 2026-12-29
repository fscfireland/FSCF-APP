// Pictures for the App guide PDF (owner, 9 Dec 2026: "it should have an image of the tab or button you're describing;
// each time you update this page it should be updated"). RUN ON EVERY RELEASE THAT CHANGES src/guide.js:
//   npm run build && (cd dist && python3 -m http.server 8765) &   then   node tests/guide-shots.cjs <scratch dir>
//   then npm run build again (the pictures are built into the app).
// Opens the app on a Galaxy S9+ with the DEMO site only (never the owner's workbook or real data), goes to each GUIDE
// entry's screen, outlines the button in copper and takes a picture of that part of the screen; a screen entry gets the
// whole screen. Writes src/guideshots.js (SHOTS: 'Home › Scan (…)' → [jpeg data URL, width px, height px]).
// Every GUIDE entry needs a line in SPEC below: the script lists entries with no picture and SPEC lines that no longer
// match an entry. A new GUIDE entry = add its SPEC line here.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const SP = process.argv[2] || '/tmp';
const LIB = process.env.LIB || SP + '/t/lib';
const OUTF = __dirname + '/../src/guideshots.js';

const P = { view: 'projects' };
// [entry path start, { go: view state (ids filled in), sel: button to outline (none = whole screen), prep: 'name' }]
// The path is the entry names joined with ' › '; a SPEC key matches an entry whose path starts with it.
const SPEC = [
  ['Home', { go: P }],
  ['Home › Settings (cog', { go: P, sel: '#settings' }],
  ['Home › Date and time', { go: P, sel: '#bar-clock' }],
  ['Home › Say (', { go: P, sel: '#vc-btn' }],
  ['Home › Scan (', { go: P, sel: '#scan-door' }],
  ['Home › Time bar', { go: P, sel: '#time-bar' }],
  ['Home › Time bar: Sign in / Switch / Sign out / Timesheet › Timesheet', { go: { view: 'time' } }],
  ['Home › Time bar: Sign in / Switch / Sign out / Timesheet › Saturday reminder', { go: { view: 'time' } }],
  ['Home › Locked / Unlocked', { go: P, sel: '#owner-lock', prep: 'pin' }],
  ['Home › Receipt (', { go: P, sel: '#qk-rcpt' }],
  ['Home › Google (', { go: P, sel: '#home-google' }],
  ['Home › Sync button', { go: P, sel: '#home-sync' }],
  ['Home › Backup button', { go: P, sel: '#home-backup' }],
  ['Home › Continue', { go: P, sel: '#qk-cont' }],
  ['Home › New site', { go: P, sel: '#qk-new' }],
  ['Home › Quote', { go: P, sel: '#qk-quote' }],
  ['Home › Notes', { go: P, sel: '#qk-note' }],
  ['Home › Notes › New voice note', { go: { view: 'note', noteId: '' } }],
  ['Home › Notes › Tidy up', { go: { view: 'note', noteId: '' }, sel: '#nt-tidy' }],
  ['Home › Notes › PDF', { go: { view: 'note', noteId: '' }, sel: '#nt-pdf' }],
  ['Home › Notes › Opening a note later', { go: { view: 'notes' } }],
  ['Home › Today strip', { go: P, sel: '.today-strip' }],
  ['Home › Tiles:', { go: P, sel: '#my-hs >> xpath=..' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Ask Claude', { go: P, sel: '#ask-claude' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety', { go: P, sel: '#my-hs' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Incident reports', { go: { view: 'hs' }, sel: '.inc-btns' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Incident reports › Register', { go: { view: 'hs' }, sel: '#inc-reg' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Site signs', { go: { view: 'hs' }, sel: '#sign-fold' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Document control', { go: { view: 'hs' }, sel: '#hs-dc' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Document control › Issue a new revision', { go: { view: 'docreg' }, sel: '#dc-pdf' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Vehicle checks', { go: { view: 'hs' }, sel: '#veh-add' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Ladder checks', { go: { view: 'hs' }, sel: '#lad-add' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Make a RAMS', { go: { view: 'hs' }, sel: '#hs-make' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Aspergillus awareness', { go: { view: 'hs' }, sel: '#hs-aspa' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Aspergillus awareness › Give the toolbox talk', { go: { view: 'hs' }, sel: '#tbt-run' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Aspergillus awareness › Read the talk', { go: { view: 'hs' }, sel: '#tbt-read' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Aspergillus awareness › Training records', { go: { view: 'hs' }, sel: '#tbt-rec' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Aspergillus awareness › Aspergillus sign-off sheet', { go: { view: 'hs' }, sel: '#hs-asp2' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › RAMS templates', { go: { view: 'hs' }, sel: '.hs-tpl' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Tools & stock', { go: P, sel: '#my-tools' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Tools & stock › Stock list', { go: { view: 'stock' } }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Tools & stock › Book in a delivery', { go: { view: 'stock' }, sel: '#st-del' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Tools & stock › Deliveries', { go: { view: 'stock' }, sel: '.del-fold' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Tools & stock › Used on jobs', { go: { view: 'stock' }, sel: '#use-add' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Tools & stock › By job number', { go: { view: 'stock' }, sel: '.job-groups' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Tools & stock › Suppliers', { go: { view: 'stock' }, sel: '#sup-add' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Useful links', { go: P, sel: '#my-links' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Forms', { go: P, sel: '#my-forms' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Forms › Fill in a form', { go: { view: 'forms' }, sel: '.form-tpl' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Forms › Sign and make the PDF', { go: { view: 'forms' } }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › Forms › Form templates', { go: { view: 'forms' }, sel: '.ffold summary' }],
  ['A site › Doors tab › Forms', { go: 'doors', sel: '#site-forms' }],
  ['A pin (door) › History › Fill in a form', { go: 'pin', sel: '#sh-form', prep: 'svc' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › My files', { go: P, sel: '#my-files' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › My files › Training', { go: { view: 'library' }, sel: 'summary:has-text("Training"), .fold-h:has-text("Training"), h3:has-text("Training")' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › My files › Technical guidance', { go: { view: 'library' }, sel: 'summary:has-text("Technical guidance"), .fold-h:has-text("Technical guidance"), h3:has-text("Technical guidance")' }],
  ['Home › Tiles: Ask Claude, Health & safety, Tools, My files › My files › Other folders', { go: { view: 'library' } }],
  ['Home › Site list and search', { go: P, sel: '#proj-q' }],
  ['Home › Map (beside Projects)', { go: P, sel: '#proj-map' }],
  ['Home › Time bar: Sign in / Switch / Sign out / Timesheet › Copies in Google Drive', { go: { view: 'time' }, sel: '#ts-driveline' }],
  ['Home › Time bar: Sign in / Switch / Sign out / Timesheet › Saturday reminder', { go: { view: 'time' }, sel: '#ts-satrem' }],
  ['A site › Emails for this site', { go: 'plans', sel: '[data-site-mail]' }],
  ['A site › Plans tab › Markup › Symbols', { go: 'drawing', sel: '.mk-tool[data-t="symbol"]', prep: 'markup' }],
  ['A pin (door) › Write NFC tag', { go: 'pin', sel: '#f-nfc', prep: 'svc' }],
  ['Home › Site groups', { go: P, sel: '#project-groups' }],
  ['Home › Fire icon', { go: P, sel: '.pc-fire' }],
  ['A site', { go: 'plans' }],
  ['A site › … (site details)', { go: 'plans', sel: '#proj-edit' }],
  ['A site › Directions', { go: 'plans', sel: '#proj-map, #proj-map-none' }],
  ['A site › Plans tab', { go: 'plans' }],
  ['A site › Plans tab › Sketch a plan', { go: 'plans', sel: '#plan-sketch' }],
  ['A site › Plans tab › A drawing', { go: 'drawing' }],
  ['A site › Plans tab › Drawing menu', { go: 'plans', sel: '.plan-menu' }],
  ['A site › Plans tab › Markup › line thickness', { go: 'drawing', sel: '#mk-lw', prep: 'markup' }],
  ['A site › Plans tab › Markup › Measure', { go: 'drawing', sel: '.mk-tool[data-t="measure"]', prep: 'markup' }],
  ['A site › Plans tab › Markup › Walls', { go: 'drawing', sel: '.mk-tool[data-t="walk"]', prep: 'markup' }],
  ['A site › Plans tab › Start service', { go: 'plans', sel: '.svc-act[data-act="start"]', prep: 'nosvc' }],
  ['A site › Plans tab › End service', { go: 'plans', sel: '.svc-act[data-act="end"]', prep: 'svc' }],
  ['A site › Doors tab', { go: 'doors' }],
  ['A site › Doors tab › Labels', { go: 'doors', sel: '#door-labels' }],
  ['A site › Doors tab › Logbook', { go: 'doors', sel: '#door-logbook' }],
  ['A site › Doors tab › Installation certificate', { go: 'doors', sel: '#site-icert' }],
  ['A site › Doors tab › Service docket', { go: 'doors', sel: '#site-docket' }],
  ['A site › Doors tab › Door types', { go: 'doors', sel: '#door-types' }],
  ['A site › Doors tab › Materials needed', { go: 'doors', sel: '#site-mats' }],
  ['A site › Doors tab › Safety file pack', { go: 'doors', sel: '#site-sfpack' }],
  ['A pin (door) › History › Door logbook', { go: 'pin', sel: '#sh-logbook', prep: 'svc' }],
  ['A site › Repairs tab', { go: 'repairs' }],
  ['A site › Photos tab', { go: 'photos' }],
  ['A site › Files tab', { go: 'files' }],
  ['A site › Export tab', { go: 'export' }],
  ['A pin (door)', { go: 'pin', prep: 'svc' }],
  ['A pin (door) › Door label fitted', { go: 'pin', sel: '#f-label', prep: 'svc' }],
  ['A pin (door) › Door style (Info)', { go: 'pin', sel: '.dt-field', prep: 'svc' }],
  ['A pin (door) › Copy to…', { go: 'pin', sel: '#sh-copyto', prep: 'svc' }],
  ['A pin (door) › History › This door', { go: 'pin', sel: '#sj-hist', prep: 'svc' }],
  ['A pin (door) › Check type (first button in the row across the top)', { go: 'pin', sel: '#sh-kind', prep: 'svc' }],
  ['A pin (door) › Info', { go: 'pin', sel: '#sj-info', prep: 'svc' }],
  ['A pin (door) › Replacement', { go: 'pin', sel: '#f-repl', prep: 'svc' }],
  ['A pin (door) › Replacement › Doorset price', { go: 'pin', sel: '#f-repl', prep: 'svc' }],
  ['A pin (door) › Replacement › Clear opening at 90°', { go: 'pin', sel: '#f-repl', prep: 'svc' }],
  ['A pin (door) › Result, category and risk', { go: 'pin', sel: '#sj-result', prep: 'svc' }],
  ['A pin (door) › Gap and force readings', { go: 'pin', sel: '#door-gaps', prep: 'svc' }],
  ['A pin (door) › No access (Result)', { go: 'pin', sel: '#sj-result .status-set', prep: 'svc' }],
  ['A pin (door) › Work done (Call-out)', { go: 'pin', sel: '#sh-kind', prep: 'svc' }],
  ['A pin (door) › Inspection', { go: 'pin', sel: '#sj-insp', prep: 'svc' }],
  ['A pin (door) › Materials on a failed question', { go: 'pin', sel: '#sj-insp', prep: 'svc' }],
  ['A pin (door) › Repair techniques', { go: 'pin', sel: '#door-arts', prep: 'svc' }],
  ['A pin (door) › Materials for this door', { go: 'pin', sel: '#door-mats', prep: 'svc' }],
  ['A pin (door) › Final exits', { go: 'pin', sel: '#f-type', prep: 'svc' }],
  ['A pin (door) › Fire stopping (penetrations)', { go: 'pin', sel: '#sh-kind', prep: 'svc' }],
  ['A site › Doors tab › Fire stopping register', { go: 'doors' }],
  ['A pin (door) › FDIS 86 point inspection', { go: 'pin', sel: '#sh-kind', prep: 'svc' }],
  ['A pin (door) › Photos', { go: 'pin', sel: '#sj-photos', prep: 'svc' }],
  ['A pin (door) › Fail items & materials', { go: 'pin', sel: '#sj-defs', prep: 'svc' }],
  ['A pin (door) › Recommended actions', { go: 'pin', sel: '#sj-acts', prep: 'svc' }],
  ['A pin (door) › Prev / Done / Next', { go: 'pin', sel: '#sheet-nav', prep: 'svc' }],
  ['Schedule tab', { go: { view: 'schedule' } }],
  ['Schedule tab › Calendar', { go: { view: 'schedule', schedTab: 'cal' }, sel: '#cal-grid' }],
  ['Schedule tab › Tasks', { go: { view: 'schedule', schedTab: 'tasks' }, sel: '#tk-add' }],
  ['Schedule tab › Inspections', { go: { view: 'schedule', schedTab: 'insp' }, sel: '.sch-tabs' }],
  ['Schedule tab › Book a visit', { go: { view: 'schedule', schedTab: 'insp' }, sel: '.sch-book, .sch-tabs' }],
  ['Schedule tab › Remind your clients', { go: { view: 'schedule', schedTab: 'insp' }, sel: '#cr-panel' }],
  ['Repairs tab', { go: { view: 'repairsAll' } }],
  ['Business tab', { go: { view: 'bizhub' } }],
  ['Business tab › Business page', { go: { view: 'bizhub' }, sel: '#bh-business' }],
  ['Business tab › Pricing Hub', { go: { view: 'bizhub' }, sel: '#bh-pricing' }],
  ['Business tab › Costing', { go: { view: 'bizhub' }, sel: '#bh-costing' }],
  ['Business tab › Costing › Replacement doorsets', { go: { view: 'costing' }, sel: '.cst-dt' }],
  ['Business tab › Quotes & invoices', { go: { view: 'bizhub' }, sel: '#bh-quotes' }],
  ['Business tab › Customers', { go: { view: 'bizhub' }, sel: '#bh-customers' }],
  ['Business tab › Subcontractor compliance', { go: { view: 'bizhub' }, sel: '#bh-subcomp' }],
  ['Business tab › Suppliers & subcontractors', { go: { view: 'bizhub' }, sel: '#bh-spend' }],
  ['Business tab › Team receipts', { go: { view: 'bizhub' }, sel: '#bh-claims' }],
  ['Business tab › Fuel', { go: { view: 'bizhub' }, sel: '#bh-fuel' }],
  ['Business tab › Contracts', { go: { view: 'bizhub' }, sel: '#bh-contracts' }],
  ['Business tab › Workbook per year', { go: { view: 'business' }, sel: '#bj-imports' }],
  ['Business tab › VAT returns', { go: { view: 'bizhub' }, sel: '#bh-vat' }],
  ['Business tab › VAT returns › Period page', { go: { view: 'vat' }, sel: '#vat-photo' }],
  ['Business tab › VAT returns › Revenue (ROS) record', { go: { view: 'vat' }, sel: '#vat-ros' }],
  ['Business tab › VAT returns › RCT payments made', { go: { view: 'vat' }, sel: '#vat-rct' }],
  ['Business tab › Purchase orders', { go: { view: 'bizhub' }, sel: '#bh-pos' }],
  ['Business tab › Purchase orders › Approve and number', { go: { view: 'po', poId: 'po-gs-d' }, sel: '#po-approve' }],
  ['Business tab › Purchase orders › Email to supplier', { go: { view: 'po', poId: 'po-gs-a' }, sel: '#po-mail' }],
  ['Business tab › Purchase orders › Book in a delivery', { go: { view: 'po', poId: 'po-gs-a' }, sel: '#po-deliv' }],
  ['Business tab › Purchase orders › Supplier invoice', { go: { view: 'po', poId: 'po-gs-a' }, sel: '#po-inv' }],
  ['Business tab › Purchase orders › Register PDF', { go: { view: 'pos' }, sel: '#po-reg' }],
  ['Business tab › Onboarding', { go: { view: 'bizhub' }, sel: '#bh-onboard' }],
  ['Business tab › Onboarding › New starter', { go: { view: 'onboard' }, sel: '#onb-new' }],
  ['Business tab › Onboarding › Sign off', { go: { view: 'onboard' }, sel: '#onb-new' }],
  ['Business tab › Onboarding › Record PDF', { go: { view: 'onboard' }, sel: '#onb-blank' }],
  ['Business tab › Quality (ISO 9001)', { go: { view: 'bizhub' }, sel: '#bh-quality' }],
  ['Business tab › Quality (ISO 9001) › Quality policy, scope & objectives', { go: { view: 'quality' }, sel: '#q-policy' }],
  ['Business tab › Quality (ISO 9001) › Nonconformity', { go: { view: 'quality' }, sel: '#q-ncr' }],
  ['Business tab › Quality (ISO 9001) › Complaint', { go: { view: 'quality' }, sel: '#q-comp' }],
  ['Business tab › Quality (ISO 9001) › Register (PDF)', { go: { view: 'quality' }, sel: '#q-reg' }],
  ['Business tab › Quality (ISO 9001) › Customer feedback', { go: { view: 'quality' }, sel: '#q-fb' }],
  ['Business tab › Quality (ISO 9001) › Approved suppliers & subcontractors', { go: { view: 'quality' }, sel: '#q-apv' }],
  ['Business tab › Quality (ISO 9001) › Training matrix', { go: { view: 'quality' }, sel: '#q-train' }],
  ['Business tab › Quality (ISO 9001) › Risks & opportunities', { go: { view: 'quality' }, sel: '#q-risk' }],
  ['Business tab › Quality (ISO 9001) › Internal audit', { go: { view: 'quality' }, sel: '#q-audit' }],
  ['Business tab › Quality (ISO 9001) › Management review', { go: { view: 'quality' }, sel: '#q-mr' }],
  ['Business tab › Company documents', { go: { view: 'bizhub' }, sel: '#bh-cdocs' }],
  ['Business tab › Company documents › Contractor pack', { go: { view: 'cdocs' }, sel: '#cd-pack' }],
  ['Business tab › ID badges', { go: { view: 'bizhub' }, sel: '#bh-badges' }],
  ['Business tab › Clear opening calculator', { go: { view: 'bizhub' }, sel: '#bh-clearop' }],
  ['Business tab › Customer portal', { go: { view: 'bizhub' }, sel: '#bh-portal' }],
  ['Defects tab', { go: { view: 'settings', focus: 's-defs', openDefs: true } }],
  ['Settings', { go: { view: 'settings' } }],
  ['Settings › Inspection checks', { go: { view: 'settings' }, sel: '#s-kind' }],
  ['Settings › You and your company', { go: { view: 'settings' }, sel: '#s-sign' }],
  ['Settings › Lists used on every project', { go: { view: 'settings' }, sel: '#s-mats' }],
  ['Settings › Drawing reader', { go: { view: 'settings' }, sel: '#s-aikey' }],
  ['Settings › Fields', { go: { view: 'settings' }, sel: '#s-fields' }],
  ['Settings › Google', { go: { view: 'settings' }, sel: '#s-google' }],
  ['Settings › Privacy', { go: { view: 'settings' }, sel: '#s-privacy' }],
  ['Settings › Notifications', { go: { view: 'settings' }, sel: '#s-notif' }],
  ['Settings › Voice commands and gloves', { go: { view: 'settings' }, sel: '#s-voice' }],
  ['Settings › Online sync', { go: { view: 'settings' }, sel: '#s-sync' }],
  ['Settings › Online sync › Two-step sign-in', { go: { view: 'settings' }, sel: '#s-sync' }],
  ['Settings › Backup › Test a backup', { go: { view: 'settings' }, sel: '#s-bktest-box' }],
  ['Settings › Backup', { go: { view: 'settings' }, sel: '#s-backup-drive' }],
  ['Settings › App guide', { go: { view: 'settings' }, sel: '#s-guide' }],
];

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['Galaxy S9+'], deviceScaleFactor: 1.5 });
  const p = await ctx.newPage();
  p.setDefaultTimeout(5000);
  await p.route(/jspdf.umd.min.js/, (r) => r.fulfill({ path: LIB + '/jspdf-2.5.1/package/dist/jspdf.umd.min.js', contentType: 'application/javascript' }));
  await p.route(/jspdf.plugin.autotable.min.js/, (r) => r.fulfill({ path: LIB + '/jspdf-autotable-3.8.2/package/dist/jspdf.plugin.autotable.min.js', contentType: 'application/javascript' }));
  await p.emulateMedia({ colorScheme: 'light' });
  const U = 'http://localhost:8765/index.html?qa=1';
  await p.goto(U); await p.waitForTimeout(1500);
  await p.click('#demo'); await p.waitForTimeout(2500);
  const closeModals = async () => { for (let i = 0; i < 4 && await p.locator('.modal-wrap').count(); i++) { await p.evaluate(() => { const w = [...document.querySelectorAll('.modal-wrap')].pop(); (w.querySelector('.modal-actions button') || w.querySelector('button')).click(); }); await p.waitForTimeout(500); } };
  await closeModals();
  // the guide's entries, as paths
  const entries = await p.evaluate(() => { const out = []; const walk = (xs, pre) => xs.forEach(([n, , kids]) => { const k = pre ? pre + ' › ' + n : n; out.push(k); if (kids) walk(kids, k); }); walk(window.__qa.guide(), ''); return out; });
  const ids = await p.evaluate(async () => {
    const db = window.__qa.db; const pr = (await db.all('projects'))[0]; const pl = (await db.all('plans')).find((x) => x.projectId === pr.id);
    const dr = (await db.all('doors')).filter((x) => x.planId === pl.id).sort((a, b) => (b.defects?.length || 0) - (a.defects?.length || 0))[0];
    return { pid: pr.id, plid: pl.id, did: dr.id };
  });
  // two sample purchase orders (a draft and an approved one) for the PO pictures
  await p.evaluate(async () => { const db = window.__qa.db; const base = { kind: 'po', type: 'materials', date: '2026-12-18', createdAt: '2026-12-18T09:00:00Z', supName: 'SAMPLE SUPPLIER', job: 'A-101', items: [{ name: 'Intumescent seal 15 x 4', code: 'SEA-002', qty: 10, unit: 'each', price: 1.2 }], files: [], deliveries: [], invoices: [], log: [] };
    await db.put('settings', { ...base, id: 'po-gs-d', status: 'draft' }); await db.put('settings', { ...base, id: 'po-gs-a', status: 'approved', no: 1, ref: 'FSCF-PO-0001', approvedAt: '2026-12-18T10:00:00Z', approvedBy: 'OWNER', driveFor: 'issued' }); });
  const goOf = (g) => (typeof g === 'object' ? g : g === 'drawing' ? { view: 'plan', projectId: ids.pid, planId: ids.plid }
    : g === 'pin' ? { view: 'plan', projectId: ids.pid, planId: ids.plid, doorId: ids.did } : { view: 'project', projectId: ids.pid, tab: g });
  const setSvc = (on) => p.evaluate(async (on) => { const db = window.__qa.db; for (const pr of await db.all('projects')) { const services = {}; if (on) for (const pl of (await db.all('plans')).filter((x) => x.projectId === pr.id)) services['plan:' + pl.id] = { startedAt: new Date().toISOString(), sessions: [{ start: new Date().toISOString(), end: null }], work: 'insp' }; await db.put('projects', { ...pr, services }); } }, on);
  const pick = (path) => { let best = null; for (const [k, v] of SPEC) if ((path === k || path.startsWith(k)) && (!best || k.length > best[0].length)) best = [k, v]; return best; };
  const shots = {}; const missing = []; const used = new Set();
  // the price lock only shows once a PIN is set: those entries go last
  const order = [...entries].sort((a, c) => (pick(a)?.[1].prep === 'pin') - (pick(c)?.[1].prep === 'pin'));
  let svc = null;
  for (const path of order) {
    const m = pick(path);
    console.log('…', path.slice(0, 80));
    if (!m) { missing.push(path); continue; }
    // a deeper entry with no line of its own would borrow its parent's picture: list it instead
    if (m[0] !== path && entries.includes(m[0]) && !m[0].endsWith('(') && !m[0].endsWith(':') && path.split(' › ').length > m[0].split(' › ').length) { missing.push(path); continue; }
    used.add(m[0]);
    const { go, sel, prep } = m[1];
    const want = prep === 'svc' || prep === 'pin' ? true : prep === 'nosvc' ? false : svc;
    if (want !== svc && want !== null) { await setSvc(want); svc = want; }
    if (prep === 'pin') await p.evaluate(() => window.__qa.saveLists({ libPin: 'guide-shots' }));
    await closeModals();
    await p.evaluate(() => window.__qa.go({ view: 'projects' })); await p.waitForTimeout(300);
    await p.evaluate((st) => window.__qa.go(st), goOf(go)); await p.waitForTimeout(1400);
    await closeModals();
    // folded parts open so the button can be seen (Home site groups, Settings sections)
    await p.evaluate(() => { document.querySelectorAll('.pgroup.is-closed .pgroup-head').forEach((h, i) => { if (i === 0) h.click(); }); document.querySelectorAll('.panel.fold.is-closed').forEach((x) => x.classList.remove('is-closed')); });
    await p.waitForTimeout(200);
    if (prep === 'markup') { await p.click('#mk-toggle').catch(() => {}); await p.waitForTimeout(700); }
    // pin details: open the boxes behind the summary card (Edit) so a box inside can be shown
    await p.evaluate(() => { const f = document.querySelector('#info-form'); if (f && f.hidden) document.querySelector('.is-edit')?.click(); });
    if (sel) await p.locator(sel).first().evaluate((e) => { let d = e.closest('details'); while (d) { d.open = true; d = d.parentElement?.closest('details'); } }).catch(() => {});
    const vp = p.viewportSize();
    let clip = { x: 0, y: 0, width: vp.width, height: vp.height };
    if (sel) {
      const loc = p.locator(sel).first();
      if (!(await loc.count())) { missing.push(path + '  (button not found: ' + sel + ')'); continue; }
      await loc.scrollIntoViewIfNeeded().catch(() => {});
      await loc.evaluate((e) => e.scrollIntoView({ block: 'center' }));
      await p.waitForTimeout(350);
      await loc.evaluate((e) => { e.dataset.gsOutline = e.style.outline; e.style.outline = '3px solid #c2672c'; e.style.outlineOffset = '2px'; });
      const r = await loc.boundingBox();
      if (!r) { missing.push(path + '  (button hidden: ' + sel + ')'); continue; }
      const top = Math.max(0, r.y - 70); const bot = Math.min(vp.height, r.y + r.height + 70);
      clip = { x: 0, y: top, width: vp.width, height: Math.max(Math.min(160, vp.height), bot - top) };
      if (clip.y + clip.height > vp.height) clip.y = vp.height - clip.height;
    }
    const buf = await p.screenshot({ type: 'jpeg', quality: 60, clip });
    if (sel) await p.locator(sel).first().evaluate((e) => { e.style.outline = e.dataset.gsOutline || ''; e.style.outlineOffset = ''; }).catch(() => {});
    shots[path] = ['data:image/jpeg;base64,' + buf.toString('base64'), Math.round(clip.width * 1.5), Math.round(clip.height * 1.5)];
  }
  const head = '// Made by tests/guide-shots.cjs (do not edit by hand): a picture of each App guide entry, from the demo site.\n';
  fs.writeFileSync(OUTF, head + 'export const SHOTS = ' + JSON.stringify(shots, null, 0).replace(/\],"/g, '],\n"') + ';\n');
  const kb = Math.round(fs.statSync(OUTF).size / 1024);
  console.log('pictures', Object.keys(shots).length, 'of', entries.length, 'entries,', kb, 'KB');
  for (const x of missing) console.log('NO PICTURE:', x);
  for (const [k] of SPEC) if (!used.has(k)) console.log('SPEC LINE MATCHES NO ENTRY:', k);
  await b.close();
})();
