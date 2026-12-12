// Update training modules (owner, 30 Nov 2026): the owner uploads his new training manual PDF in the app, types its
// revision, and the app cuts it into one PDF per module at each module heading ("21.1 MODULE — THE FIRE DOOR LEAF").
// Where a module starts part-way down a page, that page is cropped at the heading so no module shows another's text.
// Pages before the first module (cover, contents) are left out.
import { loadPdfJs, loadScript } from './files.js';

const PDFLIB = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
const HEAD = /^(\d{1,3}\.\d{1,3})\s+MODULE\s*[—–-]\s*(.*)$/i;

// text lines of a page, top to bottom: { text, top } (top = distance from the top of the page, in PDF points)
async function pageLines(page) {
  const vp = page.getViewport({ scale: 1 });
  const tc = await page.getTextContent();
  const rows = [];
  for (const it of tc.items) {
    if (!it.str?.trim()) continue;
    const y = it.transform[5]; const h = Math.abs(it.transform[3]) || it.height || 10;
    let r = rows.find((x) => Math.abs(x.y - y) < 2);
    if (!r) rows.push((r = { y, h, parts: [] }));
    r.parts.push([it.transform[4], it.str]); r.h = Math.max(r.h, h);
  }
  return rows.map((r) => ({ text: r.parts.sort((a, b) => a[0] - b[0]).map((p) => p[1]).join('').replace(/\s+/g, ' ').trim(), top: vp.height - r.y - r.h, height: vp.height }))
    .sort((a, b) => a.top - b.top);
}

// find every module heading in the manual: [{ mod, subject, page, top }]
export async function findModules(file, known = {}) {
  const pdfjs = await loadPdfJs();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data: bytes.slice() }).promise;
  const heads = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    for (const l of await pageLines(await pdf.getPage(p))) {
      // "21.1 MODULE — THE FIRE DOOR LEAF", or a known module's own title written plainly ("21.0 Professional Accreditation …")
      let m = HEAD.exec(l.text);
      if (!m && !l.text.includes('..')) { const k = /^(\d{1,3}\.\d{1,3})\s+(.+)$/.exec(l.text); if (k && known[k[1]] && k[2].trim().toUpperCase() === known[k[1]]) m = k; }
      if (m && !heads.some((h) => h.mod === m[1])) heads.push({ mod: m[1], subject: m[2].trim().toUpperCase(), page: p - 1, top: l.top, height: l.height });
    }
  }
  return { bytes, heads, pages: pdf.numPages };
}

// one PDF per module. known: { '21.1': 'THE FIRE DOOR LEAF', … } gives the full subject when a heading wraps onto two lines.
export async function splitModules(file, rev, known = {}) {
  const { bytes, heads, pages } = await findModules(file, known);
  if (!heads.length) throw new Error('No module headings found. Each module should start with a heading like "21.1 MODULE — THE FIRE DOOR LEAF".');
  await loadScript(PDFLIB);
  const { PDFDocument, StandardFonts, rgb } = window.PDFLib;
  const src = await PDFDocument.load(bytes);
  const out = [];
  for (let i = 0; i < heads.length; i++) {
    const h = heads[i]; const next = heads[i + 1];
    const subject = known[h.mod] || h.subject;
    const title = `MODULE ${h.mod} - ${subject} - REV ${rev}`;
    const last = next ? (next.top > 130 ? next.page : next.page - 1) : pages - 1;
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    const idx = []; for (let p = h.page; p <= last; p++) idx.push(p);
    const copied = await doc.copyPages(src, idx);
    copied.forEach((pg, k) => {
      const p = idx[k]; const { width, height } = pg.getSize();
      const top = p === h.page ? Math.max(0, h.top - 6) : 0; // crop above this module's heading
      const bottom = next && p === next.page ? Math.max(top + 20, next.top - 8) : height; // crop at the next module's heading
      if (top > 0 || bottom < height) { pg.setCropBox(0, height - bottom, width, bottom - top); pg.setMediaBox(0, height - bottom, width, bottom - top); }
      doc.addPage(pg);
      if (top === 0) pg.drawText(title, { x: 40, y: height - 22, size: 8, font, color: rgb(0.14, 0.16, 0.18) });
    });
    doc.setTitle(title); doc.setAuthor('FSCF Ireland Ltd');
    const blob = new Blob([await doc.save()], { type: 'application/pdf' });
    out.push({ mod: h.mod, subject, title, blob, pages: idx.length });
  }
  return out;
}
