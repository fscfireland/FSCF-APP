// Printable Stock list and Tools list PDFs (owner, 5 Dec 2026). Money (unit cost, value, tool values) is printed only
// when `priced` is true (owner PIN unlocked, CLAUDE.md rule 4), so a copy for an operative never shows money.
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';

const CHAR = [35, 40, 45]; const COPPER = [194, 103, 44]; const INK = [30, 30, 30]; const GREY = [90, 90, 90];
const euro = (n) => '€' + (Number(n) || 0).toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '');

async function start(title, sub) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  capsPdf(doc);
  doc.setFillColor(...CHAR); doc.rect(0, 0, 297, 20, 'F');
  doc.setFillColor(...COPPER); doc.rect(0, 20, 297, 1.2, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text('FSCF IRELAND LTD', 12, 13);
  doc.setFontSize(12); doc.text(title, 285, 13, { align: 'right' });
  doc.setTextColor(...GREY); doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
  doc.text(sub, 12, 28);
  return doc;
}
const table = (doc, head, body, startY, extra = {}) => doc.autoTable({
  head: [head], body, startY, margin: { left: 12, right: 12, bottom: 14 }, theme: 'grid',
  styles: { fontSize: 8.4, cellPadding: 1.6, textColor: INK, lineColor: [170, 170, 170], lineWidth: 0.15, valign: 'top', overflow: 'linebreak' },
  headStyles: { fillColor: CHAR, textColor: 255, fontStyle: 'bold' }, ...extra,
});
function foot(doc, note) {
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4); doc.setTextColor(...GREY);
    if (note) doc.text(doc.splitTextToSize(note, 230), 12, 203);
    doc.text(`Page ${i} of ${n}`, 285, 203, { align: 'right' });
  }
}

// rows: [{ code, name, cat, kept, qty, unit, min, low, supplier, cost }]
export async function stockPdf(rows, { priced = false } = {}) {
  const qty = (r) => Number(r.qty) || 0; const val = (r) => qty(r) * (Number(r.cost) || 0);
  const total = rows.reduce((s, r) => s + val(r), 0);
  const doc = await start(priced ? 'STOCK LIST AND VALUE' : 'STOCK LIST', `Printed ${fmt(new Date())} · ${rows.length} item${rows.length === 1 ? '' : 's'} · ${rows.filter((r) => qty(r) > 0).length} in stock · ${rows.filter((r) => r.low).length} low${priced ? ` · stock value ${euro(total)} ex VAT` : ''}`);
  const head = ['FSCF code', 'Supplier code', 'Item', 'Category', 'Kept at', 'In stock', 'Minimum', 'Low', 'Preferred supplier', ...(priced ? ['Supplier prices (each, ex VAT)', 'Unit cost (ex VAT)', 'Value (ex VAT)'] : [])];
  const body = rows.map((r) => [r.code || '', r.supCode || '', r.name, r.cat || '', r.kept || '', `${r.qty ?? 0}${r.unit && r.unit !== 'each' ? ' ' + r.unit : ''}`, Number(r.min) > 0 ? String(r.min) : '', r.low ? 'LOW' : '', r.supplier || '',
    ...(priced ? [r.prices || '', r.cost ? euro(r.cost) : '', r.cost ? euro(val(r)) : ''] : [])]);
  if (priced) body.push(['', '', 'Total stock value (ex VAT)', '', '', '', '', '', '', '', '', euro(total)]);
  table(doc, head, body, 32, { didParseCell: (d) => {
    if (d.section === 'body' && d.column.index === 7 && d.cell.raw === 'LOW') { d.cell.styles.textColor = [190, 30, 30]; d.cell.styles.fontStyle = 'bold'; }
    if (priced && d.section === 'body' && d.row.index === body.length - 1) d.cell.styles.fontStyle = 'bold';
  } });
  if (priced) {
    // value by category, then the overall total
    const cats = {};
    rows.forEach((r) => { const c = r.cat || 'Own items'; cats[c] ||= { n: 0, q: 0, v: 0 }; cats[c].n++; cats[c].q += qty(r); cats[c].v += val(r); });
    const y = (doc.lastAutoTable?.finalY || 40) + 8;
    const sum = Object.entries(cats).sort((a, b) => b[1].v - a[1].v).map(([c, t]) => [c, String(t.n), String(Math.round(t.q * 100) / 100), euro(t.v)]);
    sum.push(['Total', String(rows.length), String(Math.round(rows.reduce((s, r) => s + qty(r), 0) * 100) / 100), euro(total)]);
    table(doc, ['Value by category', 'Items', 'Units in stock', 'Value (ex VAT)'], sum, y > 170 ? 32 : y, { ...(y > 170 ? { pageBreak: 'always' } : {}), tableWidth: 150,
      didParseCell: (d) => { if (d.section === 'body' && d.row.index === sum.length - 1) d.cell.styles.fontStyle = 'bold'; } });
  }
  foot(doc, 'Minimum levels are set by FSCF Ireland Ltd. Low = in stock at or below the minimum.' + (priced ? ' All prices and values are ex VAT. Value = in stock × unit cost (the item\'s own unit cost, else the preferred supplier\'s price, else the cheapest supplier price, else the price list cost). For FSCF Ireland Ltd only: not for customers.' : ''));
  stampDoc(doc, 'oth-stock');
  return doc.output('blob');
}

// rows: [{ name, ident, make, cat, kept, check, every, last, next, status, retired, newValue, usedValue }]
export async function toolsPdf(rows, { priced = false } = {}) {
  const live = rows.filter((r) => !r.retired);
  const nv = (r) => Number(r.newValue) || 0, uv = (r) => Number(r.usedValue) || 0;
  const tn = live.reduce((s, r) => s + nv(r), 0), tu = live.reduce((s, r) => s + uv(r), 0);
  const doc = await start(priced ? 'TOOLS LIST AND VALUE' : 'TOOLS LIST', `Printed ${fmt(new Date())} · ${live.length} tool${live.length === 1 ? '' : 's'} in use${rows.length > live.length ? ` · ${rows.length - live.length} out of use` : ''}${priced ? ` · ${euro(tn)} to replace new · ${euro(tu)} second-hand (ex VAT)` : ''}`);
  const head = ['Tool', 'ID / serial', 'Make / model', 'Category', 'Kept at', 'Check', 'Last check', 'Next due', 'Status', ...(priced ? ['Replace new (ex VAT)', 'Second-hand (ex VAT)'] : [])];
  const body = rows.map((r) => [r.name, r.ident || '', r.make || '', r.cat || '', r.kept || '', r.check && r.check !== 'None' ? `${r.check}${r.every ? ` every ${r.every} mth` : ''}` : '', fmt(r.last), fmt(r.next), r.status || '',
    ...(priced ? [r.newValue ? euro(r.newValue) : '', r.usedValue ? euro(r.usedValue) : ''] : [])]);
  if (priced) body.push(['Total (tools in use)', '', '', '', '', '', '', '', '', euro(tn), euro(tu)]);
  table(doc, head, body, 32, { didParseCell: (d) => { if (priced && d.section === 'body' && d.row.index === body.length - 1) d.cell.styles.fontStyle = 'bold'; } });
  if (priced) {
    // value by category, like the stock list (owner, 23 Dec 2026)
    const cats = {};
    live.forEach((r) => { const c = r.cat || 'Not set'; cats[c] ||= { n: 0, a: 0, b: 0 }; cats[c].n++; cats[c].a += nv(r); cats[c].b += uv(r); });
    const y = (doc.lastAutoTable?.finalY || 40) + 8;
    const sum = Object.entries(cats).sort((a, b) => b[1].a - a[1].a).map(([c, t]) => [c, String(t.n), euro(t.a), euro(t.b)]);
    sum.push(['Total', String(live.length), euro(tn), euro(tu)]);
    table(doc, ['Value by category', 'Tools', 'Replace new (ex VAT)', 'Second-hand (ex VAT)'], sum, y > 170 ? 32 : y, { ...(y > 170 ? { pageBreak: 'always' } : {}), tableWidth: 170,
      didParseCell: (d) => { if (d.section === 'body' && d.row.index === sum.length - 1) d.cell.styles.fontStyle = 'bold'; } });
  }
  foot(doc, doc.asWritten('Ref: Gen App Regs 2007, Reg 30: work equipment inspected, results recorded and kept 5 years. Check intervals from each tool\'s manufacturer instructions.' + (priced ? ' All values are ex VAT and are guidelines: from prices paid, current shop prices online, used prices found online or estimates; how each was found is in the tool\'s notes in the app. Totals leave out tools out of use. For FSCF Ireland Ltd only: not for customers.' : '')));
  stampDoc(doc, 'oth-tools');
  return doc.output('blob');
}

// Document register (document control, owner 11 Dec 2026): every controlled template with its current revision.
// rows: [{ no, title, group, rev, date, change }]
export async function docRegisterPdf(rows, { ref = '', practice = '' } = {}) {
  const doc = await start('DOCUMENT REGISTER', `Printed ${fmt(new Date())} · ${rows.length} controlled documents · every document made from a template prints its number and revision at the foot of each page`);
  table(doc, ['Document no.', 'Title', 'Group', 'Rev', 'Rev date', 'Last change'], rows.map((r) => [r.no, r.title, r.group, r.rev, r.date, r.change || '']), 32,
    { columnStyles: { 0: { cellWidth: 32, fontStyle: 'bold' }, 2: { cellWidth: 36 }, 3: { cellWidth: 12 }, 4: { cellWidth: 22 } } });
  foot(doc, doc.asWritten(`Ref: ${ref}. ${practice}.`));
  stampDoc(doc, 'oth-dcreg');
  return doc.output('blob');
}

// Materials needed on a site (owner, 17 Dec 2026): fail items -> linked stock materials. Codes and quantities only, never prices.
// data = { totals: [{ code, supCode, name, unit, qty, doors }], lines: [{ door, drawing, fail, code, name, qty, unit }] }
export async function materialsPdf(data, { site = '', client = '' } = {}) {
  const u = (x) => (x && x !== 'each' ? ' ' + x : '');
  const doc = await start('MATERIALS NEEDED', `${site ? site + ' · ' : ''}${client ? client + ' · ' : ''}Printed ${fmt(new Date())} · ${data.totals.length} stock item${data.totals.length === 1 ? '' : 's'}`);
  table(doc, ['FSCF code', 'Supplier code', 'Item', 'Total needed', 'Doors'], data.totals.map((t) => [t.code || '', t.supCode || '', `${t.name}${t.std ? '\n' + t.std : ''}`, `${t.qty}${u(t.unit)}`, String(t.doors)]), 32);
  const y = (doc.lastAutoTable?.finalY || 40) + 8;
  table(doc, ['Door', 'Drawing', 'Fail item', 'FSCF code', 'Item', 'Qty'], data.lines.map((l) => [l.door, l.drawing, l.fail, l.code || '', `${l.name}${l.w ? '\n(' + l.w + ')' : ''}`, `${l.qty}${u(l.unit)}`]), y > 170 ? 32 : y, { ...(y > 170 ? { pageBreak: 'always' } : {}), columnStyles: { 0: { cellWidth: 38 }, 1: { cellWidth: 32 }, 2: { cellWidth: 62 }, 3: { cellWidth: 22 }, 5: { cellWidth: 24 } } });
  stampDoc(doc, 'oth-matneed');
  foot(doc, 'From each door\'s current fail items and the stock materials linked to them in the app (Settings › Defect list › Materials, or changed on the door). The materials for each fail item are set by FSCF Ireland Ltd (FSCF practice, source to be confirmed); each fail item cites its own source on the inspection report. Codes and quantities only.');
  return doc.output('blob');
}

// Emergency sign-in recovery sheet (owner, 27 Dec 2026, roadmap B5): a spare authenticator key printed on paper, so losing
// the phone never locks the owner out of two-step sign-in. The key is shown and printed once and never kept in the app.
// o = { email, uri, secret, web, made }
export async function mfaRecoveryPdf(o) {
  const JsPDF = await loadJsPdf();
  const { drawQr } = await import('./labels.js');
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const L = 16; const R = W - 16;
  doc.setFillColor(...CHAR); doc.rect(0, 0, W, 22, 'F');
  doc.setFillColor(...COPPER); doc.rect(0, 22, W, 1.2, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.text('FSCF IRELAND LTD', L, 10);
  doc.setFontSize(11); doc.text('EMERGENCY SIGN-IN RECOVERY SHEET', L, 17);
  doc.setFillColor(253, 236, 234); doc.setDrawColor(190, 40, 40); doc.setLineWidth(0.5); doc.rect(L, 29, R - L, 19, 'FD');
  doc.setTextColor(170, 20, 20); doc.setFontSize(10.5); doc.text('KEEP THIS SHEET SECRET AND SAFE', L + 4, 35);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.6); doc.setTextColor(...INK);
  doc.text(doc.splitTextToSize('Anyone with this sheet and your password can sign in to your FSCF app account. Keep it locked away, apart from your phone and your password. Do not photograph it, email it or save it in Google Drive. Delete the downloaded file once it is printed.', R - L - 8), L + 4, 40);
  let y = 56;
  const row = (k, v, written) => { doc.setFont('helvetica', 'bold'); doc.text(k, L, y); doc.setFont('helvetica', 'normal'); doc.text(written ? doc.asWritten(v) : v, L + 46, y); y += 6; };
  doc.setFontSize(9.5);
  row('Account', o.email || '', true);
  row('App address', o.web || '', true);
  row('Made', fmt(o.made || new Date()));
  row('Shows in the app as', 'Recovery sheet');
  y += 2;
  drawQr(doc, o.uri, L, y, 62);
  const x2 = L + 70;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.text('Setup key (if the QR will not scan)', x2, y + 6);
  doc.setFont('courier', 'bold'); doc.setFontSize(12.5);
  const key = String(o.secret || '').replace(/(.{4})/g, '$1 ').trim();
  doc.text(doc.splitTextToSize(doc.asWritten(key), R - x2), x2, y + 14);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.4); doc.setTextColor(...GREY);
  doc.text(doc.splitTextToSize('In the authenticator app: + › Enter a setup key › Account name FSCF Ireland Ltd › Key as printed › Time based.', R - x2), x2, y + 40);
  doc.setTextColor(...INK);
  y += 70;
  const steps = (title, list) => {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...COPPER); doc.text(title, L, y); y += 5.5;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...INK);
    list.forEach((t, i) => { const lines = doc.splitTextToSize(t, R - L - 7); doc.text(`${i + 1}.`, L, y); doc.text(lines, L + 6, y); y += lines.length * 4.4 + 1.4; });
    y += 3;
  };
  steps('IF YOU LOSE OR CHANGE YOUR PHONE', [
    'Install Google Authenticator or Microsoft Authenticator (free) on any phone or tablet.',
    'In it tap + › Scan a QR code and scan the QR above (or type the setup key).',
    'Open the app address above, sign in with your email and password, and type the 6-digit code the authenticator now shows.',
    'Then in the app: Settings › Online sync › Two-step sign-in › Add another phone, to set up your new phone properly.',
    'Make a new recovery sheet there too (Emergency recovery sheet). The new sheet replaces this one: this one stops working, so shred it.',
  ]);
  steps('IF YOU FORGET YOUR PASSWORD', [
    'On the sign-in page tap Forgot password? Set a new one. A link comes to your email; open it on the device and choose a new password. You will still need the code from your phone or this sheet.',
  ]);
  steps('LAST RESORT (NO PHONE AND NO SHEET)', [
    'Sign in to your Supabase account (supabase.com, project zjvgssnjkosqgsixnisn, with your own Supabase login, which is separate from the app) › Authentication › Users › your account › remove its two-step (MFA) factors. Then sign in with your password only and turn two-step sign-in on again.',
    'Your work is never lost with a lost phone: it is kept on each of your other devices and in your Google Drive backups (16 FSCF IRELAND APP BACKUPS).',
  ]);
  doc.setFontSize(7.4); doc.setTextColor(...GREY);
  doc.text(doc.splitTextToSize('Codes follow RFC 6238 (time-based one-time passwords), used by Google and Microsoft Authenticator. Keeping a printed recovery key: FSCF practice, source to be confirmed. The key is printed once and is not kept in the app.', R - L), L, 284);
  stampDoc(doc, 'hs-mfarec');
  return doc.output('blob');
}

// Kilometres log (owner, 30 Dec 2026): km log readings + daily van check mileage (+ Odometer Log sheet), with location.
// rows: [{ date, time, km, src, loc, note }] in time order
export async function kmLogPdf(rows, { reg = '', make = '', from = '', to = '' } = {}) {
  const first = rows[0].km, last = rows[rows.length - 1].km;
  const n = (x) => Number(x).toLocaleString('en-IE');
  const doc = await start('KILOMETRES LOG', `${reg}${make ? ' · ' + make : ''} · ${from} to ${to} · ${rows.length} reading${rows.length === 1 ? '' : 's'} · ${n(first)} km to ${n(last)} km = ${n(Math.max(0, last - first))} km · printed ${fmt(new Date())}`);
  let prev = null;
  const body = rows.map((r) => { const d = prev == null ? '' : n(r.km - prev); prev = r.km; return [r.date, r.time || '', n(r.km), d, r.src, r.loc || '', r.note || '']; });
  body.push(['Total', '', '', n(Math.max(0, last - first)), '', '', '']);
  table(doc, ['Date', 'Time', 'Odometer (km)', 'Km since last', 'Source', 'Location', 'What for / notes'], body, 32, {
    columnStyles: { 0: { cellWidth: 22 }, 1: { cellWidth: 14 }, 2: { cellWidth: 24, halign: 'right' }, 3: { cellWidth: 22, halign: 'right' }, 4: { cellWidth: 32 }, 5: { cellWidth: 72 } },
    didParseCell: (d) => { if (d.section === 'body' && d.row.index === body.length - 1) d.cell.styles.fontStyle = 'bold'; if (d.section === 'body' && d.column.index === 3 && String(d.cell.raw).startsWith('-')) d.cell.styles.textColor = [190, 30, 30]; },
  });
  foot(doc, 'Odometer readings typed by the driver: on the daily van check (FSCF-HS-02) and in the kilometres log. Location = the phone\'s position when the reading was saved; "Near" = a saved site within 1 km. Odometer Log sheet readings carry the location, temperature, destination and notes written in that sheet. Kept as the van\'s mileage record (FSCF practice, source to be confirmed).');
  stampDoc(doc, 'hs-kmlog');
  return doc.output('blob');
}
