// Fuel log and fuel efficiency (owner, 27 Dec 2026: "a section for fuel use, all my Radius and Circle K docs to
// create a history, a place where I can add fuel fills, cross-reference with Google Drive docs at a button touch,
// and a fuel efficiency worked out").
// Records (settings rows, owner only, sync per record):
//   kind 'fuel'  { vehicleId, date (YYYY-MM-DD), time, station, litres, gross (€ inc VAT), net, vat, ppl (€ / L),
//                  km (odometer at the fill, if known), paid ('radius' | 'circlek' | 'card' | 'cash' | 'other'),
//                  src ('manual' | 'radius' | 'circlek' | 'odolog' | 'receipt'), invNo, driveId, driveTitle,
//                  rcptIds [Drive ids of pump receipts], note }
//   kind 'odo'   { vehicleId, readings [[ 'YYYY-MM-DDTHH:MM', km ]], from {driveId, title, at} } (one row per van)
//   kind 'fuelDocs' { done { driveId: at } } (id 'fueldocs'): invoices already read, so they are not read twice
// Efficiency is worked out, not measured: litres put in between two fills ÷ km driven between them × 100,
// over the whole period (single fills are rarely brim-full, so per-fill figures jump about). FSCF practice.

export const FUEL_PAID = [['radius', 'Radius fuel card'], ['circlek', 'Circle K fuel card'], ['card', 'Own bank card'], ['cash', 'Cash'], ['other', 'Other']];
export const FUEL_SRC = { manual: 'Added by hand', radius: 'Radius invoice', circlek: 'Circle K invoice', odolog: 'Odometer log', receipt: 'Pump receipt' };
export const FUEL_NOTE = 'Fuel use is worked out from your fills and odometer readings: litres put in after the first fill ÷ kilometres driven × 100. Single fills are rarely to the brim, so the figure over a month or more is the one to trust. (FSCF practice)';

const n2 = (x) => Math.round(Number(x) * 100) / 100;
const num = (s) => Number(String(s ?? '').replace(/[^0-9.\-]/g, ''));
const isoOf = (dmy) => { const m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(String(dmy || '').trim()); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; };
export const fuelKey = (f) => `${f.date}|${n2(f.litres).toFixed(2)}`;

// ---- invoices (text from pdfLines, joined) ----
// Radius: "Card No. 63666209-MARK CROSBY DCI 26/11/2026 12:35 0 88261CN77 APPLEGREEN - DUNSHAUGHLIN DCI Core Diesel 77.80 1.5512 120.68 23% 27.76 148.44"
// Circle K: "47248 04/09/2026 13:30 261GN877 Stillorgan Road Miles Diesel 50.05 1.9980 2.00 1.9580 79.68 18.32 98.00"
const PROD = '(?:Miles\\s+)?(?:Diesel|Unleaded|Petrol|AdBlue|Gas\\s*Oil)';
const RADIUS_RE = new RegExp(`(\\d{2}/\\d{2}/\\d{4})\\s+(\\d{1,2}:\\d{2})\\s+(\\d+)\\s+(\\S+)\\s+(.+?)\\s+(?:DCI\\s+\\w+\\s+)?(${PROD})\\s+([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)\\s+(\\d+)%\\s+([\\d.]+)\\s+([\\d.]+)`, 'gi');
const CIRCLEK_RE = new RegExp(`(\\d{2}/\\d{2}/\\d{4})\\s+(\\d{1,2}:\\d{2})\\s+(\\S+)\\s+(.+?)\\s+(${PROD})\\s+([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)`, 'gi');

export function invoiceKind(title, text = '') {
  const s = `${title} ${text.slice(0, 600)}`;
  if (/radius/i.test(s)) return 'radius';
  if (/circle\s*k\s*(card|fuel)|fuel card services|circlekcard/i.test(s)) return 'circlek';
  return '';
}

// Returns [{ date, time, station, litres, ppl, net, vat, gross, reg, mileage }] from one invoice's text
export function parseInvoice(kind, text) {
  const t = String(text || '').replace(/\s+/g, ' ');
  const out = [];
  if (kind === 'radius') {
    for (const m of t.matchAll(RADIUS_RE)) {
      out.push({ date: isoOf(m[1]), time: m[2], mileage: num(m[3]) || 0, reg: m[4], station: m[5].replace(/^\d+-[A-Z ]+?(?=[A-Z]{2,} )/, '').trim(), litres: num(m[7]), ppl: num(m[8]), net: num(m[9]), vat: num(m[11]), gross: num(m[12]) });
    }
  } else if (kind === 'circlek') {
    for (const m of t.matchAll(CIRCLEK_RE)) {
      out.push({ date: isoOf(m[1]), time: m[2], reg: m[3], station: m[4].replace(/^\d{4,6}\s+/, '').trim(), litres: num(m[6]), ppl: num(m[9]), net: num(m[10]), vat: num(m[11]), gross: num(m[12]), mileage: 0 });
    }
  }
  return out.filter((r) => r.date && r.litres > 0 && r.litres < 400);
}

export const invoiceNo = (title, text = '') => (/INV\s*([A-Z]*\d{6,})/i.exec(title) || /(IR\d{6,})/.exec(text) || /Invoice No\.?\s*(\d{6,})/i.exec(text) || [])[1] || '';

// Pump receipts filed by name, e.g. "CIRCLE K ARKLOW - 07-10-2026 - DIESEL 46.34L (SEPT-OCT).pdf"
export function receiptFacts(title) {
  const s = String(title || '');
  const d = /(\d{2})-(\d{2})-(\d{4})/.exec(s);
  const l = /(\d+(?:\.\d+)?)\s*L\b/i.exec(s);
  if (!d || !/diesel|petrol|unleaded|fuel/i.test(s)) return null;
  return { date: `${d[3]}-${d[2]}-${d[1]}`, litres: l ? num(l[1]) : 0, station: s.split(' - ')[0].trim() };
}

// ---- the owner's Odometer Log (Google Sheet exported as CSV) ----
function csvRows(text) {
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; continue; }
    if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

// Returns { readings: [[iso, km]], fills: [{date, time, litres, gross, ppl, km, note}] }
export function parseOdoLog(csv) {
  const rows = csvRows(String(csv || ''));
  const head = (rows[0] || []).map((h) => h.toLowerCase());
  const col = (re, dflt) => { const i = head.findIndex((h) => re.test(h)); return i >= 0 ? i : dflt; };
  const cKm = col(/odometer/, 0), cDate = col(/^date/, 1), cTime = col(/^time/, 2), cL = col(/litre/, 7), cCost = col(/cost/, 8), cPpl = col(/price\s*\/\s*l/, 9), cNote = col(/source|note/, 13), cLoc = col(/^location/, 3), cTemp = col(/temperature/, -1), cDest = col(/^destination$/, -1), cEir = col(/eircode/, -1);
  const readings = []; const fills = [];
  for (const r of rows.slice(1)) {
    const km = num(r[cKm]); const date = isoOf(r[cDate]);
    if (!date || !(km > 0)) continue;
    const time = /^\d{1,2}:\d{2}$/.test(String(r[cTime] || '').trim()) ? r[cTime].trim().padStart(5, '0') : '';
    // location, then the rest of the row (temperature, destination + Eircode, fill, notes) for the km report
    const cell = (i) => (i >= 0 ? String(r[i] || '').trim() : '');
    const dest = [cell(cDest), cell(cEir)].filter(Boolean).join(' ');
    const lit = num(r[cL]);
    const extra = [cell(cTemp) && !/not applicable/i.test(cell(cTemp)) && `Temp ${cell(cTemp)}${/^-?\d+(\.\d+)?$/.test(cell(cTemp)) ? '°C' : ''}`, dest && `To ${dest}`, lit > 0 && `Filled ${lit} L`, cell(cNote)].filter(Boolean).join(' · ');
    readings.push([`${date}T${time || '12:00'}`, km, cell(cLoc).slice(0, 160), extra.slice(0, 600)]);
    const litres = num(r[cL]);
    if (litres > 0) fills.push({ date, time, km, litres, gross: num(r[cCost]) || 0, ppl: num(r[cPpl]) || 0, station: String(r[cLoc] || '').split(',')[0].trim().slice(0, 60), note: String(r[cNote] || '').slice(0, 300) });
  }
  return { readings, fills };
}

// ---- odometer at a moment: a reading that day, else straight-line between the readings either side ----
export function odoAt(readings, iso) {
  const list = readings.filter(([, k]) => k > 0).sort((a, b) => a[0].localeCompare(b[0]));
  if (!list.length) return null;
  let lo = null; let hi = null;
  for (const r of list) { if (r[0] <= iso) lo = r; else { hi = r; break; } }
  if (lo && lo[0].slice(0, 10) === iso.slice(0, 10) && (!hi || hi[0].slice(0, 10) !== iso.slice(0, 10))) return { km: lo[1], est: lo[0] !== iso };
  if (lo && hi) {
    const t0 = Date.parse(lo[0]); const t1 = Date.parse(hi[0]); const t = Date.parse(iso);
    if (hi[1] < lo[1] || t1 <= t0) return { km: lo[1], est: true };
    return { km: Math.round(lo[1] + (hi[1] - lo[1]) * ((t - t0) / (t1 - t0))), est: true };
  }
  return null; // before the first or after the last reading: don't guess
}

// Join fills that are the same fill seen twice (an invoice line and the odometer log, a pump receipt):
// same day (or a day apart) and litres within 0.15 L
export const sameFill = (a, b) => Math.abs(Date.parse(a.date) - Date.parse(b.date)) <= 86400000 && Math.abs(Number(a.litres) - Number(b.litres)) <= 0.15;

// ---- the figures ----
// fills: one van's fills; readings: its odometer readings. Returns { rows (each fill with km / kmEst / sinceKm / l100),
// months [{ ym, km, litres, gross, l100, perKm }], all { km, litres, gross, l100, perKm, from, to } }
// Readings in time order with the odd mistyped one left out: a reading lower than the one before it, or more than
// 2,500 km on from it within a day, can't be right (owner's log had 11,725 then 11,714 on 07/07/2026)
export function cleanReadings(readings) {
  const list = readings.filter(([t, k]) => t && k > 0).sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]);
  const out = []; const bad = [];
  for (const r of list) {
    const p = out[out.length - 1];
    if (p && (r[1] < p[1] || (r[1] - p[1] > 2500 && Date.parse(r[0]) - Date.parse(p[0]) < 86400000))) { bad.push(r); continue; }
    out.push(r);
  }
  return { readings: out, bad };
}

export function fuelFigures(fills, readings0) {
  const readings = cleanReadings(readings0).readings;
  const all = cleanReadings([...readings, ...fills.filter((f) => f.km > 0).map((f) => [`${f.date}T${f.time || '12:00'}`, Number(f.km)])]).readings;
  const rows = fills.map((f) => {
    const iso = `${f.date}T${f.time || '12:00'}`;
    const at = f.km > 0 ? { km: Number(f.km), est: false } : odoAt(all, iso);
    return { ...f, iso, odo: at?.km ?? null, odoEst: !!at?.est };
  }).sort((a, b) => a.iso.localeCompare(b.iso));
  let prev = null;
  for (const r of rows) {
    if (prev && r.odo != null && prev.odo != null && r.odo > prev.odo) { r.sinceKm = r.odo - prev.odo; r.l100 = (r.litres / r.sinceKm) * 100; }
    if (r.odo != null) prev = r;
  }
  const withOdo = rows.filter((r) => r.odo != null);
  const sum = (a, k) => a.reduce((s, r) => s + (Number(r[k]) || 0), 0);
  let all2 = { km: 0, litres: 0, gross: sum(rows, 'gross'), l100: null, perKm: null, from: rows[0]?.date || '', to: rows[rows.length - 1]?.date || '' };
  if (withOdo.length >= 2) {
    const first = withOdo[0]; const last = withOdo[withOdo.length - 1];
    const between = rows.filter((r) => r.iso > first.iso && r.iso <= last.iso);
    const km = last.odo - first.odo; const litres = sum(between, 'litres');
    all2 = { ...all2, km, litres: sum(rows, 'litres'), usedL: litres, l100: km > 0 ? (litres / km) * 100 : null, perKm: km > 0 ? sum(between, 'gross') / km : null };
  } else all2.litres = sum(rows, 'litres');
  // by month: km from the odometer at the start and end of the month, litres put in that month
  const months = [];
  const yms = [...new Set(rows.map((r) => r.date.slice(0, 7)))].sort();
  for (const ym of yms) {
    const [y, m] = ym.split('-').map(Number);
    const end = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7);
    // the month, cut to the time between the first and the last fill (km before the first fill used fuel bought earlier)
    const f0 = withOdo[0]?.iso || ''; const f1 = withOdo[withOdo.length - 1]?.iso || '';
    const from = [`${ym}-01T00:00`, f0].sort()[1]; const to = [`${end}-01T00:00`, f1].sort()[0];
    const a = f0 && from < to ? odoAt(all, from) : null; const b = a ? odoAt(all, to) : null;
    const mine = rows.filter((r) => r.date.startsWith(ym));
    const used = mine.filter((r) => r.iso > from && r.iso <= to); // fuel burned in this stretch
    const km = a && b && b.km > a.km ? b.km - a.km : null;
    const litres = sum(mine, 'litres'); const gross = sum(mine, 'gross'); const usedL = sum(used, 'litres');
    months.push({ ym, km, litres, gross, l100: km && usedL ? (usedL / km) * 100 : null, perKm: km ? sum(used, 'gross') / km : null, n: mine.length });
  }
  return { rows, months, all: all2 };
}
