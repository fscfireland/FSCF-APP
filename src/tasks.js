// Schedule › Tasks (owner, 23 Dec 2026: "build the calendar and tasks in the Schedule … if I tick on my app it
// completes in Google Tasks"). A task is a settings row (syncs per record between devices):
//   { id 'task-<uid>', kind 'task', title, notes, due 'YYYY-MM-DD' | '', done, doneAt, doneBy, projectId, site,
//     gid (Google task id), glist (Google task list id), glistName, gUpd (Google's "updated" at the last sync),
//     gDirty (changed in the app since the last sync), gone (deleted in the app, waiting to be deleted in Google) }
// Google Tasks is reached only on the web address with Google sign-in (Claude has no Google Tasks connector), so
// changes made in the Claude app go to Google the next time the app is opened on the web address and signed in.

import * as db from './db.js';

export const isTask = (x) => x && x.kind === 'task' && !x.deleted;
export const liveTasks = (rows) => rows.filter((x) => isTask(x) && !x.gone);

export async function allTasks() {
  await dedupeTasks();
  return liveTasks(await db.all('settings'));
}

// One record per Google task on every device (owner, 23 Dec 2026: "my tasks seem to be duplicated"): a task that came
// from Google gets an id made from its Google id, so the phone and the laptop make the SAME record and the online sync
// merges them. Older copies (each device made its own record) are merged here: the newest change is kept, the others
// are deleted (the deletion syncs too). Tasks with the same title and date made in the app on two devices are left alone.
const gidKey = (gid) => 'task-g-' + String(gid).replace(/[^A-Za-z0-9_-]/g, '');
let deduping = null;
export function dedupeTasks() {
  if (deduping) return deduping;
  deduping = (async () => {
    const by = new Map();
    for (const t of (await db.all('settings')).filter(isTask)) if (t.gid) by.set(t.gid, [...(by.get(t.gid) || []), t]);
    let n = 0;
    for (const [, list] of by) {
      if (list.length < 2) continue;
      list.sort((a, b) => Date.parse(b.updatedAt || 0) - Date.parse(a.updatedAt || 0) || (a.id.startsWith('task-g-') ? -1 : 1));
      for (const x of list.slice(1)) { await db.remove('settings', x.id); n++; }
    }
    return n;
  })().finally(() => { deduping = null; });
  return deduping;
}

// a change made in the app: marked so the next sync sends it to Google
export async function saveTask(t) {
  return db.put('settings', { ...t, id: t.id || 'task-' + db.uid(), kind: 'task', gDirty: true });
}
export async function tickTask(t, done, who = '') {
  return saveTask({ ...t, done: !!done, doneAt: done ? new Date().toISOString() : '', doneBy: done ? who : '' });
}
export async function deleteTask(t) {
  if (t.gid) return saveTask({ ...t, gone: true }); // Google copy deleted at the next sync, then the record goes
  return db.remove('settings', t.id);
}

const dueOf = (g) => (g.due ? String(g.due).slice(0, 10) : '');
const toGoogle = (t) => ({
  title: t.title || '(no title)',
  notes: t.notes || '',
  due: t.due ? t.due + 'T00:00:00.000Z' : null,
  status: t.done ? 'completed' : 'needsAction',
  ...(t.done ? {} : { completed: null }),
});
const fromGoogle = (g, list) => ({
  title: g.title || '', notes: g.notes || '', due: dueOf(g),
  done: g.status === 'completed', doneAt: g.completed || '',
  gid: g.id, glist: list.id, glistName: list.title || '', gUpd: g.updated || '',
});

// Two-way sync with Google Tasks. Newer change wins when both sides changed.
// api = gTasksApi from google.js (or a stand-in in tests). Returns counts for the screen.
export async function syncGoogleTasks(api) {
  const res = { pulled: 0, pushed: 0, added: 0, removed: 0 };
  const lists = await api.lists();
  if (!lists.length) return res;
  await dedupeTasks();
  const gAll = new Map(); // every Google task read this time, per list (to link instead of adding a second copy)
  const rows = (await db.all('settings')).filter(isTask).filter((t) => !t.byUid); // tasks given to / made by operatives stay in the app
  const byGid = new Map(rows.filter((t) => t.gid).map((t) => [t.gid, t]));
  const seen = new Set();
  for (const list of lists) {
    const gl = await api.tasks(list.id);
    gAll.set(list.id, gl);
    for (const g of gl) {
      seen.add(g.id);
      const loc = byGid.get(g.id);
      if (g.deleted) {
        if (loc) { await db.remove('settings', loc.id); res.removed++; }
        continue;
      }
      if (!loc) {
        if (g.hidden && g.status === 'completed' && !g.title) continue;
        await db.put('settings', { id: gidKey(g.id), kind: 'task', ...fromGoogle(g, list), gDirty: false });
        res.added++;
        continue;
      }
      if (loc.gone) { await api.remove(list.id, g.id); await db.remove('settings', loc.id); res.removed++; continue; }
      const gChanged = (g.updated || '') !== (loc.gUpd || '');
      const newerHere = !gChanged || Date.parse(loc.updatedAt || 0) >= Date.parse(g.updated || 0);
      if (loc.gDirty && newerHere) {
        const r = await api.patch(list.id, g.id, toGoogle(loc));
        await db.put('settings', { ...loc, glist: list.id, glistName: list.title || '', gUpd: r.updated || g.updated, gDirty: false });
        res.pushed++;
      } else if (gChanged || loc.gDirty) {
        await db.put('settings', { ...loc, ...fromGoogle(g, list), gDirty: false });
        res.pulled++;
      }
    }
  }
  // made in the app: into the list it came from, else the first (Google's default) list
  for (const t of rows) {
    if (t.gid && seen.has(t.gid)) continue;
    if (t.gone) { if (t.gid) await api.remove(t.glist || lists[0].id, t.gid); await db.remove('settings', t.id); res.removed++; continue; }
    if (t.gid) continue; // its list was not readable this time: leave it
    const list = lists.find((l) => l.id === t.glist) || lists[0];
    // the same task already in Google and not linked to any record here (e.g. sent from the other device just now): link it
    const linked = new Set((await db.all('settings')).filter(isTask).map((x) => x.gid).filter(Boolean));
    const same = (gAll.get(list.id) || []).find((g) => !g.deleted && !linked.has(g.id) && (g.title || '').trim().toLowerCase() === (t.title || '').trim().toLowerCase() && dueOf(g) === (t.due || ''));
    if (same) { await db.put('settings', { ...t, gid: same.id, glist: list.id, glistName: list.title || '', gUpd: same.updated || '', gDirty: true }); res.pushed++; continue; }
    const r = await api.insert(list.id, toGoogle(t));
    await db.put('settings', { ...t, gid: r.id, glist: list.id, glistName: list.title || '', gUpd: r.updated || '', gDirty: false });
    res.pushed++;
  }
  return res;
}
