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
  const doc = await start('STOCK LIST', `Printed ${fmt(new Date())} · ${rows.length} item${rows.length === 1 ? '' : 's'} · ${rows.filter((r) => r.low).length} low`);
  const head = ['FSCF code', 'Supplier code', 'Item', 'Category', 'Kept at', 'In stock', 'Minimum', 'Low', 'Preferred supplier', ...(priced ? ['Unit cost', 'Value'] : [])];
  const body = rows.map((r) => [r.code || '', r.supCode || '', r.name, r.cat || '', r.kept || '', `${r.qty ?? 0}${r.unit && r.unit !== 'each' ? ' ' + r.unit : ''}`, Number(r.min) > 0 ? String(r.min) : '', r.low ? 'LOW' : '', r.supplier || '',
    ...(priced ? [r.cost ? euro(r.cost) : '', r.cost ? euro((Number(r.qty) || 0) * r.cost) : ''] : [])]);
  if (priced) body.push(['', '', 'Total stock value', '', '', '', '', '', '', '', euro(rows.reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.cost) || 0), 0))]);
  table(doc, head, body, 32, { didParseCell: (d) => { if (d.section === 'body' && d.column.index === 7 && d.cell.raw === 'LOW') { d.cell.styles.textColor = [190, 30, 30]; d.cell.styles.fontStyle = 'bold'; } } });
  foot(doc, 'Minimum levels are set by FSCF Ireland Ltd. Low = in stock at or below the minimum.');
  stampDoc(doc, 'oth-stock');
  return doc.output('blob');
}

// rows: [{ name, ident, make, cat, kept, check, every, last, next, status, retired, newValue, usedValue }]
export async function toolsPdf(rows, { priced = false } = {}) {
  const live = rows.filter((r) => !r.retired);
  const doc = await start('TOOLS LIST', `Printed ${fmt(new Date())} · ${live.length} tool${live.length === 1 ? '' : 's'} in use${rows.length > live.length ? ` · ${rows.length - live.length} out of use` : ''}`);
  const head = ['Tool', 'ID / serial', 'Make / model', 'Category', 'Kept at', 'Check', 'Last check', 'Next due', 'Status', ...(priced ? ['Replace new', 'Second-hand'] : [])];
  const body = rows.map((r) => [r.name, r.ident || '', r.make || '', r.cat || '', r.kept || '', r.check && r.check !== 'None' ? `${r.check}${r.every ? ` every ${r.every} mth` : ''}` : '', fmt(r.last), fmt(r.next), r.status || '',
    ...(priced ? [r.newValue ? euro(r.newValue) : '', r.usedValue ? euro(r.usedValue) : ''] : [])]);
  if (priced) body.push(['Total (tools in use)', '', '', '', '', '', '', '', '', euro(live.reduce((s, r) => s + (Number(r.newValue) || 0), 0)), euro(live.reduce((s, r) => s + (Number(r.usedValue) || 0), 0))]);
  table(doc, head, body, 32);
  foot(doc, doc.asWritten('Ref: Gen App Regs 2007, Reg 30: work equipment inspected, results recorded and kept 5 years. Check intervals from each tool\'s manufacturer instructions.' + (priced ? ' Tool values are the owner\'s own estimates.' : '')));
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
