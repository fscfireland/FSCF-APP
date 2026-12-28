// Service docket (owner, 28 Dec 2026): the app copy of his duplicate docket book printed by Ferdia Print
// ("DOCKET BOOK.pdf", proof emailed 1 Jul 2026): "Fire Door Inspection Service Certificate" – location, date,
// description of work, declaration, on-site responsible person + service provider (signature, name, date).
// Wording = the owner's own docket (FSCF document); company name updated to FSCF Ireland Ltd (owner, 28 Dec 2026).
// Duplicate book = two copies in one PDF: COPY 1 CLIENT, COPY 2 FSCF IRELAND LTD. Numbered SD-YYYY-NNNN.
// FSCF-SD-01 (doccontrol.js).
import { loadJsPdf, fitImage } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc, docCurrent } from './doccontrol.js';
import { loadPdfJs } from './files.js';

const W = 210, H = 297, M = 20, CW = W - 2 * M;
const INK = [21, 33, 44], MUTED = [90, 100, 110], LINE = [205, 211, 218], SOFT = [242, 244, 246], COP = [194, 103, 44], BLUE = [40, 80, 140];
const t = (s) => String(s ?? '').replace(/›/g, '>').replace(/[^\u0000-ÿ€‘’“”–—•…×✓]/g, '?');

export const SD_TITLE = 'Fire Door Inspection Service Certificate';
export const SD_SUB = 'Certification of Fire Door Safety Check';
export const SD_INTRO = 'This is to certify that a comprehensive inspection and check of the fire doors has been carried out at the specified location as outlined below and as per client check agreed pre inspection.';
export const SD_WORK = 'Fire door(s) should be checked for proper installation, operation, labeling, and compliance with safety standards. Any deficiencies noted and corrective actions recommended or taken have been recorded separately and supplied to the client.';
export const SD_DECL = 'By signing below, both the on-site responsible person and the service provider confirm that the fire door inspection was completed on the above date, and all relevant checks were performed according to applicable safety standards and client check.';
export const SD_KEEP = 'Please retain this declaration for your records and as proof of compliance with fire safety regulations.';
export const SD_FOOT = ['FSCF Ireland Ltd, Copponagh, Bailieborough, Co. Cavan, A82YK46.', 'V.A.T. No: 7345019I Call: (+353) 83 100 7192'];

// info: { no, location, date (dd/mm/yyyy), work, extra, client {name, data, w, h, date}, fscf {name, data, w, h, date} }
export async function docketPdf(lists, info) {
  const jsPDF = await loadJsPdf();
  const doc = capsPdf(new jsPDF({ unit: 'mm', format: 'a4', compress: true }));
  const font = (st, sz, col = INK) => { doc.setFont('helvetica', st); doc.setFontSize(sz); doc.setTextColor(...col); };
  const sigImg = (s, x, y, w, h) => { if (!s?.data) return; const k = Math.min(w / (s.w || 3), h / (s.h || 1)); try { doc.addImage(s.data, 'PNG', x, y + h - (s.h || 1) * k, (s.w || 3) * k, (s.h || 1) * k); } catch { /* bad image */ } };
  const ctl = info.docCtl?.no ? info.docCtl : docCurrent('oth-docket');
  const copies = ['COPY 1 · CLIENT', 'COPY 2 · FSCF IRELAND LTD'];
  copies.forEach((copy, ci) => {
    if (ci) doc.addPage();
    let y = 14;
    font('bold', 8, COP); doc.text(t(copy), W - M, y, { align: 'right' });
    font('bold', 10, INK); doc.text(t(`No. ${info.no}`), M, y);
    font('normal', 7.5, MUTED); doc.text(t(`${ctl?.no || 'FSCF-SD-01'} REV ${ctl?.rev ?? 0}`), W - M, y + 4, { align: 'right' });
    y += 4;
    if (lists?.logoBanner) { const r = fitImage(doc, lists.logoBanner, M + 25, y, CW - 50, 30, 'center'); y += 30 + 2 - (30 - r.h) / 2; } else y += 10;
    y += 6;
    font('normal', 17); doc.text(t(SD_TITLE), W / 2, y, { align: 'center' });
    y += 7;
    font('normal', 11, MUTED); doc.text(t(SD_SUB), W / 2, y, { align: 'center' });
    y += 8;
    font('normal', 9.5);
    const intro = doc.splitTextToSize(t(SD_INTRO), CW); doc.text(intro, M, y); y += intro.length * 4.6 + 3;
    // details table
    const lab = 52;
    const row = (label, val, minH) => {
      font('normal', 9.5);
      const lines = doc.splitTextToSize(t(val || ''), CW - lab - 6);
      const h = Math.max(minH, lines.length * 4.6 + 6);
      doc.setFillColor(...SOFT); doc.rect(M, y, lab, h, 'F');
      doc.setDrawColor(...LINE); doc.setLineWidth(0.2); doc.rect(M, y, CW, h); doc.line(M + lab, y, M + lab, y + h);
      font('bold', 9.5); doc.text(t(label), M + 2.5, y + 5.5);
      font('normal', 9.5); doc.text(lines, M + lab + 3, y + 5.5);
      y += h;
    };
    row('Location:', info.location, 14);
    row('Date of Inspection:', info.date, 10);
    row('Description of Work:', SD_WORK + (info.extra ? '\n' + info.extra : ''), 20);
    y += 7;
    font('normal', 13, BLUE); doc.text('Declaration', M, y); y += 6;
    font('normal', 9.5);
    const dl = doc.splitTextToSize(t(SD_DECL), CW); doc.text(dl, M, y); y += dl.length * 4.6 + 3;
    // signatures: two columns, rows Signature / Name / Date
    const cw = CW / 2;
    doc.setFillColor(...SOFT); doc.rect(M, y, CW, 7, 'F');
    doc.setDrawColor(...LINE); doc.rect(M, y, CW, 7);
    font('bold', 9.5); doc.text('On-Site Responsible Person', M + 2.5, y + 4.8); doc.text('Service Provider', M + cw + 2.5, y + 4.8);
    y += 7;
    const sides = [info.client || {}, info.fscf || {}];
    for (const [label, h] of [['Signature:', 20], ['Name:', 12], ['Date:', 12]]) {
      doc.setDrawColor(...LINE); doc.rect(M, y, CW, h); doc.line(M + cw, y, M + cw, y + h);
      sides.forEach((s, i) => {
        const x = M + i * cw;
        font('normal', 9.5); doc.text(label, x + 2.5, y + 5);
        if (label === 'Signature:') sigImg(s, x + 4, y + 6, cw - 12, 12);
        else { const v = label === 'Name:' ? s.name : s.data ? s.date : ''; if (v) { font('bold', 10); doc.text(t(v), x + 18, y + 9); } }
        doc.setDrawColor(...MUTED); doc.setLineWidth(0.15); doc.line(x + 4, y + h - 2, x + cw - 6, y + h - 2); doc.setDrawColor(...LINE); doc.setLineWidth(0.2);
      });
      y += h;
    }
    y += 5;
    font('normal', 9.5);
    const kp = doc.splitTextToSize(t(SD_KEEP), CW); doc.text(kp, M, y); y += kp.length * 4.6;
    font('normal', 9.5); doc.text(t(SD_FOOT[0]), W / 2, H - 22, { align: 'center' }); doc.text(t(SD_FOOT[1]), W / 2, H - 17.5, { align: 'center' });
  });
  stampDoc(doc, 'oth-docket', ctl);
  return doc;
}

// first page of a PDF as a JPEG Blob (for the end of service report's client declaration)
export async function pdfPageJpeg(blob, px = 1400) {
  const pdfjs = await loadPdfJs();
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
  try {
    const page = await pdf.getPage(1);
    const v1 = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: px / v1.width });
    const c = document.createElement('canvas');
    c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: g, viewport: vp }).promise;
    return await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.85));
  } finally { await pdf.destroy(); }
}
