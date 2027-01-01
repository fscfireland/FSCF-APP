// VAT returns (owner, 23 Dec 2026: "adding pics of receipts would be great to add to the app and a bi-monthly VAT section").
// One page per two-month VAT period (Jan–Feb … Nov–Dec). Every bank payment in the period is matched to its invoice /
// receipt: receipt photos taken in the app, files already in the period's Google Drive folder, or marked as needing no
// receipt (insurance, motor tax, Revenue, bank charges, loan repayments). What is left is the short missing list.
// Sales VAT comes from the owner's invoices (workbook + app). The figures are a CHECK for the owner, never the return:
// the accountant prepares and files it.
//
// Records (settings rows, merge per record across devices, owner only):
//   kind 'vatLine'  one bank line: { date, desc, out, in, src 'csv'|'book', status, payee, note, rcptIds, driveFile, period }
//   kind 'vatRcpt'  one receipt:   { date, supplier, total, vat, invNo, rtype invoice|receipt|payment|other, fileIds, lineId, readBy, note }
// Two-month periods: Revenue, "VAT returns and payment" (bi-monthly taxable periods; VAT Consolidation Act 2010, s.76 –
// section to be confirmed). No VAT on insurance: VAT Consolidation Act 2010, Schedule 1 (exempt activities – paragraph to
// be confirmed). Everything else here is FSCF practice (owner, 23 Dec 2026).
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';
import { COMPANY } from './compdocs.js';

export const RC_NOTE = 'Principal contractor (reverse charge): on construction services to a principal contractor under RCT, the principal contractor accounts for the VAT, so the invoice carries no VAT and it is not in what you owe (Revenue, VAT on construction services / RCT; VAT Consolidation Act 2010 s.16 – section to be confirmed). The figure shown is the invoice net × the rate on the invoice (13.5 % where none is given) – for checking.';
export const SUB_RC_NOTE = 'Subcontractors you pay under RCT (you are the principal contractor): their invoices carry no VAT, and you account for the VAT on them yourself (reverse charge) and claim the same amount back as input VAT, so it normally nets to nil (Revenue, VAT on construction services / RCT; VAT Consolidation Act 2010 s.16 – section to be confirmed with your accountant). Worked out by the app from the Suppliers & subcontractors page: invoice value (paid + RCT deducted, or the invoice amount you typed in) × 13.5 % – for checking.';
export const SUB_RC_RATE = 0.135;
export const VAT_REF = 'Two-month VAT periods: Revenue, VAT returns (VAT Consolidation Act 2010, s.76 – section to be confirmed). Insurance has no VAT: VAT Consolidation Act 2010, Schedule 1 (paragraph to be confirmed). Matching rules: FSCF practice.';
export const VAT_FOLDER = 'Receipts';
export const FINANCE_FOLDER = '1RYPp3oYfcQgeT_s8jjfSE8x-2rh-9XCo'; // Drive › 04 FINANCE
// the 2026 folders made on 23 Dec 2026 (Drive › 04 FINANCE › 2026 ALL VAT RETURN FOLDERS)
export const VAT_FOLDERS_2026 = {
  root: '1quzpz1ryKwWL98UoB1fJyKDechHgcf-L',
  '2026-1': '1Vi6oUa02fB2WUMzJxSJy-5kFk7UJbQOn', '2026-2': '10nYQcFBpoHgC1dZVVpTiN10VMna8ZyN0', '2026-3': '1a13po8bM0qt6UlBmirRN98SMxgUV0j0J',
  '2026-4': '1mc2oG0fFdHDn_Zyr5-3iqtMCL1XO-ysL', '2026-5': '1E-v9SG1UfCoJEUF13on3TcjDXf2N-8Lw', '2026-6': '1kSp11AiadzkMQYMkw9S1LqOVsNjda1Al',
};

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const periodOf = (iso) => { const [y, m] = String(iso || '').split('-').map(Number); return y && m ? `${y}-${Math.ceil(m / 2)}` : ''; };
export const periodLabel = (k) => { const [y, p] = k.split('-').map(Number); return `${MON[p * 2 - 2]}–${MON[p * 2 - 1]} ${y}`; };
export const periodShort = (k) => { const [y, p] = k.split('-').map(Number); return `${MON[p * 2 - 2].toUpperCase()}-${MON[p * 2 - 1].toUpperCase()} ${y}`; };
export const periodRange = (k) => { const [y, p] = k.split('-').map(Number); const a = `${y}-${String(p * 2 - 1).padStart(2, '0')}-01`; const e = new Date(y, p * 2, 0); return [a, `${y}-${String(p * 2).padStart(2, '0')}-${String(e.getDate()).padStart(2, '0')}`]; };
// return due: the 23rd of the month after the period for ROS filers (Revenue – to be confirmed with the accountant)
export const periodDue = (k) => { const [y, p] = k.split('-').map(Number); return p < 6 ? `${y}-${String(p * 2 + 1).padStart(2, '0')}-23` : `${y + 1}-01-23`; };
export const prevPeriod = (k) => { const [y, p] = k.split('-').map(Number); return p > 1 ? `${y}-${p - 1}` : `${y - 1}-6`; };
export const nextPeriod = (k) => { const [y, p] = k.split('-').map(Number); return p < 6 ? `${y}-${p + 1}` : `${y + 1}-1`; };

export const VAT_STATUS = {
  have: ['Invoice / receipt', 'ok'],
  rcpt: ['Payment receipt only', 'warn'],
  missing: ['No receipt available', 'bad'],
  novat: ['No VAT charged', 'grey'],
  personal: ['Personal', 'grey'],
  noclaim: ['No VAT to claim (food / hotel)', 'grey'],
  acct: ['For the accountant', 'acct'],
  in: ['Money in', 'in'],
};

// payments flagged for the accountant to deal with (owner, 23 Dec 2026): [bank words, note]. The owner can flag any
// other payment in its dialog (line.acct).
export const ACCT_RULES = [
  [/WESCO/i, 'Wesco Navan €950.94 (19/10/2026): no receipt in Drive. You said you have the paper receipt: photograph it to clear this', (l) => Math.abs((l.out || 0) - 950.94) < 0.005, true],
  [/\bKSA\b/i, 'Deposit to KSA (your accountant) towards accounting fees: KSA hold their own invoices (owner, 01/01/2027)'],
  [/(^|[^A-Z])SHED\b/i, 'Shed: should not have been paid from this account – for the accountant'],
  [/CHADWICKS/i, 'Proline paid twice: €904.65 was also paid on 02/10/2026 for the same September account; the second payment (29/10/2026) is a credit with Proline (owner, 23/12/2026) – for the accountant', (l) => Math.abs((l.out || 0) - 904.65) < 0.005, false, true],
  [/AMAZON/i, 'Amazon €227.20 (23/11/2026): a personal purchase that should not have been paid from the business account (owner, 30/12/2026) – for the accountant', (l) => Math.abs((l.out || 0) - 227.2) < 0.005 && /^2026-11-2[0-6]/.test(l.date || '')],
  [/PHOTO ?ME/i, 'Photo-Me booth: ID badge photo for work, no receipt from the machine (owner, 24/12/2026)', null, true],
  [/SUMUP \*?SMART/i, 'SumUp *Smart €18.00 (31/08/2026): food from a shop in Rathdrum, no receipt kept (owner, 30/12/2026); VAT on food is not normally claimed', (l) => Math.abs((l.out || 0) - 18) < 0.011, true],
  [/CENTZ/i, 'Centz Stores €4.99 (23/03/2026): receipt lost, no copy (owner, 30/12/2026)', (l) => Math.abs((l.out || 0) - 4.99) < 0.011, true],
  [/PHONE CREDIT/i, 'Phone credit €20.00 (14/06/2026), paid from your own money: no receipt (owner, 30/12/2026)', (l) => Math.abs((l.out || 0) - 20) < 0.011 && String(l.date || '').startsWith('2026-06-14'), true],
  [/CASTLE CAR PAR/i, 'Castle car park €16.00 on 23/07/2026: no receipt (owner confirmed 31/12/2026, paid by card at the car park); the bank statement shows the payment, the accountant decides', null, true],
  [/GAFFEY MOTOR/i, 'Gaffey Motor Factors €5.00: bulb for the van, no receipt kept (owner, 30/12/2026)', (l) => Math.abs((l.out || 0) - 5) < 0.011, true],
  [/VAN PLY LIN/i, 'Van ply lining €600 paid to Gilmores Kingscourt (Cabra Cars) on the owner\'s Tesco credit card 05/03/2026: it is part of the €7,600 deposit on van invoice 1352 (12/03/2026) = €7,000 paid 11/03 from the business account (owner\'s savings put in as capital) + this €600 (owner, 30/12/2026)'],
  // [pattern, note, optional test on the line (date / amount)]
  [/KINGSCOURT FIL/i, 'AdBlue 5 L for the van (Daybreak Kingscourt receipt 101003175664, 27/10/2026, €15.99 incl. €2.99 VAT), not diesel: receipt found after the Sept–Oct return was sent, so the VAT can go in the next return (owner, 30/12/2026)', (l) => Math.abs((Number(l.out) || 0) - 15.99) < 0.005 && /^2026-10-2[6-9]|^2026-10-3/.test(l.date || '')],
];
// A rule with a 4th item true keeps the payment counted as MISSING (no receipt yet), with its note shown (owner, 31/12/2026).
export const keepMissing = (l) => !l.acct && !!(ACCT_RULES.find(([re, , ok]) => re.test(`${l.desc} ${l.tab || ''}`) && (!ok || ok(l))) || [])[3];
// a 5th item true: the payment goes to the accountant even when a receipt matched (e.g. a supplier paid twice: the invoice covers only one)
const acctForce = (l) => !!(ACCT_RULES.find(([re, , ok]) => re.test(`${l.desc} ${l.tab || ''}`) && (!ok || ok(l))) || [])[4];
export const acctNote = (l) => (l.acct ? (l.acctNote || 'Flagged for the accountant') : (ACCT_RULES.find(([re, , ok]) => re.test(`${l.desc} ${l.tab || ''}`) && (!ok || ok(l))) || [])[1] || '');

// Bank names that are not the supplier's name (found 23 Dec 2026), and payments with no VAT to claim.
// [pattern, name shown, status (optional), note]
export const VAT_ALIASES = [
  [/BAMBI BINS/i, 'Oxigen skip hire', '', 'The bank shows Oxigen card payments as "Bambi Bins"'],
  [/CHADWICKS/i, 'Proline (Chadwicks Group)', '', 'Chadwicks owns Proline'],
  [/KINGSCOURT FIL/i, 'Diesel (Kingscourt filling station)', '', ''],
  [/PAYZONE/i, 'Payzone parking', '', ''],
  [/^CRE\b|\bCRE INV/i, 'Christy Reilly Electrics (CRE)', '', 'Subcontractor (CR Electrical, Christopher Reilly): invoice 7, 06/11/2026, €4,000, reverse charge; paid €3,200 (20 % RCT). Invoice photo from the owner, 30/12/2026'],
  [/D\/D FUEL CARD|RADIUS/i, 'Radius fuel card', '', 'One Radius invoice per month'],
  [/INSUR(ANCE|NACE)|\bAXA\b|HISCOX|PREMIUM CREDIT|GOUDSE|QUOTE ?DEVIL|JV HUTTON/i, 'Insurance', 'novat', 'Insurance has no VAT: give the accountant the policy schedule'],
  [/MOTOR ?T(AX)?\b|ONLINE MOTOR/i, 'Motor tax', 'novat', 'Motor tax has no VAT'],
  [/REVENUE|RCT PAYMENT|\bROS\b/i, 'Revenue', 'novat', 'Tax payment, not a purchase'],
  [/FIRST CITIZEN|VAN LOAN/i, 'Van finance', 'novat', 'Finance repayment: VAT (if any) is on the finance agreement – give the accountant one copy'],
  [/\bAIB\b.*(FEE|CHARGE|INTEREST)|FEES? ?(QTR|QUARTER)|STAMP DUTY|GOVT STAMP/i, 'Bank charges', 'novat', 'Bank charges have no VAT'],
  [/GLASS SUN/i, 'Glass Centre', '', 'Glass Centre invoice 342639 (21/08/2026, emailed with the order SUN-001 A-110; filed in the Sept–Oct folder)'],
  [/\*MOBI|\bMOBI\b/i, '', '', 'AIB mobile banking payment'],
];
export const cleanDesc = (d) => String(d || '').replace(/^(VDP|VDC|VDA|POS|D\/D|DD|SO|BP|\*INET|\*MOBI)[-\s]+/i, '').replace(/\s+/g, ' ').trim();
export function aliasOf(desc, own = []) {
  for (const a of own || []) if (a?.w && String(desc).toUpperCase().includes(String(a.w).toUpperCase())) return { name: a.name || '', status: a.status || '', note: a.note || '' };
  for (const [re, name, status, note] of VAT_ALIASES) if (re.test(desc)) return { name, status, note };
  return null;
}

// ---- AIB statement (CSV) ----
// AIB online banking › Statements / Transactions › Export (CSV): Posted Account, Posted Transactions Date,
// Description1–3, Debit Amount, Credit Amount, Balance… Other banks: any CSV with a date column and either
// Debit / Credit columns or one signed Amount column.
export function parseCsv(text) {
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => String(x).trim()));
}
const num = (s) => { const t = String(s ?? '').replace(/[€,\s]/g, ''); if (!t) return 0; const n = Number(t.replace(/^\((.*)\)$/, '-$1')); return Number.isFinite(n) ? n : 0; };
function isoDate(s) {
  const t = String(s || '').trim();
  let m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/.exec(t);
  if (m) { const y = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]); return `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
  m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})$/.exec(t);
  if (m) { const mi = MON.findIndex((x) => x.toLowerCase() === m[2].toLowerCase()); if (mi >= 0) return `${m[3]}-${String(mi + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
  return '';
}
export function bankLinesFromCsv(text) {
  const rows = parseCsv(text);
  const hi = rows.findIndex((r) => r.some((c) => /date/i.test(c)) && r.some((c) => /debit|amount|credit/i.test(c)));
  if (hi < 0) throw new Error('This file has no Date and Debit / Amount columns. In AIB online banking export the transactions as CSV.');
  const h = rows[hi].map((c) => c.trim().toLowerCase());
  const col = (re) => h.findIndex((c) => re.test(c));
  const di = col(/transaction.*date|posted.*date|^date/) >= 0 ? col(/transaction.*date|posted.*date|^date/) : col(/date/);
  const descs = h.map((c, i) => (/desc|details|narrative|payee|reference/.test(c) ? i : -1)).filter((i) => i >= 0);
  const dbi = col(/debit/); const cri = col(/credit/); const ami = dbi < 0 ? col(/^amount|amount$/) : -1;
  const out = [];
  for (const r of rows.slice(hi + 1)) {
    const date = isoDate(r[di]);
    if (!date) continue;
    let o = 0; let n = 0;
    if (dbi >= 0 || cri >= 0) { o = Math.abs(num(r[dbi])); n = Math.abs(num(r[cri])); }
    else { const a = num(r[ami]); if (a < 0) o = -a; else n = a; }
    if (!o && !n) continue;
    out.push({ date, desc: descs.map((i) => String(r[i] || '').trim()).filter(Boolean).join(' ') || '(no description)', out: r2(o), in: r2(n) });
  }
  if (!out.length) throw new Error('No payments were found in this file.');
  return out;
}
export const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
// a line's id comes from its content, so loading the same statement twice (or on two devices) never doubles it
export function lineId(l, n = 1) {
  const s = `${l.date}|${Math.round((l.out || 0) * 100)}|${Math.round((l.in || 0) * 100)}|${String(l.desc).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40)}|${n}`;
  let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return 'vatln-' + l.date.replace(/-/g, '') + '-' + (h >>> 0).toString(36);
}
export function keyLines(lines) {
  const seen = {};
  return lines.map((l) => { const k = lineId(l, 1); seen[k] = (seen[k] || 0) + 1; return { ...l, id: seen[k] > 1 ? lineId(l, seen[k]) : k }; });
}

// ---- matching ----
const days = (a, b) => Math.abs(Date.parse(a + 'T12:00:00') - Date.parse(b + 'T12:00:00')) / 864e5;
// amounts and dates in Drive file names: "SAFETYSIGNS SS20-16268 - 23-07-2026 - 68.27.pdf"
export function nameFacts(title) {
  const t = String(title || '');
  const amts = [...t.matchAll(/(?<![\d.])(\d{1,3}(?:,\d{3})+|\d+)\.(\d{2})(?![\d])/g)].map((m) => Number(m[1].replace(/,/g, '') + '.' + m[2]));
  const dm = /(\d{1,2})[-.](\d{1,2})[-.](20\d{2})/.exec(t) || null;
  const di = /(20\d{2})-(\d{2})-(\d{2})/.exec(t);
  const date = dm ? `${dm[3]}-${dm[2].padStart(2, '0')}-${dm[1].padStart(2, '0')}` : di ? `${di[1]}-${di[2]}-${di[3]}` : '';
  // "PAID 10-07" / "PAID ON 24-11" (no year): the payment date, year taken from the file date
  const pm = /PAID(?: ON)? (\d{1,2})-(\d{1,2})(?![-\d])/i.exec(t);
  let paid = '';
  if (pm && date) { let y = Number(date.slice(0, 4)); if (Number(pm[2]) < Number(date.slice(5, 7))) y += 1; paid = `${y}-${pm[2].padStart(2, '0')}-${pm[1].padStart(2, '0')}`; }
  return { amts, date, paid };
}
// Supplier / category words → the Drive files that hold their invoices (file name or folder name), checked
// against the owner's 2026 VAT folders on 23 Dec 2026: most receipts are filed by supplier or by type
// (FOOD, FUEL, PARKING TOLLS…) with no amount in the file name. [bank words, file / folder words, label]
export const FOLDER_RULES = [
  [/PROLINE|PRO;INE|CHADWICKS/i, /PROLINE|^PL\d{5}|DATA_\d/i, 'Proline invoices'],
  [/INNISKEEN|\bIJ\b|ASHFIELD/i, /INNISKEEN/i, 'Inniskeen Joinery invoices'],
  [/EXITEX/i, /EXITEX|F649|S-5\d{5}/i, 'Exitex invoices'],
  [/FRAZER|\bKCM\b/i, /FRAZER|STATEMENT FSCF|DOCUMENTS FSCF/i, 'Frazers invoices'],
  [/LAYDEX/i, /LAYDEX|A_R INVOICE/i, 'Laydex invoices'],
  [/WURTH|WÜRTH/i, /WURTH|WÜRTH/i, 'Würth invoice'],
  [/\bKCC\b/i, /\bKCC\b/i, 'KCC invoice'],
  [/IISL|IRISH INTUMESCENT/i, /IISL|ISS SEALS/i, 'IISL Celtic invoice'],
  [/SAFETYSIGNS/i, /SAFETYSIGNS|SS20-/i, 'SafetySigns invoices'],
  // Circle K fuel card direct debits: their invoices are in the Circle K invoice download (may be filed in the next period's folder)
  [/^FUEL CIRCLE K|FUEL CARD CIRCLE K|CIRCLE K FUEL CARD/i, /INVOICES_50173001|CIRCLE K.*INVOICE/i, 'Circle K fuel card invoices', true],
  [/RADIUS|FUEL CARD|CERTAS/i, /RADIUS|FUEL CARD|FCDS|INVOICE_1\d{8}|DCI\b/i, 'Fuel card invoices'],
  [/FIELDWIRE/i, /FIELDWIRE/i, 'Fieldwire invoices'],
  [/MICROSOFT/i, /MICROSOFT|9527670231962129/i, 'Microsoft invoices'],
  [/GOOGLE/i, /GOOGLE PLAY(?!.*PARROT)/i, 'Google Play receipts'],
  [/GLASS ?C|GLASS SUN/i, /GLASS CENTRE/i, 'Glass Centre invoice'],
  [/FIRE GLASS DIRECT|FIRST GLASS/i, /FIRST GLASS DIRECT/i, 'First Glass Direct invoice'],
  [/HOMESCAPE/i, /HOMESCAPE/i, 'Homescape invoice'],
  [/MARCELLO|\bMMC\b|INV159/i, /MARCELL+O/i, 'Marcello Antolovi invoice'],
  [/TR CARPENTRY|\bTRC\b|THOMAS REILLY/i, /TR CARPENTRY/i, 'TR Carpentry invoices'],
  [/\bMCD\b|INV263/i, /MCD JOINERY|^2(69|70)\.PDF/i, 'MCD Joinery invoices'],
  [/CORTUB/i, /CORTUBBER/i, 'Cortubber invoice'],
  [/\bAON\b/i, /AON FENCING/i, 'AON Fencing invoice'],
  [/FLAMEWISE|INV ?30[3-7]6\b/i, /FLAMEWISE/i, 'Flamewise invoices'],
  [/BAMBI|OXIGEN/i, /OXIGEN|SKIP INVOICE|\bBINS\b/i, 'Oxigen skip invoices'],
  [/ARIEL/i, /ARIEL/i, 'Ariel Door Gears invoice'],
  [/BELLEW/i, /BELLEW/i, 'Bellew invoice'],
  [/GILMORE/i, /GILMORES/i, 'Gilmores service invoice'],
  [/TULLAMORE NISSAN/i, /TULLAMORE NISSAN/i, 'Tullamore Nissan'],
  [/CABRA CARS/i, /CABRA CARS/i, 'Cabra Cars VAT receipt'],
  [/MALDRON/i, /MALDRON/i, 'Maldron receipt'],
  [/AUBURN/i, /AUBURN/i, 'Auburn Lodge receipt'],
  [/LYNHAMS|LARAGH/i, /LYNHAMS|LARAGH/i, 'Lynhams of Laragh receipt'],
  [/WILTON/i, /WILTON/i, 'Wilton Hotel receipt'],
  [/CLARKES/i, /CLARKES/i, 'Clarkes receipt'],
  [/TABLET|CURRYS/i, /CURRYS|CIR26/i, 'Currys receipt'],
  [/CAULFIELD/i, /CAULFIELD/i, 'Caulfield packing slip'],
  [/AMAZON|BOROSCOPE|FEELER/i, /AMAZON/i, 'Amazon invoices'],
  [/DASH CAM|HALFORDS/i, /HALFORDS/i, 'Halfords receipt'],
  [/WOODIES/i, /WOODIES|WOODIRS/i, 'Woodies receipts'],
  [/SCREWFIX/i, /SCREWFIX/i, 'Screwfix receipts'],
  [/HOPKINS/i, /HOPKINS/i, 'Hopkins receipts'],
  [/PS SUPPLIES/i, /P\.? ?S\.? SUPPLIES/i, 'P.S. Supplies receipt'],
  [/6 MONTH TAX|VAN WEIGH/i, /VAN TAX|WEIGH/i, 'Van tax / weigh receipt'],
  [/NTS TRAIN|NTS TRAN/i, /TRAINING/i, 'Training invoice'],
  [/POST OFFICE|AN POST/i, /AN POST/i, 'An Post receipt'],
  [/VODAFONE|THREE IRELAND/i, /PHONE|THREE IRELAND|VODAFONE/i, 'Phone bills'],
  [/Q-PARK/i, /Q-PARK/i, 'Q-Park receipt'],
  [/PAYZONE|ROAD TOLL|TOLL BRIDGE/i, /PAYZONE/i, 'Payzone statement (tolls, parking, top-ups)'],
  [/Mol\*Ink|123INK/i, /123INK/i, '123ink invoice'],
  [/\bKSA\b/i, /KSA - INVOICE|KSA INVOICE/i, 'KSA invoice'],
];
// receipts filed by type: counted against the payments of that type in the period (one file per payment)
const COUNT_RULES = [
  [/FUEL|DIESEL|CIRCLE K|MAXOL|APPLEGREEN|TOP OIL|DAYBREAK|CERTA/i, /DIESEL|FUEL/i, 'fuel'],
  [/PARKING|CAR PARK/i, /PARKING/i, 'parking'],
  [/TOLL/i, /TOLL/i, 'tolls'],
  [/FOOD|SUBSISTENCE/i, /FOOD|SCANNED RECEIPTS|OTHER SUPPLIERS/i, 'food'],
];
// VAT on food, drink and hotels for the owner and staff can't be claimed (VAT Consolidation Act 2010,
// s.60(2)(a)(i)): such a payment with no receipt is not "missing" for VAT (keep receipts for income tax).
const NOCLAIM = /FOOD|SUBSISTENCE|ACCOMMODATION|HOTEL|LUNCH|SUBWAY|MCDONALDS|SUPERMACS|KFC|PIZZA|COSTA|COFFEE/i;
export const NOCLAIM_REF = 'Food, drink and hotel receipts: your accountant decides whether the VAT can be claimed (for example when working away from home), VAT Consolidation Act 2010, s.60(2)(a)(i), to be confirmed with your accountant. Keep every receipt.';
export const FOOD_NOTE = 'Food / subsistence: no receipt in Drive (owner, 31/12/2026: not seen = not got). Photograph the paper receipt if you have it';
const fileText = (f) => `${f.title || ''} ${f.path || ''}`;
// an amount written with a comma ("CASH 5,20", "CREDIT 80,40") is a receipt that is not a bank payment: never matched
const commaAmt = (f) => /\d,\d{2}\b/.test(f.title || '');
// work out each line's status. Hand-set statuses (line.hand) are kept.
// combined scans whose every receipt has been filed again as its own named PDF (30/12/2026): left out of the matching,
// so their single copies match by amount and the scans are not counted against payments that have no receipt
export const SPLIT_FILES = new Set(['1uLNr-jjDl6fJ-1nMsbwjvyedUsVq5Bb8', '1UlOGoqBnfHopDg7HmEJZlmv4ZQzvy1dp', '1GpbrcBo2xfCI2ICEFuEyapgEiDb7mjAh', '1SHmiMGl0nC8-JhsBLvdOtfoNK9VyYKyI', '1dAbv8flfWyROWMwCc23GEg5n-KW_NDNl', '1Me9lzBerd4WD4oNi6k1S6C9XB5UJCDIe', '1-uwfDF93KddjgxWN-o491sLn0paFmq9B', '1-He7E8WTidwYmiBJnQi7SMnjDV9Q_1Tg', '1jrH_fV3HCMGRto-VBATOE9MJlUx5eQ_p', '1hCA6e4-bNX_ID_eKS-Fy_MgmDyrWcRRf', '1ZGidSHDjylB0FI8qWDHrN0-Vo9_t7-AZ', '1u7Lccpt3-6xK-3JpDaox-WI1Ih0iwE8o',
  // a fuel card pump slip (paid on the fuel card, so on its invoice, not a bank payment)
  '1uWF-bNpWCtROkplLXD6m-fp2AtOFPaG2']);
// (owner, 30 Dec 2026: an Amazon €227.20 payment was ticked off against the €134.76 Amazon receipt) a supplier-folder,
// same-number or counted match must also fit the payment: an amount in the file name is the payment, or the invoice less
// RCT (20 % / 35 %); a file with no amount and a date is within 10 days; only a bundle (statement, several invoices, zip)
// covers more than one payment
const amtFits = (amts, v) => amts.some((a) => [1, 0.8, 0.65].some((k) => Math.abs(a * k - v) < 0.011));
const BUNDLE = /STATEMENT|INVOICES|\(\d+ INVOICES\)|\.ZIP$|ARCHIVE|DOCUMENTS|DATA_\d|COMBINED/i;
const GENERIC = new Set(['FOOD', 'LUNCH', 'DINNER', 'BREAKFAST', 'PARKING', 'TOLL', 'TOLLS', 'FUEL', 'DIESEL', 'PAYMENT', 'CARD', 'IRELAND', 'SUBSISTENCE', 'INSPECTION', 'COFFEE', 'SHOP', 'STORE', 'STORES', 'ROAD', 'AUTO']);
export function fileFitsLine(l, title, how) {
  const n = nameFacts(title); const v = Number(l.out || 0);
  // whole-euro amounts too ("€720"), and a credit note never covers a payment
  if (/CREDIT NOTE/i.test(title)) return false;
  const eu = [...String(title).matchAll(/€\s?(\d{1,3}(?:,\d{3})+|\d+)(?![\d.,]\d)/g)].map((m) => Number(m[1].replace(/,/g, '')));
  if (n.amts.length || eu.length) return amtFits([...n.amts, ...eu], v);
  if (how === 'count') {
    const ws = cleanDesc(l.desc).toUpperCase().split(/[^A-Z]+/).filter((w) => w.length >= 4 && !GENERIC.has(w));
    return (n.date && days(n.date, l.date) <= 3) || ws.some((w) => String(title).toUpperCase().includes(w));
  }
  return !n.date || BUNDLE.test(title) || days(n.date, l.date) <= 10;
}
const storedOk = (l) => !l.driveFile || !(l.byFolder || l.byCount) || fileFitsLine(l, l.driveFile.title || '', l.byCount ? 'count' : 'folder');
// payments checked by hand against a file that covers them but whose name can't show it (owner's own upload, can't be renamed)
// [bank words, amount, Drive file id, how]
export const PAY_FILES = [
  [/FRAZER/i, 732.96, '1OtGPspT6wBmCI2_4Gswwmi4rqPDg3TFs', 'Frazers: the 6 invoices of 14–30 Oct 2026 add up to 732.96'],
  [/WURTH|WÜRTH/i, 334.26, '1rNvqKEGeCo4s0kQYFl5QgPbdcx8NDtZD', 'Würth invoice 4140635539 (02/07/2026) €360.09 less credit note 5139059350 €25.83'],
  [/CRAFTED/i, 8.6, '1jG7vWijtDO1AJ-_77IIKYyoMoCHS3BcW', 'Crafted, Applegreen M1 Lusk North, 09/03/2026, €8.60 (till receipt 247630)', '2026-03-09'],
  [/LAYDEX/i, 47.85, '1EU2wlOKWOymxjKOq7ejCk5Zv4vOg3-C4', 'Laydex invoice 531525, 05/08/2026, €47.85 (paid 07/09/2026)', '2026-09-07'],
  [/AON11242/i, 2500, '1XPVSIyzKYF0zbnM0G-wD-wsQDF-IyEsY', 'AON invoice AON11242: balance of €2,950'],
  // Microsoft Excel (Google Play, €10 on the 2nd, collected about the 3rd–5th): 5th item = the payment's date; a null file id = still missing
  // checked by reading each document (31 Dec 2026): a null file id = no receipt found, still missing
  [/FIELDWIRE/i, 21.25, '1psNgY_fOS2u9j8hD1ttWyfSSB5sxK4ic', 'Fieldwire receipt #201973713-002, 02/03/2026, charges & user overages USD 24.95 (= €21.25)', '2026-03-02'],
  [/CERTA/i, 20, '1YxdRZ9QERDPeVDrTLAP3tqYUtqyJHETd', 'Certa Bailieborough receipt 2096510068, 25/03/2026, diesel €20.00', '2026-03-27'],
  [/CERTA/i, 20, '1rLgUQzfg4q-Sj4j25tJo4pLjVKFWqPrx', 'Certa Bailieborough receipt 2097510175, 26/03/2026, diesel €20.00', '2026-03-26'],
  [/FRAZER/i, 223.72, '1Tv3TXATWj4omnOl2efOiU2-TDXiE3ZUy', 'Frazers April 2026: invoices I01545568 91.59 + I01547184 11.96 + I01549320 120.17 = 223.72', '2026-05-05'],
  [/CIRCLE K/i, 1.85, null, 'Water, Circle K 08/05/2026: no receipt', '2026-05-08'],
  // checked file by file 31/12/2026 (owner: "unless you see it I haven't got it"); 6th item 'acct' = for the accountant, 'rcpt' = card slip only
  [/PARROT/i, 146.37, '1pRG2LfgqX3ESPEdc6d7lIFjOh-zTubo6', 'Parrot Embroidery invoice 241323 shows "Already paid 146.37" (order 03/03/2026)', '2026-03-03'],
  [/PARROT/i, 24.6, '1pRG2LfgqX3ESPEdc6d7lIFjOh-zTubo6', 'Parrot Embroidery invoice 241323: balance €24.60 for the embroidery upgrade', '2026-03-04'],
  [/SCREWFIX/i, 11.95, '1UoIkEwvXqMhs4PTdS3IWUm8efO1A4TgH', 'Screwfix invoice N2739434410, 17/06/2026, €11.95 (same scan as invoice N27394381880 €16.05)', '2026-06-18'],
  [/HOEYS/i, 164.94, '1wHPKCeNHDDceNlfi73P0eahhOI7915Us', 'Hoeys DIY invoice 550803 (10/11/2026) €730.65 = €565.71 paid 30/10 + €164.94 paid 09/11', '2026-11-10'],
  [/M50 TOLL|EFLOW/i, 4.9, '1POW4U5DuI1Cfc7tTQpg7AZENRWkkGPzs', 'eFlow M50 toll payment 1085259704, 18/03/2026, €4.90', '2026-03-19'],
  [/ROAD TOLL/i, 3.5, '1Taaza6eJo1jE4z-FMwtas7hs58GkGFEE', 'Dublin Port Tunnel receipt 21239, 09/03/2026, €3.50 by card', '2026-03-09'],
  [/MALDRON/i, 165, null, 'Maldron Hotel Limerick €165 (14/05/2026): only the booking confirmation is in Drive, no hotel receipt / VAT invoice', '2026-05-14'],
  [/TRUCK STOP/i, 79.19, '1ASVDczzxzKM1pQMev1CV303wMJYO9Ka9', 'Park Rí Kells receipt 2041570020, 13/05/2026, diesel €79.19, Visa Debit', '2026-05-14'],
  [/^DIESEL\b/i, 59.7, '1z89O1b2WvwX8-UKXj97KFW8nJwKyEe6d', 'Park Rí Kells receipt 202001118726, 30/04/2026, diesel €60.01 less €0.31 discount = €59.70 by Visa', '2026-05-01'],
  [/CIRCLE K TRIM/i, 5.65, '1xEovvK_moZek11wk8QjGhHt8-Njh_k9C', 'Circle K Trim receipt, 15/07/2026, €5.65 by Visa Debit (scan with the 17/07 receipt and Daybreak)', '2026-07-16'],
  [/CIRCLE K TRIM/i, 4.75, '1xEovvK_moZek11wk8QjGhHt8-Njh_k9C', 'Circle K Trim receipt, 17/07/2026, €4.75 by Visa Debit (scan with the 15/07 receipt and Daybreak)', '2026-07-20'],
  [/TR CARPENTRY/i, 196.8, '13jKmjU_Cb_mj9tcAI19JvXtvl4M7s1wB', 'TR Carpentry invoice 388 €246 (29/04/2026, Bailieborough Health Centre), paid €196.80 (20% RCT)', '2026-05-11'],
  [/TR CARPENTRY/i, 344, '1JYBzQevm7Xgw2H5pjqkiN66ZH-OszUJ2', 'TR Carpentry invoice 393 €430 (03/06/2026, 15 Abbey Manor), paid €344 (20% RCT)', '2026-06-12'],
  [/TR CARPENTRY/i, 280, '1gGMq9Vof1nPin_9Ott4rkWHtoz-x5mmk', 'TR Carpentry invoice 394 €350 (03/06/2026, Tinakisha house), paid €280 (20% RCT)', '2026-06-12'],
  [/SPAR EAST WALL/i, 6.85, '1-xPcprQ_mklc57agwQENDiIHD3uDcvgw', 'Spar East Wall 19/08/2026: receipt in Drive but its total is cut off on the scan and the items seen do not add up to €6.85. Retake the photo if you still have it – for the accountant', '2026-08-20', 'acct'],
  [/KINGSCOURT FIL/i, 15.99, '1mj_7bd0pHTVnr27kmDoKUTk_66CWZP64', 'AdBlue, Daybreak Kingscourt 27/10/2026: receipt in Drive but the amount is cut off in the photo. Retake the photo if you still have it; found after the Sept–Oct return was sent – for the accountant', null, 'acct'],
  [/PHONE CREDIT/i, 20, null, 'Phone credit €20.00 (14/06/2026), paid from your own money: no receipt (owner, 30/12/2026)', '2026-06-14'],
  [/BRIDGE HOTEL/i, 90, '1UWZVaxHJglvZO-Qu6x4SC4ra84TpECzk', 'Bridge Hotel Arklow €90 (06/10/2026): card slip only, no hotel bill / VAT invoice found', '2026-10-08', 'rcpt'],
  [/ROADSTONE/i, 20, '11xO_hg74zJlgBEVtxuT7f-DynELk3lPn', 'Roadstone Barley Hill van weigh €20 (16/03/2026): card slip in Drive (no VAT shown on it)', '2026-03-16'],
  [/KFC/i, 10.6, '1NkPxwWucasWI99bsZ9vJdNW2nJpNVEd0', 'KFC Cavan order 6004, 02/04/2026, €10.60 (bank 07/04)', '2026-04-07'],
  [/HOEYS/i, 565.71, '1wHPKCeNHDDceNlfi73P0eahhOI7915Us', 'Hoeys DIY invoice 550803 (10/11/2026) €730.65 = €565.71 paid 30/10 + €164.94 paid 09/11 (the other Hoeys file is only a payment email)', '2026-11-02'],
  [/WESCO/i, 324.61, '1wnvmFd6ebv93L8SOj70oSZ8cVhi3DPkp', 'Wesco invoice WNV-SI00053152 €445.15: about €120.54 of items were left back and credited (owner, 31/12/2026), €324.61 paid by card on 22/10', '2026-10-23'],
  [/KCC/i, 270.6, '1DIufN6z0cAUFKKWylatajcH9i1tBpmyE', 'KCC €270.60 (17/08/2026): pro forma EST-DU-0019699 only, not a VAT invoice; no KCC invoice for it found. Ask KCC for the VAT invoice – for the accountant', '2026-08-17', 'acct'],
  [/KCC/i, 84.87, '1ALCKwknJNsfkBySLazM1e_l5bPoNMtzU', 'KCC VAT invoice INV-DU-0043169, 28/09/2026, €84.87 (pro forma EST-DU-0020302 paid 25/09)', '2026-09-25'],
  [/MAI INV|MOONEY/i, 1829.11, '1OTtTlbn-x9HFylJxStf93lsxOVP0cT7E', 'Mooney Architectural Ironmongery €1,829.11 (11/11/2026): quotation 23049 only, not a VAT invoice. Ask MAI for the VAT invoice – for the accountant', '2026-11-11', 'acct'],
  [/ARIEL/i, 582.92, '1daL91CcKV9rq3921m7Tl9UcyqlCQ6MUr', 'Ariel Door Gears invoice 78194 as emailed, with prices (the photo filed before shows no prices)', '2026-09-01'],

  [/FUEL CARD/i, 58.81, '1PhSeQVeJtV0uKNev1Jhvc3g24ngYC3ed', 'Circle K fuel card invoice 10773451 (11/05/2026) €58.81', '2026-05-18'],
  [/TR CARPENTRY/i, 360, '1XC8OtXbUUhTmjeAWiIe6hUeqLxbiY4rz', 'TR Carpentry invoice 389 €450, paid €360 (20% RCT)', '2026-05-11'],
  [/TR CARPENTRY/i, 298.4, '1lxLDRJo2rduYd3O0LOZ1585WrL7OTdw0', 'TR Carpentry invoice 387 €373, paid €298.40 (20% RCT)', '2026-05-11'],
  [/TR CARPENTRY/i, 108, '1sWY392wEHcoAz40Ycvmw2r2NNdJxdeiJ', 'TR Carpentry invoice 395 €135, paid €108 (20% RCT)', '2026-06-12'],
  [/FIRE GLASS/i, 880, '185kKlYDbs5PmNPgVg8MVZ11rfaP4eB97', 'Fire Glass Direct €880 (21/05/2026): pro forma S101118 only (NI company, 0% VAT), not a VAT invoice. Ask them for the invoice – for the accountant', '2026-05-21', 'acct'],
  [/VODAFONE/i, 9.99, '1XogAojUpYBiUOC7Q43veRar1RsnLhORJ', 'King Communications Carrickmacross, SIM pack inv 2962383, 16/03/2026, €9.99 cash (the FSCF tab dates this line 16/06: looks like a typo for 16/03)', '2026-06-16'],
  [/SCREWFIX/i, 16.05, '1UoIkEwvXqMhs4PTdS3IWUm8efO1A4TgH', 'Screwfix invoice N27394381880, 17/06/2026, €16.05 (on the same scan as invoice N2739434410 €11.95)', '2026-06-18'],
  [/HOPKINS/i, 26.99, '1btIa7xlbv5QLhbf__KDg-YR5t0tb0wOo', 'Hopkins Homevalue receipt €26.99', '2026-07-06'],
  [/HOPKINS/i, 44.99, '1SiGRxw71Yw_O5VjYn03QPnxRHL6knH_c', 'Hopkins Homevalue receipt €44.99', '2026-07-06'],
  [/WOODIES/i, 35.98, '1ea8xSBTEy8qm6ODQCkh-ooaE6sJmBWXx', 'Woodies Navan 16/07/2026 €35.98 (brushes)', '2026-07-17'],
  [/FRAZER/i, 151.05, '1LsIlLKcvrZJO_4XTnbqUQKFJwykUljez', 'Frazers July 2026: invoices I01569414 105.26 + I01574070 45.79 = 151.05', '2026-08-04'],
  [/EXITEX/i, 95.92, '1bVsXNl_eyspIQ4uimJFCoMuxr7ld__mX', 'Exitex invoice SI-587723, 24/06/2026, €95.92', '2026-08-10'],
  [/PROLINE/i, 1015.41, '1cgWINpD0unA9JKJQLEjEc2UiXp0pQHyi', 'Proline card payment €1,015.41 on 20/08/2026 (collection note PL75704; shown on the 31/08 statement)', '2026-08-21'],
  [/KCM20/i, 260.9, null, 'Frazers account KCM20 is Mark\'s personal account, not FSCF: no FSCF invoice for €260.90', '2026-08-27'],
  [/WOODIES/i, 52.02, '1oR4e44TPFbK5ouq1b3l0AD7yM2hOJ257', 'Woodies Dundalk 28/08/2026 €52.02', '2026-08-31'],
  [/LIDL/i, 21.96, '1oR4e44TPFbK5ouq1b3l0AD7yM2hOJ257', 'Lidl Castleblayney 28/08/2026 €21.96 (same scan as Woodies Dundalk)', '2026-08-31'],
  [/KSA/i, 153.75, '110n0wF7WzhXIolbA75aaeNsUBFncsxGm', 'KSA Shiels invoice 5683, 24/02/2026, €153.75 (registration with Revenue for income tax, VAT and RCT)', '2026-02-24'],
  [/ALDI/i, 9.98, '16yGr43Qz90tIgVFJIJk2qRSnvgPcZCZP', 'Aldi 10/08/2026 €9.98 (slip on the scan in Drive)', '2026-08-11'],
  [/CERTAS/i, 2, null, 'Certas €2 02/10/2026: no receipt', '2026-10-02'],
  [/OLH/i, 4, null, 'Parking, Our Lady\'s Hospital Navan 11/11/2026: no receipt (the ticket in Drive is from 24/11)', '2026-11-11'],
  [/GOOGLE/i, 10, '18LfcAckSxHzUVplGCVLzp4siVCCNDjRd', 'Google Play invoice 9527670231962129-6, 2 Sept 2026, Microsoft Excel €10', '2026-09-04'],
  [/GOOGLE/i, 10, '1-FyIuoizt4aLDRyWqlcIb7EKQ445s4lU', 'Google Play invoice 9527670231962129-7, 2 Oct 2026, Microsoft Excel €10', '2026-10-05'],
  [/GOOGLE/i, 10, '1oLEb-RSNJCwjLbqLHrtMq6Uq-KM8zHYf', 'Google Play invoice 9527670231962129-8, 2 Nov 2026, Microsoft Excel €10', '2026-11-03'],
  [/GOOGLE/i, 10, '1fZQscm2t6nEMw2eG4lGFCagWtN7F-qHJ', 'Google Play invoice 9527670231962129-9, 2 Dec 2026, Microsoft Excel €10', '2026-12-03'],
];
export function matchLines(lines, rcpts, driveFiles = [], own = []) {
  driveFiles = driveFiles.filter((f) => !SPLIT_FILES.has(f.id));
  // a file checked by hand (PAY_FILES) wins over another copy with the same name
  const pfIds = new Set(PAY_FILES.map((r) => r[2]).filter(Boolean));
  driveFiles = [...driveFiles.filter((f) => pfIds.has(f.id)), ...driveFiles.filter((f) => !pfIds.has(f.id))];
  // the same receipt filed twice (a copy, or "(COPY)") counts once, so a second copy can't cover another payment
  const seenT = new Set(); const normT = (t) => String(t || '').toUpperCase().replace(/\s*\(COPY\)/g, '').replace(/\s+/g, ' ').trim();
  driveFiles = driveFiles.filter((f) => { const k = normT(f.title); if (seenT.has(k)) return false; seenT.add(k); return true; });
  lines = lines.map((l) => (storedOk(l) ? l : { ...l, driveFile: null, byFolder: '', byCount: '', wasFile: l.driveFile?.title || '' }));
  const usedR = new Set(); const usedF = new Set(); const doneL = new Set();
  const byLine = {};
  for (const r of rcpts) if (r.lineId && !r.deleted) { (byLine[r.lineId] ||= []).push(r); usedR.add(r.id); }
  // a saved match uses up the whole file, unless the file names several amounts (one order paid in parts):
  // then it uses up only the amount it was matched on, so the other part payments can still match it
  const seenK = {};
  for (const l of lines) if (l.driveFile?.id) {
    const n = nameFacts(l.driveFile.title || '').amts || [];
    if (n.length < 2) { usedF.add(l.driveFile.id); continue; }
    const base = `${l.driveFile.id}:${Number(l.out || 0).toFixed(2)}`; const i = seenK[base] = (seenK[base] ?? -1) + 1;
    usedF.add(i ? `${base}#${i}` : base);
  }
  const pools = {};
  const out = lines.map((l) => {
    const al = aliasOf(l.desc, own);
    const x = { ...l, alias: al, payee: l.payee || al?.name || '', rcpts: byLine[l.id] || [] };
    if (l.in && !l.out) { x.st = 'in'; return x; }
    if (l.hand && l.status) { x.st = l.status; return x; }
    if (!x.rcpts.length) {
      const r = rcpts.find((r) => !r.deleted && !usedR.has(r.id) && !r.lineId && Math.abs((Number(r.total) || 0) - l.out) < 0.005 && (!r.date || days(r.date, l.date) <= 10));
      if (r) { usedR.add(r.id); x.rcpts = [r]; x.auto = true; }
    }
    if (x.rcpts.length) { x.st = x.rcpts.some((r) => r.rtype === 'payment') && !x.rcpts.some((r) => r.rtype !== 'payment') ? 'rcpt' : 'have'; return x; }
    const pf = PAY_FILES.find(([re, v, , , d]) => re.test(`${l.desc} ${l.tab || ''}`) && Math.abs(v - l.out) < 0.005 && (!d || String(l.date || '').startsWith(d)));
    // a saved match stands unless the payment was checked by hand (that keeps its own file and its accountant / card-slip flag)
    if (l.driveFile && !pf) { x.st = 'have'; return x; }
    // a payment checked by hand (PAY_FILES) shows only its own file: the older automatic match is not worth mentioning
    if (pf) { x.wasFile = ''; if (l.driveFile) x.driveFile = null; }
    if (pf && pf[5] === 'acct') { x.pfMode = 'acct'; x.fixed = true; x.st = 'acct'; x.acctNote = pf[3]; const ff = pf[2] && driveFiles.find((f) => f.id === pf[2]); if (ff) x.driveFile = { id: ff.id, title: ff.title, url: ff.url }; return x; }
    if (pf && !pf[2]) { x.st = 'missing'; x.fixed = true; x.note = [x.note, pf[3]].filter(Boolean).join(' · '); return x; }
    const pff = pf && (driveFiles.find((f) => f.id === pf[2]) || (l.driveFile?.id === pf[2] ? l.driveFile : null));
    if (pff) { usedF.add(pff.id); x.driveFile = { id: pff.id, title: pff.title, url: pff.url }; x.driveNew = true; x.byFolder = pf[3]; x.st = 'have'; if (pf[5] === 'rcpt') { x.st = 'rcpt'; x.pfMode = 'rcpt'; x.note = [x.note, pf[3]].filter(Boolean).join(' · '); } return x; }
    // a file naming several amounts (one order paid in parts, e.g. "168.45 PAID 83.45 AND 85.00") covers one payment per amount
    // the same amount named twice (deposit and balance of one invoice, e.g. "PAID 1000.00 ON 24-11 + BALANCE 1000.00 ON 16-12") covers two payments
    const amtKey = (f) => { if (f.amts.length < 2) return f.id; const n = f.amts.filter((a) => Math.abs(a - l.out) < 0.005).length; for (let i = 0; i < n; i++) { const k = `${f.id}:${l.out.toFixed(2)}${i ? '#' + i : ''}`; if (!usedF.has(k)) return k; } return `${f.id}:${l.out.toFixed(2)}`; };
    // the file dated nearest the payment; one that another payment of the same amount is clearly nearer to is left for it
    // a file naming the shop on the bank line comes first
    const w1 = cleanDesc(l.desc).toUpperCase().split(/[^A-Z]+/).filter((w) => w.length >= 4);
    const wm = (d, f) => cleanDesc(d).toUpperCase().split(/[^A-Z]+/).filter((w) => w.length >= 4).some((w) => String(f.title).toUpperCase().includes(w));
    const fd = (f) => f.paid || f.date;
    const named = (f) => w1.some((w) => String(f.title).toUpperCase().includes(w));
    const near = (f) => (named(f) ? 0 : 1000) + (fd(f) ? days(fd(f), l.date) : 99);
    // (31/12/2026: a €20 van weigh receipt had covered a phone top-up 19 days earlier) a file that doesn't name the shop on the
    // bank line must be dated within 10 days; one that says when it was paid must be within 5 days of that
    const inWin = (f) => (f.paid ? days(f.paid, l.date) <= 5 : !f.date || days(f.date, l.date) <= (named(f) || new RegExp(`PAID ${l.out.toFixed(2)}`).test(f.title) ? 45 : 10));
    // a payment with its own folder rule (Payzone, Circle K…) only takes a file of that rule by amount
    const fr = FOLDER_RULES.find((r) => r[0].test(l.desc));
    const f = driveFiles.filter((f) => (!fr || fr[1].test(f.title) || wm(l.desc, f)) && !usedF.has(f.id) && !usedF.has(amtKey(f)) && f.amts.some((a) => Math.abs(a - l.out) < 0.005) && inWin(f))
      .sort((a, b) => near(a) - near(b))
      .find((f) => !lines.some((o) => o !== l && !o.driveFile && !doneL.has(o) && Math.abs((o.out || 0) - l.out) < 0.005 && ((fd(f) && days(o.date, fd(f)) + 1 < days(l.date, fd(f)))
        // or one whose bank line names the shop in the file name when this one does not (a €10 phone top-up never takes the €10 Microsoft invoice)
        || (!wm(l.desc, f) && wm(o.desc, f) && (!f.date || days(o.date, f.date) <= 45)))));
    if (f) { doneL.add(l); usedF.add(amtKey(f)); x.driveFile = { id: f.id, title: f.title, url: f.url }; x.driveNew = true; x.st = 'have'; return x; }
    const words = `${l.desc} ${l.tab || ''}`;
    // a receipt / order number on the FSCF tab line that is in a file name (e.g. #1027-TF205640, 794050)
    const refs = [...new Set((String(l.tab || '').match(/\d{5,}/g) || []).filter((r) => r.length <= 12))];
    const flat = (f) => String(f.title).toUpperCase().replace(/[\s_-]+/g, '');
    // or every word of the bank line is in a file name ("AMAZON HEAD TORCH" → INVOICE AMAZON HEAD TORCH.PDF)
    const ws = cleanDesc(l.desc).toUpperCase().split(/[^A-Z]+/).filter((w) => w.length >= 4);
    // never a file already used, or one whose name gives a different amount
    const fits = (f) => !usedF.has(f.id) && !commaAmt(f) && (!f.date || days(f.date, l.date) <= (f.away ? 10 : 45)) && (!f.amts.length || f.amts.some((a) => Math.abs(a - l.out) < 0.005));
    const byRef = (refs.length && driveFiles.find((f) => fits(f) && refs.some((r) => flat(f).includes(r)))) || (ws.length >= 2 && driveFiles.find((f) => fits(f) && ws.every((w) => String(f.title).toUpperCase().includes(w))));
    if (byRef) { usedF.add(byRef.id); x.driveFile = { id: byRef.id, title: byRef.title, url: byRef.url }; x.driveNew = true; x.byFolder = 'same number'; x.st = 'have'; return x; }
    const rule = al?.status ? null : FOLDER_RULES.find(([re]) => re.test(words));
    if (rule) {
      const cand = driveFiles.filter((f) => (!f.away || rule[3]) && !(/PAYZONE/i.test(f.title) && String(l.date || '') < '2026-03-18') && rule[1].test(fileText(f)) && !commaAmt(f));
      const fkey = (f) => (f.amts.length >= 2 ? amtKey(f) : f.id);
      const g = cand.filter((f) => fileFitsLine(l, f.title, 'folder') && (BUNDLE.test(f.title) || (!usedF.has(f.id) && !usedF.has(fkey(f)))) && (!f.date || days(f.date, l.date) <= 45))
        .sort((a, b) => (a.date ? days(a.date, l.date) : 99) - (b.date ? days(b.date, l.date) : 99))[0];
      if (g) { if (!BUNDLE.test(g.title)) usedF.add(fkey(g)); x.driveFile = { id: g.id, title: g.title, url: g.url }; x.driveNew = true; x.byFolder = rule[2]; x.st = 'have'; return x; }
      if (cand.length) x.checkFile = `${rule[2]} in Drive, but none for this amount / date`;
    }
    x.st = al?.status || 'missing';
    return x;
  });
  // receipts filed by type (FUEL, PARKING…): one unused file with no amount in its name per payment
  for (const [re, fre, k] of COUNT_RULES) {
    const pool = pools[k] ||= driveFiles.filter((f) => !f.away && !usedF.has(f.id) && !f.amts.length && !commaAmt(f) && fre.test(fileText(f)));
    for (const x of out) {
      if (x.st !== 'missing' || x.fixed || !re.test(`${x.desc} ${x.tab || ''}`)) continue;
      const i = pool.findIndex((f) => fileFitsLine(x, f.title, 'count')); if (i < 0) continue;
      const g = pool.splice(i, 1)[0];
      usedF.add(g.id); x.driveFile = { id: g.id, title: g.title, url: g.url }; x.driveNew = true; x.byCount = k; x.st = 'have';
    }
  }
  // food / subsistence with no receipt file: the owner has the receipts (paper); the accountant decides whether VAT can be claimed
  for (const x of out) if (x.st === 'missing' && NOCLAIM.test(`${x.desc} ${x.tab || ''}`)) x.food = true;
  // flagged for the accountant: highlighted whatever its receipt state; a missing one is not counted as missing
  for (const x of out) { if (!x.out) continue; if (x.pfMode) continue; x.acctNote = acctNote(x) || (x.food ? FOOD_NOTE : ''); if (x.acctNote && x.st === 'have' && keepMissing(x)) { x.acctNote = ''; continue; } if (x.acctNote && (keepMissing(x) || (x.food && !acctNote(x))) && !['have', 'novat', 'in'].includes(x.st)) { x.note = [x.note, x.acctNote].filter(Boolean).join(' · '); x.acctNote = ''; } else if (x.acctNote && (x.st === 'missing' || x.st === 'rcpt' || (x.st === 'have' && acctForce(x)))) { if (x.st === 'have') x.driveFile = null; x.st = 'acct'; } }
  return out;
}

// sales invoices in the period, from the Business ledger (workbook + app invoices); WIP / PROC are not sent yet
export function salesIn(ledger, key) {
  const [a, b] = periodRange(key);
  return (ledger || []).filter((e) => e.kind === 'INV' && e.date >= a && e.date <= b && !['WIP', 'PROC'].includes(e.status))
    .map((e) => ({ src: e.src, id: e.id, ref: e.ref, date: e.date, cust: e.cust, site: e.site, net: r2(e.subtotal), vat: e.rc ? 0 : r2((e.total || 0) - (e.subtotal || 0)), total: r2(e.total), rc: !!e.rc, rcRate: e.rcRate || 0.135, pcVat: e.rc ? r2((e.subtotal || 0) * (e.rcRate || 0.135)) : 0 }))
    .sort((x, y) => x.date.localeCompare(y.date));
}

export function periodSums(ms, sales, subs = []) {
  const out = ms.filter((x) => x.out);
  const c = (s) => out.filter((x) => x.st === s);
  const sum = (xs, f) => r2(xs.reduce((t, x) => t + (f(x) || 0), 0));
  const vatKnown = sum(out, (x) => x.rcpts.reduce((t, r) => t + (Number(r.vat) || 0), 0));
  const noVatRead = out.filter((x) => x.st === 'have' && !x.rcpts.some((r) => Number(r.vat) > 0)).length;
  return {
    lines: out.length, paidOut: sum(out, (x) => x.out), moneyIn: sum(ms.filter((x) => x.in), (x) => x.in),
    have: c('have').length, rcpt: c('rcpt').length, missing: c('missing').length, novat: c('novat').length + c('noclaim').length, personal: c('personal').length,
    acct: out.filter((x) => x.acctNote).length, acctEur: sum(out.filter((x) => x.acctNote), (x) => x.out),
    missingEur: sum(c('missing'), (x) => x.out), rcptEur: sum(c('rcpt'), (x) => x.out),
    salesNet: sum(sales, (s) => s.net), salesVat: sum(sales, (s) => s.vat), purchVat: vatKnown, noVatRead,
    rcNet: sum(sales.filter((x) => x.rc), (x) => x.net), pcVat: sum(sales, (x) => x.pcVat), rcCount: sales.filter((x) => x.rc).length,
    owe: r2(sum(sales, (x) => x.vat) - vatKnown),
    subCount: subs.length, subNet: sum(subs, (x) => x.net), subVat: sum(subs, (x) => x.vat),
  };
}

// Several PDFs and photos joined into one PDF (photos placed on A4 pages)
const PDFLIB = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
export async function mergePdfs(blobs) {
  if (!window.PDFLib) { const { loadScript } = await import('./files.js'); await loadScript(PDFLIB); }
  const { PDFDocument } = window.PDFLib;
  const out = await PDFDocument.create();
  for (const b of blobs) {
    if (!b) continue;
    const bytes = new Uint8Array(await b.arrayBuffer());
    try {
      if (/pdf/.test(b.type) || (bytes[0] === 0x25 && bytes[1] === 0x50)) {
        const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
        for (const pg of await out.copyPages(src, src.getPageIndices())) out.addPage(pg);
      } else {
        const img = /png/.test(b.type) ? await out.embedPng(bytes) : await out.embedJpg(bytes);
        const W = 595.28, H = 841.89, m = 28;
        const k = Math.min((W - 2 * m) / img.width, (H - 2 * m) / img.height);
        const pg = out.addPage([W, H]);
        pg.drawImage(img, { x: (W - img.width * k) / 2, y: (H - img.height * k) / 2, width: img.width * k, height: img.height * k });
      }
    } catch { /* unreadable file: left out */ }
  }
  return new Blob([await out.save()], { type: 'application/pdf' });
}

// ---- PDFs ----
const CHAR = [35, 40, 45]; const COPPER = [194, 103, 44]; const INK = [30, 30, 30]; const GREY = [90, 90, 90];
const euro = (n) => ((Number(n) || 0) < 0 ? '-€' : '€') + Math.abs(Number(n) || 0).toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt = (d) => (d ? new Date(d.length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('en-IE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '');
function head(doc, title, sub, W) {
  doc.setFillColor(...CHAR); doc.rect(0, 0, W, 20, 'F');
  doc.setFillColor(...COPPER); doc.rect(0, 20, W, 1.2, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text(COMPANY.name, 12, 13);
  doc.setFontSize(12); doc.text(title, W - 12, 13, { align: 'right' });
  doc.setTextColor(...GREY); doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text(sub, 12, 28);
}
function foot(doc, W, H, note) {
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i); doc.setFontSize(7.2); doc.setTextColor(...GREY);
    doc.text(doc.splitTextToSize(note, W - 60), 12, H - 9);
    doc.text(`Page ${i} of ${n}`, W - 12, H - 9, { align: 'right' });
  }
}
const tbl = (doc, y, headRow, body, cols = {}) => doc.autoTable({ head: [headRow], body, startY: y, margin: { left: 12, right: 12, bottom: 18 }, theme: 'grid',
  styles: { fontSize: 8, cellPadding: 1.4, textColor: INK, lineColor: [170, 170, 170], lineWidth: 0.15, valign: 'top', overflow: 'linebreak' },
  headStyles: { fillColor: CHAR, textColor: 255 }, columnStyles: cols });

// the period pack for the accountant: summary, sales, every payment with its status, the short missing list
export async function vatPackPdf({ key, ms, sales, sums, notes = '' }) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const H = 297;
  head(doc, `VAT ${periodShort(key)}`, `Made ${fmt(new Date().toISOString())} · for checking by the accountant, who prepares and files the return`, W);
  let y = 34;
  tbl(doc, y, ['Summary', ''], [
    ['Sales invoices (ex VAT)', euro(sums.salesNet)], ['VAT charged on sales invoices', euro(sums.salesVat)],
    ['Invoices to principal contractors (reverse charge)', `${sums.rcCount} · net ${euro(sums.rcNet)} · VAT the principal contractors account for ${euro(sums.pcVat)} (not owed by FSCF)`],
    ...(sums.subCount ? [['Subcontractor invoices to you (reverse charge, RCT)', `${sums.subCount} · invoice value ${euro(sums.subNet)} · VAT you account for ${euro(sums.subVat)} and claim back ${euro(sums.subVat)} (net nil, to check)`]] : []),
    ['VAT on purchase receipts read so far', euro(sums.purchVat) + (sums.noVatRead ? ` (${sums.noVatRead} receipt${sums.noVatRead === 1 ? '' : 's'} with the VAT not typed in)` : '')],
    ['Estimate only: what you owe (VAT charged less purchase VAT read)', euro(sums.owe)],
    ['Payments out', `${sums.lines} · ${euro(sums.paidOut)}`], ['With invoice / receipt', String(sums.have)], ['Payment receipt only', `${sums.rcpt} · ${euro(sums.rcptEur)}`],
    ['Missing', `${sums.missing} · ${euro(sums.missingEur)}`], ['No VAT charged (insurance, motor tax, Revenue, loans, bank charges: keep the policy or statement as proof)', String(sums.novat)], ['Personal', String(sums.personal)],
  ], { 1: { halign: 'right', cellWidth: 70 } });
  y = doc.lastAutoTable.finalY + 6;
  if (notes) { doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...INK); doc.text('Notes for the accountant', 12, y); y += 5; doc.setFont('helvetica', 'normal'); doc.setFontSize(9); const t = doc.splitTextToSize(notes, W - 24); doc.text(t, 12, y); y += t.length * 4.2 + 4; }
  const acc = ms.filter((x) => x.acctNote);
  if (acc.length) { tbl(doc, y, ['For the accountant', 'Date', '€ paid'], acc.map((x) => [`${x.payee || cleanDesc(x.desc)} – ${x.acctNote}`, fmt(x.date), euro(x.out)]), { 1: { cellWidth: 24 }, 2: { halign: 'right', cellWidth: 26 } }); y = doc.lastAutoTable.finalY + 6; }
  const miss = ms.filter((x) => x.st === 'missing');
  if (miss.length) { tbl(doc, y, ['Still missing', 'Date', '€ paid'], miss.map((x) => [`${x.payee || cleanDesc(x.desc)}${x.note ? ' – ' + x.note : ''}`, fmt(x.date), euro(x.out)]), { 1: { cellWidth: 24 }, 2: { halign: 'right', cellWidth: 26 } }); y = doc.lastAutoTable.finalY + 6; }
  if (sales.length) { tbl(doc, y, ['Sales invoice', 'Date', 'Customer / site', 'Net', 'VAT', 'Total'], sales.map((s) => [s.ref + (s.rc ? ' (RC)' : ''), fmt(s.date), [s.cust, s.site].filter(Boolean).join(' · '), euro(s.net), s.rc ? `PC pays ${euro(s.pcVat)}` : euro(s.vat), euro(s.total)]), { 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' } }); y = doc.lastAutoTable.finalY + 6; }
  const st = (x) => (VAT_STATUS[x.st] || [x.st])[0];
  tbl(doc, y, ['Date', 'Bank description', 'Paid to', '€ out', '€ in', 'Status', 'Receipt / file'], ms.map((x) => [fmt(x.date), x.desc, x.payee || '', x.out ? euro(x.out) : '', x.in ? euro(x.in) : '', st(x),
    [...x.rcpts.map((r) => [r.supplier, r.invNo, r.vat ? 'VAT ' + euro(r.vat) : ''].filter(Boolean).join(' ')), x.driveFile?.title, x.note].filter(Boolean).join(' · ')]),
  { 0: { cellWidth: 18 }, 1: { cellWidth: 44 }, 3: { halign: 'right', cellWidth: 18 }, 4: { halign: 'right', cellWidth: 18 }, 5: { cellWidth: 22 } });
  foot(doc, W, H, `Figures from the bank lines, receipts and invoices recorded in the FSCF app. An estimate for checking, not a VAT return. RC = principal contractor accounts for the VAT. ${VAT_REF}`);
  stampDoc(doc, 'oth-vat');
  return doc.output('blob');
}
// the whole year in one report: every period's figures side by side, totals, what is still missing, for the accountant
// (owner, 24 Dec 2026: "can a report be generated from that VAT returns page")
export async function vatYearPdf({ year, periods, links = {}, contents = [], yearFolder = '', drawsBy = {}, draws = 0, drawN = 0, own = 0, ownN = 0, bank = null, notes = '', money = null, ros = null }) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  capsPdf(doc);
  const W = 297; const H = 210;
  const T = (f) => r2(periods.reduce((t, p) => t + (Number(f(p.sums)) || 0), 0));
  head(doc, `END OF YEAR VAT REPORT ${year}`, `Made ${fmt(new Date().toISOString())} · six two-month periods · audit file: every figure traces to a numbered bank line and a receipt`, W);
  const linkCell = (text, url) => (url ? { content: text, url, styles: { textColor: [20, 80, 170], fontStyle: 'bold' } } : { content: '–', styles: { textColor: GREY } });
  const linkTbl = (y0, headRow, body, cols) => doc.autoTable({ head: [headRow], body, startY: y0, margin: { left: 12, right: 12, bottom: 18 }, theme: 'grid',
    styles: { fontSize: 8, cellPadding: 1.4, textColor: INK, lineColor: [170, 170, 170], lineWidth: 0.15, valign: 'top', overflow: 'linebreak' }, headStyles: { fillColor: CHAR, textColor: 255 }, columnStyles: cols,
    didDrawCell: (d) => { if (d.section === 'body' && d.cell.raw?.url) doc.link(d.cell.x, d.cell.y, d.cell.width, d.cell.height, { url: d.cell.raw.url }); } });
  const rows = [
    ['Sales invoices (ex VAT)', (s) => euro(s.salesNet), () => euro(T((s) => s.salesNet))],
    ['VAT charged on sales', (s) => euro(s.salesVat), () => euro(T((s) => s.salesVat))],
    ['Principal contractor accounts for (RC)', (s) => euro(s.pcVat), () => euro(T((s) => s.pcVat))],
    ['Subcontractor RC VAT (due and claimed back)', (s) => euro(s.subVat), () => euro(T((s) => s.subVat))],
    ['VAT on purchase receipts read', (s) => euro(s.purchVat), () => euro(T((s) => s.purchVat))],
    ['Estimate: what you owe', (s) => euro(s.owe), () => euro(T((s) => s.owe))],
    ['Payments out (number)', (s) => String(s.lines), () => String(T((s) => s.lines))],
    ['Payments out (€)', (s) => euro(s.paidOut), () => euro(T((s) => s.paidOut))],
    ['Money in (€)', (s) => euro(s.moneyIn), () => euro(T((s) => s.moneyIn))],
    ['With invoice / receipt', (s) => String(s.have), () => String(T((s) => s.have))],
    ['Payment receipt only', (s) => String(s.rcpt), () => String(T((s) => s.rcpt))],
    ['No VAT charged (insurance, tax, loans, bank)', (s) => String(s.novat), () => String(T((s) => s.novat))],
    ['For the accountant (flagged)', (s) => String(s.acct), () => String(T((s) => s.acct))],
    ['Still missing', (s) => `${s.missing} · ${euro(s.missingEur)}`, () => `${T((s) => s.missing)} · ${euro(T((s) => s.missingEur))}`],
  ];
  const dRow = ['Wages & drawings (not VAT)', ...periods.map((p) => { const d = drawsBy[p.key]; return d && (d.out || d.in) ? `${euro(d.out)}${d.in ? ` · in ${euro(d.in)}` : ''}` : '–'; }),
    (() => { const o = Object.values(drawsBy).reduce((t, d) => t + d.out, 0); const i = Object.values(drawsBy).reduce((t, d) => t + d.in, 0); return `${euro(o)}${i ? ` · in ${euro(i)}` : ''}`; })()];
  const num = { halign: 'right' };
  let y0 = 34;
  if (contents.length) {
    linkTbl(y0, ['No.', 'In this audit file', 'What it is', 'Open'], contents.map((c, i) => [String(i + 1), c.name, c.what, linkCell('Open in Drive', c.url)]),
      { 0: { cellWidth: 12, halign: 'right' }, 1: { cellWidth: 92, fontStyle: 'bold' }, 3: { cellWidth: 34 } });
    y0 = doc.lastAutoTable.finalY + 5;
  }
  const lk = periods.map((p) => [periodShort(p.key), linkCell('Drive folder (all receipts)', links[p.key]?.folder), linkCell('Receipts in one PDF', links[p.key]?.pack), `${p.sums.have} matched · ${p.sums.missing} missing · ${p.sums.acct} flagged`]);
  if (yearFolder) lk.push(['Whole year', linkCell('Year folder in Drive', yearFolder), '', 'every period folder is inside it']);
  linkTbl(y0, ['VAT period', 'Download the receipts (tap)', '', 'Receipts'], lk, { 0: { cellWidth: 32, fontStyle: 'bold' }, 1: { cellWidth: 60 }, 2: { cellWidth: 50 } });
  y0 = doc.lastAutoTable.finalY + 3;
  doc.setFontSize(7.5); doc.setTextColor(...GREY); doc.text('The links open in Google Drive. The accountant needs access to the folders: share the year folder with them in Drive (the app does not share files).', 12, y0 + 2);
  doc.addPage(); head(doc, `END OF YEAR VAT REPORT ${year}`, 'Figures by VAT period', W);
  tbl(doc, 34, ['', ...periods.map((p) => periodShort(p.key)), 'Year'], [...rows.map(([l, f, t]) => [l, ...periods.map((p) => (p.sums.lines || p.sums.salesNet ? f(p.sums) : '–')), t()]), dRow],
    Object.fromEntries([[0, { cellWidth: 62, fontStyle: 'bold' }], ...periods.map((_, i) => [i + 1, num]), [periods.length + 1, { ...num, fontStyle: 'bold' }]]));
  let y = doc.lastAutoTable.finalY + 6;
  if (notes) { tbl(doc, y, ['Notes for the accountant'], [[notes]], {}); y = doc.lastAutoTable.finalY + 6; }
  const kept = [['Wages & drawings (kept out of the VAT returns; listed in the bank lines report)', `${drawN} · ${euro(draws)}`], ['Paid from your own money (kept to one side)', `${ownN} · ${euro(own)}`]];
  if (bank) kept.push(['Bank statement check', bank]);
  tbl(doc, y, ['Not in the VAT figures', ''], kept, { 1: { halign: 'right', cellWidth: 110 } });
  y = doc.lastAutoTable.finalY + 6;
  if (money && (money.capital.length || money.back.length || money.own)) {
    const cin = money.capital.reduce((t, c) => t + c.amount, 0); const out = money.back.reduce((t, c) => t + c.amount, 0);
    const rowsM = [
      ['Business costs you paid from your own money (personal card / account, cash)', '', `${money.ownN} payments`, euro(money.own)],
      ...money.capital.map((c) => ['Money you put in', fmt(c.date), [c.desc, c.source].filter(Boolean).join(' · ').replace(/\s+/g, ' '), euro(c.amount)]),
      ['Total you put in', '', '', euro(money.own + cin)],
      ...money.back.map((c) => ['Paid back to you', fmt(c.date), c.desc, `- ${euro(c.amount)}`]),
      ['Still owed to you by the business (estimate)', '', '', euro(money.own + cin - out)],
      ['Wages & drawings (separate, not part of the above)', '', `${drawN} payments`, euro(draws)],
    ];
    tbl(doc, y, ['Your money in and out of the business (FSCF tab)', 'Date', 'Details', '€'], rowsM, { 0: { cellWidth: 90, fontStyle: 'bold' }, 1: { cellWidth: 24 }, 3: { halign: 'right', cellWidth: 30 } });
    y = doc.lastAutoTable.finalY + 2;
    doc.setFontSize(7.5); doc.setTextColor(...GREY); doc.text('From the owner-funded and capital tables of the FSCF tab; payments that went through the business account are not counted as own money. The accountant decides how the balance is treated.', 12, y + 2);
    y += 8;
  }
  const no = (x) => (x.lineNo ? String(x.lineNo) : '');
  if (ros && (ros.liab.length || ros.pays.length || ros.reps.length)) {
    // Revenue (ROS) record (owner, 29 Dec 2026): returns, payments and refunds as on ROS, each matched to a numbered bank line
    const per = (x) => (x.from && x.to ? `${fmt(x.from)} – ${fmt(x.to)}` : '');
    const bk = (b) => (b ? (b.stmt ? `${b.desc} · ${fmt(b.date)}` : `Bank line ${b.no || ''} · ${fmt(b.date)}`) : 'NOT FOUND ON THE BANK');
    if (y > 150) { doc.addPage(); y = 30; }
    tbl(doc, y, ['Revenue (ROS): return', 'Period', 'Due', 'Liability', 'Paid', 'Balance'], ros.liab.slice().sort((a, b) => (a.to || '').localeCompare(b.to || '')).map((l) => [`${l.tax} · ${l.type}`, per(l), fmt(l.due), euro(l.liab), euro(l.coll), euro(l.bal)]), { 3: num, 4: num, 5: num });
    y = doc.lastAutoTable.finalY + 4;
    tbl(doc, y, ['Payment to Revenue', 'Period', 'Paid on', '€', 'On the bank'], ros.pays.slice().sort((a, b) => (a.date || '').localeCompare(b.date || '')).map((p) => [`${p.tax} · receipt ${p.rcpt || '–'}${ros.late?.(p) ? ` (${ros.late(p)} days after due)` : ''}`, per(p), fmt(p.date), euro(p.amount), bk(p.bank)]), { 3: num });
    y = doc.lastAutoTable.finalY + 4;
    if (ros.reps.length) { tbl(doc, y, ['Refund from Revenue', 'Period', '€', 'On the bank'], ros.reps.map((p) => [`${p.tax} · ${p.type}`, per(p), p.dup ? '(not counted)' : euro(p.amount), p.dup ? 'LISTED TWICE ON ROS, RECEIVED ONCE' : !p.bank && p.got ? 'RECEIVED (OWNER CONFIRMED)' : bk(p.bank)]), { 2: num }); y = doc.lastAutoTable.finalY + 4; }
    if (ros.notes?.length) { tbl(doc, y, ['Revenue: points for the accountant'], ros.notes.map((n) => [n]), {}); y = doc.lastAutoTable.finalY + 2; }
    doc.setFontSize(7.5); doc.setTextColor(...GREY); doc.text(doc.splitTextToSize(`From ROS, Revenue Record${ros.asAt ? ', information correct as at ' + fmt(ros.asAt) : ''}. Bank match: same amount within 7 days of the date paid (refunds: a credit after the period ended); bank line numbers as in the bank lines report. Revenue and the accountant confirm the tax position.`, W - 24), 12, y + 2);
    y += 10;
  }
  const acc = periods.flatMap((p) => p.ms.filter((x) => x.acctNote).map((x) => [no(x), periodShort(p.key), `${x.payee || cleanDesc(x.desc)} – ${x.acctNote}`, fmt(x.date), euro(x.out)]));
  if (acc.length) { tbl(doc, y, ['Bank line', 'Period', 'For the accountant', 'Date', '€ paid'], acc, { 0: { cellWidth: 18, halign: 'right' }, 1: { cellWidth: 26 }, 3: { cellWidth: 24 }, 4: { halign: 'right', cellWidth: 26 } }); y = doc.lastAutoTable.finalY + 6; }
  const miss = periods.flatMap((p) => p.ms.filter((x) => x.st === 'missing').map((x) => [no(x), periodShort(p.key), `${x.payee || cleanDesc(x.desc)}${x.note ? ' – ' + x.note : ''}`, fmt(x.date), euro(x.out)]));
  tbl(doc, y, ['Bank line', 'Period', 'Still missing an invoice or receipt', 'Date', '€ paid'], miss.length ? miss : [['', '', 'Nothing missing', '', '']], { 0: { cellWidth: 18, halign: 'right' }, 1: { cellWidth: 26 }, 3: { cellWidth: 24 }, 4: { halign: 'right', cellWidth: 26 } });
  y = doc.lastAutoTable.finalY + 6;
  const sales = periods.flatMap((p) => p.sales);
  if (sales.length) tbl(doc, y, ['Sales invoice', 'Date', 'Customer / site', 'Net', 'VAT', 'Total'], sales.map((s) => [s.ref + (s.rc ? ' (RC)' : ''), fmt(s.date), [s.cust, s.site].filter(Boolean).join(' · '), euro(s.net), s.rc ? `PC pays ${euro(s.pcVat)}` : euro(s.vat), euro(s.total)]), { 3: num, 4: num, 5: num });
  doc.addPage(); head(doc, `END OF YEAR VAT REPORT ${year}`, 'How this report was made (for an audit)', W);
  tbl(doc, 34, ['Item', 'How it was done'], [
    ['Bank lines', 'Every payment and receipt of the year from the FSCF tab of the owner\'s invoices and quotes workbook (his bank ledger) and any AIB statements loaded as CSV. Each line has a number (No.) in the bank lines report, in date order; the same numbers are used in this report.'],
    ['Bank check', bank || 'Not recorded for this year.'],
    ['Matching a receipt', 'A payment is matched to: a receipt photo saved in the app against it; else a receipt of the same amount (±1c) within 10 days; else a file in that period\'s Google Drive VAT folder whose name carries the amount, the invoice number or the supplier name; else a known supplier folder or count rule (fuel, parking, tolls, food). (FSCF practice)'],
    ['Statuses', 'Invoice / receipt = a copy is held. Payment receipt only = a payment confirmation, not a VAT invoice. No VAT charged = insurance, motor tax, Revenue, loans, bank charges: no VAT is charged on these, so there is no VAT to claim; the policy schedule, tax disc or bank statement is the proof of the cost. No VAT to claim = food / hotel. For the accountant = flagged with a reason. Missing = no copy found yet.'],
    ['Kept out of the VAT figures', 'Wages and drawings (FSCF tab category EQUITY / CAPITAL / DRAWINGS or wages words) and purchases paid from personal money (owner-funded table of the FSCF tab). They are still listed, numbered, in the bank lines report.'],
    ['Sales', 'Sales invoices from the workbook register and invoices made in the app, dated in the period. Work for principal contractors under the reverse charge (RCT) shows no VAT charged: the principal contractor accounts for it.'],
    ['Subcontractors', 'Invoices from subcontractors under RCT: VAT at 13.5 % is due and claimed back in the same return (net nil, to check with the accountant).'],
    ['VAT on receipts', 'Only the VAT typed in or read from receipts in the app is added up, so purchase VAT is usually under-counted: the accountant works it out from the receipts.'],
    ['Copies', 'Receipt PDFs per period are the receipt photos saved in the app plus the matched files downloaded from Drive, merged in date order of the payments. Sales invoice copies are the owner\'s own copy where one was added, else made by the app from the workbook tab or the app invoice.'],
    ['Records', 'Keep this file and the receipts for at least 6 years (Revenue record keeping, to be confirmed with the accountant).'],
    ['References', VAT_REF],
  ], { 0: { cellWidth: 46, fontStyle: 'bold' } });
  foot(doc, W, H, 'From the FSCF tab bank lines and the receipts / invoices in the FSCF app. An estimate for checking, not a VAT return. RC = reverse charge.');
  stampDoc(doc, 'oth-vatyear');
  return doc.output('blob');
}
// every bank line of the year (FSCF tab of the workbook + any statements loaded), month by month with totals
// (owner, 24 Dec 2026: "and a report of my bank statements or FSCF tab")
export async function vatBankPdf({ year, rows, note = '', notes = '' }) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  capsPdf(doc);
  const W = 297; const H = 210;
  const sum = (xs, k) => r2(xs.reduce((t, x) => t + (Number(x[k]) || 0), 0));
  head(doc, `BANK LINES ${year}`, `${rows.length} lines · out ${euro(sum(rows, 'out'))} · in ${euro(sum(rows, 'in'))} · made ${fmt(new Date().toISOString())}`, W);
  const body = []; const months = [...new Set(rows.map((x) => x.date.slice(0, 7)))].sort();
  const bold = { fontStyle: 'bold', fillColor: [240, 232, 225] };
  for (const m of months) {
    const xs = rows.filter((x) => x.date.startsWith(m));
    for (const x of xs) {
      const fill = x.flag === 'missing' ? [255, 214, 214] : x.flag === 'acct' ? [255, 228, 196] : x.flag === 'draw' ? [218, 232, 248] : null;
      const cells = [String(x.no), fmt(x.date), x.desc || '', x.tab || '', x.payee || '', x.out ? euro(x.out) : '', x.in ? euro(x.in) : '', x.status || ''];
      body.push(fill ? cells.map((c, i) => ({ content: c, styles: { fillColor: fill, ...(i === 0 || i === 7 ? { fontStyle: 'bold' } : {}), ...(i === 5 || i === 6 ? { halign: 'right' } : {}) } })) : cells);
    }
    const lbl = new Date(m + '-15T12:00:00').toLocaleDateString('en-IE', { month: 'long', year: 'numeric' });
    body.push([{ content: `${lbl}: ${xs.length} lines`, colSpan: 5, styles: bold }, { content: euro(sum(xs, 'out')), styles: { ...bold, halign: 'right' } }, { content: euro(sum(xs, 'in')), styles: { ...bold, halign: 'right' } }, { content: '', styles: bold }]);
  }
  const by = {}; for (const x of rows) { const k = x.status || 'Other'; by[k] ||= { n: 0, out: 0, in: 0 }; by[k].n++; by[k].out += x.out || 0; by[k].in += x.in || 0; }
  tbl(doc, 34, ['Status', 'Lines', '€ out', '€ in'], [...Object.entries(by).map(([k, v]) => [k, String(v.n), euro(v.out), euro(v.in)]), [{ content: 'Year', styles: { fontStyle: 'bold' } }, String(rows.length), euro(sum(rows, 'out')), euro(sum(rows, 'in'))]],
    { 1: { halign: 'right', cellWidth: 20 }, 2: { halign: 'right', cellWidth: 34 }, 3: { halign: 'right', cellWidth: 34 } });
  let y = doc.lastAutoTable.finalY + 6;
  if (notes) { tbl(doc, y, ['Notes for the accountant'], [[notes]], {}); y = doc.lastAutoTable.finalY + 5; }
  if (note) { doc.setFontSize(8.5); doc.setTextColor(...GREY); const t = doc.splitTextToSize(note, W - 24); doc.text(t, 12, y); y += t.length * 4 + 3; }
  doc.setFontSize(8.5); doc.setTextColor(...INK);
  doc.setFillColor(255, 214, 214); doc.rect(12, y - 3, 6, 4, 'F'); doc.text('Missing an invoice or receipt', 20, y);
  doc.setFillColor(255, 228, 196); doc.rect(82, y - 3, 6, 4, 'F'); doc.text('Flagged for the accountant', 90, y);
  doc.setFillColor(218, 232, 248); doc.rect(140, y - 3, 6, 4, 'F'); doc.text('Wages & drawings (not VAT)', 148, y);
  y += 5; doc.setTextColor(...GREY); doc.text('Each line has a number (No.): the lists at the end (missing, flagged, wages & drawings) give the same numbers.', 12, y); y += 5;
  tbl(doc, y, ['No.', 'Date', 'Bank description', 'FSCF tab (category · ref · note)', 'Paid to', '€ out', '€ in', 'Status'], body,
    { 0: { cellWidth: 12, halign: 'right' }, 1: { cellWidth: 20 }, 2: { cellWidth: 58 }, 3: { cellWidth: 56 }, 5: { halign: 'right', cellWidth: 22 }, 6: { halign: 'right', cellWidth: 22 }, 7: { cellWidth: 32 } });
  const endList = (title, xs, fill) => {
    if (!xs.length) return;
    doc.addPage(); head(doc, `BANK LINES ${year}`, `${title}: ${xs.length} lines · ${euro(sum(xs, 'out'))}`, W);
    tbl(doc, 34, ['No.', 'Date', 'Paid to / bank description', '€ paid', 'Note'], xs.map((x) => [String(x.no), fmt(x.date), [x.payee, x.desc].filter(Boolean).join(' – '), euro(x.out), x.why || '']),
      { 0: { cellWidth: 14, halign: 'right', fontStyle: 'bold', fillColor: fill }, 1: { cellWidth: 22 }, 3: { halign: 'right', cellWidth: 24 }, 4: { cellWidth: 90 } });
  };
  endList('Missing an invoice or receipt', rows.filter((x) => x.flag === 'missing'), [255, 214, 214]);
  endList('Flagged for the accountant', rows.filter((x) => x.flag === 'acct'), [255, 228, 196]);
  const dr = rows.filter((x) => x.flag === 'draw');
  if (dr.length) {
    doc.addPage(); head(doc, `BANK LINES ${year}`, `Wages & drawings: ${dr.length} lines · out ${euro(sum(dr, 'out'))} · in ${euro(sum(dr, 'in'))} (kept out of the VAT returns)`, W);
    const ms = [...new Set(dr.map((x) => x.date.slice(0, 7)))].sort();
    tbl(doc, 34, ['Month', 'Lines', '€ out (wages / drawings)', '€ in (money put in)'], [...ms.map((m) => { const xs = dr.filter((x) => x.date.startsWith(m)); return [new Date(m + '-15T12:00:00').toLocaleDateString('en-IE', { month: 'long', year: 'numeric' }), String(xs.length), euro(sum(xs, 'out')), euro(sum(xs, 'in'))]; }), [{ content: 'Year', styles: { fontStyle: 'bold' } }, String(dr.length), euro(sum(dr, 'out')), euro(sum(dr, 'in'))]],
      { 1: { halign: 'right', cellWidth: 20 }, 2: { halign: 'right', cellWidth: 50 }, 3: { halign: 'right', cellWidth: 50 } });
    tbl(doc, doc.lastAutoTable.finalY + 6, ['No.', 'Date', 'Bank description', 'FSCF tab', '€ out', '€ in'], dr.map((x) => [String(x.no), fmt(x.date), x.desc || '', x.tab || '', x.out ? euro(x.out) : '', x.in ? euro(x.in) : '']),
      { 0: { cellWidth: 14, halign: 'right', fontStyle: 'bold', fillColor: [218, 232, 248] }, 1: { cellWidth: 22 }, 4: { halign: 'right', cellWidth: 24 }, 5: { halign: 'right', cellWidth: 24 } });
  }
  foot(doc, W, H, 'Bank lines from the FSCF tab of your workbook (and any AIB statements loaded as CSV), with the status the app gives each one.');
  stampDoc(doc, 'oth-vatbank');
  return doc.output('blob');
}
// one page: only what is still missing (the owner: "I want the list … to be very small")
export async function vatMissingPdf({ key, ms }) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const H = 297;
  const miss = ms.filter((x) => x.st === 'missing'); const rc = ms.filter((x) => x.st === 'rcpt');
  head(doc, `MISSING ${periodShort(key)}`, `${miss.length} missing · ${euro(miss.reduce((t, x) => t + x.out, 0))} · made ${fmt(new Date().toISOString())}`, W);
  tbl(doc, 34, ['Paid to', 'Date', '€ paid', 'Note'], [...ms.filter((x) => x.acctNote).map((x) => [x.payee || cleanDesc(x.desc), fmt(x.date), euro(x.out), 'FOR THE ACCOUNTANT: ' + x.acctNote]), ...miss.map((x) => [x.payee || cleanDesc(x.desc), fmt(x.date), euro(x.out), x.note || '']), ...rc.map((x) => [x.payee || cleanDesc(x.desc), fmt(x.date), euro(x.out), 'Payment receipt only: ask for the VAT invoice'])],
    { 1: { cellWidth: 24 }, 2: { halign: 'right', cellWidth: 24 } });
  foot(doc, W, H, 'Bank payments with no invoice or receipt found yet. FSCF practice.');
  stampDoc(doc, 'oth-vatmiss');
  return doc.output('blob');
}
