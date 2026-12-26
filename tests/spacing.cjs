// Button spacing / alignment check, used by tests/screen-check.cjs (owner, 12 Dec 2026: "check spacing between all
// buttons, make sure all alignments are good"). Runs inside the page and returns one line per problem:
//   TOUCH   two buttons side by side with less than 6 px between them (or overlapping)
//   STACK   two buttons one above the other with less than 6 px between them
//   ALIGN   buttons on the same row whose tops / heights don't line up
//   FIELD   a button sitting less than 8 px under a box (input / drop-down)
//   SMALL   a button smaller than 32 × 32 px (hard to hit with a thumb)
module.exports = (p) => p.evaluate(() => {
  const SEL = 'button, .btn, a.btn, [role="button"], .quick-btn';
  const vis = (e) => {
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return null;
    if (e.closest('[hidden], .hidden, .is-closed > .fold-body, details:not([open]) > :not(summary)')) return null;
    // clipped away by a parent that hides its overflow (closed folds, scroll boxes)
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
      const o = getComputedStyle(a); if (o.overflowX === 'visible' && o.overflowY === 'visible') continue;
      const q = a.getBoundingClientRect(); if (r.bottom <= q.top + 1 || r.top >= q.bottom - 1 || r.right <= q.left + 1 || r.left >= q.right - 1) return null;
    }
    // covered by something else (e.g. the drawing toolbar under an open pin): not reachable, skip
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (cx >= 0 && cy >= 0 && cx < innerWidth && cy < innerHeight) { const t = document.elementFromPoint(cx, cy); if (t && !e.contains(t) && !t.contains(e)) return null; }
    return r;
  };
  // segmented controls are meant to touch (tabs, Pass / Fail / N/A, the Today strip)
  const SEG = ['tab', 'seg-btn', 'today-n', 'q-opt', 'opt', 'cal-day', 'sch-tab']; // cal-day: the month grid's day squares
  const segPair = (a, b) => a.parentElement === b.parentElement && SEG.some((c) => a.classList.contains(c) && b.classList.contains(c));
  // a button you can see the edge of (background or border); plain icon buttons side by side look spaced already
  const boxed = (e) => { const c = getComputedStyle(e); return !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || parseFloat(c.borderTopWidth) > 0; };
  // a floating bar (fixed / sticky) passing over the page is not a spacing problem
  const floats = (e) => { for (let a = e; a && a !== document.body; a = a.parentElement) { const q = getComputedStyle(a).position; if (q === 'fixed' || q === 'sticky') return a; } return null; };
  const name = (e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : ''} "${(e.innerText || e.title || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 24)}"`;
  const btns = [];
  for (const e of document.querySelectorAll(SEL)) {
    if (e.closest('svg') || e.parentElement?.closest(SEL)) continue; // a button inside a button counts once
    if (e.closest('.mk-tools, .sk-wrap, .viewer, .leaflet, .map-wrap, .tabbar, .hs-alert')) continue; // drawing toolbars / map: own layout
    const r = vis(e); if (r) btns.push([e, r]);
  }
  const fields = [];
  for (const e of document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=hidden]), select, textarea')) { const r = vis(e); if (r) fields.push([e, r]); }
  const out = [];
  const ov = (a1, a2, b1, b2) => Math.min(a2, b2) - Math.max(a1, b1);
  for (let i = 0; i < btns.length; i++) {
    const [a, ra] = btns[i];
    if (ra.height < 32 && ra.width < 32 && !a.classList.contains('lock-sw')) out.push(`SMALL ${name(a)} ${Math.round(ra.width)}×${Math.round(ra.height)}`);
    for (let j = i + 1; j < btns.length; j++) {
      const [b, rb] = btns[j];
      if (a.contains(b) || b.contains(a) || segPair(a, b)) continue;
      if (floats(a) !== floats(b)) continue;
      if (!boxed(a) && !boxed(b)) continue;
      const vo = ov(ra.top, ra.bottom, rb.top, rb.bottom);
      const ho = ov(ra.left, ra.right, rb.left, rb.right);
      if (vo > Math.min(ra.height, rb.height) * 0.5) { // same row
        const gap = -ho;
        if (gap < 6 && gap > -Math.min(ra.width, rb.width)) out.push(`TOUCH ${name(a)} | ${name(b)} gap ${Math.round(gap)}`);
        if (gap < 40 && a.parentElement === b.parentElement && boxed(a) && boxed(b) && (Math.abs(ra.top - rb.top) > 3 || Math.abs(ra.height - rb.height) > 4)) out.push(`ALIGN ${name(a)} ${Math.round(ra.height)}h | ${name(b)} ${Math.round(rb.height)}h top diff ${Math.round(rb.top - ra.top)}`);
      } else if (ho > Math.min(ra.width, rb.width) * 0.5) { // stacked
        const gap = -vo;
        if (gap < 6) out.push(`STACK ${name(a)} | ${name(b)} gap ${Math.round(gap)}`);
      }
    }
    for (const [f, rf] of fields) {
      if (f.closest(SEL) || a.contains(f) || floats(f) !== floats(a)) continue;
      const ho = ov(ra.left, ra.right, rf.left, rf.right);
      const gap = ra.top - rf.bottom;
      if (ho > 20 && gap >= -1 && gap < 8) out.push(`FIELD ${name(f)} → ${name(a)} gap ${Math.round(gap)}`);
    }
  }
  return [...new Set(out)];
});
