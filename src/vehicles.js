// Vehicle checks (owner, 22 Dec 2026: "build it like ladder checks … 261-CN-877 Nissan Primastar … daily and built from
// industry guidance"). One record per vehicle, one per daily walk-around check, and a signed PDF of each check.
//
// Sources (rule 1), downloaded from hsa.ie 22 Dec 2026 (Vehicles at Work › Driving for Work › Vehicle Safety Pre-Checks):
//   SHEET = HSA / RSA / An Garda Síochána "Van / LGV Driver Walk-Around Check Sheet" (items 1–17 are its items, word for word
//           apart from small joins), van-driver-walk-around-check-sheet_.pdf
//   INFO  = HSA / RSA / An Garda Síochána "Van Daily Vehicle Pre Checks Information Sheet", issued March 2012,
//           van-driver-daily-checks-information-sheet_.pdf (daily check, second driver, defects reported, safety critical
//           defects fixed before use, 1.6 mm tread, roof rack loads)
//   POSTER = "Van & LGV Driver Walkaround Checks" poster, van-driver-walk-around-checks-poster.pdf
// The sheet itself says: "This is a sample … It is recommended that operators prepare their own driver walk-around checklists
// to account for the type and use of their own vehicles." Items 18–19 are FSCF's own additions for its vans.
//
// Storage: settings records, so they merge across devices record by record (newer updatedAt wins):
//   { id: 'vehicle-<uid>', kind: 'vehicle', reg, make, driver, cvrt, tax, insurance, service, notes, retired }
//   { id: 'vcheck-<uid>', kind: 'vehicleCheck', vehicleId, at, mileage, items [{r, note}], result pass|defect|fail, … sig }

import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';
import { WEATHER_CREDIT } from './closeout.js';

const SHEET = 'HSA / RSA / Garda Van / LGV Driver Walk-Around Check Sheet';
const INFO = 'HSA / RSA / Garda Van Daily Vehicle Pre Checks Information Sheet (March 2012)';
export const FORM_REF = `${SHEET}; ${INFO}; Van & LGV Driver Walkaround Checks poster (hsa.ie)`;
export const SOURCES = [
  ['Check sheet', 'Health and Safety Authority, Road Safety Authority and An Garda Síochána, Van / LGV Driver Walk-Around Check Sheet (hsa.ie › Vehicles at Work › Driving for Work › Vehicle Safety Pre-Checks, van-driver-walk-around-check-sheet_.pdf). Items 1–17.'],
  ['Information sheet', 'Health and Safety Authority, Road Safety Authority and An Garda Síochána, Van Daily Vehicle Pre Checks Information Sheet, issued March 2012 (hsa.ie, van-driver-daily-checks-information-sheet_.pdf).'],
  ['Poster', 'Health and Safety Authority, Road Safety Authority and An Garda Síochána, Van & LGV Driver Walkaround Checks poster (hsa.ie, van-driver-walk-around-checks-poster.pdf).'],
];
export const DAILY_REF = `${INFO}, page 2: "Every driver should carry out a check before they start their first journey in the vehicle each day. Where more than one driver is using a vehicle in a day, the second driver should conduct the same check before they use the vehicle."`;
export const DEFECT_REF = `${INFO}, page 2: "Any defects found should be recorded and reported to the employer or the responsible person so that appropriate action can be taken. Any safety critical defects must be rectified before the vehicle is used on the road."`;

// [group, item, reference]
export const ITEMS = [
  ['In-cab checks', 'Good visibility for driver through all cab windows and mirrors. All required mirrors fitted and adjusted correctly', `${SHEET}, item 1`],
  ['In-cab checks', 'Driving controls, seat and driver safety belt adjusted correctly', `${SHEET}, item 2`],
  ['In-cab checks', 'Windscreen washer, wipers, demister and horn operating correctly', `${SHEET}, item 3`],
  ['In-cab checks', 'All instruments, gauges and other warning devices operating correctly (including ABS / EBS in-cab warning lights)', `${SHEET}, item 4`],
  ['In-cab checks', 'Cab clean with no obstructions or loose material', `${SHEET}, item 5`],
  ['In-cab checks', 'High visibility jacket / vest accessible in cab', `${SHEET}, item 6`],
  ['External vehicle checks', 'Vehicle sitting square and not leaning to one side', `${SHEET}, item 7`],
  ['External vehicle checks', 'Tax, insurance and transport (if applicable) discs present and valid. Number plates clearly visible', `${SHEET}, item 8`],
  ['External vehicle checks', 'Wheels in good condition and secure. Tyres undamaged with correct inflation and tread depth (legal minimum 1.6 mm; replace before this)', `${SHEET}, item 9; ${INFO}, page 3 (1.6 mm)`],
  ['External vehicle checks', 'All lights and reflectors fitted, clean and in good condition', `${SHEET}, item 10`],
  ['External vehicle checks', 'Exhaust secure with no excess noise or smoke', `${SHEET}, item 11`],
  ['External vehicle checks', 'Vehicle access, doors, steps and bodywork in good condition', `${SHEET}, item 12`],
  ['External vehicle checks', 'Fuel cap seal in place and not leaking', `${SHEET}, item 13`],
  ['External vehicle checks', 'Engine oil, water, windscreen washer reservoir and fuel levels checked and no leaks', `${SHEET}, item 14`],
  ['Prior to leaving', 'Steering and brakes operating correctly', `${SHEET}, item 15`],
  ['Prior to leaving', 'Load within limits, secured and weight distributed correctly', `${SHEET}, item 16`],
  ['On the road', 'ABS / EBS warning lights off', `${SHEET}, item 17`],
  ['FSCF additions', 'Roof rack, ladders and anything carried on the roof secured; straps and restraints not frayed, cut or torn', `${INFO}, page 3: load "in or on [roof rack] the vehicle … adequately secured … Check the load restraints for damage"`],
  ['FSCF additions', 'First aid kit and fire extinguisher in the van and in date', '(FSCF practice, source to be confirmed)'],
];
export const itemRef = (i) => ITEMS[i][2] || '';

const pad = (n) => String(n).padStart(2, '0');
export const localDay = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

// where a vehicle stands today: ok (checked today, passed) / defect (checked today, minor defect reported) / due (not
// checked today) / out (last check: not safe to drive) / retired / new
export function vehicleStatus(v, checks, today = localDay()) {
  const mine = checks.filter((c) => c.vehicleId === v.id).sort((a, b) => (b.at || '').localeCompare(a.at || ''));
  const last = mine[0] || null;
  let st;
  if (v.retired) st = 'retired';
  else if (!last) st = 'new';
  else if (last.result === 'fail') st = 'out';
  else if (localDay(last.at) !== today) st = 'due';
  else st = last.result === 'defect' ? 'defect' : 'ok';
  return { st, last, checks: mine };
}
export const STATUS_LABEL = { ok: 'Checked today', defect: 'Defect reported', due: 'Check due today', out: 'Do not drive', retired: 'No longer in use', new: 'Not checked yet' };

// CVRT / NCT, motor tax, insurance and service dates: overdue, or due within 30 days (FSCF practice, source to be confirmed)
export const DATE_FIELDS = [['cvrt', 'CVRT / NCT due'], ['tax', 'Motor tax due'], ['insurance', 'Insurance renewal'], ['service', 'Next service due']];
export const DATE_WARN_DAYS = 30;
export function vehicleDates(v, today = localDay()) {
  const out = [];
  for (const [k, label] of DATE_FIELDS) {
    if (!v[k]) continue;
    const days = Math.round((Date.parse(v[k]) - Date.parse(today)) / 864e5);
    if (days < 0) out.push({ k, label, date: v[k], st: 'overdue', days });
    else if (days <= DATE_WARN_DAYS) out.push({ k, label, date: v[k], st: 'soon', days });
  }
  return out;
}

// Service by kilometres (owner, 27 Dec 2026): the van's own service label gives the km for the next service ("Next oil
// change" on the dealer's sticker). Latest reading = the highest of the van check mileages and the Odometer Log readings.
// Warn from SERVICE_KM_WARN km before (FSCF practice, source to be confirmed).
export const SERVICE_KM_WARN = 1500;
export function vehicleKm(v, checks = [], odos = []) {
  let km = 0, at = '';
  for (const c of checks) if (c.vehicleId === v.id && Number(c.mileage) > km) { km = Number(c.mileage); at = c.at; }
  for (const o of odos) if (o.vehicleId === v.id) for (const [t, k] of o.readings || []) if (Number(k) > km) { km = Number(k); at = t; }
  return km ? { km, at } : null;
}
export function vehicleKmDue(v, reading) {
  const due = Number(v.serviceKm);
  if (!due || !reading) return null;
  const left = due - reading.km;
  if (left > SERVICE_KM_WARN) return null;
  const n = (x) => Math.abs(x).toLocaleString('en-IE');
  return { k: 'serviceKm', st: left <= 0 ? 'overdue' : 'soon', left, due, km: reading.km,
    label: 'Service due by km',
    text: left <= 0 ? `service overdue: due at ${n(due)} km, now ${n(reading.km)} km` : `service due at ${n(due)} km (${n(left)} km to go)` };
}

// ---------- PDF ----------
const ORANGE = [194, 103, 44];
const PEACH = [246, 228, 210];
const DARK = [45, 45, 45];
const INK = [30, 30, 30];
const GREY = [90, 90, 90];
const RES = { pass: [198, 239, 206], fail: [255, 199, 206], na: [235, 235, 235] };
const ADDR = 'Copponagh, Bailieborough, Co. Cavan, A82 YK46 · f.s.c.f.ireland@gmail.com';
const FOOT = 'Based on the HSA / RSA / An Garda Síochána Van / LGV Driver Walk-Around Check Sheet and Van Daily Vehicle Pre Checks Information Sheet (hsa.ie). Items 18–19 are FSCF additions.';
const fmt = (iso, time) => { if (!iso) return ''; const d = new Date(iso); return time ? d.toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' }) : d.toLocaleDateString('en-IE', { dateStyle: 'medium' }); };
export const RESULT_TEXT = { pass: 'PASSED – no defects', defect: 'DEFECT REPORTED – safe to drive, repair arranged', fail: 'NOT SAFE TO DRIVE – safety critical defect' };

export async function vehiclePdf(v, c) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const M = 16; const CW = W - 2 * M; const BOTTOM = 276;
  let y = 22;
  const font = (s, z, col = INK) => { doc.setFont('helvetica', s); doc.setFontSize(z); doc.setTextColor(...col); };
  const need = (h) => { if (y + h > BOTTOM) { doc.addPage(); y = 20; } };
  const head = (t) => { need(20); y += 2; font('bold', 11.5, ORANGE); doc.text(t, M, y); y += 5; };
  const ref = (t) => { font('italic', 7.6, GREY); for (const ln of doc.splitTextToSize(doc.asWritten(`Ref: ${t}`), CW)) { doc.text(ln, M, y); y += 3.4; } y += 1; };
  const table = (opts) => { doc.autoTable({ margin: { left: M, right: M, bottom: 22 }, theme: 'grid', rowPageBreak: 'avoid', styles: { fontSize: 8.6, cellPadding: 1.8, textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15, valign: 'top' }, headStyles: { fillColor: DARK, textColor: 255, fontStyle: 'bold' }, ...opts, startY: y }); y = doc.lastAutoTable.finalY + 5; };
  const label = { 0: { cellWidth: 62, fontStyle: 'bold', fillColor: PEACH } };

  font('bold', 22, ORANGE); doc.text('FSCF IRELAND LTD', M, y); y += 6;
  font('normal', 8.4, GREY); doc.text(ADDR, M, y); y += 8;
  font('bold', 14, INK); doc.text('VAN DAILY WALK-AROUND CHECK', M, y); y += 8;

  head('1. Vehicle and driver'); ref(`${SHEET} (vehicle registration, mileage); ${DAILY_REF}`);
  table({ body: [
    ['Vehicle registration', v.reg || ''],
    ['Make / model', v.make || ''],
    ['Mileage (km)', c.mileage ? String(c.mileage) : ''],
    ['Date & time of check', fmt(c.at, true)],
    ['Driver', c.driver || ''],
    ...(c.gps || c.weather ? [
      ['Location at the check', c.gps ? `${c.near ? 'Near ' + c.near + ', ' : ''}${c.gps.lat.toFixed(5)}, ${c.gps.lng.toFixed(5)} (±${c.gps.acc} m)` : 'Not recorded'],
      ['Weather at the check', c.weather?.text || 'Not recorded'],
    ] : []),
  ], columnStyles: label });
  if (c.weather) ref(WEATHER_CREDIT);
  head('2. Walk-around check'); ref("Each item's source is under it");
  let g = '';
  const body = [];
  ITEMS.forEach(([grp, t, src], i) => {
    if (grp !== g) { g = grp; body.push([{ content: grp.toUpperCase(), colSpan: 4, styles: { fillColor: PEACH, fontStyle: 'bold' } }]); }
    body.push([String(i + 1), doc.asWritten(`${t}\nRef: ${src}`), ({ pass: 'OK', fail: 'Defect', na: 'N/A' })[c.items?.[i]?.r] || '', c.items?.[i]?.note || '']);
  });
  table({
    head: [['#', 'Check item', 'Result', 'Defect details']], body,
    columnStyles: { 0: { cellWidth: 8 }, 1: { cellWidth: 94 }, 2: { cellWidth: 16, fontStyle: 'bold', halign: 'center' } },
    didParseCell: (d) => { if (d.section === 'body' && d.column.index === 2) { const n = Number(d.row.raw?.[0]); if (n) d.cell.styles.fillColor = RES[c.items?.[n - 1]?.r] || [255, 255, 255]; } },
  });
  head('3. Result and defects'); ref(DEFECT_REF);
  table({
    body: [
      ['Result', RESULT_TEXT[c.result] || ''],
      ['Defect details', c.defects || 'None'],
      ['Reported to', c.reportedTo || (c.result === 'pass' ? 'N/A' : '')],
      ['Action taken / to be taken', c.action || (c.result === 'pass' ? 'None' : '')],
    ],
    columnStyles: label,
    didParseCell: (d) => { if (d.section === 'body' && d.column.index === 1 && d.row.index === 0) { d.cell.styles.fillColor = c.result === 'pass' ? RES.pass : c.result === 'defect' ? [255, 235, 156] : RES.fail; d.cell.styles.fontStyle = 'bold'; } },
  });
  need(40);
  head('4. Driver sign-off'); ref(`${SHEET} (Signed, Date)`);
  table({
    body: [['Driver', c.driver || ''], ['Date', fmt(c.at)], ['Signature', '']],
    columnStyles: label,
    didParseCell: (d) => { if (d.section === 'body' && d.row.index === 2) d.cell.styles.minCellHeight = 18; },
    didDrawCell: (d) => {
      if (d.section === 'body' && d.row.index === 2 && d.column.index === 1 && c.sig?.data) {
        const k = Math.min(60 / c.sig.w, 14 / c.sig.h);
        try { doc.addImage(c.sig.data, 'PNG', d.cell.x + 2, d.cell.y + 2, c.sig.w * k, c.sig.h * k); } catch { /* unreadable signature */ }
      }
    },
  });
  head('Sources');
  table({ head: [['Short name', 'Document']], body: SOURCES.map(([a, b]) => [a, doc.asWritten(b)]), styles: { fontSize: 7.8, cellPadding: 1.5, textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15, valign: 'top' }, columnStyles: { 0: { cellWidth: 34, fontStyle: 'bold', fillColor: PEACH } } });

  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    font('normal', 7.6, ORANGE); doc.text(`FSCF Ireland Ltd  |  Vehicle check ${v.reg || ''}  |  ${fmt(c.at)}`, M, 11);
    font('normal', 7, GREY);
    doc.splitTextToSize(doc.asWritten(`${FOOT} Page ${i} of ${n}`), CW).forEach((ln, k) => doc.text(ln, W / 2, 284 + k * 3.4, { align: 'center' }));
  }
  stampDoc(doc, 'hs-vehicle', c.docCtl);
  return doc.output('blob');
}
