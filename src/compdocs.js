// Company documents with expiry dates + contractor pack (owner, 9 Dec 2026: "1 and 2 … pull them from google drive").
// Each document is a settings row `cdoc-<id>` (kind 'companyDoc') so it merges per record across devices:
//   { title, cat, holder, issuer, ref, issued, expires, notes, inPack, driveId, fileId, history [{at, before}] }
// The file itself is kept in My files › Company documents (file record has cdocId). Expiry warning 30 days ahead
// (owner asked for 30 days, 9 Dec 2026). The contractor pack = one PDF: cover with company details and a contents
// table (document, issuer, ref, valid until), then each document's pages (PDF pages copied, photos placed on A4).
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { loadScript } from './files.js';

export const CDOC_FOLDER = 'Company documents';
export const PACK_FOLDER = 'Contractor packs';
export const CDOC_WARN_DAYS = 30;
export const CDOC_CATS = ['Insurance', 'Tax & company', 'Safety cards & training', 'Qualifications & CPD', 'Health & safety', 'Company profile', 'Other'];

// Found in the owner's Google Drive on 9 Dec 2026 (latest copy of each). Dates read from the documents themselves,
// except Safe Pass and Manual handling, where the expiry is in the file name (check the card for the exact day).
// [key, cat, title, issuer, ref, issued, expires, driveId, note, inPack]
export const CDOC_SEED = [
  ['pl', 'Insurance', 'Public liability insurance (AXA Tradesmen)', 'AXA Insurance dac via Sound Insurance', 'Policy 05/28/151435038', '2026-05-19', '2027-05-18', '1V4UpxD-N4xlSwuKKw37qR5E8BZ6EiD--',
    'Public liability €6,500,000. Employers liability: not insured on this policy (becomes operative only while labour-only sub-contractors are employed, endorsement 901). Height work over 15 m excluded.', true],
  ['pi', 'Insurance', 'Professional indemnity insurance (Hiscox)', 'Hiscox SA via Sound Insurance', 'Policy HU PI6 8689549', '2026-03-20', '2027-03-19', '1AHjNYR4gkKdtSCb9fq5iF1JmhWQbrH7b',
    'Professional Risks Insurance (Health & Safety Consultants). Confirmation of cover letter: Drive 1top_HBcdswA3Fpf9kdCgi_y5pUkle48m.', true],
  ['tax', 'Tax & company', 'Tax clearance certificate (Revenue eTax clearance)', 'Revenue', 'Access number 877839', '2026-03-11', '', '1BbLGK-Smmz4Wv51cMQV2cI1FpOF0ANFv',
    'No expiry date is printed on the confirmation: check the expiry in ROS and enter it here.', true],
  ['safepass', 'Safety cards & training', 'Safe Pass – Mark Crosby', 'SOLAS', '', '', '2028-09-30', '1_jwXNMHue7Y4kg-NEvTQnVGP2e_E1NRz',
    'Expiry month from the file name (Sep 2028): check the card for the exact day.', true],
  ['manual', 'Safety cards & training', 'Manual handling – Mark Crosby', '', '', '', '2027-08-16', '1cUbwHKHNSyP-wALxsq7JE-cgV0zqMvq1',
    'Expiry from the file name (16.08.27).', true],
  ['fdis', 'Qualifications & CPD', 'FDIS Diploma in Fire Doors (DipFD) – Mark Crosby', 'FDIS (BWF-Certifire Scheme and GAI)', '', '2015-11-25', '', '1hVPeIv20zB0JSJSrTQABpSJGA5GgK1aE',
    'Awarded 25 November 2015. No expiry.', true],
  ['cpd1', 'Qualifications & CPD', 'CPD: What does competency look like for a fire door inspector? (1 hour)', 'FDIS Limited · CPD Certification Service', '', '2026-03-27', '', '1ABR6_J5GxRK59Ohz5bzYTeDx37Wiugl9', '', true],
  ['cpd2', 'Qualifications & CPD', 'CPD: Escape Door Systems (EN 13637), RIBA CPD webinar', 'ABLOY', 'Certificate 056', '2026-11-19', '', '1eEQeXsGw2-oPUA5jgLbigkWVeEshu-8U', '', true],
  ['safety', 'Health & safety', 'Health and safety statement – FSCF Ireland Ltd (Form 002, Rev 2.0)', 'FSCF Ireland Ltd', 'Form 002 Rev 002', '2026-03-01', '', '1cZ8TkkgnIK2POMqNzCwCJgimG98RiRFZ',
    'Review it when there is a significant change in the work or it is no longer valid (SHWW Act 2005, s.20). A newer Word copy (30 Sep 2026) is in Drive: FSCF_Ireland_Safety_Statement.docx.', true],
  ['flyer', 'Company profile', 'FSCF Ireland Ltd company flyer (V9)', 'FSCF Ireland Ltd', 'V9', '2026-11-12', '', '187jJYEBYqYAWEJ8S_DRXETW1rz8Sh8i4', '', true],
];

export const COMPANY = {
  name: 'FSCF Ireland Ltd',
  tag: 'Independent Fire Door Inspection, Remedial & Fire-Stopping',
  lines: ['Copponagh, Bailieborough, Co. Cavan, A82 YK46', 'Phone: 083 100 7192', 'Email: f.s.c.f.ireland@gmail.com', 'VAT No. 7345019I', 'Contact: Mark Crosby DipFD'],
};

const DAY = 864e5;
export const fmtD = (d) => (d ? new Date(d + (d.length === 10 ? 'T12:00:00' : '')).toLocaleDateString('en-IE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '');
// status of one document: { tone: red|amber|green|grey, label, days }
export function cdocStatus(x, now = Date.now()) {
  if (x.retired) return { tone: 'grey', label: 'Archived', days: null };
  if (!x.expires) return { tone: 'grey', label: 'No expiry date', days: null };
  const days = Math.floor((Date.parse(x.expires + 'T23:59:59') - now) / DAY);
  if (days < 0) return { tone: 'red', label: `Expired ${fmtD(x.expires)}`, days };
  if (days <= CDOC_WARN_DAYS) return { tone: 'amber', label: days === 0 ? 'Expires today' : `Expires in ${days} day${days === 1 ? '' : 's'}`, days };
  return { tone: 'green', label: `Valid until ${fmtD(x.expires)}`, days };
}

const CHAR = [35, 40, 45]; const COPPER = [194, 103, 44]; const INK = [30, 30, 30]; const GREY = [90, 90, 90];
const PDFLIB = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';

// docs: [{ doc, blob }] in order (blob may be null). Returns { blob, left: [titles not included] }
export async function contractorPackPdf(docs, { forWho = '', logo = '' } = {}) {
  const JsPDF = await loadJsPdf();
  const doc = capsPdf(new JsPDF({ unit: 'mm', format: 'a4' }));
  const W = 210;
  doc.setFillColor(...CHAR); doc.rect(0, 0, W, 34, 'F');
  doc.setFillColor(...COPPER); doc.rect(0, 34, W, 1.4, 'F');
  let x0 = 14;
  if (logo) { try { doc.addImage(logo, logo.includes('image/png') ? 'PNG' : 'JPEG', 12, 6, 22, 22); x0 = 38; } catch { /* no logo */ } }
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.text('FSCF IRELAND LTD', x0, 17);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.text(COMPANY.tag, x0, 24);
  let y = 50;
  doc.setTextColor(...INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.text('CONTRACTOR DOCUMENT PACK', 14, y); y += 8;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.setTextColor(...GREY);
  if (forWho) { doc.text(`Prepared for: ${forWho}`, 14, y); y += 6; }
  doc.text(`Date: ${fmtD(new Date().toISOString().slice(0, 10))}`, 14, y); y += 10;
  doc.setTextColor(...INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text('COMPANY DETAILS', 14, y); y += 6;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
  for (const l of [COMPANY.name, ...COMPANY.lines]) { doc.text(l, 14, y); y += 5.2; }
  y += 5;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text('CONTENTS', 14, y); y += 2;
  const left = [];
  const body = docs.map(({ doc: d, blob }, i) => {
    const st = cdocStatus(d);
    const ok = blob && (blob.type === 'application/pdf' || /^image\/(jpeg|png)$/.test(blob.type));
    if (!ok) left.push(d.title);
    return [String(i + 1), d.title, [d.issuer, d.ref].filter(Boolean).join(' · '), d.expires ? fmtD(d.expires) : 'No expiry', ok ? (st.tone === 'red' ? 'EXPIRED' : 'Attached') : 'Not attached'];
  });
  doc.autoTable({
    head: [['No.', 'Document', 'Issued by / reference', 'Valid until', '']], body, startY: y + 2, margin: { left: 14, right: 14, bottom: 16 }, theme: 'grid',
    styles: { fontSize: 8.8, cellPadding: 1.8, textColor: INK, lineColor: [170, 170, 170], lineWidth: 0.15, valign: 'top', overflow: 'linebreak' },
    headStyles: { fillColor: CHAR, textColor: 255, fontStyle: 'bold' }, columnStyles: { 0: { cellWidth: 10 }, 3: { cellWidth: 24 }, 4: { cellWidth: 22 } },
  });
  y = doc.lastAutoTable.finalY + 8;
  doc.setFontSize(8.4); doc.setTextColor(...GREY);
  doc.text(doc.splitTextToSize('Copies of the documents follow in the order listed. Originals are held by FSCF Ireland Ltd and are available on request. Expiry dates are as shown on each document at the date of this pack.', W - 28), 14, y);
  const cover = new Uint8Array(doc.output('arraybuffer'));

  await loadScript(PDFLIB);
  const { PDFDocument, StandardFonts, rgb } = window.PDFLib;
  const out = await PDFDocument.load(cover);
  const font = await out.embedFont(StandardFonts.HelveticaBold);
  const stamp = (page, n, title) => {
    const { width, height } = page.getSize();
    const s = `FSCF IRELAND LTD CONTRACTOR PACK · ${n}. ${title}`.toUpperCase().slice(0, 110);
    page.drawRectangle({ x: 0, y: height - 14, width, height: 14, color: rgb(1, 1, 1), opacity: 0.85 });
    page.drawText(s, { x: 18, y: height - 10, size: 7, font, color: rgb(0.76, 0.4, 0.17) });
  };
  for (const [i, { doc: d, blob }] of docs.entries()) {
    if (!blob) continue;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    try {
      if (blob.type === 'application/pdf') {
        const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const pages = await out.copyPages(src, src.getPageIndices());
        for (const p of pages) { out.addPage(p); stamp(p, i + 1, d.title); }
      } else if (/^image\/(jpeg|png)$/.test(blob.type)) {
        const img = blob.type === 'image/png' ? await out.embedPng(bytes) : await out.embedJpg(bytes);
        const page = out.addPage([595.28, 841.89]);
        const m = 36; const bw = 595.28 - 2 * m; const bh = 841.89 - 2 * m - 16;
        const k = Math.min(bw / img.width, bh / img.height);
        page.drawImage(img, { x: (595.28 - img.width * k) / 2, y: m + (bh - img.height * k) / 2, width: img.width * k, height: img.height * k });
        stamp(page, i + 1, d.title);
      }
    } catch { if (!left.includes(d.title)) left.push(d.title); }
  }
  const n = out.getPageCount(); const f2 = await out.embedFont(StandardFonts.Helvetica);
  out.getPages().forEach((p, i) => { const { width } = p.getSize(); p.drawText(`Page ${i + 1} of ${n}`, { x: width - 80, y: 12, size: 7.5, font: f2, color: rgb(0.35, 0.35, 0.35) }); });
  return { blob: new Blob([await out.save()], { type: 'application/pdf' }), left };
}
