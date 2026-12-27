// Layout tidiness check, used by tests/screen-check.cjs (owner, 27 Dec 2026: the site page was "cluttered and messy" and the
// spacing check had not caught it). Runs in the page, returns one line per problem:
//   WRAP    a button whose words run onto 2+ lines while buttons beside it fit on one
//   MIXED   buttons in one group (same parent) with clearly different heights or widths in a row-by-row stack
//   GAP     a grid row (not the last) with an empty cell, or a lone half-width button with blank space beside it
//   DOTS    text shortened with … on screen (only reported when the box is under 60 % of the screen wide)
//   TINY    text smaller than 10 px
module.exports = (p) => p.evaluate(() => {
  const SEL = 'button, .btn, a.btn, label.btn, [role="button"], .dt-tile';
  const W = document.documentElement.clientWidth;
  const shown = (e) => {
    const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null;
    if (e.closest('[hidden], details:not([open]) > :not(summary), .modal-wrap[hidden]')) return null;
    const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return null;
    return r;
  };
  const boxed = (e) => { const c = getComputedStyle(e); return !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || parseFloat(c.borderTopWidth) > 0; };
  const name = (e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : ''} "${(e.innerText || e.title || '').trim().replace(/\s+/g, ' ').slice(0, 26)}"`;
  const lines = (e) => { // number of text lines inside the element
    const tops = new Set(); const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 1) tops.add(Math.round(q.top / 4)); }
    return tops.size;
  };
  const skip = (e) => e.closest('svg, .mk-tools, .sk-wrap, .viewer, .tabbar, .leaflet, .map-wrap, .cal-grid, .chips, .q-ans, .opts, .seg');
  const out = [];
  const groups = new Map();
  for (const e of document.querySelectorAll(SEL)) {
    if (skip(e) || e.parentElement?.closest(SEL)) continue;
    const r = shown(e); if (!r || !boxed(e)) continue;
    const g = e.parentElement; if (!groups.has(g)) groups.set(g, []); groups.get(g).push([e, r]);
  }
  for (const [g, list] of groups) {
    if (list.length < 2) continue;
    // WRAP: some wrap, others in the group don't
    const ln = list.map(([e]) => lines(e));
    if (ln.some((n) => n > 1) && ln.some((n) => n === 1)) list.forEach(([e], i) => { if (ln[i] > 1 && (e.innerText || '').trim().length < 40) out.push(`WRAP ${name(e)} (${ln[i]} lines)`); });
    // rows
    const rows = []; for (const it of list) { const row = rows.find((rw) => Math.abs(rw[0][1].top - it[1].top) < 6); if (row) row.push(it); else rows.push([it]); }
    if (rows.length < 2) continue;
    const gr = g.getBoundingClientRect();
    const gs = getComputedStyle(g);
    // MIXED heights across a button group
    const hs = list.map(([, r]) => r.height); if (Math.max(...hs) - Math.min(...hs) > 10 && list.length >= 3) out.push(`MIXED heights ${Math.round(Math.min(...hs))}–${Math.round(Math.max(...hs))} px in ${name(g)}: ${list.map(([e]) => name(e).split(' "')[1]?.replace('"', '')).join(' | ').slice(0, 90)}`);
    // GAP: a row (not the last) with lots of blank space at the end, when other rows are full
    const fill = rows.map((rw) => Math.max(...rw.map(([, r]) => r.right)) - gr.left);
    const full = Math.max(...fill);
    rows.forEach((rw, i) => { if (i < rows.length - 1 && full - fill[i] > Math.min(120, gr.width * 0.3)) out.push(`GAP row ${i + 1} of ${name(g)} ends ${Math.round(full - fill[i])} px short: ${rw.map(([e]) => name(e).split(' "')[1]?.replace('"', '')).join(' | ')}`); });
    if (gs.display === 'grid' && rows.length > 1) { const widths = new Set(list.map(([, r]) => Math.round(r.width / 8))); if (widths.size > 2) out.push(`MIXED widths (${widths.size} sizes) in ${name(g)}`); }
  }
  // DOTS / TINY on text
  for (const e of document.querySelectorAll('body *')) {
    if (e.children.length || skip(e)) continue;
    const t = (e.textContent || '').trim(); if (!t) continue;
    const r = shown(e); if (!r || r.right < 0 || r.left > W) continue;
    const c = getComputedStyle(e);
    if (c.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1 && r.width < W * 0.6) out.push(`DOTS ${name(e)} shows ${Math.round(e.clientWidth)} of ${e.scrollWidth} px`);
    if (parseFloat(c.fontSize) < 10 && !e.closest('.tab-n, .ph-tag, .badge')) out.push(`TINY ${parseFloat(c.fontSize)} px ${name(e)}`);
  }
  return [...new Set(out)].slice(0, 40);
});
