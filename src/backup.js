// Backup and restore. Until cloud sync is switched on, data lives only on
// this phone, so a backup file is the safety net. Photos and plans are
// included, so the file can be large.

import * as db from './db.js';
import { googleHere, googleRoute } from './google.js';
import { mergeCustomers } from './customers.js';
import { blobToBase64, base64ToBlob, saveFile, safeName } from './files.js';

const FORMAT = 'fscf-doors-backup';

async function serialise(rec) {
  const out = { ...rec };
  for (const k of ['blob', 'thumb', 'marked']) {
    if (rec[k] instanceof Blob) out[k] = { $blob: await blobToBase64(rec[k]), type: rec[k].type };
  }
  return out;
}

function deserialise(rec) {
  const out = { ...rec };
  for (const k of ['blob', 'thumb', 'marked']) {
    if (rec[k]?.$blob) out[k] = base64ToBlob(rec[k].$blob, rec[k].type ?? '');
  }
  return out;
}

async function collectBackup(projects, { library = false } = {}) {
  const data = { format: FORMAT, version: 1, exportedAt: new Date().toISOString(), projects: [], plans: [], doors: [], photos: [], files: [] };
  let videosLeftOut = 0;
  for (const p of projects) {
    data.projects.push(p);
    for (const store of ['plans', 'doors', 'photos', 'files']) {
      for (const r of await db.byIndex(store, 'projectId', p.id)) {
        // Videos can be hundreds of MB: too big for a backup file built on a phone
        if ((store === 'photos' && r.kind === 'video') || (store === 'files' && r.size > 50 * 1048576)) {
          videosLeftOut++;
          continue;
        }
        data[store].push(await serialise(r));
      }
    }
  }
  if (library) {
    for (const r of await db.byIndex('files', 'projectId', 'library')) {
      if (r.size > 50 * 1048576) { videosLeftOut++; continue; }
      data.files.push(await serialise(r));
    }
  }
  if (library) data.quotes = await db.all('quotes'); // quotes & invoices made in the app
  data.settings = await db.all('settings');
  return { data, videosLeftOut };
}

export async function backupProjects(projects, { library = false } = {}) {
  const { file, videosLeftOut } = await backupFile(projects, { library });
  const result = await saveFile(file.name, file);
  return { result, videosLeftOut };
}
// the backup as one File (for saving, or for the phone's share sheet → Drive)
export async function backupFile(projects, { library = false } = {}) {
  const { data, videosLeftOut } = await collectBackup(projects, { library });
  const name = projects.length === 1 ? safeName(projects[0].site || projects[0].client) : 'all-projects';
  const file = new File([JSON.stringify(data)], `FSCF_backup_${name}_${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' });
  return { file, videosLeftOut };
}
// Can this phone hand a file to another app (Google Drive) through the share sheet?
export const canShareFile = (file) => { try { return !!navigator.canShare?.({ files: [file] }); } catch { return false; } };

// Split one backup into files small enough to send (each part is a complete,
// restorable backup file; restoring all the parts puts everything back).
function splitBackup(data, limit) {
  const parts = [];
  // every part carries the settings (timesheets, stock, lists…) and quotes, so restoring any one part brings them back
  // (owner, 18 Dec 2026: a later part on its own had no timesheet times); restoring them twice is harmless (merge)
  const extra = JSON.stringify(data.settings || []).length + JSON.stringify(data.quotes || []).length;
  const blank = () => ({ format: data.format, version: data.version, exportedAt: data.exportedAt, projects: [], plans: [], doors: [], photos: [], files: [], settings: data.settings, quotes: data.quotes, size: extra });
  let cur = blank();
  for (const store of ['projects', 'plans', 'doors', 'photos', 'files']) {
    for (const r of data[store]) {
      const n = JSON.stringify(r).length;
      if (cur.size + n > limit && cur.size > extra) {
        parts.push(cur);
        cur = blank();
      }
      cur[store].push(r);
      cur.size += n;
    }
  }
  parts.push(cur);
  return parts.map((p, i) => {
    const { size, ...rest } = p;
    return { ...rest, part: i + 1, parts: parts.length };
  });
}

// Back up straight into the viewer's Google Drive through their Google Drive
// connector (only inside the Claude app / claude.ai). Returns null when that
// route isn't available here, so the caller can save a file instead.
const DRIVE = 'Google Drive';
const FOLDER = '16 FSCF IRELAND APP BACKUPS';
// the folder in FSCF Ireland Ltd's Google Drive that every device backs up to
const DRIVE_FOLDER_ID = '1NOIIZ0iNsIFQB8zUYQeGTtOCWubN2w7H';
// Can this view reach Google Drive? { mcp } when it can, else { reason }
export async function driveStatus() {
  // on the web address: Google sign-in (google.js) instead of Claude's connector
  if (googleHere() && (!window.claude?.use || !(await window.claude.use('mcp').catch(() => null)))) {
    const g = googleRoute();
    return g ? { mcp: g } : { reason: 'google' };
  }
  if (!window.claude?.use) return { reason: 'outside' };
  let mcp = null;
  try {
    mcp = await window.claude.use('mcp');
  } catch {
    /* not served */
  }
  if (!mcp) return { reason: 'noview' };
  let lt;
  try {
    lt = await mcp.listTools();
  } catch (e) {
    return { reason: e?.code || 'error' };
  }
  if (!lt?.servers?.some((x) => x.server === DRIVE && (x.tools?.length || x.authStatus === 'unknown'))) return { reason: 'notconnected' };
  if (!lt.fileArgs) return { reason: 'nofiles' };
  return { mcp };
}
export const DRIVE_REASONS = {
  outside: 'The app on its web address cannot upload to Google Drive by itself (that link only works inside Claude). Use Send to Google Drive: your phone asks which app, pick Drive and the folder 16 FSCF IRELAND APP BACKUPS. Your sites are also kept online by Sync.',
  noview: 'Google Drive cannot be reached from the app in this browser or Claude app. Open the app in the Claude app (or claude.ai in Chrome), signed in to your account.',
  notconnected: 'Google Drive is not connected to your Claude account on this device. Connect it in Claude: Settings › Connectors › Google Drive, then reopen the app.',
  nofiles: 'This version of the Claude app cannot send files to Drive yet. Update the Claude app from the Play Store, or open the app at claude.ai in Chrome.',
  error: 'Google Drive did not answer. Check you have signal and try again.',
  google: 'You are not signed in to Google on this device (the sign-in lasts about an hour). Tap Sign in with Google and back up, and pick f.s.c.f.ireland@gmail.com, the account that owns the backup folder.',
};
export async function driveAvailable() {
  return (await driveStatus()).mcp || null;
}

// one file into a Drive folder (inside the Claude app only). Returns { id } or { unavailable: reason }.
export async function fileToDrive(blob, title, folderId, type = blob.type || 'application/pdf') {
  const st = await driveStatus();
  if (!st.mcp) return { unavailable: st.reason };
  const r = await st.mcp.callTool(DRIVE, 'create_file', { title, parentId: folderId, contentMimeType: type, disableConversionToGoogleType: true, base64Content: { $file: { data: blob, name: title, type } } });
  return { id: r?.payload?.id || '' };
}

export async function backupToDrive(projects, { library = false, folderId = '', onProgress = () => {} } = {}) {
  const st = await driveStatus();
  if (!st.mcp) return { unavailable: st.reason };
  const mcp = st.mcp;
  onProgress('Gathering your sites, drawings, photos and files…');
  // v0.135.4 (owner's phone went "Aw, Snap" while idle = the daily backup ran out of memory): the backup is no longer
  // built whole in memory. Records are read and turned into text one at a time, and each part (up to 12 MB) is sent to
  // Drive and dropped before the next is made, so only one part is ever held.
  const LIMIT = 12 * 1048576;
  let videosLeftOut = 0;
  const settings = await db.all('settings');
  const quotes = library ? await db.all('quotes') : undefined;
  const extra = JSON.stringify(settings).length + (quotes ? JSON.stringify(quotes).length : 0);
  const exportedAt = new Date().toISOString();
  const blank = () => ({ format: FORMAT, version: 1, exportedAt, projects: [], plans: [], doors: [], photos: [], files: [], settings, quotes, size: extra });
  async function* records() {
    for (const p of projects) {
      yield ['projects', p];
      for (const store of ['plans', 'doors', 'photos', 'files']) {
        for (const r of await db.byIndex(store, 'projectId', p.id)) {
          if ((store === 'photos' && r.kind === 'video') || (store === 'files' && r.size > 50 * 1048576)) { videosLeftOut++; continue; }
          yield [store, r];
        }
      }
    }
    if (library) {
      for (const r of await db.byIndex('files', 'projectId', 'library')) {
        if (r.size > 50 * 1048576) { videosLeftOut++; continue; }
        yield ['files', r];
      }
    }
  }
  const stamp = new Date().toISOString().slice(0, 16).replace('T', '_').replace(':', '-');
  const name = projects.length === 1 ? safeName(projects[0].site || projects[0].client) : 'all-sites';
  const newFolder = async () => {
    const r = await mcp.callTool(DRIVE, 'create_file', { title: FOLDER, contentMimeType: 'application/vnd.google-apps.folder' });
    const id = r?.payload?.id;
    if (!id) throw new Error('Could not make the backup folder in Google Drive.');
    return id;
  };
  // every phone and tablet backs up to the same Drive folder; a new one is
  // made only if that folder has been deleted
  let folder = DRIVE_FOLDER_ID || folderId || (await newFolder());
  let first = null;
  let i = 0;
  const sendPart = async (cur, last) => {
    const { size, ...part } = cur;
    part.part = i + 1;
    const title = `FSCF_backup_${name}_${stamp}${last && i === 0 ? '' : `_part${i + 1}`}.json`;
    onProgress(`Sending part ${i + 1} to Google Drive…`);
    const blob = new Blob([JSON.stringify(part)], { type: 'application/json' });
    const send = (parentId) => mcp.callTool(DRIVE, 'create_file', {
      title,
      parentId,
      contentMimeType: 'application/json',
      disableConversionToGoogleType: true,
      base64Content: { $file: { data: blob, name: title, type: 'application/json' } },
    });
    let r;
    try {
      r = await send(folder);
    } catch (e) {
      // the folder was deleted or moved: make a new one and try once more
      if (i === 0 && e?.code === 'tool_error' && mcp.google && (e.status === 404 || e.status === 403)) {
        // signed in to Google with an account that can't see the backup folder (e.g. a personal Gmail)
        throw Object.assign(new Error('The Google account you signed in with cannot open the 16 FSCF IRELAND APP BACKUPS folder. Settings › Google › Sign out of Google, then Sign in with Google and pick f.s.c.f.ireland@gmail.com (the account that owns the folder).'), { code: 'google_signin' });
      }
      if (i === 0 && e?.code === 'tool_error') {
        folder = await newFolder();
        r = await send(folder);
      } else throw e;
    }
    first ||= r?.payload;
    i++;
  };
  let cur = blank();
  for await (const [store, rec] of records()) {
    const r = await serialise(rec);
    const n = JSON.stringify(r).length;
    if (cur.size + n > LIMIT && cur.size > extra) { await sendPart(cur, false); cur = blank(); }
    cur[store].push(r);
    cur.size += n;
  }
  await sendPart(cur, true);
  return { parts: i, videosLeftOut, folderId: folder, folderUrl: `https://drive.google.com/drive/folders/${folder}` };
}

// Plain-language message for a Drive backup that failed
export function driveError(e) {
  const c = e?.code;
  if (c === 'google_signin') return e.message;
  if (c === 'not_in_manifest' || c === 'approval_required') return 'Google Drive was not allowed for the app. Tap Back up again and choose Allow.';
  if (c === 'server_not_connected' || c === 'needs_reauth' || c === 'selection_required') return 'Connect Google Drive in claude.ai Settings › Connectors, then try again.';
  if (c === 'bad_request') return 'That backup part was too large to send. Use "Save a backup file" in the box that comes up instead.';
  return 'Google Drive backup failed: ' + (e?.message || 'unknown error');
}

// Restoring merges the backup into what is already on this device (owner, 27 Nov 2026):
// for each record the newer copy wins (a newer deletion here stays deleted), nothing
// newer on this device is overwritten, and settings are merged key by key.
export async function restoreBackup(file) {
  const data = JSON.parse(await file.text());
  if (data.format !== FORMAT) throw new Error('This file is not an FSCF Ireland Ltd app backup.');
  let n = 0;
  // a device with no sites of its own yet takes the backup's settings (its own are only defaults)
  const fresh = !(await db.all('projects')).some((p) => !p.demo);
  const newer = (a, b) => (a?.updatedAt || '') > (b?.updatedAt || '');
  for (const store of ['projects', 'plans', 'doors', 'photos', 'files', 'quotes']) {
    for (const r0 of data[store] || []) {
      const here = await db.getRaw(store, r0.id);
      if (here && !newer(r0, here)) continue; // this device has the same or a newer copy
      await db.putRaw(store, deserialise(r0));
      if (store === 'projects') n++;
    }
  }
  restoreBackup.times = restoreBackup.times || 0;
  for (const s of data.settings || []) {
    const here = await db.getRaw('settings', s.id);
    if (!here) { await db.putRaw('settings', s); if (s.kind === 'time' && !s.deleted) restoreBackup.times++; continue; }
    await db.putRaw('settings', mergeSetting(here, s, fresh));
  }
  return n;
}

// Two copies of one settings record: maps are joined, the customer list is merged
// customer by customer, and for anything else the newer copy wins.
export function mergeSetting(here, there, preferThere = false) {
  const win = preferThere || (there.updatedAt || '') > (here.updatedAt || '') ? there : here;
  const lose = win === here ? there : here;
  const out = { ...lose, ...win };
  if (here.id === 'lists') {
    // each setting keeps the copy changed most recently (saveLists stamps _keyAt per key), so two devices that
    // changed different settings both keep their change
    const ha = here._keyAt || {}; const ta = there._keyAt || {};
    // a fresh device (preferThere) takes the other copy whole: its own settings are only defaults
    if (!preferThere) for (const k of new Set([...Object.keys(ha), ...Object.keys(ta)])) {
      const pick = (ta[k] || '') > (ha[k] || '') ? there : (ha[k] || '') > (ta[k] || '') ? here : win;
      if (k in pick) out[k] = pick[k]; else delete out[k];
    }
    out._keyAt = { ...ha };
    for (const [k, t] of Object.entries(ta)) if (t > (out._keyAt[k] || '')) out._keyAt[k] = t;
    out.customers = mergeCustomers(here.customers || [], there.customers || []);
    out.gmailContacts = { ...(lose.gmailContacts || {}), ...(win.gmailContacts || {}) };
    for (const k of ['libFolders', 'workTypes', 'categories']) if (here[k] || there[k]) out[k] = [...new Set([...(win[k] || []), ...(lose[k] || [])])];
  }
  for (const k of ['marks', 'names']) if (here[k] || there[k]) out[k] = { ...(lose[k] || {}), ...(win[k] || {}) }; // bizMarks / bizNames
  out.updatedAt = win.updatedAt;
  return out;
}

// One Drive file's bytes (inside the Claude app only, Google Drive connector download_file_content). The connector sends the
// file as a base64 block beside a small JSON note, so every block is searched for the bytes. Returns { blob } or
// { unavailable: reason }; throws when Drive answers without the file (e.g. too big to send).
export async function driveDownload(fileId) {
  const st = await driveStatus();
  if (!st.mcp) return { unavailable: st.reason };
  const r = await st.mcp.callTool(DRIVE, 'download_file_content', { fileId });
  if (r?.blob) return { blob: r.blob, title: r.payload?.title || '' }; // web address (Google sign-in)
  const blocks = [...(r?.content || [])];
  const meta = r?.payload && typeof r.payload === 'object' ? r.payload : {};
  let b64 = '', type = meta.mimeType || '';
  for (const b of blocks) {
    const cand = b?.resource?.blob || b?.blob || (b?.type !== 'text' ? b?.data : '') || '';
    if (typeof cand === 'string' && cand.length > b64.length) { b64 = cand; type = b?.resource?.mimeType || b?.mimeType || type; }
  }
  if (!b64 && typeof meta.content === 'string' && meta.content.length > 200 && /^[A-Za-z0-9+/=\s]+$/.test(meta.content)) b64 = meta.content;
  if (!b64) throw new Error('Google Drive did not send the file (it may be too big to send through Claude).');
  const bin = atob(b64.replace(/\s+/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { blob: new Blob([bytes], { type: type || 'application/pdf' }), title: meta.title || '' };
}
