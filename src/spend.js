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
  ['2026-09-10', 300, 'HSEDS-001 A108 TRC', '301', 300, 'Thomas Reilly invoice 301, €300, paid in full'],
  ['2026-09-29', 345, 'TRC INV 402 A-081', '302', 345, 'Thomas Reilly invoice 302 (Breffni care home, A-081), €345, paid in full (the FSCF tab says INV 402)'],
  ['2026-10-14', 370, 'THOMAS REILLY T/A TR CARPENTRY', '303', 370, "Thomas Reilly invoice 303 (St Mary's Castleblayney), €370, paid in full"],
  ['2026-11-01', 380, 'THOMAS REILLY T/A TR CARPENTRY', '306', 475, 'Thomas Reilly invoice 306, €475, paid €380 (20 % RCT)'],
  ['2026-11-01', 480, 'THOMAS REILLY T/A TR CARPENTRY', '307', 600, 'Thomas Reilly invoice 307, €600, paid €480 (20 % RCT)'],
];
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
