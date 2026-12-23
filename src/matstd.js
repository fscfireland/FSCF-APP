// Product standard for a stock material (owner, 22 Dec 2026: "EN standard should be noted for all materials where possible
// … I need a standard to fall back on"). Returns { std, ref, ok }: `ok` = the standard is named in a source document the app
// already cites (ref); `ok: false` = (FSCF practice, source to be confirmed) – kept here, not shown on screen (owner asked
// for no "source to be confirmed" wording in the materials list).
export function matStandard(code = '', name = '') {
  const c = String(code).toUpperCase();
  const n = String(name);
  const p = c.startsWith('DRP') ? 'DRP' : c.startsWith('GLAZ') ? 'GLAZ' : c.replace(/[-\d].*$/, '');
  const cf = (/\bCF ?\d{2,5}\b/i.exec(n) || [''])[0].toUpperCase().replace(/^CF ?/, 'CF ');
  const en = (/\bEN ?(\d{3,5})\b/i.exec(n) || [])[1];
  const R = (std, ref) => ({ std, ref, ok: true });
  const T = (std) => ({ std, ref: '', ok: false });
  if (p === 'DMP') return /fire damper/i.test(n) ? R('I.S. EN 15650', 'FSCF training module 21.12, Rev 142, section 7') : { std: '', ref: '', ok: false };
  if (p === 'HNG') return R('EN 1935', 'BS 8214:2026, 10.3');
  if (p === 'CLS') return R('EN 1154', 'BS 8214:2026, 10.5');
  if (p === 'LCK') return /cylinder|thumbturn|\bturn\b/i.test(n) ? T('EN 1303') : R('EN 12209', 'BS 8214:2026, 10.4');
  if (p === 'PAN') return /push pad|EN ?179/i.test(n) ? R('EN 179', 'DHF guide to BS EN 1125/179') : R('EN 1125 or EN 179 (check the device)', 'DHF guide to BS EN 1125/179');
  if (p === 'HDL') return /bolt/i.test(n) ? T('EN 12051') : /lever|handle|pull/i.test(n) ? T('EN 1906') : en ? T('EN ' + en) : { std: '', ref: '', ok: false };
  if (p === 'SEA') return R('Tested with the door to I.S. EN 1634-1 / EN 1634-3' + (cf ? '; ' + cf : ''), 'BS 8214:2026; manufacturer\'s certificate');
  if (p === 'DRP') return T('Smoke: I.S. EN 1634-3 with the door');
  if (p === 'SGN') return T('I.S. EN ISO 7010');
  if (p === 'GLAZ') return R('I.S. EN 13501-2 (E / EI)', 'I.S. EN 13501-2');
  if (p === 'TIM') return T('Hardwood over 640 kg/m³');
  if (en) return T('EN ' + en);
  return { std: '', ref: '', ok: false };
}
// what shows on screen: the standard, plus the BS 8214 clause where there is one
export const matStdText = (code, name) => {
  const s = matStandard(code, name);
  if (!s.std) return '';
  return s.std + (s.ok && /BS 8214:2026, \d/.test(s.ref) ? ` (${s.ref})` : '');
};
