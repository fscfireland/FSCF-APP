// Sketch a plan (owner, 8 Dec 2026; mock-up approved: mockups/sketch-plan.html, artifact RWbB86uMBZXv789oFzh71Y).
// A drawing made on the phone: rough rooms drawn with a finger are tidied into straight walls and right angles,
// snap onto the rooms already there and are never allowed to overlap (cell carve). Tap a wall to type its real length
// (the first length on a blank sketch sets the scale). Doors: single LH / RH or double, placed by tapping a wall.
// LH / RH (owner, 8 Dec 2026): stand on the side the door opens AWAY from you; hinges on your left = LH, right = RH.
// The sketch is kept on the plan (plan.sketch = {rooms, doors, scale, frame}) and drawn into the plan's image, so pins,
// markups, measuring, services and reports work on it like any uploaded drawing. All on the phone: no Claude cost.
// World units are metres (rough until the scale is set). frame = {x0, y0, ppm}: world → image pixels of the last save.

import { SYMBOLS, symOf } from './markup.js';
const clone = (o) => JSON.parse(JSON.stringify(o));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const area = (p) => Math.abs(p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const r2 = (v) => Math.round(v * 100) / 100;
const uniq = (v) => v.sort((a, b) => a - b).filter((x, i, a) => !i || x - a[i - 1] > 1e-6);

export const newSketch = () => ({ rooms: [], doors: [], syms: [], stairs: [], scale: false });
// ---- symbols and stairs on a sketch (owner, 22 Dec 2026: "icons can be done"): the drawing's symbol set (markup.js SYMBOLS:
// detectors I.S. 3218, emergency lights I.S. 3217, the rest FSCF practice) placed in the sketch, and stairs as a box of treads
// with an UP arrow. Stored in the sketch: syms [{x, y, sym}], stairs [{x0, y0, x1, y1, dir}] (dir = the way UP: 'x+', 'x-', 'y+', 'y-').
export const SYM_R = 0.11; // symbol radius on the plan (m); half the first size (owner, 23 Dec 2026)
export const STAIR_TREAD = 0.25; // tread spacing drawn (m): drawing only, not a measured going (FSCF practice)
// one symbol as SVG (screen) at x, y with radius r px
function symSvg(sy, x, y, r) {
  const t = sy.text ? `<text x="${x}" y="${y + r * 0.36}" text-anchor="middle" font-size="${r * (sy.text.length > 2 ? 0.75 : 1)}" font-weight="700" fill="var(--sk-ink)">${sy.text}</text>` : '';
  if (sy.shape === 'square') return `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="#fff" stroke="#c0392b" stroke-width="2"/>${sy.diag ? `<line x1="${x - r}" y1="${y + r}" x2="${x + r}" y2="${y - r}" stroke="#c0392b" stroke-width="1.5"/>` : ''}${t}`;
  if (sy.shape === 'bar') return `<rect x="${x - r * 1.5}" y="${y - r * 0.6}" width="${3 * r}" height="${1.2 * r}" fill="#fff" stroke="#27ae60" stroke-width="2"/>${sy.text ? `<text x="${x}" y="${y + r * 0.3}" text-anchor="middle" font-size="${r * 0.8}" font-weight="700" fill="var(--sk-ink)">${sy.text}</text>` : ''}`;
  const col = /^fr/.test(sy.id) ? '#c2672c' : /^el/.test(sy.id) ? '#27ae60' : '#c0392b';
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${col}" stroke-width="2"/>${sy.cross ? `<path d="M${x - r * 0.7} ${y - r * 0.7}L${x + r * 0.7} ${y + r * 0.7}M${x + r * 0.7} ${y - r * 0.7}L${x - r * 0.7} ${y + r * 0.7}" stroke="${col}" stroke-width="1.5"/>` : ''}${t}`;
}
function symCanvas(g, sy, x, y, r) {
  const col = sy.shape === 'square' ? '#c0392b' : /^fr/.test(sy.id) ? '#c2672c' : /^el/.test(sy.id) ? '#27ae60' : '#c0392b';
  g.save(); g.lineWidth = Math.max(1.5, r * 0.12); g.strokeStyle = col; g.fillStyle = '#ffffff'; g.setLineDash([]);
  g.beginPath();
  if (sy.shape === 'square') g.rect(x - r, y - r, 2 * r, 2 * r);
  else if (sy.shape === 'bar') g.rect(x - r * 1.5, y - r * 0.6, 3 * r, 1.2 * r);
  else g.arc(x, y, r, 0, Math.PI * 2);
  g.fill(); g.stroke();
  if (sy.diag) { g.beginPath(); g.moveTo(x - r, y + r); g.lineTo(x + r, y - r); g.stroke(); }
  if (sy.cross) { const c = r * 0.7; g.beginPath(); g.moveTo(x - c, y - c); g.lineTo(x + c, y + c); g.moveTo(x + c, y - c); g.lineTo(x - c, y + c); g.stroke(); }
  if (sy.text) { g.fillStyle = '#23282d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${r * (sy.shape === 'bar' ? 0.8 : sy.text.length > 2 ? 0.75 : 1)}px system-ui, sans-serif`; g.fillText(sy.text, x, y + r * 0.04); }
  g.restore();
}
// stairs: treads across the run, arrow along it pointing UP
function stairLines(st) {
  const x0 = Math.min(st.x0, st.x1), x1 = Math.max(st.x0, st.x1), y0 = Math.min(st.y0, st.y1), y1 = Math.max(st.y0, st.y1);
  const alongX = st.dir[0] === 'x', run = alongX ? x1 - x0 : y1 - y0, n = Math.max(2, Math.round(run / STAIR_TREAD));
  const treads = [];
  for (let i = 1; i < n; i++) { const t = (alongX ? x0 : y0) + (run * i) / n; treads.push(alongX ? [[t, y0], [t, y1]] : [[x0, t], [x1, t]]); }
  const mid = alongX ? (y0 + y1) / 2 : (x0 + x1) / 2, pad = run * 0.12;
  const a = alongX ? [st.dir[1] === '+' ? x0 + pad : x1 - pad, mid] : [mid, st.dir[1] === '+' ? y0 + pad : y1 - pad];
  const b = alongX ? [st.dir[1] === '+' ? x1 - pad : x0 + pad, mid] : [mid, st.dir[1] === '+' ? y1 - pad : y0 + pad];
  return { box: [x0, y0, x1, y1], treads, a, b };
}
export const sketchArea = area;

function inPoly(p, x, y) { let c = false; for (let a = 0, b = p.length - 1; a < p.length; b = a++) { if ((p[a][1] > y) !== (p[b][1] > y) && x < (p[b][0] - p[a][0]) * (y - p[a][1]) / (p[b][1] - p[a][1]) + p[a][0]) c = !c; } return c; }
function bb(p) { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }
function overlaps(a, b) {
  const A = bb(a), B = bb(b);
  if (A[2] <= B[0] + 1e-6 || B[2] <= A[0] + 1e-6 || A[3] <= B[1] + 1e-6 || B[3] <= A[1] + 1e-6) return false;
  const X = uniq([...a, ...b].map((q) => q[0])), Y = uniq([...a, ...b].map((q) => q[1]));
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) { const cx = (X[i] + X[i + 1]) / 2, cy = (Y[j] + Y[j + 1]) / 2; if (inPoly(a, cx, cy) && inPoly(b, cx, cy)) return true; }
  return false;
}
const anyOverlap = (S) => { for (let i = 0; i < S.rooms.length; i++) for (let j = i + 1; j < S.rooms.length; j++) if (overlaps(S.rooms[i].pts, S.rooms[j].pts)) return true; return false; };
function clean(p) {
  let q = p.filter((a, i) => len(a, p[(i + 1) % p.length]) > 0.05);
  q = q.filter((a, i) => { const pr = q[(i - 1 + q.length) % q.length], nx = q[(i + 1) % q.length]; return !((Math.abs(pr[0] - a[0]) < 1e-6 && Math.abs(nx[0] - a[0]) < 1e-6) || (Math.abs(pr[1] - a[1]) < 1e-6 && Math.abs(nx[1] - a[1]) < 1e-6)); });
  return q;
}
// a new room is cut back to the free space (largest free piece), so rooms never overlap (owner, 8 Dec 2026)
function carve(S, poly) {
  const others = S.rooms.map((r) => r.pts).filter((o) => overlaps(o, poly)); if (!others.length) return poly;
  const B = bb(poly);
  const X = uniq([...poly, ...others.flat()].map((q) => q[0]).filter((x) => x >= B[0] - 1e-6 && x <= B[2] + 1e-6));
  const Y = uniq([...poly, ...others.flat()].map((q) => q[1]).filter((y) => y >= B[1] - 1e-6 && y <= B[3] + 1e-6));
  const nx = X.length - 1, ny = Y.length - 1, inc = [];
  for (let i = 0; i < nx; i++) { inc[i] = []; for (let j = 0; j < ny; j++) { const cx = (X[i] + X[i + 1]) / 2, cy = (Y[j] + Y[j + 1]) / 2; inc[i][j] = inPoly(poly, cx, cy) && !others.some((o) => inPoly(o, cx, cy)); } }
  const seen = {}; let best = null, bestA = 0;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    if (!inc[i][j] || seen[i + ',' + j]) continue;
    const c = [], q = [[i, j]]; seen[i + ',' + j] = 1; let A = 0;
    while (q.length) {
      const [a, b] = q.pop(); c.push([a, b]); A += (X[a + 1] - X[a]) * (Y[b + 1] - Y[b]);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([da, db]) => { const u = a + da, v = b + db; if (u >= 0 && v >= 0 && u < nx && v < ny && inc[u][v] && !seen[u + ',' + v]) { seen[u + ',' + v] = 1; q.push([u, v]); } });
    }
    if (A > bestA) { bestA = A; best = c; }
  }
  if (!best || bestA < 0.5) return null;
  const set = new Set(best.map((c) => c.join(','))), has = (a, b) => set.has(a + ',' + b), E = new Map();
  const add = (a, b) => { const k = a.join(','); if (!E.has(k)) E.set(k, []); E.get(k).push(b); };
  best.forEach(([a, b]) => {
    const x0 = X[a], x1 = X[a + 1], y0 = Y[b], y1 = Y[b + 1];
    if (!has(a, b - 1)) add([x0, y0], [x1, y0]); if (!has(a + 1, b)) add([x1, y0], [x1, y1]);
    if (!has(a, b + 1)) add([x1, y1], [x0, y1]); if (!has(a - 1, b)) add([x0, y1], [x0, y0]);
  });
  let loopBest = null, lbA = 0;
  while (E.size) {
    const k0 = E.keys().next().value; let cur = k0.split(',').map(Number); const loop = [];
    for (let n = 0; n < 5000; n++) { const k = cur.join(','), l = E.get(k); if (!l) break; const nxt = l.pop(); if (!l.length) E.delete(k); loop.push(cur); cur = nxt; if (cur.join(',') === k0) break; }
    const A = area(loop); if (A > lbA) { lbA = A; loopBest = loop; }
  }
  return loopBest ? clean(loopBest) : null;
}
function rdp(p, eps) {
  if (p.length < 3) return p;
  const a = p[0], b = p[p.length - 1]; let dm = 0, ix = 0;
  for (let i = 1; i < p.length - 1; i++) { const d = Math.abs((b[1] - a[1]) * p[i][0] - (b[0] - a[0]) * p[i][1] + b[0] * a[1] - b[1] * a[0]) / (len(a, b) || 1); if (d > dm) { dm = d; ix = i; } }
  if (dm > eps) return rdp(p.slice(0, ix + 1), eps).slice(0, -1).concat(rdp(p.slice(ix), eps));
  return [a, b];
}
function bboxRect(p) {
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = x1 - x0, h = y1 - y0;
  if (Math.abs(w - h) / Math.max(w, h) < 0.15) { const s = (w + h) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; x0 = cx - s / 2; x1 = cx + s / 2; y0 = cy - s / 2; y1 = cy + s / 2; }
  return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
}
// a wobbly stroke → straight walls with right angles; a near-square box → an exact square; L-shapes kept
export function tidy(p) {
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), diag = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  let s = rdp(p, diag * 0.07); if (len(s[0], s[s.length - 1]) < diag * 0.25) s = s.slice(0, -1);
  if (s.length < 3) return bboxRect(p);
  const merge = (segs, i, j) => { const L = segs[i].l + segs[j].l; segs[i] = { hz: segs[i].hz, v: (segs[i].v * segs[i].l + segs[j].v * segs[j].l) / L, l: L }; segs.splice(j, 1); };
  const segs = s.map((a, i) => { const b = s[(i + 1) % s.length], hz = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]); return { hz, v: hz ? (a[1] + b[1]) / 2 : (a[0] + b[0]) / 2, l: len(a, b) }; });
  for (let changed = true; changed && segs.length > 1;) { changed = false; for (let i = 0; i < segs.length; i++) { const j = (i + 1) % segs.length; if (segs[i].hz === segs[j].hz) { merge(segs, i, j); changed = true; break; } } }
  while (segs.length > 4 && segs.length % 2) {
    let m = 0; segs.forEach((g, i) => { if (g.l < segs[m].l) m = i; }); segs.splice(m, 1);
    for (let i = 0; i < segs.length; i++) { const j = (i + 1) % segs.length; if (segs.length > 1 && segs[i].hz === segs[j].hz) { merge(segs, i, j); i--; } }
  }
  if (segs.length <= 4) return bboxRect(p);
  return segs.map((g, i) => { const n = segs[(i + 1) % segs.length]; return g.hz ? [n.v, g.v] : [g.v, n.v]; });
}
function snapVal(v, list, tol) { let best = null, bd = tol; list.forEach((x) => { const d = Math.abs(x - v); if (d < bd) { bd = d; best = x; } }); return best !== null ? best : Math.round(v * 20) / 20; }
function snapPoly(S, p, k) {
  const X = [], Y = []; S.rooms.forEach((r) => r.pts.forEach((q) => { X.push(q[0]); Y.push(q[1]); }));
  const tol = Math.max(0.45, 22 / k), mx = new Map(), my = new Map();
  p.forEach((q) => { if (!mx.has(q[0])) mx.set(q[0], snapVal(q[0], X, tol)); if (!my.has(q[1])) my.set(q[1], snapVal(q[1], Y, tol)); });
  return clean(p.map((q) => [mx.get(q[0]), my.get(q[1])]));
}
const edges = (S) => { const out = []; S.rooms.forEach((r, ri) => r.pts.forEach((a, i) => out.push({ ri, i, a, b: r.pts[(i + 1) % r.pts.length] }))); return out; };
function doorGeom(d) {
  const u = d.hz ? [1, 0] : [0, 1], n = d.hz ? [0, d.side] : [d.side, 0], left = [-n[1], n[0]], c = [d.x, d.y], w = d.w;
  const P = (p, v, t) => [p[0] + v[0] * t, p[1] + v[1] * t];
  return { u, n, left, c, a: P(c, u, -w / 2), b: P(c, u, w / 2), P };
}
// leaves of a door as [hinge, closed tip, open tip, length] in world units
function doorLeaves(d) {
  const g = doorGeom(d), w = d.w;
  if (d.type === 'double') {
    const H1 = g.P(g.c, g.left, w / 2), H2 = g.P(g.c, g.left, -w / 2);
    return { g, leaves: [[H1, g.c, g.P(H1, g.n, w / 2), w / 2], [H2, g.c, g.P(H2, g.n, w / 2), w / 2]] };
  }
  const H = g.P(g.c, g.left, -d.hand * w / 2), F = g.P(g.c, g.left, d.hand * w / 2);
  return { g, leaves: [[H, F, g.P(H, g.n, w), w]] };
}
// Rooms read from a photo of a plan (drawingai.js readPlanPhoto: corners 0–1000 of the image) → a sketch. Each outline is
// tidied (straight walls, right angles), snapped to the walls already placed and cut back where it would overlap, biggest
// rooms first. widthM = rough width of the image in metres (the owner sets the real scale in the editor: scale stays false).
export function roomsFromReader(read, widthM = 40) {
  const S = newSketch();
  const k = widthM / 1000, ky = k * (read.aspect || 0.75);
  const list = (read.rooms || []).map((r) => ({ r, pts: (r.corners || []).map((c) => [Number(c.x) * k, Number(c.y) * ky]).filter((q) => q.every(Number.isFinite)) }))
    .filter((x) => x.pts.length >= 3 && area(x.pts) > 0.2)
    .sort((a, b) => area(b.pts) - area(a.pts));
  for (const { r, pts } of list) {
    let p = tidy(pts);
    p = snapPoly(S, p, 60);
    if (p.length < 4) continue;
    p = carve(S, p);
    if (!p || p.length < 4 || area(p) < 0.2) continue;
    const z = String(r.zone || '').trim();
    const name = [r.ref, r.name, z ? `(Z${z.replace(/^z(one)?\s*/i, '')})` : ''].map((v) => String(v || '').trim()).filter(Boolean).join(' ').toUpperCase();
    S.rooms.push({ pts: p.map((q) => [r2(q[0]), r2(q[1])]), name: name || 'ROOM', ...(r.zone ? { zone: String(r.zone).trim() } : {}) });
  }
  return S;
}
export const doorLabel = (d) => (d.type === 'double' ? 'DOUBLE DOOR' : 'SINGLE DOOR ' + (d.hand > 0 ? 'LH' : 'RH'));

// ---------- the drawing's image (what pins, markups and reports sit on) ----------
export function sketchBounds(S) {
  const xs = [], ys = [];
  S.rooms.forEach((r) => r.pts.forEach((p) => { xs.push(p[0]); ys.push(p[1]); }));
  (S.doors || []).forEach((d) => { xs.push(d.x - d.w, d.x + d.w); ys.push(d.y - d.w, d.y + d.w); });
  (S.marks || []).forEach((m) => { xs.push(m.x); ys.push(m.y); });
  (S.syms || []).forEach((m) => { xs.push(m.x - SYM_R * 1.5, m.x + SYM_R * 1.5); ys.push(m.y - SYM_R, m.y + SYM_R); });
  (S.stairs || []).forEach((m) => { xs.push(m.x0, m.x1); ys.push(m.y0, m.y1); });
  if (!xs.length) return [0, 0, 10, 7];
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
export function renderSketch(S, opts = {}) {
  const [bx0, by0, bx1, by1] = sketchBounds(S);
  const m = 1.2; // margin round the plan (m)
  const x0 = bx0 - m, y0 = by0 - m, wm = Math.max(4, bx1 - bx0 + 2 * m), hm = Math.max(3, by1 - by0 + 2 * m);
  const ppm = Math.max(30, Math.min(160, (opts.maxSide || 2400) / Math.max(wm, hm)));
  const W = Math.round(wm * ppm), H = Math.round(hm * ppm);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const X = (p) => [(p[0] - x0) * ppm, (p[1] - y0) * ppm];
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
  const wallW = Math.max(3, Math.min(14, ppm * 0.1));
  const path = (pts) => { g.beginPath(); pts.forEach((p, i) => { const [x, y] = X(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); };
  S.rooms.forEach((r) => { path(r.pts); g.fillStyle = '#f3ece5'; g.fill(); });
  g.strokeStyle = '#23282d'; g.lineWidth = wallW; g.lineJoin = 'miter';
  S.rooms.forEach((r) => { path(r.pts); g.stroke(); });
  (S.stairs || []).forEach((st) => {
    const L = stairLines(st), [ax, ay] = X([L.box[0], L.box[1]]), [bx, by] = X([L.box[2], L.box[3]]);
    g.save(); g.setLineDash([]); g.fillStyle = '#ffffff'; g.fillRect(ax, ay, bx - ax, by - ay);
    g.strokeStyle = '#23282d'; g.lineWidth = Math.max(1.5, wallW * 0.35); g.strokeRect(ax, ay, bx - ax, by - ay);
    g.lineWidth = Math.max(1, wallW * 0.2); L.treads.forEach(([p, q]) => { const [x1, y1] = X(p), [x2, y2] = X(q); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); });
    const [p1x, p1y] = X(L.a), [p2x, p2y] = X(L.b), ang = Math.atan2(p2y - p1y, p2x - p1x), hl = Math.max(8, ppm * 0.18);
    g.strokeStyle = '#c2672c'; g.fillStyle = '#c2672c'; g.lineWidth = Math.max(2, wallW * 0.3);
    g.beginPath(); g.moveTo(p1x, p1y); g.lineTo(p2x, p2y); g.stroke();
    g.beginPath(); g.moveTo(p2x, p2y); g.lineTo(p2x - hl * Math.cos(ang - 0.45), p2y - hl * Math.sin(ang - 0.45)); g.lineTo(p2x - hl * Math.cos(ang + 0.45), p2y - hl * Math.sin(ang + 0.45)); g.closePath(); g.fill();
    g.font = `700 ${Math.max(10, ppm * 0.2)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = '#ffffff';
    g.strokeText('UP', p1x, p1y); g.fillText('UP', p1x, p1y);
    g.restore();
  });
  (S.doors || []).forEach((d) => {
    const { g: dg, leaves } = doorLeaves(d);
    const [ax, ay] = X(dg.a), [bx, by] = X(dg.b);
    g.strokeStyle = '#ffffff'; g.lineWidth = wallW + 2; g.lineCap = 'butt';
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    leaves.forEach(([Hh, F, O, L]) => {
      const [hx, hy] = X(Hh), [fx, fy] = X(F), [ox, oy] = X(O);
      g.strokeStyle = '#23282d'; g.lineWidth = Math.max(2, wallW * 0.45); g.setLineDash([]);
      g.beginPath(); g.moveTo(hx, hy); g.lineTo(ox, oy); g.stroke();
      const a1 = Math.atan2(fy - hy, fx - hx), a2 = Math.atan2(oy - hy, ox - hx), cr = (fx - hx) * (oy - hy) - (fy - hy) * (ox - hx);
      g.strokeStyle = '#c2672c'; g.lineWidth = Math.max(1.5, wallW * 0.3); g.setLineDash([wallW * 0.8, wallW * 0.6]);
      g.beginPath(); g.arc(hx, hy, L * ppm, a1, a2, cr < 0); g.stroke(); g.setLineDash([]);
    });
    g.strokeStyle = '#23282d'; g.lineWidth = wallW * 0.6;
    [dg.a, dg.b].forEach((p) => { const [x1, y1] = X(dg.P(p, dg.n, 0.08)), [x2, y2] = X(dg.P(p, dg.n, -0.08)); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); });
  });
  // labels: room name + floor area, wall lengths (≈ until the scale is set)
  const pre = S.scale ? '' : '≈ ';
  const fs = Math.max(12, Math.min(40, ppm * 0.28));
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const text = (t, x, y, size, color, bold, rot) => {
    g.save(); g.translate(x, y); if (rot) g.rotate(rot);
    g.font = `${bold ? 700 : 500} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    g.lineWidth = size * 0.28; g.strokeStyle = '#ffffff'; g.strokeText(t, 0, 0); g.fillStyle = color; g.fillText(t, 0, 0); g.restore();
  };
  const seen = new Set();
  S.rooms.forEach((r) => {
    const cx = r.pts.reduce((a, p) => a + p[0], 0) / r.pts.length, cy = r.pts.reduce((a, p) => a + p[1], 0) / r.pts.length;
    const [rx0, ry0, rx1, ry1] = bb(r.pts), mine = new Set();
    r.pts.forEach((a, i) => {
      const b = r.pts[(i + 1) % r.pts.length], L = len(a, b); if (L * ppm < fs * 4) return;
      const key = [a, b].map((p) => p.map(r2).join(',')).sort().join('|'); if (seen.has(key)) return; seen.add(key);
      const hz = Math.abs(a[1] - b[1]) < 1e-6;
      if (r.pts.length === 4) { const mk = (hz ? 'h' : 'v') + L.toFixed(2); if (mine.has(mk)) return; mine.add(mk); }
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, off = (fs * 0.9 + wallW) / ppm;
      const [sx, sy] = X([mx + (hz ? 0 : cx > mx ? off : -off), my + (hz ? (cy > my ? off : -off) : 0)]);
      text(`${pre}${L.toFixed(2)} m`, sx, sy, fs * 0.8, '#c2672c', true, hz ? 0 : -Math.PI / 2);
    });
    const [sx, sy] = X([(rx0 + rx1) / 2, (ry0 + ry1) / 2]);
    if ((rx1 - rx0) * ppm < fs * 3 || (ry1 - ry0) * ppm < fs * 2) return;
    let size = fs; g.font = `700 ${size}px system-ui, sans-serif`;
    const name = (r.name || 'ROOM').toUpperCase();
    while (size > 10 && g.measureText(name).width > (rx1 - rx0) * ppm * 0.86) { size -= 1; g.font = `700 ${size}px system-ui, sans-serif`; }
    text(name, sx, sy - size * 0.6, size, '#23282d', true);
    text(`${pre}${area(r.pts).toFixed(1)} m²`, sx, sy + size * 0.65, size * 0.85, '#5b636b', false);
  });
  (S.syms || []).forEach((m) => { const [x, y] = X([m.x, m.y]); symCanvas(g, symOf(m.sym), x, y, Math.max(5, SYM_R * ppm)); });
  return { canvas: c, frame: { x0, y0, ppm }, width: W, height: H };
}

// ---------- the editor (full screen over the app) ----------
// sketch = {rooms, doors, scale}; marks = [{id, x, y, label}] in world units (pins on the drawing, moved with the walls
// when a wall length is typed; shown as small dots). Resolves {sketch, marks} on Save, or null on Back.
export function openSketchEditor({ title = 'SKETCH', sub = '', sketch, marks = [], confirm }) {
  return new Promise((resolve) => {
    let S = clone({ rooms: [], doors: [], syms: [], stairs: [], scale: false, ...sketch }); S.marks = clone(marks); S.syms ||= []; S.stairs ||= [];
    let symId = 'smoke';
    const startJSON = JSON.stringify(S);
    const hist = [];
    let mode = 'draw', doorType = 'lh', userView = false, pinch = null, ignore = false, dlgOpen = false;
    const ptrs = new Map();
    let view = { k: 28, ox: 20, oy: 20 }, W = 400, H = 600, stroke = null, drag = null, tap = null, stairDrag = null, symDrag = null;
    const el = document.createElement('div');
    el.className = 'sk-wrap'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Sketch a plan');
    el.innerHTML = `
      <div class="sk-bar"><button type="button" class="sk-back" id="sk-back" aria-label="Back without saving">‹</button>
        <div class="sk-ttl"><b>${esc(title)}</b><small>${esc(sub)}</small></div>
        <span class="sk-chip" id="sk-scale"></span><button type="button" class="sk-save" id="sk-save">SAVE</button></div>
      <div class="sk-tools">
        <button type="button" id="sk-draw" class="act">DRAW ROOM</button><button type="button" id="sk-edit">MOVE CORNER</button><button type="button" id="sk-door">DOOR</button><button type="button" id="sk-sym">SYMBOL</button><button type="button" id="sk-stair">STAIRS</button>
        <button type="button" id="sk-undo">UNDO</button><button type="button" id="sk-fit">FIT TO SCREEN</button><button type="button" id="sk-help">HOW TO</button></div>
      <div class="sk-doorbar" id="sk-doorbar" hidden>
        <button type="button" data-dt="lh" class="act"><svg viewBox="0 0 26 22" aria-hidden="true"><path d="M2 20H24" stroke="currentColor" stroke-width="3"/><path d="M4 20V4" stroke="currentColor" stroke-width="2"/><path d="M4 4A16 16 0 0 1 20 20" fill="none" stroke="currentColor" stroke-dasharray="2 2"/></svg>SINGLE LH</button>
        <button type="button" data-dt="rh"><svg viewBox="0 0 26 22" aria-hidden="true"><path d="M2 20H24" stroke="currentColor" stroke-width="3"/><path d="M22 20V4" stroke="currentColor" stroke-width="2"/><path d="M22 4A16 16 0 0 0 6 20" fill="none" stroke="currentColor" stroke-dasharray="2 2"/></svg>SINGLE RH</button>
        <button type="button" data-dt="dbl"><svg viewBox="0 0 26 22" aria-hidden="true"><path d="M1 20H25" stroke="currentColor" stroke-width="3"/><path d="M3 20V9M23 20V9" stroke="currentColor" stroke-width="2"/><path d="M3 9A11 11 0 0 1 13 20M23 9A11 11 0 0 0 13 20" fill="none" stroke="currentColor" stroke-dasharray="2 2"/></svg>DOUBLE</button></div>
      <div class="sk-doorbar sk-symbar" id="sk-symbar" hidden>${SYMBOLS.map((x) => `<button type="button" data-sym="${x.id}" class="${x.id === 'smoke' ? 'act' : ''}" title="${esc(x.label)}"><svg viewBox="0 0 30 22" aria-hidden="true">${symSvg(x, 15, 11, 8)}</svg>${esc(x.short)}</button>`).join('')}</div>
      <div class="sk-board" id="sk-board"><svg id="sk-svg"></svg><div class="sk-toast" id="sk-toast"></div></div>
      <div class="sk-hint" id="sk-hint"></div>`;
    document.body.appendChild(el);
    document.body.classList.add('sk-open');
    const $ = (s) => el.querySelector(s);
    const svg = $('#sk-svg'), board = $('#sk-board'), hintEl = $('#sk-hint'), toastEl = $('#sk-toast'), chip = $('#sk-scale');
    const toW = (px, py) => [(px - view.ox) / view.k, (py - view.oy) / view.k];
    const toS = (x, y) => [view.ox + x * view.k, view.oy + y * view.k];
    const push = () => { hist.push(JSON.stringify(S)); if (hist.length > 60) hist.shift(); };
    const toast = (t) => { toastEl.textContent = t; toastEl.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove('show'), 2200); };
    const fitView = () => {
      const [a, b, c, d] = S.rooms.length || S.marks.length ? sketchBounds(S) : [0, 0, 9, 5];
      const x0 = a - 0.6, x1 = c + 0.6, y0 = b - 0.6, y1 = d + 1.4;
      const k = Math.min((W - 36) / Math.max(1, x1 - x0), (H - 36) / Math.max(1, y1 - y0));
      view = { k, ox: 18 - x0 * k + Math.max(0, (W - 36 - (x1 - x0) * k) / 2), oy: 18 - y0 * k };
    };
    const shiftAll = (fx, fy) => { // apply a point move to doors and pin marks
      S.doors.forEach((q) => { [q.x, q.y] = fx([q.x, q.y]); });
      S.syms.forEach((q) => { [q.x, q.y] = fx([q.x, q.y]); });
      S.stairs.forEach((q) => { [q.x0, q.y0] = fx([q.x0, q.y0]); [q.x1, q.y1] = fx([q.x1, q.y1]); });
      S.marks.forEach((q) => { [q.x, q.y] = fx([q.x, q.y]); });
    };
    function doorSvg(d) {
      const { g, leaves } = doorLeaves(d), S2 = (p) => toS(...p);
      const [ax, ay] = S2(g.a), [bx, by] = S2(g.b);
      let h = `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="var(--sk-paper)" stroke-width="7"/>`;
      leaves.forEach(([Hh, F, O, L]) => {
        const [hx, hy] = S2(Hh), [ox, oy] = S2(O), [fx, fy] = S2(F), r = L * view.k, cr = (fx - hx) * (oy - hy) - (fy - hy) * (ox - hx);
        h += `<line x1="${hx}" y1="${hy}" x2="${ox}" y2="${oy}" stroke="var(--sk-wall)" stroke-width="2.5"/><path d="M${fx} ${fy}A${r} ${r} 0 0 ${cr > 0 ? 1 : 0} ${ox} ${oy}" fill="none" stroke="var(--sk-cu)" stroke-width="1.5" stroke-dasharray="4 3"/>`;
      });
      [g.a, g.b].forEach((p) => { const [x1, y1] = S2(g.P(p, g.n, 0.08)), [x2, y2] = S2(g.P(p, g.n, -0.08)); h += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--sk-wall)" stroke-width="3"/>`; });
      return h;
    }
    function draw() {
      let h = '';
      const pathD = (r) => r.pts.map((p, i) => (i ? 'L' : 'M') + toS(...p).join(' ')).join('') + 'Z';
      S.rooms.forEach((r) => { h += `<path d="${pathD(r)}" fill="var(--sk-room)" stroke="none"/>`; });
      S.rooms.forEach((r) => { h += `<path d="${pathD(r)}" fill="none" stroke="var(--sk-wall)" stroke-width="5" stroke-linejoin="miter"/>`; });
      S.stairs.forEach((st) => {
        const L = stairLines(st), [ax, ay] = toS(L.box[0], L.box[1]), [bx, by] = toS(L.box[2], L.box[3]), [p1x, p1y] = toS(...L.a), [p2x, p2y] = toS(...L.b);
        const ang = Math.atan2(p2y - p1y, p2x - p1x), hl = 9;
        h += `<g class="sk-stair"><rect x="${ax}" y="${ay}" width="${bx - ax}" height="${by - ay}" fill="#fff" stroke="var(--sk-wall)" stroke-width="2"/>${L.treads.map(([p, q]) => { const [x1, y1] = toS(...p), [x2, y2] = toS(...q); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--sk-wall)" stroke-width="1"/>`; }).join('')}<line x1="${p1x}" y1="${p1y}" x2="${p2x}" y2="${p2y}" stroke="var(--sk-cu)" stroke-width="2"/><path d="M${p2x} ${p2y}L${p2x - hl * Math.cos(ang - 0.45)} ${p2y - hl * Math.sin(ang - 0.45)}L${p2x - hl * Math.cos(ang + 0.45)} ${p2y - hl * Math.sin(ang + 0.45)}Z" fill="var(--sk-cu)"/><text x="${p1x}" y="${p1y + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--sk-cu)" stroke="#fff" stroke-width="3" paint-order="stroke">UP</text></g>`;
      });
      S.doors.forEach((d) => { h += doorSvg(d); });
      const seen = new Set(), pre = S.scale ? '' : '≈ ';
      S.rooms.forEach((r) => {
        const cx = r.pts.reduce((a, p) => a + p[0], 0) / r.pts.length, cy = r.pts.reduce((a, p) => a + p[1], 0) / r.pts.length;
        const [rx0, ry0, rx1, ry1] = bb(r.pts), rwp = (rx1 - rx0) * view.k, rhp = (ry1 - ry0) * view.k, mine = new Set();
        if (rhp < 56 || rwp < 56) return;
        r.pts.forEach((a, i) => {
          const b = r.pts[(i + 1) % r.pts.length], L = len(a, b); if (L * view.k < 44) return;
          const key = [a, b].map((p) => p.map(r2).join(',')).sort().join('|'); if (seen.has(key)) return; seen.add(key);
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, hz = Math.abs(a[1] - b[1]) < 1e-6;
          if (r.pts.length === 4) { const mk = (hz ? 'h' : 'v') + L.toFixed(2); if (mine.has(mk)) return; mine.add(mk); }
          if (!hz && rwp < 100) return;
          const off = 14 / view.k, [sx, sy] = toS(mx + (hz ? 0 : cx > mx ? off : -off), my + (hz ? (cy > my ? off : -off) : 0));
          h += `<text x="${sx}" y="${sy + 4}" text-anchor="middle" font-size="10" fill="var(--sk-cu)" font-weight="600"${hz ? '' : ` transform="rotate(-90 ${sx} ${sy})"`}>${pre}${L.toFixed(2)} m</text>`;
        });
      });
      S.rooms.forEach((r) => {
        const [rx0, ry0, rx1, ry1] = bb(r.pts), [sx, sy] = toS((rx0 + rx1) / 2, (ry0 + ry1) / 2);
        const rw = (rx1 - rx0) * view.k, rh = (ry1 - ry0) * view.k; if (rw < 48 || rh < 20) return;
        const two = rh >= 56, fs = rw < 80 ? 9 : 11, dims = two ? '' : ` · ${pre}${(rx1 - rx0).toFixed(2)} × ${(ry1 - ry0).toFixed(2)} m`;
        h += `<text x="${sx}" y="${two ? sy - 2 : sy + 4}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="var(--sk-ink)">${esc(r.name || 'ROOM')}<tspan font-weight="400" fill="var(--sk-cu)">${dims}</tspan></text>`;
        if (two) h += `<text x="${sx}" y="${sy + 13}" text-anchor="middle" font-size="${fs}" fill="var(--sk-mute)">${pre}${area(r.pts).toFixed(1)} m²</text>`;
      });
      S.syms.forEach((m) => { const [sx, sy] = toS(m.x, m.y); h += `<g class="sk-sym">${symSvg(symOf(m.sym), sx, sy, Math.max(5, Math.min(12, SYM_R * view.k)))}</g>`; });
      if (stairDrag) { const [ax, ay] = stairDrag.a, [bx, by] = stairDrag.b; h += `<rect x="${Math.min(ax, bx)}" y="${Math.min(ay, by)}" width="${Math.abs(bx - ax)}" height="${Math.abs(by - ay)}" fill="none" stroke="var(--sk-cu)" stroke-width="2" stroke-dasharray="5 4"/>`; }
      S.marks.forEach((m) => { const [sx, sy] = toS(m.x, m.y); h += `<g class="sk-pin"><circle cx="${sx}" cy="${sy}" r="8" fill="var(--sk-cu)" stroke="#fff" stroke-width="1.5"/><text x="${sx}" y="${sy + 3}" text-anchor="middle" font-size="8" font-weight="700" fill="#fff" stroke="none">${esc(m.label ?? '')}</text></g>`; });
      if (mode === 'edit') { const seenV = new Set(); S.rooms.forEach((r) => r.pts.forEach((p) => { const k = p.map(r2).join(','); if (seenV.has(k)) return; seenV.add(k); const [sx, sy] = toS(...p); h += `<circle cx="${sx}" cy="${sy}" r="9" fill="var(--sk-bg)" stroke="var(--sk-cu)" stroke-width="3"/>`; })); }
      if (stroke) h += `<polyline points="${stroke.map((p) => p.join(',')).join(' ')}" fill="none" stroke="var(--sk-cu)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      svg.innerHTML = h;
      chip.textContent = S.scale ? 'SCALE SET' : 'SCALE NOT SET'; chip.classList.toggle('on', !S.scale);
      hintEl.textContent = mode === 'sym' ? 'PICK A SYMBOL ABOVE, THEN TAP WHERE IT GOES. TAP A SYMBOL TO REMOVE IT.'
        : mode === 'stair' ? 'DRAG A BOX WHERE THE STAIRS ARE, FROM THE BOTTOM STEP TO THE TOP. TAP STAIRS TO TURN OR DELETE THEM.'
        : mode === 'door' ? 'TAP A WALL ON THE SIDE THE DOOR OPENS INTO. TAP A DOOR TO FLIP, CHANGE HAND OR DELETE IT.'
        : mode === 'draw' ? (S.rooms.length ? (S.scale ? 'DRAW A ROOM WITH ONE FINGER. TAP A WALL FOR ITS LENGTH, A ROOM TO NAME IT. TWO FINGERS ZOOM.' : 'TAP A WALL AND TYPE ITS REAL LENGTH TO SET THE SCALE. DRAW MORE ROOMS WITH ONE FINGER.') : 'DRAW YOUR FIRST ROOM WITH YOUR FINGER: A ROUGH BOX IS FINE.')
          : 'DRAG A ROUND HANDLE TO MOVE A CORNER. TAP A WALL FOR ITS LENGTH.';
    }
    function ask(ttl, text, val, num, cb) {
      dlgOpen = true; const d = document.createElement('div'); d.className = 'sk-dlg';
      d.innerHTML = `<form><h3>${esc(ttl)}</h3><p>${esc(text)}</p><input id="sk-in" ${num ? 'inputmode="decimal"' : 'autocapitalize="characters"'} value="${esc(val)}"><div class="row"><button type="button" class="sk-x">CANCEL</button><button class="pri">SET</button></div></form>`;
      board.appendChild(d); const inp = d.querySelector('input'); setTimeout(() => { inp.focus(); inp.select(); }, 30);
      const close = () => { d.remove(); dlgOpen = false; };
      d.querySelector('.sk-x').onclick = close;
      d.querySelector('form').onsubmit = (e) => { e.preventDefault(); const v = inp.value.trim(); close(); cb(v); };
    }
    function wallTap(e) {
      const L = len(e.a, e.b), hz = Math.abs(e.a[1] - e.b[1]) < 1e-6;
      ask(S.scale ? 'WALL LENGTH' : 'SET THE SCALE', S.scale ? 'Type the real length in metres. Rooms beyond this wall move along.' : 'Type this wall\'s real length in metres. Every other size is worked out from it.', S.scale ? L.toFixed(2) : '', true, (v) => {
        const n = parseFloat(String(v).replace(',', '.')); if (!(n > 0.1 && n < 500)) { toast('TYPE A LENGTH IN METRES, E.G. 4.2'); return; }
        push();
        if (!S.scale) {
          const f = n / L; S.rooms.forEach((r) => (r.pts = r.pts.map((p) => [p[0] * f, p[1] * f]))); shiftAll((p) => [p[0] * f, p[1] * f]);
          S.scale = true; userView = false; fitView(); draw(); toast('SCALE SET FROM THIS WALL'); return;
        }
        const d = n - L;
        if (hz) { const xm = Math.max(e.a[0], e.b[0]); S.rooms.forEach((r) => r.pts.forEach((p) => { if (p[0] >= xm - 1e-6) p[0] += d; })); shiftAll((p) => [p[0] >= xm - 1e-6 ? p[0] + d : p[0], p[1]]); }
        else { const ym = Math.max(e.a[1], e.b[1]); S.rooms.forEach((r) => r.pts.forEach((p) => { if (p[1] >= ym - 1e-6) p[1] += d; })); shiftAll((p) => [p[0], p[1] >= ym - 1e-6 ? p[1] + d : p[1]]); }
        S.rooms.forEach((r) => (r.pts = clean(r.pts)));
        if (anyOverlap(S) || S.rooms.some((r) => r.pts.length < 4)) { S = JSON.parse(hist.pop()); draw(); toast('THAT WOULD MAKE ROOMS OVERLAP'); return; }
        draw(); toast('WALL SET TO ' + n.toFixed(2) + ' M');
      });
    }
    const roomTap = (i) => { const r = S.rooms[i]; ask('ROOM NAME', 'Floor area ' + (S.scale ? '' : 'about ') + area(r.pts).toFixed(1) + ' m²', r.name || '', false, (v) => { if (!v) return; push(); r.name = v.toUpperCase(); draw(); }); };
    const hitDoor = (px, py) => { const [x, y] = toW(px, py); let best = -1, bd = Infinity; S.doors.forEach((d, i) => { const dd = Math.hypot(x - d.x, y - d.y); if (dd < Math.max(d.w * 0.6, 18 / view.k) && dd < bd) { bd = dd; best = i; } }); return best; };
    function placeDoor(e, p) {
      const [x, y] = toW(...p), hz = Math.abs(e.a[1] - e.b[1]) < 1e-6, type = doorType === 'dbl' ? 'double' : 'single', w = type === 'double' ? 1.5 : 0.9;
      const lo = hz ? Math.min(e.a[0], e.b[0]) : Math.min(e.a[1], e.b[1]), hi = hz ? Math.max(e.a[0], e.b[0]) : Math.max(e.a[1], e.b[1]);
      if (hi - lo < w + 0.1) { toast('WALL TOO SHORT FOR THIS DOOR'); return; }
      const along = Math.max(lo + w / 2 + 0.05, Math.min(hi - w / 2 - 0.05, hz ? x : y)), wall = hz ? e.a[1] : e.a[0], off = (hz ? y : x) - wall;
      let side = Math.sign(off);
      if (!side || Math.abs(off) * view.k < 3) { const r = S.rooms[e.ri].pts, c = r.reduce((a, q) => [a[0] + q[0] / r.length, a[1] + q[1] / r.length], [0, 0]); side = Math.sign((hz ? c[1] : c[0]) - wall) || 1; }
      push(); S.doors.push({ x: hz ? along : wall, y: hz ? wall : along, hz, w, side, hand: doorType === 'rh' ? -1 : 1, type });
      draw(); toast(type === 'double' ? 'DOUBLE DOOR ADDED' : 'SINGLE ' + (doorType === 'rh' ? 'RH' : 'LH') + ' DOOR ADDED');
    }
    function doorTap(i) {
      const d = S.doors[i]; dlgOpen = true; const dl = document.createElement('div'); dl.className = 'sk-dlg';
      dl.innerHTML = `<form><h3>${doorLabel(d)}</h3><p>Width on the drawing (m)</p><input id="sk-in" inputmode="decimal" value="${d.w.toFixed(2)}"><div class="acts"><button type="button" data-a="flip">FLIP SIDE</button>${d.type === 'double' ? '' : '<button type="button" data-a="hand">CHANGE HAND</button>'}<button type="button" class="del" data-a="del">DELETE</button></div><div class="row"><button type="button" data-a="x">CANCEL</button><button class="pri">SET</button></div></form>`;
      board.appendChild(dl); const close = () => { dl.remove(); dlgOpen = false; };
      dl.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => { const a = b.dataset.a; close(); if (a === 'x') return; push(); if (a === 'flip') d.side *= -1; if (a === 'hand') d.hand *= -1; if (a === 'del') S.doors.splice(i, 1); draw(); }));
      dl.querySelector('form').onsubmit = (e) => { e.preventDefault(); const n = parseFloat(dl.querySelector('input').value.replace(',', '.')); close(); if (n > 0.3 && n < 5 && Math.abs(n - d.w) > 1e-6) { push(); d.w = n; draw(); } };
    }
    function commitStroke(pts) {
      const wp = pts.map((p) => toW(...p)); let poly = snapPoly(S, tidy(wp), view.k);
      if (poly.length < 4 || area(poly) < 0.5) { toast('TOO SMALL – DRAW A BIGGER ROOM'); draw(); return; }
      const before = area(poly); poly = carve(S, poly);
      if (!poly || poly.length < 4) { toast('THAT SPACE IS ALREADY A ROOM'); draw(); return; }
      const cut = area(poly) < before - 0.01;
      push(); S.rooms.push({ name: 'ROOM ' + (S.rooms.length + 1), pts: poly });
      draw(); toast(cut ? 'CUT BACK – ROOMS CAN\'T OVERLAP' : poly.length === 4 ? 'STRAIGHTENED INTO A ROOM' : 'STRAIGHTENED – SQUARE CORNERS');
    }
    const hitVertex = (px, py) => { let best = null, bd = 20; S.rooms.forEach((r) => r.pts.forEach((p) => { const [sx, sy] = toS(...p), d = Math.hypot(sx - px, sy - py); if (d < bd) { bd = d; best = p.slice(); } })); return best; };
    const hitEdge = (px, py) => {
      let best = null, bd = 14;
      edges(S).forEach((e) => {
        const [ax, ay] = toS(...e.a), [bx, by] = toS(...e.b), L2 = (bx - ax) ** 2 + (by - ay) ** 2;
        let t = L2 ? ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / L2 : 0; t = Math.max(0, Math.min(1, t));
        const d = Math.hypot(px - (ax + t * (bx - ax)), py - (ay + t * (by - ay))); if (d < bd) { bd = d; best = e; }
      });
      return best;
    };
    const hitSym = (px, py) => { let best = -1, bd = 18; S.syms.forEach((m, i) => { const [sx, sy] = toS(m.x, m.y), d = Math.hypot(sx - px, sy - py); if (d < bd) { bd = d; best = i; } }); return best; };
    const hitStair = (px, py) => { const [x, y] = toW(px, py); for (let i = S.stairs.length - 1; i >= 0; i--) { const st = S.stairs[i]; if (x >= Math.min(st.x0, st.x1) && x <= Math.max(st.x0, st.x1) && y >= Math.min(st.y0, st.y1) && y <= Math.max(st.y0, st.y1)) return i; } return -1; };
    function addStair(sd) {
      const [x0, y0] = toW(...sd.a), [x1, y1] = toW(...sd.b), dx = x1 - x0, dy = y1 - y0;
      if (Math.abs(dx) < 0.4 || Math.abs(dy) < 0.4) { toast('DRAG A BIGGER BOX FOR THE STAIRS'); draw(); return; }
      const dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'x+' : 'x-') : (dy > 0 ? 'y+' : 'y-');
      push(); S.stairs.push({ x0, y0, x1, y1, dir }); draw(); toast('STAIRS ADDED: ARROW POINTS UP');
    }
    function stairTap(i) {
      const st = S.stairs[i]; dlgOpen = true; const dl = document.createElement('div'); dl.className = 'sk-dlg';
      dl.innerHTML = `<form><h3>STAIRS</h3><p>The arrow points up the stairs.</p><div class="acts"><button type="button" data-a="flip">TURN ROUND (UP / DOWN)</button><button type="button" data-a="rot">RUN THE OTHER WAY</button><button type="button" class="del" data-a="del">DELETE</button></div><div class="row"><button type="button" data-a="x">CLOSE</button></div></form>`;
      board.appendChild(dl); const close = () => { dl.remove(); dlgOpen = false; };
      dl.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => { const a = b.dataset.a; close(); if (a === 'x') return; push(); if (a === 'flip') st.dir = st.dir[0] + (st.dir[1] === '+' ? '-' : '+'); if (a === 'rot') st.dir = (st.dir[0] === 'x' ? 'y' : 'x') + st.dir[1]; if (a === 'del') S.stairs.splice(i, 1); draw(); }));
      dl.querySelector('form').onsubmit = (e) => { e.preventDefault(); close(); };
    }
    const hitRoom = (px, py) => { const [x, y] = toW(px, py); for (let i = S.rooms.length - 1; i >= 0; i--) if (inPoly(S.rooms[i].pts, x, y)) return i; return -1; };
    const pos = (ev) => { const b = svg.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
    const cancelAll = () => { if (drag && drag.moved) S = JSON.parse(drag.before); if (symDrag?.moved) S = JSON.parse(symDrag.before); symDrag = null; drag = null; stroke = null; tap = null; stairDrag = null; };
    const startPinch = () => { const [p1, p2] = [...ptrs.values()]; pinch = { d0: len(p1, p2) || 1, m0: [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], v0: { ...view } }; };
    svg.addEventListener('pointerdown', (ev) => {
      if (dlgOpen) return; svg.setPointerCapture?.(ev.pointerId); const p = pos(ev); ptrs.set(ev.pointerId, p);
      if (ptrs.size === 2) { cancelAll(); ignore = true; startPinch(); draw(); return; }
      if (ptrs.size > 2 || ignore) return;
      if (mode === 'edit') {
        const v = hitVertex(...p);
        if (v) {
          const moving = [], X = [], Y = []; S.rooms.forEach((r, ri) => r.pts.forEach((q, i) => { if (len(q, v) < 1e-6) moving.push([ri, i]); }));
          const touched = new Set(); moving.forEach(([ri, i]) => { const n = S.rooms[ri].pts.length; [i, (i + 1) % n, (i - 1 + n) % n].forEach((j) => touched.add(ri + ':' + j)); });
          S.rooms.forEach((r, ri) => r.pts.forEach((q, i) => { if (!touched.has(ri + ':' + i)) { X.push(q[0]); Y.push(q[1]); } }));
          drag = { v, moving, X, Y, orig: clone(S.rooms), before: JSON.stringify(S), moved: false }; return;
        }
      }
      // press on a symbol (Symbol or Move corner tool) and drag it to move it (owner, 23 Dec 2026)
      if (mode === 'sym' || mode === 'edit') { const si = hitSym(...p); if (si >= 0) { symDrag = { i: si, p, before: JSON.stringify(S), moved: false }; } }
      tap = { p, t: Date.now() }; stroke = mode === 'draw' ? [p] : null;
      if (mode === 'stair') stairDrag = { a: p, b: p };
    });
    svg.addEventListener('pointermove', (ev) => {
      if (!ptrs.has(ev.pointerId)) return; const p = pos(ev); ptrs.set(ev.pointerId, p);
      if (pinch && ptrs.size >= 2) {
        const [p1, p2] = [...ptrs.values()], d = len(p1, p2), m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], v0 = pinch.v0;
        const k = Math.max(6, Math.min(400, v0.k * d / pinch.d0)), wx = (pinch.m0[0] - v0.ox) / v0.k, wy = (pinch.m0[1] - v0.oy) / v0.k;
        view = { k, ox: m[0] - wx * k, oy: m[1] - wy * k }; userView = true; draw(); return;
      }
      if (ignore) return;
      if (drag) {
        let [x, y] = toW(...p); const tol = Math.max(0.3, 16 / view.k); x = snapVal(x, drag.X, tol); y = snapVal(y, drag.Y, tol);
        S.rooms = clone(drag.orig);
        drag.moving.forEach(([ri, i]) => { const pts = S.rooms[ri].pts, n = pts.length, v = pts[i]; [(i - 1 + n) % n, (i + 1) % n].forEach((j) => { const q = pts[j]; if (Math.abs(q[0] - v[0]) < 1e-6) q[0] = x; else q[1] = y; }); v[0] = x; v[1] = y; });
        drag.moved = true; draw(); return;
      }
      if (symDrag) { if (symDrag.moved || len(symDrag.p, p) > 8) { symDrag.moved = true; const [x, y] = toW(...p); S.syms[symDrag.i].x = x; S.syms[symDrag.i].y = y; draw(); } return; }
      if (stroke) { stroke.push(p); draw(); }
      if (stairDrag) { stairDrag.b = p; draw(); }
    });
    const end = (ev) => {
      const had = ptrs.delete(ev.pointerId); if (ptrs.size < 2) pinch = null;
      if (ignore) { if (!ptrs.size) ignore = false; return; }
      if (!had) return; const p = pos(ev);
      if (drag) {
        if (drag.moved) {
          S.rooms = S.rooms.map((r) => ({ ...r, pts: clean(r.pts) }));
          if (anyOverlap(S) || S.rooms.some((r) => r.pts.length < 4)) { S = JSON.parse(drag.before); toast('ROOMS CAN\'T OVERLAP – PUT BACK'); } else hist.push(drag.before);
          draw();
        }
        drag = null; return;
      }
      if (symDrag) { const sd0 = symDrag; symDrag = null; if (sd0.moved) { hist.push(sd0.before); tap = null; draw(); toast('SYMBOL MOVED'); return; } if (mode === 'edit') { tap = null; return; } }
      const pathLen = stroke ? stroke.reduce((a, q, i) => (i ? a + len(stroke[i - 1], q) : 0), 0) : tap ? len(tap.p, p) : 99;
      const s = stroke; stroke = null;
      const sd = stairDrag; stairDrag = null;
      if (sd && pathLen >= 12) { tap = null; addStair(sd); return; }
      if (tap && pathLen < 12) {
        tap = null; draw();
        if (mode === 'sym') { const si = hitSym(...p); if (si >= 0) { push(); S.syms.splice(si, 1); draw(); toast('SYMBOL REMOVED'); return; } const [x, y] = toW(...p); push(); S.syms.push({ x, y, sym: symId }); draw(); toast(symOf(symId).label.toUpperCase() + ' ADDED'); return; }
        { const ti = hitStair(...p); if (ti >= 0 && (mode === 'stair' || hitRoom(...p) < 0 || mode === 'draw')) { stairTap(ti); return; } }
        if (mode === 'stair') { toast('DRAG A BOX FOR THE STAIRS'); return; }
        const di = hitDoor(...p); if (di >= 0) { doorTap(di); return; }
        const e = hitEdge(...p); if (e) { if (mode === 'door') placeDoor(e, p); else wallTap(e); return; }
        if (mode === 'door') { toast('TAP ON A WALL TO PUT A DOOR IN IT'); return; }
        const ri = hitRoom(...p); if (ri >= 0) roomTap(ri); return;
      }
      tap = null; if (s && s.length > 4) commitStroke(s); else draw();
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', (ev) => { ptrs.delete(ev.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) ignore = false; cancelAll(); draw(); });
    svg.addEventListener('wheel', (ev) => { ev.preventDefault(); const p = pos(ev), f = Math.exp(-ev.deltaY * 0.0015), k = Math.max(6, Math.min(400, view.k * f)), wx = (p[0] - view.ox) / view.k, wy = (p[1] - view.oy) / view.k; view = { k, ox: p[0] - wx * k, oy: p[1] - wy * k }; userView = true; draw(); }, { passive: false });
    const setMode = (m) => { mode = m; ['draw', 'edit', 'door', 'sym', 'stair'].forEach((x) => $('#sk-' + x).classList.toggle('act', m === x)); $('#sk-doorbar').hidden = m !== 'door'; $('#sk-symbar').hidden = m !== 'sym'; draw(); };
    $('#sk-sym').onclick = () => setMode('sym');
    $('#sk-stair').onclick = () => setMode('stair');
    el.querySelectorAll('#sk-symbar button').forEach((b) => (b.onclick = () => { symId = b.dataset.sym; el.querySelectorAll('#sk-symbar button').forEach((x) => x.classList.toggle('act', x === b)); }));
    $('#sk-draw').onclick = () => setMode('draw');
    $('#sk-edit').onclick = () => setMode('edit');
    $('#sk-door').onclick = () => setMode('door');
    el.querySelectorAll('#sk-doorbar button').forEach((b) => (b.onclick = () => { doorType = b.dataset.dt; el.querySelectorAll('#sk-doorbar button').forEach((x) => x.classList.toggle('act', x === b)); }));
    $('#sk-undo').onclick = () => { if (!hist.length) { toast('NOTHING TO UNDO'); return; } S = JSON.parse(hist.pop()); draw(); };
    $('#sk-fit').onclick = () => { userView = false; fitView(); draw(); };
    $('#sk-help').onclick = () => {
      dlgOpen = true; const d = document.createElement('div'); d.className = 'sk-dlg';
      d.innerHTML = `<form class="sk-help"><h3>HOW TO SKETCH</h3><ol>
        <li><b>Draw a rough box</b> with one finger: it becomes a room with square corners (an L-shape stays an L).</li>
        <li><b>Draw the next room beside it</b>: it snaps onto the walls already there. Rooms never overlap.</li>
        <li><b>Tap a wall</b> to type its real length. The first length sets the scale; until then sizes are rough (≈).</li>
        <li><b>Tap inside a room</b> to name it. Its floor area shows under the name.</li>
        <li><b>Move corner</b>: drag a round handle.</li>
        <li><b>Door</b>: pick Single LH, Single RH or Double, then tap a wall on the side the door opens into. LH / RH: stand on the side the door opens away from you; hinges on your left = LH, on your right = RH.</li>
        <li><b>Symbol</b>: pick one (smoke / heat detector, emergency light, extinguisher, fire damper, 30 / 60 min circle) and tap where it goes; tap it again to remove it. <b>Stairs</b>: drag a box from the bottom step to the top; tap the stairs to turn or delete them.</li>
        <li><b>Two fingers</b> zoom and move (mouse wheel on a laptop). Save puts the sketch on the site as a drawing: add pins, markups and services as usual.</li></ol>
        <div class="row"><button class="pri">OK</button></div></form>`;
      board.appendChild(d); d.querySelector('form').onsubmit = (e) => { e.preventDefault(); d.remove(); dlgOpen = false; };
    };
    const finish = (val) => { ro.disconnect(); el.remove(); document.body.classList.remove('sk-open'); resolve(val); };
    $('#sk-back').onclick = async () => {
      if (JSON.stringify(S) !== startJSON && !(await (confirm ? confirm() : Promise.resolve(window.confirm('Leave without saving the sketch?'))))) return;
      finish(null);
    };
    $('#sk-save').onclick = () => {
      if (!S.rooms.length) { toast('DRAW A ROOM FIRST'); return; }
      const out = clone(S); const mk = out.marks; delete out.marks;
      finish({ sketch: out, marks: mk });
    };
    const ro = new ResizeObserver(() => requestAnimationFrame(() => { if (!el.isConnected) return; W = board.clientWidth; H = board.clientHeight; if (!userView) fitView(); draw(); }));
    ro.observe(board);
    window.__sketch = { get S() { return S; }, get view() { return view; }, setMode };
  });
}
