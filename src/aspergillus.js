// Aspergillus / infection control precautions sign-off sheet (owner, 30 Nov 2026: a separate sheet that can go with a
// RAMS or stand alone). Wording from the owner's FSCF Ireland Business Plan (rev 142), section 25.7 "Aspergillus /
// Infection Control Precautions Checklist (Healthcare Sites)" and 4.15 "Biological Hazard — Aspergillus & Fungal
// Spores", which are based on the HPSC National Guidelines for the Prevention of Nosocomial Aspergillosis (2018).
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';

export const ASP_TITLE = 'Aspergillus / Infection Control Precautions Checklist (Healthcare Sites)';
export const ASP_SOURCE = 'FSCF Ireland Business Plan, section 25.7 (and 4.15), based on HPSC National Guidelines for the Prevention of Nosocomial Aspergillosis (2018)';
export const ASP_INTRO = 'Dust-generating fire door works (drilling, sanding, cutting timber or intumescent products) on HSE and healthcare sites can release Aspergillus mould spores, which pose a serious risk to immunocompromised patients (haematology/oncology, transplant, ICU, neonatal units). This checklist should be completed with the site’s Infection Prevention and Control Team (IPCT) before starting any dust-generating work on or near a clinical area. It does not replace the hospital’s own risk assessment or Construction Permit process. (FSCF Ireland Business Plan 25.7; HPSC 2018)';

// the three steps: [key, heading, options, note]
export const ASP_STEPS = [
  ['type', 'Step 1: Construction activity type (HPSC Table 3)', [
    ['A1', 'Type A1: minimal dust (visual inspection only)'],
    ['A2', 'Type A2: minor dust, containable (most fire door remedials)'],
    ['B', 'Type B: major internal, moderate/heavy dust'],
  ], 'FSCF Ireland Ltd’s typical fire door remedial work (drilling for hinges/closers, minor timber repairs, sealant application) is usually Type A2. Larger installation jobs involving frame removal, wall cutting, or multi-door works over more than one shift may be Type B: confirm with the IPCT if unsure. (Business Plan 25.7)'],
  ['group', 'Step 2: Patient risk group nearby (HPSC Section 2.2, to be confirmed by the IPCT, not the contractor)', [
    ['1', 'Group 1: no evidence of risk'], ['2', 'Group 2: increased risk'], ['3', 'Group 3: high risk'], ['4', 'Group 4: very high risk'],
  ], ''],
  ['cls', 'Step 3: Resulting class of precautions (HPSC Table 5 matrix, confirm with the IPCT)', [
    ['0', 'Class 0'], ['I', 'Class I'], ['II', 'Class II'], ['III', 'Class III'],
  ], ''],
];

// checklist sections: [heading, [ [key, text] ]] (Business Plan 25.7)
export const ASP_ITEMS = [
  ['Dust control & work practice', [
    ['permit', 'IPCT approval / permit obtained before work starts'],
    ['methods', 'Work methods chosen to minimise dust generation (e.g. vacuum-assisted drilling/sanding, damp-down cutting)'],
    ['barrier', 'Dust barrier erected (where required by the assigned class): floor to slab/ceiling, sealed edges'],
    ['sealed', 'Windows/doors/vents in the work area sealed (where required by the assigned class)'],
    ['tiles', 'Ceiling tiles displaced for access replaced immediately after work'],
    ['hepa', 'HEPA-filtered vacuum used for dust/debris removal (Class II/III)'],
    ['debris', 'Debris contained in covered/sealed containers and removed at end of work day'],
    ['ppe', 'Protective clothing worn and removed/cleaned before leaving the work area (Class II/III)'],
  ]],
  ['Patient & traffic protection', [
    ['patients', 'At-risk patients moved away from the work area, or impermeable barrier confirmed by ward staff (where patients cannot be moved, e.g. ICU)'],
    ['route', 'Separate traffic route agreed for materials/waste, away from patient care areas'],
    ['clean', 'Work area left visibly clean and wet-mopped/vacuumed at end of each work day'],
  ]],
  ['Handover', [
    ['wood', 'No raw/exposed wood left visible on completion'],
    ['gaps', 'Gaps around new pipework/ductwork/cables properly sealed'],
    ['final', 'Final clean completed and confirmed with IPCT/ward staff before area reopened to patients'],
  ]],
];
export const ASP_ANS = { yes: 'Yes', no: 'No', na: 'N/A' };

const INK = [30, 30, 30]; const ORANGE = [194, 103, 44]; const DARK = [35, 40, 45]; const GREY = [100, 100, 100];

// the filled sheet as a PDF. rec: { ref, site, ward, date, near, ipct, steps:{type,group,cls}, items:{key:'yes'|'no'|'na'},
// notes, ramsRef, signers:[{name, role, at, sig:{data,w,h}}] }
export async function aspPdf(rec, lists = {}) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const M = 16; const CW = W - 2 * M; const BOTTOM = 280;
  let y = 20;
  const font = (s, z, c = INK) => { doc.setFont('helvetica', s); doc.setFontSize(z); doc.setTextColor(...c); };
  const need = (h) => { if (y + h > BOTTOM) { doc.addPage(); y = 20; } };
  const para = (t, z = 8.8, c = INK) => { font('normal', z, c); for (const ln of doc.splitTextToSize(t, CW)) { need(5); doc.text(ln, M, y); y += 4.2; } y += 1.5; };
  const table = (opts) => { need(16); doc.autoTable({ rowPageBreak: 'avoid', margin: { left: M, right: M }, theme: 'grid', styles: { fontSize: 8.4, cellPadding: 1.6, textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15, valign: 'top' }, headStyles: { fillColor: DARK, textColor: 255, fontStyle: 'bold' }, ...opts, startY: y }); y = doc.lastAutoTable.finalY + 5; };

  font('bold', 20, ORANGE); doc.text('FSCF IRELAND LTD', M, y); y += 6;
  font('normal', 8.4, GREY); doc.text('Fire Door Inspection · Remedial Repair · Fire Stopping · Installation', M, y); y += 8;
  font('bold', 12.5, INK); for (const ln of doc.splitTextToSize(ASP_TITLE, CW)) { doc.text(ln, M, y); y += 6; }
  y += 1;
  para(ASP_INTRO, 8.4, GREY);
  table({ body: [
    ['Reference', rec.ref || ''], ['Site / ward', [rec.site, rec.ward].filter(Boolean).join(' · ')], ['Date', rec.date || ''],
    ['Nearest clinical area(s)', rec.near || ''], ['IPCT contact', rec.ipct || ''], ...(rec.ramsRef ? [['Goes with RAMS', rec.ramsRef]] : []),
  ], columnStyles: { 0: { cellWidth: 48, fontStyle: 'bold', fillColor: [250, 226, 208] } } });
  for (const [key, h, opts, note] of ASP_STEPS) {
    table({ head: [[h]], body: opts.map(([v, t]) => [`${rec.steps?.[key] === v ? '[X]' : '[  ]'}  ${t}`]).concat(note ? [[{ content: note, styles: { textColor: GREY, fontSize: 7.8 } }]] : []) });
  }
  for (const [h, items] of ASP_ITEMS) {
    table({ head: [[h, 'Yes / No / N/A']], body: items.map(([k, t]) => [t, ASP_ANS[rec.items?.[k]] || '']), columnStyles: { 1: { cellWidth: 30, halign: 'center', fontStyle: 'bold' } } });
  }
  if (rec.notes) table({ head: [['Notes']], body: [[rec.notes]] });
  // sign-off: FSCF Ireland Ltd, countersigned by the IPCT / Estates
  need(52);
  font('bold', 10.5, ORANGE); doc.text('Sign-off', M, y); y += 5;
  const rows = [['FSCF Ireland Ltd', 'Signed (FSCF Ireland Ltd)'], ['IPCT / Estates', 'Countersigned (IPCT/Estates)']].map(([role, label]) => {
    const s = (rec.signers || []).find((x) => x.role === role);
    return [label, s?.name || '', '', s ? new Date(s.at).toLocaleDateString('en-IE') : ''];
  });
  doc.autoTable({
    startY: y, margin: { left: M, right: M }, theme: 'grid', head: [['', 'Name', 'Signature', 'Date']], body: rows,
    styles: { fontSize: 8.4, cellPadding: 1.6, minCellHeight: 16, valign: 'middle', textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15 },
    headStyles: { fillColor: DARK, textColor: 255, minCellHeight: 6 }, columnStyles: { 0: { cellWidth: 46, fontStyle: 'bold' }, 2: { cellWidth: 52 }, 3: { cellWidth: 26 } },
    didDrawCell: (d) => {
      if (d.section !== 'body' || d.column.index !== 2) return;
      const role = d.row.index === 0 ? 'FSCF Ireland Ltd' : 'IPCT / Estates';
      const s = (rec.signers || []).find((x) => x.role === role);
      if (!s?.sig?.data) return;
      const h = d.cell.height - 3; const w = Math.min(d.cell.width - 3, (h * (s.sig.w || 3)) / (s.sig.h || 1));
      try { doc.addImage(s.sig.data, 'PNG', d.cell.x + 1.5, d.cell.y + 1.5, w, h); } catch { /* bad image */ }
    },
  });
  y = doc.lastAutoTable.finalY + 6;
  need(20);
  para(doc.asWritten(`Source: ${ASP_SOURCE}. Official guidance: HPSC, National Guidelines for the Prevention of Nosocomial Aspergillosis (2018), hpsc.ie (activity types, risk groups and precaution classes).`), 7.8, GREY);
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); font('normal', 7.4, GREY); doc.text(`FSCF IRELAND LTD · COPPONAGH, BAILIEBOROUGH, CO. CAVAN, A82 YK46 · ${rec.ref || ''} · PAGE ${i} OF ${n}`, W / 2, 291, { align: 'center' }); }
  stampDoc(doc, 'hs-asp', rec.docCtl);
  return doc.output('blob');
}
