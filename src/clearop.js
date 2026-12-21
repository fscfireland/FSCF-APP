// Clear opening at 90° (owner's roadmap, 5 Dec 2026). Same method as the owner's own "Clear Opening Calculator"
// artifact (claude.ai/artifact/4wDSpeg4ZARfBURQ4pr4Ce, 28 Oct 2026): clear width = width between stops, less how
// far the open leaf face (and the largest projection on it) sits inside the hinge-side stop line, door at 90°.
// Minimum widths: TGD M 2022 Table 3 (buildings other than dwellings) and Table 5 (dwellings), as used in that
// calculator. Checked against TGD M 2022 (gov.ie copy, Drive 1MAHry8sFoJrmHaufdp1exrn9VGJmALEo) on 21 Dec 2026: every
// minimum below is as printed (Table 3, 1.2.4, 1.3.3.2, 2.2.4, 2.3.3.2, 3.2.2, 3.3.2.1, Table 5). The starting sizes are typical values from that calculator
// (FSCF practice, source to be confirmed): measure each door.
import { esc } from './ui.js';

export const CO_REF = 'TGD M 2022: Table 3 with 1.2.4 / 1.3.3.2 (other buildings), 2.2.4 / 2.3.3.2 (existing buildings), Table 5 with 3.2.2 / 3.3.2.1 (dwellings); effective clear width measured as Diagram 10 / Diagram 35';
export const CO_DEFAULTS = {
  reqmode: 'other', dwType: 'habitable', otType: 'internal', existing: false, corrW: 1200, headOn: false, req: 800,
  mode: 'wall', between: 908, wall: 1000, frameT: 40, pack: 6, leafW: 926,
  leafT: 44, stopOv: 12, gap: 3, hingeGain: 0, pinOff: 0, handle: 55, other: 0,
};

const n = (v) => (v === '' || v == null ? NaN : Number(v));
const z = (v) => (isFinite(n(v)) ? n(v) : 0);

export function computeClear(p) {
  let A;
  if (p.mode === 'stops') A = n(p.between);
  else if (p.mode === 'wall') A = n(p.wall) - 2 * z(p.pack) - 2 * n(p.frameT);
  else A = n(p.leafW) - 2 * (n(p.stopOv) - n(p.gap));
  if (![A, n(p.leafT), n(p.stopOv), n(p.gap)].every(isFinite)) return null;
  const pinX = -n(p.stopOv) + n(p.gap) / 2 - z(p.hingeGain);
  const xFace = pinX + z(p.pinOff) + n(p.leafT);
  const proj = Math.max(z(p.handle), z(p.other), 0);
  const total = Math.max(0, xFace + proj);
  const leafInt = Math.max(0, xFace);
  const clear = A - total;
  const req = n(p.req);
  const Aneed = isFinite(req) ? req + total : NaN;
  return {
    A, xFace, proj, total, leafInt, furn: total - leafInt, clear,
    margin: isFinite(req) ? clear - req : NaN, Aneed,
    leafNeed: Aneed + 2 * (n(p.stopOv) - n(p.gap)), wallNeed: Aneed + 2 * z(p.pack) + 2 * z(p.frameT),
  };
}

// minimum clear width from the owner's calculator's TGD M rules
export function ruleMin(p) {
  const w = n(p.corrW); const okW = isFinite(w) && w > 0; const head = !!p.headOn;
  if (p.reqmode === 'dwelling') {
    if (p.dwType === 'entrance') return { min: 800, why: 'dwelling entrance door (3.2.2)' };
    if (p.dwType === 'steps') return { min: 750, why: 'dwelling room reached only by steps or stairs (3.3.2.1)' };
    if (!okW) return null;
    const tail = ` mm corridor${head ? ', approached head-on' : ''} (Table 5)`;
    if (w >= 1050 || (head && w >= 900)) return { min: 775, why: 'dwelling habitable room or WC door, ' + w + tail };
    return { min: 800, outside: w < 900, why: 'dwelling habitable room or WC door, ' + w + tail };
  }
  if (p.otType === 'cp') return { min: 1000, why: 'changing places toilet entrance (Table 3)' };
  if (p.existing) return { min: 750, existing: true, why: 'existing building, full width not practicable (2.2.4, 2.3.3.2)' };
  if (p.otType === 'lobby') return { min: 1000, why: 'external or entrance lobby door, building used by the general public (Table 3)' };
  if (head) return { min: 800, why: 'straight-on approach (Table 3)' };
  if (!okW) return null;
  if (w >= 1500) return { min: 800, why: `right angles to an access route ${w} mm wide (Table 3)` };
  return { min: 825, outside: w < 1200, why: `right angles to an access route ${w} mm wide (Table 3)` };
}

export const fmtMm = (v) => (isFinite(v) ? String(Math.round(v * 10) / 10) : '–');

// the answer in one line, for the pin, reports and the production list
export function coLine(c) {
  if (!c || !isFinite(c.clear)) return '';
  const ok = typeof c.req === 'number' ? (c.clear >= c.req - 1e-9 ? 'PASS' : 'FAIL') : '';
  return `${fmtMm(c.clear)} mm${ok ? ` · ${ok} (minimum ${fmtMm(c.req)} mm)` : ''}`;
}

const num = (id, label, v, hint = '') => `<label class="field co-f"><span>${esc(label)}</span><input type="number" inputmode="decimal" step="any" name="${id}" value="${esc(v ?? '')}">${hint ? `<small class="muted">${esc(hint)}</small>` : ''}</label>`;
const sel = (id, label, v, opts) => `<label class="field co-f"><span>${esc(label)}</span><select name="${id}">${opts.map(([k, l]) => `<option value="${k}" ${String(v) === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
const tick = (id, label, v) => `<label class="check co-tick"><input type="checkbox" name="${id}" ${v ? 'checked' : ''}> ${esc(label)}</label>`;

export function coForm(p0 = {}) {
  const p = { ...CO_DEFAULTS, ...p0 };
  return `<div class="co">
    <div class="co-res" id="co-res"></div>
    <h4 class="co-h">Requirement</h4>
    ${sel('reqmode', 'Which rules', p.reqmode, [['other', 'Other buildings (TGD M Table 3)'], ['dwelling', 'Dwelling (TGD M Table 5)'], ['manual', 'Manual figure']])}
    <div data-co="dwelling">${sel('dwType', 'Door', p.dwType, [['habitable', 'Habitable room or WC'], ['entrance', 'Entrance door'], ['steps', 'Room reached only by steps or stairs']])}</div>
    <div data-co="other">${sel('otType', 'Door', p.otType, [['internal', 'Internal or other door'], ['lobby', 'External or lobby door, public building'], ['cp', 'Changing places toilet entrance']])}
      ${tick('existing', 'Existing building, full width not practicable', p.existing)}</div>
    <div class="co-grid" data-co="corr">${num('corrW', 'Corridor / access route width (mm)', p.corrW)}<div>${tick('headOn', 'Straight-on (head-on) approach', p.headOn)}</div></div>
    <div data-co="manual">${num('req', 'Minimum clear width (mm)', p.req)}</div>
    <p class="small muted co-why" id="co-why"></p>
    <h4 class="co-h">Opening</h4>
    ${sel('mode', 'How you know the opening size', p.mode, [['wall', 'Wall opening (structural)'], ['stops', 'Existing frame: width between stops'], ['leaf', 'Door leaf width']])}
    <div data-co="m-wall" class="co-grid">${num('wall', 'Wall opening width (mm)', p.wall)}${num('frameT', 'Frame each side (mm)', p.frameT, 'wall reveal to the edge of the stop')}${num('pack', 'Packing each side (mm)', p.pack)}</div>
    <div data-co="m-stops">${num('between', 'Width between stops (mm)', p.between)}</div>
    <div data-co="m-leaf">${num('leafW', 'Door leaf width (mm)', p.leafW)}</div>
    <h4 class="co-h">Leaf, frame, hinges and furniture</h4>
    <div class="co-grid">${num('leafT', 'Leaf thickness (mm)', p.leafT)}${num('stopOv', 'Stop overlap (mm)', p.stopOv)}${num('gap', 'Leaf gap each side (mm)', p.gap)}
      ${num('hingeGain', 'Swing-clear hinge gain (mm)', p.hingeGain, '0 = standard butt hinge; from the hinge data sheet')}
      ${num('handle', 'Handle projection (mm)', p.handle, 'on the face that closes against the stops')}${num('other', 'Other projection (mm)', p.other, 'closer arm, pull handle, guard')}</div>
    <div class="co-break" id="co-break"></div>
    <p class="small muted keep-case">How it is worked out: clear width = width between stops, less how far the open leaf face and the largest projection on it sit inside the hinge-side stop line, door at 90° (method of your Clear Opening Calculator). Minimums: ${esc(CO_REF)}. Starting sizes are typical (FSCF practice, source to be confirmed): measure the door. Single leaf only.</p>
  </div>`;
}

export function coRead(form) {
  const fd = new FormData(form); const p = {};
  for (const k of Object.keys(CO_DEFAULTS)) {
    const v = fd.get(k);
    if (typeof CO_DEFAULTS[k] === 'boolean') p[k] = v === 'on';
    else if (typeof CO_DEFAULTS[k] === 'number') p[k] = v === '' || v == null ? '' : Number(v);
    else p[k] = v ?? CO_DEFAULTS[k];
  }
  return p;
}

// wire the form: keeps the result, breakdown and shown fields up to date; returns a getter for {params, result}
export function coWire(form) {
  const $ = (s) => form.querySelector(s);
  const state = {};
  const upd = () => {
    const p = coRead(form);
    const auto = p.reqmode !== 'manual';
    const rule = auto ? ruleMin(p) : null;
    if (auto) { p.req = rule ? rule.min : ''; $('[name=req]').value = p.req; }
    const show = { dwelling: p.reqmode === 'dwelling', other: p.reqmode === 'other', manual: !auto,
      corr: (p.reqmode === 'dwelling' && p.dwType === 'habitable') || (p.reqmode === 'other' && p.otType === 'internal' && !p.existing),
      'm-wall': p.mode === 'wall', 'm-stops': p.mode === 'stops', 'm-leaf': p.mode === 'leaf' };
    form.querySelectorAll('[data-co]').forEach((el) => { el.hidden = !show[el.dataset.co]; });
    $('#co-why').textContent = !auto ? 'Manual: enter the figure that applies.'
      : !rule ? 'Enter the corridor or access route width to set the minimum.'
        : `Minimum ${rule.min} mm: ${rule.why}${rule.outside ? '. This width is not covered by the table: confirm the requirement.' : ''}. Source: ${CO_REF}.`;
    const r = computeClear(p);
    const res = $('#co-res');
    if (!r) { res.className = 'co-res'; res.innerHTML = '<b>Enter the sizes</b>'; $('#co-break').innerHTML = ''; }
    else {
      const ok = isFinite(r.margin) ? r.margin >= -1e-9 : null;
      res.className = 'co-res ' + (ok == null ? '' : ok ? 'co-pass' : 'co-fail');
      res.innerHTML = `<small>Clear opening at 90°</small><b>${fmtMm(r.clear)} mm</b><span>${ok == null ? 'No minimum set' : ok ? `PASS · ${fmtMm(r.margin)} mm spare` : `FAIL · ${fmtMm(-r.margin)} mm short`}${isFinite(n(p.req)) ? ` · minimum ${fmtMm(n(p.req))} mm` : ''}</span>`;
      const row = (a, b, c = '') => `<div class="co-row ${c}"><span>${esc(a)}</span><b>${esc(b)}</b></div>`;
      $('#co-break').innerHTML = row('Width between stops', fmtMm(r.A) + ' mm')
        + row('Open leaf inside the stop line', '− ' + fmtMm(r.leafInt) + ' mm')
        + row('Furniture beyond the leaf face', '− ' + fmtMm(r.furn) + ' mm')
        + row('Effective clear width', fmtMm(r.clear) + ' mm', 'co-tot')
        + (isFinite(r.Aneed) && r.margin < 0 ? row('To pass: width between stops at least', Math.ceil(r.Aneed) + ' mm')
          + row('or a door leaf at least', Math.ceil(r.leafNeed) + ' mm') + (p.mode === 'wall' ? row('or a wall opening at least', Math.ceil(r.wallNeed) + ' mm') : '') : '');
    }
    state.p = p; state.r = r; state.rule = rule;
  };
  form.addEventListener('input', upd); form.addEventListener('change', upd);
  upd();
  return () => {
    const { p, r, rule } = state;
    return r ? { params: p, clear: Math.round(r.clear * 10) / 10, req: isFinite(n(p.req)) ? n(p.req) : null, why: rule?.why || (p.reqmode === 'manual' ? 'manual figure' : ''), at: new Date().toISOString() } : null;
  };
}
