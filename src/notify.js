// Phone notifications (owner, 24 Dec 2026: "can this app be connected to my Samsung watch" → "notifications yes").
// No server: each time the app runs it works out a PLAN of reminders for the next 30 days (van check each morning,
// ladder checks, van dates, tasks, inspections due, backup) and keeps it in the browser's cache, where the service
// worker can read it. Reminders are shown (1) while the app is open or in the background, every minute, and (2) when the
// app is closed, when Chrome wakes the installed app for a "periodic background sync" (Chrome on Android decides how
// often, roughly once or twice a day: times are not exact). A Samsung watch shows them like any other phone notification.
// Every reminder is shown once (its key is remembered). The times of day are FSCF practice (owner can change later).
export const NOTIF_CACHE = 'fscf-notif';
export const NOTIF_KINDS = {
  van: 'Van checks and van dates (CVRT / NCT, tax, insurance, service)',
  ladder: 'Ladder checks',
  task: 'Tasks due (Schedule › Tasks)',
  insp: 'Inspections due (doors whose next inspection date has come)',
  backup: 'Backup to Google Drive not done for 3 days',
};
export const notifSupported = () => typeof Notification !== 'undefined' && 'serviceWorker' in navigator && window.top === window.self;
export const notifOn = () => notifSupported() && Notification.permission === 'granted';

const at = (day, hh, mm = 0) => { const d = new Date(day + 'T00:00:00'); d.setHours(hh, mm, 0, 0); return d.getTime(); };
const addDays = (day, n) => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const localDay = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fmt = (day) => new Date(day + 'T12:00:00').toLocaleDateString('en-IE', { day: 'numeric', month: 'short' });

// d = { vehicles: [{v, st}], vdates: [{v, k, label, date}], vkm: [{v, w}], ladders: [{l, st, next}], tasks, doorsDue: [{site, projectId, date, n}], lastDrive, owner }
export function buildPlan(d, kinds, now = Date.now()) {
  const today = localDay(now);
  const out = [];
  const add = (kind, key, t, title, body, go) => { if (kinds[kind] !== false) out.push({ key, t: Math.max(t, 0), title, body, go }); };
  for (const { v, st } of d.vehicles || []) {
    if (st === 'retired') continue;
    if (st === 'out') add('van', `van-out-${v.id}-${today}`, at(today, 7, 30), `${v.reg}: DO NOT DRIVE`, 'The last van check failed. Get it fixed before use.', 'hs');
    // the daily walk-around check, every morning for the next 14 days (the plan is made again whenever the app opens)
    for (let i = st === 'due' || st === 'new' ? 0 : 1; i < 14; i++) {
      const day = addDays(today, i);
      add('van', `van-${v.id}-${day}`, at(day, 7, 30), `Van check: ${v.reg}`, 'Daily walk-around check before the first journey.', 'hs');
    }
  }
  for (const x of d.vdates || []) {
    for (const back of [30, 7, 0]) {
      const day = addDays(x.date, -back);
      if (day < addDays(today, -1)) continue;
      add('van', `vd-${x.v.id}-${x.k}-${x.date}-${back}`, at(day, 9), `${x.v.reg}: ${x.label}`, back ? `Due ${fmt(x.date)} (in ${back} days).` : `Due today (${fmt(x.date)}).`, 'hs');
    }
  }
  // service by kilometres: once a day at 9:00 while within the warning distance, again each time the km left drops a 500 km band
  for (const { v, w } of d.vkm || []) {
    const band = w.left <= 0 ? 'over' : Math.ceil(w.left / 500);
    add('van', `vkm-${v.id}-${w.due}-${band}-${today}`, at(today, 9), `${v.reg}: service due`, w.left <= 0 ? `Overdue: due at ${w.due.toLocaleString('en-IE')} km, now ${w.km.toLocaleString('en-IE')} km.` : `Due at ${w.due.toLocaleString('en-IE')} km (${w.left.toLocaleString('en-IE')} km to go).`, 'hs');
  }
  for (const { l, st, next } of d.ladders || []) {
    if (st === 'retired' || st === 'out') continue;
    const day = st === 'new' ? today : next < today ? today : next;
    add('ladder', `lad-${l.id}-${day}`, at(day, 7, 30), `Ladder check: ${l.ref}`, st === 'new' ? 'Not checked yet.' : next < today ? `Overdue (was due ${fmt(next)}).` : `Due ${fmt(next)}.`, 'hs');
  }
  for (const t of d.tasks || []) {
    if (t.done || !t.due) continue;
    const day = t.due < today ? today : t.due;
    add('task', `task-${t.id}-${t.due}`, at(day, 8), `Task: ${t.title || 'Task'}`, t.due < today ? `Overdue (was due ${fmt(t.due)}).` : t.site ? t.site : 'Due today.', 'tasks');
  }
  for (const x of d.doorsDue || []) {
    const day = x.date < today ? today : x.date;
    add('insp', `insp-${x.projectId}-${x.date}`, at(day, 8, 30), `Inspection due: ${x.site}`, `${x.n} door${x.n === 1 ? '' : 's'} due ${x.date < today ? `since ${fmt(x.date)}` : 'today'}.`, 'sched');
  }
  if (d.owner) {
    const last = d.lastDrive ? localDay(Date.parse(d.lastDrive)) : '';
    const day = last ? addDays(last, 3) : today;
    add('backup', `bk-${last || 'never'}-${day < today ? today : day}`, at(day < today ? today : day, 9), 'Backup not done', last ? `Last Google Drive backup ${fmt(last)}. Tap Backup on Home.` : 'Nothing backed up to Google Drive from this device yet.', 'home');
  }
  return out.filter((x) => x.t < now + 31 * 864e5).sort((a, b) => a.t - b.t);
}

async function cacheJson(c, path, val) {
  if (val === undefined) { const r = await c.match(path); return r ? r.json() : null; }
  await c.put(path, new Response(JSON.stringify(val), { headers: { 'content-type': 'application/json' } }));
  return val;
}
export async function savePlan(plan) {
  if (!('caches' in window)) return;
  const c = await caches.open(NOTIF_CACHE);
  await cacheJson(c, './__notif/plan', { at: Date.now(), plan });
}
// show every reminder whose time has come and that has not been shown (same logic as in sw.js)
export async function fireDue() {
  if (!notifOn()) return 0;
  const reg = await navigator.serviceWorker.ready;
  const c = await caches.open(NOTIF_CACHE);
  const p = (await cacheJson(c, './__notif/plan')) || { plan: [] };
  const seen = (await cacheJson(c, './__notif/seen')) || {};
  const now = Date.now();
  let n = 0;
  for (const x of p.plan) {
    if (x.t > now || seen[x.key]) continue;
    if (now - x.t > 3 * 864e5) { seen[x.key] = now; continue; } // too old to be useful
    await reg.showNotification(x.title, { body: x.body, tag: x.key, icon: 'fscf-icon-192.png', badge: 'fscf-icon-192.png', data: { go: x.go } });
    seen[x.key] = now; n++;
  }
  for (const k of Object.keys(seen)) if (now - seen[k] > 40 * 864e5) delete seen[k];
  await cacheJson(c, './__notif/seen', seen);
  return n;
}
export async function testNotif() {
  const reg = await navigator.serviceWorker.ready;
  await reg.showNotification('FSCF Ireland Ltd', { body: 'Notifications are working. If your Samsung watch is paired, this shows there too.', tag: 'test', icon: 'fscf-icon-192.png', badge: 'fscf-icon-192.png', data: { go: 'home' } });
}
// ask Chrome to wake the installed app now and then (Chrome on Android, installed app only)
export async function registerPeriodic() {
  try {
    const reg = await navigator.serviceWorker.ready;
    if (!reg.periodicSync) return 'none';
    const st = await navigator.permissions.query({ name: 'periodic-background-sync' }).catch(() => null);
    if (st && st.state !== 'granted') return 'notinstalled';
    await reg.periodicSync.register('fscf-notif', { minInterval: 6 * 3600e3 });
    return 'ok';
  } catch { return 'none'; }
}
