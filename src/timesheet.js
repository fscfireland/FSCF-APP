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
import { stampDoc } from './doccontrol.js';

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
// FSCF working week (owner, 01/01/2027): 39 hours paid = 8 h Mon–Thu (8:00–16:45) and 7 h Fri (8:00–15:45), after breaks.
// A day that is short or over by more than 5 minutes (FSCF practice) is flagged for approval. Leave and public holidays count.
export const STD_DAY = { 1: 480, 2: 480, 3: 480, 4: 480, 5: 420 }; // minutes paid, by weekday (0 = Sunday)
export const STD_TOL = 5;
export const STD_NOTE = 'FSCF working week 39 hours: 8:00–16:45 Mon–Thu (8 h paid), 8:00–15:45 Fri (7 h paid), after breaks';
export function dayCheck(d) {
  const want = STD_DAY[d.date.getDay()] || 0;
  const got = Math.round(((d.paid || 0) + (d.leave || 0)) / 60000);
  const diff = got - want;
  if (!want && !got) return null;
  if (Math.abs(diff) <= STD_TOL) return null;
  return { want, got, diff, text: `${diff < 0 ? 'Short' : 'Over'} ${hm(Math.abs(diff) * 60000)} (${hm(got * 60000)} of ${hm(want * 60000)})` };
}
export function weekCheck(sheet) {
  const flags = sheet.days.map((d) => [d, dayCheck(d)]).filter(([, f]) => f);
  const got = Math.round(((sheet.paid || 0) + (sheet.leave || 0)) / 60000);
  return { flags, got, want: 39 * 60, text: `${hm(got * 60000)} of 39:00 paid (incl. leave)` };
}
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

// pair sign-ins with sign-outs (an open sign-in counts to now, or to the end of its day for past days).
// Events the owner deleted by hand are kept with `void` (for the record) and skipped here. Each span knows the event
// that ended it (`endEv`: its sign-out, or the next sign-in when it ended with a Switch), so it can be edited.
function spans(events, now) {
  const out = [];
  let open = null;
  for (const e of [...events].filter((x) => !x.void && (x.ev === 'in' || x.ev === 'out')).sort((a, b) => a.at.localeCompare(b.at))) {
    if (e.ev === 'in') { if (open && day0(open.at).getTime() === day0(e.at).getTime()) out.push({ start: open.at, end: e.at, inEv: open, outEv: null, endEv: e, switched: true }); else if (open) out.push({ start: open.at, end: open.at, inEv: open, outEv: null }); open = e; }
    else if (e.ev === 'out' && open) { out.push({ start: open.at, end: e.at, inEv: open, outEv: e, endEv: e }); open = null; }
  }
  if (open) {
    const eod = addDays(day0(open.at), 1).getTime() - 1;
    out.push({ start: open.at, end: new Date(Math.min(now, eod)).toISOString(), inEv: open, outEv: null, open: true });
  }
  for (const s of out) s.orig = spanOrig(s);
  return out;
}
// changed by hand? Then what was recorded before the first change (owner, 2 Dec 2026: edits stay on the record)
function spanOrig(s) {
  if (s.inEv?.added) return { added: true, by: s.inEv.addedBy || '' };
  const a = s.inEv?.edits?.[0]?.before;
  let b = s.endEv?.edits?.[0]?.before;
  if (b && b.at === s.endEv.at) b = null; // only its type changed (a deleted activity after it), not its time
  const endAdded = !!s.endEv?.added;
  if (!a && !b && !endAdded) return null;
  const was = a || s.inEv;
  const ed = [...(s.inEv?.edits || []), ...(s.endEv?.edits || [])].sort((x, y) => String(y.at).localeCompare(String(x.at)))[0];
  return { start: a ? a.at : s.inEv.at, end: b ? b.at : endAdded ? null : s.endEv?.at || null, label: catLabel(was), by: ed?.by || s.endEv?.addedBy || '', on: ed?.at || '' };
}
export const tsTime = (iso) => new Date(iso).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' });
// "Edited (was 08:30–13:00, Travel)" / "Added by hand"
const byNote = (o) => (o.by ? ` by ${o.by}` : '') + (o.on ? ` on ${new Date(o.on).toLocaleDateString('en-IE', { day: 'numeric', month: 'short' })}` : '');
export const origNote = (o) => (!o ? '' : o.added ? `Added by hand${byNote(o)}` : `Edited${byNote(o)} (was ${tsTime(o.start)}–${o.end ? tsTime(o.end) : 'not signed out'}, ${o.label})`);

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

// the week as a PDF (FSCF title, one block per day with everything under it, week totals)
export async function timesheetPdf(sheet, { jsPDF, capsPdf }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const M = 14; let y = 18;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(194, 103, 44); doc.text('FSCF IRELAND LTD', M, y); y += 7;
  doc.setFontSize(13); doc.setTextColor(30, 30, 30); doc.text('Timesheet', M, y); y += 6;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
  const wk = `${sheet.from.toLocaleDateString('en-IE', { dateStyle: 'medium' })} – ${new Date(sheet.to.getTime() - 1).toLocaleDateString('en-IE', { dateStyle: 'medium' })}`;
  doc.text(`${sheet.who} · week ${wk}`, M, y); y += 6;
  if (sheet.apprText) { doc.setFontSize(9); doc.setTextColor(sheet.approval?.status === 'approved' ? 30 : 160, sheet.approval?.status === 'approved' ? 110 : 90, 40); doc.text(sheet.apprText, M, y); doc.setTextColor(30, 30, 30); doc.setFontSize(10); y += 6; }
  // one block per day: the day as a heading, then every stretch of time, service, break and the day's totals under it
  const dur = (a, b) => hm(Math.max(0, Date.parse(b) - Date.parse(a)));
  const body = [];
  const dayHead = { fillColor: [244, 228, 216], fontStyle: 'bold', textColor: [35, 40, 45] };
  for (const d of sheet.days) {
    body.push([{ content: d.date.toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'long' }), colSpan: 3, styles: dayHead }]);
    const timed = [
      ...d.spans.map((s) => [s.start, `${tm(s.start)}–${s.outEv || s.switched ? tm(s.end) : '(not signed out)'}`, `${catLabel(s.inEv)}${s.orig ? `\n${origNote(s.orig)}` : ''}`, dur(s.start, s.end)]),
      ...d.work.map((w) => [w.start, `${tm(w.start)}–${tm(w.end)}`, `On site work: ${w.site}${w.drawing ? ' › ' + w.drawing : ''} · ${WORK_NAME[w.work] || w.work}`, dur(w.start, w.end)]),
    ].sort((a, b) => a[0].localeCompare(b[0])).map((r) => r.slice(1));
    const rows = [
      ...timed,
      ...d.entries.map((e) => ['Added by hand', `${TS_CATS[e.cat] || 'Other'}${e.note ? ` – ${e.note}` : ''}`, hm((Number(e.mins) || 0) * 60000)]),
    ];
    if (d.brk) rows.push(['', 'Break', `- ${hm(d.brk)}`]);
    if (!rows.length) { body.push(['', { content: 'Not signed in', styles: { textColor: [120, 120, 120] } }, '']); continue; }
    body.push(...rows);
    { const f = dayCheck(d); if (f) body.push(['', { content: 'CHECK: ' + f.text, styles: { textColor: [190, 60, 40], fontStyle: 'bold' } }, '']); }
    body.push(['', { content: `Day total: ${[d.signed ? `signed ${hm(d.signed)}` : '', d.brk ? `breaks ${hm(d.brk)}` : '', d.signed ? `paid ${hm(d.paid)}` : '', d.leave ? `leave ${hm(d.leave)}` : ''].filter(Boolean).join(' · ')}${d.svc ? ` · on site work ${hm(d.svc)}` : ''}`, styles: { fontStyle: 'bold' } }, { content: hm(d.paid + d.leave), styles: { fontStyle: 'bold' } }]);
  }
  doc.autoTable({
    startY: y, margin: { left: M, right: M }, theme: 'grid',
    head: [['Time', 'Activity', 'Hours']], body,
    styles: { fontSize: 8.5, cellPadding: 1.6, valign: 'top' },
    headStyles: { fillColor: [35, 40, 45], textColor: 255 },
    columnStyles: { 0: { cellWidth: 30 }, 2: { cellWidth: 20, halign: 'right' } },
  });
  y = doc.lastAutoTable.finalY + 6;
  if (y > 250) { doc.addPage(); y = 18; }
  doc.autoTable({
    startY: y, margin: { left: M, right: M }, theme: 'grid', tableWidth: 90,
    head: [['Week total', 'Hours']],
    body: [['Paid + leave (39:00 week)', weekCheck(sheet).text.split(' of ')[0]], ['Signed', hm(sheet.signed)], ['Breaks', hm(sheet.brk)], ['Paid', hm(sheet.paid)], ['Leave', hm(sheet.leave)], ['On site work', hm(sheet.svc)]].map((r, i) => (i === 2 ? r.map((c) => ({ content: c, styles: { fontStyle: 'bold' } })) : r)),
    styles: { fontSize: 8.5, cellPadding: 1.4 }, headStyles: { fillColor: [35, 40, 45], textColor: 255 }, columnStyles: { 1: { cellWidth: 20, halign: 'right' } },
  });
  y = doc.lastAutoTable.finalY + 6;
  const catRows = Object.keys(TS_CATS).filter((k) => sheet.cats[k]).map((k) => [TS_CATS[k], hm(sheet.cats[k])]);
  if (catRows.length) {
    if (y > 240) { doc.addPage(); y = 18; }
    doc.autoTable({ startY: y, margin: { left: M, right: M }, theme: 'grid', tableWidth: 90, head: [['Time by activity (before breaks)', 'Hours']], body: catRows.concat([['Breaks deducted', hm(sheet.brk)]]), styles: { fontSize: 8, cellPadding: 1.4 }, headStyles: { fillColor: [35, 40, 45], textColor: 255 }, columnStyles: { 1: { cellWidth: 20, halign: 'right' } } });
    y = doc.lastAutoTable.finalY + 6;
  }
  if (sheet.leaveYear) {
    if (y > 260) { doc.addPage(); y = 18; }
    doc.setFontSize(9); doc.setTextColor(30, 30, 30);
    for (const ln of doc.splitTextToSize(leaveLine(sheet.leaveYear), 182)) { doc.text(ln, M, y); y += 4.2; }
    doc.setFontSize(7); doc.setTextColor(90, 90, 90);
    for (const ln of doc.splitTextToSize(LEAVE_REF, 182)) { doc.text(ln, M, y); y += 3.4; }
    y += 3;
  }
  doc.setFontSize(8); doc.setTextColor(90, 90, 90);
  for (const ln of doc.splitTextToSize(`Signed = signed in to signed out, plus time added by hand. Paid = signed minus breaks. Leave = annual leave, sick leave and public holidays added by hand. On site work = time on services started in the FSCF Ireland Ltd app (from each service's own work sessions). Lines marked Edited or Added by hand were changed by hand in the app; Edited shows what was recorded first. ${TS_NOTE}`, 182)) { doc.text(ln, M, y); y += 3.8; }
  stampDoc(doc, 'oth-ts');
  return doc.output('blob');
}

// Leave counter for one person and year (owner, 29 Dec 2026). A leave entry's hours ÷ 8 = days (8 h = the Add time default).
// Annual leave minimum: Organisation of Working Time Act 1997, s.19(1)(a), 4 working weeks (20 days for a 5-day week) in a leave
// year with at least 1,365 hours worked. Public holidays are a separate entitlement (s.21, Schedule 2). Statutory sick leave:
// Sick Leave Act 2022, s.5 (after 13 weeks' service, medical certificate), 5 days from 1 Jan 2024 (S.I. No. 10 of 2024; no later
// order on the Irish Statute Book, revised to 14 Dec 2026).
export const LEAVE_DEFAULT_DAYS = 20;
export const SICK_STAT_DAYS = 5;
export const LEAVE_REF = 'Annual leave minimum: Organisation of Working Time Act 1997, s.19(1)(a) (4 working weeks). Public holidays are extra (s.21, Schedule 2). Statutory sick leave: Sick Leave Act 2022, s.5, 5 days a year from 1 Jan 2024 (S.I. No. 10 of 2024), after 13 weeks\u2019 service with a medical certificate. A day = 8 hours of leave (FSCF practice).';
export function leaveYear(events, who, year, allow, todayIso) {
  const y = String(year);
  const rows = events.filter((e) => e.kind === 'time' && e.ev === 'entry' && !e.void && e.who === who && String(e.date || '').startsWith(y));
  const days = (cat, past) => rows.filter((e) => e.cat === cat && (past ? e.date <= todayIso : e.date > todayIso)).reduce((a, e) => a + (Number(e.mins) || 0) / 480, 0);
  const r = (x) => Math.round(x * 10) / 10;
  const a = Number(allow) >= 0 && allow !== '' && allow != null ? Number(allow) : LEAVE_DEFAULT_DAYS;
  const out = { year: y, allow: a, annualTaken: r(days('annual', true)), annualBooked: r(days('annual', false)), sickTaken: r(days('sick', true)) + r(days('sick', false)), bankTaken: r(days('bank', true)), bankBooked: r(days('bank', false)) };
  out.left = r(a - out.annualTaken - out.annualBooked);
  out.nextBank = rows.filter((e) => e.cat === 'bank' && e.date > todayIso).map((e) => e.date).sort()[0] || '';
  return out;
}
export function leaveLine(l) {
  const d = (x) => `${x} day${x === 1 ? '' : 's'}`;
  return `Leave ${l.year}: annual leave ${d(l.allow)}, taken ${d(l.annualTaken)}, booked ${d(l.annualBooked)}, left ${d(l.left)}. Sick days ${d(l.sickTaken)} (statutory ${SICK_STAT_DAYS}). Public holidays ${d(l.bankTaken + l.bankBooked)}.`;
}
