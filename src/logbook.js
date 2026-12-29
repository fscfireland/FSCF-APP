import { baOf } from './photopairs.js';
// Door logbook (roadmap, owner 1 Dec 2026): one section per door with its whole history –
// details, every inspection (current + earlier ones kept in `history`), repairs done and checked,
// signs, products, photos, the same door on other services and the change log.
// Never prices (rule 4) and never access codes (security, v0.55.1).
import { typeByNo, typeCaption } from './doortypes.js';
import { gapLine, naLine } from './gaps.js';
const dtLine = (d) => { const t = typeByNo(d.dtype); return t ? `Type ${t.no} · ${typeCaption(t)}${d.panelsSolid && (t.side || t.over) ? ' (panels solid)' : ''}` : d.dtype === 'x' ? 'Not on the door types sheet' : ''; };
import { artName, artRemedial } from './arts.js';
import { loadJsPdf, reportBanner, videoNote } from './report.js';
import { capsPdf } from './caps.js';
import * as db from './db.js';
import { statusById, doorActions, doorRecs, questionsFor, useScheme, zoneText, riskText, matLabel, DOOR_TYPE_NOTES, fdStatusNote, LEAF_KEY } from './defaults.js';
import { coLine, CO_REF } from './clearop.js';
import { replacementLine, mfssLine } from './fields.js';
import { fstopLine } from './fstop.js';
import { remedialItems } from './remedial.js';
import { isVideo } from './media.js';
import { videoLink } from './sync.js';
import { fmtDate } from './ui.js';
import { stampDoc } from './doccontrol.js';

const A4 = { w: 210, h: 297 };
const M = 16;
const CW = A4.w - M * 2;
const C = { ink: [21, 33, 44], ink2: [76, 92, 107], muted: [120, 133, 145], line: [213, 220, 227], soft: [243, 245, 247], copper: [194, 103, 44], accent: [35, 40, 45] };
const ST = { not_inspected: [91, 104, 117], na: [154, 166, 177], pass: [46, 133, 64], fail: [204, 42, 31], no_access: [217, 138, 0], repaired: [33, 102, 196] };
const t = (s) => String(s ?? '').replace(/›/g, '>').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/[^\u0000-ÿ€‘’“”–—•…×]/g, '?');
const when = (iso) => (iso ? fmtDate(String(iso).slice(0, 10)) + (String(iso).length > 10 ? ' ' + new Date(iso).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' }) : '') : '');
const stLabel = (s) => statusById[s || 'not_inspected']?.label || '';

async function imgOf(blob) {
  if (!blob) return null;
  try {
    const bmp = await createImageBitmap(blob);
    const k = Math.min(1, 480 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return { data: c.toDataURL('image/jpeg', 0.7), w: c.width, h: c.height };
  } catch { return null; }
}

// project, doors (live records), lists (with questions = every kit's questions),
// opts: { planNames: {planId: name}, family: {doorId: [label…]}, onProgress }
export async function logbookPdf(project, doors, lists, opts = {}) {
  const { planNames = {}, family = {}, onProgress = () => {} } = opts;
  onProgress('Loading PDF tools…');
  const jsPDF = await loadJsPdf();
  const doc = capsPdf(new jsPDF({ unit: 'mm', format: 'a4', compress: true }));
  const answers = useScheme(project).answers || {};
  const questions = (lists.questions || []).filter((q) => q.text?.trim() && !q.hidden);
  let y = M;
  let hadVideo = false;
  const font = (style, size, color = C.ink) => { doc.setFont('helvetica', style); doc.setFontSize(size); doc.setTextColor(...color); };
  const ensure = (h) => { if (y + h > A4.h - M - 8) { doc.addPage(); y = M + 10; } };
  const sub = (s) => { ensure(14); font('bold', 11.5, C.accent); doc.text(t(s), M, y + 5); doc.setFillColor(...C.copper); doc.rect(M, y + 6.8, CW, 0.5, 'F'); y += 10; };
  const para = (s, size = 9, color = C.ink) => { font('normal', size, color); const ls = doc.splitTextToSize(t(s), CW); for (const l of ls) { ensure(size * 0.45); doc.text(l, M, y + size * 0.35); y += size * 0.45; } y += 1.5; };
  const table = (head, body, extra = {}) => {
    if (!body.length) return;
    doc.autoTable({ startY: y, margin: { left: M, right: M, top: M + 10 }, head: [head], body, styles: { font: 'helvetica', fontSize: 8.3, cellPadding: 1.5, textColor: C.ink, lineColor: C.line, lineWidth: 0.15 }, headStyles: { fillColor: C.soft, textColor: C.ink2, fontStyle: 'bold' }, ...extra });
    y = doc.lastAutoTable.finalY + 4;
  };

  // cover
  const top = reportBanner(doc, lists, 'Door logbook');
  y = Math.max(84, top + 18);
  font('bold', 20); const sl = doc.splitTextToSize(t(project.site || 'Site'), CW); doc.text(sl, M, y); y += sl.length * 9 + 2;
  for (const [k, v] of [['Client', project.client], ['Address', project.address], ['Doors in this logbook', String(doors.length)], ['Made on', fmtDate(new Date().toISOString().slice(0, 10))]].filter((r) => r[1])) {
    font('normal', 10, C.ink2); doc.text(t(k), M, y); font('normal', 11); const ls = doc.splitTextToSize(t(v), CW - 46); doc.text(ls, M + 46, y); y += Math.max(7, ls.length * 5 + 2);
  }
  y += 4;
  para('Each door\'s record in one place: its details, every inspection with the checks, fail items and remedial work, repairs done and who checked them, signs and products fitted, photos, and a log of every change made in the app. Fail items and remedials carry the reference to the standard or guidance they come from, as recorded at the time. Kept as the door\'s inspection and maintenance record (FSCF practice, source to be confirmed).', 9.5, C.ink2);
  y += 2;
  table(['Door', 'Location', 'Drawing', 'Result', 'Last inspected'], doors.map((d) => [d.ref || String(d.pinNo || '').padStart(3, '0'), t(d.location || ''), t(planNames[d.planId] || 'No drawing'), stLabel(d.status), fmtDate(d.inspectedOn) || '–']), { columnStyles: { 0: { cellWidth: 16 }, 3: { cellWidth: 26 }, 4: { cellWidth: 26 } } });

  let i = 0;
  for (const d of doors) {
    onProgress(`Door ${++i} of ${doors.length}…`);
    doc.addPage(); y = M + 10;
    const ref = d.ref || String(d.pinNo || '').padStart(3, '0');
    doc.setFillColor(...C.accent); doc.rect(M, y, CW, 13, 'F'); doc.setFillColor(...C.copper); doc.rect(M, y + 13, CW, 0.9, 'F');
    font('bold', 13, [255, 255, 255]); doc.text(t(`DOOR ${ref}${d.location ? ' · ' + d.location : ''}`).slice(0, 70), M + 3, y + 8.6);
    y += 18;
    font('normal', 9, C.ink2); doc.text(t([project.site, planNames[d.planId] || 'No drawing'].filter(Boolean).join(' · ')), M, y); y += 5;

    sub('Door details');
    const det = [['Pin ref', ref], ['Location', d.location], ['Drawing', planNames[d.planId] || 'No drawing'], ['Door type', d.doorType], ['Door style (FSCF-DT-01)', dtLine(d)], ['Gap and force readings', gapLine(d)], ['No access', naLine(d)], ['Leaf / swing', d.leaf], ['Fire door status', d.fdStatus], ['Fire alarm zone', zoneText(d)], ['Category', d.category], ['Risk rating', riskText(d)], ['Replacement', replacementLine(d)], ['Clear opening at 90°', d.clearOp && d.replacement ? `${coLine(d.clearOp)} (${CO_REF})` : ''], ['Architrave survey', mfssLine(d)], ['Penetration', fstopLine(d)], ['Door label fitted', d.labelAt ? fmtDate(String(d.labelAt).slice(0, 10)) : ''], ['Access', d.access && d.access !== 'none' ? (d.access === 'code' ? 'Code (not shown)' : 'Swipe') : ''], ['Current result', stLabel(d.status)], ['Inspected on', fmtDate(d.inspectedOn)], ['Inspected by', d.inspectedBy], ['Next inspection due', fmtDate(d.nextDue)], ['Added to the app', fmtDate(String(d.createdAt || '').slice(0, 10))]].filter((r) => r[1]);
    table(['Detail', ''], det.map(([k, v]) => [t(k), t(v)]), { showHead: 'never', columnStyles: { 0: { cellWidth: 44, textColor: C.ink2 }, 1: { fontStyle: 'bold' } } });
    const notes = [DOOR_TYPE_NOTES.find(([re]) => re.test(d.doorType || ''))?.[1], fdStatusNote(d.fdStatus), d.leaf ? 'Leaf / swing key: ' + LEAF_KEY : ''].filter(Boolean);
    for (const n of notes) para(n, 7.6, C.muted);

    // inspections: current first, then the earlier ones kept in history (newest first)
    const visits = [{ ...d, _cur: true }, ...[...(d.history || [])].sort((a, b) => String(b.inspectedOn || b.savedAt || '').localeCompare(String(a.inspectedOn || a.savedAt || '')))]
      .filter((v) => v._cur ? v.inspectedOn || v.status && v.status !== 'not_inspected' || Object.keys(v.checks || {}).length || (v.defects || []).length : true);
    sub(`Inspections (${visits.length})`);
    if (!visits.length) para('Not inspected yet.', 9, C.muted);
    table(['Date', 'Result', 'Inspected by', 'Fail items'], visits.map((v) => [fmtDate(v.inspectedOn) || (v._cur ? 'Current' : fmtDate(String(v.savedAt || '').slice(0, 10))), stLabel(v.status), t(v.inspectedBy || ''), String((v.defects || []).length)]), {
      columnStyles: { 0: { cellWidth: 28 }, 1: { cellWidth: 30, fontStyle: 'bold' }, 3: { cellWidth: 20, halign: 'center' } },
      didParseCell: (h) => { if (h.section === 'body' && h.column.index === 1) h.cell.styles.textColor = ST[visits[h.row.index].status || 'not_inspected'] || C.ink; },
    });
    for (const v of visits) {
      ensure(20);
      font('bold', 10, C.ink); doc.text(t(`${v._cur ? 'Latest inspection' : 'Inspection'} ${fmtDate(v.inspectedOn) || ''} · ${stLabel(v.status)}`), M, y + 4); y += 7;
      const qs = questionsFor(v, questions).filter((q) => v.checks?.[q.id]?.answer);
      table(['Check', 'Result'], qs.map((q) => [t(q.text || v.checks[q.id].text || '') + (v.checks[q.id].note ? t('\nNote: ' + v.checks[q.id].note) : ''), t(answers[v.checks[q.id].answer] || v.checks[q.id].answer)]), {
        columnStyles: { 1: { cellWidth: 22, halign: 'center', fontStyle: 'bold' } },
        didParseCell: (h) => { if (h.section === 'body' && h.column.index === 1) { const a = v.checks[qs[h.row.index].id].answer; h.cell.styles.textColor = a === 'fail' ? ST.fail : a === 'pass' ? ST.pass : C.muted; } },
      });
      table(['Fail item', 'Remedial work required'], (v.defects || []).map((x) => [t(x.label) + (Number(x.qty) > 1 ? ` (×${x.qty})` : ''), t(x.remedial || '') + (x.art ? t('\n' + x.art) : '')]), { headStyles: { fillColor: ST.fail, textColor: [255, 255, 255], fontStyle: 'bold' }, columnStyles: { 0: { cellWidth: 70, fontStyle: 'bold' } } });
      if ((v.arts || []).some((k) => artName(k))) table(['Repair technique', 'Work'], v.arts.filter((k) => artName(k)).map((k) => [t(artName(k)), t(artRemedial(k))]), { columnStyles: { 0: { cellWidth: 70, fontStyle: 'bold' } } });
      const acts = v._cur ? doorRecs(d) : (v.actions || []);
      if (acts.length) table(['Recommended action'], acts.map((a) => [t(a)]));
      if ((v.tasks || []).length) table(['Work done (call-out)', 'Done'], v.tasks.map((x) => [t(x.text), x.done ? t('Yes' + (x.doneAt ? ' ' + new Date(x.doneAt).toLocaleDateString('en-IE') : '')) : 'No']), { columnStyles: { 1: { cellWidth: 30, halign: 'center', fontStyle: 'bold' } } });
      if (v.notes) para('Notes: ' + v.notes, 8.8, C.ink2);
    }

    // repairs (remedial items of the current record) with who did and who checked them
    const items = remedialItems(d);
    if (items.length) {
      sub('Repairs');
      table(['Repair item', 'Done', 'Checked'], items.map((it) => { const r = d.remedials?.[it.key] || {}; return [t(it.text) + (it.qty > 1 ? ` (×${it.qty})` : ''), r.done ? t([r.by, when(r.at)].filter(Boolean).join('\n') || 'Yes') : 'Not yet', r.verified ? t([r.vby, when(r.vat)].filter(Boolean).join('\n')) : '–']; }), { columnStyles: { 1: { cellWidth: 34 }, 2: { cellWidth: 34 } } });
    }
    if ((d.signs || []).length) { sub('Signs'); table(['Sign', 'Face', 'Qty', 'Status'], d.signs.map((x) => [t(x.type), t(x.face || ''), String(Number(x.qty) || 0), x.state === 'fitted' ? 'Fitted' : 'Needed'])); }
    const mats = (d.materials || []).filter((m) => m.name && Number(m.qty) > 0);
    if (mats.length) { sub('Products'); table(['Product', 'Qty'], mats.map((m) => [t(matLabel(m)), `${m.qty} ${t(m.unit || '')}`]), { columnStyles: { 1: { cellWidth: 26 } } }); }

    // photos, oldest first, with what they were taken for
    const photos = await db.doorPhotos(d.id);
    if (photos.length) {
      const cols = 4; const gap = 3; const w = (CW - gap * (cols - 1)) / cols; const h = w * 0.75;
      ensure(h + 24); // keep the heading with the first row
      sub(`Photos (${photos.length})`);
      let c = 0;
      for (const p of photos) {
        if (c === 0) ensure(h + 9);
        const x = M + c * (w + gap);
        doc.setFillColor(...C.soft); doc.rect(x, y, w, h, 'F');
        const im = isVideo(p) ? null : await imgOf(p.thumb || p.blob);
        if (im) { const k = Math.min(w / im.w, h / im.h); doc.addImage(im.data, 'JPEG', x + (w - im.w * k) / 2, y + (h - im.h * k) / 2, im.w * k, im.h * k, undefined, 'FAST'); }
        else if (isVideo(p)) {
          hadVideo = true;
          const link = p.link || (await videoLink(p.id));
          const vi = p.thumb ? await imgOf(p.thumb) : null;
          if (vi) { const k = Math.min(w / vi.w, h / vi.h); doc.addImage(vi.data, 'JPEG', x + (w - vi.w * k) / 2, y + (h - vi.h * k) / 2, vi.w * k, vi.h * k, undefined, 'FAST'); }
          const cx = x + w / 2; const cy = y + h / 2;
          doc.setFillColor(...(link ? C.copper : C.ink)); doc.circle(cx, cy, 4.5, 'F');
          doc.setFillColor(255, 255, 255); doc.triangle(cx - 1.5, cy - 2.4, cx - 1.5, cy + 2.4, cx + 2.6, cy, 'F');
          font('bold', 6.5, [255, 255, 255]); doc.text(link ? 'Tap to play' : 'Video', cx, y + h - 1.5, { align: 'center' });
          if (link) doc.link(x, y, w, h, { url: link });
        }
        else { font('normal', 8, C.muted); doc.text('Photo', x + w / 2, y + h / 2, { align: 'center' }); }
        const ba = baOf(p);
        const tag = (p.stage === 'repair' ? 'Repair' : p.defectKey ? 'Fail item' : p.inspection ? 'Insp. ' + fmtDate(p.inspection) : 'Inspection') + (ba ? (ba === 'before' ? ' · before' : ' · after') : '');
        font('normal', 6.8, p.defectKey ? ST.fail : C.ink2); doc.text(t(`${fmtDate(String(p.createdAt || '').slice(0, 10))} · ${tag}`), x, y + h + 3.2);
        if (++c === cols) { c = 0; y += h + 6; }
      }
      if (c) y += h + 6;
    }

    if ((family[d.id] || []).length) { sub('This door on other services'); table(['Service'], family[d.id].map((l) => [t(l)])); }

    const log = [...(d.log || [])].reverse();
    if (log.length) {
      sub(`Change log (${log.length})`);
      table(['When', 'Who', 'What changed'], log.map((e) => [when(e.at), t(e.by || ''), t(e.text || '')]), { styles: { font: 'helvetica', fontSize: 7.3, cellPadding: 1.1, textColor: C.ink, lineColor: C.line, lineWidth: 0.12 }, columnStyles: { 0: { cellWidth: 30 }, 1: { cellWidth: 28 } } });
    }
  }

  if (hadVideo) { y += 4; para(videoNote(), 7.5, C.muted); }

  // running header + page numbers
  const n = doc.getNumberOfPages();
  for (let p = 1; p <= n; p++) {
    doc.setPage(p);
    font('normal', 7.5, C.muted);
    if (p > 1) doc.text(t(`DOOR LOGBOOK · ${project.site || ''}`), M, M);
    doc.text(t(`Page ${p} of ${n}`), A4.w - M, A4.h - 8, { align: 'right' });
    doc.text(t('FSCF Ireland Ltd · door logbook made by the FSCF app'), M, A4.h - 8);
  }
  stampDoc(doc, 'rep-log');
  return doc.output('blob');
}
