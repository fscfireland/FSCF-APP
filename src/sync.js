// Online sync with the owner's Supabase project (owner, 29 Nov 2026).
//
// Every store the app keeps on the device (projects, plans, doors, photos, files, quotes, settings) is pushed to its
// table as { id, project_id, data, deleted, updated_at } and pulled back on the other devices. The rules from CLAUDE.md
// "Several devices": merge, never overwrite. Per record the newer updatedAt wins, here and in the database (the
// keep_newer trigger ignores an older copy); deletes travel as tombstones; settings that changed on both sides are
// merged key by key (mergeSetting). Photos, drawings and PDFs (any Blob in a record) go to the private storage bucket
// `media` and come back as Blobs.
//
// Sign-in is email + password (Supabase Auth). The session and the last-pull marks are kept per device in the
// local-only settings record `sync-device`, which is never synced.
//
// The publishable key is public by design (Row Level Security does the protecting). Never put the secret key here.

import * as db from './db.js';
import { mergeSetting } from './backup.js';

export const SB_URL = 'https://zjvgssnjkosqgsixnisn.supabase.co';
export const SB_KEY = 'sb_publishable_Xvbw70HMRjPQzZswxUlsEg_f1Rln6DL';
const STORES = ['projects', 'plans', 'doors', 'photos', 'files', 'quotes', 'settings'];
const LOCAL_ID = 'sync-device';
const BATCH = 50;
// Kept on each device only: the Anthropic API key (operatives can read synced settings).
const PRIVATE_KEYS = ['aiKey'];

let dev = null; // { id, kind, session, lastPull: {store: iso}, lastSync, role }
async function device() {
  if (!dev) dev = (await db.getRaw('settings', LOCAL_ID)) || { id: LOCAL_ID, kind: 'local', lastPull: {} };
  return dev;
}
async function saveDevice(patch) {
  dev = { ...(await device()), ...patch };
  await db.putRaw('settings', dev); // putRaw: no dirty flag, never pushed
  return dev;
}
const iso = (t) => new Date(t).toISOString();

// ---------- HTTP ----------
export class SyncError extends Error {}
async function http(path, { method = 'GET', body, headers = {}, auth = true, raw = false } = {}) {
  const h = { apikey: SB_KEY, ...headers };
  if (auth) {
    const s = await freshSession();
    if (!s) throw new SyncError('Not signed in');
    h.Authorization = `Bearer ${s.access_token}`;
  }
  if (body !== undefined && !(body instanceof Blob) && !h['Content-Type']) h['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(SB_URL + path, { method, headers: h, body: body === undefined ? undefined : body instanceof Blob ? body : JSON.stringify(body, (k, v) => (typeof v === 'string' ? v.replace(/\u0000/g, '') : v)) });
  } catch {
    throw new SyncError("Can't reach the online database from here. Check the signal, or open the app from its own web address (inside the Claude app it can't go online).");
  }
  if (!res.ok) {
    let msg = `${res.status}`;
    try { const j = await res.json(); msg = j.msg || j.message || j.error_description || j.error || msg; } catch { /* not JSON */ }
    throw new SyncError(msg);
  }
  if (raw) return res;
  const t = await res.text();
  return t ? JSON.parse(t) : null;
}

// ---------- sign-in ----------
function keep(s) {
  return { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600), user: { id: s.user?.id, email: s.user?.email } };
}
async function freshSession() {
  const d = await device();
  const s = d.session;
  if (!s) return null;
  if (s.expires_at - 60 > Date.now() / 1000) return s;
  try {
    const n = await http('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh_token }, auth: false });
    return (await saveDevice({ session: keep(n) })).session;
  } catch (err) {
    if (err instanceof SyncError && /invalid|expired|not found/i.test(err.message)) await saveDevice({ session: null });
    throw err;
  }
}
// ---------- two-step sign-in (v0.144.0, owner 26 Dec 2026, roadmap B4) ----------
// Supabase MFA with an authenticator app (TOTP): after the password, a 6-digit code from the app on the person's phone.
// A session that has passed the code carries aal2 in its token; supabase/mfa.sql makes the database refuse anything less
// for an account that has two-step sign-in turned on.
const aalOf = (t) => { try { return JSON.parse(atob(String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).aal || 'aal1'; } catch { return 'aal1'; } };
const verifiedTotp = (u) => (u?.factors || []).filter((f) => f.status === 'verified' && (f.factor_type || 'totp') === 'totp');
let pending = null; // { s: session waiting for its code, factorId }
export class MfaNeeded extends Error { constructor() { super('Enter the 6-digit code from your authenticator app'); this.code = 'mfa'; } }
export async function mfaVerify(code) {
  const p = pending;
  if (!p) throw new SyncError('Sign in again');
  const h = { Authorization: `Bearer ${p.s.access_token}` };
  const ch = await http(`/auth/v1/factors/${p.factorId}/challenge`, { method: 'POST', body: {}, auth: false, headers: h });
  const s2 = await http(`/auth/v1/factors/${p.factorId}/verify`, { method: 'POST', body: { challenge_id: ch.id, code: String(code).replace(/\D/g, '') }, auth: false, headers: h });
  pending = null;
  await saveDevice({ session: keep({ ...s2, user: s2.user || p.s.user }), lastPull: p.keepPull ? (await device()).lastPull : {} });
  return whoAmI();
}
export function mfaCancel() { pending = null; }
// a session already kept (from an emailed link): if its account needs the code, hold it back until the code is given
export async function mfaCheckSaved() {
  const d = await device();
  const s = d.session;
  if (!s || aalOf(s.access_token) === 'aal2') return false;
  const user = await http('/auth/v1/user', { auth: false, headers: { Authorization: `Bearer ${s.access_token}` } });
  const f = verifiedTotp(user);
  if (!f.length) return false;
  pending = { s: { ...s, user }, factorId: f[0].id, keepPull: true };
  await saveDevice({ session: null });
  return true;
}
// { on, factors: [{id, name, at}], aal }
export async function mfaInfo() {
  const s = await freshSession();
  if (!s) return { on: false, factors: [], aal: '' };
  const user = await http('/auth/v1/user');
  const f = verifiedTotp(user);
  return { on: f.length > 0, factors: f.map((x) => ({ id: x.id, name: x.friendly_name || 'Authenticator app', at: x.created_at || '' })), aal: aalOf(s.access_token) };
}
// start setting up a phone: { id, uri, secret, qr }
export async function mfaEnrol(name) {
  const user = await http('/auth/v1/user');
  for (const f of user?.factors || []) if (f.status !== 'verified') { try { await http(`/auth/v1/factors/${f.id}`, { method: 'DELETE' }); } catch { /* left over */ } }
  const r = await http('/auth/v1/factors', { method: 'POST', body: { factor_type: 'totp', friendly_name: name, issuer: 'FSCF Ireland Ltd' } });
  return { id: r.id, uri: r.totp?.uri || '', secret: r.totp?.secret || '', qr: r.totp?.qr_code || '' };
}
// finish setting up: the first code from the app; the session becomes aal2
export async function mfaConfirm(factorId, code) {
  const ch = await http(`/auth/v1/factors/${factorId}/challenge`, { method: 'POST', body: {} });
  const s2 = await http(`/auth/v1/factors/${factorId}/verify`, { method: 'POST', body: { challenge_id: ch.id, code: String(code).replace(/\D/g, '') } });
  const d = await device();
  await saveDevice({ session: keep({ ...s2, user: s2.user || d.session?.user }) });
}
// Finish setting up a factor whose key this device holds (the emergency recovery sheet): works out the code itself.
// A phone or laptop clock that is a little out makes the code wrong, so it also tries the database's own time (read from the
// challenge's expiry, which Supabase sets 300 s ahead) and the 30-second steps either side. codeAt(ms) → '123456'.
export async function mfaConfirmAuto(factorId, codeAt) {
  const tried = new Set(); let last;
  let serverNow = null;
  for (let round = 0; round < 5; round++) {
    const ch = await http(`/auth/v1/factors/${factorId}/challenge`, { method: 'POST', body: {} });
    if (serverNow === null && ch?.expires_at) serverNow = ch.expires_at * 1000 - 300000;
    const times = [Date.now(), serverNow, Date.now() - 30000, Date.now() + 30000, serverNow && serverNow - 30000, serverNow && serverNow + 30000].filter(Boolean);
    let code = null;
    for (const t of times) { const c = await codeAt(t); if (!tried.has(c)) { code = c; break; } }
    if (!code) break;
    tried.add(code);
    try {
      const s2 = await http(`/auth/v1/factors/${factorId}/verify`, { method: 'POST', body: { challenge_id: ch.id, code } });
      const d = await device();
      await saveDevice({ session: keep({ ...s2, user: s2.user || d.session?.user }) });
      return true;
    } catch (err) { last = err; if (!/invalid|code|expired|422|400/i.test(err.message)) throw err; }
  }
  if (last) throw last;
  return false;
}
export async function mfaRemove(factorId) {
  await http(`/auth/v1/factors/${factorId}`, { method: 'DELETE' });
}

export async function signedIn() { return (await device()).session?.user || null; }
export async function signIn(email, password) {
  const s = await http('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password }, auth: false });
  const f = verifiedTotp(s.user);
  if (f.length && aalOf(s.access_token) !== 'aal2') { pending = { s, factorId: f[0].id }; throw new MfaNeeded(); }
  await saveDevice({ session: keep(s), lastPull: {} });
  return whoAmI();
}
// New account: Supabase emails a confirmation link; after clicking it, sign in.
export async function signUp(email, password) {
  const r = await http('/auth/v1/signup', { method: 'POST', body: { email, password }, auth: false });
  if (r?.access_token) { await saveDevice({ session: keep(r), lastPull: {} }); return whoAmI(); }
  return null; // confirmation email sent
}
// Forgot password: Supabase emails a link back to this web address (#access_token=…&type=recovery).
export async function recoverPassword(email) {
  await http('/auth/v1/recover?redirect_to=' + encodeURIComponent(location.origin + '/'), { method: 'POST', body: { email }, auth: false });
}
// the link's part after # → { type, access_token, … } or { error } ; null when it is not a Supabase link
export function authLinkFrom(hash) {
  const p = new URLSearchParams(String(hash || '').replace(/^#/, ''));
  if (p.get('state')) return null; // Google sign-in (google.js)
  if (p.get('error_code') || (p.get('error') && p.get('error_description'))) return { error: p.get('error_description') || p.get('error_code') };
  if (!p.get('access_token') || !p.get('refresh_token')) return null;
  return { type: p.get('type') || '', access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_in: +p.get('expires_in') || 3600, expires_at: +p.get('expires_at') || 0 };
}
// keep the session from an emailed link (password reset or account confirmation)
export async function takeAuthLink(l) {
  const user = await http('/auth/v1/user', { auth: false, headers: { Authorization: `Bearer ${l.access_token}` } });
  await saveDevice({ session: keep({ ...l, user }), lastPull: {} });
  return user;
}
export async function setPassword(password) {
  await http('/auth/v1/user', { method: 'PUT', body: { password } });
}
export async function signOut() {
  try { await http('/auth/v1/logout', { method: 'POST' }); } catch { /* signing out anyway */ }
  await saveDevice({ session: null, role: null });
}
// The signed-in person's role; the very first person becomes the owner (claim_owner in supabase/schema.sql).
export async function whoAmI() {
  let role = await http('/rest/v1/rpc/my_role', { method: 'POST', body: {} });
  if (!role) {
    try { role = await http('/rest/v1/rpc/claim_owner', { method: 'POST', body: {} }); } catch { role = null; }
  }
  await saveDevice({ role: role || null });
  return role || null;
}
// The owner's list of people, and adding / removing an operative (rpc set_person, supabase/schema.sql section 7)
export async function people() {
  return (await http('/rest/v1/app_users?select=user_id,role,name,email,customer_code&order=role')) || [];
}
export async function setPerson(email, role, name = '', code = '') {
  return http('/rest/v1/rpc/set_person', { method: 'POST', body: { p_email: email, p_role: role, p_name: name, p_code: code || null } });
}
// ---------- customer portal (supabase/portal.sql) ----------
export const portalData = async () => (await http('/rest/v1/rpc/portal_data', { method: 'POST', body: {} })) || [];
export async function logActivity(action, { site = '', door = '', detail = '', code = '' } = {}) {
  try { await http('/rest/v1/portal_activity', { method: 'POST', body: { action, site_id: site || null, door_id: door || null, detail: detail || null, customer_code: code || null }, headers: { Prefer: 'return=minimal' } }); } catch { /* the log never blocks the customer */ }
}
export const activity = async () => (await http('/rest/v1/portal_activity?select=*&order=at.desc&limit=300')) || [];
export const storageBlob = (path) => download(path);
// ---------- portal extras (supabase/portal2.sql): fault reports and quote answers ----------
export async function portalRequest(args) {
  const body = Object.fromEntries(Object.entries(args).map(([k, v]) => ['p_' + k, v ?? null]));
  return http('/rest/v1/rpc/portal_request', { method: 'POST', body });
}
export async function uploadPortalPhoto(blob) {
  const s = await freshSession();
  if (!s) throw new SyncError('Not signed in');
  const path = `portal/${s.user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  await upload(path, blob);
  return path;
}
export const portalRequests = async (q = '') => (await http(`/rest/v1/portal_requests?select=*&order=created_at.desc&limit=200${q}`)) || [];
export const updatePortalRequest = (id, patch) => http(`/rest/v1/portal_requests?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: { ...patch, updated_at: new Date().toISOString() }, headers: { Prefer: 'return=minimal' } });
export async function status() {
  const d = await device();
  return { user: d.session?.user || null, role: d.role || null, lastSync: d.lastSync || '', lastError: d.lastError || '' };
}

// ---------- prices for the owner only (owner, 22 Dec 2026) ----------
// Cost prices, labour and values never go out in the rows operatives' phones receive. Before a record is sent, its money
// fields are taken out; the owner's devices send them in a separate settings row `$m:<store>:<id>` (kind 'ownerMoney',
// owner only in the database: supabase/prices.sql) with the same time. When a row arrives, the money this device already
// holds (or its ownerMoney row) is put back where the arriving copy has none. Whole kinds that are owner only
// (purchase orders, payees, bank spend rows, the costing record) are refused by the database for operatives and ignored here.
export const MONEY_KEYS = new Set(['cost', 'labour', 'supPrices', 'newValue', 'usedValue']);
const OWNER_KINDS = new Set(['ownerMoney', 'po', 'payee', 'spendRow', 'costing', 'bookArchive', 'vatLine', 'vatRcpt', 'vatDrive', 'fuel', 'odo', 'fuelDocs', 'badge', 'yearBook', 'contract']);
const OWNER_IDS = new Set(['quoteBook', 'bizMarks', 'bizNames', 'calSync', 'costing']);
const moneyScope = (store, rec) => store === 'doors' || (store === 'settings' && (rec?.id === 'lists' || ['stock', 'tool', 'stockUse'].includes(rec?.kind)));
const moneyId = (store, id) => `$m:${store}:${id}`;
const plain = (v) => v && typeof v === 'object' && !(v instanceof Blob) && !(v instanceof Date);
const elKey = (v, i) => (plain(v) && !Array.isArray(v) && (v.id ?? v.mid ?? v.label ?? v.name) != null ? { k: String(v.id ?? v.mid ?? v.label ?? v.name) } : { i });
// {pub, money: [[path, value]]}: a copy without money keys, and where each value was (array items found by id / mid / label / name)
export function splitMoney(obj) {
  const money = [];
  const walk = (v, path) => {
    if (Array.isArray(v)) return v.map((x, i) => walk(x, [...path, elKey(x, i)]));
    if (!plain(v)) return v;
    const out = {};
    for (const [k, x] of Object.entries(v)) {
      if (MONEY_KEYS.has(k) && x != null && (typeof x === 'number' || typeof x === 'string' || plain(x))) { money.push([[...path, k], x]); continue; }
      out[k] = walk(x, [...path, k]);
    }
    return out;
  };
  return { pub: walk(obj, []), money };
}
// put money back into obj (a copy is returned); onlyMissing: keep values obj already has
export function joinMoney(obj, money, onlyMissing = true) {
  const out = structuredCloneSafe(obj);
  for (const [path, val] of money || []) {
    let o = out;
    for (let j = 0; j < path.length - 1 && o; j++) {
      const seg = path[j];
      if (typeof seg === 'string') o = o[seg];
      else if (Array.isArray(o)) o = seg.k != null ? o.find((x, i) => elKey(x, i).k === seg.k) : o[seg.i];
      else o = null;
    }
    const last = path[path.length - 1];
    if (plain(o) && !Array.isArray(o) && (!onlyMissing || o[last] == null)) o[last] = val;
  }
  return out;
}
function structuredCloneSafe(v) {
  if (Array.isArray(v)) return v.map(structuredCloneSafe);
  if (!plain(v)) return v;
  const o = {}; for (const [k, x] of Object.entries(v)) o[k] = structuredCloneSafe(x); return o;
}
const isOwnerOnly = (rec) => OWNER_IDS.has(rec?.id) || OWNER_KINDS.has(rec?.kind) || OWNER_KINDS.has(rec?.data?.kind);
// money to put back on an arriving copy of store/id: this device's ownerMoney row, else the money its own copy holds
// (an operative's later edit makes the record newer than its money row, but the money row is still the owner's latest prices)
async function moneyFor(store, id, local) {
  if (local?.dirty) return splitMoney(local).money; // prices changed here and not sent yet
  const m = await db.getRaw('settings', moneyId(store, id));
  if (m && !m.deleted) return m.money || [];
  return local ? splitMoney(local).money : [];
}

// ---------- push: local changes up ----------
async function upload(path, blob) {
  await http(`/storage/v1/object/media/${path}`, { method: 'POST', body: blob, headers: { 'x-upsert': 'true', 'Content-Type': blob.type || 'application/octet-stream' } });
}
async function download(path) {
  const res = await http(`/storage/v1/object/authenticated/media/${path}`, { raw: true });
  return res.blob();
}
// v0.145.0 (owner, 26 Dec 2026: "build it with 2 year links"): a link to play a video in a PDF report, from the copy that sync
// put online (storage media/photos/<id>/blob). Signed by Supabase, works without signing in, ends after VIDEO_LINK_YEARS.
// '' when not signed in, not online (inside the Claude app), or the video has not synced yet. One link per video per session.
export const VIDEO_LINK_YEARS = 2;
const vidLinks = new Map();
export async function videoLink(id) {
  if (!id) return '';
  if (vidLinks.has(id)) return vidLinks.get(id);
  let url = '';
  try {
    if ((await device()).session) {
      const r = await http(`/storage/v1/object/sign/media/photos/${encodeURIComponent(id)}/blob`, { method: 'POST', body: { expiresIn: VIDEO_LINK_YEARS * 365 * 86400 } });
      const u = r?.signedURL || r?.signedUrl || '';
      if (u) url = /^https:\/\//.test(u) ? u : `${SB_URL}/storage/v1${u.startsWith('/') ? '' : '/'}${u}`;
    }
  } catch { url = ''; }
  vidLinks.set(id, url);
  return url;
}
async function toRow(store, rec) {
  const data = { ...rec };
  const up = { ...(rec._up || {}) };
  delete data.dirty; delete data._up;
  if (store === 'settings' && rec.id === 'lists') for (const k of PRIVATE_KEYS) delete data[k]; // never leaves this device
  let money = null;
  if (moneyScope(store, rec)) { const sp = splitMoney(data); money = sp.money; Object.keys(data).forEach((k) => delete data[k]); Object.assign(data, sp.pub); }
  for (const [k, v] of Object.entries(data)) {
    if (v instanceof Blob) {
      const path = `${store}/${rec.id}/${k}`;
      if (up[k] !== v.size) { await upload(path, v); up[k] = v.size; }
      data[k] = { __blob: path, type: v.type || '', size: v.size };
    }
  }
  const at = iso(rec.updatedAt || Date.now());
  const mrow = money && (await device()).role === 'owner' ? { id: moneyId(store, rec.id), project_id: null, data: { kind: 'ownerMoney', store, rid: rec.id, money }, deleted: !!rec.deleted, updated_at: at } : null;
  return { row: { id: rec.id, project_id: rec.projectId ?? null, data, deleted: !!rec.deleted, updated_at: at }, up, mrow };
}
// One-off on the owner's device: send every record that holds money again, without it (rows already online still had it)
async function moneyResend() {
  const d = await device();
  if (d.role !== 'owner' || d.moneySplit1) return;
  for (const store of ['doors', 'settings']) {
    for (const r of await db.allRaw(store)) if (!r.dirty && !r.deleted && moneyScope(store, r) && splitMoney(r).money.length) await db.putRaw(store, { ...r, dirty: true });
  }
  await saveDevice({ moneySplit1: true });
}
let failures = [];
async function push(onProgress) {
  failures = [];
  let n = 0;
  await moneyResend();
  const mrows = [];
  for (const store of STORES) {
    const recs = (await db.allRaw(store)).filter((r) => r.dirty && !(store === 'settings' && (r.id === LOCAL_ID || r.kind === 'local')));
    for (let i = 0; i < recs.length; i += BATCH) {
      const part = recs.slice(i, i + BATCH);
      const rows = [];
      const ups = [];
      const ok = [];
      for (const rec of part) {
        try { const { row, up, mrow } = await toRow(store, rec); rows.push(row); ups.push(up); ok.push(rec); if (mrow) mrows.push(mrow); }
        catch (err) { failures.push(`${store} ${rec.name || rec.site || rec.ref || rec.id}: ${err.message}`); }
        onProgress?.(`Sending ${store} ${i + rows.length} of ${recs.length}`);
      }
      const send = (body) => http(`/rest/v1/${store}?on_conflict=id`, { method: 'POST', body, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } });
      const sent = new Set();
      try { if (rows.length) { await send(rows); rows.forEach((r) => sent.add(r.id)); } }
      catch (err) {
        if (/not signed in|can't reach/i.test(err.message)) throw err;
        for (const [k, r] of rows.entries()) { // one at a time, so one bad record doesn't stop the rest
          try { await send([r]); sent.add(r.id); } catch (e) { failures.push(`${store} ${ok[k].name || ok[k].site || ok[k].ref || r.id}: ${e.message}`); }
        }
      }
      for (const [k, rec] of ok.entries()) {
        if (!sent.has(rec.id)) continue;
        const fresh = await db.getRaw(store, rec.id);
        if (fresh && fresh.updatedAt === rec.updatedAt) await db.putRaw(store, { ...fresh, dirty: false, _up: ups[k] });
      }
      n += sent.size;
    }
  }
  for (let i = 0; i < mrows.length; i += BATCH) { // the owner's prices, in their own rows
    const part = mrows.slice(i, i + BATCH);
    try {
      await http('/rest/v1/settings?on_conflict=id', { method: 'POST', body: part, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } });
      for (const m of part) await db.putRaw('settings', { ...m.data, id: m.id, deleted: m.deleted, updatedAt: m.updated_at, dirty: false });
    } catch (err) { if (/not signed in|can't reach/i.test(err.message)) throw err; failures.push(`prices: ${err.message}`); }
  }
  return n;
}

// ---------- pull: other devices' changes down ----------
async function fromRow(store, row, local) {
  const rec = { ...row.data, id: row.id, deleted: !!row.deleted, updatedAt: iso(row.updated_at), dirty: false };
  const up = {};
  for (const [k, v] of Object.entries(rec)) {
    if (v && typeof v === 'object' && v.__blob) {
      const same = local && local[k] instanceof Blob && local[k].size === v.size;
      rec[k] = same ? local[k] : await download(v.__blob);
      up[k] = v.size;
    }
  }
  rec._up = up;
  if (store === 'settings' && row.id === 'lists' && local) for (const k of PRIVATE_KEYS) if (local[k] !== undefined) rec[k] = local[k];
  return rec;
}
let rowFilter = null;
export function setRowFilter(fn) { rowFilter = fn; }
async function applyRow(store, row, first) {
  if (store === 'settings' && row.id === LOCAL_ID) return false;
  if (rowFilter && !row.deleted && !(await rowFilter(store, row.data || {}))) return false;
  const owner = (await device()).role === 'owner';
  if (store === 'settings' && !owner && isOwnerOnly({ id: row.id, data: row.data })) return false; // never kept on an operative's phone
  if (store === 'settings' && row.data?.kind === 'ownerMoney') return applyMoney(row);
  const local = await db.getRaw(store, row.id);
  const theirs = Date.parse(row.updated_at);
  const mine = local ? Date.parse(local.updatedAt || 0) : 0;
  if (store === 'settings' && local && local.dirty && !local.deleted && !row.deleted) {
    // changed on both devices: join them key by key, then send the joined copy back up. A device syncing for
    // the first time takes the online settings (its own are only defaults), as Restore from file does.
    let merged = mergeSetting(local, await fromRow(store, row, local), first);
    if (owner && moneyScope(store, merged)) merged = joinMoney(merged, await moneyFor(store, row.id, local));
    await db.putRaw(store, { ...merged, updatedAt: new Date().toISOString(), dirty: true });
  } else if (!local || theirs > mine) {
    let rec = await fromRow(store, row, local);
    if (owner && moneyScope(store, rec)) rec = joinMoney(rec, await moneyFor(store, row.id, local));
    await db.putRaw(store, rec);
  } // else: ours is newer and is sent on the next push
  return true;
}
// an ownerMoney row (owner's devices only): keep it, and put its prices on the record it belongs to when that copy is not newer
async function applyMoney(row) {
  const local = await db.getRaw('settings', row.id);
  if (local && Date.parse(local.updatedAt || 0) >= Date.parse(row.updated_at)) return false;
  const m = { ...row.data, id: row.id, deleted: !!row.deleted, updatedAt: iso(row.updated_at), dirty: false };
  await db.putRaw('settings', m);
  const { store, rid, money } = row.data;
  const t = store && rid ? await db.getRaw(store, rid) : null;
  if (t && !t.deleted) {
    // the row holds the owner's whole money for that record, so it replaces this device's (a price cleared elsewhere stays
    // cleared); a copy changed here and not sent yet only gets the prices it is missing
    const next = t.dirty ? joinMoney(t, money || [], true) : joinMoney(splitMoney(t).pub, money || [], false);
    await db.putRaw(store, { ...next, dirty: t.dirty, updatedAt: t.updatedAt });
  }
  return true;
}
async function pull(onProgress) {
  const d = await device();
  const marks = { ...(d.lastPull || {}) };
  const first = !d.lastSync;
  let n = 0;
  for (const store of STORES) {
    for (;;) {
      const since = marks[store] || '1970-01-01T00:00:00.000Z';
      let rows;
      try { rows = await http(`/rest/v1/${store}?select=id,data,deleted,updated_at&updated_at=gt.${encodeURIComponent(since)}&order=updated_at.asc&limit=200`); }
      catch (err) { if (err instanceof SyncError && !/not signed in|can't reach/i.test(err.message)) err.message = `receiving ${store}: ${err.message}`; throw err; }
      if (!rows?.length) break;
      for (const row of rows) {
        if (await applyRow(store, row, first)) { n++; onProgress?.(`Receiving ${store} (${n})`); }
      }
      marks[store] = iso(rows[rows.length - 1].updated_at);
      await saveDevice({ lastPull: marks });
      if (rows.length < 200) break;
    }
  }
  return n;
}

// Catch-up (21 Dec 2026): a record keeps the time it was last changed, so one made on a device before another device's
// last sync (e.g. photos taken earlier, sent up later) has an older time than that device's mark and the normal pull
// above never asks for it. So each sync also lists every id online with its time (no data) and fetches the ones this
// device lacks or holds an older copy of.
async function catchUp(onProgress) {
  const d = await device();
  const first = !d.lastSync;
  let n = 0;
  for (const store of STORES) {
    const want = [];
    for (let from = 0; ; from += 1000) {
      const rows = await http(`/rest/v1/${store}?select=id,updated_at&order=id.asc`, { headers: { Range: `${from}-${from + 999}`, 'Range-Unit': 'items' } });
      if (!rows?.length) break;
      for (const r of rows) {
        if (store === 'settings' && r.id === LOCAL_ID) continue;
        const local = await db.getRaw(store, r.id);
        if (!local || Date.parse(r.updated_at) > Date.parse(local.updatedAt || 0)) want.push(r.id);
      }
      if (rows.length < 1000) break;
    }
    for (let i = 0; i < want.length; i += 40) {
      const ids = want.slice(i, i + 40).map((x) => `"${String(x).replace(/"/g, '')}"`).join(',');
      const rows = await http(`/rest/v1/${store}?select=id,data,deleted,updated_at&id=in.(${encodeURIComponent(ids)})`);
      for (const row of rows || []) {
        if (await applyRow(store, row, first)) { n++; onProgress?.(`Receiving earlier ${store} (${n})`); }
      }
    }
  }
  return n;
}

// ---------- one full sync ----------
let running = null;
export function syncNow(onProgress) {
  if (running) return running;
  running = (async () => {
    try {
      if (!(await signedIn())) throw new SyncError('Not signed in');
      // receive first, so a record changed on both devices is merged here before this device sends its copy
      const got = await pull(onProgress);
      let late = 0;
      try { late = await catchUp(onProgress); } catch (e) { if (/not signed in|can't reach/i.test(e.message)) throw e; } // an older Supabase without Range still syncs as before
      const sent = await push(onProgress);
      const skipped = failures.length;
      await saveDevice({ lastSync: new Date().toISOString(), lastError: skipped ? `${skipped} item${skipped === 1 ? '' : 's'} could not be sent, e.g. ${failures[0]}` : '' });
      return { sent, got: got + late, skipped, firstFailure: failures[0] || '' };
    } catch (err) {
      await saveDevice({ lastError: err.message });
      throw err;
    } finally { running = null; }
  })();
  return running;
}

// ---------- door passport (owner, 27 Dec 2026; supabase/passport.sql) ----------
// Public read of one door by its id or numbered label: no sign-in. null = not found / not shared / table not there yet.
export async function passportGet(key) {
  try { return (await http('/rest/v1/rpc/door_passport_get', { method: 'POST', body: { p_key: String(key || '') }, auth: false })) || null; }
  catch (err) { if (/could not find|does not exist|404|PGRST/i.test(err.message)) return null; throw err; }
}
// Staff devices send the passport rows for sites with the passport on: only rows that changed since the last send, and
// delete the ones no longer wanted. rows = [{id, tag, project_id, ref, rating, last_inspected, next_due, company, phone, web}]
export async function pushPassports(rows) {
  const d = await device();
  if (!d.session) return { skipped: true };
  const prev = d.pp || {};
  const next = {};
  const sig = (r) => JSON.stringify([r.tag, r.project_id, r.ref, r.rating, r.last_inspected, r.next_due, r.company, r.phone, r.web]);
  const changed = [];
  for (const r of rows) { next[r.id] = sig(r); if (prev[r.id] !== next[r.id]) changed.push({ ...r, updated_at: new Date().toISOString() }); }
  const gone = Object.keys(prev).filter((id) => !(id in next));
  try {
    for (let i = 0; i < changed.length; i += 200) await http('/rest/v1/door_passport', { method: 'POST', body: changed.slice(i, i + 200), headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } });
    for (let i = 0; i < gone.length; i += 60) await http(`/rest/v1/door_passport?id=in.(${gone.slice(i, i + 60).map((x) => `"${String(x).replace(/"/g, '')}"`).join(',')})`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
  } catch (err) {
    if (/does not exist|could not find|404|PGRST205|42P01/i.test(err.message)) return { missing: true };
    throw err;
  }
  await saveDevice({ pp: next });
  return { sent: changed.length, removed: gone.length };
}
