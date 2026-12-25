// Door types sheet (owner, 14 Dec 2026): an A3 CAD-style sheet with FSCF branding. Each door style is drawn in elevation
// (with or without vision panels, over panels and side panels) and in plan (swing). The TYPE NUMBER IS THE STYLE ONLY
// (owner, 14 Dec 2026: "the door type can be the variance in style not the rating, rating will be in notes"; he starts a
// fresh numbering with his new ISO system). Single acting versions of every style, double acting where used, leaf and a
// half (unequal pair). Leaf / swing names = the app's list (CLAUDE.md rule 3). Sizes are drawing sizes only.
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';
import { BRAND_BANNER, BRAND_ROUND } from './brandlogo.js';

// Drawing sizes in mm (indicative, not standard sizes — owner, 8 Dec 2026: "door widths are drawing sizes, not a standard").
// leaves: leaf widths from left to right; hinge: 'L' | 'R' per leaf; da: double acting; vision: per leaf true / false;
// over: over panel above the door; side: side panel(s) 'L' | 'R' | 'LR'.
const S1 = { leaf: 'SASD RH', leaves: [926], hinge: ['R'], hand: 'Shown RH. LH = handed.' };
const P2 = { leaf: 'SADD EP', leaves: [826, 826], hinge: ['L', 'R'], hand: 'Equal pair.' };
const BL = { leaf: 'SADD BLRH', leaves: [426, 926], hinge: ['L', 'R'], hand: 'Shown BLRH. BLLH = handed.' };
export const DOOR_STYLES = [
  { key: 'sasd', ...S1, name: 'Single leaf, single acting', vision: [false] },
  { key: 'sasdv', ...S1, name: 'Single leaf, single acting', vision: [true] },
  { key: 'sadd', ...P2, name: 'Equal pair, single acting', vision: [false, false] },
  { key: 'saddv', ...P2, name: 'Equal pair, single acting', vision: [true, true] },
  { key: 'sadda', ...BL, name: 'Leaf and a half, single acting', vision: [false, true] },
  { key: 'dasd', leaf: 'DASD', leaves: [926], hinge: ['R'], da: true, hand: 'Pivot side shown right.', name: 'Single leaf, double acting', vision: [true] },
  { key: 'dadd', leaf: 'DADD EP', leaves: [826, 826], hinge: ['L', 'R'], da: true, hand: 'Equal pair.', name: 'Equal pair, double acting', vision: [true, true] },
  { key: 'sasdo', ...S1, over: true, name: 'Single leaf, single acting', vision: [false] },
  { key: 'sasdvo', ...S1, over: true, name: 'Single leaf, single acting', vision: [true] },
  { key: 'sasdvs', ...S1, side: 'L', name: 'Single leaf, single acting', vision: [true] },
  { key: 'sasdvso', ...S1, side: 'L', over: true, name: 'Single leaf, single acting', vision: [true] },
  { key: 'saddvo', ...P2, over: true, name: 'Equal pair, single acting', vision: [true, true] },
  { key: 'saddavo', ...BL, over: true, name: 'Leaf and a half, single acting', vision: [false, true] },
  { key: 'saddvso', ...P2, side: 'LR', over: true, name: 'Equal pair, single acting', vision: [true, true] },
];
// Page 2 (owner, 14 Dec 2026: "you still don't have the smaller vision panels from earlier, if you need 2 A3 pages that's fine"):
// the same vision styles with a SMALL vision panel (types 15–25). Small panel sizes: FSCF practice, sizes TBC per door (the app's
// Replacement field already offers "Small vision panel, sizes TBC").
const SMALL_FROM = ['sasdv', 'saddv', 'sadda', 'dasd', 'dadd', 'sasdvo', 'sasdvs', 'sasdvso', 'saddvo', 'saddavo', 'saddvso'];
DOOR_STYLES.push(...SMALL_FROM.map((k) => ({ ...DOOR_STYLES.find((x) => x.key === k), key: k + '-sv', small: true })));
// Types 26–28 (owner, 14 Dec 2026: "fill out the second sheet so it's full with types, whatever other variant type you might think"):
// double acting with an over panel (cross-corridor doors, e.g. the owner's Cavan hospital scope: dual swing doorset with an
// overhead panel and Part M vision panels) and the double acting unequal pair (DADD UP, in the app's leaf / swing list).
DOOR_STYLES.push(
  { key: 'dasdo', leaf: 'DASD', leaves: [926], hinge: ['R'], da: true, over: true, hand: 'Pivot side shown right.', name: 'Single leaf, double acting', vision: [true] },
  { key: 'daddo', leaf: 'DADD EP', leaves: [826, 826], hinge: ['L', 'R'], da: true, over: true, hand: 'Equal pair.', name: 'Equal pair, double acting', vision: [true, true] },
  { key: 'daddup', leaf: 'DADD UP', leaves: [426, 926], hinge: ['L', 'R'], da: true, hand: 'Unequal pair, big leaf shown right; handed.', name: 'Unequal pair, double acting', vision: [true, true] },
);
// Ratings are NOT part of the type (owner, 14 Dec 2026): any type can be made to either rating, noted per door.
export const DOOR_RATINGS = [
  { key: 'e30', label: 'E30Sa', mins: 30 },
  { key: 'e60', label: 'E60Sa', mins: 60 },
];
export const DOOR_TYPES = DOOR_STYLES.map((s, i) => ({ no: i + 1, ...s }));
// ---- door type per pin (owner, 18 Dec 2026, confirmed the sheet 22 Dec 2026: "Door types are ok") ----
export const typeByNo = (no) => DOOR_TYPES.find((t) => t.no === Number(no)) || null;
export const typePanels = (t) => [t.over ? 'over' : '', t.side ? 'side' : ''].filter(Boolean).join(' + ') + (t.over || t.side ? ' panel' + ((t.over && t.side) || t.side === 'LR' ? 's' : '') : '');
export const typeCaption = (t) => `${t.leaf} · ${[t.vision.some(Boolean) ? (t.small ? 'small vision' : 'Part M vision') : 'no vision', typePanels(t)].filter(Boolean).join(' + ')}`;
// Glazed = a vision panel, or side / over panels (normally glazed; owner: "give the option" = panelsSolid)
export const typeGlazed = (t, panelsSolid = false) => t.vision.some(Boolean) || (!panelsSolid && !!(t.side || t.over));
// Leaf / swing the type makes clear (handed types SASD / SADD BL: only the family, so the pin's own hand is kept)
export function typeLeaf(t, cur = '') {
  if (/^SASD/.test(t.leaf)) return /^SASD (RH|LH)$/.test(cur) ? cur : '';
  if (/^SADD BL/.test(t.leaf)) return /^SADD BL(RH|LH)$/.test(cur) ? cur : '';
  return t.leaf === 'SADD EP' ? 'SADD EP' : t.leaf;
}
// Small elevation picture for the pin's picker (same drawing rules as the sheet, simplified)
export function typeSvg(t, h = 54) {
  const { W, x0, x1 } = ext(t); const top = t.over ? H + F + OP : H;
  const vb = `${x0 - F - 20} ${-(top + F) - 20} ${x1 - x0 + 2 * F + 40} ${top + F + 40}`;
  const r = (x, y, w, hh, cls) => `<rect x="${x}" y="${-(y + hh)}" width="${w}" height="${hh}" class="${cls}"/>`;
  let g = r(x0 - F, 0, x1 - x0 + 2 * F, top + F, 'dt-fr') + r(0, 0, W, H, 'dt-op');
  if (/L/.test(t.side || '')) g += r(x0, 0, -F - x0, H, 'dt-gl');
  if (/R/.test(t.side || '')) g += r(W + F, 0, x1 - W - F, H, 'dt-gl');
  if (t.over) g += r(x0, H + F, x1 - x0, top - H - F, 'dt-gl');
  let x = 0;
  t.leaves.forEach((lw, i) => {
    g += r(x, 0, lw, H, 'dt-lf');
    if (t.vision[i]) { const vw = Math.min(150, lw * 0.22); const vx = t.hinge[i] === 'R' ? x + lw * 0.32 - vw / 2 : x + lw * 0.68 - vw / 2; g += r(vx, t.small ? 900 : 500, vw, 1000, 'dt-gl'); }
    const lockX = t.hinge[i] === 'R' ? x + 80 : x + lw - 80;
    if (t.da) g += r(lockX - 40, 1250, 80, 300, 'dt-hd');
    else if (t.leaves.length === 1 || i === t.leaves.length - 1) g += r(Math.min(lockX, lockX + (t.hinge[i] === 'R' ? 110 : -110)), 990, 110, 22, 'dt-hd');
    x += lw + 4;
  });
  return `<svg class="dt-svg" viewBox="${vb}" height="${h}" aria-hidden="true">${g}</svg>`;
}

// Finishes (owner, 14 Dec 2026). Codes P / V / F as in the owner's DOOR TYPES - CODES 230216.XLSX (Drive 13LCvPF_Fx0Wx2u_V39WW1CnuDjMDnIvs);
// the exposed / unexposed lipping split for Formica: FSCF practice. A door is ordered as type + finish, e.g. 2-V (OAK), 9-F/UL.
export const DOOR_FINISHES = [
  ['P', 'Primed'],
  ['V', 'Veneered (veneer type to be noted, e.g. 2-V (OAK))'],
  ['F/EL', 'Formica, exposed lippings'],
  ['F/UL', 'Formica, unexposed lippings'],
];
export const DT_NOTES = [
  'Fire rating is not part of the type: it is given per door on the schedule / order, e.g. TYPE 2 · E30Sa · V (OAK). E = integrity, Sa = smoke control at ambient temperature, Sa4 = with threshold sealing (I.S. EN 13501-2; I.S. EN 1634-3). FD30S / FD60S = BS 476-22 rating with smoke seals: a separate rating, not the same as E30Sa / E60Sa.',
  'Handing: stand on the side the door opens away from you. Hinges on your left = LH, on your right = RH (FSCF practice, owner 8 Dec 2026).',
  'Leaf / swing: SASD / SADD = single acting single / double door, DASD / DADD = double acting, EP = equal pair, BL = big leaf (leaf and a half) (FSCF leaf / swing list).',
  'PART M VISION PANELS (types 2, 4–14, 26–28), TGD M 2022 1.2.4, 1.3.3.2 and Diagram 10: where possible, unless for security or privacy, door leaves and side panels wider than 450 mm have vision panels towards the leading edge covering the zone 500–1500 mm above the floor; opaque parts (e.g. a mid-rail) no more than 350 mm of that height (Diagram 10: 800–1150 mm). The 350 mm side panels here need no glass. Clear widths: Table 3 / Table 5, measured as Diagram 10 / 35.',
  'Small vision panels (types 15–25): 900–1900 mm above floor, sizes TBC per door (FSCF practice). They leave 500–900 mm unglazed (400 mm, more than the 350 mm TGD M 2022 1.3.3.2 allows): not for doors where the Part M vision panel guidance applies.',
  'Type numbers = door style only (FSCF numbering, owner 14 Dec 2026). Over and side panels drawn glazed; a solid panel is noted on the schedule.',
  'Sizes are drawing sizes only, not to scale. Glazing, frame, ironmongery and seals to the manufacturer\'s tested evidence for the rating (BS 8214:2026).',
];

const CHAR = [35, 40, 45]; const COPPER = [194, 103, 44]; const INK = [25, 25, 25]; const GREY = [110, 110, 110]; const GLASS = [214, 232, 246];
const fmt = (d) => new Date(d).toLocaleDateString('en-IE', { day: '2-digit', month: '2-digit', year: 'numeric' });

const F = 45; const H = 2040; const SP = 350; const OP = 400; // frame face, leaf height, side panel width, over panel height
const doorW = (st) => st.leaves.reduce((a, b) => a + b, 0) + (st.leaves.length - 1) * 4;
// extents of the opening (door + side panels) relative to the door opening's left edge
const ext = (st) => { const W = doorW(st); return { W, x0: /L/.test(st.side || '') ? -F - SP : 0, x1: /R/.test(st.side || '') ? W + F + SP : W }; };
const glass = (doc, X, Y, k, x0, y0, x1, y1) => {
  doc.setFillColor(...GLASS); doc.setLineWidth(0.25); doc.rect(X(x0), Y(y1), (x1 - x0) * k, (y1 - y0) * k, 'FD');
  doc.setLineWidth(0.1); doc.rect(X(x0 + 25), Y(y1 - 25), (x1 - x0 - 50) * k, (y1 - y0 - 50) * k);
};

// Elevation of one style. ox, oy = bottom-left of the door opening (floor), k = mm on paper per real mm.
function elevation(doc, st, ox, oy, k) {
  const { W, x0, x1 } = ext(st); const top = st.over ? H + F + OP : H;
  const X = (v) => ox + v * k; const Y = (v) => oy - v * k;
  doc.setDrawColor(...INK);
  // outer frame round the whole screen, door opening line
  doc.setLineWidth(0.45); doc.rect(X(x0 - F), Y(top + F), (x1 - x0 + 2 * F) * k, (top + F) * k);
  doc.setLineWidth(0.25); doc.rect(X(0), Y(H), W * k, H * k);
  // side panels (with the mullion) and over panel (above the transom)
  if (/L/.test(st.side || '')) { doc.rect(X(-F), Y(H), F * k, H * k); glass(doc, X, Y, k, x0, 0, -F, H); }
  if (/R/.test(st.side || '')) { doc.rect(X(W), Y(H), F * k, H * k); glass(doc, X, Y, k, W + F, 0, x1, H); }
  if (st.over) { doc.setLineWidth(0.25); doc.rect(X(x0), Y(H + F), (x1 - x0) * k, F * k); glass(doc, X, Y, k, x0, H + F, x1, top); }
  // floor line
  doc.setLineWidth(0.5); doc.line(X(x0 - F - 120), oy, X(x1 + F + 120), oy);
  let x = 0;
  st.leaves.forEach((lw, i) => {
    if (i) { doc.setLineWidth(0.35); doc.line(X(x - 2), Y(H), X(x - 2), oy); }
    // vision panel: narrow upright panel near the lock side, like the owner's examples
    if (st.vision[i]) {
      // full panel: Part M zone of visibility 500–1500 mm; small panel = the panel of the first sheet (owner, 14 Dec 2026: "make the
      // smaller vision panels as you had them"): 150 mm wide (narrower on small leaves), 1000 mm high, 900–1900 mm above floor
      const vw = Math.min(150, lw * 0.22); const vh = 1000; const vb = st.small ? 900 : 500;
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
}

// Plan of one style: wall either side, frame jambs (and side panels), leaves with their swing. Viewer stands below (the side
// the door opens away from), so a single acting leaf opens upwards. oy = the wall line (door face) on paper.
function plan(doc, st, ox, oy, k) {
  const T = 100; // wall thickness (drawing size)
  const { W, x0, x1 } = ext(st);
  const X = (v) => ox + v * k; const Y = (v) => oy - v * k;
  doc.setDrawColor(...INK);
  // walls (hatched blocks)
  [[x0 - F - 300, x0 - F], [x1 + F, x1 + F + 300]].forEach(([a, b]) => {
    doc.setLineWidth(0.35); doc.rect(X(a), Y(T / 2), (b - a) * k, T * k);
    doc.setLineWidth(0.1); for (let h = a; h < b; h += 60) doc.line(X(h), Y(-T / 2), X(Math.min(b, h + T)), Y(T / 2));
  });
  // frame jambs, mullions and side panel glazing (fixed: thin double line)
  doc.setLineWidth(0.3); doc.setFillColor(255, 255, 255);
  doc.rect(X(x0 - F), Y(T / 2), F * k, T * k, 'FD'); doc.rect(X(x1), Y(T / 2), F * k, T * k, 'FD');
  if (/L/.test(st.side || '')) { doc.rect(X(-F), Y(T / 2), F * k, T * k, 'FD'); doc.setLineWidth(0.15); doc.line(X(x0), Y(8), X(-F), Y(8)); doc.line(X(x0), Y(-8), X(-F), Y(-8)); }
  if (/R/.test(st.side || '')) { doc.setLineWidth(0.3); doc.rect(X(W), Y(T / 2), F * k, T * k, 'FD'); doc.setLineWidth(0.15); doc.line(X(W + F), Y(8), X(x1), Y(8)); doc.line(X(W + F), Y(-8), X(x1), Y(-8)); }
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
}

// A3 landscape sheet (420 × 297 mm). opts.date (ISO), opts.rev (shown in the title block), opts.site (optional line).
export async function doorTypesPdf({ date = new Date().toISOString(), site = '' } = {}) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a3', orientation: 'landscape' });
  capsPdf(doc);
  const PW = 420; const PH = 297; const M = 10;
  const PAGES = [
    { sub: 'Elevations and plans · type number per door style · fire rating in the notes', rows: [['DOORS', 'Single and double acting, leaf and a half', 0, 7], ['DOORS WITH OVER PANELS AND SIDE PANELS', 'Over panels and side panels drawn glazed', 7, 7]] },
    { sub: 'Small vision panels and more double acting types · type number per door style · fire rating in the notes', rows: [['DOORS WITH SMALL VISION PANELS', 'Plain, with an over panel (20) and a side panel (21)', 14, 7], ['SMALL VISION WITH OVER / SIDE PANELS · MORE DOUBLE ACTING TYPES', '22–25 small vision · 26–28 Part M vision', 21, 7]] },
  ];
  PAGES.forEach((pg, pi) => {
    if (pi) doc.addPage('a3', 'landscape');
    // drawing border
    doc.setDrawColor(...INK); doc.setLineWidth(0.7); doc.rect(M, M, PW - 2 * M, PH - 2 * M);
    doc.setLineWidth(0.2); doc.rect(M + 2, M + 2, PW - 2 * M - 4, PH - 2 * M - 4);
    // header band with the banner logo
    const hy = M + 2; const hh = 20;
    doc.setFillColor(...CHAR); doc.rect(M + 2, hy, PW - 2 * M - 4, hh, 'F');
    doc.setFillColor(...COPPER); doc.rect(M + 2, hy + hh, PW - 2 * M - 4, 1, 'F');
    try { doc.addImage(BRAND_BANNER.data, 'PNG', M + 4, hy + 1.5, 17 * BRAND_BANNER.w / BRAND_BANNER.h, 17); } catch { /* logo optional */ }
    doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(18);
    doc.text('DOOR TYPES', PW - M - 6, hy + 10, { align: 'right' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
    doc.text(pg.sub, PW - M - 6, hy + 16, { align: 'right' });

    // two rows of 7 styles: plain doors (types 1–7), doors with over / side panels (types 8–14)
    const k = 0.0175; const cols = 7; const x0 = M + 4; const cw = (PW - 2 * M - 8) / cols;
    const rowTop = [hy + hh + 3, hy + hh + 3 + 106];
    pg.rows.forEach(([title, sub, from, n], ri) => {
      const top = rowTop[ri]; const list = DOOR_STYLES.slice(from, from + n);
      doc.setFillColor(242, 236, 230); doc.rect(x0, top, PW - 2 * M - 8, 6, 'F');
      doc.setTextColor(...CHAR); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
      doc.text(`${title} · TYPES ${from + 1}–${from + list.length}`, x0 + 2, top + 4.2);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5);
      doc.text(sub, PW - M - 8, top + 4.2, { align: 'right' });
      list.forEach((st, si) => {
        const cx = x0 + si * cw; const mid = cx + cw / 2;
        const e = ext(st); const ox = mid - ((e.x0 + e.x1) / 2) * k;
        if (si) { doc.setDrawColor(200); doc.setLineWidth(0.15); doc.line(cx, top + 8, cx, top + 104); }
        elevation(doc, st, ox, top + 55, k);
        plan(doc, st, ox, top + 77, k);
        // type tag (hexagon) and description
        const tn = from + si + 1; const ty = top + 97.5;
        doc.setDrawColor(...COPPER); doc.setFillColor(...COPPER); doc.setLineWidth(0.4);
        const R = 4.2; const pts = [...Array(6)].map((_, i) => [mid - 18 + R * Math.cos(Math.PI / 3 * i), ty + R * Math.sin(Math.PI / 3 * i)]);
        doc.lines(pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]), pts[0][0], pts[0][1], [1, 1], 'F', true);
        doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text(String(tn), mid - 18, ty + 1.2, { align: 'center' });
        doc.setTextColor(...INK); doc.setFontSize(7.6); doc.text(`TYPE ${tn} · ${st.leaf}`, mid - 12.5, ty - 1.2);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(5.8); doc.setTextColor(...GREY);
        doc.text([st.vision.some(Boolean) ? (st.small ? 'Small vision' : 'Part M vision') : 'No vision', st.over ? 'over' : '', st.side ? 'side' : ''].filter(Boolean).join(' + ') + (st.over || st.side ? ' panel' + (st.over && st.side || st.side === 'LR' ? 's' : '') : ''), mid - 12.5, ty + 1.8);
        doc.setTextColor(...INK); doc.setFontSize(5.2);
        doc.text(doc.splitTextToSize(`${st.name}. ${st.hand}`, cw - 4).slice(0, 2), cx + 2, ty + 5.4);
        doc.setTextColor(...GREY); doc.setFontSize(5);
        doc.text('ELEVATION', cx + 2, top + 9.5); doc.text('PLAN', cx + 2, top + 60);
      });
    });

    // notes (left) and CAD title block (right) along the bottom
    const by = PH - M - 2 - 36; const bh = 36;
    doc.setDrawColor(...INK); doc.setLineWidth(0.3); doc.line(M + 2, by, PW - M - 2, by);
    doc.setTextColor(...CHAR); doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.text('NOTES', M + 5, by + 4.5);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6); doc.setTextColor(...INK);
    let ny = by + 7.6; const LH = 6 * 0.3528 * 1.1; // line spacing drawn = line spacing counted
    DT_NOTES.forEach((n, i) => { const ls = doc.splitTextToSize(`${i + 1}. ${n}`, 194); doc.text(ls, M + 5, ny, { lineHeightFactor: 1.1 }); ny += ls.length * LH + 0.3; });
    if (ny - LH > by + bh - 1) console.warn('door types notes run past the box', ny - LH - by - bh);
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
    cell(tx + 33, by + 27, 33, 9, 'SHEET', `A3 · ${pi + 1} OF ${PAGES.length}`);
    cell(tx + 66, by + 27, 33, 9, 'DATE', fmt(date));
    cell(tx + 99, by + 27, 33, 9, 'DRAWN BY', 'FSCF');
  });
  stampDoc(doc, 'oth-dtypes');
  return doc.output('blob');
}
