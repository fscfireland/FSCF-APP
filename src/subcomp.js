// Subcontractor compliance file (owner, 29 Dec 2026: "the subcontractors one probably most important to start off with").
// Kept on each subcontractor's payee record (settings kind 'payee', owner only: operatives never receive it) as
//   comp: { <key>: { seen, ref, expires, checked, note, fileIds: [] } }, compEmploys: true | false
// Required items must be seen and in date before a PO is approved without a warning.
import { stampDoc } from './doccontrol.js';

export const SC_WARN_DAYS = 30; // amber this many days before an expiry (FSCF practice, same as Company documents)
export const SC_RCT_DAYS = 365; // RCT rate re-checked once a year (FSCF practice)

// [key, title, what to record, reference, required: true | 'employs' | false, has expiry]
export const SC_DOCS = [
  ['rct', 'RCT set up and rate checked', 'Rate Revenue gives for this subcontractor (0 %, 20 % or 35 %) and the date you checked it on ROS', 'Relevant Contracts Tax: Taxes Consolidation Act 1997, Part 18, Chapter 2 (s.530 on); yearly re-check FSCF practice', true, false],
  ['tcc', 'Tax clearance', 'Tax clearance access number and expiry date', 'Revenue eTax clearance (FSCF practice to hold a copy; section to be confirmed)', true, true],
  ['pl', 'Public liability insurance', 'Insurer, policy no., limit of cover (€) and expiry date', 'FSCF practice, source to be confirmed (limit to agree with your insurer / client)', true, true],
  ['el', "Employer's liability insurance", 'Insurer, policy no., limit and expiry date (only if they employ anyone)', 'FSCF practice, source to be confirmed', 'employs', true],
  ['safe', 'Safe Pass (each person on site)', 'Card number(s) and expiry date', 'FSCF practice, regulation to be confirmed', true, true],
  ['ss', 'Safety statement', 'Date of their current safety statement', 'Safety, Health and Welfare at Work Act 2005, s.20 (every employer)', 'employs', false],
  ['train', 'Training and competence', 'e.g. manual handling, working at height, fire door / FDIS training, scheme membership', 'FSCF practice, source to be confirmed', false, true],
  ['rams', 'RAMS / method statement for FSCF work', 'Their RAMS, or signed on to the FSCF RAMS for the job', 'FSCF practice, source to be confirmed', false, false],
  ['agree', 'Signed subcontract agreement / FSCF terms', 'Date signed', 'FSCF practice, source to be confirmed', false, false],
];
export const SC_NOTE = 'What is checked and the 30-day warning: FSCF practice, source to be confirmed, except where a reference is given.';

const isReq = (d, p) => d[4] === true || (d[4] === 'employs' && !!p.compEmploys);
const daysTo = (iso, today) => Math.round((Date.parse(iso + 'T12:00:00') - Date.parse(today + 'T12:00:00')) / 864e5);

// one item: {tone 'green' | 'amber' | 'red' | 'grey', label}
export function scItem(p, d, today) {
  const c = (p.comp || {})[d[0]] || {};
  const req = isReq(d, p);
  if (!c.seen) return req ? { tone: 'red', label: 'Missing' } : { tone: 'grey', label: d[4] === 'employs' ? 'Only if they employ anyone' : 'Not recorded' };
  if (d[5]) {
    if (!c.expires) return { tone: req ? 'amber' : 'grey', label: 'No expiry date' };
    const n = daysTo(c.expires, today);
    if (n < 0) return { tone: req ? 'red' : 'amber', label: `Expired ${-n} day${n === -1 ? '' : 's'} ago` };
    if (n <= SC_WARN_DAYS) return { tone: 'amber', label: `Expires in ${n} day${n === 1 ? '' : 's'}` };
    return { tone: 'green', label: 'In date' };
  }
  if (d[0] === 'rct' && c.checked && daysTo(c.checked, today) < -SC_RCT_DAYS) return { tone: 'amber', label: 'Checked over a year ago' };
  return { tone: 'green', label: 'Seen' };
}
// whole subcontractor: worst required item
export function scStatus(p, today) {
  const items = SC_DOCS.map((d) => ({ d, ...scItem(p, d, today) }));
  const red = items.filter((x) => x.tone === 'red'), amber = items.filter((x) => x.tone === 'amber');
  const tone = red.length ? 'red' : amber.length ? 'amber' : 'green';
  const issues = [...red, ...amber].map((x) => `${x.d[1]}: ${x.label.toLowerCase()}`);
  return { tone, issues, items, label: tone === 'red' ? 'Not compliant' : tone === 'amber' ? 'Check soon' : 'Compliant' };
}

// register of every subcontractor (A4 landscape)
export async function scRegisterPdf(payees, { jsPDF, capsPdf, today }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  capsPdf(doc);
  const M = 12; let y = 16;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.setTextColor(194, 103, 44); doc.text('FSCF IRELAND LTD', M, y); y += 7;
  doc.setFontSize(12); doc.setTextColor(30, 30, 30); doc.text('Subcontractor compliance register', M, y); y += 5;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text(`Made ${today.split('-').reverse().join('/')}`, M, y); y += 4;
  const cell = (p, d) => { const c = (p.comp || {})[d[0]] || {}; const s = scItem(p, d, today); return [s.label, c.ref || '', c.expires ? c.expires.split('-').reverse().join('/') : ''].filter(Boolean).join('\n'); };
  const cols = SC_DOCS.slice(0, 6);
  doc.autoTable({
    startY: y, margin: { left: M, right: M }, theme: 'grid', styles: { fontSize: 7, cellPadding: 1.4, valign: 'top' }, headStyles: { fillColor: [35, 40, 45] },
    head: [['Subcontractor', 'Status', ...cols.map((d) => d[1])]],
    body: payees.map((p) => [p.name + (p.rct !== '' && p.rct != null ? `\nRCT ${p.rct} %` : ''), scStatus(p, today).label, ...cols.map((d) => cell(p, d))]),
    didParseCell: (h) => { if (h.section === 'body' && h.column.index === 1) { const t = String(h.cell.raw); h.cell.styles.textColor = /Not/.test(t) ? [192, 57, 43] : /Check/.test(t) ? [194, 103, 44] : [39, 133, 76]; h.cell.styles.fontStyle = 'bold'; } },
  });
  y = doc.lastAutoTable.finalY + 5;
  doc.setFontSize(7); doc.setTextColor(90, 90, 90);
  const refs = SC_DOCS.map((d) => `${d[1]}: ${d[3]}`).concat(SC_NOTE);
  for (const ln of doc.splitTextToSize(refs.join(' · '), 270)) { if (y > 196) { doc.addPage(); y = 14; } doc.text(ln, M, y); y += 3.2; }
  stampDoc(doc, 'oth-subcomp');
  return doc.output('blob');
}

// cover page for one subcontractor's file (the documents themselves are added after it)
export async function scCoverPdf(p, { jsPDF, capsPdf, today, fileNames }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const M = 14; let y = 18;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.setTextColor(194, 103, 44); doc.text('FSCF IRELAND LTD', M, y); y += 7;
  doc.setFontSize(13); doc.setTextColor(30, 30, 30); doc.text('Subcontractor compliance file', M, y); y += 6;
  doc.setFontSize(11); doc.text(p.name || '', M, y); y += 5;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
  const st = scStatus(p, today);
  const info = [['Status', st.label], ['RCT rate', p.rct !== '' && p.rct != null ? p.rct + ' %' : 'Not set'], ['Employs anyone', p.compEmploys ? 'Yes' : 'No'],
    ...[['contact', 'Contact'], ['phone', 'Phone'], ['email', 'Email'], ['address', 'Address'], ['vat', 'VAT no.'], ['cro', 'CRO no.']].filter(([k]) => p[k]).map(([k, l]) => [l, p[k]]), ['File made', today.split('-').reverse().join('/')]];
  doc.autoTable({ startY: y, margin: { left: M, right: M }, theme: 'plain', styles: { fontSize: 9, cellPadding: 1.2 }, columnStyles: { 0: { fontStyle: 'bold', cellWidth: 40 } }, body: info });
  y = doc.lastAutoTable.finalY + 4;
  doc.autoTable({
    startY: y, margin: { left: M, right: M }, theme: 'grid', styles: { fontSize: 8, cellPadding: 1.5, valign: 'top' }, headStyles: { fillColor: [35, 40, 45] },
    head: [['Item', 'Status', 'Details', 'Expires', 'Checked', 'Copies in this file']],
    body: SC_DOCS.map((d) => { const c = (p.comp || {})[d[0]] || {}; const s = scItem(p, d, today);
      return [d[1] + (isReq(d, p) ? ' *' : ''), s.label, [c.ref, c.note].filter(Boolean).join('\n'), c.expires ? c.expires.split('-').reverse().join('/') : '', c.checked ? c.checked.split('-').reverse().join('/') : '', (c.fileIds || []).map((id) => fileNames[id] || '').filter(Boolean).join('\n')]; }),
    columnStyles: { 0: { cellWidth: 42 }, 1: { cellWidth: 26 }, 3: { cellWidth: 20 }, 4: { cellWidth: 20 } },
  });
  y = doc.lastAutoTable.finalY + 4;
  doc.setFontSize(7); doc.setTextColor(90, 90, 90);
  for (const ln of doc.splitTextToSize(['* = required.', ...SC_DOCS.map((d) => `${d[1]}: ${d[3]}`), SC_NOTE].join(' · '), 182)) { if (y > 284) { doc.addPage(); y = 14; } doc.text(ln, M, y); y += 3.2; }
  stampDoc(doc, 'oth-subcomp');
  return doc.output('blob');
}
