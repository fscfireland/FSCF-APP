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
//  - Reg 160: signs provided where hazards cannot be avoided, having regard to the risk assessment (s.19) and safety
//    statement (s.20); Reg 161: employees told what the signs mean.
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { BRAND_ROUND } from './brandlogo.js';

export const SIGN_FOLDER = 'Signs';

export const SIGN_REF = {
  reg160: 'Gen App Regs 2007 (S.I. No. 299 of 2007), Reg 160(1): an employer provides safety or health signs where hazards cannot be avoided or adequately reduced, having regard to the risk assessment and safety statement, and the signs comply with Schedule 9',
  reg161: 'Gen App Regs 2007, Reg 161: employees are given information and instruction on the signs used at work, including their meaning',
  colours: 'Gen App Regs 2007, Sch 9 Part A para 3: red = prohibition, stop; yellow or amber = warning, be careful, take precautions; green = emergency escape, first aid, doors, exits, routes',
  warn: 'Gen App Regs 2007, Sch 9 Part B para 3.2: warning signs are triangular, black pictogram on a yellow background with black edging (yellow at least 50 % of the area); words go on a supplementary signboard',
  noGreen: 'Diversion and information signs use the FSCF colours, not green, so they are not taken for emergency escape signs (FSCF practice, based on Sch 9 Part A para 3)',
  own: 'Wording from the owner\'s own site signs in Google Drive (STOP, Please follow diversion, Caution carpentry works in progress, Please use this door only, X-ray diversion, Arrow; 2018–2019)',
  iso: 'I.S. EN ISO 7010 (registered safety signs) is cited on FSCF signage quotes; the pictograms here are drawn by the app and are not copies of the registered signs (FSCF practice, source to be confirmed)',
};

export const WORKS = ['CARPENTRY WORKS', 'FIRE DOOR WORKS', 'FIRE STOPPING WORKS', 'REMEDIAL WORKS', 'DOOR REPLACEMENT WORKS', 'WORKS'];
export const ARROWS = { left: 'Left', right: 'Right', up: 'Up (straight on)', down: 'Down', 'up-left': 'Up and left', 'up-right': 'Up and right' };
const ANG = { right: 0, 'up-right': -45, up: -90, 'up-left': -135, left: 180, down: 90 };

// sym: stop | warn | arrow | none ; tone: red | yellow | brand ; opts: works (drop-down), arrow, place, details, custom
export const SIGNS = [
  { id: 'stop', no: '01', name: 'STOP – emergency access only', sym: 'stop', tone: 'red', lines: ['EMERGENCY ACCESS ONLY'], refs: ['colours', 'reg160', 'own'], revs: [['0', '2026-12-11', 'First issue in the app (from STOP.DOCX)']] },
  { id: 'divert', no: '02', name: 'Please follow diversion (arrow)', sym: 'arrow', tone: 'brand', lines: ['PLEASE FOLLOW', 'DIVERSION'], opts: ['arrow'], orient: 'l', refs: ['noGreen', 'reg160', 'own'], revs: [['0', '2026-12-11', 'First issue in the app (from PLEASE FOLLOW DIVERSION SIGNS.DOCX)']] },
  { id: 'works', no: '03', name: 'Works in progress – please follow diversions', sym: 'arrow', tone: 'brand', lines: ['{works} IN PROGRESS', 'PLEASE FOLLOW DIVERSIONS'], opts: ['works', 'arrow'], refs: ['noGreen', 'reg160', 'own'], revs: [['0', '2026-12-11', 'First issue in the app (from PLEASE FOLLOW DIVERSION SIGS CARPENTRY WORKS IN PROGRESS.DOCX)']] },
  { id: 'caution', no: '04', name: 'Caution – restricted access', sym: 'warn', tone: 'yellow', lines: ['CAUTION', 'RESTRICTED ACCESS ONLY', '{works} IN PROGRESS'], opts: ['works'], refs: ['colours', 'warn', 'reg160', 'own'], revs: [['0', '2026-12-11', 'First issue in the app (from PLEASE FOLLOW CAUTION CARPENTRY WORKS IN PROGRESS.DOCX)']] },
  { id: 'usedoor', no: '05', name: 'Please use this door only – sorry for the inconvenience', sym: 'arrow', tone: 'brand', lines: ['PLEASE USE THIS DOOR ONLY', 'WHILST WORKS ARE CARRIED OUT'], sub: 'WE APOLOGISE FOR THE INCONVENIENCE', opts: ['arrow'], noArrowOk: true, refs: ['noGreen', 'reg160', 'own'], revs: [['0', '2026-12-11', 'First issue in the app (from PLEASE USE THIS DOOR ONLY WHILST WORKS ARE CARRIED OUT.DOCX)']] },
  { id: 'sorry', no: '06', name: 'Sorry for the inconvenience', sym: 'none', tone: 'brand', lines: ['{works} IN PROGRESS'], sub: 'WE APOLOGISE FOR ANY INCONVENIENCE CAUSED', opts: ['works'], refs: ['noGreen', 'own'], revs: [['0', '2026-12-11', 'First issue in the app (wording from PLEASE USE THIS DOOR ONLY WHILST WORKS ARE CARRIED OUT.DOCX)']] },
  { id: 'arrow', no: '07', name: 'Direction arrow', sym: 'arrow', tone: 'brand', lines: [], big: true, opts: ['arrow', 'word'], orient: 'l', refs: ['noGreen', 'own'], revs: [['0', '2026-12-11', 'First issue in the app (from ARROW.DOCX)']] },
  { id: 'place', no: '08', name: 'Follow diversion to a place (e.g. X-ray)', sym: 'arrow', tone: 'brand', lines: ['{place}', 'FOLLOW DIVERSIONS', 'FOR ACCESS'], opts: ['place', 'arrow'], refs: ['noGreen', 'reg160', 'own'], revs: [['0', '2026-12-11', 'First issue in the app (from X RAY DIVERSION.DOCX)']] },
  { id: 'details', no: '09', name: 'Contractor details (works in progress)', sym: 'none', tone: 'brand', details: true, opts: ['works', 'details'], refs: ['reg160', 'own'], revs: [['0', '2026-12-11', 'First issue in the app (contact details from FSCF quotes)']] },
  { id: 'custom', no: '10', name: 'Own wording', sym: 'none', tone: 'brand', lines: [], opts: ['custom', 'symbol', 'arrow'], refs: ['noGreen', 'reg160'], revs: [['0', '2026-12-11', 'First issue in the app']] },
];

export const signRev = (s) => s.revs[s.revs.length - 1];
export const signNo = (s) => `FSCF-SIGN-${s.no}`;
const fmt = (d) => (d ? new Date(d + 'T12:00:00').toLocaleDateString('en-IE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '');
export const signControl = (s) => { const [r, d] = signRev(s); return `${signNo(s)} · REV ${r} · ${fmt(d)}`; };

// the words on the sign for these options
export function signLines(s, o = {}) {
  const works = (o.works || WORKS[0]).toUpperCase();
  if (s.id === 'custom') return String(o.custom || '').split('\n').map((x) => x.trim().toUpperCase()).filter(Boolean);
  if (s.id === 'arrow') return o.word ? [String(o.word).trim().toUpperCase()] : [];
  return s.lines.map((l) => l.replace('{works}', works).replace('{place}', String(o.place || 'X-RAY').trim().toUpperCase()));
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
function arrowPts(cx, cy, len, dir) {
  // arrow pointing right, centred, then rotated
  const L = len; const sh = L * 0.2; const hw = L * 0.36; const hl = L * 0.42;
  const base = [[-L / 2, -sh / 2], [L / 2 - hl, -sh / 2], [L / 2 - hl, -hw], [L / 2, 0], [L / 2 - hl, hw], [L / 2 - hl, sh / 2], [-L / 2, sh / 2]];
  const a = ((ANG[dir] ?? 0) * Math.PI) / 180;
  return base.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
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
  // header: logo + name
  const lg = 22 * k; let y = m + bw + 5 * k;
  if (logo) { try { doc.addImage(logo, 'PNG', X0, y, lg, lg); } catch { /* logo is optional */ } }
  doc.setTextColor(...C.ink); doc.setFont('helvetica', 'bold'); doc.setFontSize(22 * k); doc.text('FSCF IRELAND', X0 + lg + 4 * k, y + lg * 0.48);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5 * k); doc.setTextColor(...C.grey);
  doc.text('FIRE DOOR INSPECTION · REMEDIAL REPAIR · FIRE STOPPING · INSTALLATION', X0 + lg + 4 * k, y + lg * 0.78, { maxWidth: IW - lg - 4 * k });
  y += lg + 3 * k;
  doc.setDrawColor(...C.copper); doc.setLineWidth(1.2 * k); doc.line(X0, y, X1, y);
  const footY = H - m - bw - 5 * k;
  const bodyTop = y + 6 * k; const bodyBot = footY - 9 * k; const BH = bodyBot - bodyTop;
  // footer: document control (number + revision) and site
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5 * k); doc.setTextColor(...C.grey);
  doc.text(signControl(s), X0, footY);
  if (o.site) doc.text(String(o.site).toUpperCase(), X1, footY, { align: 'right', maxWidth: IW * 0.55 });
  doc.setDrawColor(...C.copper); doc.setLineWidth(0.5 * k); doc.line(X0, footY - 4.5 * k, X1, footY - 4.5 * k);

  if (s.details) return drawDetails(doc, s, o, X0, IW, bodyTop, BH, k);
  const lines = signLines(s, o);
  const sym = s.id === 'custom' ? (o.symbol || 'none') : s.sym;
  const showArrow = sym === 'arrow' && !(s.noArrowOk && o.arrow === 'none');
  const hasSym = (sym === 'stop' || sym === 'warn' || showArrow);
  const land = W > H;
  // layout: symbol beside the words (landscape) or above them (portrait)
  let symBox = null; let textBox = { x: X0, y: bodyTop, w: IW, h: BH };
  if (hasSym && lines.length) {
    if (land) { const sw = Math.min(BH, IW * 0.42); symBox = { x: X0, y: bodyTop, w: sw, h: BH }; textBox = { x: X0 + sw + 6 * k, y: bodyTop, w: IW - sw - 6 * k, h: BH }; }
    else { const sh = Math.min(BH * (sym === 'stop' ? 0.52 : 0.45), IW); symBox = { x: X0, y: bodyTop, w: IW, h: sh }; textBox = { x: X0, y: bodyTop + sh + 6 * k, w: IW, h: BH - sh - 6 * k }; }
  } else if (hasSym) symBox = { x: X0, y: bodyTop, w: IW, h: BH };
  if (symBox) {
    const cx = symBox.x + symBox.w / 2; const cy = symBox.y + symBox.h / 2; const r = Math.min(symBox.w, symBox.h) / 2 * 0.94;
    if (sym === 'stop') {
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

function drawDetails(doc, s, o, X0, IW, top, BH, k) {
  const works = (o.works || WORKS[0]).toUpperCase();
  const tx = X0 + IW / 2;
  let y = top + 4 * k;
  let f = fitBox(doc, [`${works} IN PROGRESS`], IW - 12 * k, 40 * k, 60 * k, 18 * k, 1.12);
  const bandH = f.lines.length * f.pt * 0.3528 * 1.12 + 10 * k;
  doc.setFillColor(...C.ink); doc.roundedRect(X0, y, IW, bandH, 3 * k, 3 * k, 'F');
  doc.setTextColor(...C.white); doc.setFontSize(f.pt);
  let ly = y + 5 * k + f.pt * 0.3528 * 0.85;
  for (const l of f.lines) { doc.text(l, tx, ly, { align: 'center' }); ly += f.pt * 0.3528 * 1.15; }
  y += bandH + 14 * k;
  const rows = [['CONTRACTOR', 'FSCF IRELAND'], ['SITE CONTACT', o.contact || ''], ['PHONE', o.phone || ''], ...(o.email ? [['EMAIL', o.email]] : []), ...(o.site ? [['SITE', o.site]] : []), ...(o.dates ? [['DATES OF WORKS', o.dates]] : [])].filter((r) => r[1]);
  const lw = IW * 0.34;
  for (const [a, b] of rows) {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(17 * k); doc.setTextColor(...C.copper);
    doc.text(a, X0 + 2 * k, y);
    doc.setTextColor(...C.ink); doc.setFontSize(27 * k);
    const ls = doc.splitTextToSize(String(b).toUpperCase(), IW - lw - 2 * k);
    ls.forEach((l, i) => doc.text(l, X0 + lw, y + i * 11 * k));
    y += Math.max(1, ls.length) * 11 * k + 9 * k;
    doc.setDrawColor(220, 220, 220); doc.setLineWidth(0.3 * k); doc.line(X0, y - 6 * k, X0 + IW, y - 6 * k);
  }
  y += 6 * k;
  f = fitBox(doc, ['WE APOLOGISE FOR ANY INCONVENIENCE CAUSED'], IW, Math.max(20 * k, top + BH - y), 46 * k, 16 * k, 1.2);
  doc.setFontSize(f.pt); doc.setTextColor(...C.copper);
  const bot = top + BH;
  let yy = Math.max(y + f.pt * 0.3528, bot - f.lines.length * f.pt * 0.3528 * 1.2);
  for (const l of f.lines) { doc.text(l, tx, yy, { align: 'center' }); yy += f.pt * 0.3528 * 1.2; }
}

// items: [{ sign, opts }] ; opts: { size 'a4'|'a3', orient 'p'|'l', works, arrow, place, word, custom, symbol, site, contact, phone, email, dates }
export async function signsPdf(items, { logo } = {}) {
  const JsPDF = await loadJsPdf();
  let doc = null;
  const lg = logo || BRAND_ROUND?.data || '';
  for (const { sign, opts = {} } of items) {
    const fmt = opts.size === 'a3' ? 'a3' : 'a4';
    const or = opts.orient === 'l' ? 'l' : 'p';
    if (!doc) { doc = new JsPDF({ unit: 'mm', format: fmt, orientation: or }); capsPdf(doc); } else doc.addPage(fmt, or);
    const W = doc.internal.pageSize.getWidth(); const H = doc.internal.pageSize.getHeight();
    drawSign(doc, sign, opts, W, H, lg);
  }
  return doc.output('blob');
}
