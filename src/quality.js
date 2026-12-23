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
export const TBC = ' (clause number to be confirmed against the standard)';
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

// ---------- Customer feedback (owner, 23 Dec 2026: "do the customer feedback and approved supplier list next") ----------
// Settings rows kind 'feedback' (ref FB-YYYY-NNN), one per answer received. The questions and the 1–5 scale are
// FSCF practice (source to be confirmed); the requirement to monitor customers' perception is ISO 9001 9.1.2 (to be confirmed).
export const FB_QS = [
  ['quality', 'Quality of the work'],
  ['comms', 'Communication and keeping you informed'],
  ['time', 'Turning up and finishing when agreed'],
  ['report', 'Clear reports and paperwork'],
  ['site', 'Tidy, safe and respectful on site'],
  ['value', 'Value for money'],
  ['overall', 'Overall'],
];
export const FB_SCALE = [['5', '5 Very good'], ['4', '4 Good'], ['3', '3 OK'], ['2', '2 Poor'], ['1', '1 Very poor'], ['', 'No answer']];
export const FB_VIA = ['Email', 'Phone', 'In person', 'Customer portal', 'Paper form', 'Other'];
export const FB_PRACTICE = 'Feedback questions, 1–5 scale and "2 or less = look at it as a complaint": FSCF practice, source to be confirmed';
export const nextFbRef = (list, year = new Date().getFullYear()) => {
  const re = new RegExp(`^FB-${year}-(\\d+)$`);
  return `FB-${year}-${String(Math.max(0, ...list.map((x) => Number(re.exec(x.ref || '')?.[1]) || 0)) + 1).padStart(3, '0')}`;
};
export const fbScores = (x) => FB_QS.map(([k]) => Number(x.scores?.[k]) || 0).filter(Boolean);
export const fbAvg = (x) => { const s = fbScores(x); return s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0; };
export const fbLow = (x) => FB_QS.some(([k]) => { const v = Number(x.scores?.[k]); return v && v <= 2; });
export function fbStats(list, year = new Date().getFullYear()) {
  const ys = list.filter((x) => String(x.date || '').startsWith(String(year)));
  const per = FB_QS.map(([k, l]) => { const v = ys.map((x) => Number(x.scores?.[k])).filter(Boolean); return [k, l, v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0, v.length]; });
  const rec = ys.filter((x) => x.recommend);
  return { year, n: ys.length, per, overall: per.find((p) => p[0] === 'overall')?.[2] || 0, low: ys.filter(fbLow).length, recYes: rec.filter((x) => x.recommend === 'yes').length, recN: rec.length };
}
export function fbEmail(site, name) {
  const lines = [
    `Dear ${name || 'Sir / Madam'},`, '',
    `Thank you for using FSCF Ireland Ltd${site ? ' at ' + site : ''}. We would be grateful if you could take a minute to tell us how we did, so that we can keep improving.`, '',
    'Please score each line from 1 to 5 (5 = very good, 1 = very poor) and reply to this email:', '',
    ...FB_QS.map(([, l]) => `${l}: `), '',
    'Would you recommend FSCF Ireland Ltd to others (yes / no)? ', '',
    'Anything we could do better? ', '', '',
    'Kind regards,', 'FSCF Ireland Ltd',
  ];
  return { subject: `How did we do?${site ? ' ' + site + ' –' : ''} FSCF Ireland Ltd`, body: lines.join('\n') };
}

// ---------- Approved suppliers and subcontractors ----------
// One settings row per supplier / subcontractor approved (id 'apv-<supplier or payee id>' or 'apv-own-<uid>'), kind
// 'approval', with its reviews in the row. Approval criteria, the yearly review and the 1–5 scores: FSCF practice, source
// to be confirmed; the requirement is ISO 9001 8.4 (to be confirmed).
export const APV_STATUS = [['pending', 'Not assessed yet'], ['approved', 'Approved'], ['conditional', 'Approved with conditions'], ['removed', 'Not approved / removed']];
export const apvStatusName = (k) => APV_STATUS.find((x) => x[0] === k)?.[1] || 'Not assessed yet';
export const APV_CHECKS = {
  supplier: [['certs', 'Products third-party certified for fire use (e.g. Certifire CF number, DoP / CE, test evidence) where needed'], ['docs', 'Data sheets and certificates supplied with the products'], ['track', 'Good record: right goods, on time, faults put right']],
  subcontractor: [['ins', 'Public liability (and employer\'s liability if they employ anyone) insurance seen, in date'], ['tax', 'Tax clearance / RCT set up'], ['safe', 'Safe Pass and the training needed for the work (e.g. manual handling)'], ['comp', 'Competent for the work: experience, qualifications or scheme membership'], ['rams', 'Works to FSCF RAMS and method statements'], ['track', 'Good record: quality, timekeeping, faults put right']],
};
export const APV_SCORES = [['quality', 'Quality'], ['delivery', 'On time'], ['comms', 'Communication'], ['docs', 'Paperwork / certificates']];
export const APV_PRACTICE = 'Approval checks, the yearly review and the 1–5 scores: FSCF practice, source to be confirmed';
const addYear = (d) => { if (!d) return ''; const t = new Date(String(d).slice(0, 10) + 'T12:00:00'); t.setFullYear(t.getFullYear() + 1); return t.toISOString().slice(0, 10); };
export const apvLastReview = (a) => [...(a.reviews || [])].sort((x, y) => String(y.at).localeCompare(String(x.at)))[0] || null;
export const apvDue = (a) => (a.status === 'removed' || a.status === 'pending' ? '' : a.reviewDue || addYear(apvLastReview(a)?.at || a.approvedAt));
export const apvNextDue = addYear;

const fmtA = (v) => (v ? v.toFixed(1) : '–');
// customer feedback summary (FSCF-QMS-04)
export async function feedbackPdf(list, year) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  capsPdf(doc);
  const W = 297; const H = 210; const M = 12;
  const st = fbStats(list, year);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(...ORANGE); doc.text('FSCF IRELAND LTD', M, 16);
  doc.setFontSize(12); doc.setTextColor(...INK); doc.text(`Customer feedback ${year}`, M, 23);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...GREY);
  doc.text(`${st.n} answer${st.n === 1 ? '' : 's'} · overall average ${fmtA(st.overall)} of 5 · ${st.low} with a score of 2 or less${st.recN ? ` · would recommend: ${st.recYes} of ${st.recN}` : ''}`, M, 28);
  doc.autoTable({ startY: 32, margin: { left: M, right: M }, theme: 'grid', head: [['Question', 'Average (1–5)', 'Answers']], body: st.per.map(([, l, a, n]) => [l, fmtA(a), String(n)]),
    styles: { ...T, fontSize: 8 }, headStyles: { fillColor: DARK, textColor: 255 }, tableWidth: 140 });
  const ys = list.filter((x) => String(x.date || '').startsWith(String(year)));
  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 5, margin: { left: M, right: M }, theme: 'grid',
    head: [['Ref', 'Date', 'Customer / site', 'How', ...FB_QS.map(([, l]) => l.split(' ')[0]), 'Rec.', 'Comments', 'Follow-up']],
    body: ys.map((x) => [x.ref, fmtD(x.date), [x.customer, x.site].filter(Boolean).join(' · '), x.via || '', ...FB_QS.map(([k]) => x.scores?.[k] || ''), x.recommend === 'yes' ? 'Yes' : x.recommend === 'no' ? 'No' : '', x.comments || '', [x.followUp, x.ncrRef].filter(Boolean).join(' · ')]),
    styles: { ...T, fontSize: 7.2, cellPadding: 1.2 }, headStyles: { fillColor: DARK, textColor: 255, fontSize: 6.8 },
    columnStyles: { 0: { cellWidth: 20 }, 1: { cellWidth: 17 }, 2: { cellWidth: 38 }, 12: { cellWidth: 50 }, 13: { cellWidth: 34 } },
  });
  let y = doc.lastAutoTable.finalY + 5;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4); doc.setTextColor(...GREY);
  for (const ln of doc.splitTextToSize(doc.asWritten(`Ref: ISO 9001:2015, 9.1.2 Customer satisfaction${TBC}. ${FB_PRACTICE}.`), W - 2 * M)) { doc.text(ln, M, y); y += 3.4; }
  feet(doc, 'CUSTOMER FEEDBACK', W, H);
  stampDoc(doc, 'qms-fb');
  return doc.output('blob');
}
// approved supplier and subcontractor list (FSCF-QMS-05)
export async function approvedListPdf(rows) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  capsPdf(doc);
  const W = 297; const H = 210; const M = 12;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(...ORANGE); doc.text('FSCF IRELAND LTD', M, 16);
  doc.setFontSize(12); doc.setTextColor(...INK); doc.text('Approved suppliers and subcontractors', M, 23);
  doc.autoTable({
    startY: 28, margin: { left: M, right: M }, theme: 'grid',
    head: [['Name', 'Type', 'Supplies / does', 'Status', 'Approved', 'Checks', 'Last review', 'Scores', 'NCRs (12 months)', 'Review due']],
    body: rows.map(({ a, ncrs }) => { const r = apvLastReview(a); const ck = APV_CHECKS[a.type === 'subcontractor' ? 'subcontractor' : 'supplier'];
      return [a.name, a.type === 'subcontractor' ? 'Subcontractor' : 'Supplier', a.scope || '', apvStatusName(a.status) + (a.conditions ? ': ' + a.conditions : ''),
        a.approvedAt ? `${fmtD(a.approvedAt)}${a.approvedBy ? ' · ' + a.approvedBy : ''}` : '', `${ck.filter(([k]) => a.checks?.[k]).length} of ${ck.length}${a.evidence ? ' · ' + a.evidence : ''}`,
        r ? `${fmtD(r.at)} · ${r.result === 'keep' ? 'kept' : r.result === 'conditions' ? 'with conditions' : r.result === 'remove' ? 'removed' : ''}` : '',
        r ? APV_SCORES.map(([k, l]) => (r.scores?.[k] ? `${l} ${r.scores[k]}` : '')).filter(Boolean).join(', ') : '', String(ncrs), fmtD(apvDue(a))]; }),
    styles: { ...T, fontSize: 7.4, cellPadding: 1.3 }, headStyles: { fillColor: DARK, textColor: 255 },
    columnStyles: { 0: { cellWidth: 38 }, 2: { cellWidth: 40 }, 5: { cellWidth: 44 }, 7: { cellWidth: 30 } },
  });
  let y = doc.lastAutoTable.finalY + 5;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4); doc.setTextColor(...GREY);
  for (const ln of doc.splitTextToSize(doc.asWritten(`Ref: ${QREF.supplier}. ${APV_PRACTICE}.`), W - 2 * M)) { doc.text(ln, M, y); y += 3.4; }
  feet(doc, 'APPROVED SUPPLIERS', W, H);
  stampDoc(doc, 'qms-apv');
  return doc.output('blob');
}

// ---------- Training matrix (owner, 23 Dec 2026: "do everything on ISO list") ----------
// Settings rows kind 'trainRec' {person, skill, date, expiry, cert, note}, one per course / card held. The skill list and
// the 60-day warning are FSCF practice (source to be confirmed); the requirement is ISO 9001 7.2 Competence (to be confirmed).
export const TRAIN_SKILLS = [
  ['safepass', 'Safe Pass'], ['cscs', 'CSCS card(s)'], ['mh', 'Manual handling'], ['wah', 'Working at height / ladders'], ['aw', 'Abrasive wheels'],
  ['fa', 'First aid'], ['dipfd', 'FDIS Diploma in Fire Doors (DipFD)'], ['fdinst', 'Fire door installation / maintenance training'], ['fstop', 'Fire stopping training'],
  ['asp', 'Aspergillus / dust control toolbox talk'], ['asb', 'Asbestos awareness'], ['onb', 'FSCF onboarding programme'], ['drive', 'Driving licence (van)'], ['other', 'Other'],
];
export const skillName = (k, own) => (k === 'other' ? own || 'Other' : TRAIN_SKILLS.find((s) => s[0] === k)?.[1] || k);
export const TRAIN_WARN = 60;
export const TRAIN_PRACTICE = 'Training list and the 60-day expiry warning: FSCF practice, source to be confirmed';
export function trainStatus(r, today = new Date().toISOString().slice(0, 10)) {
  if (!r.expiry) return 'ok';
  if (r.expiry < today) return 'expired';
  const d = (new Date(r.expiry) - new Date(today)) / 86400000;
  return d <= TRAIN_WARN ? 'due' : 'ok';
}
export async function trainingPdf(people, skills, cell) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  capsPdf(doc);
  const W = 297; const H = 210; const M = 10;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(...ORANGE); doc.text('FSCF IRELAND LTD', M, 16);
  doc.setFontSize(12); doc.setTextColor(...INK); doc.text('Training and competence matrix', M, 23);
  const tone = { ok: [214, 238, 216], due: [255, 236, 200], expired: [248, 210, 205] };
  doc.autoTable({
    startY: 28, margin: { left: M, right: M }, theme: 'grid', head: [['Person', ...skills.map((s) => s[1])]],
    body: people.map((p) => [p, ...skills.map((s) => { const r = cell(p, s[0]); return r ? `${fmtD(r.date)}${r.expiry ? '\nexp ' + fmtD(r.expiry) : ''}` : ''; })]),
    styles: { ...T, fontSize: 6.6, cellPadding: 1, halign: 'center' }, headStyles: { fillColor: DARK, textColor: 255, fontSize: 6.2 }, columnStyles: { 0: { halign: 'left', cellWidth: 30, fontStyle: 'bold' } },
    didParseCell: (d) => { if (d.section !== 'body' || d.column.index === 0) return; const r = cell(people[d.row.index], skills[d.column.index - 1][0]); if (r) d.cell.styles.fillColor = tone[trainStatus(r)]; },
  });
  let y = doc.lastAutoTable.finalY + 5;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4); doc.setTextColor(...GREY);
  for (const ln of doc.splitTextToSize(doc.asWritten(`Green = in date; orange = expires within ${TRAIN_WARN} days; red = expired; blank = not held. Ref: ISO 9001:2015, 7.2 Competence${TBC}. ${TRAIN_PRACTICE}.`), W - 2 * M)) { doc.text(ln, M, y); y += 3.4; }
  feet(doc, 'TRAINING MATRIX', W, H);
  stampDoc(doc, 'qms-train');
  return doc.output('blob');
}

// ---------- Risks and opportunities register ----------
// Settings rows kind 'qrisk' (ref RO-NNN). Score = likelihood × impact (1–5 each); the scale and the starting list are FSCF
// practice (source to be confirmed). ISO 9001 4.1 / 4.2 (context, interested parties) and 6.1 (to be confirmed).
export const RISK_PRACTICE = 'Likelihood × impact scoring (1–5) and the starting list: FSCF practice, source to be confirmed; review the starting list and delete what does not apply';
export const RISK_STARTERS = [
  ['risk', 'People', 'FSCF depends on one director: illness or absence stops inspections, reports and quotes', 3, 5, 'Train an operative to inspect; keep the app and records backed up so someone else can carry on'],
  ['risk', 'Products', 'A product fitted is not certified for the door (wrong seal, hinge or closer)', 3, 4, 'Buy from approved suppliers only; check the CF number / data sheet before fitting; materials list per door'],
  ['risk', 'Subcontractors', 'Subcontractor work is not to the standard or the RAMS', 3, 4, 'Approve subcontractors, give them the RAMS, inspect their work before sign-off'],
  ['risk', 'Records', 'Inspection records or photos lost (phone lost, data not backed up)', 2, 5, 'Online sync and daily Drive backup; check the backup light'],
  ['risk', 'Money', 'Late payment by customers affects cash flow', 3, 3, 'Chase overdue invoices from the Business page; statements of account'],
  ['risk', 'Law', 'A change in standards or regulations (e.g. new BS 8214 edition) is missed', 2, 4, 'Keep the technical library up to date; check checklists cite the right edition'],
  ['opp', 'Growth', 'ISO 9001 certification opens public-sector and main-contractor tenders', 3, 4, 'Finish the quality system; book the certification audit'],
  ['opp', 'Customers', 'Customer portal and door logbooks set FSCF apart from competitors', 3, 3, 'Offer portal access to every customer'],
];
export const riskScore = (x) => (Number(x.like) || 0) * (Number(x.impact) || 0);
export const riskBand = (s) => (s >= 15 ? 'high' : s >= 8 ? 'medium' : 'low');
export async function riskPdf(list) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  capsPdf(doc);
  const W = 297; const H = 210; const M = 12;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(...ORANGE); doc.text('FSCF IRELAND LTD', M, 16);
  doc.setFontSize(12); doc.setTextColor(...INK); doc.text('Risks and opportunities register', M, 23);
  const tone = { high: [248, 210, 205], medium: [255, 236, 200], low: [214, 238, 216] };
  doc.autoTable({
    startY: 28, margin: { left: M, right: M }, theme: 'grid',
    head: [['Ref', 'Risk / opp.', 'Area', 'Description', 'L', 'I', 'Score', 'Action', 'Who / by when', 'Status', 'Reviewed']],
    body: list.map((x) => [x.ref, x.type === 'opp' ? 'Opportunity' : 'Risk', x.area || '', x.text || '', String(x.like || ''), String(x.impact || ''), String(riskScore(x) || ''), x.action || '', [x.who, x.due && fmtD(x.due)].filter(Boolean).join(' · '), x.status === 'done' ? 'Done' : x.status === 'closed' ? 'Closed' : 'Open', fmtD(x.reviewedAt)]),
    styles: { ...T, fontSize: 7.4, cellPadding: 1.3 }, headStyles: { fillColor: DARK, textColor: 255 },
    columnStyles: { 0: { cellWidth: 14 }, 3: { cellWidth: 66 }, 4: { cellWidth: 7 }, 5: { cellWidth: 7 }, 6: { cellWidth: 12 }, 7: { cellWidth: 62 } },
    didParseCell: (d) => { if (d.section === 'body' && d.column.index === 6) d.cell.styles.fillColor = tone[riskBand(riskScore(list[d.row.index]))]; },
  });
  let y = doc.lastAutoTable.finalY + 5;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4); doc.setTextColor(...GREY);
  for (const ln of doc.splitTextToSize(doc.asWritten(`L = likelihood, I = impact (1 low – 5 high); score 15+ high, 8–14 medium. Ref: ISO 9001:2015, 4.1 Context of the organization, 4.2 Interested parties, 6.1 Actions to address risks and opportunities${TBC}. ${RISK_PRACTICE}.`), W - 2 * M)) { doc.text(ln, M, y); y += 3.4; }
  feet(doc, 'RISKS AND OPPORTUNITIES', W, H);
  stampDoc(doc, 'qms-risk');
  return doc.output('blob');
}

// ---------- Internal audit ----------
// Settings rows kind 'qaudit' (ref IA-YYYY-NN). The checklist below asks whether the app's records show each part of the
// system working; clause numbers are ISO 9001:2015 as commonly numbered, to be confirmed against the standard. Who may audit
// (impartiality: an auditor should not audit their own work) is to be confirmed: a sole director may need an outside auditor.
export const AUDIT_ITEMS = [
  ['a1', 'Policy and objectives', 'Quality policy approved, signed and explained to everyone working for FSCF', '5.2'],
  ['a2', 'Policy and objectives', 'Quality objectives have targets and have been reviewed this year', '6.2'],
  ['a3', 'Risks', 'Risks and opportunities register reviewed in the last 12 months; actions done', '6.1'],
  ['a4', 'Documents', 'Document control register up to date; PDFs show the current revision', '7.5'],
  ['a5', 'People', 'Training matrix up to date; nothing expired; new starters through onboarding', '7.2'],
  ['a6', 'Equipment', 'Tools, ladder and van checks done on time; measuring tools checked', '7.1.5'],
  ['a7', 'Suppliers', 'Suppliers and subcontractors used are approved; yearly reviews done', '8.4'],
  ['a8', 'Work', 'A sample of visits has a signed RAMS, completed checklists, photos and a report issued', '8.1, 8.5'],
  ['a9', 'Work', 'Repairs signed off and checked before the job is closed', '8.6'],
  ['a10', 'Work', 'Materials traced to certified products (codes, CF numbers) on a sample of doors', '8.5.2'],
  ['a11', 'Customers', 'Customer feedback asked for and recorded; low scores followed up', '9.1.2'],
  ['a12', 'Improvement', 'Nonconformities and complaints recorded, causes found, actions checked as working and closed', '10.2'],
  ['a13', 'Improvement', 'Last management review held and its actions done', '9.3'],
];
export const AUDIT_RES = [['', 'Not checked'], ['ok', 'Conforms'], ['obs', 'Observation'], ['minor', 'Minor nonconformity'], ['major', 'Major nonconformity'], ['na', 'N/A']];
export const AUDIT_PRACTICE = 'Audit checklist wording and the results scale: FSCF practice, source to be confirmed. Who may audit (impartiality) to be confirmed against the standard';
export async function auditPdf(x) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const H = 297; const M = 14; const CW = W - 2 * M;
  let y = head(doc, 'Internal audit report', `${x.ref} · ${fmtD(x.date)} · auditor ${x.auditor || ''}`, W, M);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...INK);
  if (x.scope) { for (const ln of doc.splitTextToSize('Scope: ' + x.scope, CW)) { doc.text(ln, M, y); y += 4.4; } y += 2; }
  doc.autoTable({
    startY: y, margin: { left: M, right: M }, theme: 'grid', head: [['No.', 'Area', 'What was checked', 'Clause', 'Result', 'Evidence / finding']],
    body: AUDIT_ITEMS.map(([k, a, q, c], i) => { const r = x.items?.[k] || {}; return [String(i + 1), a, q, c, AUDIT_RES.find((z) => z[0] === (r.res || ''))?.[1] || '', [r.ev, r.ncrRef].filter(Boolean).join(' · ')]; }),
    styles: { ...T, fontSize: 7.6, cellPadding: 1.3 }, headStyles: { fillColor: DARK, textColor: 255 }, columnStyles: { 0: { cellWidth: 8 }, 1: { cellWidth: 22 }, 2: { cellWidth: 56 }, 3: { cellWidth: 16 }, 4: { cellWidth: 24 } },
  });
  y = doc.lastAutoTable.finalY + 5;
  const need = (h) => { if (y + h > H - 18) { doc.addPage(); y = 20; } };
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...INK);
  if (x.summary) { need(10); for (const ln of doc.splitTextToSize('Summary: ' + x.summary, CW)) { need(5); doc.text(ln, M, y); y += 4.4; } y += 3; }
  const sg = x.signed ? [x.signed] : [];
  if (sg.length) { need(30); doc.autoTable({ startY: y, margin: { left: M, right: M }, theme: 'grid', head: [['', 'Name', 'Signature', 'Date']], body: sg.map((s) => ['Auditor', s.name || '', '', fmtD(s.at)]),
    styles: { ...T, minCellHeight: 16, valign: 'middle' }, headStyles: { fillColor: DARK, textColor: 255, minCellHeight: 6 }, columnStyles: { 0: { cellWidth: 30, fontStyle: 'bold' }, 2: { cellWidth: 60 }, 3: { cellWidth: 26 } }, didDrawCell: sigCell(doc, sg) });
  y = doc.lastAutoTable.finalY + 4; }
  need(12); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4); doc.setTextColor(...GREY);
  for (const ln of doc.splitTextToSize(doc.asWritten(`Clause numbers: ISO 9001:2015${TBC}. Ref: ISO 9001:2015, 9.2 Internal audit${TBC}. ${AUDIT_PRACTICE}.`), CW)) { need(4); doc.text(ln, M, y); y += 3.3; }
  feet(doc, x.ref, W, H);
  stampDoc(doc, 'qms-audit', x.docCtl);
  return doc.output('blob');
}

// ---------- Management review ----------
// Settings rows kind 'qmr' (ref MR-YYYY-NN). Inputs follow the list ISO 9001 9.3.2 is commonly read to require (to be confirmed);
// the app fills in what it knows from the other registers when the review is started (kept as a snapshot).
export const MR_INPUTS = [
  ['prev', 'Actions from the last review'],
  ['changes', 'Changes affecting the business (customers, law, standards, people)'],
  ['feedback', 'Customer feedback and complaints'],
  ['objectives', 'Quality objectives: how far met'],
  ['work', 'How the work went: inspections, repairs, reports, rework'],
  ['ncr', 'Nonconformities and corrective actions'],
  ['audit', 'Internal audit results'],
  ['suppliers', 'Suppliers and subcontractors'],
  ['resources', 'People, training, tools and equipment'],
  ['risks', 'Risks and opportunities: are the actions working?'],
  ['improve', 'Ideas for improvement'],
];
export const MR_PRACTICE = 'Review agenda layout: FSCF practice, source to be confirmed';
export async function reviewPdf(x) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const H = 297; const M = 14; const CW = W - 2 * M;
  let y = head(doc, 'Management review', `${x.ref} · ${fmtD(x.date)}${x.attendees ? ' · ' + x.attendees : ''}`, W, M);
  doc.autoTable({
    startY: y, margin: { left: M, right: M }, theme: 'grid', rowPageBreak: 'avoid', head: [['Input', 'From the records', 'Discussed / decided']],
    body: MR_INPUTS.map(([k, l]) => [l, x.auto?.[k] || '', x.notes?.[k] || '']),
    styles: { ...T, fontSize: 7.8, cellPadding: 1.4 }, headStyles: { fillColor: DARK, textColor: 255 }, columnStyles: { 0: { cellWidth: 40, fontStyle: 'bold' }, 1: { cellWidth: 62 } },
  });
  y = doc.lastAutoTable.finalY + 5;
  const need = (h) => { if (y + h > H - 18) { doc.addPage(); y = 20; } };
  doc.autoTable({
    startY: y, margin: { left: M, right: M }, theme: 'grid', head: [[{ content: 'Outputs', colSpan: 2 }]],
    body: [['Improvements decided', x.outImprove || ''], ['Changes to the quality system', x.outChanges || ''], ['Resources needed', x.outResources || '']],
    styles: { ...T, fontSize: 8 }, headStyles: { fillColor: DARK, textColor: 255 }, columnStyles: { 0: { cellWidth: 48, fontStyle: 'bold', fillColor: [250, 226, 208] } },
  });
  y = doc.lastAutoTable.finalY + 4;
  if ((x.actions || []).length) { need(16); doc.autoTable({ startY: y, margin: { left: M, right: M }, theme: 'grid', head: [['Action', 'Who', 'By when', 'Done']], body: x.actions.map((a) => [a.text, a.who || '', fmtD(a.due), a.done ? fmtD(a.done) : '']), styles: { ...T, fontSize: 8 }, headStyles: { fillColor: DARK, textColor: 255 } }); y = doc.lastAutoTable.finalY + 4; }
  const sg = x.signed ? [x.signed] : [];
  if (sg.length) { need(30); doc.autoTable({ startY: y, margin: { left: M, right: M }, theme: 'grid', head: [['', 'Name', 'Signature', 'Date']], body: sg.map((s) => ['Director', s.name || '', '', fmtD(s.at)]),
    styles: { ...T, minCellHeight: 16, valign: 'middle' }, headStyles: { fillColor: DARK, textColor: 255, minCellHeight: 6 }, columnStyles: { 0: { cellWidth: 30, fontStyle: 'bold' }, 2: { cellWidth: 60 }, 3: { cellWidth: 26 } }, didDrawCell: sigCell(doc, sg) });
  y = doc.lastAutoTable.finalY + 4; }
  need(12); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4); doc.setTextColor(...GREY);
  for (const ln of doc.splitTextToSize(doc.asWritten(`Ref: ISO 9001:2015, 9.3 Management review (9.3.2 inputs, 9.3.3 outputs)${TBC}. ${MR_PRACTICE}.`), CW)) { need(4); doc.text(ln, M, y); y += 3.3; }
  feet(doc, x.ref, W, H);
  stampDoc(doc, 'qms-mr', x.docCtl);
  return doc.output('blob');
}
