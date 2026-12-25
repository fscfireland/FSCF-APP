// Forms (roadmap, owner 3 Dec 2026; built 11 Dec 2026): form templates with sections and items, filled on the phone,
// signed, saved as a PDF in the site's Files › Forms (or My files › Forms). Templates and filled forms are settings rows
// (kind 'formTpl' / 'form') so they merge per record across devices. Each item carries its reference (rule 1).
//
// Built-in templates and their sources:
//  - End of service: the app's end-of-service questions (closeout.js DEFAULT_CLOSE_QUESTIONS), references as given there;
//    most are FSCF practice, source to be confirmed.
//  - Post-installation checklist: the checklist named in the install RAMS (rams.js fd:inst, stage 'Testing and handover'):
//    BWF-Certifire Fire Door Installation Best Practice Guide pp.33–34 (leaf, frame, seals, latch, hinges, closer, signage,
//    gaps, threshold seal, frame-to-wall gap, label); operation BS 8214:2026, 10.5; handover information BS 8214:2026, 14.
//  - Handover: the owner's FSCF Fire Door Handover Booklet - Template (Google Doc 1HLHak9CgDl-6WxFhi-XEqFk7URd7M7MRgEbcWrBDiVI):
//    project details, declaration, product documents, photographic record, RAMS used, aftercare.
import { capsPdf, headCaps } from './caps.js';
import { stampDoc } from './doccontrol.js';
import { MORE_FORMS, FORM_GROUPS } from './forms2.js';
export { FORM_GROUPS };

export const FORMS_FOLDER = 'Forms';
export const ITEM_TYPES = [
  ['yesno', 'Yes / No / N/A'], ['passfail', 'Pass / Fail / N/A'], ['text', 'Text'], ['long', 'Text (several lines)'], ['number', 'Number'],
  ['date', 'Date'], ['select', 'Drop-down'], ['checks', 'Tick list'], ['photo', 'Photo(s)'], ['signature', 'Signature'],
];
export const OFFER_AT = [['', 'Not offered'], ['start', 'When a visit starts'], ['end', 'When a service ends']];
export const OFFER_WORK = [['', 'Any work'], ['insp', 'Inspection'], ['rem', 'Remedial repairs'], ['inst', 'Replacement / install']];
export const ANS = {
  yesno: [['yes', 'Yes'], ['no', 'No'], ['na', 'N/A']],
  passfail: [['pass', 'Pass'], ['fail', 'Fail'], ['na', 'N/A']],
};

const PRAC = 'FSCF practice, source to be confirmed';
const BWF = 'BWF-Certifire Fire Door Installation Best Practice Guide, pp.33–34';
const HB = 'FSCF Fire Door Installation Handover Booklet template';
let n = 0;
const it = (type, label, ref, extra = {}) => ({ id: `i${++n}`, type, label, ref, ...extra });

export const BUILTIN_FORMS = [
  {
    id: 'ftpl-eos', builtin: true, group: 'site', name: 'End of service', offer: '', offerWork: '',
    intro: 'The end-of-service questions as a form, for a visit that is not closed through End service on a drawing.',
    sections: [
      { title: 'Documents on site', items: [
        it('yesno', 'DRAWINGS: are fire compartment drawings available on site?', PRAC),
        it('yesno', 'DRAWINGS: are the fire safety certificate (FSC) drawings available?', PRAC),
        it('yesno', 'CERTIFICATES: are fire door certificates / test evidence (e.g. Certifire, BM TRADA) available?', PRAC),
        it('yesno', 'O&M: are O&M manuals for the doors and ironmongery available?', 'BS 8214:2026, 14'),
        it('yesno', 'REPORTS: is a previous fire door inspection report available?', PRAC),
        it('yesno', 'REGISTER: is a fire door register / asset list kept on site?', PRAC),
      ] },
      { title: 'The visit', items: [
        it('yesno', 'ACCESS: were all doors on the schedule accessed?', PRAC),
        it('yesno', 'HELD OPEN: are any fire doors wedged or held open without an approved hold-open device?', PRAC, { passIs: 'no' }),
        it('yesno', 'HOLD-OPEN DEVICES: do hold-open devices release on fire alarm activation?', PRAC),
        it('yesno', 'CLIENT TOLD: has the client been told today of any high-risk defects found?', PRAC),
        it('yesno', 'LEFT SAFE: were all doors left safe and in working order at the end of the visit?', PRAC),
        it('long', 'NOTES: anything else to record', PRAC),
      ] },
    ],
  },
  {
    id: 'ftpl-postinst', builtin: true, group: 'cust', name: 'Post-installation checklist', offer: 'end', offerWork: 'inst',
    intro: 'One per installed doorset, after fitting and before handover.',
    sections: [
      { title: 'Doorset', items: [
        it('text', 'DOOR NO.: door number / pin ref', HB),
        it('text', 'DOORSET: manufacturer, certificate / label number and rating', BWF),
      ] },
      { title: 'Checks', items: [
        it('passfail', 'LEAF: correct leaf, undamaged, certification label / plug present', BWF),
        it('passfail', 'FRAME: fixed plumb, square and secure, packers at the fixings', BWF),
        it('passfail', 'SEALS: intumescent and smoke seals fitted, continuous and undamaged', BWF),
        it('passfail', 'LATCH: lock / latch engages the keep from every opening angle', BWF),
        it('passfail', 'HINGES: correct number and type, all screws fitted', BWF),
        it('passfail', 'CLOSER: closes the door fully onto the latch without slamming', BWF),
        it('passfail', 'SIGNAGE: fire door signage fitted', BWF),
        it('passfail', 'GAPS: gaps between leaf and frame within the certificate', BWF),
        it('passfail', 'THRESHOLD: threshold gap / drop seal as the certificate', BWF),
        it('passfail', 'FRAME TO WALL: gap fire stopped with the certified system', BWF),
        it('passfail', 'LABEL: installation / certification label fitted', BWF),
        it('passfail', 'OPERATION: opens freely, closes fully and latches from several opening angles', 'BS 8214:2026, 10.5'),
      ] },
      { title: 'Photos and handover', items: [
        it('photo', 'PHOTOS: before, during and after', HB),
        it('yesno', 'HANDOVER: description of fixings, packers and sealants, O&M instructions and photos given to the client', 'BS 8214:2026, 14'),
      ] },
    ],
  },
  {
    id: 'ftpl-handover', builtin: true, group: 'cust', name: 'Installation handover', offer: 'end', offerWork: 'inst',
    intro: 'Handover of the installed fire doorsets to the client, from the FSCF handover booklet.',
    sections: [
      { title: 'Project details', items: [
        it('text', 'JOB REFERENCE', HB), it('text', 'SCOPE: e.g. supply and install of FD60 doorsets', HB),
        it('date', 'WORKS STARTED', HB), it('date', 'WORKS FINISHED', HB), it('text', 'DOOR SUPPLIER', HB), it('number', 'DOORSETS INSTALLED', HB, { unit: 'no.' }),
      ] },
      { title: 'Declaration', items: [
        it('yesno', 'DECLARATION: the doorsets listed were installed in accordance with the manufacturer\'s certified installation instructions, using the components named under product documents', HB),
        it('long', 'LIMITS: e.g. substrate or wall construction not verified to the door\'s rating', HB),
      ] },
      { title: 'Product documents', items: [
        it('checks', 'DOCUMENTS GIVEN: for each product used', `${HB}; Regulation (EU) No 305/2011 (Declaration of Performance)`, { options: ['Fire test certificate', 'Technical data sheet', 'Safety data sheet', 'Declaration of performance'] }),
      ] },
      { title: 'Photographic record', items: [it('photo', 'PHOTOS: before, during and after, labelled with the door number', HB)] },
      { title: 'RAMS used', items: [
        it('yesno', 'RAMS: risk assessment and method statement dated for the actual dates of works', HB),
        it('text', 'OPERATIVES: names and qualifications', HB),
      ] },
      { title: 'Aftercare', items: [
        it('text', 'INSPECT: interval agreed with the client', HB),
        it('yesno', 'CLIENT TOLD: check gaps, seals, hinges, closer and signage; do not replace parts with uncertified alternatives', HB),
        it('text', 'REPORT DAMAGE TO: contact', HB),
        it('signature', 'CLIENT: received by', HB),
      ] },
    ],
  },
  ...MORE_FORMS,
];

// a blank item / section / template for the builder
export const newItem = (type = 'passfail') => ({ id: 'i' + Math.random().toString(36).slice(2, 8), type, label: '', ref: '' });
export const newTemplate = () => ({ name: 'New form', intro: '', offer: '', offerWork: '', sections: [{ title: 'Section 1', items: [newItem()] }] });

export const answerText = (item, v) => {
  if (v == null || v === '') return '';
  if (ANS[item.type]) return (ANS[item.type].find(([k]) => k === v) || [, v])[1];
  if (Array.isArray(v)) return v.join(', ');
  if (item.type === 'date') { const [y, m, d] = String(v).split('-'); return d ? `${d}/${m}/${y}` : v; }
  if (item.type === 'number') return item.unit ? `${v} ${item.unit}` : String(v);
  return String(v);
};
export const isAnswered = (item, rec) => {
  if (item.type === 'photo') return (rec.photos?.[item.id] || []).length > 0;
  if (item.type === 'signature') return !!rec.sigs?.[item.id];
  const v = rec.answers?.[item.id];
  return Array.isArray(v) ? v.length > 0 : v != null && v !== '';
};
export const countItems = (tpl) => (tpl.sections || []).reduce((t, s) => t + (s.items || []).length, 0);

const INK = [30, 30, 30]; const GREY = [95, 95, 95]; const ORANGE = [194, 103, 44]; const DARK = [35, 40, 45];
const PASS = [30, 120, 50]; const FAIL = [190, 30, 30];

// rec: the filled form; photos: { itemId: [{ data, w, h }] }
export async function formPdf(rec, photos = {}) {
  const { loadJsPdf } = await import('./report.js');
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const T = rec.tpl;
  const W = 210; const M = 16; const CW = W - 2 * M; const BOTTOM = 280;
  let y = 20;
  const font = (s, z, c = INK) => { doc.setFont('helvetica', s); doc.setFontSize(z); doc.setTextColor(...c); };
  const need = (h) => { if (y + h > BOTTOM) { doc.addPage(); y = 20; } };
  font('bold', 20, ORANGE); doc.text('FSCF IRELAND LTD', M, y); y += 6;
  font('normal', 8.4, GREY); doc.text('Fire Door Inspection · Remedial Repair · Fire Stopping · Installation', M, y); y += 8;
  font('bold', 13, INK); doc.text(T.name, M, y); y += 5;
  font('normal', 9, GREY); doc.text(`Ref ${rec.ref}${rec.signedAt ? ' · signed ' + new Date(rec.signedAt).toLocaleString('en-IE', { dateStyle: 'short', timeStyle: 'short' }) : ''}`, M, y); y += 4;
  doc.setDrawColor(...ORANGE); doc.setLineWidth(0.6); doc.line(M, y, W - M, y); y += 5;
  const head = [['Site', rec.site || ''], ['Client', rec.client || ''], ['Drawing', rec.planName || ''], ['Door / pin', rec.doorRef || ''], ['Date', rec.date ? answerText({ type: 'date' }, rec.date) : '']].filter((r) => r[1]);
  if (head.length) {
    doc.autoTable({ startY: y, margin: { left: M, right: M }, theme: 'grid', body: head, styles: { fontSize: 8.6, cellPadding: 1.6, textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15 }, columnStyles: { 0: { cellWidth: 40, fontStyle: 'bold', fillColor: [250, 226, 208] } } });
    y = doc.lastAutoTable.finalY + 5;
  }
  if (T.intro) { font('normal', 8.4, GREY); for (const ln of doc.splitTextToSize(T.intro, CW)) { need(5); doc.text(ln, M, y); y += 4; } y += 2; }
  for (const s of T.sections || []) {
    need(18);
    const rows = (s.items || []).map((i) => {
      const ans = i.type === 'photo' ? `${(rec.photos?.[i.id] || []).length} photo(s) below` : i.type === 'signature' ? (rec.sigs?.[i.id]?.name || '') : answerText(i, rec.answers?.[i.id]);
      const aw = (t) => (doc.asWritten ? doc.asWritten(t) : t); // heading before the colon in capitals, the rest as written (rule 2)
      return [{ content: aw(headCaps(i.label)) + (i.ref ? `\n${aw('Ref: ' + i.ref)}` : ''), item: i }, ans, ''];
    });
    doc.autoTable({
      startY: y, rowPageBreak: 'avoid', margin: { left: M, right: M }, theme: 'grid',
      head: [[{ content: s.title, colSpan: 2 }]], body: rows.map((r) => [r[0].content, r[1]]),
      styles: { fontSize: 8.4, cellPadding: 1.6, textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15, valign: 'top' },
      headStyles: { fillColor: DARK, textColor: 255 }, columnStyles: { 0: { cellWidth: 118 } },
      didParseCell: (d) => {
        if (d.section !== 'body') return;
        const item = rows[d.row.index][0].item;
        if (d.column.index === 1) {
          const v = rec.answers?.[item.id];
          const good = item.type === 'yesno' ? v === (item.passIs || 'yes') : v === 'pass';
          const bad = item.type === 'yesno' ? v && v !== 'na' && !good : v === 'fail';
          if (good) { d.cell.styles.textColor = PASS; d.cell.styles.fontStyle = 'bold'; }
          if (bad) { d.cell.styles.textColor = FAIL; d.cell.styles.fontStyle = 'bold'; }
          if (item.type === 'signature' && rec.sigs?.[item.id]) d.cell.styles.minCellHeight = 18;
        }
      },
      didDrawCell: (d) => {
        if (d.section !== 'body' || d.column.index !== 1) return;
        const item = rows[d.row.index][0].item;
        const sg = item.type === 'signature' ? rec.sigs?.[item.id] : null;
        if (!sg?.data) return;
        const h = 11; const w = Math.min(d.cell.width - 3, (h * (sg.w || 3)) / (sg.h || 1));
        try { doc.addImage(sg.data, 'PNG', d.cell.x + 1.5, d.cell.y + d.cell.height - h - 1.5, w, h); } catch { /* bad image */ }
      },
    });
    y = doc.lastAutoTable.finalY + 3;
    for (const i of s.items || []) {
      const ph = photos[i.id] || [];
      if (!ph.length) continue;
      need(12); font('bold', 8.6, INK); doc.text(i.label.split(':')[0], M, y + 3); y += 5;
      const pw = (CW - 8) / 3; let col = 0; let rowH = 0;
      for (const p of ph) {
        const k = Math.min(pw / (p.w || 4), 55 / (p.h || 3)); const w = (p.w || 4) * k; const h = (p.h || 3) * k;
        if (col === 0) need(h + 3);
        try { doc.addImage(p.data, 'JPEG', M + col * (pw + 4), y, w, h, undefined, 'FAST'); } catch { /* bad image */ }
        rowH = Math.max(rowH, h); col = (col + 1) % 3; if (col === 0) { y += rowH + 3; rowH = 0; }
      }
      if (col) y += rowH + 3;
    }
    y += 3;
  }
  need(40);
  font('bold', 10.5, ORANGE); doc.text('Signed', M, y); y += 3;
  doc.autoTable({
    startY: y, margin: { left: M, right: M }, theme: 'grid', head: [['', 'Name', 'Signature', 'Date']],
    body: (rec.signers || []).map((s) => [s.role, s.name || '', '', new Date(s.at).toLocaleDateString('en-IE')]),
    styles: { fontSize: 8.4, cellPadding: 1.6, minCellHeight: 16, valign: 'middle', textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15 },
    headStyles: { fillColor: DARK, textColor: 255, minCellHeight: 6 }, columnStyles: { 0: { cellWidth: 40, fontStyle: 'bold' }, 2: { cellWidth: 52 }, 3: { cellWidth: 26 } },
    didDrawCell: (d) => {
      if (d.section !== 'body' || d.column.index !== 2) return;
      const s = rec.signers[d.row.index]; if (!s?.sig?.data) return;
      const h = d.cell.height - 3; const w = Math.min(d.cell.width - 3, (h * (s.sig.w || 3)) / (s.sig.h || 1));
      try { doc.addImage(s.sig.data, 'PNG', d.cell.x + 1.5, d.cell.y + 1.5, w, h); } catch { /* bad image */ }
    },
  });
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) { doc.setPage(i); font('normal', 7.4, GREY); doc.text(`FSCF IRELAND LTD · COPPONAGH, BAILIEBOROUGH, CO. CAVAN, A82 YK46 · ${rec.ref} · PAGE ${i} OF ${pages}`, W / 2, 291, { align: 'center' }); }
  stampDoc(doc, 'frm-' + (rec.tplId || ''), rec.docCtl);
  return doc.output('blob');
}
