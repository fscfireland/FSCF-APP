// Voice notes: when a note box has the cursor (textareas and the end-of-service
// notes), a microphone button appears at its top-right corner. Speech is turned
// into text by Claude's dictation (the platform holds the microphone; the app
// only receives the words). Where dictation is not offered (the Claude mobile
// apps, Safari, outside Claude) the button never appears and typing works as
// before. No page layout is changed: the button floats over the box.

let dict = null;
let target = null; // the box being dictated into
let focused = null; // the box with the cursor
let btn = null;
let partial = null;
const BOX = 'textarea:not([data-novoice]), input.co-note';
// voice COMMANDS (owner, 24 Dec 2026): while a command is being listened for, the words go to the command, not a note box
let sink = null;
export const voiceAvailable = () => !!dict;
export function listenCommand(handlers) {
  if (!dict) return false;
  if (dict.active()) { dict.stop().catch(() => {}); sink = null; return false; }
  sink = { ...handlers, got: false };
  target = null;
  // start() must be called straight from the tap, before anything is awaited
  dict.start().catch((err) => { const s = sink; sink = null; s?.state?.('idle', err?.code || 'error'); });
  return true;
}
export function stopCommand() { if (dict?.active()) dict.stop().catch(() => {}); }

const toastEvt = (msg) => window.dispatchEvent(new CustomEvent('fscf-toast', { detail: msg }));

function place() {
  const box = (dict && dict.active() && target && document.contains(target)) ? target : focused;
  if (!btn || !box || !document.contains(box)) { if (btn) btn.hidden = true; if (partial) partial.hidden = true; return; }
  const r = box.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight || !r.width) { btn.hidden = true; return; }
  btn.hidden = false;
  btn.style.top = `${Math.max(4, r.top + 4)}px`;
  btn.style.left = `${Math.min(innerWidth - 44, r.right - 40)}px`;
  if (partial) {
    partial.style.top = `${r.bottom + 2}px`;
    partial.style.left = `${Math.max(8, r.left)}px`;
    partial.style.maxWidth = `${Math.max(120, r.width)}px`;
  }
}

function drawBtn(state) {
  if (!btn) return;
  const on = state && state !== 'idle';
  btn.classList.toggle('is-on', on);
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.setAttribute('aria-label', on ? 'Stop voice note' : 'Speak a note');
  btn.title = on ? 'Stop voice note' : 'Speak a note';
}

// On the app's own web address (outside Claude) Chrome's built-in speech recognition does the same job (owner, 1 Dec 2026:
// voice notes everywhere). Same shape as Claude's dictation: start / stop / active / onFinal / onPartial / onState.
function browserDictation() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  let rec = null; let on = false; let want = false;
  const fin = []; const par = []; const st = [];
  const emit = (arr, v) => arr.forEach((f) => { try { f(v); } catch { /* listener */ } });
  const make = () => {
    rec = new SR();
    rec.lang = 'en-IE'; rec.continuous = true; rec.interimResults = true;
    rec.onstart = () => { on = true; emit(st, { state: 'listening' }); };
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) emit(fin, { text: ' ' + r[0].transcript.trim() }); else interim += r[0].transcript;
      }
      emit(par, { text: interim });
    };
    rec.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { want = false; emit(st, { state: 'idle', reason: 'not_granted' }); } };
    // Chrome stops after a pause: carry on while the user has not pressed stop
    rec.onend = () => { on = false; if (want) { try { rec.start(); return; } catch { /* stopped */ } } emit(st, { state: 'idle' }); };
  };
  return {
    active: () => on || want,
    start: async () => { want = true; make(); rec.start(); },
    stop: async () => { want = false; try { rec.stop(); } catch { /* not running */ } },
    onFinal: (f) => fin.push(f), onPartial: (f) => par.push(f), onState: (f) => st.push(f),
  };
}

export async function startVoice() {
  if (window.claude?.use) { try { dict = await window.claude.use('dictation'); } catch { dict = null; } }
  if (!dict) dict = browserDictation();
  if (!dict) return false;

  btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'mic-btn';
  btn.hidden = true;
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  drawBtn('idle');
  partial = document.createElement('div');
  partial.className = 'mic-partial';
  partial.hidden = true;
  document.body.append(btn, partial);

  // keep the cursor in the box when the button is pressed
  btn.addEventListener('pointerdown', (e) => e.preventDefault());
  btn.addEventListener('click', () => {
    if (dict.active()) { dict.stop().catch(() => {}); return; }
    target = focused;
    if (!target) return;
    drawBtn('starting');
    // start() must be called straight from the tap, before anything is awaited
    dict.start().catch((err) => {
      drawBtn('idle');
      const why = { not_granted: 'Voice notes are switched off for the app, or the microphone is blocked.', unavailable: 'Voice notes are not available here.', rate_limited: 'Too many voice notes at once. Try again in a moment.', upstream_error: 'The microphone or speech service failed. Try again.' }[err?.code];
      if (why) toastEvt(why);
    });
  });

  dict.onFinal(({ text }) => {
    if (sink) { if (!sink.got && text.trim()) { sink.got = true; sink.text?.(text.trim()); dict.stop().catch(() => {}); } return; }
    if (!target || !document.contains(target)) return;
    const cur = target.value || '';
    target.value = cur + (cur ? text : text.replace(/^\s+/, ''));
    target.dispatchEvent(new Event('input', { bubbles: true }));
    target.dispatchEvent(new Event('change', { bubbles: true }));
    partial.textContent = '';
    partial.hidden = true;
  });
  dict.onPartial(({ text }) => {
    if (sink) { sink.partial?.(text || ''); return; }
    partial.textContent = text ? `… ${text}` : '';
    partial.hidden = !text;
    place();
  });
  dict.onState(({ state, reason }) => {
    if (sink) { const s = sink; if (state === 'idle') sink = null; s.state?.(state, reason); return; }
    drawBtn(state);
    if (state === 'idle') {
      partial.hidden = true;
      target = null;
      if (reason === 'unavailable') { btn.remove(); btn = null; }
      if (reason === 'not_granted') toastEvt('Voice notes are switched off for the app, or the microphone is blocked.');
    }
    place();
  });

  document.addEventListener('focusin', (e) => {
    if (e.target.matches?.(BOX) && !e.target.disabled && !e.target.readOnly) { focused = e.target; place(); }
  });
  document.addEventListener('focusout', () => {
    // wait: the focus may be moving to another note box
    setTimeout(() => { if (!document.activeElement?.matches?.(BOX)) { focused = null; place(); } }, 150);
  });
  window.addEventListener('scroll', place, { passive: true, capture: true });
  window.addEventListener('resize', place);
  return true;
}
