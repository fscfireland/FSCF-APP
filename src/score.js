// Fire door score for a site (owner, 27 Dec 2026): out of 100, with a trend over the site's services. Shown on the customer
// portal and on the site in the app. Score = doors that passed (or were repaired) out of the doors inspected, using the latest
// service of each door; doors not inspected, no access or N/A are left out. Method: FSCF practice, source to be confirmed.
export const SCORE_NOTE = 'Doors that passed (or were repaired) out of the doors inspected, using the latest visit to each door. Doors not inspected, with no access or not applicable are left out (FSCF practice, source to be confirmed).';
const GOOD = new Set(['pass', 'repaired']);
const COUNTED = new Set(['pass', 'fail', 'repaired']);
export function fireDoorScore(doors) {
  const c = doors.filter((d) => COUNTED.has(d.status));
  if (!c.length) return null;
  const good = c.filter((d) => GOOD.has(d.status)).length;
  return { score: Math.round((good / c.length) * 100), good, counted: c.length };
}
// one point per service (collection, else drawing), oldest first: [{name, date, score, counted}]
export function scoreTrend(allDoors) {
  const g = new Map();
  for (const d of allDoors) {
    const k = d.collection || d.plan || 'Service';
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(d);
  }
  const pts = [];
  for (const [name, ds] of g) {
    const s = fireDoorScore(ds);
    if (!s) continue;
    const date = ds.map((d) => d.inspectedOn).filter(Boolean).sort().pop() || ds.map((d) => String(d.createdAt || '').slice(0, 10)).filter(Boolean).sort()[0] || '';
    pts.push({ name, date, ...s });
  }
  return pts.sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(-12);
}
const band = (s) => (s >= 90 ? 'good' : s >= 70 ? 'ok' : 'low');
// HTML card: ring with the number, trend line, note. esc = the app's escaper, fmtDate = its date format.
export function scoreCard(latest, allDoors, { esc, fmtDate, small = false } = {}) {
  const s = fireDoorScore(latest);
  if (!s) return '';
  const tr = scoreTrend(allDoors);
  const R = 34; const C = 2 * Math.PI * R;
  const ring = `<svg viewBox="0 0 84 84" class="sc-ring" aria-hidden="true"><circle cx="42" cy="42" r="${R}" class="sc-bg"/><circle cx="42" cy="42" r="${R}" class="sc-fg" stroke-dasharray="${(C * s.score / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 42 42)"/><text x="42" y="47" text-anchor="middle" class="sc-num">${s.score}</text></svg>`;
  let trend = '';
  if (tr.length > 1) {
    const W = 260; const H = 70; const px = (i) => 14 + (i * (W - 28)) / (tr.length - 1); const py = (v) => 8 + (H - 24) * (1 - v / 100);
    const line = tr.map((p, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)} ${py(p.score).toFixed(1)}`).join(' ');
    const first = tr[0].score; const last = tr[tr.length - 1].score; const diff = last - first;
    trend = `<div class="sc-trend"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="${esc(tr.map((p) => `${p.name} ${p.score}`).join(', '))}"><path d="${line}" class="sc-line"/>${tr.map((p, i) => `<circle cx="${px(i).toFixed(1)}" cy="${py(p.score).toFixed(1)}" r="3.2" class="sc-dot"><title>${esc(`${p.name}${p.date ? ' · ' + fmtDate(p.date) : ''}: ${p.score} (${p.good} of ${p.counted})`)}</title></circle>`).join('')}</svg>
      <small>${diff ? `${diff > 0 ? 'Up' : 'Down'} ${Math.abs(diff)} since ${esc(tr[0].name)}` : `Same as ${esc(tr[0].name)}`} · ${tr.length} services</small></div>`;
  }
  return `<div class="sc-card sc-${band(s.score)}${small ? ' is-small' : ''}">${ring}<div class="sc-txt"><b>Fire door score</b><small>${s.good} of ${s.counted} doors inspected passed or were repaired</small>${trend}</div><p class="sc-note small muted">${esc(SCORE_NOTE)}</p></div>`;
}
