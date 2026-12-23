// Plan markups, like Fieldwire's: lines, arrows, freehand pen, text bubbles,
// shaded boxes and areas, and measurements.
//
// Markups are stored on the plan (`plan.markups`), with points as fractions
// of the drawing's width and height (0–1) like pins. Measuring works from a
// guide: the first measure line you draw is given its real length, which sets
// `plan.scale` (metres per drawing pixel); every later line and shaded area is
// then measured automatically.

import { esc } from './ui.js';

export const MK_COLORS = ['#d32f2f', '#f57c00', '#fbc02d', '#2e7d32', '#1565c0', '#6a1b9a', '#1b2733'];
export const TOOLS = [
  { id: 'select', label: 'Select' },
  { id: 'line', label: 'Line' },
  { id: 'arrow', label: 'Arrow' },
  { id: 'pen', label: 'Pen' },
  { id: 'text', label: 'Text' },
  { id: 'rect', label: 'Box' },
  { id: 'area', label: 'Area' },
  { id: 'measure', label: 'Measure' },
  { id: 'walk', label: 'Walls' },
  { id: 'symbol', label: 'Symbols' },
];
// Fire safety symbols (owner, 3 Dec 2026): tap to place, drag the ring to move, colour + size, counted per drawing.
// The shapes are the app's own simple marks; that they follow a published set (BS 1635 fire safety drawing symbols,
// I.S. 3218 fire detection, I.S. 3217 emergency lighting) is (FSCF practice, source to be confirmed).
export const SYMBOLS = [
  { id: 'fr30', label: '30 min fire resistance', short: '30', shape: 'circle', text: '30' },
  { id: 'fr60', label: '60 min fire resistance', short: '60', shape: 'circle', text: '60' },
  { id: 'ext', label: 'Fire extinguisher', short: 'FE', shape: 'square', text: 'FE' },
  { id: 'smoke', label: 'Smoke detector', short: 'S', shape: 'circle', text: 'S' },
  { id: 'heat', label: 'Heat detector', short: 'H', shape: 'circle', text: 'H' },
  { id: 'damper', label: 'Fire damper', short: 'FDR', shape: 'square', text: 'FD', diag: true },
  { id: 'elstrip', label: 'Emergency light (strip / bulkhead)', short: 'EL', shape: 'bar', text: 'EL' },
  { id: 'elround', label: 'Emergency light (round / downlight)', short: 'E', shape: 'circle', cross: true },
];
export const SYMBOL_REF = 'Symbol shapes: smoke and heat detectors to I.S. 3218:2013 (fire detection and alarm systems), emergency lights to I.S. 3217:2013 (emergency lighting); symbol clause numbers to be confirmed. Fire-resistance circles, fire extinguisher and fire damper: FSCF practice, source to be confirmed.';
export const SYM_SIZES = { S: 0.7, M: 1, L: 1.5 };
export const symOf = (id) => SYMBOLS.find((x) => x.id === id) || SYMBOLS[0];
// how many of each symbol a drawing has (for the legend on screen and in the report)
export function symbolRows(plan) {
  const n = {};
  for (const m of plan.markups || []) if (m.type === 'symbol') n[m.sym] = (n[m.sym] || 0) + 1;
  for (const m of plan.sketch?.syms || []) n[m.sym] = (n[m.sym] || 0) + 1; // symbols drawn in a sketch plan
  return SYMBOLS.filter((x) => n[x.id]).map((x) => ({ ...x, count: n[x.id] }));
}
export const TEXT_SIZES = { S: 0.014, M: 0.02, L: 0.03 };
// line thickness per markup (owner, 3 Dec 2026): thin / medium / thick, on screen and in PDFs
export const LINE_W = { S: { k: 0.55, label: 'Thin', icon: 1.5 }, M: { k: 1, label: 'Medium', icon: 3 }, L: { k: 2, label: 'Thick', icon: 5.5 } };
const lwK = (mk) => (LINE_W[mk.lw] || LINE_W.M).k;

// ---------- measuring ----------
const pxLen = (plan, a, b) => Math.hypot((b[0] - a[0]) * plan.width, (b[1] - a[1]) * plan.height);

function pxArea(plan, pts) {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    s += x1 * plan.width * y2 * plan.height - x2 * plan.width * y1 * plan.height;
  }
  return Math.abs(s) / 2;
}

export function fmtLength(m) {
  if (!Number.isFinite(m)) return '';
  if (m < 1) return `${Math.round(m * 1000)} mm`;
  return `${m.toFixed(m < 10 ? 2 : 1)} m`;
}
const fmtArea = (m2) => `${m2 < 10 ? m2.toFixed(2) : m2.toFixed(1)} m²`;
// measure around walls (owner, 3 Dec 2026): a line through each corner tapped; each leg and the total are measured
const pxPath = (plan, pts) => pts.slice(1).reduce((t, p, i) => t + pxLen(plan, pts[i], p), 0);
const pxPerim = (plan, pts) => pxPath(plan, [...pts, pts[0]]);

export function measureText(plan, mk) {
  if (!plan.scale) return mk.type === 'measure' ? 'Set scale' : '';
  if (mk.type === 'measure') return fmtLength(pxLen(plan, mk.pts[0], mk.pts[1]) * plan.scale) + (mk.guide ? ' (guide)' : '');
  if (mk.type === 'walk') return 'Total ' + fmtLength(pxPath(plan, mk.pts) * plan.scale);
  if (mk.type === 'area' || mk.type === 'rect') {
    const pts = mk.type === 'rect' ? rectPts(mk) : mk.pts;
    // the area and the distance round its edge (owner, 3 Dec 2026: perimeter shown with the area)
    return mk.showArea === false ? '' : `${fmtArea(pxArea(plan, pts) * plan.scale * plan.scale)} · perimeter ${fmtLength(pxPerim(plan, pts) * plan.scale)}`;
  }
  return '';
}

export const lineLengthPx = pxLen;

// The drawing's areas and measurements as a list for the report (owner, 3 Dec 2026: "areas listed with their m² in the report")
const KIND = { area: 'Area', rect: 'Box', walk: 'Walls', measure: 'Measure line' };
export function measureRows(plan) {
  if (!plan.scale) return [];
  const sc = plan.scale;
  return (plan.markups || []).filter((x) => KIND[x.type] && !(x.type !== 'measure' && x.showArea === false)).map((x) => {
    const pts = x.type === 'rect' ? rectPts(x) : x.pts;
    const closed = x.type === 'area' || x.type === 'rect';
    return {
      name: x.name || '', kind: KIND[x.type] + (x.guide ? ' (scale guide)' : ''),
      area: closed ? fmtArea(pxArea(plan, pts) * sc * sc) : '',
      length: closed ? fmtLength(pxPerim(plan, pts) * sc) : fmtLength((x.type === 'walk' ? pxPath(plan, pts) : pxLen(plan, pts[0], pts[1])) * sc),
      m2: closed ? pxArea(plan, pts) * sc * sc : 0,
    };
  });
}
const named = (mk, txt) => (mk.name && txt ? `${mk.name}: ${txt}` : mk.name || txt);

function rectPts(mk) {
  const [[x1, y1], [x2, y2]] = mk.pts;
  return [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
}

function centroid(pts) {
  const x = pts.reduce((t, p) => t + p[0], 0) / pts.length;
  const y = pts.reduce((t, p) => t + p[1], 0) / pts.length;
  return [x, y];
}

// ---------- shared geometry (used by both the screen and the PDF) ----------
// k (screen only) = drawing pixels per screen pixel: measure lines then keep the same small size at every zoom, like
// Fieldwire's dimension lines, instead of growing with the drawing and covering what is being measured
function shapes(plan, mk, k = 0) {
  const W = plan.width;
  const H = plan.height;
  const P = (p) => [p[0] * W, p[1] * H];
  const big = Math.max(W, H);
  const out = { lines: [], polys: [], labels: [], arrows: [], paths: [], boxes: [], syms: [] };
  const label = (text, at, size = big * 0.016) => text && out.labels.push({ text, x: at[0], y: at[1], size });
  switch (mk.type) {
    case 'line':
    case 'arrow': {
      const [a, b] = mk.pts.map(P);
      out.lines.push([a, b]);
      if (mk.type === 'arrow') {
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const L = big * 0.014 * Math.max(0.8, Math.sqrt(lwK(mk)));
        out.arrows.push([b, [b[0] - L * Math.cos(ang - 0.45), b[1] - L * Math.sin(ang - 0.45)], [b[0] - L * Math.cos(ang + 0.45), b[1] - L * Math.sin(ang + 0.45)]]);
      }
      break;
    }
    case 'pen':
      out.paths.push(mk.pts.map(P));
      break;
    case 'rect':
    case 'area': {
      const pts = (mk.type === 'rect' ? rectPts(mk) : mk.pts).map(P);
      out.polys.push(pts);
      label(named(mk, measureText(plan, mk)), P(centroid(mk.type === 'rect' ? rectPts(mk) : mk.pts)));
      break;
    }
    case 'measure': {
      const [a, b] = mk.pts.map(P);
      out.lines.push([a, b]);
      // end ticks, square to the line
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
      const T = k ? 7 * k : big * 0.006;
      for (const e of [a, b]) out.lines.push([[e[0] - T * Math.cos(ang), e[1] - T * Math.sin(ang)], [e[0] + T * Math.cos(ang), e[1] + T * Math.sin(ang)]]);
      if (k) {
        // on screen: a small label beside the line (not on it), on the upper side
        let ox = Math.cos(ang) * 15 * k;
        let oy = Math.sin(ang) * 15 * k;
        if (oy > 0) { ox = -ox; oy = -oy; }
        label(named(mk, measureText(plan, mk)), [(a[0] + b[0]) / 2 + ox, (a[1] + b[1]) / 2 + oy], 12 * k);
      } else label(named(mk, measureText(plan, mk)), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      break;
    }
    case 'walk': {
      const pts = mk.pts.map(P);
      const T = k ? 6 * k : big * 0.005;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        out.lines.push([a, b]);
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
        let ox = Math.cos(ang) * 14 * (k || 0);
        let oy = Math.sin(ang) * 14 * (k || 0);
        if (oy > 0) { ox = -ox; oy = -oy; }
        if (plan.scale) label(fmtLength(pxLen(plan, mk.pts[i - 1], mk.pts[i]) * plan.scale), [(a[0] + b[0]) / 2 + ox, (a[1] + b[1]) / 2 + oy], k ? 11 * k : big * 0.013);
      }
      for (const e of pts) out.lines.push([[e[0] - T, e[1] - T], [e[0] + T, e[1] + T]], [[e[0] - T, e[1] + T], [e[0] + T, e[1] - T]]);
      if (pts.length > 1) { const e = pts[pts.length - 1]; label(named(mk, measureText(plan, mk)), [e[0], e[1] + (k ? 26 * k : big * 0.025)], k ? 12 * k : big * 0.016); }
      break;
    }
    case 'symbol': {
      const sy = symOf(mk.sym);
      const [x, y] = P(mk.pts[0]);
      out.syms.push({ ...sy, x, y, r: big * 0.0065 * (SYM_SIZES[mk.size] || 1) }); // half the first size (owner, 23 Dec 2026)
      break;
    }
    case 'text': {
      const size = big * (TEXT_SIZES[mk.size] || TEXT_SIZES.M);
      const lines = String(mk.text || '').split('\n');
      const at = P(mk.pts[mk.pts.length - 1]);
      const w = Math.max(...lines.map((l) => l.length)) * size * 0.56 + size;
      const h = lines.length * size * 1.25 + size * 0.5;
      if (mk.pts.length > 1) out.lines.push([P(mk.pts[0]), at]); // leader to the item
      out.boxes.push({ x: at[0] - w / 2, y: at[1] - h / 2, w, h, r: size * 0.35, lines, size });
      break;
    }
  }
  return out;
}

// ---------- screen (SVG) ----------
// opts.k = drawing pixels per screen pixel; opts.handles = [{ id, pts }]: end points that can be dragged (measuring)
export function renderSvg(svg, plan, markups, selectedId, draft, opts = {}) {
  const big = Math.max(plan.width, plan.height);
  const k = opts.k || 0;
  const parts = [];
  const all = draft ? [...markups, { ...draft, id: '__draft' }] : markups;
  for (const mk of all) {
    const sh = shapes(plan, mk, mk.type === 'measure' || mk.type === 'walk' ? k : 0);
    const c = mk.color || MK_COLORS[0];
    const sel = mk.id === selectedId;
    const t = lwK(mk);
    const g = [];
    for (const pts of sh.polys) {
      const d = pts.map((p) => p.join(',')).join(' ');
      g.push(`<polygon points="${d}" fill="${c}" fill-opacity="0.22" stroke="${c}" stroke-width="${2.5 * t}" vector-effect="non-scaling-stroke"/>`);
    }
    if (mk.id === '__draft' && (mk.type === 'area' || mk.type === 'walk') && mk.pts.length) {
      // the open shape while tapping corners, with a dot on the first corner
      const p0 = [mk.pts[0][0] * plan.width, mk.pts[0][1] * plan.height];
      g.push(`<circle cx="${p0[0]}" cy="${p0[1]}" r="${big * 0.006}" fill="${c}"/>`);
    }
    const sw = ((mk.type === 'measure' || mk.type === 'walk') && k ? 2 : 3) * t;
    for (const [a, b] of sh.lines) {
      g.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="transparent" stroke-width="22" vector-effect="non-scaling-stroke" class="mk-hit"/>`);
      g.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`);
    }
    for (const pts of sh.paths) {
      const d = 'M' + pts.map((p) => p.join(',')).join(' L');
      g.push(`<path d="${d}" fill="none" stroke="transparent" stroke-width="22" vector-effect="non-scaling-stroke" class="mk-hit"/>`);
      g.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${3 * t}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`);
    }
    for (const tri of sh.arrows) g.push(`<polygon points="${tri.map((p) => p.join(',')).join(' ')}" fill="${c}"/>`);
    for (const bx of sh.boxes) {
      g.push(`<rect x="${bx.x}" y="${bx.y}" width="${bx.w}" height="${bx.h}" rx="${bx.r}" fill="#fff" stroke="${c}" stroke-width="2.5" vector-effect="non-scaling-stroke"/>`);
      bx.lines.forEach((ln, i) => g.push(`<text x="${bx.x + bx.w / 2}" y="${bx.y + bx.size * 0.25 + (i + 1) * bx.size * 1.2}" font-size="${bx.size}" text-anchor="middle" fill="#15212c" font-family="Helvetica, Arial, sans-serif" font-weight="600">${esc(ln)}</text>`));
    }
    for (const sy of sh.syms) {
      const { x, y, r } = sy;
      g.push(`<circle cx="${x}" cy="${y}" r="${r * 1.6}" fill="transparent" class="mk-hit"/>`);
      if (sy.shape === 'circle') g.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${c}" stroke-width="${2.2 * t}" vector-effect="non-scaling-stroke"/>`);
      else if (sy.shape === 'square') g.push(`<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="#fff" stroke="${c}" stroke-width="${2.2 * t}" vector-effect="non-scaling-stroke"/>`);
      else g.push(`<rect x="${x - r * 1.6}" y="${y - r * 0.55}" width="${3.2 * r}" height="${1.1 * r}" fill="#fff" stroke="${c}" stroke-width="${2.2 * t}" vector-effect="non-scaling-stroke"/>`);
      if (sy.diag) g.push(`<line x1="${x - r}" y1="${y + r}" x2="${x + r}" y2="${y - r}" stroke="${c}" stroke-width="${1.5 * t}" vector-effect="non-scaling-stroke"/>`);
      if (sy.cross) { const q = r * 0.7; g.push(`<line x1="${x - q}" y1="${y - q}" x2="${x + q}" y2="${y + q}" stroke="${c}" stroke-width="${1.8 * t}" vector-effect="non-scaling-stroke"/><line x1="${x - q}" y1="${y + q}" x2="${x + q}" y2="${y - q}" stroke="${c}" stroke-width="${1.8 * t}" vector-effect="non-scaling-stroke"/>`); }
      if (sy.text) { const fs = r * (sy.text.length > 1 ? (sy.shape === 'bar' ? 0.85 : 0.9) : 1.2); g.push(`<text x="${x}" y="${y + fs * 0.36}" font-size="${fs}" text-anchor="middle" fill="${c}" font-family="Helvetica, Arial, sans-serif" font-weight="800">${esc(sy.text)}</text>`); }
    }
    for (const lb of sh.labels) {
      const w = lb.text.length * lb.size * 0.56 + lb.size * 0.6;
      g.push(`<rect x="${lb.x - w / 2}" y="${lb.y - lb.size * 0.75}" width="${w}" height="${lb.size * 1.4}" rx="${lb.size * 0.3}" fill="#fff" fill-opacity="0.92" stroke="${c}" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`);
      g.push(`<text x="${lb.x}" y="${lb.y + lb.size * 0.35}" font-size="${lb.size}" text-anchor="middle" fill="#15212c" font-family="Helvetica, Arial, sans-serif" font-weight="700">${esc(lb.text)}</text>`);
    }
    parts.push(`<g data-mk="${esc(mk.id)}" class="mk${sel ? ' is-sel' : ''}">${g.join('')}</g>`);
  }
  // draggable end points: a small ring with a cross hair, so the exact point stays visible
  if (k) {
    for (const hd of opts.handles || []) {
      hd.pts.forEach((p, i) => {
        const x = p[0] * plan.width;
        const y = p[1] * plan.height;
        const r = 9 * k;
        parts.push(`<g class="mk-end" data-end-id="${esc(hd.id)}" data-end="${i}">
          <circle cx="${x}" cy="${y}" r="${22 * k}" fill="transparent"/>
          <circle cx="${x}" cy="${y}" r="${r}" fill="rgba(255,255,255,0.35)" stroke="${hd.color || '#1565c0'}" stroke-width="2" vector-effect="non-scaling-stroke"/>
          <line x1="${x - r * 1.6}" y1="${y}" x2="${x + r * 1.6}" y2="${y}" stroke="${hd.color || '#1565c0'}" stroke-width="1" vector-effect="non-scaling-stroke"/>
          <line x1="${x}" y1="${y - r * 1.6}" x2="${x}" y2="${y + r * 1.6}" stroke="${hd.color || '#1565c0'}" stroke-width="1" vector-effect="non-scaling-stroke"/></g>`);
      });
    }
  }
  svg.innerHTML = parts.join('');
}

// ---------- PDF (canvas) ----------
export function drawOnCanvas(g, plan, markups, k) {
  // k = canvas pixels per drawing pixel
  const big = Math.max(plan.width, plan.height);
  const lw = Math.max(2, big * 0.0018 * k);
  for (const mk of markups || []) {
    const sh = shapes(plan, mk);
    const c = mk.color || MK_COLORS[0];
    const S = (p) => [p[0] * k, p[1] * k];
    const mlw = Math.max(1, lw * lwK(mk));
    g.lineWidth = mlw;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = c;
    for (const pts of sh.polys) {
      g.beginPath();
      pts.map(S).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.closePath();
      g.globalAlpha = 0.22;
      g.fillStyle = c;
      g.fill();
      g.globalAlpha = 1;
      g.stroke();
    }
    for (const [a, b] of sh.lines) {
      g.beginPath();
      g.moveTo(...S(a));
      g.lineTo(...S(b));
      g.stroke();
    }
    for (const pts of sh.paths) {
      g.beginPath();
      pts.map(S).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.stroke();
    }
    for (const tri of sh.arrows) {
      g.beginPath();
      tri.map(S).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.closePath();
      g.fillStyle = c;
      g.fill();
    }
    for (const bx of sh.boxes) {
      g.fillStyle = '#fff';
      g.beginPath();
      g.roundRect ? g.roundRect(bx.x * k, bx.y * k, bx.w * k, bx.h * k, bx.r * k) : g.rect(bx.x * k, bx.y * k, bx.w * k, bx.h * k);
      g.fill();
      g.stroke();
      g.fillStyle = '#15212c';
      g.font = `600 ${bx.size * k}px Helvetica, Arial, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      bx.lines.forEach((ln, i) => g.fillText(ln, (bx.x + bx.w / 2) * k, (bx.y + bx.size * 0.25 + (i + 1) * bx.size * 1.2) * k));
    }
    for (const sy of sh.syms) {
      const x = sy.x * k, y = sy.y * k, r = sy.r * k;
      g.fillStyle = '#fff';
      g.beginPath();
      if (sy.shape === 'circle') g.arc(x, y, r, 0, Math.PI * 2);
      else if (sy.shape === 'square') g.rect(x - r, y - r, 2 * r, 2 * r);
      else g.rect(x - r * 1.6, y - r * 0.55, 3.2 * r, 1.1 * r);
      g.fill();
      g.stroke();
      if (sy.diag) { g.beginPath(); g.moveTo(x - r, y + r); g.lineTo(x + r, y - r); g.stroke(); }
      if (sy.cross) { const q = r * 0.7; g.beginPath(); g.moveTo(x - q, y - q); g.lineTo(x + q, y + q); g.moveTo(x - q, y + q); g.lineTo(x + q, y - q); g.stroke(); }
      if (sy.text) {
        const fs = r * (sy.text.length > 1 ? (sy.shape === 'bar' ? 0.85 : 0.9) : 1.2);
        g.fillStyle = c;
        g.font = `800 ${fs}px Helvetica, Arial, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'alphabetic';
        g.fillText(sy.text, x, y + fs * 0.36);
      }
    }
    for (const lb of sh.labels) {
      const size = lb.size * k;
      g.font = `700 ${size}px Helvetica, Arial, sans-serif`;
      const w = g.measureText(lb.text).width + size * 0.6;
      g.fillStyle = 'rgba(255,255,255,0.92)';
      g.beginPath();
      g.rect(lb.x * k - w / 2, lb.y * k - size * 0.75, w, size * 1.4);
      g.fill();
      g.lineWidth = Math.max(1, lw / 2);
      g.stroke();
      g.lineWidth = mlw;
      g.fillStyle = '#15212c';
      g.textAlign = 'center';
      g.fillText(lb.text, lb.x * k, lb.y * k + size * 0.35);
    }
  }
}
