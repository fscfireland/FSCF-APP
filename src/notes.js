// Voice notes (owner, 1 Dec 2026, "like Plaud"): dictate a note, tidy it with Claude if wanted, keep it editable, and make
// a PDF in the FSCF layout. A note is a settings row (kind 'note') so it syncs per record across devices:
// { id: 'note-<uid>', kind: 'note', title, raw, tidy: { title, summary, sections[{heading, points[]}], actions[{text, who, when}] },
//   projectId, doorId, where, createdAt, versions: [{ at, raw, tidy }], fileId }.
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';

const INK = [30, 30, 30]; const ORANGE = [194, 103, 44]; const GREY = [100, 100, 100]; const DARK = [35, 40, 45];

export async function notePdf(note) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const M = 16; const CW = W - 2 * M; const BOTTOM = 280;
  let y = 20;
  const font = (s, z, c = INK) => { doc.setFont('helvetica', s); doc.setFontSize(z); doc.setTextColor(...c); };
  const need = (h) => { if (y + h > BOTTOM) { doc.addPage(); y = 20; } };
  const para = (t, z = 10, c = INK, style = 'normal', indent = 0) => { font(style, z, c); for (const ln of doc.splitTextToSize(String(t), CW - indent)) { need(5.5); doc.text(ln, M + indent, y); y += z * 0.47; } y += 1.5; };
  const bullet = (t) => { font('normal', 10); const lines = doc.splitTextToSize(String(t), CW - 7); need(lines.length * 4.8 + 1); doc.text('•', M + 1.5, y); lines.forEach((ln, k) => doc.text(ln, M + 7, y + k * 4.8)); y += lines.length * 4.8 + 1.2; };
  const T = note.tidy || null;
  font('bold', 20, ORANGE); doc.text('FSCF IRELAND LTD', M, y); y += 6;
  font('normal', 8.4, GREY); doc.text('Fire Door Inspection · Remedial Repair · Fire Stopping · Installation', M, y); y += 5;
  doc.setDrawColor(...ORANGE); doc.setLineWidth(0.6); doc.line(M, y, W - M, y); y += 8;
  para(T?.title || note.title || 'Note', 15, INK, 'bold');
  const meta = [note.date ? `Date ${new Date(note.date + 'T12:00:00').toLocaleDateString('en-IE', { dateStyle: 'medium' })}` : '', `Note made ${new Date(note.createdAt || Date.now()).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' })}`, note.updatedAt && note.updatedAt !== note.createdAt ? `updated ${new Date(note.updatedAt).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' })}` : '', note.where || ''].filter(Boolean).join(' · ');
  para(meta, 8.6, GREY);
  y += 2;
  if (T) {
    if (T.summary) { para('Summary', 11.5, ORANGE, 'bold'); para(T.summary); }
    for (const s of T.sections || []) { need(14); para(s.heading, 11.5, ORANGE, 'bold'); for (const pnt of s.points || []) bullet(pnt); y += 1; }
    if (T.actions?.length) {
      need(20); para('Actions', 11.5, ORANGE, 'bold');
      doc.autoTable({ startY: y, margin: { left: M, right: M }, theme: 'grid', head: [['Action', 'Who', 'When']], body: T.actions.map((a) => [a.text, a.who || '', a.when || '']), styles: { fontSize: 9, cellPadding: 1.8, textColor: INK, valign: 'top' }, headStyles: { fillColor: DARK, textColor: 255 }, columnStyles: { 1: { cellWidth: 32 }, 2: { cellWidth: 30 } } });
      y = doc.lastAutoTable.finalY + 6;
    }
    if (note.raw) { need(16); para('As dictated', 10, GREY, 'bold'); para(note.raw, 8.6, GREY); }
    need(8); para('Tidied by Claude from the dictation above; check it before relying on it.', 7.8, GREY, 'italic');
  } else {
    para(note.raw || '', 10.5);
  }
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); font('normal', 7.4, GREY); doc.text(`FSCF IRELAND LTD · COPPONAGH, BAILIEBOROUGH, CO. CAVAN, A82 YK46 · NOTE · PAGE ${i} OF ${n}`, W / 2, 291, { align: 'center' }); }
  stampDoc(doc, 'oth-note');
  return doc.output('blob');
}
