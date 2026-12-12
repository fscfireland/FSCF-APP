// Map of all sites (owner roadmap, 1 Dec 2026). A small slippy map with no library and no API key: OpenStreetMap
// tiles (© OpenStreetMap contributors, ODbL; tile usage policy: attribution shown, light use) and the sites as pins.
// Drag to move, pinch / mouse wheel / + − to zoom, Fit shows every pin. Where the map pictures can't load (no signal,
// or the page isn't allowed to load them) the pins still show in the right places on a plain grid.
const TILE = 256;
const MAX_Z = 18, MIN_Z = 5;
export const IRELAND = { s: 51.35, w: -10.7, n: 55.45, e: -5.35 };
const lon2x = (lng, z) => ((lng + 180) / 360) * TILE * 2 ** z;
const lat2y = (lat, z) => { const r = (lat * Math.PI) / 180; return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * TILE * 2 ** z; };
const x2lon = (x, z) => (x / (TILE * 2 ** z)) * 360 - 180;
const y2lat = (y, z) => { const n = Math.PI - (2 * Math.PI * y) / (TILE * 2 ** z); return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))); };
const escH = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// el: an empty box with a height. points: [{ id, lat, lng, label, color }]. onPin(id), onTap({lat, lng}).
export function mountMap(el, { points = [], onPin = null, onTap = null } = {}) {
  el.classList.add('smap');
  el.innerHTML = `<div class="smap-tiles"></div><div class="smap-pins"></div>
    <div class="smap-ctl"><button type="button" class="smap-b" data-z="1" aria-label="Zoom in">+</button><button type="button" class="smap-b" data-z="-1" aria-label="Zoom out">−</button><button type="button" class="smap-b smap-fit" aria-label="Show all sites">Fit</button></div>
    <div class="smap-attr keep-case">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors</div>
    <div class="smap-off small" hidden>No map pictures here (no signal, or not allowed in this app). Pins are still in the right places.</div>`;
  const tilesEl = el.querySelector('.smap-tiles'), pinsEl = el.querySelector('.smap-pins'), offEl = el.querySelector('.smap-off');
  let z = 7, cx = 0, cy = 0; // centre in world pixels at zoom z (z may be fractional while pinching)
  let pts = points;
  let fails = 0, loads = 0;
  const size = () => ({ w: el.clientWidth || 300, h: el.clientHeight || 300 });
  function fit(list = pts) {
    const { w, h } = size();
    const b = list.length ? list.reduce((a, p) => ({ s: Math.min(a.s, p.lat), n: Math.max(a.n, p.lat), w: Math.min(a.w, p.lng), e: Math.max(a.e, p.lng) }), { s: 90, n: -90, w: 180, e: -180 }) : IRELAND;
    let zz = MAX_Z - 3;
    for (; zz > MIN_Z; zz--) if (lon2x(b.e, zz) - lon2x(b.w, zz) < w - 60 && lat2y(b.s, zz) - lat2y(b.n, zz) < h - 70) break;
    z = zz;
    cx = (lon2x(b.w, z) + lon2x(b.e, z)) / 2; cy = (lat2y(b.n, z) + lat2y(b.s, z)) / 2;
    draw();
  }
  function draw() {
    const { w, h } = size();
    const zi = Math.max(MIN_Z, Math.min(MAX_Z, Math.round(z)));
    const k = 2 ** (z - zi); // scale of the integer-zoom tiles
    const ox = cx / k - w / 2 / k, oy = cy / k - h / 2 / k; // top-left in zi world px
    const n = 2 ** zi;
    const x0 = Math.floor(ox / TILE), y0 = Math.floor(oy / TILE), x1 = Math.floor((ox + w / k) / TILE), y1 = Math.floor((oy + h / k) / TILE);
    const want = new Set();
    for (let ty = Math.max(0, y0); ty <= Math.min(n - 1, y1); ty++) for (let tx = x0; tx <= x1; tx++) {
      const key = `${zi}/${((tx % n) + n) % n}/${ty}`;
      want.add(key + '@' + tx);
    }
    const have = new Map([...tilesEl.children].map((img) => [img.dataset.k, img]));
    for (const [k2, img] of have) if (!want.has(k2)) img.remove();
    for (const k2 of want) {
      const [key, txs] = k2.split('@'); const tx = +txs; const ty = +key.split('/')[2];
      let img = have.get(k2);
      if (!img) {
        img = document.createElement('img');
        img.dataset.k = k2; img.alt = ''; img.draggable = false; img.decoding = 'async';
        img.onload = () => { loads++; offEl.hidden = true; };
        img.onerror = () => { fails++; img.style.visibility = 'hidden'; if (!loads && fails > 2) offEl.hidden = false; };
        img.src = `https://tile.openstreetmap.org/${key}.png`;
        tilesEl.appendChild(img);
      }
      img.style.transform = `translate(${(tx * TILE - ox) * k}px, ${(ty * TILE - oy) * k}px) scale(${k})`;
    }
    pinsEl.innerHTML = pts.map((p) => {
      const x = lon2x(p.lng, z) - cx + w / 2, y = lat2y(p.lat, z) - cy + h / 2;
      if (x < -40 || y < -40 || x > w + 40 || y > h + 40) return '';
      return `<button type="button" class="smap-pin" data-id="${escH(p.id)}" style="left:${x}px;top:${y}px;--pc:${escH(p.color || '#c2672c')}" aria-label="${escH(p.label)}"><span class="smap-dot"></span><span class="smap-lbl">${escH(p.label)}</span></button>`;
    }).join('');
  }
  // gestures: one finger moves, two fingers zoom about their middle
  const ptrs = new Map(); let moved = false, pinch = null, downAt = null;
  const zoomAt = (nz, px, py) => {
    nz = Math.max(MIN_Z, Math.min(MAX_Z, nz));
    const { w, h } = size();
    const lng = x2lon(cx + px - w / 2, z), lat = y2lat(cy + py - h / 2, z);
    z = nz; cx = lon2x(lng, z) - px + w / 2; cy = lat2y(lat, z) - py + h / 2; draw();
  };
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.smap-ctl, .smap-attr, .smap-pin')) return;
    el.setPointerCapture?.(e.pointerId);
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = false; downAt = { x: e.clientX, y: e.clientY };
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z }; }
  });
  el.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const r = el.getBoundingClientRect();
    if (ptrs.size === 2 && pinch) {
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt(pinch.z + Math.log2(d / pinch.d), (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      moved = true; return;
    }
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (Math.abs(e.clientX - downAt.x) + Math.abs(e.clientY - downAt.y) > 6) moved = true;
    cx -= dx; cy -= dy; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); draw();
  });
  const up = (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId);
    if (ptrs.size < 2) pinch = null;
    if (!ptrs.size) {
      if (!moved && onTap) { const r = el.getBoundingClientRect(); const { w, h } = size(); onTap({ lng: x2lon(cx + e.clientX - r.left - w / 2, z), lat: y2lat(cy + e.clientY - r.top - h / 2, z) }); }
      z = Math.round(z * 4) / 4; draw();
    }
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', (e) => { e.preventDefault(); const r = el.getBoundingClientRect(); zoomAt(z + (e.deltaY < 0 ? 0.5 : -0.5), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  el.querySelectorAll('[data-z]').forEach((b) => (b.onclick = () => { const { w, h } = size(); zoomAt(Math.round(z) + Number(b.dataset.z), w / 2, h / 2); }));
  el.querySelector('.smap-fit').onclick = () => fit();
  pinsEl.addEventListener('click', (e) => { const b = e.target.closest('.smap-pin'); if (b && onPin) onPin(b.dataset.id); });
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => draw()) : null;
  ro?.observe(el);
  fit();
  return {
    fit, draw,
    setPoints(list) { pts = list; draw(); },
    focus(lat, lng, zz = 15) { z = zz; cx = lon2x(lng, z); cy = lat2y(lat, z); draw(); },
    destroy() { ro?.disconnect(); },
  };
}
