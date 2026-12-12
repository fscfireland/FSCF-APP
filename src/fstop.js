// Fire stopping penetration register (roadmap, owner 1 Dec 2026; built 11 Dec 2026).
// Penetrations are pinned on drawings like doors, on a drawing whose check is "Fire stopping".
// Each pin = one penetration (or linear gap / void): checks, fail items, before / after photos,
// the details below, and a register PDF / Excel for the customer.
//
// Sources (rule 1):
//  - Building Regulations 1997 (S.I. No. 497 of 1997), Second Schedule, Part B, B3(2)(b) and B3(3), as made
//    (text checked on the Irish Statute Book, 11 Dec 2026).
//  - I.S. EN 1366-3 (fire resistance tests for service installations: penetration seals) and I.S. EN 1366-4 (linear
//    joint seals): the test standards named in the owner's test evidence, e.g. Warringtonfire report WF 349127
//    (Everbuild / Sika Fire Mate Fireseal 300, EN 1366-3: 2009 and EN 1366-4: 2006 +A1:2010; Drive
//    FIRE MATE FIRESEAL 300 EN1366-3 PENETRATION SEAL REPORT.PDF) and Nullifire FS702 ETA (Drive ETA201315).
//  - I.S. EN 13501-2: classification (E / EI + minutes) from those tests.
//  - Construction Products Regulation (EU) No 305/2011: Declaration of Performance for a product with an ETA.
//  - TGD B 2024 Vol 1 covers fire-stopping, clause not yet checked: marked "clause to be confirmed".
//  - Labels, photo record, "no new services" and "no access" items: FSCF practice, source to be confirmed.
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';

const BR = 'Building Regulations 1997, Second Schedule, Part B, B3(2)(b)';
const BR3 = 'Building Regulations 1997, Second Schedule, Part B, B3(3)';
const TGDB = 'TGD B 2024 Vol 1, fire-stopping: clause to be confirmed';
const PRAC = 'FSCF practice, source to be confirmed';

export const FSTOP_REF = `Refs: ${BR} (sub-division with fire resisting construction) and B3(3) (concealed spaces); I.S. EN 1366-3 penetration seals and I.S. EN 1366-4 linear joint seals (tests); I.S. EN 13501-2 (classification); manufacturer's ETA / Declaration of Performance (Regulation (EU) No 305/2011); ${TGDB}. Labels and photo record: ${PRAC}.`;

const D = {
  1: 'FIRE STOPPING: open penetration / gap not sealed', 2: 'FIRE STOPPING: system not tested for this service or wall / floor', 3: 'FIRE STOPPING: rating below the wall / floor rating',
  4: 'FIRE STOPPING: not installed to the manufacturer\'s instructions', 5: 'FIRE STOPPING: seal damaged or disturbed', 6: 'FIRE STOPPING: new services through an existing seal',
  7: 'FIRE STOPPING: concealed space not closed', 8: 'FIRE STOPPING: label missing', 9: 'FIRE STOPPING: no product records',
};
const q = (i, text) => ({ id: `fs-${i}`, text, defect: D[i] });
export const FSTOP_KIT = {
  name: 'Fire stopping', item: 'Penetration', report: 'Fire Stopping Penetration Register', standard: 'I.S. EN 1366-3 / I.S. EN 1366-4 / I.S. EN 13501-2',
  doorTypes: ['Cable(s)', 'Cable tray / basket', 'Trunking / conduit', 'Plastic pipe', 'Metal pipe', 'Insulated pipe', 'Ductwork', 'Mixed services', 'Linear gap / joint', 'Void / opening (no services)', 'Beam / steel', 'Other'],
  questions: [
    q(1, `SEAL: the opening round the service(s) is fully sealed, with no gap or void through the wall / floor (${BR}; ${TGDB})`),
    q(2, 'TESTED SYSTEM: the seal is a system tested for this service, size and wall / floor type (I.S. EN 1366-3 penetration seals; I.S. EN 1366-4 linear joints)'),
    q(3, 'RATING: the system\'s classification (E / EI and minutes) is at least the rating of the wall / floor (I.S. EN 13501-2)'),
    q(4, 'INSTALLATION: installed as the manufacturer\'s instructions and test evidence: depth, both faces where required, collars / wraps / sleeves, backing and supports (manufacturer\'s ETA and installation instructions; I.S. EN 1366-3)'),
    q(5, `CONDITION: seal undamaged; not cracked, shrunk, crumbled or pulled away (${PRAC})`),
    q(6, `NEW SERVICES: no services added through the seal since it was made (${PRAC})`),
    q(7, `CONCEALED SPACE: cavity / ceiling void above or below is closed where needed (${BR3})`),
    q(8, `LABEL: identification label fitted beside the seal with its number (${PRAC})`),
    q(9, 'RECORDS: product data sheet / Declaration of Performance and test or ETA reference available for this seal (Regulation (EU) No 305/2011)'),
  ],
  defects: [
    ['FIRE STOPPING: open penetration / gap not sealed', `Seal the opening with a fire stopping system tested to I.S. EN 1366-3 for the service, size and wall / floor, installed as the manufacturer's instructions (${BR})`],
    ['FIRE STOPPING: non fire-rated material used (e.g. expanding foam, general sealant)', 'Remove it and seal with a tested fire stopping system (I.S. EN 1366-3; manufacturer\'s ETA)'],
    ['FIRE STOPPING: system not tested for this service or wall / floor', 'Replace with a system whose test evidence covers the service, size and wall / floor type (I.S. EN 1366-3; manufacturer\'s ETA)'],
    ['FIRE STOPPING: rating below the wall / floor rating', 'Replace with a system classified at least to the wall / floor rating (I.S. EN 13501-2)'],
    ['FIRE STOPPING: not installed to the manufacturer\'s instructions', 'Re-install the seal as the manufacturer\'s instructions and its test evidence (depth, both faces, collars / wraps, backing and supports) (manufacturer\'s ETA and installation instructions; I.S. EN 1366-3)'],
    ['FIRE STOPPING: plastic pipe without collar or wrap', 'Fit an intumescent collar or wrap tested for the pipe size and material (I.S. EN 1366-3; manufacturer\'s ETA)'],
    ['FIRE STOPPING: seal damaged or disturbed', 'Make good with the same tested system, as the manufacturer\'s installation instructions (manufacturer\'s ETA and installation instructions)'],
    ['FIRE STOPPING: new services through an existing seal', 'Re-seal round all the services with a tested system (I.S. EN 1366-3)'],
    ['FIRE STOPPING: linear gap / joint not sealed', 'Seal the joint with a system tested to I.S. EN 1366-4 for the gap width and the materials either side'],
    ['FIRE STOPPING: concealed space not closed', `Close the cavity / void with a tested cavity barrier or fire stopping system (${BR3})`],
    ['FIRE STOPPING: label missing', `Fit an identification label with the seal number (${PRAC})`],
    ['FIRE STOPPING: no product records', 'Obtain the product data sheet, Declaration of Performance and test / ETA reference from the installer or manufacturer (Regulation (EU) No 305/2011)'],
    ['FIRE STOPPING: no access to inspect', `Provide access (ceiling tile / hatch) and re-inspect (${PRAC})`],
  ].map(([label, remedial]) => ({ label, remedial })),
};

// Penetration details: a field section shown on every fire stopping pin (Settings › Fields can edit it)
export const FSTOP_SECTION = {
  id: 'fs', name: 'Penetration details', when: 'always', base: 'fstop', open: true,
  fields: [
    { id: 'fsElem', label: 'Wall / floor', type: 'list', own: true, options: ['Wall', 'Floor', 'Ceiling / soffit', 'Riser / shaft wall', 'Cavity barrier'] },
    { id: 'fsCons', label: 'Construction', type: 'list', own: true, options: ['Blockwork / masonry', 'Concrete', 'Drywall (plasterboard on studs)', 'Timber floor', 'Composite / metal deck'] },
    { id: 'fsRate', label: 'Required rating (wall / floor)', type: 'list', own: true, options: ['EI 30', 'EI 60', 'EI 90', 'EI 120', 'E 30', 'E 60'] },
    { id: 'fsW', label: 'Opening width / diameter', type: 'number', unit: 'mm' },
    { id: 'fsH', label: 'Opening height', type: 'number', unit: 'mm' },
    { id: 'fsSvc', label: 'Services through it', type: 'text', placeholder: 'e.g. 3 × 20 mm cables, 110 mm PVC pipe' },
    { id: 'fsProd', label: 'Product used', type: 'list', own: true, options: ['Intumescent sealant', 'Fire rated acrylic sealant', 'Coated batt', 'Intumescent pipe collar', 'Intumescent pipe wrap', 'Fire pillows', 'Fire rated mortar / compound', 'Mineral wool with fire rated sealant', 'Fire rated foam'] },
    { id: 'fsSys', label: 'Tested system / test report or ETA no.', type: 'text', placeholder: 'e.g. ETA-20/1315, WF 349127' },
    { id: 'fsCls', label: 'Classification of the system', type: 'text', placeholder: 'e.g. EI 60' },
    { id: 'fsLabel', label: 'Label no.', type: 'text' },
    { id: 'fsWork', label: 'Work done', type: 'list', own: true, options: ['Inspected only', 'Sealed by FSCF', 'Existing seal made good', 'No fire stopping required', 'No access'] },
  ],
};

export const PHOTO_STAGES = [['before', 'Before'], ['during', 'During'], ['after', 'After']];
export const stageLabel = (s) => (PHOTO_STAGES.find(([v]) => v === s) || [])[1] || '';

const sizeText = (a) => (a.fsW || a.fsH ? `${a.fsW || '?'}${a.fsH ? ` × ${a.fsH}` : ''} mm` : '');

// rows for the register: [{ ref, location, drawing, type, a (attrs), status, fails[], before, after, photos[{stage, url}], doc }]
export function registerHead() {
  return ['No.', 'Location', 'Drawing', 'Service type', 'Services', 'Wall / floor', 'Construction', 'Required', 'Size', 'Product', 'Tested system / ETA', 'Class.', 'Label', 'Work done', 'Result', 'Fail items', 'Data sheet', 'Photos (before / after)'];
}
export function registerRow(r) {
  const a = r.a || {};
  return [r.ref, r.location || '', r.drawing || '', r.type || '', a.fsSvc || '', a.fsElem || '', a.fsCons || '', a.fsRate || '', sizeText(a), a.fsProd || '', a.fsSys || '', a.fsCls || '', a.fsLabel || '', a.fsWork || '', r.status || '', (r.fails || []).join('; '), r.doc || '', `${r.before || 0} / ${r.after || 0}`];
}

const CHAR = [35, 40, 45]; const COPPER = [194, 103, 44]; const INK = [30, 30, 30]; const GREY = [90, 90, 90];
const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '');

export async function registerPdf(project, rows, { logo } = {}) {
  const { loadJsPdf } = await import('./report.js'); // lazy: report.js imports defaults.js, which imports this file
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  capsPdf(doc);
  const W = 297;
  const header = () => {
    doc.setFillColor(...CHAR); doc.rect(0, 0, W, 20, 'F');
    doc.setFillColor(...COPPER); doc.rect(0, 20, W, 1.2, 'F');
    if (logo) { try { doc.addImage(logo, 'PNG', 8, 3, 14, 14); } catch { /* logo optional */ } }
    doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text('FSCF IRELAND LTD', logo ? 25 : 12, 13);
    doc.setFontSize(12); doc.text('FIRE STOPPING PENETRATION REGISTER', W - 12, 13, { align: 'right' });
  };
  header();
  doc.setTextColor(...INK); doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
  const fails = rows.filter((r) => /fail/i.test(r.status || '')).length;
  const lines = [
    `Site: ${project.site || ''}${project.address ? ` · ${project.address}` : ''}`,
    `Client: ${project.client || ''} · Printed ${fmt(new Date())} · ${rows.length} penetration${rows.length === 1 ? '' : 's'} · ${fails} fail`,
  ];
  doc.text(lines, 12, 28);
  doc.autoTable({
    head: [registerHead()], body: rows.map(registerRow), startY: 37, margin: { left: 8, right: 8, top: 26, bottom: 16 }, theme: 'grid',
    styles: { fontSize: 6.6, cellPadding: 1.1, textColor: INK, lineColor: [170, 170, 170], lineWidth: 0.15, valign: 'top', overflow: 'linebreak' },
    headStyles: { fillColor: CHAR, textColor: 255, fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 9 }, 1: { cellWidth: 22 }, 15: { cellWidth: 30 } },
    didParseCell: (d) => {
      if (d.section === 'body' && d.column.index === 14) {
        if (/fail/i.test(d.cell.raw)) { d.cell.styles.textColor = [190, 30, 30]; d.cell.styles.fontStyle = 'bold'; }
        else if (/pass/i.test(d.cell.raw)) { d.cell.styles.textColor = [30, 120, 50]; d.cell.styles.fontStyle = 'bold'; }
      }
    },
    didDrawPage: (d) => { if (d.pageNumber > 1) header(); },
  });
  // photo record: before / during / after per penetration
  const withPh = rows.filter((r) => (r.photos || []).length);
  if (withPh.length) {
    doc.addPage(); header();
    let y = 28;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...INK); doc.text('PHOTO RECORD', 12, y); y += 6;
    const PW = 44; const PH = 33; const GAP = 4;
    for (const r of withPh) {
      const ph = r.photos.slice(0, 6);
      if (y + PH + 12 > 196) { doc.addPage(); header(); y = 28; }
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...INK);
      doc.text(`${r.ref}${r.location ? ' · ' + r.location : ''}${r.type ? ' · ' + r.type : ''}`, 12, y); y += 2;
      ph.forEach((p, i) => {
        const x = 12 + i * (PW + GAP);
        // fit the photo in its box at its own shape (never stretched)
        const k = Math.min(PW / (p.w || 4), PH / (p.h || 3)); const iw = (p.w || 4) * k; const ih = (p.h || 3) * k;
        doc.setDrawColor(200); doc.setFillColor(245, 245, 245); doc.rect(x, y, PW, PH, 'FD');
        try { doc.addImage(p.url, p.url.startsWith('data:image/png') ? 'PNG' : 'JPEG', x + (PW - iw) / 2, y + (PH - ih) / 2, iw, ih, undefined, 'FAST'); } catch { /* box stays empty */ }
        if (p.stage) {
          doc.setFillColor(...(p.stage === 'after' ? [30, 120, 50] : p.stage === 'before' ? COPPER : CHAR));
          doc.rect(x, y + PH - 5, 16, 5, 'F');
          doc.setTextColor(255); doc.setFontSize(7); doc.setFont('helvetica', 'bold'); doc.text(stageLabel(p.stage), x + 1.5, y + PH - 1.4);
        }
      });
      y += PH + 7;
    }
  }
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(6.8); doc.setTextColor(...GREY);
    doc.text(doc.splitTextToSize(doc.asWritten ? doc.asWritten(FSTOP_REF) : FSTOP_REF, 250), 8, 199);
    doc.text(`Page ${i} of ${n}`, W - 8, 205, { align: 'right' });
  }
  stampDoc(doc, 'rep-fstop');
  return doc.output('blob');
}

export async function registerXlsx(XLSX, project, rows) {
  const top = [
    ['FSCF IRELAND LTD — FIRE STOPPING PENETRATION REGISTER'],
    [`Site: ${project.site || ''}${project.address ? ` (${project.address})` : ''} · Client: ${project.client || ''} · ${new Date().toLocaleDateString('en-IE')}`],
    [],
    registerHead(),
  ];
  const aoa = [...top, ...rows.map(registerRow), [], [FSTOP_REF]];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = registerHead().map((h, i) => ({ wch: i === 0 ? 7 : i === 1 || i === 15 ? 30 : i === 4 || i === 10 ? 24 : 14 }));
  ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { r: top.length - 1, c: 0 }, e: { r: top.length - 1 + Math.max(1, rows.length), c: registerHead().length - 1 } }) };
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Penetration register');
  return wb;
}

// One line for reports / logbook: "Wall · Blockwork · EI 60 · 110 × 110 mm · Intumescent pipe collar · ETA-… · EI 60 · label 12"
export function fstopLine(d) {
  const a = d?.attrs || {};
  const s = [a.fsElem, a.fsCons, a.fsRate ? `required ${a.fsRate}` : '', sizeText(a), a.fsSvc, a.fsProd, a.fsSys, a.fsCls ? `system ${a.fsCls}` : '', a.fsLabel ? `label ${a.fsLabel}` : '', a.fsWork].filter(Boolean);
  return s.join(' · ');
}
