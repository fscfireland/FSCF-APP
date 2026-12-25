// Gap readings in mm (owner's yes-list "gap and threshold readings in mm", 22 Dec 2026) and the reason a door could not be
// accessed. Readings are the operative's own measurements; the limits shown are the ones already cited in the app's checklists:
// - leaf-to-frame / meeting edges: "A typical gap to achieve good fire performance is between 2 mm and 4 mm" (BS 8214:2016, 9.5.2,
//   NOTE; checked in the owner's Drive copy 22 Dec 2026);
// - under door on a smoke door (S / Sa) with no threshold or drop seal: "should not exceed 3 mm at any point" (BS 8214:2016, 12.3);
// - under door: 10 mm or less when closed (Fire Safety for Building Owners manual, 29 point check, as in the fd29 checklist).
// BS 8214:2026 13.5.2 / 13.5.3 gives no figures: gaps follow the door's supporting evidence / manufacturer's instructions, which
// come first where they give other limits. The app only flags a reading; it never answers a question for the operative.
import { typeByNo } from './doortypes.js';

export const GAP_FIELDS = [
  ['hinge', 'Hinge side'],
  ['head', 'Head'],
  ['lock', 'Closing (lock) side'],
  ['meet', 'Meeting edges'],
  ['under', 'Under door'],
];
// Opening force in newtons at the leading edge (roadmap G5, owner 25 Dec 2026): TGD M 2022, 1.2.4.2 (accessible manual entrance
// doors) and 1.3.3.2 (internal doors to wheelchair accessible areas): "not more than 30N from 0° … to 30° open, and not more than
// 22.5N from 30° to 60°"; footnotes 15 / 16: gauges and site readings vary by 2–3 N. Read in TGD M 2022 (gov.ie) 25 Dec 2026.
export const FORCE_FIELDS = [
  ['f30', 'Opening force 0–30°', 30],
  ['f60', 'Opening force 30–60°', 22.5],
];
export const FORCE_REF = 'TGD M 2022, 1.2.4.2 / 1.3.3.2';
export const FORCE_NOTE = 'Opening force, measured with a force gauge at the leading edge: not more than 30 N from closed to 30° open and 22.5 N from 30° to 60° on accessible doors (TGD M 2022, 1.2.4.2 and 1.3.3.2; gauges and site readings can vary by 2–3 N). Fire doors with closers should be well below these limits while still closing fully (TGD M 2022, 1.3.3.2).';
export const GAP_NOTE = 'Typical leaf-to-frame and meeting-edge gap 2–4 mm (BS 8214:2016, 9.5.2). Under door: 10 mm or less (Fire Safety for Building Owners manual, 29 point check); smoke doors (S / Sa) with no threshold or drop seal no more than 3 mm (BS 8214:2016, 12.3). Where the door\'s own test evidence or the manufacturer\'s instructions give other limits, those apply (BS 8214:2026, 13.5.2 and 13.5.3).';

export const isPair = (d) => /\b(DADD|SADD)\b/.test(String(d?.leaf || '')) || (typeByNo(d?.dtype)?.leaves?.length || 0) > 1;
export const isSmokeDoor = (d) => /\d\s*Sa?\b|FD\s*\d+\s*S\b/.test(String(d?.doorType || ''));
const num = (v) => (v === '' || v == null || Number.isNaN(Number(v)) ? null : Number(v));

// each reading with its warning (or '') and the reference the warning comes from
export function gapCheck(d) {
  const g = d?.gaps || {};
  const out = [];
  for (const [k, label] of GAP_FIELDS) {
    const v = num(g[k]);
    if (v == null) continue;
    let warn = '', ref = '';
    if (k === 'under') {
      if (isSmokeDoor(d) && !g.seal && v > 3) { warn = 'over 3 mm on a smoke door with no threshold / drop seal'; ref = 'BS 8214:2016, 12.3'; }
      else if (v > 10) { warn = 'over 10 mm'; ref = 'Fire Safety for Building Owners manual, 29 point check'; }
    } else if (v < 2 || v > 4) { warn = 'outside 2–4 mm'; ref = 'BS 8214:2016, 9.5.2'; }
    out.push({ k, label, v, warn, ref });
  }
  for (const [k, label, max] of FORCE_FIELDS) {
    const v = num(g[k]);
    if (v == null) continue;
    out.push({ k, label, v, unit: 'N', warn: v > max ? `over ${String(max).replace('.', '.')} N` : '', ref: v > max ? FORCE_REF : '' });
  }
  return out;
}
const mm = (v) => `${String(v).replace(/\.0+$/, '')} mm`;
// one line for reports / logbook: "Hinge side 3 mm · Under door 12 mm (over 10 mm, Fire Safety…)"
export function gapLine(d) {
  const rows = gapCheck(d);
  if (!rows.length) return '';
  return rows.map((r) => `${r.label} ${r.unit ? `${r.v} N` : mm(r.v)}${r.warn ? ` (${r.warn}: ${r.ref})` : ''}`).join(' · ') + (d.gaps?.seal ? ' · threshold / drop seal fitted' : '');
}

// No access: why the door could not be inspected (reasons = FSCF practice, the operative's record of the visit)
export const NA_REASONS = [
  'Locked / no key',
  'Room occupied / in use',
  'Resident or patient in the room',
  'Refused by the occupier',
  'Blocked by furniture or stored items',
  'Clinical / infection control restriction',
  'Area under works',
  'Unsafe to access',
  'Other',
];
export const naLine = (d) => (d?.status === 'no_access' && (d.naReason || d.naNote) ? [d.naReason, d.naNote].filter(Boolean).join(': ') : '');
