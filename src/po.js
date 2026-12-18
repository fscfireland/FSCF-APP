// Purchase orders (owner, 16 + 18 Dec 2026). Numbers FSCF-PO-0001, FSCF-PO-0002… one series for materials,
// subcontractors and anything else; only the owner raises them; each one needs his approval, and the number is
// given when it is approved, so the series has no gaps from drafts that were never used. Every approved PO is
// saved in My files › Purchase orders and in Google Drive › PURCHASE ORDERS › PURCHASE ORDERS FROM THE APP (FSCF-PO).
// Records: settings rows kind 'po' (merge per record across devices).
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';
import { COMPANY } from './compdocs.js';

export const PO_DRIVE_FOLDER = '16B_1VLETqYDXiz2n4cC9xq1lfunMAbje';
export const PO_DRIVE_NAME = 'Drive › PURCHASE ORDERS › PURCHASE ORDERS FROM THE APP (FSCF-PO)';
export const PO_FOLDER = 'Purchase orders';
export const PO_STATUS = {
  draft: 'Draft (not approved)', approved: 'Approved', sent: 'Sent to supplier', part: 'Part delivered',
  delivered: 'Delivered', invoiced: 'Invoiced', closed: 'Closed', cancelled: 'Cancelled',
};
export const PO_TYPES = { materials: 'Materials', subcon: 'Subcontractor', hire: 'Plant / hire', service: 'Service', other: 'Other' };
export const poRef = (n) => (n ? 'FSCF-PO-' + String(n).padStart(4, '0') : '');
export const poNoOf = (ref) => { const m = /^FSCF-PO-(\d+)$/i.exec(String(ref || '').trim()); return m ? Number(m[1]) : 0; };
// the next number: one more than the highest number already given (on this device or synced to it), never below the start
export const nextPoNo = (pos, start = 1) => Math.max(Number(start) || 1, ...pos.filter((p) => p.no && !p.deleted).map((p) => Number(p.no) + 1));
export const lineTotal = (l) => (Number(l.qty) || 0) * (Number(l.price) || 0);
export const itemsTotal = (po) => (po.items || []).reduce((s, l) => s + lineTotal(l), 0);
// order value ex VAT: the priced lines, else the agreed value typed on the PO
export const poTotal = (po) => itemsTotal(po) || Number(po.value) || 0;
export const invoicedTotal = (po) => (po.invoices || []).reduce((s, i) => s + (Number(i.amount) || 0), 0);
// numbers given to more than one PO (two devices that had not synced): shown as a warning
export function poClashes(pos) {
  const by = {};
  for (const p of pos) if (p.no && !p.deleted) (by[p.no] ||= []).push(p);
  return Object.values(by).filter((xs) => xs.length > 1);
}
// words a PO is found by: number, supplier, job, site, quotes, item codes and names, notes
export const poWords = (po) => [po.ref, po.oldRefs, po.supName, po.supContact, po.job, po.site, po.quoteRef, po.supQuote, po.desc, po.notes, PO_TYPES[po.type],
  ...(po.items || []).flatMap((l) => [l.code, l.supCode, l.name]), ...(po.invoices || []).map((i) => i.no), ...(po.deliveries || []).map((d) => d.docket)].filter(Boolean).join(' ').toLowerCase();

const CHAR = [35, 40, 45]; const COPPER = [194, 103, 44]; const INK = [30, 30, 30]; const GREY = [90, 90, 90];
const euro = (n) => '€' + (Number(n) || 0).toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt = (d) => (d ? new Date(d.length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('en-IE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '');

// the purchase order the supplier receives (A4 portrait)
export async function poPdf(po) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const L = 14; const R = W - 14;
  doc.setFillColor(...CHAR); doc.rect(0, 0, W, 24, 'F');
  doc.setFillColor(...COPPER); doc.rect(0, 24, W, 1.2, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text(COMPANY.name, L, 11);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.text(COMPANY.tag, L, 17);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.text('PURCHASE ORDER', R, 11, { align: 'right' });
  doc.setFontSize(12); doc.text(po.ref || 'DRAFT – NOT APPROVED', R, 18, { align: 'right' });
  let y = 33;
  if (po.status === 'cancelled') { doc.setTextColor(190, 30, 30); doc.setFontSize(13); doc.text('CANCELLED' + (po.cancelledAt ? ' ' + fmt(po.cancelledAt) : ''), R, y, { align: 'right' }); y += 2; }
  // from / to boxes
  const box = (x, title, lines) => {
    doc.setTextColor(...COPPER); doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text(title, x, y);
    doc.setTextColor(...INK); doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    let yy = y + 5;
    for (const ln of lines.filter(Boolean)) { const t = doc.splitTextToSize(ln, 86); doc.text(t, x, yy); yy += t.length * 4.2; }
    return yy;
  };
  const yA = box(L, 'FROM', [COMPANY.name, ...COMPANY.lines]);
  const yB = box(110, 'TO (SUPPLIER)', [po.supName || '', po.supContact ? 'Contact: ' + po.supContact : '', ...(String(po.supAddress || '').split('\n')), po.supPhone ? 'Phone: ' + po.supPhone : '', po.supEmail ? 'Email: ' + po.supEmail : '']);
  y = Math.max(yA, yB) + 4;
  const det = [
    ['PO number', po.ref || 'Draft'], ['Date', fmt(po.approvedAt || po.date)], ['Type', PO_TYPES[po.type] || ''],
    ['Job number', po.job || ''], ['Site / project', po.site || ''], ['Our quote / customer ref', po.quoteRef || ''],
    ['Your quote / ref', po.supQuote || ''], ['Required by', fmt(po.needBy)], ['Deliver to', po.deliverTo || ''],
  ].filter(([, v]) => v);
  doc.autoTable({ body: det, startY: y, margin: { left: L, right: L }, theme: 'grid', styles: { fontSize: 9, cellPadding: 1.6, textColor: INK, lineColor: [170, 170, 170], lineWidth: 0.15 },
    columnStyles: { 0: { cellWidth: 50, fontStyle: 'bold', fillColor: [246, 234, 225] } } });
  y = doc.lastAutoTable.finalY + 5;
  if (po.desc) {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.text('DESCRIPTION / SCOPE', L, y); y += 4.5;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    const t = doc.splitTextToSize(po.desc, R - L); doc.text(t, L, y); y += t.length * 4.2 + 3;
  }
  const items = po.items || [];
  if (items.length) {
    const u = (x) => (x && x !== 'each' ? ' ' + x : '');
    const body = items.map((l, i) => [String(i + 1), l.code || '', l.supCode || '', l.name || '', `${l.qty ?? ''}${u(l.unit)}`, l.price ? euro(l.price) : '', l.price ? euro(lineTotal(l)) : '']);
    doc.autoTable({ head: [['#', 'FSCF code', 'Your code', 'Item', 'Qty', '€ each ex VAT', 'Total ex VAT']], body, startY: y, margin: { left: L, right: L, bottom: 18 }, theme: 'grid',
      styles: { fontSize: 8.6, cellPadding: 1.5, textColor: INK, lineColor: [170, 170, 170], lineWidth: 0.15, overflow: 'linebreak' }, headStyles: { fillColor: CHAR, textColor: 255 },
      columnStyles: { 0: { cellWidth: 7 }, 1: { cellWidth: 22 }, 2: { cellWidth: 22 }, 4: { cellWidth: 18 }, 5: { cellWidth: 24, halign: 'right' }, 6: { cellWidth: 25, halign: 'right' } } });
    y = doc.lastAutoTable.finalY + 4;
  }
  const tot = poTotal(po);
  if (tot) {
    if (y > 265) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5);
    doc.text(`ORDER VALUE (EX VAT): ${euro(tot)}`, R, y + 2, { align: 'right' }); y += 8;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...GREY);
    doc.text(itemsTotal(po) ? 'VAT, where it applies, is added on your invoice.' : 'Agreed value. VAT, where it applies, is added on your invoice.', R, y, { align: 'right' }); y += 6; doc.setTextColor(...INK);
  }
  if (po.notes) {
    if (y > 260) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.text('NOTES', L, y); y += 4.5;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    const t = doc.splitTextToSize(po.notes, R - L); doc.text(t, L, y); y += t.length * 4.2 + 3;
  }
  if (y > 255) { doc.addPage(); y = 20; }
  doc.setDrawColor(...COPPER); doc.setLineWidth(0.4); doc.line(L, y, R, y); y += 5;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5);
  const quote = doc.splitTextToSize(`Please quote ${po.ref || 'the PO number'}${po.job ? ' and job ' + po.job : ''} on your delivery docket and on your invoice.`, R - L);
  doc.text(quote, L, y); y += quote.length * 4.6 + 2;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
  doc.text(po.approvedAt ? `Approved by ${po.approvedBy || 'Mark Crosby'} for ${COMPANY.name} on ${fmt(po.approvedAt)}` : 'NOT APPROVED – NOT VALID AS AN ORDER', L, y);
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i); doc.setFontSize(7.4); doc.setTextColor(...GREY);
    doc.text(`${po.ref || 'Draft'} · Page ${i} of ${n}`, R, 289, { align: 'right' });
  }
  stampDoc(doc, 'oth-po');
  return doc.output('blob');
}

// register of every PO (A4 landscape): number, date, status, supplier, job, site, quotes, value, invoiced, delivered
export async function poRegisterPdf(pos, { filter = '' } = {}) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  capsPdf(doc);
  doc.setFillColor(...CHAR); doc.rect(0, 0, 297, 20, 'F');
  doc.setFillColor(...COPPER); doc.rect(0, 20, 297, 1.2, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text(COMPANY.name, 12, 13);
  doc.setFontSize(12); doc.text('PURCHASE ORDER REGISTER', 285, 13, { align: 'right' });
  const done = pos.filter((p) => p.no).sort((a, b) => a.no - b.no);
  const tot = done.filter((p) => p.status !== 'cancelled').reduce((s, p) => s + poTotal(p), 0);
  doc.setTextColor(...GREY); doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
  doc.text(`Printed ${fmt(new Date().toISOString())} · ${done.length} purchase order${done.length === 1 ? '' : 's'}${filter ? ' · filter: ' + filter : ''} · total ordered ${euro(tot)} ex VAT (cancelled left out)`, 12, 28);
  const body = done.map((p) => [p.ref, fmt(p.approvedAt), PO_STATUS[p.status] || p.status, PO_TYPES[p.type] || '', p.supName || '', p.job || '', p.site || '', [p.quoteRef, p.supQuote && 'Supplier: ' + p.supQuote].filter(Boolean).join(' · '),
    [(p.items || []).map((l) => `${l.qty} × ${l.code ? l.code + ' ' : ''}${l.name}`).join('; '), p.desc].filter(Boolean).join(' · ').slice(0, 300), euro(poTotal(p)), invoicedTotal(p) ? euro(invoicedTotal(p)) : '', p.driveId ? 'Yes' : 'Not yet']);
  doc.autoTable({ head: [['PO', 'Approved', 'Status', 'Type', 'Supplier', 'Job', 'Site', 'Quotes', 'Items / description', 'Value ex VAT', 'Invoiced ex VAT', 'In Drive']], body, startY: 32,
    margin: { left: 12, right: 12, bottom: 14 }, theme: 'grid', styles: { fontSize: 7.6, cellPadding: 1.3, textColor: INK, lineColor: [170, 170, 170], lineWidth: 0.15, valign: 'top', overflow: 'linebreak' },
    headStyles: { fillColor: CHAR, textColor: 255 }, columnStyles: { 0: { cellWidth: 22 }, 1: { cellWidth: 18 }, 8: { cellWidth: 62 }, 9: { halign: 'right' }, 10: { halign: 'right' } } });
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i); doc.setFontSize(7.4); doc.setTextColor(...GREY);
    doc.text('Numbers are given in order when a purchase order is approved (FSCF practice). All values ex VAT. For FSCF Ireland Ltd only.', 12, 203);
    doc.text(`Page ${i} of ${n}`, 285, 203, { align: 'right' });
  }
  stampDoc(doc, 'oth-poreg');
  return doc.output('blob');
}
