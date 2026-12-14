// Door types sheet (owner, 14 Dec 2026): an A3 CAD-style sheet with FSCF branding. Each door style is drawn in elevation
// (with or without a vision panel) and in plan (swing), and each style + fire rating has its own type number:
// types 1–7 = 30 minute, types 8–14 = the same styles at 60 minutes (owner: "type 1 is 30 min SASD no vision but type 8
// might be the exact same style but a 60 min door"). Single acting versions of every style; double acting where used;
// leaf and a half (unequal pair). Leaf / swing names = the app's list (CLAUDE.md rule 3). Sizes are drawing sizes only.
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';
import { BRAND_BANNER, BRAND_ROUND } from './brandlogo.js';

// Drawing sizes in mm (indicative, not standard sizes — owner, 8 Dec 2026: "door widths are drawing sizes, not a standard").
// leaves: leaf widths from left to right; hinge: 'L' | 'R' per leaf; da: double acting; vision: per leaf true / false.
export const DOOR_STYLES = [
  { key: 'sasd', leaf: 'SASD RH', name: 'Single leaf, single acting', vision: [false], leaves: [926], hinge: ['R'], da: false, hand: 'Shown RH. LH = handed.' },
  { key: 'sasdv', leaf: 'SASD RH', name: 'Single leaf, single acting, vision panel', vision: [true], leaves: [926], hinge: ['R'], da: false, hand: 'Shown RH. LH = handed.' },
  { key: 'sadd', leaf: 'SADD EP', name: 'Double leaf (equal pair), single acting', vision: [false, false], leaves: [826, 826], hinge: ['L', 'R'], da: false, hand: 'Equal pair.' },
  { key: 'saddv', leaf: 'SADD EP', name: 'Double leaf (equal pair), single acting, vision panels', vision: [true, true], leaves: [826, 826], hinge: ['L', 'R'], da: false, hand: 'Equal pair.' },
  { key: 'sadda', leaf: 'SADD BLRH', name: 'Leaf and a half (unequal pair), single acting, vision panel', vision: [false, true], leaves: [426, 926], hinge: ['L', 'R'], da: false, hand: 'Shown BLRH. BLLH = handed.' },
  { key: 'dasd', leaf: 'DASD', name: 'Single leaf, double acting, vision panel', vision: [true], leaves: [926], hinge: ['R'], da: true, hand: 'Pivot side shown right.' },
  { key: 'dadd', leaf: 'DADD EP', name: 'Double leaf (equal pair), double acting, vision panels', vision: [true, true], leaves: [826, 826], hinge: ['L', 'R'], da: true, hand: 'Equal pair.' },
];
export const DOOR_RATINGS = [
  { key: 'e30', label: 'E30Sa (FD30S)', mins: 30 },
  { key: 'e60', label: 'E60Sa (FD60S)', mins: 60 },
];
// Type number: style order within each rating (30 min = 1–7, 60 min = 8–14).
export const doorTypeNo = (ratingIdx, styleIdx) => ratingIdx * DOOR_STYLES.length + styleIdx + 1;
export const DOOR_TYPES = DOOR_RATINGS.flatMap((r, ri) => DOOR_STYLES.map((s, si) => ({ no: doorTypeNo(ri, si), rating: r.label, ...s })));

// Finishes (owner, 14 Dec 2026). Codes P / V / F as in the owner's DOOR TYPES - CODES 230216.XLSX (Drive 13LCvPF_Fx0Wx2u_V39WW1CnuDjMDnIvs);
// the exposed / unexposed lipping split for Formica: FSCF practice. A door is ordered as type + finish, e.g. 2-V (OAK), 9-F/UL.
export const DOOR_FINISHES = [
  ['P', 'Primed'],
  ['V', 'Veneered (veneer type to be noted, e.g. 2-V (OAK))'],
  ['F/EL', 'Formica, exposed lippings'],
  ['F/UL', 'Formica, unexposed lippings'],
];
export const DT_NOTES = [
  'Fire rating: European classification first, FD rating in brackets (FSCF house rule). E = integrity, 30 / 60 = minutes, Sa = smoke control at ambient temperature (I.S. EN 13501-2; smoke leakage test I.S. EN 1634-3). FD30S / FD60S = BS 476-22 rating with smoke seals.',
  'Handing: stand on the side the door opens away from you. Hinges on your left = LH, on your right = RH (FSCF practice, owner 8 Dec 2026).',
  'Leaf / swing names: SASD = single acting single door, SADD = single acting double door, DASD / DADD = double acting single / double door, EP = equal pair, BL = big leaf (leaf and a half) (FSCF leaf / swing list).',
  'Part M: vision panels shown with the glass from 500 mm to 1500 mm above floor level (zone of visibility) and doors sized for the clear opening widths of TGD M 2022, Table 3 (other buildings) / Table 5 (dwellings) — clause and table numbers to be confirmed against TGD M. Glazing type, size and beads to the door manufacturer\'s tested evidence for the rating.',
  'Type numbers: 30 minute types 1–7, the same styles at 60 minutes types 8–14 (FSCF practice, owner 14 Dec 2026).',
  'Sizes are drawing sizes only, not to scale. Frame, ironmongery and seals to the manufacturer\'s evidence for the rating (BS 8214:2026).',
];

const CHAR = [35, 40, 45]; const COPPER = [194, 103, 44]; const INK = [25, 25, 25]; const GREY = [110, 110, 110]; const GLASS = [214, 232, 246];
const fmt = (d) => new Date(d).toLocaleDateString('en-IE', { day: '2-digit', month: '2-digit', year: 'numeric' });

// Elevation of one style. ox, oy = bottom-left of the opening (floor), k = mm on paper per real mm.
function elevation(doc, st, ox, oy, k, ratingLbl) {
  const F = 45; const H = 2040; // frame face width, leaf height (drawing sizes)
  const W = st.leaves.reduce((a, b) => a + b, 0) + (st.leaves.length - 1) * 4;
  const X = (v) => ox + v * k; const Y = (v) => oy - v * k;
  doc.setDrawColor(...INK);
  // frame (outer and inner line)
  doc.setLineWidth(0.45); doc.rect(X(-F), Y(H + F), (W + 2 * F) * k, (H + F) * k);
  doc.setLineWidth(0.25); doc.rect(X(0), Y(H), W * k, H * k);
  // floor line
  doc.setLineWidth(0.5); doc.line(X(-F - 120), oy, X(W + F + 120), oy);
  let x = 0;
  st.leaves.forEach((lw, i) => {
    if (i) { doc.setLineWidth(0.35); doc.line(X(x - 2), Y(H), X(x - 2), oy); }
    // vision panel: narrow upright panel near the lock side, like the owner's examples
    if (st.vision[i]) {
      const vw = Math.min(150, lw * 0.22); const vh = 1000; const vb = 500; // Part M zone of visibility 500–1500 mm
      const vx = st.hinge[i] === 'R' ? x + lw * 0.32 - vw / 2 : x + lw * 0.68 - vw / 2;
      doc.setFillColor(...GLASS); doc.setLineWidth(0.3);
      doc.rect(X(vx), Y(vb + vh), vw * k, vh * k, 'FD');
      doc.setLineWidth(0.12); doc.rect(X(vx + 18), Y(vb + vh - 18), (vw - 36) * k, (vh - 36) * k);
    }
    // hinges (or pivots on double acting doors) on the hinge edge
    const hx = st.hinge[i] === 'R' ? x + lw : x;
    doc.setFillColor(...INK);
    if (st.da) { doc.rect(X(hx) - 0.6, Y(40), 1.2, 1.2, 'F'); doc.rect(X(hx) - 0.6, Y(H - 10), 1.2, 1.2, 'F'); }
    else [250, 1050, H - 250].forEach((hy) => doc.rect(X(hx) + (st.hinge[i] === 'R' ? -0.2 : -0.9), Y(hy + 50), 1.1, 100 * k, 'F'));
    // lever handle on the lock side (single leaves, the active leaf of a pair, double acting = push plate)
    const lockX = st.hinge[i] === 'R' ? x + 80 : x + lw - 80;
    if (st.da) { doc.setLineWidth(0.2); doc.rect(X(lockX - 40), Y(1250), 80 * k, 300 * k); }
    else if (st.leaves.length === 1 || i === st.leaves.length - 1) { doc.setLineWidth(0.5); doc.line(X(lockX), Y(1000), X(lockX + (st.hinge[i] === 'R' ? 110 : -110)), Y(1000)); }
    x += lw + 4;
  });
  return W;
}

// Plan of one style: wall either side, frame jambs, leaves with their swing. Viewer stands below (the side the door opens
// away from), so a single acting leaf opens upwards. oy = the wall line (door face) on paper.
function plan(doc, st, ox, oy, k) {
  const F = 45; const T = 100; // frame depth, wall thickness (drawing sizes)
  const W = st.leaves.reduce((a, b) => a + b, 0) + (st.leaves.length - 1) * 4;
  const X = (v) => ox + v * k; const Y = (v) => oy - v * k;
  doc.setDrawColor(...INK);
  // walls (hatched blocks)
  [[-F - 300, -F], [W + F, W + F + 300]].forEach(([a, b]) => {
    doc.setLineWidth(0.35); doc.rect(X(a), Y(T / 2), (b - a) * k, T * k);
    doc.setLineWidth(0.1); for (let h = a; h < b; h += 60) doc.line(X(h), Y(-T / 2), X(Math.min(b, h + T)), Y(T / 2));
  });
  // frame jambs
  doc.setLineWidth(0.3); doc.setFillColor(255, 255, 255);
  doc.rect(X(-F), Y(T / 2), F * k, T * k, 'FD'); doc.rect(X(W), Y(T / 2), F * k, T * k, 'FD');
  let x = 0;
  st.leaves.forEach((lw, i) => {
    const hx = st.hinge[i] === 'R' ? x + lw : x; const free = st.hinge[i] === 'R' ? x : x + lw;
    const sides = st.da ? [1, -1] : [1];
    sides.forEach((dir, j) => {
      // leaf open at 90°
      doc.setLineWidth(j ? 0.15 : 0.45);
      if (j) doc.setLineDashPattern([0.8, 0.6], 0); else doc.setLineDashPattern([], 0);
      doc.line(X(hx), Y(0), X(hx), Y(dir * lw));
      // swing arc from the closed free edge to the open leaf end
      doc.setLineWidth(0.15); doc.setLineDashPattern([0.8, 0.6], 0);
      const seg = 18; let p0 = [free, 0];
      for (let s = 1; s <= seg; s++) {
        const a = (s / seg) * Math.PI / 2; const r = lw;
        const sgn = st.hinge[i] === 'R' ? -1 : 1;
        const p = [hx + sgn * r * Math.cos(a), dir * r * Math.sin(a)];
        doc.line(X(p0[0]), Y(p0[1]), X(p[0]), Y(p[1])); p0 = p;
      }
      doc.setLineDashPattern([], 0);
    });
    if (st.da) { doc.setLineWidth(0.4); doc.line(X(x), Y(0), X(x + lw), Y(0)); }
    x += lw + 4;
  });
  doc.setLineDashPattern([], 0);
  return W;
}

// A3 landscape sheet (420 × 297 mm). opts.date (ISO), opts.rev (shown in the title block), opts.site (optional line).
export async function doorTypesPdf({ date = new Date().toISOString(), site = '' } = {}) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a3', orientation: 'landscape' });
  capsPdf(doc);
  const PW = 420; const PH = 297; const M = 10;
  // drawing border
  doc.setDrawColor(...INK); doc.setLineWidth(0.7); doc.rect(M, M, PW - 2 * M, PH - 2 * M);
  doc.setLineWidth(0.2); doc.rect(M + 2, M + 2, PW - 2 * M - 4, PH - 2 * M - 4);
  // header band with the banner logo
  const hy = M + 2; const hh = 20;
  doc.setFillColor(...CHAR); doc.rect(M + 2, hy, PW - 2 * M - 4, hh, 'F');
  doc.setFillColor(...COPPER); doc.rect(M + 2, hy + hh, PW - 2 * M - 4, 1, 'F');
  try { doc.addImage(BRAND_BANNER.data, 'PNG', M + 4, hy + 1.5, 75, 17); } catch { /* logo optional */ }
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(18);
  doc.text('DOOR TYPES', PW - M - 6, hy + 10, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
  doc.text('Elevations and plans · type number per style and fire rating', PW - M - 6, hy + 16, { align: 'right' });

  // two rows: 30 minute (types 1–7) and 60 minute (types 8–14)
  const k = 0.02; const cols = DOOR_STYLES.length; const x0 = M + 4; const cw = (PW - 2 * M - 8) / cols;
  const rowTop = [hy + hh + 3, hy + hh + 3 + 106];
  DOOR_RATINGS.forEach((r, ri) => {
    const top = rowTop[ri];
    doc.setFillColor(242, 236, 230); doc.rect(x0, top, PW - 2 * M - 8, 6, 'F');
    doc.setTextColor(...CHAR); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
    doc.text(`${r.mins} MINUTE DOORS · ${r.label}`, x0 + 2, top + 4.2);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5);
    doc.text(`Types ${doorTypeNo(ri, 0)}–${doorTypeNo(ri, cols - 1)}`, PW - M - 8, top + 4.2, { align: 'right' });
    DOOR_STYLES.forEach((st, si) => {
      const cx = x0 + si * cw; const mid = cx + cw / 2;
      const W = st.leaves.reduce((a, b) => a + b, 0) + (st.leaves.length - 1) * 4;
      const ox = mid - (W * k) / 2;
      if (si) { doc.setDrawColor(200); doc.setLineWidth(0.15); doc.line(cx, top + 8, cx, top + 104); }
      elevation(doc, st, ox, top + 53, k, r.label);
      plan(doc, st, ox, top + 75, k);
      // type tag (hexagon) and description
      const tn = doorTypeNo(ri, si); const ty = top + 97.5;
      doc.setDrawColor(...COPPER); doc.setFillColor(...COPPER); doc.setLineWidth(0.4);
      const R = 4.2; const pts = [...Array(6)].map((_, i) => [mid - 18 + R * Math.cos(Math.PI / 3 * i), ty + R * Math.sin(Math.PI / 3 * i)]);
      doc.lines(pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]), pts[0][0], pts[0][1], [1, 1], 'F', true);
      doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text(String(tn), mid - 18, ty + 1.2, { align: 'center' });
      doc.setTextColor(...INK); doc.setFontSize(7.6); doc.text(`TYPE ${tn} · ${st.leaf}`, mid - 12.5, ty - 1.2);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(5.8); doc.setTextColor(...GREY);
      doc.text(`${r.label} · ${st.vision.some(Boolean) ? 'With vision' : 'No vision'}`, mid - 12.5, ty + 1.8);
      doc.setTextColor(...INK); doc.setFontSize(5.2);
      doc.text(doc.splitTextToSize(`${st.name}. ${st.hand}`, cw - 4).slice(0, 2), cx + 2, ty + 5.4);
      doc.setTextColor(...GREY); doc.setFontSize(5);
      doc.text('ELEVATION', cx + 2, top + 10.5); doc.text('PLAN', cx + 2, top + 58);
    });
  });

  // notes (left) and CAD title block (right) along the bottom
  const by = PH - M - 2 - 36; const bh = 36;
  doc.setDrawColor(...INK); doc.setLineWidth(0.3); doc.line(M + 2, by, PW - M - 2, by);
  doc.setTextColor(...CHAR); doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.text('NOTES', M + 5, by + 4.5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(6.4); doc.setTextColor(...INK);
  let ny = by + 8;
  DT_NOTES.forEach((n, i) => { const ls = doc.splitTextToSize(`${i + 1}. ${n}`, 192); doc.text(ls, M + 5, ny); ny += ls.length * 2.5 + 0.5; });
  // finishes key (between the notes and the title block)
  const fx = M + 5 + 196; const fw = 64;
  doc.setLineWidth(0.25); doc.rect(fx, by + 1.5, fw, bh - 3);
  doc.setFillColor(...CHAR); doc.rect(fx, by + 1.5, fw, 5, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.text('FINISHES (TYPE + CODE)', fx + 2, by + 5);
  let fy = by + 10;
  DOOR_FINISHES.forEach(([c, t]) => {
    doc.setTextColor(...COPPER); doc.setFont('helvetica', 'bold'); doc.setFontSize(7.4); doc.text(c, fx + 2, fy);
    doc.setTextColor(...INK); doc.setFont('helvetica', 'normal'); doc.setFontSize(6); const ls = doc.splitTextToSize(t, fw - 15); doc.text(ls, fx + 13, fy); fy += ls.length * 2.4 + 1.4;
  });
  doc.setTextColor(...GREY); doc.setFontSize(5.2); doc.text(doc.splitTextToSize('E.g. 1-P, 2-V (OAK), 9-F/UL. Codes P / V / F from FSCF door type codes; lipping split FSCF practice.', fw - 4), fx + 2, by + bh - 6);
  // title block
  const tx = PW - M - 2 - 132; doc.setLineWidth(0.4); doc.rect(tx, by, 132, bh);
  try { doc.addImage(BRAND_ROUND.data, 'PNG', tx + 3, by + 2, 22, 22); } catch { /* logo optional */ }
  const cell = (x, y, w, h, lbl, val, big) => {
    doc.setLineWidth(0.2); doc.rect(x, y, w, h);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(5); doc.setTextColor(...GREY); doc.text(lbl, x + 1.5, y + 3);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(big ? 10 : 7.5); doc.setTextColor(...INK); doc.text(val, x + 1.5, y + h - 2);
  };
  cell(tx + 28, by, 104, 9, 'COMPANY', 'FSCF IRELAND LTD', true);
  cell(tx + 28, by + 9, 104, 9, 'DRAWING TITLE', 'DOOR TYPES', true);
  cell(tx + 28, by + 18, 52, 9, 'SITE', doc.splitTextToSize(site || 'GENERAL', 48)[0]);
  cell(tx + 80, by + 18, 52, 9, 'DRAWING NO.', 'FSCF-DT-01');
  cell(tx, by + 27, 33, 9, 'SCALE', 'NTS');
  cell(tx + 33, by + 27, 33, 9, 'SHEET', 'A3');
  cell(tx + 66, by + 27, 33, 9, 'DATE', fmt(date));
  cell(tx + 99, by + 27, 33, 9, 'DRAWN BY', 'FSCF');
  stampDoc(doc, 'oth-dtypes');
  return doc.output('blob');
}
