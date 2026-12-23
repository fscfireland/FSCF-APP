// Quality system (ISO 9001) (owner, 23 Dec 2026: "YES START THE ISO PIECES").
// Part 1: scope, quality policy and quality objectives (one settings row 'qms', owner edits and approves it; the app
// raises its document revision by itself when the wording changes, doccontrol.js) and the nonconformity, complaints and
// corrective action register (settings rows kind 'ncr', ref NCR-YYYY-NNN, one per record so devices merge).
//
// The ISO 9001:2015 text is NOT in the owner's Drive (searched 23 Dec 2026), so every clause number below is marked
// "to be confirmed against the standard" (rule 1). The draft policy, scope and objectives are written by the app from
// what FSCF Ireland Ltd does (services in the app); they are a starting point for the owner to change and approve,
// not FSCF's approved wording until he signs them.
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';

export const QMS_FOLDER = 'Quality';
const TBC = ' (clause number to be confirmed against the standard)';
export const QREF = {
  scope: 'ISO 9001:2015, 4.3 Determining the scope of the quality management system' + TBC,
  policy: 'ISO 9001:2015, 5.2 Quality policy (5.2.1 establishing, 5.2.2 communicating)' + TBC,
  obj: 'ISO 9001:2015, 6.2 Quality objectives and planning to achieve them' + TBC,
  ncr: 'ISO 9001:2015, 10.2 Nonconformity and corrective action (react, find the cause, act, review that it worked, keep the record)' + TBC,
  complaint: 'ISO 9001:2015, 9.1.2 Customer satisfaction and 10.2 Nonconformity and corrective action' + TBC,
  output: 'ISO 9001:2015, 8.7 Control of nonconforming outputs' + TBC,
  supplier: 'ISO 9001:2015, 8.4 Control of externally provided processes, products and services' + TBC,
  records: 'ISO 9001:2015, 7.5.3 Control of documented information (records kept)' + TBC,
};
export const QMS_PRACTICE = 'Register layout, NCR numbering (NCR-YYYY-NNN) and the starting wording of the policy, scope and objectives: FSCF practice, source to be confirmed';

export const QMS_DRAFT = {
  scope: 'The inspection, survey and reporting of fire doors, final exit doors, fire stopping, fire dampers, fire alarm, emergency lighting and fire extinguishers; fire door remedial repairs, ironmongery maintenance and fire door replacement / installation; and fire stopping works, carried out by FSCF Ireland Ltd from Copponagh, Bailieborough, Co. Cavan on its customers\' sites in Ireland.',
  exclusions: '',
  policy: [
    'FSCF Ireland Ltd inspects, repairs, replaces and installs fire doors and fire stopping so that the buildings our customers are responsible for are safe for the people in them.',
    'We are committed to:',
    '• doing the work to the standards, regulations, certification and manufacturers\' instructions that apply to it, and saying in every report which source each finding comes from;',
    '• meeting our customers\' requirements, keeping them informed, and dealing with every complaint openly and quickly;',
    '• using competent, trained people and certified products from approved suppliers and subcontractors;',
    '• recording our work so that every door, repair and material can be traced;',
    '• setting quality objectives each year, checking them, and continually improving our quality management system;',
    '• meeting the legal and other requirements that apply to us.',
    'This policy is explained to everyone who works for or on behalf of FSCF Ireland Ltd, is available to customers on request, and is reviewed at least once a year at the management review.',
  ].join('\n'),
  objectives: [
    { id: 'o1', text: 'Issue every inspection report to the customer within 5 working days of the visit ending', measure: 'Days from end of service to report sent', target: '100 % within 5 working days' },
    { id: 'o2', text: 'Acknowledge every customer complaint within 2 working days and close it within 30 days', measure: 'Complaint register (NCR-YYYY-NNN, type complaint)', target: '100 %', auto: 'complaints' },
    { id: 'o3', text: 'No repairs returned as faulty after FSCF remedial works', measure: 'Nonconformities found on our own repairs', target: '0 a year', auto: 'repairs' },
    { id: 'o4', text: 'Every corrective action checked to see that it worked before it is closed', measure: 'Closed NCRs with the check recorded', target: '100 %', auto: 'verified' },
    { id: 'o5', text: 'Ladder, van and tool checks done on time; every new starter through the onboarding programme', measure: 'Health & safety checks and onboarding records', target: '100 % on time' },
  ],
};

export const OBJ_STATUS = [['', 'Not reviewed yet'], ['track', 'On track'], ['behind', 'Behind'], ['met', 'Met'], ['missed', 'Not met']];

export const NCR_TYPES = [
  ['complaint', 'Customer complaint'],
  ['internal', 'Found by us (our own work)'],
  ['repair', 'Fault on our repair / install'],
  ['supplier', 'Supplier or product'],
  ['subcon', 'Subcontractor'],
  ['audit', 'Audit finding'],
  ['other', 'Other'],
];
export const NCR_STATUS = [['open', 'Open'], ['action', 'Action under way'], ['verify', 'Waiting to check it worked'], ['closed', 'Closed']];
export const NCR_SEV = [['minor', 'Minor'], ['major', 'Major']];
export const ncrType = (k) => NCR_TYPES.find((x) => x[0] === k)?.[1] || k || '';
export const ncrStatusName = (k) => NCR_STATUS.find((x) => x[0] === k)?.[1] || 'Open';
export const ncrRef = (year, n) => `NCR-${year}-${String(n).padStart(3, '0')}`;
export function nextNcrRef(list, year = new Date().getFullYear()) {
  const re = new RegExp(`^NCR-${year}-(\\d+)$`);
  const max = Math.max(0, ...list.map((x) => Number(re.exec(x.ref || '')?.[1]) || 0));
  return ncrRef(year, max + 1);
}
const dayMs = 86400000;
export const ncrAge = (x, now = Date.now()) => Math.floor(((x.closedAt ? new Date(x.closedAt).getTime() : now) - new Date(x.date || x.at).getTime()) / dayMs);
export const ncrLate = (x, today = new Date().toISOString().slice(0, 10)) => x.status !== 'closed' && !!x.actionDue && x.actionDue < today;

// live figures for the objectives the register can measure
export function ncrStats(list, year = new Date().getFullYear()) {
  const ys = list.filter((x) => String(x.date || x.at || '').startsWith(String(year)));
  const comp = ys.filter((x) => x.type === 'complaint');
  const compClosed30 = comp.filter((x) => x.status === 'closed' && ncrAge(x) <= 30).length;
  const compAck2 = comp.filter((x) => x.ackAt && (new Date(x.ackAt) - new Date(x.date)) / dayMs <= 4).length; // 2 working days ≈ 4 calendar days at most
  const closed = ys.filter((x) => x.status === 'closed');
  return {
    year, total: ys.length, open: ys.filter((x) => x.status !== 'closed').length, late: ys.filter((x) => ncrLate(x)).length,
    complaints: comp.length, compClosed30, compAck2,
    repairs: ys.filter((x) => x.type === 'repair').length,
    closed: closed.length, verified: closed.filter((x) => x.verify?.effective === 'yes').length,
  };
}
export function objAuto(o, st) {
  if (o.auto === 'complaints') return st.complaints ? `${st.year}: ${st.complaints} complaint${st.complaints === 1 ? '' : 's'} · ${st.compAck2} acknowledged within 2 working days · ${st.compClosed30} closed within 30 days` : `${st.year}: no complaints recorded`;
  if (o.auto === 'repairs') return `${st.year}: ${st.repairs} fault${st.repairs === 1 ? '' : 's'} recorded on our own repairs / installs`;
  if (o.auto === 'verified') return st.closed ? `${st.year}: ${st.verified} of ${st.closed} closed with the check recorded as worked` : `${st.year}: none closed yet`;
  return '';
}
// the wording the document revision is taken from (doccontrol fingerprint)
export const qmsSnap = (q) => [`SCOPE: ${q.scope || ''}`, ...(q.exclusions ? [`NOT INCLUDED: ${q.exclusions}`] : []),
  ...String(q.policy || '').split('\n').filter(Boolean).map((l) => `POLICY: ${l}`),
  ...(q.objectives || []).map((o) => `OBJECTIVE: ${o.text} | ${o.measure || ''} | ${o.target || ''} | ${o.who || ''} | ${o.due || ''}`)];

const INK = [30, 30, 30]; const ORANGE = [194, 103, 44]; const DARK = [35, 40, 45]; const GREY = [100, 100, 100];
const fmtD = (s) => { const t = String(s || '').slice(0, 10); const [y, m, d] = t.split('-'); return y && m && d ? `${d}/${m}/${y}` : t; };
const FOOT = 'FSCF IRELAND LTD · COPPONAGH, BAILIEBOROUGH, CO. CAVAN, A82 YK46';
function head(doc, title, sub, W, M) {
  doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.setTextColor(...ORANGE); doc.text('FSCF IRELAND LTD', M, 20);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.4); doc.setTextColor(...GREY); doc.text('Fire Door Inspection · Remedial Repair · Fire Stopping · Installation', M, 26);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(...INK); doc.text(title, M, 34);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...GREY); if (sub) doc.text(sub, M, 39);
  doc.setDrawColor(...ORANGE); doc.setLineWidth(0.6); doc.line(M, 42, W - M, 42);
  return 48;
}
function feet(doc, label, W, H) {
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4); doc.setTextColor(...GREY); doc.text(`${FOOT} · ${label} · PAGE ${i} OF ${n}`, W / 2, H - 6, { align: 'center' }); }
}
const T = { fontSize: 8.6, cellPadding: 1.7, textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15, valign: 'top' };
const sigCell = (doc, list) => (d) => {
  if (d.section !== 'body' || d.column.index !== 2) return;
  const s = list[d.row.index]; if (!s?.sig?.data) return;
  const h = d.cell.height - 3; const w = Math.min(d.cell.width - 3, (h * (s.sig.w || 3)) / (s.sig.h || 1));
  try { doc.addImage(s.sig.data, 'PNG', d.cell.x + 1.5, d.cell.y + 1.5, w, h); } catch { /* bad image */ }
};

// Quality policy, scope and objectives (FSCF-QMS-01)
export async function qmsPdf(q, stats) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const H = 297; const M = 16; const CW = W - 2 * M;
  let y = head(doc, 'Quality policy, scope and objectives', q.approved ? `Approved by ${q.approved.name} on ${fmtD(q.approved.at)}` : 'Draft: not approved yet', W, M);
  const need = (h) => { if (y + h > H - 18) { doc.addPage(); y = 20; } };
  const h2 = (t) => { need(14); doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...ORANGE); doc.text(t, M, y); y += 5.5; };
  const para = (t, z = 9.4) => { doc.setFont('helvetica', 'normal'); doc.setFontSize(z); doc.setTextColor(...INK); for (const ln of doc.splitTextToSize(t, CW)) { need(5); doc.text(ln, M, y); y += 4.6; } y += 1.5; };
  const ref = (t) => { doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4); doc.setTextColor(...GREY); for (const ln of doc.splitTextToSize(doc.asWritten('Ref: ' + t), CW)) { need(4); doc.text(ln, M, y); y += 3.3; } y += 3; };
  h2('1. Scope of the quality management system');
  para(q.scope || '');
  if (q.exclusions) para('Not included: ' + q.exclusions);
  ref(QREF.scope);
  h2('2. Quality policy');
  String(q.policy || '').split('\n').filter((l) => l.trim()).forEach((l) => para(l));
  ref(QREF.policy);
  h2('3. Quality objectives');
  doc.autoTable({
    startY: y, margin: { left: M, right: M }, theme: 'grid', rowPageBreak: 'avoid',
    head: [['No.', 'Objective', 'How it is measured', 'Target', 'Who / by when', 'Status / result']],
    body: (q.objectives || []).map((o, i) => [String(i + 1), o.text, o.measure || '', o.target || '', [o.who, o.due && fmtD(o.due)].filter(Boolean).join(' · '),
      [OBJ_STATUS.find((s) => s[0] === (o.status || ''))?.[1], o.result, stats ? objAuto(o, stats) : ''].filter(Boolean).join(' · ')]),
    styles: { ...T, fontSize: 8 }, headStyles: { fillColor: DARK, textColor: 255 }, columnStyles: { 0: { cellWidth: 9 }, 1: { cellWidth: 48 }, 3: { cellWidth: 22 }, 4: { cellWidth: 24 } },
  });
  y = doc.lastAutoTable.finalY + 3;
  ref(QREF.obj);
  need(36);
  h2('Approved');
  const sg = q.approved ? [{ role: 'Director', name: q.approved.name, at: q.approved.at, sig: q.approved.sig }] : [{ role: 'Director', name: '', at: '' }];
  doc.autoTable({
    startY: y, margin: { left: M, right: M }, theme: 'grid', head: [['', 'Name', 'Signature', 'Date']],
    body: sg.map((s) => [s.role, s.name || '', '', fmtD(s.at)]),
    styles: { ...T, minCellHeight: 16, valign: 'middle' }, headStyles: { fillColor: DARK, textColor: 255, minCellHeight: 6 },
    columnStyles: { 0: { cellWidth: 30, fontStyle: 'bold' }, 2: { cellWidth: 60 }, 3: { cellWidth: 26 } }, didDrawCell: sigCell(doc, sg),
  });
  y = doc.lastAutoTable.finalY + 5;
  ref(QMS_PRACTICE);
  feet(doc, 'QUALITY POLICY', W, H);
  stampDoc(doc, 'qms-policy');
  return doc.output('blob');
}

const NCR_ROWS = (x) => [
  ['Reference', x.ref], ['Type', ncrType(x.type)], ['Date raised', fmtD(x.date)], ['Raised by', x.raisedBy || ''],
  ...(x.type === 'complaint' ? [['Customer', x.customer || ''], ['Complaint acknowledged', fmtD(x.ackAt)]] : []),
  ...(x.site ? [['Site', x.site]] : []), ...(x.door ? [['Door / item', x.door]] : []), ...(x.supplier ? [['Supplier / subcontractor', x.supplier]] : []),
  ['Severity', NCR_SEV.find((s) => s[0] === x.severity)?.[1] || ''],
];
// one NCR / complaint record (FSCF-QMS-02)
export async function ncrPdf(x, photos = []) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const H = 297; const M = 16; const CW = W - 2 * M;
  let y = head(doc, x.type === 'complaint' ? 'Customer complaint and corrective action' : 'Nonconformity and corrective action', `${x.ref} · ${ncrStatusName(x.status)}`, W, M);
  const need = (h) => { if (y + h > H - 18) { doc.addPage(); y = 20; } };
  const tbl = (title, rows) => {
    need(18);
    doc.autoTable({ startY: y, margin: { left: M, right: M }, theme: 'grid', rowPageBreak: 'avoid', head: [[{ content: title, colSpan: 2 }]], body: rows,
      styles: T, headStyles: { fillColor: DARK, textColor: 255 }, columnStyles: { 0: { cellWidth: 52, fontStyle: 'bold', fillColor: [250, 226, 208] } } });
    y = doc.lastAutoTable.finalY + 4;
  };
  tbl('1. Details', NCR_ROWS(x));
  tbl('2. What happened', [['Description', x.what || ''], ['Requirement not met', x.req || '']]);
  tbl('3. Put right now (correction)', [['Correction', x.correction || ''], ['Done by / date', [x.correctionBy, fmtD(x.correctionAt)].filter(Boolean).join(' · ')]]);
  tbl('4. Why it happened (root cause)', [['Root cause', x.cause || ''], ['Could it happen elsewhere?', x.elsewhere || '']]);
  tbl('5. Stop it happening again (corrective action)', [['Corrective action', x.action || ''], ['Who', x.actionBy || ''], ['By when', fmtD(x.actionDue)], ['Done on', fmtD(x.actionDone)],
    ['Changes to documents / RAMS / checklists', x.docChange || ''], ['Risks or opportunities to update', x.risk || '']]);
  const v = x.verify || {};
  tbl('6. Check it worked (effectiveness)', [['Checked on', fmtD(v.at)], ['Checked by', v.by || ''], ['Did it work?', v.effective === 'yes' ? 'Yes' : v.effective === 'no' ? 'No: further action needed' : ''], ['How it was checked', v.note || ''],
    ['Closed', x.closedAt ? `${fmtD(x.closedAt)}${x.closedBy ? ' · ' + x.closedBy : ''}` : 'Not closed']]);
  if (photos.length) {
    need(20); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...ORANGE); doc.text('Photos', M, y); y += 4;
    const pw = (CW - 6) / 2; let col = 0; let rowH = 0;
    for (const p of photos) {
      const h = Math.min(70, (pw * p.h) / p.w); const w = (h * p.w) / p.h;
      if (col === 0) need(h + 4);
      try { doc.addImage(p.data, 'JPEG', M + col * (pw + 6), y, w, h, undefined, 'FAST'); } catch { /* bad image */ }
      rowH = Math.max(rowH, h); col = (col + 1) % 2; if (col === 0) { y += rowH + 4; rowH = 0; }
    }
    if (col) y += rowH + 4;
  }
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4); doc.setTextColor(...GREY);
  for (const ln of doc.splitTextToSize(doc.asWritten(`Ref: ${x.type === 'complaint' ? QREF.complaint : QREF.ncr}; ${QREF.output}${['supplier', 'subcon'].includes(x.type) ? '; ' + QREF.supplier : ''}. ${QMS_PRACTICE}.`), CW)) { need(4); doc.text(ln, M, y); y += 3.3; }
  feet(doc, x.ref, W, H);
  stampDoc(doc, 'qms-ncr', x.docCtl);
  return doc.output('blob');
}

// the register, newest first (FSCF-QMS-03)
export async function ncrRegisterPdf(list) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  capsPdf(doc);
  const W = 297; const H = 210; const M = 12;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(...ORANGE); doc.text('FSCF IRELAND LTD', M, 16);
  doc.setFontSize(12); doc.setTextColor(...INK); doc.text('Nonconformity, complaints and corrective action register', M, 23);
  doc.autoTable({
    startY: 28, margin: { left: M, right: M }, theme: 'grid',
    head: [['Ref', 'Date', 'Type', 'Site / customer / supplier', 'What happened', 'Root cause', 'Corrective action', 'Who / by when', 'Worked?', 'Status']],
    body: list.map((x) => [x.ref, fmtD(x.date), ncrType(x.type), [x.site, x.customer, x.supplier].filter(Boolean).join(' · '), x.what || '', x.cause || '', x.action || '',
      [x.actionBy, x.actionDue && fmtD(x.actionDue)].filter(Boolean).join(' · '), x.verify?.effective === 'yes' ? 'Yes' : x.verify?.effective === 'no' ? 'No' : '', `${ncrStatusName(x.status)}${x.closedAt ? ' ' + fmtD(x.closedAt) : ''}`]),
    styles: { ...T, fontSize: 7.4, cellPadding: 1.3 }, headStyles: { fillColor: DARK, textColor: 255 },
    columnStyles: { 0: { cellWidth: 22 }, 1: { cellWidth: 17 }, 4: { cellWidth: 50 }, 5: { cellWidth: 38 }, 6: { cellWidth: 42 }, 8: { cellWidth: 14 } },
  });
  let y = doc.lastAutoTable.finalY + 5;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4); doc.setTextColor(...GREY);
  for (const ln of doc.splitTextToSize(doc.asWritten(`Ref: ${QREF.ncr}; ${QREF.complaint}; ${QREF.records}. ${QMS_PRACTICE}.`), W - 2 * M)) { doc.text(ln, M, y); y += 3.4; }
  feet(doc, 'NCR REGISTER', W, H);
  stampDoc(doc, 'qms-ncrreg');
  return doc.output('blob');
}
