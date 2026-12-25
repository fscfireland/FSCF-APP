// Voice commands (owner, 24 Dec 2026: "actively asking it to go to sections or do things"; the free version = set
// phrases matched on the device, no Claude, no API key, no cost). The phone's speech recognition turns speech into
// words; parseCommand turns the words into one command. Wording of the commands = FSCF practice (the app's own
// buttons), no source needed beyond the app.

const NUM = { zero: 0, oh: 0, o: 0, nought: 0, one: 1, won: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5, six: 6, seven: 7, eight: 8, ate: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 };
const LOOSE = new Set(['to', 'too', 'for', 'won', 'ate', 'o', 'oh']); // only numbers straight after "pin" / "question"

export function norm(t) {
  return String(t || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9.\s/-]/g, ' ').replace(/[.\-/]/g, ' ').replace(/\s+/g, ' ').trim();
}

// read a number from the words after a keyword: "14", "fourteen", "one four", "zero one four", "twenty one", "1 4"
export function readNumber(words) {
  const out = [];
  let i = 0;
  for (; i < words.length; i++) {
    const w = words[i];
    if (/^\d+$/.test(w)) { out.push(w); continue; }
    if (w in NUM && !(LOOSE.has(w) && i > 0)) {
      const v = NUM[w];
      if (v === 100) { out.push('00'); continue; }
      if (v >= 20 && v % 10 === 0 && words[i + 1] in NUM && NUM[words[i + 1]] < 10 && !LOOSE.has(words[i + 1])) { out.push(String(v + NUM[words[i + 1]])); i++; continue; }
      out.push(String(v)); continue;
    }
    break;
  }
  if (!out.length) return null;
  // one digit at a time ("one four" = 14) or one whole number ("fourteen")
  const n = Number(out.every((x) => x.length === 1) ? out.join('') : out.join(''));
  return Number.isFinite(n) ? { n, used: i } : null;
}

const ANS = [
  [/^(no action|pass|passed|passes|ok|okay|good|yes|fine)$/, 'pass'],
  [/^(fail|failed|fails|action|action required|actions|faulty|defect)$/, 'fail'],
  [/^(na|n a|not applicable|not fitted|none|not available)$/, 'na'],
];
export const ansOf = (s) => { const t = norm(s).replace(/^((a|an|as|is|it|its|was)\s+)+/, '').trim(); for (const [re, a] of ANS) if (re.test(t)) return a; return null; };

// sections of a pin (jump bar ids)
const SECTIONS = [
  [/^(inspection|questions|the questions|checks|checklist|inspection questions)$/, 'sj-insp', 'Inspection'],
  [/^(info|information|details|door details|the details|top)$/, 'sj-info', 'Info'],
  [/^(photos|photo|pictures|photos and videos|videos)$/, 'sj-photos', 'Photos'],
  [/^(replacement|replacements|penetration)$/, 'rep-block', 'Replacement'],
  [/^(defects|other defects|fail items|failures)$/, 'sj-defs', 'Defects'],
  [/^(recommendations|actions)$/, 'sj-acts', 'Recommendations'],
  [/^(signs|signage)$/, 'sj-signs', 'Signs'],
  [/^(notes|dates|notes and dates)$/, 'sj-dates', 'Notes & dates'],
  [/^(result|results|the result|status)$/, 'sj-result', 'Result'],
  [/^(history|log)$/, 'sj-hist', 'History'],
  [/^(work done|tasks|jobs)$/, 'sj-tasks', 'Work done'],
  [/^(materials|the materials|materials for this door|parts)$/, 'door-mats', 'Materials'],
  [/^(repair techniques|arts|art|repairs techniques)$/, 'door-arts', 'Repair techniques'],
  [/^(gaps|gap readings|gap|measurements)$/, 'door-gaps', 'Gap readings'],
];
// whole pages of the app
export const PAGES = [
  [/^(home|home screen|the home screen|sites|projects|start)$/, { view: 'projects' }, 'Home'],
  [/^(schedule|the schedule)$/, { view: 'schedule' }, 'Schedule'],
  [/^(calendar|my calendar|the calendar|diary)$/, { view: 'schedule', schedTab: 'cal' }, 'Calendar'],
  [/^(tasks|my tasks|to do|to do list|todo)$/, { view: 'schedule', schedTab: 'tasks' }, 'Tasks'],
  [/^(inspections|inspections due|due|overdue|whats due)$/, { view: 'schedule', schedTab: 'insp' }, 'Inspections due'],
  [/^(repairs|the repairs|repairs tab)$/, { view: 'repairsAll' }, 'Repairs'],
  [/^(business|the business|business tab)$/, { view: 'bizhub' }, 'Business'],
  [/^(defects|defect list|the defect list|fail items list)$/, { view: 'settings', focus: 's-defs', openDefs: true }, 'Defect list'],
  [/^(settings|the settings)$/, { view: 'settings' }, 'Settings'],
  [/^(health and safety|health safety|h and s|hs|safety)$/, { view: 'hs' }, 'Health & safety'],
  [/^(van check|vehicle check|van|vehicle checks|van checks|ladder check|ladder checks|ladders)$/, { view: 'hs' }, 'Health & safety'],
  [/^(tools|tools and stock|my tools|tool list)$/, { view: 'tools' }, 'Tools & stock'],
  [/^(stock|stock list|the stock|materials list)$/, { view: 'stock' }, 'Stock list'],
  [/^(timesheet|time sheet|my timesheet|timesheets|my time)$/, { view: 'time' }, 'Timesheet'],
  [/^(forms|the forms)$/, { view: 'forms' }, 'Forms'],
  [/^(voice notes|notes|my notes)$/, { view: 'notes' }, 'Voice notes'],
  [/^(useful links|links)$/, { view: 'links' }, 'Useful links'],
  [/^(my files|files|library|technical library|technical guidance)$/, { view: 'library' }, 'My files'],
  [/^(receipts|my receipts|team receipts|claims)$/, { view: 'claims' }, 'Receipts'],
  [/^(customers|customer list|the customers)$/, { view: 'customers' }, 'Customers'],
  [/^(quotes|quotes and invoices|invoices)$/, { view: 'quotes' }, 'Quotes & invoices'],
  [/^(costing|the costing|prices|pricing)$/, { view: 'costing' }, 'Costing'],
  [/^(purchase orders|pos|p os|orders)$/, { view: 'pos' }, 'Purchase orders'],
  [/^(vat|vat returns|the vat|v a t|v a t returns)$/, { view: 'vat' }, 'VAT returns'],
  [/^(quality|iso|quality system)$/, { view: 'quality' }, 'Quality'],
  [/^(map|site map|the map|map of sites)$/, { view: 'sitemap' }, 'Map of sites'],
  [/^(document control|documents)$/, { view: 'docreg' }, 'Document control'],
  [/^(suppliers and subcontractors|spend|suppliers)$/, { view: 'spend' }, 'Suppliers & subcontractors'],
];
// a few words people put in front of what they want
const LEAD = /^(please |can you |could you |hey app |ok app |okay |right |now |and |then )+/;
const GO = /^(go to|go back to|open up|open|show me|show|take me to|bring up|bring me to|jump to|scroll to|find|load|switch to|view)\s+(the\s+|my\s+)?/;

// What was said → one command, or null. Commands that change records carry change: true (the app asks first).
export function parseCommand(said) {
  let t = norm(said).replace(LEAD, '').trim();
  if (!t) return null;
  let m;
  if (/^(help|what can i say|commands|voice commands|list commands)$/.test(t)) return { act: 'help' };
  if (/^(stop|cancel|never mind|nevermind|nothing)$/.test(t)) return { act: 'cancel' };

  m = t.match(/^(?:turn |switch )?(?:glove|gloves|big button|big buttons)(?: mode)?(?: on| off)?(?: on| off)?$/);
  if (m) return { act: 'gloves', on: !/\boff$/.test(t) };
  m = t.match(/^(?:turn |switch )(on|off) (?:glove|gloves|big button|big buttons)(?: mode)?$/);
  if (m) return { act: 'gloves', on: m[1] === 'on' };
  // reading questions out (owner, 25 Dec 2026): "read the next question", "read question 5", "next question"
  if (/^(read|read me|read out|say)?\s*(the )?next (unanswered )?question$/.test(t) || /^(read|read me|read out) (the )?question$/.test(t) || /^(read|start|go through) (the )?questions$/.test(t)) return { act: 'read' };
  m = t.match(/^(?:read|read me|read out|say) (?:the )?(?:question|q|number)\s+(.+)$/);
  if (m) { const r = readNumber(m[1].split(' ')); if (r) return { act: 'read', q: r.n }; }
  // tasks: "add a task order drop seals for Kells on Friday"
  m = t.match(/^(?:add|new|make|create|put in)(?: a| an)? (?:task|to do|reminder|job to do)(?: to| saying| that| for me to)?\s+(.+)$/);
  if (m) { const { title, due } = dueFrom(m[1]); if (title) return { act: 'task', title, due, change: true }; }

  // notes: "add a note closer leaking", "note on question 3 closer leaking"
  m = t.match(/^(?:add (?:a )?)?note (?:on|for|to) (?:question|q|check|number) (.+)$/);
  if (m) {
    const r = readNumber(m[1].split(' '));
    if (r) { const text = m[1].split(' ').slice(r.used).join(' ').replace(/^(saying|that|says|is)\s+/, '').trim(); if (text) return { act: 'note', q: r.n, text, change: true }; }
  }
  m = t.match(/^(?:add (?:a )?note|make a note|note|write)\s*(?:saying|that|says)?\s+(.+)$/);
  if (m) return { act: 'note', text: m[1].trim(), change: true };

  // answers: "question 3 fail", "question three is a pass", "fail question 3", "3 fail", "number 3 not applicable"
  m = t.match(/^(?:question|q|check|number|item)\s+(.+)$/);
  if (m) {
    const w = m[1].split(' ');
    const r = readNumber(w);
    if (r) { const a = ansOf(w.slice(r.used).join(' ')); if (a) return { act: 'answer', q: r.n, a, change: true }; }
  }
  m = t.match(/^(pass|fail|no action|action|action required|n a|na|not applicable)\s+(?:question|q|check|number|item)\s+(.+)$/);
  if (m) { const r = readNumber(m[2].split(' ')); const a = ansOf(m[1]); if (r && a) return { act: 'answer', q: r.n, a, change: true }; }
  { const a = ansOf(t); if (a) return { act: 'answer', q: null, a, change: true }; }
  m = t.match(/^(\d+)\s+(.+)$/);
  if (m) { const a = ansOf(m[2]); if (a) return { act: 'answer', q: Number(m[1]), a, change: true }; }

  // all / the rest
  m = t.match(/^(?:answer )?(?:all|everything|all questions|every question|all of them|all checks) (?:is |are |to |as )?(.+)$/);
  if (m) { const a = ansOf(m[1]); if (a && a !== 'na') return { act: 'all', a, change: true }; }
  m = t.match(/^(?:the )?(?:rest|remaining|unanswered|the rest|others|the others|all the rest|all unanswered)(?: questions| ones)? (?:is |are |to |as )?(.+)$/);
  if (m) { const a = ansOf(m[1]); if (a) return { act: 'rest', a, change: true }; }

  // door result: "door passed", "mark the door as a fail", "result no access"
  m = t.match(/^(?:mark |set )?(?:the )?(?:door|pin|result)(?: as| is| to)?(?: a| an)? (pass|passed|fail|failed|no access|not applicable|n a|repaired|not inspected)$/) || t.match(/^(no access)$/);
  if (m) {
    const v = { pass: 'pass', passed: 'pass', fail: 'fail', failed: 'fail', 'no access': 'no_access', 'not applicable': 'na', 'n a': 'na', repaired: 'repaired', 'not inspected': 'not_inspected' }[m[1]];
    if (v) return { act: 'result', v, change: true };
  }

  // moving round the pins
  if (/^(next|next one|next pin|next door|forward)$/.test(t)) return { act: 'next' };
  if (/^(previous|prev|previous pin|previous door|last pin|last door|go back one|back one)$/.test(t)) return { act: 'prev' };
  if (/^(done|close|close pin|close the pin|close door|finished|close it)$/.test(t)) return { act: 'done' };
  if (/^(back|go back)$/.test(t)) return { act: 'back' };
  m = t.match(/^(?:go to |open |show )?(?:pin|door|room)(?: number| no)?\s+(.+)$/);
  if (m) { const r = readNumber(m[1].split(' ')); if (r && r.used === m[1].split(' ').length) return { act: 'pin', n: r.n }; }

  // camera, scan, timesheet, services
  if (/^(take a photo|take photo|photo|take a picture|camera|picture)$/.test(t)) return { act: 'photo' };
  if (/^(scan|scan a label|scan label|scan a door|scan the label|scan door|scan qr|scan a qr code)$/.test(t)) return { act: 'scan' };
  if (/^(sign in|sign me in|clock in|log in|start work|start my day)$/.test(t)) return { act: 'signin', change: true };
  if (/^(sign out|sign me out|clock out|log out|finish work|end my day|finish for the day)$/.test(t)) return { act: 'signout', change: true };
  if (/^(start (?:the )?(?:service|visit|inspection)|start service)$/.test(t)) return { act: 'startsvc' };
  if (/^(end (?:the )?(?:service|visit|inspection)|finish (?:the )?(?:service|visit|inspection)|close (?:the )?service)$/.test(t)) return { act: 'endsvc' };
  if (/^(pause|pause (?:the )?(?:service|visit|timer)|stop the timer|take a break)$/.test(t)) return { act: 'pause' };
  if (/^(resume|continue|resume (?:the )?(?:service|visit|timer)|carry on)$/.test(t)) return { act: 'resume' };
  if (/^(new site|add a site|add site|new project|create a site|make a new site)$/.test(t)) return { act: 'newsite' };
  if (/^(add (?:a )?(?:pin|door)|new (?:pin|door)|place a pin)$/.test(t)) return { act: 'addpin' };
  if (/^(sync|sync now|synchronise|synchronize|sink)$/.test(t)) return { act: 'sync' };
  if (/^(back up|backup|back up now|backup now)$/.test(t)) return { act: 'backup' };
  if (/^(snap a receipt|receipt|new receipt|take a receipt|add a receipt)$/.test(t)) return { act: 'receipt' };

  // pages and sections: "go to schedule", "inspection", "open materials"
  const what = t.replace(GO, '').replace(/^(the|my) /, '').replace(/ (page|tab|section|screen)$/, '').trim();
  for (const [re, to, name] of SECTIONS) if (re.test(what)) return { act: 'section', to, name, page: PAGES.find(([p]) => p.test(what)) || null };
  for (const [re, to, name] of PAGES) if (re.test(what)) return { act: 'page', to, name };
  m = what.match(/^(?:drawing|plan|floor|level)\s+(.+)$/);
  if (m) return { act: 'drawing', name: m[1] };
  if (GO.test(t) || /^(site|job)\s+/.test(t)) return { act: 'find', name: what.replace(/^(site|job)\s+/, '') };
  return { act: 'find', name: what, loose: true };
}

// best match of spoken words against a list of names: every word said should start a word of the name
export function bestMatch(said, items, nameOf) {
  const q = norm(said).replace(/\b(the|site|job|drawing|plan|at|in|of|on)\b/g, ' ').split(' ').filter(Boolean);
  if (!q.length) return null;
  let best = null;
  for (const it of items) {
    const words = norm(nameOf(it)).split(' ').filter(Boolean);
    if (!words.length) continue;
    const joined = words.join('');
    let hit = 0;
    for (const w of q) if (words.some((x) => x.startsWith(w) || (w.length > 3 && x.includes(w))) || (w.length > 3 && joined.includes(w))) hit++;
    const score = hit / q.length - (words.length > q.length ? 0.01 * (words.length - q.length) : 0);
    if (!best || score > best.score) best = { it, score };
  }
  return best && best.score >= 0.6 ? best.it : null;
}

export const VOICE_HELP = [
  ['Pages', 'Home, Schedule, Calendar, Tasks, Repairs, Business, Settings, Health and safety, Tools, Stock, Timesheet, Forms, Receipts, VAT, Costing'],
  ['Sites and drawings', '"Open Dunboyne" (any site name), "drawing ground floor", "pin 14", "new site"'],
  ['On a pin', '"Next", "previous", "done", "inspection", "materials", "photos", "result", "history", "take a photo"'],
  ['Answers', '"Question 3 fail", "question 5 pass", "question 2 not applicable", "all pass", "the rest pass"'],
  ['Notes and result', '"Add a note closer leaking", "note on question 3 hinge loose", "door passed", "no access"'],
  ['Hands-free', '"Read the next question" (it reads it out, you answer pass / fail / N/A, it reads the next one; say "stop" to end), "read question 5", "yes" / "no" when it asks "Do this?"'],
  ['Gloves', '"Big buttons on" / "big buttons off" (or "glove mode on")'],
  ['Tasks', '"Add a task order drop seals for Kells on Friday" (today, tomorrow, a day name or next week)'],
  ['Work', '"Sign in", "sign out", "start service", "end service", "pause", "resume", "scan a label", "sync", "back up", "receipt"'],
];

// yes / no to "Do this?" (owner, 25 Dec 2026: answer by voice instead of tapping)
export const isYes = (t) => /^(yes|yeah|yep|yup|ya|aye|do it|go ahead|ok|okay|okay do it|confirm|correct|thats right|yes please|go on|grand)\b/.test(norm(t));
export const isNo = (t) => /^(no|nope|nah|cancel|stop|dont|do not|leave it|never mind|wrong)\b/.test(norm(t));

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// the due day said at the end of a task: today, tomorrow, (on / next / this) Monday … Sunday, next week (Monday)
export function dueFrom(text, now = new Date()) {
  let t = norm(text);
  let due = '';
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let m = t.match(/\s*(?:for |on |by |due )?(today|tonight|tomorrow|tomorrow morning|tomorrow afternoon)$/);
  if (m) { if (m[1].startsWith('tomorrow')) d.setDate(d.getDate() + 1); due = iso(d); t = t.slice(0, m.index).trim(); }
  m = !due && t.match(/\s*(?:for |on |by |due )?(next |this )?(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/);
  if (m) {
    let add = (DAYS.indexOf(m[2]) - d.getDay() + 7) % 7 || 7;
    if (m[1] === 'next ' && add < 7) add += 7;
    d.setDate(d.getDate() + add); due = iso(d); t = t.slice(0, m.index).trim();
  }
  m = !due && t.match(/\s*(?:for |by )?next week$/);
  if (m) { d.setDate(d.getDate() + (((1 - d.getDay() + 7) % 7) || 7)); due = iso(d); t = t.slice(0, m.index).trim(); }
  t = t.replace(/\s+(for|on|by|due)$/, '').trim();
  return { title: t ? t.charAt(0).toUpperCase() + t.slice(1) : '', due };
}
