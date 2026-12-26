// Fire door installation certificate (owner, 26 Dec 2026; mock-up 3DuM7pM3njYJqz5vodN1Fk approved, without the corner seal).
// A4: page 1 = the certificate (project, doors installed, checks with references, declaration, signatures), then the door
// schedule and products. Optional SAMPLE watermark (for a client information copy). No prices, no access codes.
// FSCF-IC-01 (doccontrol.js). Declaration wording and the photos check = FSCF practice, to be confirmed.
import { loadJsPdf, fitImage } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';
import { typeByNo } from './doortypes.js';
import { isPair } from './gaps.js';
import { ratingOf } from './fields.js';

const W = 210, H = 297, M = 17, CW = W - 2 * M;
const INK = [21, 33, 44], INK2 = [76, 92, 107], DARK = [35, 40, 45], COP = [194, 103, 44], LINE = [213, 220, 227], SOFT = [246, 241, 236];
const t = (s) => String(s ?? '').replace(/›/g, '>').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/[^\u0000-ÿ€‘’“”–—•…×✓]/g, '?');
const pad3 = (n) => String(n || '').padStart(3, '0');

// checks on every door, each with its source (rule 1; the clauses are the ones the install RAMS already cites)
export const IC_CHECKS = [
  ['Doorset matches its certification / test evidence', 'BS 8214:2026, 8'],
  ['Frame fixed and packed, frame-to-wall gap sealed', 'BS 8214:2026, 10.2–10.3'],
  ['Hinges, lock / latch with intumescent kit', 'BS 8214:2026, 10.3–10.4'],
  ['Closer fitted and adjusted, door closes and latches', 'BS 8214:2026, 10.5'],
  ['Gaps measured, intumescent and smoke seals fitted', 'BS 8214:2026, 13'],
  ['Signage fitted, doorset label in place', 'BS 8214:2026, 12, 14'],
  ['Opening force checked', 'TGD M 2022, 1.2.4.2'],
  ['Photos before / during / after kept', 'FSCF practice, source to be confirmed'],
];
export const IC_DECL = "We certify that the fire doorsets listed on this certificate were installed by FSCF Ireland Ltd in line with each doorset manufacturer's installation instructions and its certification / test evidence, and were checked on completion as shown above.";
const IC_REFS = 'Installation: BS 8214:2026 cl. 8, 10, 12–14 · BWF-Certifire Fire Door Installation Best Practice Guide · Products: Declarations of Performance (Regulation (EU) No 305/2011) · Classification: I.S. EN 13501-2. Doorset certificates, DoPs and data sheets are in the handover pack.';
const IC_OWN = "This is FSCF Ireland Ltd's own installation certificate. It is not issued under a third-party installer certification scheme.";

export function certCounts(doors) {
  const byRating = new Map(), byType = new Map();
  let leaves = 0, pairs = 0;
  for (const d of doors) {
    const r = ratingOf(d) || 'Rating not set';
    byRating.set(r, (byRating.get(r) || 0) + 1);
    const p = isPair(d); leaves += p ? 2 : 1; if (p) pairs++;
    const ty = typeByNo(d.dtype);
    if (ty) byType.set(ty.no, (byType.get(ty.no) || 0) + 1);
  }
  return { total: doors.length, byRating: [...byRating.entries()], leaves, pairs, byType: [...byType.entries()].sort((a, b) => a[0] - b[0]) };
}

// info: { no, date, project, job, address, po, client, quote, area, drawings, started, completed, range, sample,
//         sigs: { installer, client, fscf } (each {name, data, w, h} or null), fscfName, fscfPos, company }
export async function installCertPdf(doors, lists, info) {
  const jsPDF = await loadJsPdf();
  const doc = capsPdf(new jsPDF({ unit: 'mm', format: 'a4', compress: true }));
  const font = (st, sz, col = INK) => { doc.setFont('helvetica', st); doc.setFontSize(sz); doc.setTextColor(...col); };
  const banner = lists?.logoBanner, round = lists?.logoRound;
  const cnt = certCounts(doors);

  const frame = () => {
    doc.setDrawColor(...DARK); doc.setLineWidth(1.1); doc.rect(7, 7, W - 14, H - 14);
    doc.setDrawColor(...COP); doc.setLineWidth(0.35); doc.rect(9.2, 9.2, W - 18.4, H - 18.4);
    doc.setFillColor(...COP);
    for (const [x, y, sx, sy] of [[7, 7, 1, 1], [W - 7, 7, -1, 1], [7, H - 7, 1, -1], [W - 7, H - 7, -1, -1]]) {
      doc.rect(sx > 0 ? x : x - 7, sy > 0 ? y : y - 1.6, 7, 1.6, 'F'); doc.rect(sx > 0 ? x : x - 1.6, sy > 0 ? y : y - 7, 1.6, 7, 'F');
    }
  };
  const watermark = () => {
    if (!info.sample) return;
    doc.saveGraphicsState();
    try { doc.setGState(new doc.GState({ opacity: 0.12 })); } catch { /* older jsPDF: full colour, lighter tone below */ }
    font('bold', 96, [232, 196, 172]);
    doc.text('SAMPLE', W / 2 - 4, H / 2 + 30, { angle: 38, align: 'center' });
    font('bold', 13, [214, 160, 120]);
    doc.text('FOR CLIENT INFORMATION ONLY · NOT A VALID CERTIFICATE', W / 2 + 22, H / 2 + 36, { angle: 38, align: 'center' });
    doc.restoreGraphicsState();
  };
  const head = (title, sub, line) => {
    let y = 13;
    if (banner) { const r = fitImage(doc, banner, M + 30, y, CW - 60, 18, 'center'); y += 18 + 2 - (18 - r.h) / 2; }
    else { font('bold', 14, DARK); doc.text('FSCF IRELAND LTD', W / 2, y + 8, { align: 'center' }); y += 12; }
    font('bold', title.length > 20 ? 16 : 18, DARK); doc.text(t(title), W / 2, y + 6, { align: 'center' });
    font('bold', 8, COP); doc.text(t(sub), W / 2, y + 11, { align: 'center' });
    y += 14;
    doc.setFillColor(...COP); doc.rect(M, y, CW, 0.7, 'F'); y += 4.5;
    font('normal', 8, INK2);
    const [a, b, c] = line;
    doc.text(t(a), M, y); doc.text(t(b), W / 2, y, { align: 'center' }); doc.text(t(c), W - M, y, { align: 'right' });
    return y + 4;
  };
  const foot = () => {
    const co = info.company || {};
    const l1 = `FSCF Ireland Ltd · Registered in Ireland No. ${co.cro || '______'} · Registered office ${co.office || '______'}`;
    font('normal', 7, INK2);
    doc.text(doc.splitTextToSize(t(l1), CW - 18), M, H - 19);
    if (round) fitImage(doc, round, W - M - 11, H - 25, 11, 11, 'right');
  };
  const h2 = (s, y) => { font('bold', 10, DARK); doc.text(t(s), M, y + 4); doc.setDrawColor(...LINE); doc.setLineWidth(0.3); doc.line(M, y + 5.6, W - M, y + 5.6); return y + 8; };
  const sigImg = (s, x, y, w, h) => { if (!s?.data) return; const k = Math.min(w / (s.w || 3), h / (s.h || 1)); try { doc.addImage(s.data, 'PNG', x, y + h - (s.h || 1) * k, (s.w || 3) * k, (s.h || 1) * k); } catch { /* bad image */ } };

  // ---------- page 1: the certificate ----------
  frame();
  let y = head('FIRE DOOR INSTALLATION CERTIFICATE', 'REPLACEMENT FIRE DOORSETS · INSTALLED AND CHECKED', [`CERTIFICATE NO. ${info.no}`, `DATE OF ISSUE ${info.date}`, 'PAGE 1 OF {{IC_PAGES}}']);
  y = h2('PROJECT', y);
  const kv = [['PROJECT NAME', info.project, 'JOB NO.', info.job], ['SITE ADDRESS', info.address, 'ORDER / PO NO.', info.po], ['CLIENT', info.client, 'OUR QUOTE', info.quote], ['AREA / FLOORS', info.area, 'DRAWINGS', info.drawings], ['WORKS STARTED', info.started, 'COMPLETED', info.completed]];
  doc.autoTable({ startY: y, margin: { left: M, right: M }, theme: 'grid', body: kv.map((r) => r.map((v) => t(v || '–'))),
    styles: { font: 'helvetica', fontSize: 8.2, cellPadding: 1.4, textColor: INK, lineColor: LINE, lineWidth: 0.15 },
    columnStyles: { 0: { cellWidth: 30, fontStyle: 'bold', fillColor: SOFT, textColor: INK2, fontSize: 7.2 }, 1: { cellWidth: 66 }, 2: { cellWidth: 28, fontStyle: 'bold', fillColor: SOFT, textColor: INK2, fontSize: 7.2 } } });
  y = doc.lastAutoTable.finalY + 3;

  y = h2('DOORS INSTALLED', y);
  const tiles = [[String(cnt.total), 'DOORSETS IN TOTAL', true], ...cnt.byRating.slice(0, 3).map(([r, n]) => [String(n), r, false]), [String(cnt.leaves), `LEAVES${cnt.pairs ? ` (${cnt.pairs} PAIR${cnt.pairs === 1 ? '' : 'S'})` : ''}`, false]];
  const tw = (CW - (tiles.length - 1) * 2.5) / tiles.length;
  tiles.forEach(([n, l, big], i) => {
    const x = M + i * (tw + 2.5);
    doc.setFillColor(...(big ? DARK : SOFT)); doc.setDrawColor(...(big ? DARK : LINE)); doc.setLineWidth(0.2); doc.roundedRect(x, y, tw, 15, 1.5, 1.5, 'FD');
    font('bold', 16, big ? [255, 255, 255] : COP); doc.text(n, x + tw / 2, y + 7.5, { align: 'center' });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6.6); doc.setTextColor(...(big ? [235, 210, 190] : INK2));
    doc.text(doc.splitTextToSize(t(l), tw - 3)[0], x + tw / 2, y + 11.5, { align: 'center' });
  });
  y += 18;
  const more = cnt.byRating.length > 3 ? ` · Also: ${cnt.byRating.slice(3).map(([r, n]) => `${r} × ${n}`).join(', ')}` : '';
  const typesLine = (cnt.byType.length ? `Door types: ${cnt.byType.map(([n, k]) => `TYPE ${n} × ${k}`).join(' · ')} (FSCF-DT-01).` : 'Door types: see the schedule.') + more + ' Full list in the door schedule.';
  font('normal', 7.6, INK2); const tl = doc.splitTextToSize(t(typesLine), CW); doc.text(tl, M, y); y += tl.length * 3.3 + 1;

  y = h2('CHECKED ON EVERY DOOR', y);
  const colW = CW / 2;
  IC_CHECKS.forEach(([txt, ref], i) => {
    const x = M + (i % 2) * colW, yy = y + Math.floor(i / 2) * 10.8;
    doc.setFillColor(46, 133, 64); doc.circle(x + 1.8, yy + 1.6, 1.8, 'F');
    doc.setDrawColor(255, 255, 255); doc.setLineWidth(0.45); doc.lines([[0.7, 0.8], [1.4, -1.7]], x + 0.9, yy + 1.7);
    font('normal', 7.9, INK); const ls = doc.splitTextToSize(t(txt), colW - 7).slice(0, 2); doc.text(ls, x + 5, yy + 2.6);
    font('italic', 6.6, /confirmed/.test(ref) ? COP : INK2); doc.text(t(`(${ref})`), x + 5, yy + 2.6 + ls.length * 3.2);
  });
  y += Math.ceil(IC_CHECKS.length / 2) * 10.8 + 1;

  y = h2('DECLARATION', y);
  font('normal', 8.4, INK); let ls = doc.splitTextToSize(t(info.declaration || IC_DECL), CW); doc.text(ls, M, y + 2.5); y += ls.length * 3.7 + 1.5;
  font('italic', 6.8, INK2); ls = doc.splitTextToSize(t(IC_REFS), CW); doc.text(ls, M, y + 2); y += ls.length * 3 + 1;
  font('bold', 6.8, COP); ls = doc.splitTextToSize(t(IC_OWN), CW); doc.text(ls, M, y + 2); y += ls.length * 3 + 3;

  // signature boxes: installer + client, then FSCF Ireland Ltd
  const sw = (CW - 4) / 2, sh = 17;
  [['INSTALLED BY (LEAD INSTALLER)', info.sigs?.installer], ['RECEIVED BY CLIENT (OPTIONAL)', info.sigs?.client]].forEach(([lab, s], i) => {
    const x = M + i * (sw + 4);
    doc.setDrawColor(...LINE); doc.setLineWidth(0.25); doc.roundedRect(x, y, sw, sh, 1.2, 1.2);
    font('bold', 7, DARK); doc.text(lab, x + 2.5, y + 4);
    sigImg(s, x + 2.5, y + 4.8, sw * 0.55, 8);
    doc.setDrawColor(...INK2); doc.line(x + 2.5, y + 13.2, x + sw - 2.5, y + 13.2);
    font('normal', 6.3, INK2); doc.text(t(s?.name ? `${s.name} · ${s.date || info.date}` : 'NAME · SIGNATURE · DATE'), x + 2.5, y + 15.8);
  });
  y += sh + 3;
  const oh = 20;
  doc.setFillColor(...SOFT); doc.setDrawColor(...COP); doc.setLineWidth(0.35); doc.roundedRect(M, y, CW, oh, 1.5, 1.5, 'FD');
  font('bold', 7.6, COP); doc.text('SIGNED FOR AND ON BEHALF OF FSCF IRELAND LTD', M + 3, y + 4.6);
  const cells = [['NAME', info.fscfName || ''], ['POSITION', info.fscfPos || ''], ['SIGNATURE', ''], ['DATE', info.sigs?.fscf ? info.date : '']];
  const cw4 = (CW - 6) / 4;
  cells.forEach(([lab, v], i) => {
    const x = M + 3 + i * cw4;
    font('bold', 6.4, INK2); doc.text(lab, x, y + 9.5);
    if (lab === 'SIGNATURE') sigImg(info.sigs?.fscf, x, y + 10, cw4 - 4, 7);
    else { font('normal', 8.2, INK); doc.text(t(v), x, y + 15.6); }
    doc.setDrawColor(...INK2); doc.setLineWidth(0.25); doc.line(x, y + 17, x + cw4 - 4, y + 17);
  });
  watermark(); foot();

  // ---------- page 2+: door schedule, products, handover ----------
  doc.addPage();
  const heads = new Set();
  const topY = () => { heads.add(doc.internal.getCurrentPageInfo().pageNumber); frame(); return head('DOOR SCHEDULE', `CERTIFICATE ${info.no} · ${info.project || ''}`, [`${cnt.total} DOORSET${cnt.total === 1 ? '' : 'S'}`, info.job ? `JOB ${info.job}` : '', `PAGE ${doc.internal.getCurrentPageInfo().pageNumber} OF {{IC_PAGES}}`]); };
  y = topY();
  const body = doors.map((d) => {
    const ty = typeByNo(d.dtype); const a = d.attrs || {};
    return [d.ref || pad3(d.pinNo), t(d.location || ''), ty ? `TYPE ${ty.no}` : '–', ratingOf(d) || '–', t(d.leaf || '–'), a.h || a.w ? `${a.h || '?'} × ${a.w || '?'}` : '–', t(a.cert || info.range || '–'), d.tagNo ? String(d.tagNo).padStart(6, '0') : (d.labelAt ? 'FITTED' : '–')];
  });
  const pageDeco = () => { watermark(); foot(); };
  doc.autoTable({ startY: y, margin: { left: M, right: M, top: 60, bottom: 30 }, head: [['PIN', 'LOCATION', 'TYPE', 'RATING', 'LEAF / SWING', 'SIZE (MM)', 'DOORSET CERT.', 'LABEL']], body,
    styles: { font: 'helvetica', fontSize: 7.6, cellPadding: 1.3, textColor: INK, lineColor: LINE, lineWidth: 0.15 }, headStyles: { fillColor: DARK, textColor: 255, fontStyle: 'bold', fontSize: 7 },
    alternateRowStyles: { fillColor: [250, 248, 246] }, columnStyles: { 0: { cellWidth: 11 }, 1: { cellWidth: 46 } },
  });
  y = doc.lastAutoTable.finalY + 4;

  // products: from the doors' replacement details, no prices
  const uniq = (k) => [...new Set(doors.map((d) => (d.attrs || {})[k]).filter(Boolean))].join('; ');
  const drops = doors.filter((d) => /required/i.test((d.attrs || {}).drop || '') && !/not/i.test((d.attrs || {}).drop || '')).length;
  const prod = [
    ['Doorsets', info.range || 'Manufacturer / range as ordered', 'Third-party certificate · DoP (Reg (EU) 305/2011)', String(cnt.total)],
    ['Hinges', 'Fire-rated butt hinges as certified for the doorset', 'EN 1935', ''],
    ['Closers', 'Overhead door closer as certified for the doorset', 'EN 1154', ''],
    ['Locks / latches', uniq('lock') || 'As certified for the doorset, with intumescent kit', 'EN 12209', ''],
    ['Seals', uniq('seal') || 'Intumescent and smoke seals as certified', 'Tested to I.S. EN 1634-1 / -3', ''],
    ...(drops ? [['Drop seals', 'Drop seal', 'Data sheet', String(drops)]] : []),
    ...(uniq('glz') ? [['Glazing', uniq('glz'), 'I.S. EN 13501-2', '']] : []),
  ];
  if (y > H - 85) { doc.addPage(); y = topY(); }
  y = h2('PRODUCTS USED', y);
  doc.autoTable({ startY: y, margin: { left: M, right: M, top: 60, bottom: 30 }, head: [['ITEM', 'PRODUCT', 'STANDARD / EVIDENCE', 'QTY']], body: prod.map((r) => r.map(t)),
    styles: { font: 'helvetica', fontSize: 7.6, cellPadding: 1.3, textColor: INK, lineColor: LINE, lineWidth: 0.15 }, headStyles: { fillColor: DARK, textColor: 255, fontStyle: 'bold', fontSize: 7 }, columnStyles: { 0: { cellWidth: 26, fontStyle: 'bold' }, 3: { cellWidth: 14 } } });
  y = doc.lastAutoTable.finalY + 4;
  if (y > H - 60) { doc.addPage(); y = topY(); }
  y = h2('HANDOVER PACK', y);
  font('normal', 8.2, INK); ls = doc.splitTextToSize('Doorset certificates and DoPs · product data sheets · photo record (before / during / after) · door logbook per door · RAMS used. Kept by FSCF Ireland Ltd and on your customer portal.', CW); doc.text(ls, M, y + 2); y += ls.length * 3.6 + 2;
  font('italic', 7, COP); ls = doc.splitTextToSize("Keep this certificate with the building's fire safety register. Fire doors need regular inspection and maintenance (BS 8214:2026, clause to be confirmed).", CW); doc.text(ls, M, y + 2);

  // frame / head / watermark / footer on every page after the first; page numbers
  const n = doc.internal.getNumberOfPages();
  for (let p = 2; p <= n; p++) {
    doc.setPage(p);
    if (!heads.has(p)) topY();
    pageDeco();
  }
  doc.putTotalPages('{{IC_PAGES}}');
  stampDoc(doc, 'oth-icert');
  return doc;
}
