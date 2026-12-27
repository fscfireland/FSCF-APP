// Google sign-in on the app's web address (owner, 18 Dec 2026: sent the Client ID from his Google Cloud project
// "FSCF Ireland App", set up with the steps on page 3 of docs/FSCF-APP-FINISH-ROADMAP.pdf).
// Inside the Claude app, Gmail / Drive / Calendar go through Claude's connectors. On the web address there are no
// connectors, so the owner signs in with Google here and the app calls Google's own APIs with that sign-in.
// Only the public Client ID is in the app (no client secret). Google's browser sign-in (OAuth 2.0 token flow in a
// pop-up) gives an access token that lasts about an hour; it is kept on this device only and never synced.
// `googleMcp()` answers the same calls as Claude's connectors (create_file, download_file_content, create_draft,
// search_threads, get_thread, create_event), so the rest of the app works the same way in both places.

export const GOOGLE_CLIENT_ID = '454708283851-pjlhji3an6qe0tbo02o2go6sglu0h2tf.apps.googleusercontent.com';
const SCOPES = [
  'openid', 'email',
  'https://www.googleapis.com/auth/gmail.compose', // drafts (the app never sends)
  'https://www.googleapis.com/auth/gmail.readonly', // search and read emails
  'https://www.googleapis.com/auth/drive', // backups into the existing backup folder, files from his Drive
  'https://www.googleapis.com/auth/calendar.events', // reminders as calendar events, and the Schedule calendar
  'https://www.googleapis.com/auth/tasks', // Schedule › Tasks, kept in step with Google Tasks (owner, 23 Dec 2026)
];
const KEY = 'fscf-google';
const redirectUri = () => location.origin + '/';

// ---- the sign-in pop-up comes back to the app's own address with the token in the # part: hand it to the app and close
(function catchReturn() {
  if (typeof location === 'undefined' || !/access_token=|error=/.test(location.hash) || !/state=fscfg/.test(location.hash)) return;
  const p = new URLSearchParams(location.hash.slice(1));
  const msg = { fscfGoogle: true, token: p.get('access_token') || '', expires: Number(p.get('expires_in')) || 3600, scope: p.get('scope') || '', error: p.get('error') || '' };
  history.replaceState(null, '', location.pathname + location.search);
  if (window.opener && window.opener !== window) {
    try { window.opener.postMessage(msg, location.origin); } catch { /* opener gone */ }
    window.close();
  } else if (msg.token) {
    // no link back to the app's window (e.g. the installed app opened the sign-in in a browser tab): keep the token for
    // this device; the app's window picks it up (storage event) and this tab closes, or shows the app if it can't
    const old = load();
    save({ token: msg.token, exp: Date.now() + (msg.expires - 60) * 1000, scope: msg.scope, at: Date.now(), email: old?.email || '' });
    setTimeout(() => window.close(), 300);
  }
})();

function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } }
function save(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch { /* storage off */ } }

// Only on a page of its own (the web address). Inside the Claude app the connectors are used instead.
export const googleHere = () => typeof window !== 'undefined' && window.top === window.self && /^https:|^http:\/\/localhost/.test(location.origin);
export function googleState() {
  const s = load();
  if (!s?.token) return { signedIn: false };
  return { signedIn: Date.now() < s.exp, expired: Date.now() >= s.exp, email: s.email || '', at: s.at || 0 };
}
export function googleSignOut() {
  const s = load();
  if (s?.token) fetch('https://oauth2.googleapis.com/revoke?token=' + encodeURIComponent(s.token), { method: 'POST' }).catch(() => {});
  save(null);
}

// Opens Google's sign-in pop-up. Must be called straight from a tap (pop-ups need one).
export function googleSignIn({ hint = '' } = {}) {
  const old = load();
  const u = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  u.search = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID, redirect_uri: redirectUri(), response_type: 'token', scope: SCOPES.join(' '),
    include_granted_scopes: 'true', state: 'fscfg' + Math.random().toString(36).slice(2), prompt: old?.email ? '' : 'consent',
    ...(hint || old?.email ? { login_hint: hint || old.email } : {}),
  }).toString().replace(/&prompt=&/, '&');
  const w = window.open(u.toString(), 'fscf-google', 'width=480,height=640');
  if (!w) return Promise.reject(Object.assign(new Error('Your browser blocked the Google sign-in window. Allow pop-ups for this site, then try again.'), { code: 'popup' }));
  return new Promise((resolve, reject) => {
    const done = (fn, v) => { window.removeEventListener('message', on); window.removeEventListener('storage', onStore); clearInterval(t); fn(v); };
    const onStore = (e) => {
      if (e.key !== KEY) return;
      const s = load();
      if (s?.token && s.token !== old?.token && Date.now() < s.exp) on({ origin: location.origin, data: { fscfGoogle: true, token: s.token, expires: Math.round((s.exp - Date.now()) / 1000) + 60, scope: s.scope } });
    };
    window.addEventListener('storage', onStore);
    const on = async (e) => {
      if (e.origin !== location.origin || !e.data?.fscfGoogle) return;
      if (!e.data.token) return done(reject, Object.assign(new Error(e.data.error === 'access_denied' ? 'Google sign-in was cancelled.' : 'Google sign-in did not work: ' + (e.data.error || 'no reason given')), { code: 'google_signin' }));
      const rec = { token: e.data.token, exp: Date.now() + (e.data.expires - 60) * 1000, scope: e.data.scope, at: Date.now(), email: old?.email || '' };
      save(rec);
      try {
        const me = await (await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: 'Bearer ' + rec.token } })).json();
        if (me?.email) save({ ...rec, email: me.email });
      } catch { /* email is only for the screen */ }
      done(resolve, googleState());
    };
    window.addEventListener('message', on);
    const t = setInterval(() => { if (w.closed) setTimeout(() => done(reject, Object.assign(new Error('The Google sign-in window was closed.'), { code: 'google_signin' })), 800); }, 600);
  });
}

// ---- calls to Google with the token
const signInErr = () => Object.assign(new Error('Google sign-in has run out (it lasts about an hour). Settings › Google › Sign in with Google, then try again.'), { code: 'google_signin' });
async function gfetch(url, opts = {}) {
  const s = load();
  if (!s?.token || Date.now() >= s.exp) throw signInErr();
  const r = await fetch(url, { ...opts, headers: { Authorization: 'Bearer ' + s.token, ...(opts.headers || {}) } });
  if (r.status === 401) { save({ ...s, exp: 0 }); throw signInErr(); }
  if (!r.ok) {
    let m = '';
    try { m = (await r.json())?.error?.message || ''; } catch { /* not json */ }
    throw Object.assign(new Error(m || `Google answered ${r.status}`), { code: 'tool_error', status: r.status });
  }
  return r;
}
const gjson = async (url, opts) => (await gfetch(url, opts)).json();
const b64 = (bytes) => { let s = ''; const a = new Uint8Array(bytes); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); };
const b64url = (str) => b64(new TextEncoder().encode(str)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s) => { const bin = atob(String(s || '').replace(/-/g, '+').replace(/_/g, '/')); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder().decode(u); };
const fileOf = (x) => x?.$file?.data || (x instanceof Blob ? x : null);
const hdr = (m, n) => (m.payload?.headers || []).find((h) => h.name.toLowerCase() === n.toLowerCase())?.value || '';
const addrs = (v) => (v || '').split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((x) => x.trim()).filter(Boolean);
const enc = (s) => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${b64(new TextEncoder().encode(s))}?=`);

function textOf(part) {
  if (!part) return '';
  if (part.mimeType === 'text/plain' && part.body?.data) return fromB64url(part.body.data);
  for (const p of part.parts || []) { const t = textOf(p); if (t) return t; }
  if (part.mimeType === 'text/html' && part.body?.data) return fromB64url(part.body.data).replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
  return '';
}
function attsOf(part, out = []) {
  if (part?.filename) out.push({ filename: part.filename, mimeType: part.mimeType });
  for (const p of part?.parts || []) attsOf(p, out);
  return out;
}
const msgOut = (m) => ({
  id: m.id, threadId: m.threadId, subject: hdr(m, 'Subject'), sender: hdr(m, 'From'), toRecipients: addrs(hdr(m, 'To')),
  date: new Date(Number(m.internalDate) || Date.parse(hdr(m, 'Date'))).toISOString(), labelIds: m.labelIds || [], snippet: m.snippet || '',
  plaintextBody: m.payload ? textOf(m.payload) : '', attachments: m.payload ? attsOf(m.payload) : [],
  viewUrl: `https://mail.google.com/mail/u/0/#all/${m.threadId}`,
});

const TOOLS = {
  'Google Drive': {
    async create_file(i) {
      const meta = { name: i.title, mimeType: i.contentMimeType, ...(i.parentId ? { parents: [i.parentId] } : {}) };
      const blob = fileOf(i.base64Content);
      if (!blob) return { payload: await gjson('https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&fields=id,name', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(meta) }) };
      if (blob.size > 4 * 1048576) {
        // big files (backups up to 12 MB a part): Google's resumable upload; the simple one is for 5 MB or less
        const start = await gfetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id,name', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': blob.type || i.contentMimeType || 'application/octet-stream', 'X-Upload-Content-Length': String(blob.size) },
          body: JSON.stringify(meta),
        });
        const loc = start.headers.get('Location');
        if (!loc) throw Object.assign(new Error('Google Drive did not start the upload. Try again.'), { code: 'tool_error' });
        return { payload: await gjson(loc, { method: 'PUT', headers: { 'Content-Type': blob.type || i.contentMimeType || 'application/octet-stream' }, body: blob }) };
      }
      const fd = new FormData();
      fd.append('metadata', new Blob([JSON.stringify(meta)], { type: 'application/json' }));
      fd.append('file', blob);
      return { payload: await gjson('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id,name', { method: 'POST', body: fd }) };
    },
    // the connector's query words (parentId = 'x', title contains 'y') turned into Drive API v3 words (VAT section)
    async search_files(i) {
      const q = String(i.query || '').replace(/parentId\s*=\s*('[^']+')/g, '$1 in parents').replace(/\btitle\b/g, 'name') + (/trashed/.test(i.query || '') ? '' : ' and trashed = false');
      const r = await gjson(`https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&includeItemsFromAllDrives=true&pageSize=${Math.min(1000, i.pageSize || 200)}${i.pageToken ? '&pageToken=' + encodeURIComponent(i.pageToken) : ''}&q=${encodeURIComponent(q)}&fields=nextPageToken,files(id,name,mimeType,webViewLink,modifiedTime)`);
      return { payload: { files: (r.files || []).map((f) => ({ id: f.id, title: f.name, mimeType: f.mimeType, viewUrl: f.webViewLink, modifiedTime: f.modifiedTime })), nextPageToken: r.nextPageToken || '' } };
    },
    async download_file_content(i) {
      const meta = await gjson(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(i.fileId)}?supportsAllDrives=true&fields=name,mimeType`);
      // Google Docs / Sheets can't be downloaded as they are: export them (text / CSV by default, as the connector does)
      const gx = /^application\/vnd\.google-apps\./.test(meta.mimeType || '');
      const ex = i.exportMimeType || (/spreadsheet/.test(meta.mimeType) ? 'text/csv' : 'text/plain');
      const blob = await (await gfetch(gx ? `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(i.fileId)}/export?mimeType=${encodeURIComponent(ex)}` : `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(i.fileId)}?alt=media&supportsAllDrives=true`)).blob();
      return { payload: { title: meta.name, mimeType: meta.mimeType }, blob };
    },
  },
  Gmail: {
    async create_draft(i) {
      let threadId = '', refs = '';
      if (i.replyToMessageId) {
        const m = await gjson(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${i.replyToMessageId}?format=metadata&metadataHeaders=Message-ID&metadataHeaders=References`);
        threadId = m.threadId; const mid = hdr(m, 'Message-ID'); refs = [hdr(m, 'References'), mid].filter(Boolean).join(' ');
        if (mid) refs = `In-Reply-To: ${mid}\r\nReferences: ${refs}\r\n`;
      }
      const head = `To: ${(i.to || []).join(', ')}\r\n${(i.cc || []).length ? `Cc: ${i.cc.join(', ')}\r\n` : ''}Subject: ${enc(i.subject || '')}\r\n${refs}MIME-Version: 1.0\r\n`;
      const text = `Content-Type: text/plain; charset="UTF-8"\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64(new TextEncoder().encode(i.body || '')).replace(/.{76}/g, '$&\r\n')}`;
      let raw;
      if (!(i.attachments || []).length) raw = head + text;
      else {
        const bd = 'fscf' + Math.random().toString(36).slice(2);
        const parts = [text];
        for (const a of i.attachments) {
          const f = fileOf(a.content);
          if (!f) continue;
          parts.push(`Content-Type: ${a.mimeType || f.type || 'application/octet-stream'}; name="${enc(a.filename)}"\r\nContent-Disposition: attachment; filename="${enc(a.filename)}"\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64(await f.arrayBuffer()).replace(/.{76}/g, '$&\r\n')}`);
        }
        raw = `${head}Content-Type: multipart/mixed; boundary="${bd}"\r\n\r\n${parts.map((p) => `--${bd}\r\n${p}\r\n`).join('')}--${bd}--`;
      }
      const d = await gjson('https://gmail.googleapis.com/gmail/v1/users/me/drafts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: { raw: b64url(raw).replace(/\r?\n/g, ''), ...(threadId ? { threadId } : {}) } }) });
      return { payload: { id: d.id, viewUrl: 'https://mail.google.com/mail/u/0/#drafts' } };
    },
    async search_threads(i) {
      const l = await gjson(`https://gmail.googleapis.com/gmail/v1/users/me/threads?maxResults=${i.pageSize || 20}&q=${encodeURIComponent(i.query || '')}`);
      const threads = await Promise.all((l.threads || []).map(async (t) => {
        const th = await gjson(`https://gmail.googleapis.com/gmail/v1/users/me/threads/${t.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Date`);
        const ms = (th.messages || []).map(msgOut);
        return { id: t.id, snippet: t.snippet || '', subject: ms[0]?.subject || '', messageCount: ms.length, messages: ms.length > 1 ? [ms[0], ms[ms.length - 1]] : ms, viewUrl: `https://mail.google.com/mail/u/0/#all/${t.id}` };
      }));
      return { payload: { threads } };
    },
    async get_thread(i) {
      const th = await gjson(`https://gmail.googleapis.com/gmail/v1/users/me/threads/${i.threadId}?format=full`);
      return { payload: { id: th.id, messages: (th.messages || []).map(msgOut), viewUrl: `https://mail.google.com/mail/u/0/#all/${th.id}` } };
    },
  },
  'Google Calendar': {
    async create_event(i) {
      const ev = await gjson('https://www.googleapis.com/calendar/v3/calendars/primary/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ summary: i.summary, description: i.description, start: i.start, end: i.end }) });
      return { payload: { id: ev.id, htmlLink: ev.htmlLink } };
    },
  },
};
const CAL_SCHEMA = { properties: { summary: { type: 'string' }, description: { type: 'string' }, start: { type: 'object', properties: { dateTime: {}, date: {}, timeZone: {} } }, end: { type: 'object', properties: { dateTime: {}, date: {}, timeZone: {} } } }, required: ['summary', 'start', 'end'] };

// The same shape as Claude's mcp namespace, for the calls the app makes.
export function googleMcp() {
  return {
    google: true,
    async listTools() {
      const ok = googleState().signedIn;
      return { fileArgs: true, servers: Object.entries(TOOLS).map(([server, t]) => ({ server, tools: ok ? Object.keys(t).map((name) => ({ name })) : [], authStatus: ok ? 'ok' : 'needs_reauth' })) };
    },
    async describeTool(server, tool) { return server === 'Google Calendar' && tool === 'create_event' ? { inputSchema: CAL_SCHEMA } : null; },
    async callTool(server, tool, input) {
      const fn = TOOLS[server]?.[tool];
      if (!fn) throw Object.assign(new Error(`${server} ${tool} is not available on the web address`), { code: 'tool_error' });
      return fn(input || {});
    },
  };
}
// ---- Google Tasks and Calendar for the Schedule tab (web address only)
export const googleHasScope = (part) => (load()?.scope || '').includes(part);
const TASKS = 'https://tasks.googleapis.com/tasks/v1';
const tasksErr = (e) => {
  if (e?.status === 403 && /has not been used|is disabled|accessNotConfigured/i.test(e.message)) {
    return Object.assign(new Error('Google Tasks is switched off in your Google Cloud project. Go to console.cloud.google.com › project FSCF Ireland App › APIs & Services › Library › Google Tasks API › Enable, wait a minute, then Sync again.'), { code: 'tasks_api' });
  }
  if (e?.status === 403) return Object.assign(new Error('Google did not give the app access to your tasks. Tap "Sign in with Google" again and tick Google Tasks.'), { code: 'tasks_scope' });
  return e;
};
export const gTasksApi = {
  async lists() {
    try { return (await gjson(`${TASKS}/users/@me/lists?maxResults=100`)).items || []; } catch (e) { throw tasksErr(e); }
  },
  async tasks(listId) {
    const out = [];
    let page = '';
    try {
      do {
        const r = await gjson(`${TASKS}/lists/${encodeURIComponent(listId)}/tasks?maxResults=100&showCompleted=true&showHidden=true&showDeleted=true${page ? '&pageToken=' + encodeURIComponent(page) : ''}`);
        out.push(...(r.items || []));
        page = r.nextPageToken || '';
      } while (page && out.length < 2000);
    } catch (e) { throw tasksErr(e); }
    return out;
  },
  async insert(listId, body) {
    try { return await gjson(`${TASKS}/lists/${encodeURIComponent(listId)}/tasks`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); } catch (e) { throw tasksErr(e); }
  },
  async patch(listId, id, body) {
    try { return await gjson(`${TASKS}/lists/${encodeURIComponent(listId)}/tasks/${encodeURIComponent(id)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); } catch (e) { throw tasksErr(e); }
  },
  async remove(listId, id) {
    try { await gfetch(`${TASKS}/lists/${encodeURIComponent(listId)}/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' }); } catch (e) { if (e?.status === 404 || e?.status === 410) return; throw tasksErr(e); }
  },
};
// events of the primary calendar between two dates (YYYY-MM-DD, end exclusive)
export async function gCalEvents(from, to) {
  const out = [];
  let page = '';
  do {
    const q = new URLSearchParams({ timeMin: new Date(from + 'T00:00:00').toISOString(), timeMax: new Date(to + 'T00:00:00').toISOString(), singleEvents: 'true', orderBy: 'startTime', maxResults: '250', ...(page ? { pageToken: page } : {}) });
    const r = await gjson(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${q}`);
    out.push(...(r.items || []));
    page = r.nextPageToken || '';
  } while (page && out.length < 1000);
  return out;
}

// the Google route to use on the web address, or null (not signed in / inside Claude)
export const googleRoute = () => (googleHere() && googleState().signedIn ? googleMcp() : null);
// Booked visits (Schedule › Book): one event on the primary calendar, moved or removed later by its id
const calTimes = (b) => {
  if (b.allDay) return { start: { date: b.date }, end: { date: b.endDate } };
  return { start: { dateTime: `${b.date}T${b.start}:00`, timeZone: 'Europe/Dublin' }, end: { dateTime: b.endTime, timeZone: 'Europe/Dublin' } };
};
const CAL_EV = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
export async function gCalInsert(b) {
  const ev = await gjson(CAL_EV, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ summary: b.title, description: b.notes, location: b.place || undefined, ...calTimes(b), reminders: { useDefault: true } }) });
  return { id: ev.id, link: ev.htmlLink || '' };
}
export async function gCalPatch(id, b) {
  const ev = await gjson(`${CAL_EV}/${encodeURIComponent(id)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ summary: b.title, description: b.notes, location: b.place || '', ...calTimes(b) }) });
  return { id: ev.id, link: ev.htmlLink || '' };
}
export async function gCalDelete(id) {
  try { await gfetch(`${CAL_EV}/${encodeURIComponent(id)}`, { method: 'DELETE' }); } catch (e) { if (e.status !== 404 && e.status !== 410) throw e; }
}
