// Site signs (owner, 11 Dec 2026: "I need all my signage in health and safety, i.e. stop signs, direction arrow signs, the
// one with my details on and sorry for inconvenience, all with my logo and a revision number").
// Wording comes from the owner's own signs in Drive (2018–2019 Word files, e.g. STOP.DOCX, PLEASE FOLLOW DIVERSION SIGNS.DOCX,
// PLEASE FOLLOW CAUTION CARPENTRY WORKS IN PROGRESS.DOCX, PLEASE USE THIS DOOR ONLY WHILST WORKS ARE CARRIED OUT.DOCX,
// X RAY DIVERSION.DOCX, ARROW.DOCX), redrawn with the FSCF logo.
// Document control (owner: every document has a revision number and every use shows it): each sign has a fixed number
// FSCF-SIGN-nn and a revision (REV) with its issue date; the revision only goes up when the sign itself changes, and every
// PDF printed from it shows that number and revision. Add a line to `revs` when a sign is changed.
// Colours (checked on the Irish Statute Book, S.I. No. 299 of 2007, 11 Dec 2026):
//  - Sch 9 Part A para 3: red = prohibition / stop; yellow or amber = warning, be careful; green = emergency escape, first aid,
//    doors, exits, routes. So the STOP sign is red, the caution sign is a yellow warning triangle (Sch 9 Part B para 3.2:
//    triangular, black pictogram on yellow with black edging, yellow at least 50 %), and diversion / information signs use the
//    FSCF charcoal and copper, NOT green, so they are never taken for emergency escape signs (FSCF practice).
// Business Plan rev 142, 15.5 Site Signage During Works (owner, 11 Dec 2026: "my info is not right, I have something for it in
// my business plan"): the standard set is Apologies for Inconvenience, Stop / No Access and Directional Arrows, plus the FSCF
// Ireland information sign at the main entrance: WORKS IN PROGRESS / We apologise for any inconvenience caused / email /
// Office: 083 100 7192 / Site Foreman: ____ (left blank to fill in by hand), printed A4 / A5 and laminated. Every sign carries
// the plan's banner logo (BRAND_BANNER, "FSCF Ireland · Fire Safety Compliance & Facilities") and its icons (signicons.js).
//  - Reg 160: signs provided where hazards cannot be avoided, having regard to the risk assessment (s.19) and safety
//    statement (s.20); Reg 161: employees told what the signs mean.
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { BRAND_BANNER } from './brandlogo.js';
import { SIGN_ICONS } from './signicons.js';

export const SIGN_FOLDER = 'Signs';

export const SIGN_REF = {
  reg160: 'Gen App Regs 2007 (S.I. No. 299 of 2007), Reg 160(1): an employer provides safety or health signs where hazards cannot be avoided or adequately reduced, having regard to the risk assessment and safety statement, and the signs comply with Schedule 9',
  reg161: 'Gen App Regs 2007, Reg 161: employees are given information and instruction on the signs used at work, including their meaning',
  colours: 'Gen App Regs 2007, Sch 9 Part A para 3: red = prohibition, stop; yellow or amber = warning, be careful, take precautions; green = emergency escape, first aid, doors, exits, routes',
  warn: 'Gen App Regs 2007, Sch 9 Part B para 3.2: warning signs are triangular, black pictogram on a yellow background with black edging (yellow at least 50 % of the area); words go on a supplementary signboard',
  noGreen: 'Diversion and information signs use the FSCF colours, not green, so they are not taken for emergency escape signs (FSCF practice, based on Sch 9 Part A para 3)',
  bp: 'FSCF Business Plan rev 142, 15.5 Site Signage During Works: the standard set (Apologies for Inconvenience at the entrance to the work area; Stop / No Access at the work area boundary; Directional Arrows to redirect foot traffic) and the FSCF Ireland Ltd information sign at the main entrance for the duration of works (printed A4 / A5, laminated)',
  own: 'Wording from the owner\'s own site signs in Google Drive (STOP, Please follow diversion, Caution carpentry works in progress, Please use this door only, X-ray diversion, Arrow; 2018–2019)',
  iso: 'I.S. EN ISO 7010 (registered safety signs) is cited on FSCF signage quotes; the pictograms here are drawn by the app and are not copies of the registered signs (FSCF practice, source to be confirmed)',
};

export const WORKS = ['CARPENTRY WORKS', 'FIRE DOOR WORKS', 'FIRE STOPPING WORKS', 'REMEDIAL WORKS', 'DOOR REPLACEMENT WORKS', 'WORKS'];
export const ARROWS = { left: 'Left', right: 'Right', up: 'Up (straight on)', down: 'Down', 'up-left': 'Up and left', 'up-right': 'Up and right' };
const ANG = { right: 0, 'up-right': -45, up: -90, 'up-left': -135, left: 180, down: 90 };

// sym: stop | warn | arrow | none ; tone: red | yellow | brand ; opts: works (drop-down), arrow, place, details, custom
export const STOP_WORDS = ['NO ACCESS', 'NO ACCESS – WORKS IN PROGRESS', 'EMERGENCY ACCESS ONLY'];
const R0 = (c) => ['0', '2026-12-11', c];
const R1 = (c = 'Banner logo and layout from Business Plan rev 142, 15.5') => ['1', '2026-12-11', c];
const R2A = ['2', '2026-12-16', 'Softer, rounded arrow with a thicker shaft and broader head (owner, 16/12/2026)'];
export const SIGNS = [
  { id: 'stop', no: '01', name: 'STOP / No access', bp: true, sym: 'stop', tone: 'red', lines: ['{stop}'], opts: ['stop'], refs: ['bp', 'colours', 'reg160'], revs: [R0('First issue in the app (from STOP.DOCX)'), R1('Stop / No Access wording, banner logo (Business Plan rev 142, 15.5)'), ['2', '2026-12-20', 'Banner logo with rounded corners (owner, 20/12/2026)']] },
  { id: 'divert', no: '02', name: 'Please follow diversion (arrow)', sym: 'arrow', tone: 'brand', lines: ['PLEASE FOLLOW', 'DIVERSION'], opts: ['arrow'], orient: 'l', refs: ['bp', 'noGreen', 'reg160', 'own'], revs: [R0('First issue in the app (from PLEASE FOLLOW DIVERSION SIGNS.DOCX)'), R1(), R2A, ['3', '2026-12-20', 'Banner logo with rounded corners (owner, 20/12/2026)']] },
  { id: 'works', no: '03', name: 'Works in progress – please follow diversions', sym: 'arrow', tone: 'brand', lines: ['{works} IN PROGRESS', 'PLEASE FOLLOW DIVERSIONS'], opts: ['works', 'arrow'], refs: ['bp', 'noGreen', 'reg160', 'own'], revs: [R0('First issue in the app (from PLEASE FOLLOW DIVERSION SIGS CARPENTRY WORKS IN PROGRESS.DOCX)'), R1(), R2A, ['3', '2026-12-20', 'Banner logo with rounded corners (owner, 20/12/2026)']] },
  { id: 'caution', no: '04', name: 'Caution – restricted access', sym: 'warn', tone: 'yellow', lines: ['CAUTION', 'RESTRICTED ACCESS ONLY', '{works} IN PROGRESS'], opts: ['works'], refs: ['colours', 'warn', 'reg160', 'own'], revs: [R0('First issue in the app (from PLEASE FOLLOW CAUTION CARPENTRY WORKS IN PROGRESS.DOCX)'), R1(), ['2', '2026-12-20', 'Banner logo with rounded corners (owner, 20/12/2026)']] },
  { id: 'usedoor', no: '05', name: 'Please use this door only – sorry for the inconvenience', sym: 'arrow', tone: 'brand', lines: ['PLEASE USE THIS DOOR ONLY', 'WHILST WORKS ARE CARRIED OUT'], sub: 'WE APOLOGISE FOR THE INCONVENIENCE', opts: ['arrow'], noArrowOk: true, refs: ['noGreen', 'reg160', 'own'], revs: [R0('First issue in the app (from PLEASE USE THIS DOOR ONLY WHILST WORKS ARE CARRIED OUT.DOCX)'), R1(), R2A, ['3', '2026-12-20', 'Banner logo with rounded corners (owner, 20/12/2026)']] },
  { id: 'sorry', no: '06', name: 'Apologies for inconvenience', bp: true, sym: 'info', tone: 'brand', lines: ['{works} IN PROGRESS'], sub: 'WE APOLOGISE FOR ANY INCONVENIENCE CAUSED', opts: ['works'], refs: ['bp', 'noGreen'], revs: [R0('First issue in the app'), R1('Apologies for Inconvenience with the info icon and banner logo (Business Plan rev 142, 15.5)'), ['2', '2026-12-20', 'Banner logo with rounded corners (owner, 20/12/2026)']] },
  { id: 'arrow', no: '07', name: 'Directional arrow', bp: true, sym: 'arrow', tone: 'brand', lines: [], big: true, opts: ['arrow', 'word'], orient: 'l', refs: ['bp', 'noGreen', 'own'], revs: [R0('First issue in the app (from ARROW.DOCX)'), R1(), R2A, ['3', '2026-12-20', 'Banner logo with rounded corners (owner, 20/12/2026)']] },
  { id: 'place', no: '08', name: 'Follow diversion to a place (e.g. X-ray)', sym: 'arrow', tone: 'brand', lines: ['{place}', 'FOLLOW DIVERSIONS', 'FOR ACCESS'], opts: ['place', 'arrow'], refs: ['noGreen', 'reg160', 'own'], revs: [R0('First issue in the app (from X RAY DIVERSION.DOCX)'), R1(), R2A, ['3', '2026-12-20', 'Banner logo with rounded corners (owner, 20/12/2026)']] },
  { id: 'details', no: '09', name: 'FSCF information sign (main entrance)', bp: true, sym: 'none', tone: 'brand', details: true, opts: ['details'], refs: ['bp'], revs: [R0('First issue in the app (contractor details)'), R1('Rebuilt to the FSCF Ireland Ltd information sign in Business Plan rev 142, 15.5: works in progress, apology, email, office phone, site foreman'), ['2', '2026-12-16', 'Site foreman row with a hard hat icon and his name, plus a phone icon and his number (typed in the app or written on the line) (owner, 16/12/2026)'], ['3', '2026-12-20', 'Banner logo with rounded corners (owner, 20/12/2026)']] },
  { id: 'wetpaint', no: '11', name: 'Caution – wet paint', sym: 'warn', tone: 'yellow', lines: ['CAUTION', 'WET PAINT'], sub: 'PLEASE DO NOT TOUCH', opts: [], refs: ['colours', 'warn', 'reg160'], revs: [['0', '2026-12-24', 'First issue in the app (roadmap: ready-made wet paint sign)']] },
  { id: 'custom', no: '10', name: 'Own wording', sym: 'none', tone: 'brand', lines: [], opts: ['custom', 'symbol', 'arrow'], refs: ['noGreen', 'reg160'], revs: [R0('First issue in the app'), R1(), R2A, ['3', '2026-12-20', 'Banner logo with rounded corners (owner, 20/12/2026)']] },
];

export const signRev = (s) => s.revs[s.revs.length - 1];
export const signNo = (s) => `FSCF-SIGN-${s.no}`;
const fmt = (d) => (d ? new Date(d + 'T12:00:00').toLocaleDateString('en-IE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '');
// document control (doccontrol.js) can add the owner's own revisions to a sign's history: main.js sets this hook
let controlHook = null;
export const setSignControl = (f) => { controlHook = f; };
export const signControl = (s) => controlHook?.(s) || (() => { const [r, d] = signRev(s); return `${signNo(s)} · REV ${r} · ${fmt(d)}`; })();

// the words on the sign for these options
export function signLines(s, o = {}) {
  const works = (o.works || WORKS[0]).toUpperCase();
  if (s.id === 'custom') return String(o.custom || '').split('\n').map((x) => x.trim().toUpperCase()).filter(Boolean);
  if (s.id === 'arrow') return o.word ? [String(o.word).trim().toUpperCase()] : [];
  return s.lines.map((l) => l.replace('{works}', works).replace('{place}', String(o.place || 'X-RAY').trim().toUpperCase()).replace('{stop}', o.stopWord || STOP_WORDS[0]));
}

const C = { ink: [35, 40, 45], copper: [194, 103, 44], red: [200, 16, 46], yellow: [255, 204, 0], grey: [110, 110, 110], white: [255, 255, 255] };

function poly(doc, pts, style) {
  const d = pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]);
  doc.lines(d, pts[0][0], pts[0][1], [1, 1], style, true);
}
function octagon(doc, cx, cy, r) {
  const pts = []; for (let i = 0; i < 8; i++) { const a = ((22.5 + 45 * i) * Math.PI) / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
}
// Arrow (owner, 16 Dec 2026: "the arrow needs to be softer like the round edges on the sheets … better proportioned"):
// a thicker shaft and a broader head, every corner rounded (a fillet drawn as a short curve), so it matches the rounded border.
const ARROW_SHAPE = { head: 0.44, headHalf: 0.4, shaftHalf: 0.155 }; // fractions of the arrow's length
function roundCorners(pts, rad) {
  // rad: radius per corner (fraction of the arrow length already scaled); each corner becomes a sampled quadratic curve
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const P = pts[i]; const A = pts[(i + n - 1) % n]; const B = pts[(i + 1) % n];
    const la = Math.hypot(A[0] - P[0], A[1] - P[1]); const lb = Math.hypot(B[0] - P[0], B[1] - P[1]);
    const r = Math.min(rad[i], la * 0.45, lb * 0.45);
    const P1 = [P[0] + ((A[0] - P[0]) / la) * r, P[1] + ((A[1] - P[1]) / la) * r];
    const P2 = [P[0] + ((B[0] - P[0]) / lb) * r, P[1] + ((B[1] - P[1]) / lb) * r];
    for (let t = 0; t <= 1.0001; t += 1 / 8) {
      const u = 1 - t;
      out.push([u * u * P1[0] + 2 * u * t * P[0] + t * t * P2[0], u * u * P1[1] + 2 * u * t * P[1] + t * t * P2[1]]);
    }
  }
  return out;
}
function arrowPts(cx, cy, len, dir) {
  // arrow pointing right, centred, rounded, then rotated
  const L = len; const { head, headHalf, shaftHalf } = ARROW_SHAPE; const hl = L * head; const hw = L * headHalf; const sh = L * shaftHalf;
  const base = [[-L / 2, -sh], [L / 2 - hl, -sh], [L / 2 - hl, -hw], [L / 2, 0], [L / 2 - hl, hw], [L / 2 - hl, sh], [-L / 2, sh]];
  // tail corners, inner (shaft meets head), head back corners, tip
  const rr = [0.07, 0.035, 0.07, 0.07, 0.07, 0.035, 0.07].map((f) => f * L);
  const pts = roundCorners(base, rr);
  const a = ((ANG[dir] ?? 0) * Math.PI) / 180;
  return pts.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
}
// Hard hat icon for the site foreman row (owner, 16 Dec 2026): drawn like the plan's icons, charcoal circle, copper symbol
function hardHat(D, x, y, d) {
  const cx = x + d / 2; const cy = y + d / 2; const R = d / 2;
  D.setFillColor(...C.ink); D.circle(cx, cy, R, 'F');
  const s = R; const by = cy + 0.22 * s; // base of the dome
  const dome = []; for (let i = 0; i <= 24; i++) { const a = Math.PI + (Math.PI * i) / 24; dome.push([cx + 0.58 * s * Math.cos(a), by + 0.66 * s * Math.sin(a)]); }
  D.setFillColor(...C.copper); poly(D, dome, 'F');
  D.roundedRect(cx - 0.78 * s, by - 0.03 * s, 1.56 * s, 0.2 * s, 0.09 * s, 0.09 * s, 'F'); // brim
  D.setFillColor(...C.ink); D.roundedRect(cx - 0.065 * s, by - 0.56 * s, 0.13 * s, 0.52 * s, 0.05 * s, 0.05 * s, 'F'); // ridge
}

// biggest font size (pt) at which the words, wrapped at word breaks, fit the box (w × h mm); never cut off
function fitBox(doc, lines, w, h, maxPt, minPt, lhF = 1.18) {
  doc.setFont('helvetica', 'bold');
  for (let pt = maxPt; pt >= minPt; pt -= 1) {
    doc.setFontSize(pt);
    const words = lines.join(' ').split(/\s+/).filter(Boolean);
    if (words.some((x) => doc.getTextWidth(x) > w)) continue; // a word never splits
    const ls = lines.flatMap((l) => doc.splitTextToSize(l, w));
    if (ls.length * pt * 0.3528 * lhF <= h) return { pt, lines: ls };
  }
  doc.setFontSize(minPt);
  return { pt: minPt, lines: lines.flatMap((l) => doc.splitTextToSize(l, w)) };
}
const fitLines = (doc, lines, w, maxPt, minPt) => fitBox(doc, lines, w, 1e9, maxPt, minPt);

function drawSign(doc, s, o, W, H, logo) {
  const k = Math.min(W, H) / 210; // 1 on A4 portrait width
  const m = 8 * k; const bw = (s.tone === 'red' ? 5 : 4) * k;
  const edge = s.tone === 'red' ? C.red : s.tone === 'yellow' ? C.ink : C.ink;
  doc.setFillColor(...C.white); doc.rect(0, 0, W, H, 'F');
  // border
  doc.setDrawColor(...edge); doc.setLineWidth(bw); doc.roundedRect(m, m, W - 2 * m, H - 2 * m, 6 * k, 6 * k, 'S');
  const X0 = m + bw + 6 * k; const X1 = W - m - bw - 6 * k; const IW = X1 - X0;
  // header: the FSCF Ireland Ltd banner logo (Business Plan rev 142, 15.5)
  let y = m + bw + 4 * k;
  const bnH = Math.min(IW / 4.43, H * 0.13); const bnW = bnH * 4.43;
  try { doc.addImage(logo, 'PNG', X0 + (IW - bnW) / 2, y, bnW, bnH); } catch { /* logo is optional */ }
  y += bnH + 3 * k;
  const footY = H - m - bw - 5 * k;
  const bodyTop = y + 5 * k; const bodyBot = footY - 9 * k; const BH = bodyBot - bodyTop;
  // footer: document control (number + revision) and site
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5 * k); doc.setTextColor(...C.grey);
  doc.text(signControl(s), X0, footY);
  if (o.site) doc.text(String(o.site).toUpperCase(), X1, footY, { align: 'right', maxWidth: IW * 0.55 });
  doc.setDrawColor(...C.copper); doc.setLineWidth(0.5 * k); doc.line(X0, footY - 4.5 * k, X1, footY - 4.5 * k);

  if (s.details) return drawDetails(doc, s, o, X0, IW, bodyTop, BH, k);
  const lines = signLines(s, o);
  const sym = s.id === 'custom' ? (o.symbol || 'none') : s.sym;
  const showArrow = sym === 'arrow' && !(s.noArrowOk && o.arrow === 'none');
  const hasSym = (sym === 'stop' || sym === 'warn' || sym === 'info' || showArrow);
  const land = W > H;
  // layout: symbol beside the words (landscape) or above them (portrait)
  let symBox = null; let textBox = { x: X0, y: bodyTop, w: IW, h: BH };
  if (hasSym && lines.length) {
    if (land) { const sw = Math.min(BH, IW * 0.42); symBox = { x: X0, y: bodyTop, w: sw, h: BH }; textBox = { x: X0 + sw + 6 * k, y: bodyTop, w: IW - sw - 6 * k, h: BH }; }
    else { const sh = Math.min(BH * (sym === 'stop' ? 0.52 : sym === 'info' ? 0.3 : 0.45), IW); symBox = { x: X0, y: bodyTop, w: IW, h: sh }; textBox = { x: X0, y: bodyTop + sh + 6 * k, w: IW, h: BH - sh - 6 * k }; }
  } else if (hasSym) symBox = { x: X0, y: bodyTop, w: IW, h: BH };
  if (symBox) {
    const cx = symBox.x + symBox.w / 2; const cy = symBox.y + symBox.h / 2; const r = Math.min(symBox.w, symBox.h) / 2 * 0.94;
    if (sym === 'info') {
      const d = Math.min(symBox.w, symBox.h) * 0.8; doc.addImage(SIGN_ICONS.info, 'PNG', cx - d / 2, cy - d / 2, d, d);
    } else if (sym === 'stop') {
      doc.setFillColor(...C.white); poly(doc, octagon(doc, cx, cy, r), 'F');
      doc.setFillColor(...C.red); poly(doc, octagon(doc, cx, cy, r * 0.93), 'F');
      doc.setDrawColor(...C.white); doc.setLineWidth(r * 0.04); poly(doc, octagon(doc, cx, cy, r * 0.86), 'S');
      doc.setTextColor(...C.white); doc.setFont('helvetica', 'bold');
      let pt = 200; doc.setFontSize(pt); while (doc.getTextWidth('STOP') > r * 1.45 && pt > 10) { pt -= 4; doc.setFontSize(pt); }
      doc.text('STOP', cx, cy + (pt * 0.3528) * 0.36, { align: 'center' });
    } else if (sym === 'warn') {
      const h = r * 1.8; const w = h * 1.12; const top = cy - h * 0.55;
      const T = [[cx, top], [cx + w / 2, top + h], [cx - w / 2, top + h]];
      doc.setFillColor(...C.ink); poly(doc, T, 'F');
      const ins = h * 0.11; const T2 = [[cx, top + ins * 1.9], [cx + w / 2 - ins * 1.65, top + h - ins * 0.85], [cx - w / 2 + ins * 1.65, top + h - ins * 0.85]];
      doc.setFillColor(...C.yellow); poly(doc, T2, 'F');
      // exclamation mark (general warning)
      doc.setFillColor(...C.ink); const ew = h * 0.09; const ex = cx - ew / 2; const ey = top + h * 0.36;
      doc.roundedRect(ex, ey, ew, h * 0.33, ew / 2, ew / 2, 'F'); doc.circle(cx, top + h * 0.8, ew * 0.62, 'F');
    } else if (showArrow) {
      const dir = o.arrow && o.arrow !== 'none' ? o.arrow : 'right';
      const u = arrowPts(0, 0, 1, dir); const bw1 = Math.max(...u.map((q) => q[0])) - Math.min(...u.map((q) => q[0])); const bh1 = Math.max(...u.map((q) => q[1])) - Math.min(...u.map((q) => q[1]));
      const len = Math.min((symBox.w * 0.9) / bw1, (symBox.h * 0.9) / bh1);
      doc.setFillColor(...C.ink); poly(doc, arrowPts(cx, cy, len, dir), 'F');
    }
  }
  if (lines.length) {
    const sub = s.sub ? [s.sub] : [];
    const subF = sub.length ? fitBox(doc, sub, textBox.w, textBox.h * 0.3, 40 * k, 14 * k, 1.2) : null;
    const subH = subF ? subF.lines.length * subF.pt * 0.3528 * 1.2 + 6 * k : 0;
    const { pt, lines: ls } = fitBox(doc, lines, textBox.w, textBox.h - subH, (s.id === 'arrow' ? 120 : 150) * k, 20 * k);
    const lh = pt * 0.3528 * 1.18;
    const total = ls.length * lh + subH;
    let ty = textBox.y + Math.max(0, (textBox.h - total) / 2) + pt * 0.3528 * 0.9;
    doc.setTextColor(...(s.tone === 'red' ? C.red : C.ink)); doc.setFont('helvetica', 'bold'); doc.setFontSize(pt);
    const tx = textBox.x + textBox.w / 2;
    for (const l of ls) { doc.text(l, tx, ty, { align: 'center' }); ty += lh; }
    if (subF) {
      doc.setFontSize(subF.pt); doc.setTextColor(...C.copper);
      ty += 4 * k - lh + subF.pt * 0.3528 * 1.1; for (const l of subF.lines) { doc.text(l, tx, ty, { align: 'center' }); ty += subF.pt * 0.3528 * 1.2; }
    }
  } else if (s.sub) {
    doc.setTextColor(...C.copper); doc.setFont('helvetica', 'bold'); doc.setFontSize(30 * k); doc.text(s.sub, X0 + IW / 2, bodyBot - 4 * k, { align: 'center', maxWidth: IW });
  }
}

// FSCF Ireland Ltd information sign, as laid out in Business Plan rev 142, 15.5
function drawDetails(doc, s, o, X0, IW, top, BH, k0) {
  // shrink the spacing and sizes until it all fits the page (measured first, then drawn)
  let q = 1;
  for (; q > 0.4; q -= 0.04) if (detailsLayout(doc, o, X0, IW, top, k0 * q, false) <= top + BH) break;
  detailsLayout(doc, o, X0, IW, top, k0 * q, true);
}
function detailsLayout(doc, o, X0, IW, top, k, draw) {
  const D = draw ? doc : new Proxy(doc, { get: (t, n) => (['text', 'addImage', 'line'].includes(n) ? () => {} : typeof t[n] === 'function' ? t[n].bind(t) : t[n]) });
  const tx = X0 + IW / 2;
  let y = top + 2 * k;
  let f = fitBox(doc, ['WORKS IN PROGRESS'], IW, 62 * k, 110 * k, 20 * k, 1.1);
  D.setTextColor(...C.ink); D.setFontSize(f.pt);
  y += f.pt * 0.3528 * 0.9; for (const l of f.lines) { D.text(l, tx, y, { align: 'center' }); y += f.pt * 0.3528 * 1.1; }
  f = fitBox(doc, ['WE APOLOGISE FOR ANY INCONVENIENCE CAUSED'], IW, 34 * k, 40 * k, 14 * k, 1.2);
  D.setTextColor(...C.copper); D.setFontSize(f.pt);
  y += 2 * k; for (const l of f.lines) { D.text(l, tx, y, { align: 'center' }); y += f.pt * 0.3528 * 1.2; }
  y += 12 * k;
  D.setDrawColor(...C.copper); D.setLineWidth(0.8 * k); D.line(X0 + IW * 0.2, y, X0 + IW * 0.8, y);
  y += 20 * k;
  // contact rows with the plan's icons, all icons in one column and the words lined up beside them (owner, 16 Dec 2026:
  // "align the icons"). The email keeps its small letters (an address as written). Site foreman (owner, 16 Dec 2026): hard hat
  // icon + his name, phone icon + his number, typed in the app or a line to fill in by hand when left blank.
  const ic = 20 * k; const gap = 6 * k; const lg = 4 * k;
  const rows = [
    ['mail', '', o.email || 'f.s.c.f.ireland@gmail.com', true],
    ['phone', 'OFFICE:', o.phone || '083 100 7192'],
    ['hat', 'SITE FOREMAN:', o.foreman, false, true],
    ['phone', 'FOREMAN PHONE:', o.foremanPhone, false, true],
  ];
  D.setFont('helvetica', 'bold');
  const val = (r) => String(r[2] || '').trim();
  const lineMin = 45 * k;
  let fz = 32 * k; let labW = 0; let textW = 0;
  for (; fz > 10 * k; fz -= 0.5) {
    D.setFontSize(fz);
    labW = Math.max(...rows.filter((r) => r[1]).map((r) => D.getTextWidth(r[1])));
    textW = Math.max(...rows.map((r) => (r[1] ? labW + lg + Math.max(r[4] && !val(r) ? lineMin : 0, D.getTextWidth(r[3] ? val(r) : val(r).toUpperCase())) : D.getTextWidth(val(r)))));
    if (ic + gap + textW <= IW) break;
  }
  const lineW = Math.max(lineMin, Math.min(80 * k, IW - ic - gap - labW - lg));
  const blockW = Math.min(IW, ic + gap + Math.max(textW, labW + lg + lineW * 0.8));
  const fx = X0 + (IW - blockW) / 2; const tx0 = fx + ic + gap; const vx = tx0 + labW + lg;
  rows.forEach((r, i) => {
    if (i === 2) y += 8 * k; // a little space before the foreman rows
    const [icn, lab, , asIs, blankLine] = r;
    if (icn === 'hat') { if (draw) hardHat(doc, fx, y - ic / 2, ic); } else D.addImage(SIGN_ICONS[icn], 'PNG', fx, y - ic / 2, ic, ic);
    const ty = y + fz * 0.3528 * 0.35;
    D.setFontSize(fz); D.setTextColor(...C.ink);
    const v = asIs ? val(r) : val(r).toUpperCase();
    if (!lab) D.text(asIs ? D.asWritten(v) : v, tx0, ty);
    else {
      D.text(lab, tx0, ty);
      if (v) D.text(v, vx, ty);
      else if (blankLine) { D.setDrawColor(...C.ink); D.setLineWidth(0.5 * k); D.line(vx, ty + 1 * k, Math.min(vx + lineW, X0 + IW), ty + 1 * k); }
    }
    y += ic + 10 * k;
  });
  return y - 6 * k;
}

// The banner logo with rounded corners, like the app's cards and tabs (owner, 20 Dec 2026).
const roundCache = new Map();
async function roundLogo(src) {
  if (!src || typeof document === 'undefined') return src;
  if (roundCache.has(src)) return roundCache.get(src);
  let out = src;
  try {
    const img = new Image(); img.src = src; await img.decode();
    const w = img.naturalWidth; const h = img.naturalHeight; const r = Math.round(h * 0.16);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.beginPath();
    if (g.roundRect) g.roundRect(0, 0, w, h, r); else g.rect(0, 0, w, h);
    g.clip(); g.drawImage(img, 0, 0); out = c.toDataURL('image/png');
  } catch { /* keep the square logo */ }
  roundCache.set(src, out); return out;
}

// items: [{ sign, opts }] ; opts: { size 'a4'|'a3', orient 'p'|'l', works, arrow, place, word, custom, symbol, site, contact, phone, email, dates }
export async function signsPdf(items, { logo } = {}) {
  const JsPDF = await loadJsPdf();
  let doc = null;
  const lg = await roundLogo(logo || BRAND_BANNER?.data || '');
  for (const { sign, opts = {} } of items) {
    const fmt = ['a3', 'a5'].includes(opts.size) ? opts.size : 'a4';
    const or = opts.orient === 'l' ? 'l' : 'p';
    if (!doc) { doc = new JsPDF({ unit: 'mm', format: fmt, orientation: or }); capsPdf(doc); } else doc.addPage(fmt, or);
    const W = doc.internal.pageSize.getWidth(); const H = doc.internal.pageSize.getHeight();
    drawSign(doc, sign, opts, W, H, lg);
  }
  return doc.output('blob');
}
