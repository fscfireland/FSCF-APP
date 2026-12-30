// Spend by supplier / subcontractor (owner, 10 Dec 2026): built from the FSCF tab of the owner's invoices & quotes
// workbook (his bank ledger: date, description, account category, debit, credit, reference, notes, expense sub-category).
// Subcontractor payments are often paid LESS RCT, so the bank figure is not what the work cost: each payment can carry the
// invoice number and invoice amount (from the invoice in his Drive), and a payee's RCT rate works out the rest until checked.
// Records: settings rows kind 'payee' (who, words to match, RCT rate) and kind 'spendRow' (per ledger payment: payee picked
// by hand, invoice no., invoice amount, checked) — both merge per record across devices.

// Revenue Relevant Contracts Tax deduction rates (Revenue, Relevant Contracts Tax; Taxes Consolidation Act 1997 Part 18,
// Chapter 2 — section number to be confirmed).
export const RCT_RATES = [0, 20, 35];
export const RCT_REF = 'Revenue, Relevant Contracts Tax: deduction rates 0 %, 20 % and 35 % (Taxes Consolidation Act 1997, Part 18, Chapter 2; section to be confirmed)';

// Payees found in the FSCF tab of INVOICES AND QUOTES REV 46 (10 Dec 2026). Words are matched as whole words in the
// description and the "notes for FSCF Ireland Ltd" column. rct: % the owner deducts ('' = not set).
// TR Carpentry 20 %: invoices 306 (€475) + 307 (€600) = €1,075 were paid €380 + €480 = €860 (80 %), Drive
// "THOMAS REILLY CARPENTRY - INV 301-303-306-307 (SEPT-OCT).pdf".
export const PAYEE_SEED = [
  ['trc', 'TR Carpentry (Thomas Reilly)', 'subcontractor', ['TRC', 'TR CARPENTRY', 'THOMAS REILLY'], 20],
  ['ij', 'Inniskeen Joinery (Anthony Ashfield)', 'supplier', ['IJ', 'INNISKEEN', 'INET INV98', 'PAYMENT IJ'], ''],
  ['mcd', 'MCD Joinery', 'subcontractor', ['MCD'], ''],
  ['proline', 'Proline Hardware', 'supplier', ['PROLINE', 'PRO;INE'], ''],
  ['exitex', 'Exitex', 'supplier', ['EXITEX'], ''],
  ['frazer', 'James R Frazer (Frazers)', 'supplier', ['FRAZER', 'FRAZERS', 'KCM20'], ''],
  ['laydex', 'Laydex', 'supplier', ['LAYDEX'], ''],
  ['glassc', 'Glass Centre', 'supplier', ['GLASS CENTRE', 'GLASSC'], ''],
  ['fgd', 'Fire Glass Direct', 'supplier', ['FIRE GLASS DIRECT', 'FIRST GLASS DIRECT'], ''],
  ['signs', 'Safety Signs (SP)', 'supplier', ['SAFETYSIGNS'], ''],
  ['iis', 'Irish Intumescent Systems', 'supplier', ['IISL', 'IRISH INTUMESCENT'], ''],
  ['kcc', 'KCC Architectural', 'supplier', ['KCC'], ''],
  ['wesco', 'Wesco (Navan)', 'supplier', ['WESCO'], ''],
  ['chadwicks', 'Chadwicks', 'supplier', ['CHADWICKS'], ''],
  ['wurth', 'Würth Ireland', 'supplier', ['WURTH'], ''],
  ['hoeys', 'Hoeys Timber', 'supplier', ['HOEYS'], ''],
  ['woodies', 'Woodies', 'supplier', ['WOODIES'], ''],
  ['hopkins', 'Hopkins Homevalue', 'supplier', ['HOPKINS'], ''],
];

// Payments checked against the invoices in Drive (10 Dec 2026): [date, paid, description start, invoice no., invoice €]
export const ROW_SEED = [
  ['2026-09-10', 300, 'HSEDS-001 A108 TRC', '301', 300, 'Thomas Reilly invoice 301, €300, paid in full. Thomas Reilly was registered at 0 % RCT on ROS for this payment (owner, 30/12/2026); his rate changed to 20 % after it (invoices 306 on).'],
  ['2026-09-29', 345, 'TRC INV 402 A-081', '302', 345, 'Thomas Reilly invoice 302 (Breffni care home, A-081), €345, paid in full (the FSCF tab says INV 402). Thomas Reilly was registered at 0 % RCT on ROS for this payment (owner, 30/12/2026); his rate changed to 20 % after it (invoices 306 on).'],
  ['2026-10-14', 370, 'THOMAS REILLY T/A TR CARPENTRY', '303', 370, "Thomas Reilly invoice 303 (St Mary's Castleblayney), €370, paid in full. Thomas Reilly was registered at 0 % RCT on ROS for this payment (owner, 30/12/2026); his rate changed to 20 % after it (invoices 306 on)."],
  ['2026-11-01', 380, 'THOMAS REILLY T/A TR CARPENTRY', '306', 475, 'Thomas Reilly invoice 306, €475, paid €380 (20 % RCT)'],
  ['2026-11-01', 480, 'THOMAS REILLY T/A TR CARPENTRY', '307', 600, 'Thomas Reilly invoice 307, €600, paid €480 (20 % RCT)'],
];
export const TR_ZERO_NOTE = 'Thomas Reilly was registered at 0 % RCT on ROS for this payment (owner, 30/12/2026); his rate changed to 20 % after it (invoices 306 on).';
export const SEED_FILE = 'Drive: THOMAS REILLY CARPENTRY - INV 301-303-306-307 (SEPT-OCT).pdf';

export const rowKey = (r) => `${r.date}|${Math.round((Number(r.paid) || 0) * 100)}|${String(r.desc || '').toUpperCase().replace(/\s+/g, ' ').trim().slice(0, 30)}`;
// two payments with the same date, amount and description get #2, #3…
export function keyRows(rows) {
  const seen = {};
  return rows.map((r) => { const k = rowKey(r); seen[k] = (seen[k] || 0) + 1; return { ...r, key: seen[k] > 1 ? `${k}#${seen[k]}` : k }; });
}

const words = (p) => (p.words || []).map((w) => String(w).trim().toUpperCase()).filter(Boolean);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function matchPayee(r, payees) {
  const t = ` ${r.desc} ${r.note} `.toUpperCase();
  let best = null; let len = 0;
  for (const p of payees) for (const w of words(p)) {
    if (w.length > len && new RegExp(`(^|[^A-Z0-9])${esc(w)}([^A-Z0-9]|$)`).test(t)) { best = p; len = w.length; }
  }
  return best;
}

// Which ledger rows count as spend with a supplier / subcontractor
const SPEND_SUBS = ['SUBCONTRACTORS', 'MATERIALS & SUPPLIES'];
export const isRctRemit = (r) => /\bRCT\b/i.test(r.note) && /REVENUE/i.test(r.desc);

export function buildSpend(ledgerRows = [], payees = [], rowRecs = {}) {
  const byId = Object.fromEntries(payees.map((p) => [p.id, p]));
  const out = [];
  let rctRemitted = [];
  for (const r of keyRows(ledgerRows)) {
    if (!(r.paid > 0)) continue;
    if (isRctRemit(r)) { rctRemitted.push(r); continue; }
    const rec = rowRecs[r.key] || {};
    const auto = matchPayee(r, payees);
    const payee = rec.payeeId === 'none' ? null : byId[rec.payeeId] || auto;
    if (!payee && !SPEND_SUBS.includes(r.sub) && rec.payeeId !== 'none') continue;
    if (rec.payeeId === 'none') continue; // owner said: not a supplier / subcontractor payment
    const rate = payee?.kind === 'subcontractor' && payee.rct !== '' && payee.rct != null ? Number(payee.rct) : null;
    let invoice; let how;
    if (rec.gross > 0) { invoice = Number(rec.gross); how = rec.checked ? 'invoice' : 'entered'; }
    else if (rate != null) { invoice = Math.round(r.paid / (1 - rate / 100) * 100) / 100; how = rate ? 'rct' : 'paid'; }
    else { invoice = r.paid; how = payee?.kind === 'subcontractor' ? 'unknown' : 'paid'; }
    out.push({ ...r, rec, payee, auto: !rec.payeeId && !!auto, invoice, rct: Math.round((invoice - r.paid) * 100) / 100, how });
  }
  return { rows: out, rctRemitted };
}

export function spendYears(rows) {
  return [...new Set(rows.map((r) => (r.date || '').slice(0, 4)).filter(Boolean))].sort().reverse();
}

export function byPayee(rows) {
  const g = {};
  for (const r of rows) {
    const k = r.payee?.id || '';
    const x = (g[k] ||= { payee: r.payee || null, rows: [], paid: 0, invoice: 0, rct: 0, toCheck: 0 });
    x.rows.push(r); x.paid += r.paid; x.invoice += r.invoice; x.rct += r.rct;
    if (r.payee?.kind === 'subcontractor' && r.how !== 'invoice') x.toCheck++;
  }
  return Object.values(g).sort((a, b) => b.invoice - a.invoice);
}

// payments that look like 80 % of a round invoice: a hint that 20 % RCT was taken off (to check)
export function looksLikeRct20(rows) {
  const xs = rows.filter((r) => r.paid >= 50);
  if (xs.length < 2) return false;
  const round = xs.filter((r) => Math.abs(r.paid / 0.8 - Math.round(r.paid / 0.8)) < 0.005).length;
  return round / xs.length >= 0.7;
}

// Payees named by the owner 23 Dec 2026 ("cortub is cortubber civil, aon is aon fencing") and found from his
// invoices / emails: [key, name, type, words, rct, where the details came from]. The contact details themselves (phone, email,
// address…) are personal data: kept in private/payee-details.json (not in the repo) and built in as __PAYEE_DETAILS__.
export const PAYEE_SEED2 = [
  ['cortubber', 'Cortubber Building & Civil Works Ltd (Damien McCabe)', 'subcontractor', ['CORTUB', 'CORTUBBER'], 20,
    'Invoice 1076 (Gmail, 08/09/2026)'],
  ['aon', "AON Fencing & Gates (O'Neill)", 'subcontractor', ['AON'], '',
    'Invoice AON11242 (Gmail, 13/10/2026)'],
  ['flamewise', 'Flamewise (Peter Parsons)', 'subcontractor', ['FLAMEWISE'], 20,
    'Invoice 3076 emails (Gmail, 25/11/2026)'],
  ['mooney', 'Mooney Architectural Ironmongery Ltd (Mark Norton)', 'supplier', ['MAI', 'MOONEY'], '',
    'Quotation 23049 emails (Gmail, Nov 2026)'],
  ['marcello', 'Marcello Antolovi Professional Decorator Ltd (MAPD)', 'subcontractor', ['MARCELLO', 'MAPD'], '',
    'Invoice 159 (Drive, 13/07/2026)'],
  ['inpvc', 'Inniskeen PVC (Seamus)', 'subcontractor', ['INPVC', 'INNISKEEN PVC'], '',
    'Invoice emails (Gmail, 17/11/2026)'],
  ['pss', 'P.S. Supplies (IRL) Ltd', 'supplier', ['PS SUPPLIES', 'P.S SUPPLIES'], '',
    'Quotation / receipt 4112 (Drive P.S SUPPLIES.PDF, 20/08/2026)'],
  ['ariel', 'Ariel Door Gears Ltd', 'supplier', ['ARIEL'], '',
    'the stock list supplier card (his emails)'],
];
// [date, paid, description as in the FSCF tab, payee key (seed or seed2), invoice no., invoice € (0 = not known), note]
export const ROW_SEED2 = [
  ['2026-09-18', 6868.8, 'CORTUB A051 1076', 'cortubber', '1076', 8586, 'Cortubber invoice 1076 (08/09/2026), building work, €8,586.00 ex VAT + 13.5 % VAT €1,159.11; paid €6,868.80 = 80 % of the ex-VAT amount (20 % RCT). From the invoice in Gmail.'],
  ['2026-11-13', 2500, 'AON INV AON11242', 'aon', 'AON11242', 2500, "AON invoice AON11242 (13/10/2026), gates at Muff, Nobber: €2,599.12 + 13.5 % VAT €350.88 = €2,950.00. Deposit €450; this €2,500 is the balance. From the invoice in Gmail."],
  ['2026-11-30', 2581.6, 'INV3076 A-076', 'flamewise', '3076', 3227, 'Flamewise invoice 3076, Breffni Care Home (A-076), €3,227.00, VAT to be accounted for by the principal; paid €2,581.60 = 80 % (20 % RCT). From the email of 25/11/2026.'],
  ['2026-07-15', 450, '*MOBI INV159 A-046', 'marcello', '159', 450, 'Marcello Antolovi Professional Decorator Ltd invoice 159 (13/07/2026), painting at Wicklow Health Centre (A-046), €450, VAT by the principal; paid in full. From Drive.'],
  ['2026-07-15', 1528, '*MOBI INV263 A-051', 'mcd', '263', 1910, 'MCD Joinery invoice 263 (07/07/2026), shaft wall and fit FD30 at Dunavon, Rathdrum, €1,910.00; paid €1,528.00 = 80 % (20 % RCT). From Drive.'],
  ['2026-08-07', 576, '*MOBI MCD269 A-065', 'mcd', '269', 0, 'MCD Joinery invoice 269 (from the bank line).'],
  ['2026-08-07', 216, '*MOBI MCD270 A-067', 'mcd', '270', 0, 'MCD Joinery invoice 270 (from the bank line).'],
  ['2026-11-11', 1829.11, 'MAI INV 23049', 'mooney', '23049', 0, 'Mooney AI quotation 23049: 16 no. Tectus TE340 FR 3D hinges; paid 11/11/2026 (email thread).'],
  ['2026-08-21', 320, 'VDP-PS SUPPLIES IR', 'pss', '4112', 320, 'P.S. Supplies quotation / receipt 4112 (20/08/2026): 1 no. 813 x 2032 mm FD30 primed flush door with clear vision panel, €320 incl. 23 % VAT. From Drive P.S SUPPLIES.PDF.'],
];
export const PAYEE_FIELDS = [['contact', 'Main contact'], ['phone', 'Phone'], ['email', 'Email'], ['address', 'Address'], ['vat', 'VAT no.'], ['cro', 'CRO no.'], ['web', 'Website']];

// Owner's answers 23 Dec 2026 ("1 is Roan Byrne I think, 2 is Flamewise, 3 is Thomas Reilly, 6 is the diesel fills") and
// Thomas Reilly's invoices 396–399 (Drive, his email "Copy of invoices up to date" 15/07/2026): each paid at 80 % (20 % RCT).
export const PAYEE_SEED3 = [
  ['cre', 'Christy Reilly Electrics (CRE)', 'subcontractor', ['CRE'], 20, 'CRE = Christy Reilly Electrics (owner, 24/12/2026). Owner has the invoice; it goes in with the Nov–Dec 2026 return.'],
];
// [date, paid, description, payee key or 'none', invoice no., invoice €, note]
export const ROW_SEED3 = [
  ['2026-07-15', 632, '*MOBI INV396 A-046', 'trc', '396', 790, 'Thomas Reilly invoice 396 (03/07/2026), HSEDS A-046, removal and installation of door and frame, €790; paid €632 = 80 % (20 % RCT). Drive, email of 15/07/2026.'],
  ['2026-07-15', 508.8, '*MOBI INV399 A-065', 'trc', '399', 636, 'Thomas Reilly invoice 399 (14/07/2026), remedial repairs on doors at Beaufort House, Navan, €636; paid €508.80 = 80 % (20 % RCT). Drive, email of 15/07/2026.'],
  ['2026-07-15', 216, '*MOBI A-051', 'trc', '397', 270, 'Thomas Reilly invoice 397 (02/07/2026), Dunavon, Rathdrum: single door install, €270; paid €216 = 80 % (20 % RCT). Drive, email of 15/07/2026.'],
  ['2026-07-15', 96, '*MOBI A-069 TRC', 'trc', '398', 120, 'Thomas Reilly invoice 398 (02/07/2026), 35 Kilpeddar (SUN-001): 2 no. closers fitted, €120; paid €96 = 80 % (20 % RCT). Drive, email of 15/07/2026.'],
  ['2026-07-17', 4960.24, '*MOBI INV3036 A-052', 'flamewise', '3036', 0, 'Flamewise invoice 3036 (owner, 23/12/2026). Invoice amount not checked: at 20 % RCT it would be €6,200.30.'],
  ['2026-11-16', 3200, 'CRE INV007 BYR-001', 'cre', '007', 0, 'Christy Reilly Electrics (owner, 24/12/2026).'],
  ['2026-09-28', 100.01, 'VDP-KINGSCOURT FIL', 'none', '', 0, 'Diesel (Kingscourt filling station), owner 23/12/2026: not a supplier or subcontractor payment.'],
  ['2026-10-05', 50, 'VDC-KINGSCOURT FIL', 'none', '', 0, 'Diesel (Kingscourt filling station), owner 23/12/2026.'],
  ['2026-10-28', 15.99, 'VDC-KINGSCOURT FIL', 'none', '', 0, 'Diesel (Kingscourt filling station), owner 23/12/2026.'],
];

// Owner, 24 Dec 2026: photo of Thomas Reilly invoice 308 (13/11/2026, quote no. 34, door and frame installs and other day
// rates, €2,880, "VAT to be accountable by principal contractor"); paid €2,304 on 16/11/2026 = 80 % (20 % RCT).
export const ROW_SEED4 = [
  ['2026-11-16', 2304, 'TRC INV308 BYR-001', 'trc', '308', 2880, 'Thomas Reilly invoice 308 (13/11/2026), quote no. 34: door and frame installs and other day rates, €2,880; paid €2,304 = 80 % (20 % RCT). Photo from the owner, 24/12/2026.'],
];
