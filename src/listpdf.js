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
