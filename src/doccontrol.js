// Document control (owner, 11 Dec 2026, for ISO): every template the app makes documents from has a document
// number and a revision (with its date and what changed, kept as a history). Every document made from it prints
// the revision of the template it was made from. A RAMS gets its own number per job (FSCF-RAMS-nn), but the RAMS
// template revision stays the same until the template itself changes.
//
// Revisions come from three places, numbered in date order (REV 0 first):
//  - this file (templates that only change with an app release: reports, RAMS templates, built-in forms…);
//  - the app, by itself, when the owner changes a checklist's questions or one of his own form templates
//    (settings rows kind 'docRev', auto: true, with a copy of the wording so the change can be shown);
//  - the owner, by hand ("Issue a new revision", settings rows kind 'docRev', manual: true).
// Rows merge per record across devices. Ids of the app's own rows are made from the content, so two devices that
// see the same change make the same row.

export const DC_FIRST = '2026-12-11';
// ISO 9001:2015, 7.5 Documented information (7.5.2 creating and updating: identification, format, review and
// approval; 7.5.3 control: distribution, version control, retention). Clause numbers to be checked against the
// owner's copy of the standard (rule 1).
export const DC_REF = 'ISO 9001:2015, 7.5 Documented information (7.5.2 Creating and updating, 7.5.3 Control of documented information) — clause numbers to be confirmed against the standard';
export const DC_PRACTICE = 'Document numbers, the REV 0 start (11/12/2026) and the register layout: FSCF practice, source to be confirmed';

const FIRST = 'First controlled issue: the template as it is in the app';
const r0 = (change = FIRST) => [[0, DC_FIRST, change]];

// Templates that only change with an app release. key → entry. Add a line to `revs` when one of them changes.
export const STATIC_DOCS = [
  // reports
  { key: 'rep-insp', no: 'FSCF-REP-01', group: 'rep', title: 'Inspection report (PDF)', revs: [...r0(), [1, '2026-12-12', 'Symbols table (fire safety symbols and counts) added under each drawing'], [2, '2026-12-22', 'Materials needed table per door (code, item, quantity, note / standard; no prices)'], [3, '2026-12-23', 'Materials table titled "to return the door to its original installed condition", with a For column (question number or Added)'], [4, '2026-12-27', 'Before and after photos paired side by side under each door']] },
  { key: 'rep-rem', no: 'FSCF-REP-02', group: 'rep', title: 'Remedial works: repair sheet, completion report and pricing schedule', revs: [...r0(), [1, '2026-12-27', 'Completion report: before and after photos side by side per door']] },
  { key: 'rep-log', no: 'FSCF-REP-03', group: 'rep', title: 'Door logbook', revs: r0() },
  { key: 'rep-fstop', no: 'FSCF-REP-04', group: 'rep', title: 'Fire stopping penetration register', revs: r0() },
  // RAMS templates (trade × kind of work). The RAMS made from them get their own numbers (FSCF-RAMS-nn).
  { key: 'rams-fd-insp', no: 'FSCF-RAMS-T01', group: 'rams', title: 'RAMS template: fire doors, inspection', revs: r0('First controlled issue (from FSCF-RAMS-21 Dunboyne)') },
  { key: 'rams-fd-rem', no: 'FSCF-RAMS-T02', group: 'rams', title: 'RAMS template: fire doors, remedial repairs', revs: r0('First controlled issue (from FSCF-RAMS-14 Rev 1 and FSCF-RAMS-04 Rev 2)') },
  { key: 'rams-fd-inst', no: 'FSCF-RAMS-T03', group: 'rams', title: 'RAMS template: fire doors, replacement / install', revs: r0('First controlled issue (from CVL-001-REM-001 Rev 2 and FSCF-RAMS-STJ-02 Rev 1; 55-step install method)') },
  { key: 'rams-fstop-insp', no: 'FSCF-RAMS-T04', group: 'rams', title: 'RAMS template: fire stopping, inspection', revs: r0() },
  { key: 'rams-fstop-work', no: 'FSCF-RAMS-T05', group: 'rams', title: 'RAMS template: fire stopping, works', revs: r0() },
  { key: 'rams-dampers-insp', no: 'FSCF-RAMS-T06', group: 'rams', title: 'RAMS template: fire dampers, inspection', revs: r0() },
  { key: 'rams-dampers-work', no: 'FSCF-RAMS-T07', group: 'rams', title: 'RAMS template: fire dampers, works', revs: r0() },
  { key: 'rams-alarm-insp', no: 'FSCF-RAMS-T08', group: 'rams', title: 'RAMS template: fire alarm, inspection', revs: r0() },
  { key: 'rams-alarm-work', no: 'FSCF-RAMS-T09', group: 'rams', title: 'RAMS template: fire alarm, works', revs: r0() },
  { key: 'rams-emlight-insp', no: 'FSCF-RAMS-T10', group: 'rams', title: 'RAMS template: emergency lighting, inspection', revs: r0() },
  { key: 'rams-emlight-work', no: 'FSCF-RAMS-T11', group: 'rams', title: 'RAMS template: emergency lighting, works', revs: r0() },
  { key: 'rams-ext-insp', no: 'FSCF-RAMS-T12', group: 'rams', title: 'RAMS template: fire extinguishers, inspection', revs: r0() },
  { key: 'rams-ext-work', no: 'FSCF-RAMS-T13', group: 'rams', title: 'RAMS template: fire extinguishers, works', revs: r0() },
  // health & safety records (the owner's own form numbers where he has them)
  { key: 'hs-inc', no: 'FSCF-FORM-126', group: 'hs', title: 'Incident report: accident / injury, near miss, vehicle (Form 126 layout)', revs: [...r0(), [1, '2026-12-13', 'Reporting reference confirmed: Gen App Regs 2007 Regs 225 / 226 (S.I. 370 of 2016)']] },
  { key: 'hs-increg', no: 'FSCF-FORM-114', group: 'hs', title: 'Accident and incident register (accident book, Form 114 columns)', revs: r0() },
  { key: 'hs-ladder', no: 'FSCF-FORM-129', group: 'hs', title: 'Ladder check (Form 129)', revs: [...r0('First controlled issue (FSCF Form 129 rev 000)'), [1, '2026-12-13', 'Toolbox talk references (Ladders TBT 2.3.1, Peninsula TBT) removed'], [2, '2026-12-13', 'Item 12 referenced to the HSA Using Ladders Safely information sheet']] },
  { key: 'hs-asp', no: 'FSCF-HS-01', group: 'hs', title: 'Aspergillus / infection control precautions checklist', revs: r0('First controlled issue (Business Plan rev 142, 25.7)') },
  // forms shipped with the app
  { key: 'frm-ftpl-eos', no: 'FSCF-FRM-01', group: 'frm', title: 'Form: end of service', revs: r0() },
  { key: 'frm-ftpl-postinst', no: 'FSCF-FRM-02', group: 'frm', title: 'Form: post-installation checklist', revs: r0() },
  { key: 'frm-ftpl-handover', no: 'FSCF-FRM-03', group: 'frm', title: 'Form: installation handover', revs: r0() },
  // other documents
  { key: 'oth-ts', no: 'FSCF-TS-01', group: 'oth', title: 'Weekly timesheet', revs: [...r0(), [1, '2026-12-12', 'Edited lines now say who changed them and when'], [2, '2026-12-29', 'Leave for the year (annual leave left, sick days, public holidays) added with references']] },
  { key: 'oth-stock', no: 'FSCF-LST-01', group: 'oth', title: 'Stock list', revs: r0() },
  { key: 'oth-tools', no: 'FSCF-LST-02', group: 'oth', title: 'Tools list', revs: r0() },
  { key: 'oth-note', no: 'FSCF-NOTE-01', group: 'oth', title: 'Voice note (tidied PDF)', revs: r0() },
  { key: 'oth-dcreg', no: 'FSCF-DC-01', group: 'oth', title: 'Document register (this list)', revs: r0() },
];
// 12 Dec 2026 (owner): the company name on every document is now FSCF Ireland Ltd
for (const d of STATIC_DOCS) d.revs.push([d.revs.length, '2026-12-12', 'Company name changed to FSCF Ireland Ltd']);
// 14 Dec 2026 (owner): stock list PDF shows each supplier's price and the stock value
STATIC_DOCS.find((d) => d.key === 'oth-stock').revs.push([2, '2026-12-14', 'Supplier prices per item, value by category and total stock value']);
// owner, 14 Dec 2026: every price says ex VAT
for (const k of ['oth-stock', 'oth-tools', 'rep-insp', 'rep-rem']) { const d = STATIC_DOCS.find((x) => x.key === k); d.revs.push([d.revs.length, '2026-12-14', 'Prices and values marked ex VAT']); }
{ const d = STATIC_DOCS.find((x) => x.key === 'oth-tools'); d.revs.push([d.revs.length, '2026-12-23', 'Tools list and value: replace-new and second-hand totals, value by category, how values were found']); }
{ const d = STATIC_DOCS.find((x) => x.key === 'rep-insp'); d.revs.push([d.revs.length, '2026-12-21', 'End of service: one closed report and one declaration can cover several drawings of the same service and visit']); }
// 25 Dec 2026 (owner, roadmap G): more built-in forms, first issued after the name change
STATIC_DOCS.push({ key: 'frm-ftpl-induct', no: 'FSCF-FRM-04', group: 'frm', title: 'Form: site induction record', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'frm-ftpl-permit', no: 'FSCF-FRM-05', group: 'frm', title: 'Form: permit to work', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'frm-ftpl-constr', no: 'FSCF-FRM-06', group: 'frm', title: 'Form: construction project paperwork', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'frm-ftpl-tower', no: 'FSCF-FRM-07', group: 'frm', title: 'Form: podium steps / mobile tower check', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'frm-ftpl-mh', no: 'FSCF-FRM-08', group: 'frm', title: 'Form: manual handling assessment (doorsets)', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'frm-ftpl-anc', no: 'FSCF-FRM-09', group: 'frm', title: 'Form: ancillary certificate (Building Control)', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'frm-ftpl-fsa', no: 'FSCF-FRM-10', group: 'frm', title: 'Form: fire safety assessment survey', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'frm-ftpl-firelog', no: 'FSCF-FRM-11', group: 'frm', title: 'Form: building fire safety log (periodic checks)', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'frm-ftpl-chem', no: 'FSCF-FRM-12', group: 'frm', title: 'Form: chemical and dust assessment', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'frm-ftpl-ppe', no: 'FSCF-FRM-13', group: 'frm', title: 'Form: PPE issue and face-fit record', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'frm-ftpl-review', no: 'FSCF-FRM-14', group: 'frm', title: 'Form: yearly reviews', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'frm-ftpl-staff', no: 'FSCF-FRM-15', group: 'frm', title: 'Form: staff file checklist', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'frm-ftpl-breach', no: 'FSCF-FRM-16', group: 'frm', title: 'Form: data breach record', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'frm-ftpl-sar', no: 'FSCF-FRM-17', group: 'frm', title: 'Form: subject access request record', revs: [[0, '2026-12-25', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'oth-sfpack', no: 'FSCF-SF-01', group: 'oth', title: 'Safety file pack (cover and contents)', revs: [[0, '2026-12-25', 'First controlled issue']] });
// 14 Dec 2026 (owner): A3 door types sheet, first issued after the name change
STATIC_DOCS.push({ key: 'hs-tbt-asp', no: 'FSCF-TBT-AS-01', group: 'hs', title: 'Toolbox talk: Aspergillus and dust control (attendance, questionnaire and sign-off)', revs: [[0, '2026-12-15', 'First controlled issue (owner\'s toolbox talk of 09/12/2026, HPSC 2018)']] });
STATIC_DOCS.push({ key: 'oth-dtypes', no: 'FSCF-DT-01', group: 'oth', title: 'Door types sheet (A3)', revs: [[0, '2026-12-14', 'First controlled issue'], [1, '2026-12-14', 'Part M note, vision panels 500–1500 mm, finishes key P / V / F (exposed / unexposed lippings)'], [2, '2026-12-14', 'Type number = door style only (rating in the notes); types 8–14 with over panels and side panels'], [3, '2026-12-14', 'Sheet 2 of 2 added: types 15–25 with small vision panels'], [4, '2026-12-14', 'Types 15–25 vision panels as on the first issue (900–1900 mm)'], [5, '2026-12-14', 'Sheet 2 filled: types 26–28 (DASD and DADD EP with over panel, DADD UP); Part M vision panel requirements in the notes'], [6, '2026-12-21', 'Part M notes checked against TGD M 2022 (1.2.4, 1.3.3.2, Diagram 10, Tables 3 and 5)'], [7, '2026-12-22', 'Fire rating written as the European class only (e.g. E30Sa); FD ratings are separate']] });
// 21 Dec 2026 (owner): fire alarm and emergency lighting RAMS cite I.S. 3218:2013 / I.S. 3217:2013 with clauses
for (const k of ['rams-alarm-insp', 'rams-alarm-work', 'rams-emlight-insp', 'rams-emlight-work']) { const d = STATIC_DOCS.find((x) => x.key === k); d.revs.push([d.revs.length, '2026-12-21', 'Standards cited with edition and clauses: I.S. 3218:2013 / I.S. 3217:2013 (2024 / 2023 editions to be checked)']); }
STATIC_DOCS.push({ key: 'oth-icert', no: 'FSCF-IC-01', group: 'oth', title: 'Fire door installation certificate', revs: [[0, '2026-12-26', 'First controlled issue (mock-up approved by the owner)']] });
STATIC_DOCS.push({ key: 'oth-subcomp', no: 'FSCF-SC-01', group: 'oth', title: 'Subcontractor compliance file and register', revs: [[0, '2026-12-29', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'oth-docket', no: 'FSCF-SD-01', group: 'oth', title: 'Service docket (fire door inspection service certificate)', revs: [[0, '2026-12-28', 'First controlled issue: the owner\'s Ferdia Print docket book (July 2026) made in the app; company name FSCF Ireland Ltd']] });
STATIC_DOCS.push({ key: 'tn-01', no: 'FSCF-TN-01', group: 'oth', title: 'Technical note: Exitex products, certification and use limits', revs: [[0, '2026-12-21', 'First issue (Kiwa PAR/24778/01, Certifire CF 5785 / CF5607, CFR1707121)']] });
STATIC_DOCS.push({ key: 'hs-kmlog', no: 'FSCF-HS-03', group: 'hs', title: 'Kilometres log', revs: [[0, '2026-12-30', 'First controlled issue'], [1, '2027-01-01', 'Odometer Log sheet readings show their location, temperature, destination and notes']] });
STATIC_DOCS.push({ key: 'hs-vehicle', no: 'FSCF-HS-02', group: 'hs', title: 'Van daily walk-around check', revs: [[0, '2026-12-22', 'First controlled issue (HSA / RSA / Garda Van / LGV Driver Walk-Around Check Sheet)'], [1, '2026-12-29', 'Location and weather at the check added (Met Éireann)']] });
STATIC_DOCS.push({ key: 'oth-po', no: 'FSCF-PUR-01', group: 'oth', title: 'Purchase order', revs: [[0, '2026-12-18', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'oth-poreg', no: 'FSCF-PUR-02', group: 'oth', title: 'Purchase order register', revs: [[0, '2026-12-18', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'oth-vat', no: 'FSCF-FIN-01', group: 'oth', title: 'VAT period pack (for the accountant)', revs: [[0, '2026-12-23', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'oth-vatyear', no: 'FSCF-FIN-03', group: 'oth', title: 'VAT year report (for the accountant)', revs: [[0, '2026-12-24', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'oth-vatbank', no: 'FSCF-FIN-04', group: 'oth', title: 'Bank lines report (year)', revs: [[0, '2026-12-24', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'oth-vatmiss', no: 'FSCF-FIN-02', group: 'oth', title: 'VAT period: missing receipts list', revs: [[0, '2026-12-23', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'qms-ncr', no: 'FSCF-QMS-02', group: 'qms', title: 'Nonconformity / complaint and corrective action record', revs: [[0, '2026-12-23', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'qms-ncrreg', no: 'FSCF-QMS-03', group: 'qms', title: 'Nonconformity, complaints and corrective action register', revs: [[0, '2026-12-23', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'qms-fb', no: 'FSCF-QMS-04', group: 'qms', title: 'Customer feedback summary', revs: [[0, '2026-12-23', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'qms-apv', no: 'FSCF-QMS-05', group: 'qms', title: 'Approved suppliers and subcontractors list', revs: [[0, '2026-12-23', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'qms-train', no: 'FSCF-QMS-06', group: 'qms', title: 'Training and competence matrix', revs: [[0, '2026-12-23', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'qms-risk', no: 'FSCF-QMS-07', group: 'qms', title: 'Risks and opportunities register', revs: [[0, '2026-12-23', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'qms-audit', no: 'FSCF-QMS-08', group: 'qms', title: 'Internal audit report', revs: [[0, '2026-12-23', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'qms-mr', no: 'FSCF-QMS-09', group: 'qms', title: 'Management review record', revs: [[0, '2026-12-23', 'First controlled issue']] });
STATIC_DOCS.push({ key: 'hr-onb', no: 'FSCF-HR-01', group: 'hs', title: 'Onboarding programme and record (new starter)', revs: [[0, '2026-12-21', 'First controlled issue (owner\'s Fire Door Inspector Onboarding Programme, 3.2 H&S Induction, 4.1 Training induction)']] });
STATIC_DOCS.push({ key: 'oth-matneed', no: 'FSCF-LST-03', group: 'oth', title: 'Materials needed (stock codes per fail item)', revs: [[0, '2026-12-17', 'First controlled issue'], [1, '2026-12-21', 'Adds the materials of failed questions (service questions Excel rev 5); quantities not yet set show as Qty to confirm'], [2, '2026-12-22', 'Item wording and standard printed under each item']] });
for (const d of STATIC_DOCS) if (/^FSCF-REP-/.test(d.no || d.id || '')) d.revs.push([d.revs.length, '2026-12-12', 'FSCF theme background in the title band']);
for (const d of STATIC_DOCS) if (/^FSCF-REP-/.test(d.no || d.id || '')) d.revs.push([d.revs.length, '2026-12-25', 'New logo: shield and writing with an even margin all round']);

export const DC_GROUPS = [
  ['rep', 'Reports'],
  ['rams', 'RAMS templates'],
  ['chk', 'Checklists (check types)'],
  ['frm', 'Forms'],
  ['qms', 'Quality system (ISO 9001)'],
  ['hs', 'Health & safety records'],
  ['sign', 'Site signs'],
  ['guide', 'App guides'],
  ['oth', 'Other documents'],
];

// check types shipped with the app keep these numbers; the owner's own check types get FSCF-CHK-101 on
export const CHK_NOS = { fd: '01', dampers: '02', alarm: '03', emlight: '04', ext: '05', fstop: '06', fd2016: '07', fd2026: '08', fd29: '09', fd6: '10', fdexit: '11', qmark: '12', fdis: '13', fdpanic: '14', fdemerg: '15', compart: '16', signs: '17', smokeco: '18' };

export const ramsKey = (trade, work) => (trade === 'fd' ? `rams-fd-${work || 'insp'}` : `rams-${trade}-${work === 'insp' ? 'insp' : 'work'}`);

// small, stable hash of a string (FNV-1a, 32 bit) for content fingerprints and row ids
export function fnv(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}
const fmt = (d) => { const s = String(d || '').slice(0, 10); const [y, m, dd] = s.split('-'); return y && m && dd ? `${dd}/${m}/${y}` : s; };
export const dcDate = fmt;

// ---------- state, set by main.js ----------
let ROWS = []; // settings rows kind 'docRev'
let EXTRA = () => []; // entries made from the owner's data: check types, own forms, signs, app guides
export function setDocRows(rows) { ROWS = rows || []; }
export function setDocExtra(fn) { EXTRA = fn; }

export function docEntries() {
  let extra = [];
  try { extra = EXTRA() || []; } catch { extra = []; }
  return [...STATIC_DOCS, ...extra];
}
export const docEntry = (key) => docEntries().find((e) => e.key === key) || null;

// the full history of a document, oldest first, each with its REV number
export function docHistory(e) {
  if (!e) return [];
  if (e.fixedRev) return [{ rev: e.fixedRev, date: e.fixedDate || '', change: e.fixedNote || '', src: 'code' }];
  const code = (e.revs || []).map(([, date, change]) => ({ date, at: date, change, src: 'code' }));
  const rows = ROWS.filter((x) => x.key === e.key && !x.base && !x.deleted)
    .map((x) => ({ date: x.date || (x.at || '').slice(0, 10), at: x.at || x.date || '', change: x.change || '', by: x.by || '', src: x.auto ? 'auto' : 'manual', id: x.id, before: x.before, after: x.after }));
  const all = [...code, ...rows].sort((a, b) => (a.date === b.date ? (a.src === 'code' ? -1 : b.src === 'code' ? 1 : String(a.at).localeCompare(String(b.at))) : String(a.date).localeCompare(String(b.date))));
  return all.map((x, i) => ({ ...x, rev: String(i) }));
}
// the current revision: { key, no, title, rev, date }
export function docCurrent(key) {
  const e = typeof key === 'string' ? docEntry(key) : key;
  if (!e) return null;
  const h = docHistory(e);
  const last = h[h.length - 1] || { rev: '0', date: DC_FIRST };
  return { key: e.key, no: e.no, title: e.title, rev: last.rev, date: last.date };
}
// kept on a record when it is made (RAMS, forms, incidents, ladder checks…), so its PDF always shows the
// revision of the template it was made from
export const docSnap = (key) => { const c = docCurrent(key); return c ? { key: c.key, no: c.no, rev: c.rev, date: c.date } : null; };
export const stampText = (c) => (c ? `${c.no} · REV ${c.rev} · ${fmt(c.date)}` : '');

// put the control line on every page of a jsPDF made with capsPdf (printed when the PDF is output)
export function stampDoc(doc, key, snap, extra = '') {
  const c = snap?.no ? snap : docCurrent(key);
  if (!c || !doc?.setControl) return;
  doc.setControl([stampText(c), extra].filter(Boolean).join(' · '));
}

// ---------- the app's own revisions: content changes and starting points ----------
// entries with fp (a fingerprint of the wording) and snap (the wording, a list of lines)
// returns the rows to save: a starting point for a document seen for the first time, and an automatic revision
// when the wording has changed since the last one.
export function sweepRows(rows, entries, { by = '', now = new Date().toISOString() } = {}) {
  const out = [];
  for (const e of entries) {
    if (!e.fp) continue;
    const mine = rows.filter((x) => x.key === e.key && x.fp && !x.deleted).sort((a, b) => String(a.at).localeCompare(String(b.at)));
    const last = mine[mine.length - 1];
    if (!last) { out.push({ id: `docrev-${e.key}-b-${e.fp}`, kind: 'docRev', key: e.key, base: true, fp: e.fp, snap: e.snap || [], at: now, date: now.slice(0, 10) }); continue; }
    if (last.fp === e.fp) continue;
    const before = last.snap || [];
    const after = e.snap || [];
    out.push({
      id: `docrev-${e.key}-a-${fnv(last.fp + '>' + e.fp)}`, kind: 'docRev', key: e.key, auto: true, fp: e.fp, snap: after,
      change: changeText(before, after, e.what || 'items'), at: now, date: now.slice(0, 10), by,
    });
  }
  return out;
}
// "2 questions added, 1 removed, 3 reworded"
export function changeText(before, after, what = 'items') {
  const b = new Set(before); const a = new Set(after);
  const added = after.filter((x) => !b.has(x)).length;
  const removed = before.filter((x) => !a.has(x)).length;
  const re = Math.min(added, removed);
  const bits = [];
  if (added - re) bits.push(`${added - re} added`);
  if (removed - re) bits.push(`${removed - re} removed`);
  if (re) bits.push(`${re} changed`);
  if (!bits.length) bits.push('order or details changed');
  return `Changed by the owner in the app: ${what} ${bits.join(', ')} (now ${after.length})`;
}
// what was added / removed between two snapshots (for the history dialog)
export function changeLines(before = [], after = []) {
  const b = new Set(before); const a = new Set(after);
  return { added: after.filter((x) => !b.has(x)), removed: before.filter((x) => !a.has(x)) };
}
// 26 Dec 2026 (owner): videos in reports link to the online copy for 2 years; a note at the end says so
for (const k of ['rep-insp', 'rep-rem', 'rep-log']) { const d = STATIC_DOCS.find((x) => x.key === k); d.revs.push([d.revs.length, '2026-12-26', 'Videos link to the online copy (2 years); note at the end of the report']); }
STATIC_DOCS.push({ key: 'hr-badge', no: 'FSCF-ID-01', group: 'hs', title: 'Staff ID badge (card design)', revs: [[0, '2026-12-27', 'First controlled issue (layout of the owner\'s own badge FSCFI-0001)']] });
STATIC_DOCS.push({ key: 'hs-mfarec', no: 'FSCF-SEC-01', group: 'hs', title: 'Emergency sign-in recovery sheet', revs: [[0, '2026-12-27', 'First controlled issue']] });
