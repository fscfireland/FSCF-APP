// GPS timesheets (roadmap 4, owner 29 Nov 2026).
//
// Sign in / sign out are settings rows (kind 'time') so they sync per record. Operatives may only sign in or out on the
// site of the works (phone location within the allowed distance of the site's location); the owner signs in from
// anywhere. Time on a service comes from the service's own work sessions (closeout.js); signed-in time outside services
// is admin time. One PDF per person per week.
//
// Owner's rules (30 Nov 2026): the week starts on Monday; "on site" means within 100 m of the site's location (plus the
// phone's own accuracy, up to 100 m); breaks come off: 15 min and 30 min. They are taken off a day by the length of time
// signed in: 15 min once a day passes 4½ hours, and the 30 min as well once it passes 6 hours (thresholds from the
// Organisation of Working Time Act 1997, s.12, source to be confirmed against the Act).

import { sessionsOf } from './closeout.js';

export const TS_DEFAULTS = { weekStart: 1, radius: 100 };
// what the time was spent on (owner, 30 Nov 2026: jobs, admin, office, travel, annual leave, vehicle maintenance, meetings,
// and any others). 'job' = a site from the app. Leave types are whole days / hours added by hand, not signed in.
export const TS_CATS = {
  job: 'Job (site)', admin: 'Admin', office: 'Office', travel: 'Travel', meeting: 'Meetings', vehicle: 'Vehicle maintenance',
  quote: 'Quoting / site survey for quote', materials: 'Collecting materials / supplier', training: 'Training / CPD',
  annual: 'Annual leave', sick: 'Sick leave', bank: 'Public holiday', other: 'Other',
};
export const TS_LEAVE = ['annual', 'sick', 'bank'];
export const catOf = (e) => e?.cat || (e?.projectId ? 'job' : 'admin');
export const catLabel = (e) => (catOf(e) === 'job' ? e.site || 'Job' : TS_CATS[catOf(e)] || 'Other');
export const TS_NOTE = 'Week starts Monday. On site = within 100 m of the site location. Breaks: 15 min off a day over 4½ hours, and 30 min more off a day over 6 hours (owner, 30 Nov 2026; thresholds Organisation of Working Time Act 1997, s.12, source to be confirmed).';
// break minutes for a day of `ms` signed in
export const breakMs = (ms) => (ms > 6 * 36e5 ? 45 : ms > 4.5 * 36e5 ? 15 : 0) * 60000;

// distance in metres between two {lat, lng}
export function distM(a, b) {
  if (!a || !b) return Infinity;
  const R = 6371000; const r = (x) => (x * Math.PI) / 180;
  const dLat = r(b.lat - a.lat); const dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export const onSite = (fix, site, radius = TS_DEFAULTS.radius) => !!(fix && site?.loc) && distM(fix, site.loc) <= radius + Math.min(fix.acc || 0, 100);

const day0 = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
export function weekStartOf(date, weekStart = TS_DEFAULTS.weekStart) {
  const d = day0(date);
  const back = (d.getDay() - weekStart + 7) % 7;
  d.setDate(d.getDate() - back);
  return d;
}
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

// pair sign-ins with sign-outs (an open sign-in counts to now, or to the end of its day for past days)
function spans(events, now) {
  const out = [];
  let open = null;
  for (const e of [...events].filter((x) => x.ev === 'in' || x.ev === 'out').sort((a, b) => a.at.localeCompare(b.at))) {
    if (e.ev === 'in') { if (open && day0(open.at).getTime() === day0(e.at).getTime()) out.push({ start: open.at, end: e.at, inEv: open, outEv: null, switched: true }); else if (open) out.push({ start: open.at, end: open.at, inEv: open, outEv: null }); open = e; }
    else if (e.ev === 'out' && open) { out.push({ start: open.at, end: e.at, inEv: open, outEv: e }); open = null; }
  }
  if (open) {
    const eod = addDays(day0(open.at), 1).getTime() - 1;
    out.push({ start: open.at, end: new Date(Math.min(now, eod)).toISOString(), inEv: open, outEv: null, open: true });
  }
  return out;
}

// one person's week: days with sign-in spans, service sessions and totals (ms)
export function weekSheet({ who, events, projects, plans, from, mine = () => true, now = Date.now() }) {
  const to = addDays(from, 7);
  const inWeek = (iso) => { const t = Date.parse(iso); return t >= from.getTime() && t < to.getTime(); };
  const mineEv = events.filter((e) => e.who === who);
  const sp = spans(mineEv, now).filter((s) => inWeek(s.start));
  const entries = mineEv.filter((e) => e.ev === 'entry' && e.date && inWeek(`${e.date}T12:00:00`));
  const planOf = Object.fromEntries(plans.map((p) => [p.id, p]));
  const work = [];
  for (const p of projects) {
    for (const [key, sv] of Object.entries(p.services || {})) {
      if (!key.startsWith('plan:') || !mine(sv)) continue;
      const pl = planOf[key.slice(5)];
      for (const s of sessionsOf(sv)) {
        const end = s.end || new Date(Math.min(now, addDays(day0(s.start), 1).getTime() - 1)).toISOString();
        if (!inWeek(s.start)) continue;
        work.push({ start: s.start, end, site: p.site || 'Site', drawing: pl ? [pl.collection, pl.name].filter(Boolean).join(' › ') : '', work: sv.work || 'insp' });
      }
    }
  }
  const days = [];
  for (let i = 0; i < 7; i++) {
    const a = addDays(from, i); const b = addDays(from, i + 1);
    const inDay = (x) => Date.parse(x.start) >= a.getTime() && Date.parse(x.start) < b.getTime();
    const s = sp.filter(inDay); const w = work.filter(inDay).sort((x, y) => x.start.localeCompare(y.start));
    const ms = (arr) => arr.reduce((t, x) => t + Math.max(0, Date.parse(x.end) - Date.parse(x.start)), 0);
    const dayKey = `${a.getFullYear()}-${String(a.getMonth() + 1).padStart(2, '0')}-${String(a.getDate()).padStart(2, '0')}`;
    const en = entries.filter((e) => e.date === dayKey);
    const enWork = en.filter((e) => !TS_LEAVE.includes(e.cat)).reduce((t, e) => t + (Number(e.mins) || 0) * 60000, 0);
    const leave = en.filter((e) => TS_LEAVE.includes(e.cat)).reduce((t, e) => t + (Number(e.mins) || 0) * 60000, 0);
    const signed = ms(s) + enWork; const svc = ms(w); const brk = Math.min(signed, breakMs(signed)); const paid = signed - brk;
    // time by what it was spent on (before breaks)
    const cats = {};
    for (const x of s) { const k = catOf(x.inEv) === 'job' ? 'job' : catOf(x.inEv); cats[k] = (cats[k] || 0) + Math.max(0, Date.parse(x.end) - Date.parse(x.start)); }
    for (const e of en) cats[e.cat] = (cats[e.cat] || 0) + (Number(e.mins) || 0) * 60000;
    days.push({ date: a, spans: s, work: w, entries: en, signed, svc, brk, paid, leave, cats, admin: Math.max(0, paid - svc) });
  }
  const sum = (k) => days.reduce((t, d) => t + d[k], 0);
  const cats = {};
  for (const d of days) for (const [k, v] of Object.entries(d.cats)) cats[k] = (cats[k] || 0) + v;
  return { who, from, to, days, cats, signed: sum('signed'), svc: sum('svc'), brk: sum('brk'), paid: sum('paid'), leave: sum('leave'), admin: sum('admin') };
}

export const hm = (ms) => { const m = Math.round(ms / 60000); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
const tm = (iso) => new Date(iso).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' });
const WORK_NAME = { insp: 'Inspection', rem: 'Remedial repairs', inst: 'Replacement / install' };

// the week as a PDF (FSCF title, one row per day, totals)
export async function timesheetPdf(sheet, { jsPDF, capsPdf }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const M = 14; let y = 18;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(194, 103, 44); doc.text('FSCF IRELAND', M, y); y += 7;
  doc.setFontSize(13); doc.setTextColor(30, 30, 30); doc.text('Timesheet', M, y); y += 6;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
  const wk = `${sheet.from.toLocaleDateString('en-IE', { dateStyle: 'medium' })} – ${new Date(sheet.to.getTime() - 1).toLocaleDateString('en-IE', { dateStyle: 'medium' })}`;
  doc.text(`${sheet.who} · week ${wk}`, M, y); y += 6;
  doc.autoTable({
    startY: y, margin: { left: M, right: M }, theme: 'grid',
    head: [['Day', 'Time and activity', 'Work (site › drawing, type, time)', 'Signed', 'Breaks', 'Paid', 'Leave', 'On site work']],
    body: sheet.days.map((d) => [
      d.date.toLocaleDateString('en-IE', { weekday: 'short', day: 'numeric', month: 'short' }),
      [...d.spans.map((s) => `${tm(s.start)}–${s.outEv || s.switched ? tm(s.end) : '(not signed out)'}\n${catLabel(s.inEv)}`), ...d.entries.map((e) => `${TS_CATS[e.cat] || 'Other'} ${hm((Number(e.mins) || 0) * 60000)} (added)${e.note ? `\n${e.note}` : ''}`)].join('\n') || '-',
      d.work.map((w) => `${w.site}${w.drawing ? ' › ' + w.drawing : ''} · ${WORK_NAME[w.work] || w.work} · ${tm(w.start)}–${tm(w.end)}`).join('\n') || '-',
      hm(d.signed), hm(d.brk), hm(d.paid), hm(d.leave), hm(d.svc),
    ]).concat([[{ content: 'Week total', colSpan: 3, styles: { fontStyle: 'bold', halign: 'right' } }, ...[sheet.signed, sheet.brk, sheet.paid, sheet.leave, sheet.svc].map((v) => ({ content: hm(v), styles: { fontStyle: 'bold' } }))]]),
    styles: { fontSize: 8, cellPadding: 1.6, valign: 'top' },
    headStyles: { fillColor: [35, 40, 45], textColor: 255 },
    columnStyles: { 0: { cellWidth: 18 }, 1: { cellWidth: 42 }, 3: { cellWidth: 15 }, 4: { cellWidth: 15 }, 5: { cellWidth: 13 }, 6: { cellWidth: 13 }, 7: { cellWidth: 14 } },
  });
  y = doc.lastAutoTable.finalY + 6;
  const catRows = Object.keys(TS_CATS).filter((k) => sheet.cats[k]).map((k) => [TS_CATS[k], hm(sheet.cats[k])]);
  if (catRows.length) {
    if (y > 240) { doc.addPage(); y = 18; }
    doc.autoTable({ startY: y, margin: { left: M, right: M }, theme: 'grid', tableWidth: 90, head: [['Time by activity (before breaks)', 'Hours']], body: catRows.concat([['Breaks deducted', hm(sheet.brk)]]), styles: { fontSize: 8, cellPadding: 1.4 }, headStyles: { fillColor: [35, 40, 45], textColor: 255 }, columnStyles: { 1: { cellWidth: 20, halign: 'right' } } });
    y = doc.lastAutoTable.finalY + 6;
  }
  doc.setFontSize(8); doc.setTextColor(90, 90, 90);
  for (const ln of doc.splitTextToSize(`Signed = signed in to signed out, plus time added by hand. Paid = signed minus breaks. Leave = annual leave, sick leave and public holidays added by hand. On site work = time on services started in the FSCF Ireland app (from each service's own work sessions). ${TS_NOTE}`, 182)) { doc.text(ln, M, y); y += 3.8; }
  return doc.output('blob');
}
