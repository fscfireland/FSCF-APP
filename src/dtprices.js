// Replacement doorset prices per door style (FSCF-DT-01 types 1-28) at 30 and 60 minutes.
// Source: owner's FSCF APP PRICING REV 2 workbook (built from his LARGE PD tab, INVOICES AND QUOTES REV 77; side / over
// panels included in each type; floor springs as the LARGE PD with +EUR 180 labour per spring), prices approved by the owner
// 24 Dec 2026 ("go with these prices"). Material = LARGE PD materials (DX), labour = DY..EG (EH). All ex VAT.
// Customer price = (material + labour) x 1.3 (LARGE PD margin); acute residential x 1.2, non-acute residential x 1.15
// (LARGE PD columns H and I). FD30 / FD30S / FD60 / FD60S doors use the same rows as E30Sa4 / E60Sa4 (to confirm with
// the supplier, workbook note).
export const DT_SOURCE = 'FSCF APP PRICING REV 3 (from your LARGE PD; leaf €200 / €290 owner 24 Dec 2026), approved 24 Dec 2026';
export const DT_MARGIN = 1.3;
export const DT_BUILDING = { acute_res: [1.2, 'acute residential'], nonacute_res: [1.15, 'non-acute residential'] };
// [type-minutes, material EUR, labour EUR]
export const DT_PRICES = [
  ['1-30', 904.15, 600.0],
  ['2-30', 1266.95, 600.0],
  ['3-30', 1088.95, 600.0],
  ['4-30', 1837.05, 600.0],
  ['5-30', 1464.25, 600.0],
  ['6-30', 2177.4, 780.0],
  ['7-30', 3609.0, 960.0],
  ['8-30', 1316.51, 700.0],
  ['9-30', 1679.31, 700.0],
  ['10-30', 1932.09, 800.0],
  ['11-30', 2620.43, 950.0],
  ['12-30', 2525.39, 750.0],
  ['13-30', 2152.59, 750.0],
  ['14-30', 4104.8, 1200.0],
  ['15-30', 1137.2, 600.0],
  ['16-30', 1577.55, 600.0],
  ['17-30', 1334.5, 600.0],
  ['18-30', 2047.65, 780.0],
  ['19-30', 3349.5, 960.0],
  ['20-30', 1549.56, 700.0],
  ['21-30', 1802.34, 800.0],
  ['22-30', 2490.68, 950.0],
  ['23-30', 2265.89, 750.0],
  ['24-30', 2022.84, 750.0],
  ['25-30', 3845.3, 1200.0],
  ['26-30', 2589.76, 880.0],
  ['27-30', 4297.34, 1110.0],
  ['28-30', 3609.0, 960.0],
  ['1-60', 1078.1, 600.0],
  ['2-60', 1520.1, 600.0],
  ['3-60', 1306.35, 600.0],
  ['4-60', 2190.35, 600.0],
  ['5-60', 1748.35, 600.0],
  ['6-60', 2436.1, 780.0],
  ['7-60', 3964.8, 960.0],
  ['8-60', 1590.36, 700.0],
  ['9-60', 2032.36, 700.0],
  ['10-60', 2343.74, 800.0],
  ['11-60', 3203.88, 950.0],
  ['12-60', 3050.49, 750.0],
  ['13-60', 2608.49, 750.0],
  ['14-60', 5010.15, 1200.0],
  ['15-60', 1347.1, 600.0],
  ['16-60', 1844.35, 600.0],
  ['17-60', 1575.35, 600.0],
  ['18-60', 2263.1, 780.0],
  ['19-60', 3618.8, 960.0],
  ['20-60', 1859.36, 700.0],
  ['21-60', 2170.74, 800.0],
  ['22-60', 3030.88, 950.0],
  ['23-60', 2704.49, 750.0],
  ['24-60', 2435.49, 750.0],
  ['25-60', 4664.15, 1200.0],
  ['26-60', 2948.36, 880.0],
  ['27-60', 4824.94, 1110.0],
  ['28-60', 3964.8, 960.0],
];
const BY = new Map(DT_PRICES.map(([k, m, l]) => [k, { mat: m, lab: l }]));
// 30 / 60 from a door type: E30, E30Sa, E30Sa4, EW30, EI30, FD30, FD30S... (E90 / E120 / FD90 have no row)
export function dtMinutes(doorType) {
  const m = /^(?:E|EW|EI|FD)\s?(30|60)(?!\d)/i.exec(String(doorType || '').trim());
  return m ? m[1] : '';
}
export const dtKey = (no, mins) => `${Number(no)}-${mins}`;
export const dtRating = (mins) => (mins === '30' ? 'E30Sa4' : mins === '60' ? 'E60Sa4' : '');
// own = costing record 'dt' overrides {key: {mat, lab}}; building = plan.building
export function doorsetPrice(no, doorType, building = '', own = {}) {
  const mins = dtMinutes(doorType);
  if (!no || no === 'x' || !mins) return null;
  const k = dtKey(no, mins);
  const base = BY.get(k);
  if (!base) return null;
  const o = own?.[k] || {};
  const mat = o.mat != null && o.mat !== '' ? +o.mat : base.mat;
  const lab = o.lab != null && o.lab !== '' ? +o.lab : base.lab;
  const [bf, bname] = DT_BUILDING[building] || [1, ''];
  const m = Math.round(DT_MARGIN * bf * 10000) / 10000;
  const r2 = (n) => Math.round(n * 100) / 100;
  return { key: k, no: Number(no), mins, rating: dtRating(mins), mat, lab, own: o.mat != null || o.lab != null, m, building: bname,
    price: r2((mat + lab) * m), standard: r2((mat + lab) * DT_MARGIN), fd: /^FD/i.test(String(doorType || '').trim()) };
}
