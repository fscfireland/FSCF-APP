// Onboarding programme for a new starter (owner, 21 Dec 2026: "onboarding programme built for FSCF into the business
// section behind the lock"). Built from the owner's own documents in Drive:
//  - his Fire Door Inspector Onboarding Programme (Week 1 day by day, Weeks 2–13, Months 3–6, 6-month review)
//    Drive 1gx2DR1-3Umx9axP0GIAzlDAp3CvMUbzB (written by the owner; company names and the other firm's systems
//    replaced with FSCF Ireland Ltd and this app),
//  - 3.2 H&S INDUCTION.DOCX (safety induction record, items (a)–(v)) Drive 1skam_N8ZkIbDyho8KsdV_StXDvaYpKMJ,
//  - 4.1 INFORMATION AND TRAINING INDUCTION ON SITE.DOC (Safe Pass / CSCS, manual handling) Drive 11xdQU4GF-KZSxNTRAW6ji2_lgiopebGs.
// Law references checked on the Irish Statute Book 21 Dec 2026: SHWW Act 2005 s.9, s.10, s.20; Gen App Regs 2007
// (S.I. 299 of 2007) Part 2 Chapter 3, Regs 62–67 (personal protective equipment).
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';

export const ONB_DOC = 'FSCF-HR-01';
const OP = (where) => `FSCF onboarding programme, ${where}`; // the owner's programme
const IND = (l) => `FSCF 3.2 H&S Induction record (${l}); SHWW Act 2005, s.10`;
export const ONB_SOURCES = [
  ['FSCF onboarding programme', 'The owner\'s Fire Door Inspector Onboarding Programme (Google Drive), adapted for FSCF Ireland Ltd and this app'],
  ['FSCF 3.2 H&S Induction record', 'Safety induction record, items (a)–(v), declarations, Safe Pass, manual handling, abrasive wheels, CSCS (Google Drive 3.2 H&S INDUCTION.DOCX)'],
  ['FSCF 4.1 Training induction', 'Information & training / induction on site: Safe Pass (SOLAS) and / or CSCS, site induction, manual handling training (Google Drive 4.1 INFORMATION AND TRAINING INDUCTION ON SITE.DOC); Safety, Health and Welfare at Work (Construction) Regulations 2013'],
  ['SHWW Act 2005', 'Safety, Health and Welfare at Work Act 2005: s.9 information for employees, s.10 instruction, training and supervision of employees, s.20 safety statement'],
  ['Gen App Regs 2007', 'Safety, Health and Welfare at Work (General Application) Regulations 2007 (S.I. No. 299 of 2007), Part 2 Chapter 3, Regs 62–67: personal protective equipment'],
];

// stages: [id, title, day offset from the start date (due), goal, items [id, text, ref], sign-off?]
export const ONB_STAGES = [
  ['d1', 'Week 1 · Day 1: FSCF Ireland Ltd introduction and compliance', 0, 'Understand the company, its values and general safety rules. Transport, uniform and tools handed over.', [
    ['d1-1', 'Welcome: introductions, company structure, who does what and who to go to', OP('Week 1, Day 1')],
    ['d1-2', 'Timesheets: signing in and out and the weekly timesheet in the app', OP('Week 1, Day 1')],
    ['d1-3', 'Wages and bank details set up; expense sheets where they apply', OP('Week 1, Day 1')],
    ['d1-4', 'Uniform and tools handed over and logged (Tools & stock in the app)', OP('Week 1, Day 1')],
    ['d1-5', 'Vehicle handover: breakdown details and service requirements', OP('Week 1, Day 1')],
    ['d1-6', 'Safety statement read and explained (Company documents: Safety statement)', `${OP('Week 1, Day 1')}; SHWW Act 2005, s.20`],
    ['d1-7', 'Internal procedures, quality management system and document control (Health & safety › Document control)', OP('Week 1, Day 1')],
    ['d1-8', 'Drivers\' handbook', OP('Week 1, Day 1')],
    ['d1-9', 'General machinery and hand tool safety', `${OP('Week 1, Day 1')}; SHWW Act 2005, s.10`],
    ['d1-10', 'Personal responsibility: ladder checks (Form 129) and vehicle checks', `${OP('Week 1, Day 1')}; Gen App Regs 2007, Reg 119`],
    ['d1-11', 'RAMS: how a RAMS is made, read and signed for every visit in the app', OP('Week 1, Day 1')],
    ['d1-12', 'Stores: stock codes, van stock, stock transfers, deliveries and stock takes', OP('Week 1, Day 1')],
  ], false],
  ['ind', 'Safety induction (3.2 H&S Induction record)', 0, 'Guidance given on each matter below, then the declarations signed.', [
    ['ind-a', '(a) Introduction to the company\'s safety policy', IND('a')],
    ['ind-b', '(b) Scope of the works', IND('b')],
    ['ind-c', '(c) Site team members', IND('c')],
    ['ind-d', '(d) Site layout', IND('d')],
    ['ind-e', '(e) Site security', IND('e')],
    ['ind-f', '(f) Safe means of access and egress', IND('f')],
    ['ind-g', '(g) Emergency procedures', IND('g')],
    ['ind-h', '(h) Duties of employees', IND('h')],
    ['ind-i', '(i) Communications', IND('i')],
    ['ind-j', '(j) Particular risks and relevant FSCF Ireland Ltd rules', IND('j')],
    ['ind-k', '(k) First aid', IND('k')],
    ['ind-l', '(l) Accident reporting procedures (Health & safety › Incident reports)', IND('l')],
    ['ind-m', '(m) Site specific safety rules', IND('m')],
    ['ind-n', '(n) Good housekeeping', IND('n')],
    ['ind-o', '(o) Waste management', IND('o')],
    ['ind-p', '(p) Control of hazardous substances', IND('p')],
    ['ind-q', '(q) Environmental issues', IND('q')],
    ['ind-r', '(r) Permits required on site', IND('r')],
    ['ind-s', '(s) Health & hygiene', IND('s')],
    ['ind-t', '(t) Disciplinary procedure (a serious breach of health & safety means removal from site permanently)', IND('t')],
    ['ind-u', '(u) Bullying complaints procedure', IND('u')],
    ['ind-v', '(v) Alcohol & drug policy', IND('v')],
  ], 'ind'],
  ['d2', 'Week 1 · Day 2: Fire door fundamentals and standards', 1, 'A strong theory base of fire door requirements. FDIS Diploma course booked.', [
    ['d2-1', 'BS 8214:2026 and I.S. EN 1634-1 (the programme lists BS 8214:2016; the 2026 edition is current)', OP('Week 1, Day 2')],
    ['d2-2', 'Technical Guidance Documents, Part B and Part M in particular (My files › Technical guidance)', OP('Week 1, Day 2')],
    ['d2-3', 'Community dwellings guidance document', OP('Week 1, Day 2')],
    ['d2-4', 'Fire Safety for Building Owners', OP('Week 1, Day 2')],
    ['d2-5', 'Best practice guide (BPG)', OP('Week 1, Day 2')],
    ['d2-6', 'Code of practice for hardware of fire and escape doors', OP('Week 1, Day 2')],
    ['d2-7', 'Relevant websites (Useful links in the app)', OP('Week 1, Day 2')],
    ['d2-8', 'Fire door components: seals, hardware, glazing; compartmentation (Training modules in My files)', OP('Week 1, Day 2')],
    ['d2-9', 'BM TRADA Accepted Repair Techniques (ARTs)', OP('Week 1, Day 2')],
    ['d2-10', 'Fire door certification', OP('Week 1, Day 2')],
    ['d2-11', 'FDIS Diploma: set up, how long it takes, course booked', OP('Week 1, Day 2')],
    ['d2-12', 'Inspection types (the check types in the app)', OP('Week 1, Day 2')],
    ['d2-13', 'Programme of training: overview of this programme', OP('Week 1, Day 2')],
  ], false],
  ['d3', 'Week 1 · Day 3: The FSCF app and reporting', 2, 'Able to use the app for inspection, reporting and servicing.', [
    ['d3-1', 'App login set up (Settings › Online sync › People) and signed in on the phone', OP('Week 1, Day 3')],
    ['d3-2', 'Sites, drawings, pins and starting / ending a service (visit)', OP('Week 1, Day 3')],
    ['d3-3', 'Check types: answering the questions, fail items with a photo, recommendations', OP('Week 1, Day 3')],
    ['d3-4', 'Reports: pass / fail report, defects, remedials and maintenance recommendations', OP('Week 1, Day 3')],
    ['d3-5', 'Repairs tab: remedial items, repair photos and sign-off', OP('Week 1, Day 3')],
    ['d3-6', 'Servicing: the Schedule (next inspection due) and how services are allocated', OP('Week 1, Day 3')],
    ['d3-7', 'Forms, site signs, door labels and Scan', OP('Week 1, Day 3')],
  ], false],
  ['d4', 'Week 1 · Day 4: Fire door documentation', 3, 'Knows the products FSCF installs and maintains and the reporting standard. Documents and standards handed over.', [
    ['d4-1', 'Product review: specifications, performance evidence (certificates, data sheets) and installation guides of the doorsets FSCF installs and maintains', OP('Week 1, Day 4')],
    ['d4-2', 'Recent FSCF inspection reports reviewed (pass and fail): company standard and common defects', OP('Week 1, Day 4')],
    ['d4-3', 'Fire door certification with focus on installation and remediation', OP('Week 1, Day 4')],
    ['d4-4', 'Post-install sheets (Forms › Post-installation checklist)', OP('Week 1, Day 4')],
    ['d4-5', 'Sign-off criteria', OP('Week 1, Day 4')],
    ['d4-6', 'Handover documentation (Forms › Installation handover)', OP('Week 1, Day 4')],
    ['d4-7', 'All relevant documentation and standards handed over to the new starter', OP('Week 1, Day 4')],
  ], false],
  ['d5', 'Week 1 · Day 5: PPE, tools and field shadowing', 4, 'From theory to watching FSCF\'s field practice on a live site.', [
    ['d5-1', 'Personal protective equipment issued', `${OP('Week 1, Day 5')}; Gen App Regs 2007, Regs 62–67`],
    ['d5-2', 'Inspection tools issued: gauge, mirror, ladder, drill (logged in Tools & stock)', OP('Week 1, Day 5')],
    ['d5-3', 'Mock inspection in the app; site log-in and set-up process', OP('Week 1, Day 5')],
    ['d5-4', 'Report analysis and codes', OP('Week 1, Day 5')],
    ['d5-5', 'Live scheduled inspection on site with a senior inspector; client interaction observed', OP('Week 1, Day 5')],
    ['d5-6', 'FDIS Diploma examination booked within 3 months of the start date', OP('Week 1, Day 5')],
  ], 'w1'],
  ['m13', 'Weeks 2–13: ongoing training and review', 7, 'From supported trainee to self-sufficient inspector.', [
    ['w2', 'Week 2: on-site inspection training (one site, shadow and review the inspection output)', OP('Months 1–3, week 2'), 7],
    ['w3', 'Week 3: FDIS Diploma review, Module 1', OP('Months 1–3, week 3'), 14],
    ['w4', 'Week 4: on-site inspection training; monthly questionnaire', OP('Months 1–3, week 4'), 21],
    ['w5', 'Week 5: FDIS Diploma review, Modules 2 / 3', OP('Months 1–3, week 5'), 28],
    ['w6', 'Week 6: on-site inspection training (one site, shadow and review the inspection output)', OP('Months 1–3, week 6'), 35],
    ['w7', 'Week 7: FDIS Diploma review, Module 4', OP('Months 1–3, week 7'), 42],
    ['w8', 'Week 8: on-site inspection training; monthly questionnaire', OP('Months 1–3, week 8'), 49],
    ['w9', 'Week 9: FDIS Diploma review, Module 5', OP('Months 1–3, week 9'), 56],
    ['w10', 'Week 10: on-site inspection training (one site, shadow and review the inspection output)', OP('Months 1–3, week 10'), 63],
    ['w11', 'Week 11: FDIS Diploma review, Modules 6 / 7', OP('Months 1–3, week 11'), 70],
    ['w12', 'Week 12: on-site inspection training; monthly questionnaire', OP('Months 1–3, week 12'), 77],
    ['w13', 'Week 13: FDIS Diploma review, all modules, exam and inspector feedback', OP('Months 1–3, week 13'), 84],
  ], false],
  ['m3', 'Month 3: independent operations and efficiency', 90, 'Inspections with minimal supervision: scheduling, travel, the work and the reporting.', [
    ['m3-1', 'Final review: a senior inspector audits one of the new inspector\'s jobs on site', OP('Month 3')],
    ['m3-2', 'Efficiency check: average time per door inspection against the benchmark, report quality kept', OP('Month 3')],
    ['m3-3', 'FDIS Diploma progress / completion confirmed and applied to fieldwork', OP('Month 3')],
  ], 'm3'],
  ['m45', 'Months 4–5: advanced scope, specialisation and client trust', 120, 'Complex door systems, one key sector, full responsibility for on-site client communication.', [
    ['m45-1', 'Complex systems: audit of 5 reports with complex defects or non-standard assemblies (glazed screens, double leaf, special hardware, doors installed by others)', OP('Months 4–5')],
    ['m45-2', 'Sector specialisation: one key sector (e.g. healthcare, education, industrial) and its documents and compliance needs; for healthcare the Aspergillus toolbox talk in Health & safety', OP('Months 4–5')],
    ['m45-3', 'Client relationship: explains defects and recommendations clearly; feedback collected on client-facing professionalism', OP('Months 4–5')],
  ], false],
  ['m6', 'Month 6: performance review and forward planning', 182, 'Formal 6-month review. Successful completion confirms a fully qualified and independent FSCF fire door inspector.', [
    ['m6-1', '6-month review meeting held', OP('Month 6')],
    ['m6-2', 'Inspector feedback form completed (below)', OP('Month 6')],
    ['m6-3', 'Individual Development Plan (IDP) made: next 6–12 month goals and advanced training', OP('Month 6')],
  ], 'm6'],
];
export const ONB_ITEMS = ONB_STAGES.flatMap(([sid, , off, , items]) => items.map(([id, text, ref, o2]) => ({ id, sid, text, ref, off: o2 ?? off })));
// 3.2 induction declarations (Yes / No)
export const ONB_DECL = [
  ['ppe', 'I agree to wear appropriate personal protective equipment when required to do so.'],
  ['helmet', 'I have been issued with a safety helmet and I agree to wear same at all times while on site.'],
  ['rules', 'I have been issued with the site safety rules.'],
  ['stmt', 'I understand my employer\'s site specific safety statement / method statement.'],
];
// 6-month review (owner's programme, "6-Month Progress Review")
export const ONB_KPI = [
  ['quality', 'Report quality: accuracy and detail of reports in the app'],
  ['eff', 'Efficiency: average inspection time and daily workload'],
  ['comp', 'Compliance: all health & safety and quality procedures followed'],
  ['sys', 'System use: how well the app is used'],
];
export const ONB_FB = [
  ['struct', 'Onboarding structure: was Week 1 enough? Was the pace of Months 1–3 right?'],
  ['app', 'The app: how quick and clear is it to use?'],
  ['res', 'Training and resources: technical documents (standards etc.) and support available'],
  ['equip', 'Equipment: tools, transport and PPE suitable and in good condition'],
];
export const ONB_SIGNS = { ind: 'Safety induction', w1: 'Week 1 complete', m3: 'Month 3: independent', m6: 'Month 6: fully qualified' };

const addDays = (d, n) => { const x = new Date((d || new Date().toISOString().slice(0, 10)) + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
// Week 1 days skip the weekend (the programme's Day 1–5 are working days)
export function onbDue(start, off) {
  if (off > 6) return addDays(start, off);
  let d = start || new Date().toISOString().slice(0, 10); let n = off;
  const wk = (x) => { const g = new Date(x + 'T12:00:00').getDay(); return g === 0 || g === 6; };
  while (wk(d)) d = addDays(d, 1);
  while (n > 0) { d = addDays(d, 1); if (!wk(d)) n--; }
  return d;
}
export function onbProgress(rec) {
  const t = rec.ticks || {};
  const all = ONB_ITEMS.filter((i) => t[i.id]?.d !== 'na');
  const done = all.filter((i) => t[i.id]?.d === 'done').length;
  const today = new Date().toISOString().slice(0, 10);
  const overdue = all.filter((i) => t[i.id]?.d !== 'done' && onbDue(rec.start, i.off) < today);
  const next = ONB_ITEMS.find((i) => !t[i.id]?.d);
  return { done, total: all.length, pct: all.length ? Math.round((100 * done) / all.length) : 0, overdue, next };
}

const INK = [30, 30, 30]; const ORANGE = [194, 103, 44]; const DARK = [35, 40, 45]; const GREY = [100, 100, 100]; const RED = [180, 30, 30];
const fmt = (d) => (d ? new Date(String(d).length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('en-IE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '');

// the onboarding record as a PDF: details, induction, every stage with due / done, the review, sign-offs, sources
export async function onbPdf(rec) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const M = 14; const CW = W - 2 * M; const BOTTOM = 280;
  let y = 18;
  const font = (st, z, c = INK) => { doc.setFont('helvetica', st); doc.setFontSize(z); doc.setTextColor(...c); };
  const need = (h) => { if (y + h > BOTTOM) { doc.addPage(); y = 18; } };
  const para = (txt, z = 8.4, c = INK) => { font('normal', z, c); for (const ln of doc.splitTextToSize(txt, CW)) { need(5); doc.text(ln, M, y); y += 4; } y += 1.5; };
  const grid = { margin: { left: M, right: M }, theme: 'grid', rowPageBreak: 'avoid', styles: { fontSize: 8, cellPadding: 1.4, textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15, valign: 'top' }, headStyles: { fillColor: DARK, textColor: 255, fontStyle: 'bold' } };
  const table = (o) => { need(14); doc.autoTable({ ...grid, ...o, startY: y }); y = doc.lastAutoTable.finalY + 4; };
  const t = rec.ticks || {};
  const pr = onbProgress(rec);
  font('bold', 18, ORANGE); doc.text('FSCF IRELAND LTD', M, y); y += 6;
  font('normal', 8.2, GREY); doc.text(`${ONB_DOC} · ONBOARDING PROGRAMME AND RECORD`, M, y); y += 8;
  font('bold', 13, INK); doc.text(`Onboarding record: ${rec.name || ''}`, M, y); y += 6;
  table({ body: [
    ['Name', rec.name || ''], ['Role', rec.role || ''], ['Start date', fmt(rec.start)], ['Trainer / mentor', rec.trainer || ''],
    ['Phone / email', [rec.phone, rec.email].filter(Boolean).join(' · ')], ['Progress', `${pr.done} of ${pr.total} done (${pr.pct}%)${pr.overdue.length ? ` · ${pr.overdue.length} overdue` : ''}${rec.status === 'done' ? ' · COMPLETED' : rec.status === 'left' ? ' · LEFT' : ''}`],
  ], columnStyles: { 0: { cellWidth: 40, fontStyle: 'bold', fillColor: [250, 226, 208] } } });
  const i = rec.ind || {};
  table({ head: [['Training and cards (3.2 H&S Induction; 4.1 Training induction)', '']], body: [
    ['Safe Pass card no. / expiry', [i.safePass, fmt(i.safePassExp)].filter(Boolean).join(' · ')], ['CSCS cards', i.cscs || ''],
    ['Manual handling', i.mh || ''], ['Abrasive wheels', i.aw || ''], ['Next of kin / phone', [i.nok, i.nokPhone].filter(Boolean).join(' · ')],
    ['Medical condition told to the site supervisor in confidence', i.medTold || ''],
    ...ONB_DECL.map(([k, q]) => [q, i.decl?.[k] === 'yes' ? 'Yes' : i.decl?.[k] === 'no' ? 'No' : '']),
  ], columnStyles: { 0: { cellWidth: 120 } } });
  for (const [sid, title, , goal, items, sign] of ONB_STAGES) {
    need(20);
    font('bold', 10, ORANGE); for (const ln of doc.splitTextToSize(title, CW)) { doc.text(ln, M, y); y += 4.6; }
    para(`Goal: ${goal}`, 7.8, GREY);
    const its = ONB_ITEMS.filter((x) => x.sid === sid);
    table({ head: [['Item', 'Due', 'Done', 'By', 'Notes']], body: its.map((x) => { const k = t[x.id] || {}; return [doc.asWritten(`${x.text.toUpperCase().replace(/^\(([A-V])\)/, (m, c) => `(${c.toLowerCase()})`)}\nRef: ${x.ref}`), fmt(onbDue(rec.start, x.off)), k.d === 'done' ? fmt(k.at) : k.d === 'na' ? 'N/A' : '', k.by || '', k.note || '']; }),
      columnStyles: { 1: { cellWidth: 19 }, 2: { cellWidth: 19 }, 3: { cellWidth: 24 }, 4: { cellWidth: 34 } },
      didParseCell: (d) => { if (d.section === 'body' && d.column.index === 1) { const k = t[its[d.row.index].id]; if (!k?.d && onbDue(rec.start, its[d.row.index].off) < new Date().toISOString().slice(0, 10)) d.cell.styles.textColor = RED; } } });
    if (rec.stageNotes?.[sid]) para(`Notes: ${rec.stageNotes[sid]}`, 8);
    if (sid === 'm6') {
      table({ head: [['Key performance indicators', 'Assessment']], body: ONB_KPI.map(([k, q]) => [q, rec.kpi?.[k] || '']), columnStyles: { 0: { cellWidth: 80 } } });
      table({ head: [['Inspector feedback on the onboarding programme', 'Feedback']], body: ONB_FB.map(([k, q]) => [q, rec.fb?.[k] || '']), columnStyles: { 0: { cellWidth: 80 } } });
      table({ head: [['Individual Development Plan (next 6–12 months)']], body: [[rec.idp || '']] });
    }
    if (sign) {
      const s = rec.sigs?.[sign] || {};
      const rows = [['New starter', s.starter], ['Trainer / FSCF Ireland Ltd', s.trainer]];
      need(30);
      doc.autoTable({ ...grid, startY: y, head: [[`Sign-off: ${ONB_SIGNS[sign]}`, 'Name', 'Signature', 'Date']],
        body: rows.map(([r, v]) => [r, v?.name || '', '', v?.at ? fmt(v.at) : '']),
        styles: { ...grid.styles, minCellHeight: 13, valign: 'middle' }, headStyles: { ...grid.headStyles, minCellHeight: 6 },
        columnStyles: { 0: { cellWidth: 48, fontStyle: 'bold' }, 2: { cellWidth: 50 }, 3: { cellWidth: 24 } },
        didDrawCell: (d) => {
          if (d.section !== 'body' || d.column.index !== 2) return;
          const sg = rows[d.row.index][1]?.sig; if (!sg?.data) return;
          const h = d.cell.height - 3; const w = Math.min(d.cell.width - 3, (h * (sg.w || 3)) / (sg.h || 1));
          try { doc.addImage(sg.data, 'PNG', d.cell.x + 1.5, d.cell.y + 1.5, w, h); } catch { /* bad image */ }
        } });
      y = doc.lastAutoTable.finalY + 5;
    }
  }
  need(30);
  font('bold', 10, ORANGE); doc.text('Sources', M, y); y += 4;
  table({ body: ONB_SOURCES.map(([a, b]) => [a, doc.asWritten(b)]), columnStyles: { 0: { cellWidth: 48, fontStyle: 'bold' } } });
  para('The programme is a structured guide, not a complete list: extra training, site visits or accreditation may be added for the work and the person (FSCF onboarding programme). Keep this record on the employee\'s file.', 7.6, GREY);
  const n = doc.getNumberOfPages();
  for (let p = 1; p <= n; p++) { doc.setPage(p); font('normal', 7.2, GREY); doc.text(`FSCF IRELAND LTD · ${ONB_DOC} · ONBOARDING RECORD · ${(rec.name || '').toUpperCase()} · PAGE ${p} OF ${n}`, W / 2, 291, { align: 'center' }); }
  stampDoc(doc, 'hr-onb', rec.docCtl);
  return doc.output('blob');
}
