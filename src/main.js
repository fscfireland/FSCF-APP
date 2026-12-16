// FSCF Ireland Ltd — main app: screens, navigation and the door record.

import * as db from './db.js';
import { logbookPdf } from './logbook.js';
import {
  STATUSES, statusById, DEFAULT_DOOR_TYPES, DEFAULT_DEFECTS, LEAF_CONFIGS, OLD_LEAF, DEFAULT_ACTIONS, DEFAULT_QUESTIONS, OLD_8_POINT_IDS, setDefectCosts, defectCostSummary, DEFAULT_MATERIALS,
  ANSWERS, doorActions, materialsTotal, labourTotal, euro, questionsFor, drawDemoPlan, SCHEMES, DEFAULT_SCHEME, useScheme,
  setCustomSchemes, allSchemes, schemeById, OPTIONAL_STATUSES, statusesInUse, matLabel, zoneText, MATERIALS_VERSION, OLD_DOOR_TYPES, DOOR_TYPES_VERSION, DOOR_TYPE_NOTES, doorTypeGroup, FD_STATUSES, fdStatusNote, exitKindOf,
  DEFAULT_RISKS, NO_RISK, parseZones, zonesToText, DEFAULT_CATEGORIES, DEFAULT_WORK_TYPES, isInspected,
  DEFAULT_SIGNS, SIGN_FACES, signsNeeded, MAT_CATEGORIES, matCat, defectCat, QUESTION_DEFECT, defaultProductsFor, fillDefectProducts, uncostedFails, costAllFails, DEFAULT_KITS, KIND_IDS, kindForWork, DEFAULT_TEMPLATES,
} from './defaults.js';
import { PlanViewer } from './viewer.js';
import { importDrawing, compressImage, thumbFromCanvas, loadPdfJs, pdfThumb } from './files.js';
import { TOOLS as AI_TOOLS, systemPrompt, makeRunner, activityText } from './assistant.js';
import { exportProjectXlsx, exportRemedialXlsx, exportPricingXlsx, exportProductionXlsx } from './export.js';
import { startCaps, setHeadTexts, capsPdf, capsWorkbook, ltd } from './caps.js';
import { ARTS, suggestArt, artRemedial } from './arts.js';
import { registerPdf, registerXlsx, PHOTO_STAGES, stageLabel } from './fstop.js';
import { BUILTIN_FORMS, FORMS_FOLDER, ITEM_TYPES, OFFER_AT, OFFER_WORK, ANS, newItem, newTemplate, isAnswered, countItems, formPdf } from './forms.js';
import { REPLACEMENTS, SUPPLY, FIELD_TYPES, DEFAULT_FIELD_SECTIONS, QMARK_SECTION, MFSS_SECTION, FSTOP_SECTION, switchSectionsFor, sectionsFor, ratingOf, swingOf, missingFor, readFwAttrs } from './fields.js';
import { exportProjectPdf, exportRemedialPdf, loadJsPdf as loadJsPdfLib } from './report.js';
import { readWorkbook, nextNumbers, totals, tabName, quotePdf, quoteXlsx, sellPrice, money, priceDoors, nextPd, pdName, pad3, WORK_TYPES, STATUSES as Q_STATUSES, VAT_RATES, isInspection, suggestCustomerId, readableTag } from './quotes.js';
import { parseDoorFile, downloadTemplate, matchListValue } from './importer.js';
import { doorMapURL } from './minimap.js';
import { getPosition, geoError, gpsText, mapLink } from './geo.js';
import { mountMap } from './sitemap.js';
import { signaturePad } from './signature.js';
import { buildRams, ramsHtml, ramsPdf, WORKS, TRADES } from './rams.js';
import { TALKS, LETTERS, quizScore, tbtPdf } from './toolbox.js';
import { ASP_TITLE, ASP_INTRO, ASP_STEPS, ASP_ITEMS, ASP_SOURCE, aspPdf } from './aspergillus.js';
import { SEED_TOOLS, TOOL_SEED_SRC } from './tool-seed.js';
import { SEED_STOCK, STOCK_SEED_SRC, SEED_STOCK2, STOCK2_SRC, SEED_STOCK3, STOCK3_SRC, SUP_DETAILS, RT_STOCK, RT_SUPPLIER, RT_ITEMS, RT_PRICES, RT_SRC, STOCK_CATS, guessStockCat } from './stock-seed.js';
import { SEED_LADDERS, SEED_CHECKS } from './ladder-seed.js';
import * as sync from './sync.js';
import { TS_DEFAULTS, TS_NOTE, TS_CATS, TS_LEAVE, catOf, catLabel, distM, onSite, weekStartOf, weekSheet, hm, timesheetPdf, origNote } from './timesheet.js';
import { ITEMS as LAD_ITEMS, LADDER_TYPES, MATERIALS as LAD_MATERIALS, METHODS as LAD_METHODS, INTERVAL_DAYS, FORM_REF as LAD_REF, INTERVAL_REF, itemApplies, ladderStatus, STATUS_LABEL as LAD_STATUS, ladderPdf } from './ladders.js';
import { stockPdf, toolsPdf, docRegisterPdf } from './listpdf.js';
import { DC_FIRST, DC_REF, DC_PRACTICE, DC_GROUPS, CHK_NOS, fnv, dcDate, setDocRows, setDocExtra, docEntries, docEntry, docHistory, docCurrent, docSnap, stampText, sweepRows, changeLines, ramsKey } from './doccontrol.js';
import { coForm, coWire, coLine } from './clearop.js';
import { markupPhoto, plainThumb } from './photomark.js';
import { SIGNS, STOP_WORDS, SIGN_FOLDER, SIGN_REF, WORKS as SIGN_WORKS, ARROWS as SIGN_ARROWS, signsPdf, signControl, signRev, signNo, setSignControl } from './signs.js';
import { INC_FORMS, INC_FOLDER, REF as INC_REF, incidentPdf, incidentRegisterPdf, incAnswer } from './incidents.js';
import { PAYEE_SEED, ROW_SEED, SEED_FILE, RCT_RATES, RCT_REF, rowKey, buildSpend, spendYears, byPayee, looksLikeRct20 } from './spend.js';
import { CDOC_SEED, CDOC_CATS, CDOC_FOLDER, PACK_FOLDER, CDOC_WARN_DAYS, cdocStatus, contractorPackPdf } from './compdocs.js';
import { MODULES, TRAINING_REV, TRAINING_DRIVE_FOLDER, moduleTitle, fileUrl, fileDownload } from './training.js';
import { LIB_DOCS, LIB_LINKS, OTHER_SECS } from './techlib.js';
import { splitModules } from './trainsplit.js';
import { makeCode, allCustomers, customerLabel, emailList, gmailCompose, phoneList, telHref } from './customers.js';
import { IRON_MAINT, DEFAULT_REMEDIAL_TEXT, remedialItems, remedialProgress, projectProgress } from './remedial.js';
import { MK_COLORS, TOOLS, TEXT_SIZES, LINE_W, renderSvg, lineLengthPx, fmtLength, measureText, SYMBOLS, SYM_SIZES, symOf, symbolRows } from './markup.js';
import { isVideo, videoInfo, fmtDuration, fmtSize, cleanLink } from './media.js';
import { saveDoor, logEvent, setActor, snapshotOf, tagPhotosForSnapshot, photoInView, addMonths, FREQUENCIES, freqText } from './history.js';
import { emptyFilter, isFiltered, applyFilter, filterOptions, describeFilter } from './filters.js';
import {
  collLabel, listCollections, activeCollection, plansIn, suggestName, copyCollection, renameCollection, deleteCollection,
  splitColl, joinColl, isFolderPick, inColl, listFolders, sectionLabel, renameFolder,
} from './collections.js';
import { backupProjects, backupFile, canShareFile, restoreBackup, backupToDrive, fileToDrive, driveDownload, driveError, DRIVE_REASONS } from './backup.js';
import { readChecklistFile, guessDefect, downloadChecklist } from './checkimport.js';
import { readFieldwire, ratingToType } from './fieldwire.js';
import { textDoors, readerEstimate, readerGrid } from './drawingtext.js';
import { loadScript, saveFile, safeName, loadSheetJS } from './files.js';
import { startVoice } from './voice.js';
import { statementRows, statementPdf } from './statement.js';
import { writeIntoWorkbook } from './bookwriter.js';
import { roundLogo } from './logo.js';
import { buildAgenda, saveIcs, connectorStatus, CONNECT_HELP, connectorError, addToCalendar, gmailDraft, chaseEmail, listEmail, TASKS, CONNECTORS } from './agenda.js';
import { buildLedger, summarise, years as bizYears, businessXlsx, SOURCES as BIZ_SOURCES, isPaid, isDraftInv, archiveOf, compareBooks } from './business.js';
// The drawing reader (Claude vision) is a separate file, loaded when first used
const reader = async () => { await loadScript('reader.js'); return window.FSCFReader; };
const aiDoors = async (...a) => (await reader()).aiDoors(...a);
const testKey = async (...a) => (await reader()).testKey(...a);
const tidyNote = async (...a) => (await reader()).tidyNote(...a);
import { notePdf } from './notes.js';
import { guidePdf, GUIDE, GUIDE_REV, GUIDE_DATE, AUDIENCES } from './guide.js';
import { BRAND_BANNER, BRAND_ROUND, OLD_BANNER_TAIL } from './brandlogo.js';
import { LABEL_KINDS, labelsPdf, monoLogo, doorIdFrom, startCamera, decodePhoto, doorLink, nfcSupported, nfcWrite, nfcRead, NFC_HELP } from './labels.js';
import { LIB, DEFAULT_LIB_FOLDERS, fileFolders, guessFolder, fileKind, KIND_LABEL, projectFiles, addFiles, addBlob, openFile, downloadFile } from './projectfiles.js';
import { CLOSE_ANSWERS, passAnswer, failAnswer, closeQuestions, planKey, closeoutOf, serviceOf, isLive, liveKeys, startService, reopenService, sessionsOf, isRunning, elapsedMs, fmtDuration as fmtJobTime, pauseService, resumeService, saveSessions, recordWeather, weatherDays, weatherLine, todayDublin, WEATHER_SOURCE } from './closeout.js';
import { fmtSize as fmtBytes } from './media.js';
import { newSketch, renderSketch, openSketchEditor } from './sketch.js';
import { THEME_BG } from './themebg.js';
import { doorTypesPdf } from './doortypes.js';
document.documentElement.style.setProperty('--theme-bg', `url("${THEME_BG}")`);
import { icon, $, $$, esc, toast, toastAction, dialog, confirmBox, busy, fmtDate, today, makeSortable } from './ui.js';

const app = document.getElementById('app');
const sheetRoot = document.getElementById('sheet-root');

// ---------- state & navigation ----------
let state = { view: 'projects' };
const stack = [];
let mountedKey = '';
let viewer = null;
let lists = null; // settings: door types, defects, inspector
const urls = new Set(); // object URLs to clean up per screen

function viewKey(s) {
  return [s.view, s.projectId, s.planId, s.tab, s.quoteId].join('|');
}

// The phone's back button works through browser history when the app runs
// on its own. Inside the Claude app's viewer we keep navigation in memory.
const useHistory = !window.claude;

function go(next, { replace = false } = {}) {
  if (!replace) {
    stack.push(state);
    if (useHistory) {
      try {
        history.pushState({ d: stack.length }, '');
      } catch {
        /* ignore */
      }
    }
  }
  state = { ...next };
  render();
}

function back() {
  if (!stack.length) return;
  if (useHistory) history.back(); // popstate does the work
  else popState();
}

function popState() {
  if (!stack.length) return;
  state = stack.pop();
  render();
}
window.addEventListener('popstate', popState);
// test address only (?qa=1): lets the screen checks open any page directly
if (/[?&]qa=1\b/.test(location.search)) window.__qa = { go: (x) => go(x), talks: () => TALKS, toastAction: (m, l, f) => toastAction(m, l, f), guide: () => GUIDE, saveLists: (x) => saveLists(x), state: () => state, customers: () => customerList(), tsSat: (f) => tsSaturday(f), tsPer: (c, n) => { const p = tsMailPeriod(c, n ? new Date(n) : new Date()); return p && { ...p, weeks: p.weeks.map(dayIso) }; }, tsMailSend: (c) => tsMailSend(tsMailPeriod(c)), db, doorTypes: (o) => doorTypesPdf(o), signs: (items) => signsPdf(items.map(([id, opts]) => ({ sign: SIGNS.find((g) => g.id === id), opts }))), sketchImage: (s) => sketchImage(s), backupFile: (p) => backupFile(p), pdf: (p, o) => exportProjectPdf(p, {}, { returnBlob: true, ...o }) };

// Redraw the current screen from the database
function refresh() {
  mountedKey = '';
  return render();
}

function objUrl(blob) {
  const u = URL.createObjectURL(blob);
  urls.add(u);
  return u;
}

async function loadLists() {
  const s = await db.get('settings', 'lists');
  lists = {
    id: 'lists', doorTypes: DEFAULT_DOOR_TYPES, defects: DEFAULT_DEFECTS, actions: DEFAULT_ACTIONS,
    questions: DEFAULT_QUESTIONS, materials: DEFAULT_MATERIALS, risks: DEFAULT_RISKS, categories: DEFAULT_CATEGORIES, workTypes: DEFAULT_WORK_TYPES, fieldSections: DEFAULT_FIELD_SECTIONS, inspector: '', logoBanner: BRAND_BANNER, logoRound: BRAND_ROUND, ...(s || {}),
  };
  if (lists.qmSecAdded !== 4) {
    // BM TRADA grade level on every fire door; architrave survey switched on per door (Nov 2026);
    // penetration details on every fire stopping pin (11 Dec 2026)
    lists.fieldSections = [...(lists.fieldSections || DEFAULT_FIELD_SECTIONS).filter((x) => x.id !== 'qm' && x.id !== 'mfss' && x.id !== 'fs'), QMARK_SECTION, MFSS_SECTION, FSTOP_SECTION];
    lists.qmSecAdded = 4;
  }
  setActor(lists.inspector);
  setCustomSchemes(lists.customSchemes);
  if (s?.materials && (s.matVersion || 1) < MATERIALS_VERSION) {
    const have = new Set(s.materials.map((m) => m.id));
    const sample = Object.fromEntries(DEFAULT_MATERIALS.map((m) => [m.id, m.cost]));
    const merged = [...s.materials, ...DEFAULT_MATERIALS.filter((m) => !have.has(m.id))]
      .map((m) => ({ ...m, cat: matCat(m), cost: Number(m.cost) ? m.cost : sample[m.id] ?? m.cost }));
    await saveLists({ materials: merged, matVersion: MATERIALS_VERSION });
  }
  if ((s?.typesVersion || 1) < DOOR_TYPES_VERSION) {
    const swap = (t) => OLD_DOOR_TYPES[t] || t;
    const fix = (list) => {
      // renamed types go back to their place in the standard order (e.g. final exits beside Non-rated)
      const out = [...new Set((list || []).filter((t) => !OLD_DOOR_TYPES[t]))];
      for (const [i, t] of DEFAULT_DOOR_TYPES.entries()) if (!out.includes(t)) out.splice(Math.min(i, out.length), 0, t); // adds E30Sa4 / E60Sa4
      return out;
    };
    const kits = Object.fromEntries(Object.entries(s?.kits || {}).map(([k, v]) => [k, v.doorTypes ? { ...v, doorTypes: v.doorTypes.map(swap) } : v]));
    await saveLists({ ...(s?.doorTypes ? { doorTypes: fix(s.doorTypes) } : {}), ...(s?.kits ? { kits } : {}), typesVersion: DOOR_TYPES_VERSION });
    for (const d of await db.all('doors')) {
      if (OLD_DOOR_TYPES[d.doorType]) await db.put('doors', { ...d, doorType: OLD_DOOR_TYPES[d.doorType] });
    }
  }
  if (!lists.q8Removed) {
    // the old 8-point fire door check is deleted (owner, 26 Nov 2026); answers already given stay on those doors
    const old = new Set(OLD_8_POINT_IDS);
    await saveLists({ questions: (lists.questions || []).filter((q) => !old.has(q.id)), q8Removed: true });
  }
  if (s?.defects && (s.defVersion || 1) < 2) {
    const have = new Set(s.defects.map((d) => d.label));
    const add = DEFAULT_DEFECTS.filter((d) => !have.has(d.label));
    await saveLists({ defects: [...s.defects, ...add], defVersion: 2 });
  }
  // Customer emails found in the owner's sent Gmail (27 Nov 2026), built into this release: kept on the device
  if (__GMAIL_CONTACTS__ && __GMAIL_CONTACTS__.emails && lists.gmailContactsFrom !== __GMAIL_CONTACTS__.from) {
    await saveLists({ gmailContacts: { ...(lists.gmailContacts || {}), ...__GMAIL_CONTACTS__.emails }, gmailContactsFrom: __GMAIL_CONTACTS__.from });
  }
  // My files: a Technical guidance folder (owner, 27 Nov 2026), added once to a saved folder list
  if (lists.libFolders?.length && !lists.tgdFolder1 && !lists.libFolders.some((x) => /technical guidance/i.test(x))) {
    await saveLists({ libFolders: [lists.libFolders[0], 'Technical guidance', ...lists.libFolders.slice(1)], tgdFolder1: true });
  }
  if (!lists.defSweep1) {
    // every fail item already recorded on a door, or named by a checklist question, joins its defect list
    try {
      const byKind = new Map();
      const plans = Object.fromEntries((await db.all('plans')).map((x) => [x.id, x]));
      for (const d of await db.all('doors')) for (const x of d.defects || []) { const k = kindOfDoor(d, plans[d.planId]); (byKind.get(k) || byKind.set(k, []).get(k)).push(x); }
      for (const k of kindIds()) for (const q of kitOf(k).questions || []) { const label = q.defect || QUESTION_DEFECT[q.id]; if (label) (byKind.get(k) || byKind.set(k, []).get(k)).push({ label, remedial: '' }); }
      for (const [k, items] of byKind) await addToDefectList(items, kitOf(k) ? k : 'fd');
    } catch (err) { console.error(err); }
    await saveLists({ defSweep1: true });
  }
  if (!lists.fwWord1) {
    try {
      for (const d of await db.all('doors')) if (/Fieldwire/i.test(d.notes || '')) await db.put('doors', { ...d, notes: d.notes.replace(/Fieldwire plan:/g, 'Source plan:').replace(/Fieldwire/gi, 'report') });
      for (const f of await db.all('files')) if (/Fieldwire/i.test(f.notes || '')) await db.put('files', { ...f, notes: f.notes.replace(/Original Fieldwire report/g, 'Original report').replace(/Fieldwire/gi, 'report') });
      if (lists.libFolders?.length && !lists.libFolders.includes('Training')) await saveLists({ libFolders: [lists.libFolders[0], 'Training', ...lists.libFolders.slice(1)] });
    } catch (err) { console.error(err); }
    await saveLists({ fwWord1: true });
  }
  if (!lists.exitSign1) {
    // fire exit signage checks (owner, 6 Dec 2026): saved copies of the EN 1125 / EN 179 checklists get the new sign
    // wording and defects; the old I.S. 3217 (emergency lighting) reference is taken off the exit sign remedial
    try {
      const kits = { ...(lists.kits || {}) }; let changed = false;
      for (const kind of ['fdpanic', 'fdemerg']) {
        const own = kits[kind]; const t = templateOf(kind);
        if (!own || !t) continue;
        const rules = [[/push bar to open/i, /^OPERATING SIGN/], [/^operating sign fitted/i, /^OPERATING SIGN/], [/^fire exit sign at the right/i, /^FIRE EXIT SIGN/], [/fire exit keep clear" sign on/i, /^KEEP CLEAR SIGN/]];
        const pick = (txt) => { const r = rules.find(([re]) => re.test(txt)); return r && t.questions.find((q) => r[1].test(q.text)); };
        const qs = own.questions?.map((q) => { const n = !/^[A-Z ]+:/.test(q.text || '') && pick(q.text || ''); return n ? { ...q, text: n.text, defect: n.defect || q.defect } : q; });
        const extra = (t.extraDefects || []).map(([label, remedial]) => ({ label, remedial }));
        const defs = own.defects && [...own.defects.map((d) => (/I\.S\. 3217/.test(d.remedial || '') ? { ...d, remedial: d.remedial.replace('I.S. 3217 / ISO 7010', 'I.S. EN ISO 7010').replace('correct exit signage', 'correct fire exit signage') } : d)), ...extra.filter((x) => !own.defects.some((y) => y.label === x.label))];
        kits[kind] = { ...own, ...(qs ? { questions: qs } : {}), ...(defs ? { defects: defs } : {}) }; changed = true;
      }
      if (changed) await saveLists({ kits });
    } catch (err) { console.error(err); }
    await saveLists({ exitSign1: true });
  }
  if (!lists.bannerLtd1) {
    // the built-in banner now reads "FSCF Ireland Ltd" (owner, 13 Dec 2026); swap it only where the old built-in one is saved
    const bd = lists.logoBanner?.data || '';
    await saveLists({ bannerLtd1: true, ...(bd.endsWith(OLD_BANNER_TAIL) ? { logoBanner: { ...lists.logoBanner, data: BRAND_BANNER.data } } : {}) });
  }
  if (!lists.shedStores1) {
    // tools and stock items kept in the "Shed" are now kept in "Stores" (owner, 12 Dec 2026); the move log is not touched
    try {
      for (const t of await db.all('settings')) {
        if ((t.kind !== 'tool' && t.kind !== 'stock') || !(/^shed$/i.test(t.kept || '') || /^shed$/i.test(t.keptType || ''))) continue;
        await db.put('settings', { ...t, kept: /^shed$/i.test(t.kept || '') ? 'Stores' : t.kept, keptType: 'Stores' });
      }
    } catch (err) { console.error(err); }
    await saveLists({ shedStores1: true });
  }
  if (!lists.leafEp1) {
    // "SADD Equal pair" is now "SADD EP" (owner, 3 Dec 2026)
    try { for (const d of await db.all('doors')) if (OLD_LEAF[d.leaf]) await db.put('doors', { ...d, leaf: OLD_LEAF[d.leaf] }); } catch (err) { console.error(err); }
    await saveLists({ leafEp1: true });
  }
  if (!lists.naSweep1) {
    try { for (const d of await db.all('doors')) { const k = d.kind || (await db.get('plans', d.planId))?.inspType; if (NA_DEFAULT[k] && naDefaultsFor(d, k) !== d) await db.put('doors', d); } } catch (err) { console.error(err); }
    await saveLists({ naSweep1: true });
  }
  refreshDefectCosts();
  return lists;
}
// the owner's cost for every fail item, from every checklist's defect list
function refreshDefectCosts() {
  try { setDefectCosts(kindIds().map((k) => kitOf(k).defects || [])); } catch { setDefectCosts([lists?.defects || []]); }
}

// ---------- Inspection types ("kits") ----------
// Fire doors use the main lists; dampers, fire alarm, emergency lighting and
// extinguishers keep their own checklist, defects and item types in lists.kits.
let kindNow = 'fd'; // the type of the pin on screen, or being edited in Settings
let planKind = 'fd'; // the type new pins on the drawing on screen will get
// Checklist templates: shipped ones (DEFAULT_TEMPLATES) and your own (lists.customKits)
const templateOf = (id) => DEFAULT_TEMPLATES[id] || (lists.customKits || []).find((x) => x.id === id) || null;
// every type and checklist, in order: the five types, then the templates under them
function kindIds() {
  const hidden = new Set(lists.hiddenKits || []);
  const tpl = [...Object.keys(DEFAULT_TEMPLATES), ...(lists.customKits || []).map((x) => x.id)].filter((id) => !hidden.has(id));
  const base = (id) => templateOf(id)?.base || 'fd';
  return KIND_IDS.flatMap((k) => [k, ...tpl.filter((t) => base(t) === k)]);
}
function kitOf(kind) {
  const t = kind && kind !== 'fd' && !DEFAULT_KITS[kind] ? templateOf(kind) : null;
  if (t) {
    const b = kitOf(t.base || 'fd');
    const own = lists.kits?.[kind] || {};
    const extra = (t.extraDefects || []).map(([label, remedial]) => ({ label, remedial }));
    return {
      ...b, ...t, ...own, id: kind, base: t.base || 'fd',
      questions: (own.questions?.length ? own.questions : null) || t.questions || b.questions,
      defects: own.defects || (extra.length ? [...b.defects, ...extra.filter((x) => !b.defects.some((y) => y.label === x.label))] : b.defects),
      doorTypes: own.doorTypes || t.doorTypes || b.doorTypes,
    };
  }
  if (!kind || kind === 'fd' || !DEFAULT_KITS[kind]) {
    return { id: 'fd', base: 'fd', name: 'Fire doors', item: 'Door', report: 'Fire Door Inspection Report', questions: lists.questions || [], defects: lists.defects || [], doorTypes: lists.doorTypes || [] };
  }
  return { id: kind, base: kind, ...DEFAULT_KITS[kind], ...(lists.kits?.[kind] || {}) };
}
// door type note on the pin: Sa4 is left off the screen (owner, 3 Dec 2026); the PDF report keeps every note
const screenTypeNote = (t) => (/sa4/i.test(t || '') ? '' : DOOR_TYPE_NOTES.find(([re]) => re.test(t || ''))?.[1] || '');
const kcls = (k) => 'k-' + (kitOf(k).base || k);
const kq = () => kitOf(kindNow).questions || [];
const kd = () => kitOf(kindNow).defects || [];
const kt = () => kitOf(kindNow).doorTypes || [];
async function saveKit(patch, kind = kindNow) {
  if (!kind || kind === 'fd' || (!DEFAULT_KITS[kind] && !templateOf(kind))) return saveLists(patch);
  return saveLists({ kits: { ...(lists.kits || {}), [kind]: { ...(lists.kits?.[kind] || {}), ...patch } } });
}
const kindOfPlan = (plan) => plan?.inspType || 'fd';
// Final exit doors: the location always starts with the check's name, then the operative types the place
// (owner, 3 Dec 2026), e.g. "Final exit (emergency) – back corridor". An older "Final exit…" start is replaced.
const EXIT_PREFIX = { fdemerg: 'Final exit (emergency) – ', fdpanic: 'Final exit (panic) – ' };
function withExitPrefix(loc, kind) {
  const pre = EXIT_PREFIX[kind];
  if (!pre) return loc;
  const rest = String(loc || '').replace(/^\s*final exit\b\s*(\(?\s*(emergency|panic)\s*\)?)?\s*[–\-:·]?\s*/i, '');
  return pre + rest;
}
const kindOfDoor = (d, plan) => {
  const k = d?.kind || plan?.inspType || 'fd';
  // a final exit (EN 179 / EN 1125) on a check with no questions gets its own exit checklist (owner, 3 Dec 2026)
  const x = exitKindOf(d?.doorType);
  if (x && x !== k && DEFAULT_TEMPLATES[x] && !(kitOf(k).questions || []).length) return x;
  return k;
};
// Questions that start as N/A on every door once it is looked at, whatever the other answers or the result,
// and are changed by hand only where known (owner, 27 Nov 2026). HSE 6-point check Q1 "Have any noted faults in
// the fire register been addressed?": FSCF can't know whether earlier remedial repairs were carried out, so N/A
// unless known (FSCF practice, owner's instruction 27 Nov 2026).
const NA_DEFAULT = { fd6: ['fd6-1'] };
const NA_NOTE = 'N/A by default: earlier repairs not known (FSCF practice). Change it where you know.';
const isNaDefault = (id) => Object.values(NA_DEFAULT).some((ids) => ids.includes(id));
function naDefaultsFor(d, kind) {
  const ids = NA_DEFAULT[kind];
  if (!ids || !d) return d;
  const checks = d.checks || {};
  const touched = (d.status && d.status !== 'not_inspected') || Object.entries(checks).some(([id, c]) => c?.answer && !ids.includes(id));
  const missing = ids.filter((id) => !checks[id]?.answer);
  if (!touched || !missing.length) return d;
  const next = { ...checks };
  for (const id of missing) next[id] = { ...next[id], text: (kitOf(kind).questions || []).find((q) => q.id === id)?.text || next[id]?.text || '', answer: 'na' };
  return { ...d, checks: next };
}
db.beforePut('doors', async (d) => {
  const plan = d.planId ? await db.get('plans', d.planId) : null;
  const ek = kindOfDoor(d, plan);
  if (EXIT_PREFIX[ek] && (d.location || '') !== withExitPrefix(d.location, ek)) d = { ...d, location: withExitPrefix(d.location, ek) };
  return naDefaultsFor(d, d.kind || plan?.inspType || 'fd');
});
// Every fail item recorded anywhere joins its checklist's defect list
// (Settings › Defect list), so it can be given a cost (owner, 26 Nov 2026).
async function addToDefectList(items, kind = kindNow) {
  const list = kitOf(kind).defects || [];
  const have = new Set(list.map((x) => (x.label || '').trim().toLowerCase()));
  const fresh = [];
  for (const it of items) {
    const label = (it?.label || '').trim();
    if (!label || have.has(label.toLowerCase())) continue;
    have.add(label.toLowerCase());
    fresh.push({ label, remedial: it.remedial || '' });
  }
  if (fresh.length) await saveKit({ defects: [...list, ...fresh] }, kind);
  return fresh.length;
}
// every type's questions (for exports covering several types)
const allQuestions = () => kindIds().flatMap((k) => kitOf(k).questions || []);

async function saveLists(patch) {
  // when each setting last changed, so two devices' changes merge setting by setting (mergeSetting, sync)
  const at = new Date().toISOString();
  const keyAt = { ...(lists._keyAt || {}) };
  for (const k of Object.keys(patch)) keyAt[k] = at;
  lists = await db.put('settings', { ...lists, ...patch, _keyAt: keyAt });
  if ('defects' in patch || 'kits' in patch) refreshDefectCosts();
  setActor(lists.inspector);
  setCustomSchemes(lists.customSchemes);
  registerHeadTexts();
  if ('questions' in patch || 'kits' in patch || 'customKits' in patch || 'hiddenKits' in patch) docSweepSoon();
}

// Questions, defects and remedials keep "HEADING: rest as written" in reports
function registerHeadTexts() {
  try {
    const t = [];
    for (const k of kindIds()) {
      const K = kitOf(k);
      for (const q of K.questions || []) t.push(q.text);
      for (const d of K.defects || []) t.push(d.label, d.remedial);
    }
    for (const d of lists.defects || []) t.push(d.label, d.remedial);
    t.push(IRON_MAINT.label, IRON_MAINT.remedial);
    for (const x of ARTS) for (const [id] of x.options) t.push(artRemedial(`${x.no}|${id}`));
    setHeadTexts(t);
  } catch (e) {
    console.warn(e);
  }
}

// ---------- render ----------
async function render() {
  document.body.classList.toggle('prices-locked', !priced());
  // a customer only ever sees the portal (roadmap 5), redrawn on every change
  document.body.classList.toggle('is-portal', myRole === 'customer' && state.view !== 'settings');
  if (myRole === 'customer' && state.view !== 'settings') { mountedKey = null; updateTabBar(); await renderPortal(); return; }
  // owner, 6 Dec 2026 (tested the portal with a private email and saw the home screen): a signed-in account that is not
  // staff never sees the app, and on the web address a device with no work of its own opens on a sign-in page
  // owner, 9 Dec 2026 (a stranger opened the web address): on the web address NOBODY sees the app without signing in to a
  // staff account (owner / operative); the "open without signing in" button is gone and Settings is no way round it
  if (!myRole && (state.view !== 'settings' || await needsGate())) {
    const st = await sync.status();
    if (st.role) myRole = st.role;
    if (myRole === 'customer') { document.body.classList.add('is-portal'); mountedKey = null; updateTabBar(); await renderPortal(); return; }
    if (!myRole && (st.user || await needsGate())) { document.body.classList.add('is-portal'); mountedKey = null; updateTabBar(); await renderGate(st); return; }
  }
  const key = viewKey(state);
  if (key !== mountedKey) {
    mountedKey = key;
    viewer?.destroy();
    viewer = null;
    repViewer?.destroy();
    repViewer = null;
    urls.forEach((u) => URL.revokeObjectURL(u));
    urls.clear();
    window.scrollTo(0, 0);
    if (isOperative() && ['bizhub', 'business', 'pricing', 'quotes', 'quote', 'customers', 'cdocs', 'spend'].includes(state.view)) {
      // the business side is the owner's only (roadmap 3)
      app.innerHTML = `<header class="bar"><button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button><div class="bar-title"><b>Owner only</b></div></header><main class="page"><section class="empty"><h1 class="h1">For the owner only</h1><p class="muted">Prices, quotes, invoices, customers and the business pages are for the owner. Sites, drawings, doors, Health &amp; safety and Tools are all open to you.</p></section></main>`;
      $('#back').onclick = back;
    } else if (state.view === 'projects') await renderProjects();
    else if (state.view === 'project') await renderProject();
    else if (state.view === 'plan') await renderPlan();
    else if (state.view === 'settings') await renderSettings();
    else if (state.view === 'library') await renderLibrary();
    else if (state.view === 'quotes') await renderQuotes();
    else if (state.view === 'pricing') await renderPricing();
    else if (state.view === 'business') await renderBusiness();
    else if (state.view === 'schedule') await renderSchedule();
    else if (state.view === 'repairsAll') await renderRepairsAll();
    else if (state.view === 'bizhub') await renderBizHub();
    else if (state.view === 'quote') await renderQuoteDoc();
    else if (state.view === 'assistant') await renderAssistant();
    else if (state.view === 'customers') await renderCustomers();
    else if (state.view === 'hs') await renderHealthSafety();
    else if (state.view === 'docreg') await renderDocReg();
    else if (state.view === 'tools') await renderTools();
    else if (state.view === 'links') await renderLinks();
    else if (state.view === 'forms') await renderForms();
    else if (state.view === 'form') await renderFormFill();
    else if (state.view === 'formTpl') await renderFormTpl();
    else if (state.view === 'cdocs') await renderCompanyDocs();
    else if (state.view === 'spend') await renderSpend();
    else if (state.view === 'notes') await renderNotes();
    else if (state.view === 'sitemap') await renderSiteMap();
    else if (state.view === 'note') await renderNote();
    else if (state.view === 'stock') await renderStock();
    else if (state.view === 'time') await renderTimesheet();
    else if (state.view === 'portalAdmin') await renderPortalAdmin();
  } else if (state.view === 'plan') {
    await refreshPins();
  }
  updateTabBar();
  await renderSheet();
}

// ---------- Projects list ----------
async function renderProjects() {
  setTimeout(() => checkOldVisits().catch(() => {}), 1200);
  if (!handTimer) { // once per app open (renderProjects runs every time Home is drawn)
    handTimer = setInterval(() => handCheck().catch(() => {}), 60e3);
    seedLadders().catch((err) => console.error(err));
    setTimeout(() => seedTools().then(() => seedStock()).then(() => seedRoundtower()).catch((err) => console.error(err)), 7000);
  }
  const projects = (await db.all('projects')).sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.updatedAt.localeCompare(a.updatedAt));
  const allDoors = await db.all('doors');
  const allPlans = await db.all('plans');
  const plansBy = {};
  for (const pl of allPlans) (plansBy[pl.projectId] ||= []).push(pl);
  // each card shows the project's current collection
  const byProject = {};
  const collOf = {};
  for (const p of projects) {
    const pls = plansBy[p.id] || [];
    const coll = activeCollection(p, pls);
    const ids = new Set(plansIn(pls, coll).map((x) => x.id));
    byProject[p.id] = allDoors.filter((d) => d.projectId === p.id && (ids.has(d.planId) || (!d.planId && inColl(d.collection || '', coll))));
    collOf[p.id] = listCollections(pls).length > 1 || coll ? collLabel(coll) : '';
  }

  // services that have been started and not yet ended
  const live = [];
  for (const p of projects) {
    for (const k of liveKeys(p)) {
      const plan = (plansBy[p.id] || []).find((x) => planKey(x.id) === k);
      if (!plan) continue; // drawing deleted
      const ds = allDoors.filter((d) => d.planId === plan.id);
      live.push({ p, k, plan, sv: p.services[k], total: ds.length, done: ds.filter(isInspected).length });
    }
  }
  live.sort((a, b) => b.sv.startedAt.localeCompare(a.sv.startedAt));
  const libCount = (await projectFiles(LIB)).length;
  // shortcuts: the last site worked on, and how many sites / drawings are overdue
  const ls = await db.get('settings', 'lastSite');
  const lastSite = ls && projects.find((p) => p.id === ls.projectId) ? { ...ls, site: projects.find((p) => p.id === ls.projectId).site || 'Site' } : null;
  // Continue: the last pin (or drawing) worked on
  const lastDoor = lastSite?.doorId ? allDoors.find((d) => d.id === lastSite.doorId && d.projectId === lastSite.projectId) : null;
  const contLabel = lastDoor ? `${String(lastDoor.pinNo || '').padStart(3, '0')}${lastDoor.location ? ' · ' + lastDoor.location : ''}` : lastSite ? lastSite.site : '';
  // Today: counts only (never a list), so it stays one line however many doors there are
  const t0 = today();
  const wk = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  const liveIds = new Set(projects.map((p) => p.id));
  const dated = allDoors.filter((d) => d.nextDue && liveIds.has(d.projectId));
  const nOver = dated.filter((d) => d.nextDue < t0).length;
  const nWeek = dated.filter((d) => d.nextDue >= t0 && d.nextDue <= wk).length;
  let nRep = 0;
  for (const p of projects) { const pr = projectProgress(allDoors.filter((d) => d.projectId === p.id)); nRep += Math.max(0, (pr.items || 0) - (pr.done || 0)); }
  const liveN = {};
  for (const l of live) liveN[l.p.id] = (liveN[l.p.id] || 0) + 1;
  const liveHtml = live.length ? `<section class="live-list">
      <h2 class="h2"><span class="live-dot" aria-hidden="true"></span> Live services <span class="muted">${live.length}</span></h2>
      ${live.map(({ p, plan, sv, total, done }) => `<button class="live-card" data-pid="${p.id}" data-plan="${plan.id}">
        <span class="lc-main"><b>${esc(p.site || 'Untitled site')}</b>
          <small class="lc-plan">${icon('plan')} ${esc(planSvcName(plan))}</small>
          <small>${esc([p.workType, p.client].filter(Boolean).join(' · '))}</small>
          <small>${isRunning(sv) ? '<span class="live-dot" aria-hidden="true"></span> Live' : '⏸ Paused'} · started ${esc(fmtWhen(sv.startedAt))} ${timerChip(p, planKey(plan.id)).replace('<button type="button" class="svc-timer svc-act" data-act="time"', '<span class="svc-timer">· </span><span class="svc-timer"').replace('</button>', '</span>')}</small></span>
        <span class="lc-prog"><b>${total ? Math.round((done / total) * 100) : 0}%</b><small>${done}/${total} doors</small>
          <i style="--p:${total ? (done / total) * 100 : 0}%"></i></span>
      </button>`).join('')}
    </section>` : '';

  // grouping and filtering
  const groupBy = 'group'; // projects are listed under their group
  const types = [...new Set(projects.map((p) => p.workType || '').filter(Boolean))].sort();
  const q = (state.projQ || '').toLowerCase();
  const shown = projects.filter((p) =>
    (!q || [p.site, p.client, p.address, p.group, p.workType].join(' ').toLowerCase().includes(q)));
  const keyOf = (p) => (groupBy === 'group' ? p.group : groupBy === 'type' ? p.workType : groupBy === 'client' ? p.client : '') || '';
  const emptyName = { group: 'No group', type: 'Type not set', client: 'No client' }[groupBy] || '';
  // Important sites (owner, 3 Dec 2026): marked with the fire icon, always listed first, whatever their group or client
  const hot = shown.filter((p) => p.important).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
  const sections = new Map();
  for (const p of shown) {
    if (p.important) continue;
    const k = groupBy === 'none' ? '' : keyOf(p);
    (sections.get(k) || sections.set(k, []).get(k)).push(p);
  }
  const ordered = [...sections.entries()].sort((a, b) => (a[0] === '') - (b[0] === '') || a[0].localeCompare(b[0]));
  // owner, 9 Dec 2026: customer groups start folded to save scrolling; a group with a live service opens by itself,
  // and a search opens every group so the matches show. A group the owner opens or closes stays that way (state.grpOpen).
  const grpOpen = state.grpOpen || {};
  const isOpen = (k, list) => (q ? true : k in grpOpen ? grpOpen[k] : list.some((p) => liveN[p.id]));
  const closed = new Set(ordered.filter(([k, list]) => !isOpen(groupBy + ':' + k, list)).map(([k]) => groupBy + ':' + k));
  const hotHtml = hot.length ? `<section class="pgroup pgroup-hot">
        <div class="pgroup-head is-static">${FLAME}<b>Important</b><span class="muted">${hot.length}</span></div>
        <div class="project-list">${hot.map((p) => projectCard(p, byProject[p.id] || [], collOf[p.id], liveN[p.id] || 0)).join('')}</div>
      </section>` : '';
  const groupedHtml = !projects.length ? '' : !shown.length ? '<p class="muted pad">No projects match.</p>' : hotHtml + ordered.map(([k, list]) => groupBy === 'none'
    ? `<div class="project-list">${list.map((p) => projectCard(p, byProject[p.id] || [], collOf[p.id], liveN[p.id] || 0)).join('')}</div>`
    : `<section class="pgroup ${closed.has(groupBy + ':' + k) ? 'is-closed' : ''}" data-k="${esc(groupBy + ':' + k)}">
        <button class="pgroup-head" aria-expanded="${!closed.has(groupBy + ':' + k)}">${icon('down')}<b>${esc(k || emptyName)}</b><span class="muted">${list.length}</span></button>
        <div class="project-list">${list.map((p) => projectCard(p, byProject[p.id] || [], collOf[p.id], liveN[p.id] || 0)).join('')}</div>
      </section>`).join('');

  app.innerHTML = `
    <header class="bar themed">
      <div class="brand"><span class="brand-mark ${lists.logoRound || lists.logoBanner ? 'has-logo' : ''}">${lists.logoRound || lists.logoBanner ? `<img alt="" src="${(lists.logoRound || lists.logoBanner).data}">` : icon('shield')}</span><div class="brand-txt home-brand"><div class="brand-l1"><b>FSCF Ireland Ltd</b><span class="bar-clock" id="bar-clock" aria-label="Date and time">${clockText()}</span></div><small>Fire safety compliance &amp; facilities</small></div></div>
      <span class="bar-btns">
        <button class="icon-btn" id="settings" aria-label="Settings">${icon('gear')}</button>
      </span>
    </header>
    <main class="page">
      ${(() => {
        if (!projects.length) return `<div class="offline-note">${icon('check')} Saved on this device — works with no signal</div>`;
        return '';
      })()}
      <div class="round-row" aria-label="Shortcuts">
        <button type="button" class="rnd-btn" id="qk-note" title="Voice notes" aria-label="Voice notes"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>Notes</span></button>
        <button type="button" class="rnd-btn" id="scan-door" title="Scan a door label" aria-label="Scan a door label">${SCAN_ICON}<span>Scan</span></button>
        ${(() => {
          // owner, 16 Dec 2026: Notes, Scan, Lock and Backup as evenly spaced round copper buttons across the top
          const driveAt = lists.lastDriveAt || (lists.driveBackupFolder ? lists.lastBackupAt : '');
          const days = driveAt ? Math.floor((Date.now() - Date.parse(driveAt)) / 864e5) : null;
          const tone = days === null || days >= 3 ? 'red' : days === 2 ? 'amber' : 'green';
          const when = days === null ? 'not yet' : days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`;
          const said = days === null ? 'Not backed up to Google Drive yet' : `Backed up to Google Drive ${when}`;
          const open = priced();
          const padlock = `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="${open ? 'M8 11V7a4 4 0 0 1 7.5-2' : 'M8 11V7a4 4 0 0 1 8 0v4'}"/></svg>`;
          const lock = lists.libPin ? `<button type="button" class="rnd-btn rnd-lock ${open ? 'is-open' : ''}" id="owner-lock" role="switch" aria-checked="${open ? 'true' : 'false'}" title="${open ? 'Prices shown' : 'Prices hidden'}" aria-label="${open ? 'Prices unlocked: tap to lock' : 'Prices locked: tap to unlock'}">${padlock}<span>${open ? 'Unlocked' : 'Locked'}</span></button>` : '';
          return `${lock}<button type="button" class="rnd-btn rnd-bk bk-${tone}" id="home-backup" title="${esc(said)}" aria-label="${esc(said)}: tap to back up now">${icon('cloud')}<span>Backup</span></button>`;
        })()}
      </div>
      <div class="time-bar" id="time-bar"></div>
      ${liveHtml}
      <div class="tile-pair">
        <button class="lib-card tile ai-card" id="ask-claude">${icon('spark')}<span><b>Ask Claude</b><small>Sites, doors, reports</small></span></button>
        <button class="lib-card tile" id="my-hs">${icon('shield')}<span><b>Health &amp; safety</b><small id="my-hs-sub">RAMS · ladder checks</small></span></button>
        <button class="lib-card tile" id="my-tools">${icon('wrench')}<span><b>Tools &amp; stock</b><small id="my-tools-sub">Tool log · photos · checks</small></span></button>
        <button class="lib-card tile" id="my-files">${icon('folder')}<span><b>My files</b><small>${libCount} file${libCount === 1 ? '' : 's'} · private${lists.libPin ? ' · PIN' : ''}</small></span></button>
        <button class="lib-card tile" id="my-forms">${icon('check')}<span><b>Forms</b><small>Fill in, sign, PDF</small></span></button>
        <button class="lib-card tile" id="my-links">${icon('link')}<span><b>Useful links</b><small>Trade bodies, makers, regs</small></span></button>
      </div>
      ${projects.length ? `<div class="proj-head"><h1 class="h1">Projects <span class="muted">${projects.length}</span></h1><button type="button" class="btn sm" id="proj-map">${icon('pin')} Map</button></div>
      <div class="home-tools">
        <div class="site-pick">
          <label class="search">${icon('search')}<input id="proj-q" type="search" placeholder="Search sites…" title="Search by site, client, area or type" value="${esc(state.projQ || '')}" autocomplete="off"><button type="button" class="icon-btn sm site-dd-btn" id="proj-dd" aria-label="Show all sites" aria-expanded="${state.siteDd ? 'true' : 'false'}">${icon('down')}</button></label>
          <div class="site-dd" id="site-dd" ${state.siteDd ? '' : 'hidden'}>${(() => {
            const list = [...shown].sort((a, b) => (!!b.important - !!a.important) || (a.site || '').localeCompare(b.site || ''));
            return list.length ? list.map((p) => `<button type="button" class="site-dd-row" data-id="${p.id}"><b>${p.important ? FLAME : ''}${esc(p.site || 'Untitled site')}</b><small>${esc([p.client, p.group, p.workType].filter(Boolean).join(' · '))}</small></button>`).join('') : '<p class="muted small pad">No sites match.</p>';
          })()}</div>
        </div>
      </div>` : ''}
      <!-- owner, 14 Dec 2026: Continue row and the Today (overdue) row sit under the site search; Notes row stays at the top -->
      <div class="quick-row qk-under" aria-label="Continue and new">
        <button type="button" class="quick-btn qk-cont" id="qk-cont" ${lastSite ? '' : 'disabled'} title="Continue: ${esc(contLabel || 'nothing yet')}"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4l12 8-12 8z"/></svg><span>Continue</span><small>${esc(contLabel || 'nothing yet')}</small></button>
        <button type="button" class="quick-btn" id="qk-new">${icon('plus')}<span>New site</span></button>
        <button type="button" class="quick-btn" id="qk-quote" title="Quote from report" aria-label="Quote from report">${icon('report')}<span>Quote</span></button>
      </div>
      <div class="today-strip" role="group" aria-label="Today">
        <button type="button" class="today-n ${nOver ? 'is-alert' : ''}" id="td-over"><b>${nOver}</b><small>Overdue</small></button>
        <button type="button" class="today-n" id="td-week"><b>${nWeek}</b><small>Due this week</small></button>
        <button type="button" class="today-n" id="td-rep"><b>${nRep}</b><small>Repairs open</small></button>
      </div>
      <div id="project-groups">${groupedHtml}</div>
      <p class="app-ver muted small"><span class="rev-chip">Rev ${esc(VERSION_TAG.replace(/^app v/, ''))}</span> close and reopen the app to get the latest version</p>
      ${projects.length ? '' : `
        <section class="empty">
          <div class="empty-ico">${icon('door')}</div>
          <h1 class="h1">No projects yet</h1>
          <p>Create a project for each site, upload the floor plan, then tap the plan to pin each fire door.</p>
          <div class="row-btns">
            <button class="btn primary" id="new-project-2">${icon('plus')} New project</button>
            <button class="btn" id="demo">Load demo project</button>
          </div>
        </section>`}
    </main>
    <!-- "New site" is in the shortcuts at the top of Home (owner: one button, not two) -->
  `;
  $('#my-files').onclick = () => go({ view: 'library' });
  $('#my-hs')?.addEventListener('click', () => go({ view: 'hs' }));
  $('#my-tools')?.addEventListener('click', () => go({ view: 'tools' }));
  $('#my-links')?.addEventListener('click', () => go({ view: 'links' }));
  $('#my-forms')?.addEventListener('click', () => go({ view: 'forms' }));
  drawTimeBar().catch(() => {});
  toolsTile().catch(() => {});
  hsTile().catch(() => {});
  cdocNotice().catch(() => {});
  $('#ask-claude')?.addEventListener('click', () => go({ view: 'assistant' }));
  $('#my-pricing')?.addEventListener('click', async () => { if (priced() || (await unlockOwner({ redraw: false }))) go({ view: 'pricing' }); });
  $('#qk-cont')?.addEventListener('click', async () => {
    const planId = lastDoor?.planId || lastSite?.planId;
    const plan = planId && (await db.get('plans', planId));
    if (plan) go({ view: 'plan', projectId: lastSite.projectId, planId: plan.id, ...(lastDoor ? { doorId: lastDoor.id } : {}) });
    else if (lastSite) go({ view: 'project', projectId: lastSite.projectId });
  });
  $('#td-over')?.addEventListener('click', () => go({ view: 'schedule', schedF: 'over' }));
  $('#td-week')?.addEventListener('click', () => go({ view: 'schedule', schedF: 'soon' }));
  $('#td-rep')?.addEventListener('click', () => go({ view: 'repairsAll' }));
  $('#qk-new')?.addEventListener('click', () => newProjectMenu());
  $('#scan-door')?.addEventListener('click', () => scanDoor());
  $('#qk-note')?.addEventListener('click', () => go({ view: 'notes' }));
  $('#qk-quote')?.addEventListener('click', async () => { if (priced() || (await unlockOwner({ redraw: false }))) quoteFromReport(null); });
  $('#my-business')?.addEventListener('click', async () => { if (priced() || (await unlockOwner({ redraw: false }))) go({ view: 'business' }); });
  $('#my-quotes')?.addEventListener('click', async () => { if (priced() || (await unlockOwner({ redraw: false }))) go({ view: 'quotes' }); });
  $('#home-backup')?.addEventListener('click', async () => {
    if (await backupEverythingToDrive(await db.all('projects'))) return;
    const b = busy('Preparing backup…');
    try {
      const { result, videosLeftOut } = await backupProjects(await db.all('projects'), { library: true });
      b.done();
      if (result === 'saved') {
        await saveLists({ lastFileAt: new Date().toISOString() });
        toast(videosLeftOut ? `Backup file saved on this phone (${videosLeftOut} large file(s) left out)` : 'Backup file saved on this phone');
        refresh();
      }
    } catch (e) {
      b.done();
      toast(e.message, 'error');
    }
  });
  $$('.live-card').forEach((c) => (c.onclick = () => go({ view: 'plan', projectId: c.dataset.pid, planId: c.dataset.plan })));
  $('#settings').onclick = () => go({ view: 'settings' });
  $('#owner-lock')?.addEventListener('click', () => {
    if (priced()) { libUnlocked = false; toast('Locked: prices and time hidden'); refresh(); } else unlockOwner();
  });
  $$('#new-project, #new-project-2').forEach((b) => (b.onclick = () => newProjectMenu()));
  const demo = $('#demo');
  if (demo) demo.onclick = loadDemo;
  $$('.pc-map').forEach((el) => (el.onclick = (e) => { e.stopPropagation(); window.open(el.dataset.map, '_blank', 'noopener'); }));
  $$('.pc-fire').forEach((el) => (el.onclick = async (e) => {
    e.stopPropagation();
    const p = await db.get('projects', el.dataset.fire);
    if (!p) return;
    await db.put('projects', { ...p, important: !p.important });
    toast(p.important ? 'No longer marked important' : 'Marked important: it stays at the top of Home');
    refresh();
  }));
  $$('.project-card').forEach((el) => (el.onclick = () => go({ view: 'project', projectId: el.dataset.id, tab: 'plans' })));
  // site drop-down: the ▾ button opens every site (or those matching the search); tap one to open it
  const dd = $('#site-dd');
  const setDd = (open) => {
    state.siteDd = open;
    if (dd) dd.hidden = !open;
    $('#proj-dd')?.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  $('#proj-dd')?.addEventListener('click', (e) => { e.preventDefault(); setDd(!state.siteDd); });
  if ($('#proj-map')) $('#proj-map').onclick = () => go({ view: 'sitemap' });
  $$('.site-dd-row').forEach((b) => (b.onclick = () => { setDd(false); go({ view: 'project', projectId: b.dataset.id, tab: 'plans' }); }));
  const closeDd = (e) => {
    if (!state.siteDd || e.target.closest?.('.site-pick')) return;
    setDd(false);
  };
  document.removeEventListener('pointerdown', homeDdCloser);
  homeDdCloser = closeDd;
  document.addEventListener('pointerdown', homeDdCloser);
  $$('.type-chip').forEach((c) => (c.onclick = () => { state.projType = c.dataset.t; refresh(); }));
  $$('.pgroup-head').forEach((h) => (h.onclick = () => {
    const k = h.closest('.pgroup').dataset.k;
    const nowOpen = h.closest('.pgroup').classList.toggle('is-closed') === false;
    state.grpOpen = { ...(state.grpOpen || {}), [k]: nowOpen };
    h.setAttribute('aria-expanded', String(nowOpen));
  }));
  const pq = $('#proj-q');
  if (pq) pq.oninput = () => {
    state.projQ = pq.value;
    state.siteDd = !!pq.value.trim(); // typing shows the matching sites
    const pos = pq.selectionStart;
    refresh().then(() => {
      const n = $('#proj-q');
      n?.focus();
      n?.setSelectionRange(pos, pos);
    });
  };
}

let homeDdCloser = () => {};

function statusBar(doors) {
  const total = doors.length || 1;
  const counts = countStatuses(doors);
  return `<div class="sbar" aria-hidden="true">${STATUSES.map((s) => counts[s.id] ? `<i style="--w:${(counts[s.id] / total) * 100}%;--c:${s.color}"></i>` : '').join('')}</div>`;
}

function countStatuses(doors) {
  const c = Object.fromEntries(STATUSES.map((s) => [s.id, 0]));
  for (const d of doors) {
    const k = d.status || 'not_inspected';
    c[k] = (c[k] || 0) + 1;
  }
  return c;
}

const FLAME = '<svg class="ico flame" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c.6 3.2-1.2 5-2.7 6.6C7.8 10.2 6 12 6 15a6 6 0 0 0 12 0c0-2.6-1.3-4.6-2.6-6-.2 1.6-.9 2.8-2.1 3.4.5-3.4-.3-7.3-1.3-10.4z"/></svg>';
function projectCard(p, doors, coll = '', nLive = 0) {
  const scheme = useScheme(p);
  const c = countStatuses(doors);
  const lc = (id) => statusById[id].short.toLowerCase();
  return `
    <button class="project-card ${nLive ? 'is-live' : ''}" data-id="${p.id}">
      <div class="pc-top">
        <div class="pc-title">${esc(p.site || 'Untitled site')}</div>
        <span class="pc-right"><span class="pc-date">${esc(fmtDate(p.date))}</span><span class="pc-fire ${p.important ? 'is-on' : ''}" role="button" tabindex="0" data-fire="${p.id}" aria-pressed="${p.important ? 'true' : 'false'}" aria-label="${p.important ? 'Important site: tap to unmark' : 'Mark as an important site (keeps it at the top)'}">${FLAME}</span></span>
      </div>
      ${p.loc || (p.address || '').trim() ? `<span class="pc-map" role="link" tabindex="0" data-map="${esc(mapsDirections(p))}">${icon('pin')} Directions</span>` : ''}
      ${nLive ? `<div class="pc-live"><span class="live-dot" aria-hidden="true"></span>${nLive} live drawing${nLive === 1 ? '' : 's'}</div>` : ''}
      <div class="pc-sub">${esc([p.client, p.address].filter(Boolean).join(' · '))}</div>
      ${p.group || p.workType ? `<div class="pc-tags">${p.workType ? `<span class="pc-type">${esc(p.workType)}</span>` : ''}${p.group ? `<span class="pc-group">${icon('list')} ${esc(p.group)}</span>` : ''}</div>` : ''}
      <div class="pc-scheme">${esc([coll, scheme.name].filter(Boolean).join(' · '))}</div>
      ${doors.length ? statusBar(doors) : ''}
      <div class="pc-counts">
        <span><b>${doors.length}</b> doors</span>
        ${c.fail ? `<span class="dot" style="--c:var(--st-fail)">${c.fail} ${lc('fail')}</span>` : ''}
        ${c.pass ? `<span class="dot" style="--c:var(--st-pass)">${c.pass} ${lc('pass')}</span>` : ''}
        ${c.not_inspected ? `<span class="dot is-hollow" style="--c:var(--st-todo)">${c.not_inspected} to do</span>` : ''}
      </div>
    </button>`;
}

// New project from a Fieldwire report PDF
// ---------- Find fire doors on a compartment drawing ----------
// Keep the screen on while the drawing reader works (phones stop pages when they sleep)
async function keepAwake() {
  try {
    const lock = await navigator.wakeLock?.request('screen');
    return () => lock?.release().catch(() => {});
  } catch {
    return () => {};
  }
}
const usd = (n) => 'US$' + (n < 0.1 ? n.toFixed(2) : n.toFixed(2));
// estimated cost of reading a plan, less any sections already paid for
const readerCost = (plan) => {
  const W = plan.width || 4000;
  const H = plan.height || 2800;
  const { cols, rows, sig } = readerGrid(W, H);
  const c = plan.readerCache?.sig === sig ? plan.readerCache : null;
  const done = c ? Object.keys(c.tiles || {}).length + (c.legend ? 1 : 0) : 0;
  return readerEstimate(W, H) * (1 - done / (cols * rows + 1));
};

// Run the drawing reader on one plan, saving each finished section on the plan
// so an interrupted run carries on later without paying twice.
async function readPlan(plan, onProgress) {
  const p = await db.get('plans', plan.id);
  const res = await aiDoors(p.blob, lists.aiKey, onProgress, p.readerCache || null, async (cache) => {
    const cur = await db.get('plans', plan.id);
    if (cur) await db.put('plans', { ...cur, readerCache: cache });
  });
  const cur = await db.get('plans', plan.id);
  if (cur) { delete cur.readerCache; await db.put('plans', cur); }
  return res;
}

// Pins are added at each door found, numbered on from the project's refs,
// with the rating as the door type and the room as the location.
async function addFoundDoors(projectId, plan, found, kind, how) {
  const all = await db.projectDoors(projectId);
  let added = 0;
  for (const f of found) {
    const pinNo = await db.nextPinNo(projectId);
    const ref = nextFreeRef(all);
    const drawingNo = (f.ref || '').trim();
    const door = await saveDoor({
      id: db.uid(), projectId, planId: plan.id, pinNo, x: Math.min(0.99, Math.max(0.01, f.x)), y: Math.min(0.99, Math.max(0.01, f.y)), kind,
      ref, location: (f.room || '').trim(), doorType: ratingToType(f.rating) || '', leaf: '', status: 'not_inspected',
      defects: [], actions: [], checks: {}, materials: [], notes: [f.rating ? `Rating on drawing: ${f.rating}` : '', drawingNo ? `Door number on drawing: ${drawingNo}` : ''].filter(Boolean).join('\n'),
      zoneNo: '', zoneName: '', risk: '', category: '', inspectedOn: '', inspectedBy: lists.inspector || '', found: how,
    }, [`Pin added by the drawing reader (${how === 'ai' ? 'Claude vision' : 'drawing text'}). Check its position.`]);
    all.push(door);
    added++;
  }
  return added;
}

function noKeyDialog() {
  return dialog({
    title: 'Drawing reader not set up',
    body: `<p>This drawing is a scan or flat image, so the doors can't be read from its text. The <b>drawing reader</b> uses Claude (Anthropic's AI) to look at the drawing and find the fire doors.</p>
      <p class="small">It needs your own Anthropic API key, added once in <b>Settings › Drawing reader</b>. Each drawing read is charged to your account by Anthropic.</p>`,
    buttons: [{ label: 'Not now', value: false }, { label: 'Open Settings', value: 'set', kind: 'primary' }],
  }).then((r) => { if (r.value === 'set') go({ view: 'settings' }); });
}

// From the drawing's menu: find doors on a drawing already in a project
async function findDoorsOnPlan(plan) {
  if (!lists.aiKey) return noKeyDialog();
  const existing = await db.byIndex('doors', 'planId', plan.id);
  const r = await dialog({
    title: `Find fire doors on "${plan.name}"`,
    body: `<p>Claude looks over the drawing and adds a pin at each fire door it finds, with the rating as the door type and the room as the location. Takes 1–4 minutes; keep the app open on this screen.</p>
      ${priced() ? `<p class="small">Estimated cost: about <b>${usd(readerCost(plan))}</b>${plan.readerCache ? ' (part of it was read last time and is not charged again)' : ''}.</p>` : ''}
      <p class="cost-note">${icon('spark')} <span><b>Cost will be charged to your account.</b> The drawing reader is billed by Anthropic to the account of the API key in Settings.</span></p>
      ${existing.length ? `<p class="small">This drawing already has ${existing.length} pin${existing.length === 1 ? '' : 's'}. Doors found right next to one of them are skipped.</p>` : ''}`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Find doors', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return;
  const bz = busy('Starting the drawing reader…');
  const release = await keepAwake();
  try {
    const res = await readPlan(plan, bz.update);
    const p = await db.get('plans', plan.id);
    const fresh = res.doors.filter((f) => !existing.some((d) => d.x != null && Math.hypot(d.x - f.x, d.y - f.y) < 0.015));
    const n = await addFoundDoors(plan.projectId, p, fresh, kindOfPlan(p), 'ai');
    release();
    bz.done();
    await dialog({
      title: n ? `${n} door${n === 1 ? '' : 's'} added` : 'No new doors found',
      body: `<p>${n ? 'Check each pin is in the right spot: press and hold a pin to drag it, and delete any that are not fire doors.' : 'Nothing new was found. You can add pins by hand with Add.'}</p>${priced() ? `<p class="muted small">Drawing reader cost about US$${res.costUsd.toFixed(2)}.</p>` : ''}`,
      buttons: [{ label: 'OK', value: true, kind: 'primary' }],
    });
    go({ view: 'plan', projectId: plan.projectId, planId: plan.id });
  } catch (err) {
    release();
    bz.done();
    console.error(err);
    toast('Drawing reader: ' + (err.status === 401 ? 'the API key was not accepted. Check it in Settings.' : err.message), 'error');
  }
}

// From the home page: a whole new project from a drawing
async function importFromDrawing(file, { manual = false } = {}) {
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  const r = await dialog({
    title: manual ? 'New project: I\'ll pin it myself' : 'New project from a drawing',
    body: `${manual ? '<p class="small">The drawing is added with no pins, and nothing is charged. Open it and tap <b>Add door</b> to drop your own pins.</p>' : `<p class="small">The app adds a drawing for each page and a pin at every fire door it can find, with its rating and room. For CAD PDFs the text is read on this phone for free; for scanned drawings and photos the <b>drawing reader</b> (Claude) is used${lists.aiKey ? '' : ' once it is set up in Settings'}.</p>`}
      <label class="field"><span>Site</span><input name="site" required value="${esc(file.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' '))}"></label>
      <div class="grid2"><label class="field"><span>Client</span><input name="client" placeholder="e.g. HSE"></label>
        <label class="field"><span>Inspection date</span><input type="date" name="date" value="${today()}"></label></div>
      <label class="field"><span>Address / Eircode</span><input name="address"></label>
      <label class="field"><span>Inspection frequency</span><select name="frequency">${freqOpts('')}</select><small class="muted">Each door's next inspection due date is worked out from its inspection date.</small></label>
      <label class="field"><span>Inspection type</span><select name="kind">${kindIds().map((k) => `<option value="${k}" ${k === 'fd' ? 'selected' : ''}>${esc(kitOf(k).name)}</option>`).join('')}</select></label>
      ${buildingField('')}
      ${lists.aiKey && !manual ? `<label class="check-line"><input type="checkbox" name="ai" checked> Auto-pin pages with no readable text using the drawing reader</label><p class="cost-note">${icon('spark')} <span><b>Cost will be charged to your account.</b> The drawing reader is billed by Anthropic to the account of the API key in Settings.</span></p>` : ''}`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Create project', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return;
  const kind = r.data.kind || 'fd';
  const useAi = !manual && !!(lists.aiKey && r.data.ai);
  const bz = busy(manual ? 'Adding the drawing…' : 'Reading the drawing…');
  let cost = 0;
  let total = 0;
  const notes = [];
  try {
    const pages = await importDrawing(file, bz.update);
    const text = isPdf && !manual ? await textDoors(file).catch(() => []) : [];
    const project = await db.put('projects', {
      id: db.uid(), site: r.data.site.trim() || file.name, client: r.data.client.trim(), address: r.data.address.trim(), date: r.data.date || today(),
      frequency: Number(r.data.frequency) || 0, building: r.data.building || '',
      workType: kindIds().includes(kind) && kind !== 'fd' ? kitOf(kind).name : 'Fire door inspection', scheme: lists.lastScheme || DEFAULT_SCHEME, zones: [], nextPin: 1,
    });
    let first = null;
    let needAi = 0;
    const scanned = [];
    for (const [i, pg] of pages.entries()) {
      const plan = await db.put('plans', { id: db.uid(), projectId: project.id, order: i, sourceName: file.name, collection: '', inspType: kind, building: r.data.building || '', ...pg });
      first ||= plan;
      const t = text[i];
      if (t?.doors.length) {
        total += await addFoundDoors(project.id, plan, t.doors, kind, 'text');
        notes.push(`${plan.name}: ${t.doors.length} from the drawing's text`);
      } else if (!manual) scanned.push(plan);
    }
    if (manual) {
      await addBlob(project.id, file, file.name, 'Drawings', { notes: 'Drawing this project was created from' }).catch(() => {});
      bz.done();
      toast(pages.length > 1 ? `Project created with ${pages.length} drawings. Tap Add door to pin` : 'Project created. Tap Add door to drop your pins');
      return go({ view: 'plan', projectId: project.id, planId: first.id });
    }
    // scanned pages: choose which to read (cover sheets and notes pages cost money too)
    let toRead = useAi ? scanned : [];
    if (useAi && scanned.length) {
      bz.done();
      const thumbs = scanned.map((pl) => (pl.thumb ? URL.createObjectURL(pl.thumb) : ''));
      const pick = await dialog({
        title: `Read ${scanned.length === 1 ? 'this drawing' : 'which drawings'}?`,
        body: `<p class="small">${scanned.length === 1 ? 'It has' : 'These have'} no readable text, so the drawing reader (Claude) will look for the doors. Untick cover sheets, notes and legend pages. Each takes 1–4 minutes; keep the app open.</p>
          <div class="pick-list">${scanned.map((pl, i) => `<label class="pick pick-page"><input type="checkbox" name="pg_${i}" checked>
            ${thumbs[i] ? `<img alt="" src="${thumbs[i]}">` : ''}<span><b>${esc(pl.name)}</b>${priced() ? `<small>about ${usd(readerCost(pl))}</small>` : ''}</span></label>`).join('')}</div>
          ${priced() && scanned.length > 1 ? `<p class="small">All ticked: about <b>${usd(scanned.reduce((a, pl) => a + readerCost(pl), 0))}</b></p>` : ''}
          <p class="cost-note">${icon('spark')} <span><b>Cost will be charged to your account.</b> The drawing reader is billed by Anthropic to the account of the API key in Settings.</span></p>`,
        buttons: [{ label: 'Skip for now', value: false }, { label: 'Read ticked drawings', value: true, kind: 'primary' }],
      });
      thumbs.forEach((u) => u && URL.revokeObjectURL(u));
      toRead = pick.value === true ? scanned.filter((_, i) => pick.data['pg_' + i]) : [];
    }
    const release = toRead.length ? await keepAwake() : () => {};
    const bz2 = toRead.length ? busy('Starting the drawing reader…') : { update() {}, done() {} };
    let stopped = null;
    for (const plan of scanned) {
      const n = toRead.indexOf(plan);
      if (n < 0 || stopped) {
        needAi++;
        notes.push(`${plan.name}: ${stopped ? 'not read (stopped)' : useAi ? 'skipped' : 'no readable text, pins not added'}`);
        continue;
      }
      try {
        const res = await readPlan(plan, (m) => bz2.update(`Drawing ${n + 1} of ${toRead.length}: ${m}`));
        cost += res.costUsd;
        total += await addFoundDoors(project.id, plan, res.doors, kind, 'ai');
        notes.push(`${plan.name}: ${res.doors.length} found by the drawing reader`);
        if (plan === scanned[0] && res.site && !r.data.site.trim()) await db.put('projects', { ...(await db.get('projects', project.id)), site: res.site });
      } catch (err) {
        console.error(err);
        notes.push(`${plan.name}: ${err.status === 401 ? 'stopped. The API key was not accepted.' : err.message}`);
        needAi++;
        if (err.status === 401) stopped = err;
      }
    }
    release();
    bz2.done();
    await addBlob(project.id, file, file.name, 'Drawings', { notes: 'Drawing this project was created from' }).catch(() => {});
    bz.done();
    await dialog({
      title: total ? `${total} door${total === 1 ? '' : 's'} found` : 'Project created',
      body: `<ul class="sheet-list small">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
        ${total ? '<p>Each door has a pin, numbered from 001, with the rating as its door type and the room as its location. <b>Check each one</b>: press and hold a pin to drag it into place, and delete any that are not fire doors.</p>' : ''}
        ${needAi ? `<p class="small">${lists.aiKey ? 'To read the others later' : 'Scanned pages need the drawing reader. Set it up in <b>Settings › Drawing reader</b>, then'}: open the drawing's menu on the Plans tab and tap <b>Find doors…</b>. Anything already read is not charged again.</p>` : ''}
        ${cost && priced() ? `<p class="muted small">Drawing reader cost about US$${cost.toFixed(2)}.</p>` : ''}`,
      buttons: [{ label: 'Open the drawing', value: true, kind: 'primary' }],
    });
    go({ view: 'plan', projectId: project.id, planId: first.id });
  } catch (err) {
    bz.done();
    console.error(err);
    toast('Could not finish: ' + (err.status === 401 ? 'the drawing reader key was not accepted. Check it in Settings.' : err.message), 'error');
  }
}

// ---------- Quotes & invoices ----------
// Matches the "INVOICES AND QUOTES" workbook: same numbers, customers, sites,
// VAT precedent, rates and terms. Owner only (hidden while prices are locked).
// Settings with the long logo's corners rounded: what every PDF is given
async function pdfLists(extra = {}) {
  return { ...lists, logoBanner: await roundLogo(lists.logoBanner), ...extra };
}
async function quoteBook() {
  return (await db.get('settings', 'quoteBook')) || null;
}
const QTERMS = {
  quote: 'Please read the terms and conditions on page 2 carefully before accepting this quotation. Acceptance of this quote or issue of a purchase order confirms agreement to these terms.',
  worksQuote: '1. A 70% deposit is required before fire doors, bespoke doorsets or special-order items are ordered. 2. VAT is charged at 13.5% on this supply of remedial works. 3. Please read the full terms and conditions on page 2 carefully before accepting this quotation.',
  invoice: 'Payment is due by the date shown above. The terms and conditions on page 2 remain applicable to the quoted and invoiced scope.',
};
const pricingRule = () => lists.pricingRule || 'x1.4';

async function importQuoteBook(file) {
  const bz = busy('Reading your workbook…');
  try {
    const book = await readWorkbook(file, bz.update);
    const old = await quoteBook();
    const ch = old ? compareBooks(old, book) : null;
    bz.done();
    if (ch?.looksOlder && !(await confirmBox('This workbook looks older',
      `${file.name} has ${book.register.length} tabs up to tab ${book.seq?.tab || 0}. The one already in the app (${old.sourceName || ''}, imported ${fmtDate((old.importedAt || '').slice(0, 10))}) has ${old.register.length} tabs up to tab ${old.seq?.tab || 0}. Import it anyway? The current one is kept in the archive either way.`, 'Import anyway', false))) return;
    // keep the workbook being replaced in the archive (Business › Workbook imports)
    if (old?.register?.length) await db.put('settings', { id: 'bookArc-' + (old.importedAt || Date.now()), kind: 'bookArchive', ...archiveOf(old) });
    await db.put('settings', { id: 'quoteBook', ...book });
    const nx = nextNumbers(book, await db.all('quotes'));
    await dialog({
      title: 'Workbook imported',
      body: `${ch ? changesHtml(ch, old) : ''}<ul class="sheet-list small">
        <li><b>${book.register.length}</b> quotes and invoices read</li>
        <li><b>${book.customers.length}</b> customers with their addresses, sites, PO numbers and VAT</li>
        <li><b>${book.rates.length}</b> priced items from SERV PD MASTER</li>
        <li><b>${book.pastLines.length}</b> past quote lines to reuse</li>
        <li>Next numbers: tab <b>${nx.tab}</b> · quote <b>${nx.quote}</b> · invoice <b>${nx.inv}</b></li></ul>
        <p class="small">Import it again whenever you add documents in Excel, so the numbers stay in step.</p>`,
      buttons: [{ label: 'OK', value: true, kind: 'primary' }],
    });
    refresh();
  } catch (err) {
    bz.done();
    console.error(err);
    toast('Could not read the workbook: ' + err.message, 'error');
  }
}

async function renderQuotes() {
  const book = await quoteBook();
  const docs = (await db.all('quotes')).sort((a, b) => (b.tab || 0) - (a.tab || 0));
  const nx = nextNumbers(book, docs);
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Quotes &amp; invoices</b><small>${book ? `Next: ${nx.quote} · ${nx.inv} · tab ${nx.tab}` : 'Import your workbook to start'}</small></div>
    </header>
    <main class="page" id="q-body"></main>`;
  $('#back').onclick = back;
  const body = $('#q-body');
  if (!priced()) {
    body.innerHTML = `<p class="muted pad">Prices are locked. Unlock with your owner PIN on the home page to use quotes and invoices.</p>`;
    return;
  }
  const status = (s) => `<span class="q-status q-${(s || '').toLowerCase()}">${esc(s || '')}</span>`;
  const row = (d) => {
    const t = totals(d);
    return `<button class="doc-row" data-id="${d.id}"><span class="q-kind ${d.kind === 'INV' ? 'is-inv' : ''}">${d.kind === 'INV' ? 'INV' : 'Q'}</span>
      <span class="q-main"><b>${esc(d.kind === 'INV' ? d.inv : d.quote)} · ${esc(d.cust?.id || '')}</b><small>${esc((d.site?.lines || [])[0] || (d.cust?.lines || [])[0] || '')} · ${fmtDate(d.date)}</small></span>
      <span class="q-amt"><b>${money(t.total)}</b>${status(d.status)}</span></button>`;
  };
  const wbRecent = book ? [...book.register].reverse().slice(0, 40) : [];
  body.innerHTML = `
    ${book ? '' : `<section class="panel"><h2 class="h2">Start with your workbook</h2>
      <p class="small">Import <b>INVOICES AND QUOTES</b> (the .xlsx). The app reads your numbering, customers and their sites, PO numbers, VAT precedent, the SERV PD MASTER rates, past quote lines and your terms, so new quotes carry on exactly where Excel left off.</p>
      <label class="btn primary">${icon('upload')} Import workbook (.xlsx)<input type="file" class="qb-import" accept=".xlsx,.xlsm,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden></label></section>`}
    <div class="row-btns">
      <button class="btn primary" id="q-new">${icon('plus')} New quote</button>
      <button class="btn" id="q-fromrep">${icon('door')} Quote from a report</button>
      <button class="btn" id="q-newinv">${icon('plus')} New invoice</button>
    </div>
    <h2 class="h2">Made in the app <span class="muted">${docs.length}</span></h2>
    <div class="doc-list">${docs.map(row).join('') || '<p class="muted small">None yet.</p>'}</div>
    ${book ? `<details class="panel fold-d"><summary class="h2">In the workbook <span class="muted">latest ${wbRecent.length}</span></summary>
      <div class="doc-list">${wbRecent.map((r) => `<div class="doc-row is-wb"><span class="q-kind ${r.kind === 'INV' ? 'is-inv' : ''}">${r.kind === 'INV' ? 'INV' : 'Q'}</span>
        <span class="q-main"><b>${esc(r.kind === 'INV' ? r.inv : r.quote)} · ${esc(r.cust)}</b><small>${esc(r.location || '')} · ${fmtDate(r.date)}</small></span>
        <span class="q-amt"><b>${r.total != null ? money(r.total) : ''}</b>${status(r.status)}${r.kind === 'Q' && r.items?.length ? `<button class="btn sm wb-inv" data-sheet="${esc(r.sheet)}">Invoice</button>` : ''}</span></div>`).join('')}</div></details>
    <section class="panel">
      <h2 class="h2">Workbook &amp; pricing</h2>
      <p class="small muted">From <b>${esc(book.sourceName)}</b>, imported ${fmtDate(book.importedAt.slice(0, 10))}. Re-import after adding documents in Excel.</p>
      <label class="field"><span>Selling price from cost + labour</span><select id="q-rule">
        <option value="x1.4" ${pricingRule() === 'x1.4' ? 'selected' : ''}>× 1.4 (as your pricing docs, e.g. PD-031)</option>
        <option value="margin40" ${pricingRule() === 'margin40' ? 'selected' : ''}>40% margin, ÷ 0.6 (as SERV PD MASTER)</option></select></label>
      <div class="row-btns"><label class="btn">${icon('upload')} Re-import workbook<input type="file" class="qb-import" accept=".xlsx,.xlsm" hidden></label>
      <button class="btn" id="q-towb">${icon('sheet')} Add to the workbook</button></div>
    </section>` : ''}`;
  $('#q-towb')?.addEventListener('click', () => addToWorkbook());
  $$('.qb-import').forEach((inp) => (inp.onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) importQuoteBook(f); }));
  $('#q-rule')?.addEventListener('change', (e) => saveLists({ pricingRule: e.target.value }));
  $$('.doc-row[data-id]').forEach((b) => (b.onclick = () => go({ view: 'quote', quoteId: b.dataset.id })));
  $('#q-new').onclick = () => newQuoteDoc('Q');
  $('#q-newinv').onclick = () => newInvoiceFrom(null);
  $('#q-fromrep').onclick = () => quoteFromReport(null);
  $$('.wb-inv').forEach((b) => (b.onclick = () => newInvoiceFrom(book.register.find((r) => r.sheet === b.dataset.sheet))));
}

// Choose (or add) the customer and site, then make the document
async function pickCustomer(book) {
  const cs = book?.customers || [];
  const r = await dialog({
    title: 'Customer and site',
    body: `<label class="field"><span>Customer</span><select name="cust" id="pc-cust">
        <option value="">New customer…</option>${cs.map((c) => `<option value="${esc(c.id)}">${esc(c.id)} · ${esc((c.lines.find((l) => !/^(mr|ms|mrs)\b/i.test(l) && l.length > 3) || c.lines[0] || '').slice(0, 40))}</option>`).join('')}</select></label>
      <label class="field"><span>Site / delivery address</span><select name="site" id="pc-site"><option value="">New site…</option></select></label>
      <label class="field"><span>Type of work</span><select name="wt">${Object.entries(WORK_TYPES).map(([k, v]) => `<option value="${k}">${k} · ${v}</option>`).join('')}</select></label>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Next', value: true, kind: 'primary' }],
    onOpen: (el) => {
      const sel = el.querySelector('#pc-cust');
      const site = el.querySelector('#pc-site');
      const wt = el.querySelector('select[name=wt]');
      const fill = () => {
        const c = cs.find((x) => x.id === sel.value);
        site.innerHTML = `<option value="">New site…</option>${(c?.sites || []).map((s, i) => `<option value="${i}" ${i === 0 ? 'selected' : ''}>${esc(s.lines.join(', ').slice(0, 60))}</option>`).join('')}`;
        const s0 = c?.sites?.[0];
        if (s0?.workType && WORK_TYPES[s0.workType]) wt.value = s0.workType;
      };
      sel.onchange = fill;
      site.onchange = () => { const s = cs.find((x) => x.id === sel.value)?.sites?.[+site.value]; if (s?.workType && WORK_TYPES[s.workType]) wt.value = s.workType; };
      fill();
    },
  });
  if (r.value !== true) return null;
  let cust = cs.find((c) => c.id === r.data.cust);
  let site = cust && r.data.site !== '' ? cust.sites[+r.data.site] : null;
  if (!cust) {
    const n = await dialog({
      title: 'New customer',
      body: `<label class="field"><span>Customer address block (one line each: name, role, company, address, Eircode)</span><textarea name="lines" rows="7" required></textarea></label>
        <label class="field"><span>Customer ID</span><input name="id" placeholder="worked out from the name"></label>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Next', value: true, kind: 'primary' }],
    });
    if (n.value !== true) return null;
    const lines = n.data.lines.split('\n').map((l) => l.trim()).filter(Boolean);
    const all = [...cs, ...(await db.all('quotes')).map((d) => d.cust)];
    const id = (n.data.id || '').trim().toUpperCase() || suggestCustomerId(lines.find((l) => /\b(ltd|limited|hse|services|ireland|hotel|centre|hospital|council|group)\b/i.test(l)) || lines[0] || 'CUST', all);
    cust = { id, lines, sites: [] };
  }
  if (!site) {
    const n = await dialog({
      title: 'Site / delivery address',
      body: `<label class="field"><span>One line each: building, street, town, county, Eircode</span><textarea name="lines" rows="6" required>${esc((cust.lines || []).slice(2).join('\n'))}</textarea></label>
        <label class="field"><span>PO / WO number (if known)</span><input name="po"></label>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Next', value: true, kind: 'primary' }],
    });
    if (n.value !== true) return null;
    site = { lines: n.data.lines.split('\n').map((l) => l.trim()).filter(Boolean), po: n.data.po.trim(), vatRate: null };
  }
  return { cust: { id: cust.id, lines: cust.lines }, site: { lines: site.lines }, po: site.po || '', vatRate: site.vatRate ?? cust.vatRate ?? null, workType: r.data.wt };
}

async function newQuoteDoc(kind = 'Q', preset = null) {
  const book = await quoteBook();
  const pick = preset || (await pickCustomer(book));
  if (!pick) return;
  const nx = nextNumbers(book, await db.all('quotes'));
  const insp = pick.workType === 'FDINSP';
  const vat = vatPrecedent(book, pick.cust.id, pick.workType) ?? (insp ? 0.23 : pick.vatRate ?? 0.135);
  const doc = await db.put('quotes', {
    id: db.uid(), kind, tab: nx.tab, quote: nx.quote, inv: '', part: '', date: today(), days: 30,
    cust: pick.cust, site: pick.site, po: pick.po || '', workType: pick.workType, status: 'PROC',
    vatRate: vat, vatMode: 'normal', preLims: 0, fuel: 0, items: [], notes: [], specialOrder: '',
    p1Terms: insp ? QTERMS.quote : QTERMS.worksQuote.replace('13.5%', `${+(vat * 100).toFixed(1)}%`),
  });
  go({ view: 'quote', quoteId: doc.id });
}

// An invoice from a quote made in the app or one in the workbook
async function newInvoiceFrom(src) {
  const book = await quoteBook();
  const appQuotes = (await db.all('quotes')).filter((d) => d.kind === 'Q').sort((a, b) => b.tab - a.tab);
  if (!src) {
    const wbQuotes = book ? [...book.register].reverse().filter((r) => r.kind === 'Q' && r.items?.length).slice(0, 60) : [];
    const r = await dialog({
      title: 'Invoice which quote?',
      body: `<label class="field"><span>Quote</span><select name="q">
        ${appQuotes.map((d) => `<option value="app:${d.id}">${esc(d.quote)} · ${esc(d.cust.id)} · ${esc((d.site?.lines || [])[0] || '')} (app)</option>`).join('')}
        ${wbQuotes.map((w) => `<option value="wb:${esc(w.sheet)}">${esc(w.quote)} · ${esc(w.cust)} · ${esc(w.location || '')}</option>`).join('')}
        <option value="none">No quote (a new invoice)</option></select></label>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Next', value: true, kind: 'primary' }],
    });
    if (r.value !== true) return;
    if (r.data.q === 'none') {
      const pick = await pickCustomer(book);
      if (!pick) return;
      return makeInvoice(book, { quote: nextNumbers(book, await db.all('quotes')).quote, ...pick, items: [], notes: [], vatMode: 'normal' }, 'full', true);
    }
    src = r.data.q.startsWith('app:') ? appQuotes.find((d) => d.id === r.data.q.slice(4)) : book.register.find((w) => w.sheet === r.data.q.slice(3));
  }
  if (!src) return;
  // a workbook quote → the same shape as an app quote
  if (src.sheet) {
    const c = book.customers.find((x) => x.id === src.cust);
    const site = c?.sites.find((s) => (s.lines[0] || '').toUpperCase() === (src.siteLines?.[0] || '').toUpperCase());
    src = { quote: src.quote, cust: { id: src.cust, lines: c?.lines || [] }, site: { lines: src.siteLines || site?.lines || [] }, po: site?.po || src.po || '', workType: src.workType || site?.workType || 'FDREM', vatRate: src.vatRate ?? 0.135, vatMode: src.vatRate === 0 ? 'rct' : 'normal', items: src.items, notes: src.notes || [] };
  }
  const r = await dialog({
    title: `Invoice for ${src.quote}`,
    body: `<fieldset class="scheme-set"><legend>What does this invoice cover?</legend>
      <label class="scheme-opt"><input type="radio" name="part" value="full" checked><span><b>The full quote</b><small>Every line, ready to adjust to what was done.</small></span></label>
      <label class="scheme-opt"><input type="radio" name="part" value="DEP"><span><b>Deposit</b><small>One line: a % of the quote total.</small></span></label>
      <label class="scheme-opt"><input type="radio" name="part" value="BAL"><span><b>Balance</b><small>Every line, less a deposit already invoiced.</small></span></label></fieldset>
      <div class="grid2"><label class="field"><span>Deposit %</span><input name="pct" type="number" value="70" min="1" max="100"></label>
      <label class="field"><span>Deposit already invoiced (€)</span><input name="paid" type="number" step="0.01" placeholder="for a balance"></label></div>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Make invoice', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return;
  return makeInvoice(book, src, r.data.part, false, +r.data.pct || 70, +r.data.paid || 0);
}

async function makeInvoice(book, src, part, fresh, pct = 70, paid = 0) {
  const nx = nextNumbers(book, await db.all('quotes'));
  const sub = totals(src).subtotal;
  let items = (src.items || []).map((it) => ({ ...it }));
  if (part === 'DEP') items = [{ desc: `${pct}% DEPOSIT AS PER QUOTE ${src.quote}`, qty: 1, unit: Math.round(sub * pct) / 100 }];
  if (part === 'BAL' && paid) items.push({ desc: `LESS DEPOSIT PREVIOUSLY INVOICED`, qty: 1, unit: -paid });
  const doc = await db.put('quotes', {
    id: db.uid(), kind: 'INV', tab: nx.tab, quote: src.quote, inv: nx.inv, part: part === 'full' ? '' : part, date: today(), days: 30,
    cust: src.cust, site: src.site, po: src.po || '', workType: src.workType || 'FDREM', status: 'WIP',
    vatRate: src.vatRate ?? 0.135, vatMode: src.vatMode || 'normal', preLims: 0, fuel: 0, items, notes: part === 'DEP' ? [] : [...(src.notes || [])], specialOrder: src.specialOrder || '',
    p1Terms: QTERMS.invoice, fromQuoteId: src.id || null,
  });
  if (fresh) toast('New invoice: no quote linked; quote number reserved as ' + src.quote);
  go({ view: 'quote', quoteId: doc.id });
}

async function renderQuoteDoc() {
  const doc = await db.get('quotes', state.quoteId);
  if (!doc) return back();
  const book = await quoteBook();
  const isInv = doc.kind === 'INV';
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>${esc(isInv ? `${doc.inv} · ${doc.quote}` : doc.quote)} · ${esc(doc.cust.id)}</b><small>${esc(tabName(doc))}</small></div>
    </header>
    <main class="page q-edit" id="qd"></main>`;
  $('#back').onclick = back;
  const el = $('#qd');
  let cur = doc;
  let timer = null;
  const tiedSite = doc.projectId ? (await db.get('projects', doc.projectId))?.site || '' : '';
  const save = () => { clearTimeout(timer); timer = setTimeout(async () => { cur = await db.put('quotes', cur); }, 400); };
  const draw = () => {
    const t = totals(cur);
    el.innerHTML = `
      ${cur.projectId ? `<section class="panel q-tie">${icon('door')}<span><b>From the report: ${esc(tiedSite || 'project')}</b><small>Breakdown: ${esc(pdName(cur))} · ${(cur.items || []).filter((i) => i.doorId).length} doors</small></span>
        <button class="btn sm" id="q-refresh">Refresh prices</button></section>` : ''}
      <section class="panel">
        <div class="grid2">
          <label class="field"><span>Date</span><input type="date" data-k="date" value="${esc(cur.date)}"></label>
          <label class="field"><span>${isInv ? 'Due after (days)' : 'Valid for (days)'}</span><input type="number" data-k="days" value="${cur.days || 30}"></label>
          <label class="field"><span>Type of work</span><select data-k="workType">${Object.entries(WORK_TYPES).map(([k, v]) => `<option value="${k}" ${k === cur.workType ? 'selected' : ''}>${k} · ${v}</option>`).join('')}</select></label>
          <label class="field"><span>Status</span><select data-k="status">${Object.entries(Q_STATUSES).map(([k, v]) => `<option value="${k}" ${k === cur.status ? 'selected' : ''}>${k} · ${v}</option>`).join('')}</select></label>
          ${isInv ? `<label class="field"><span>PO / WO number</span><input data-k="po" value="${esc(cur.po || '')}"></label>` : ''}
        </div>
      </section>
      <section class="panel">
        <div class="grid2">
          <label class="field"><span>Customer · ${esc(cur.cust.id)}</span><textarea rows="6" data-lines="cust">${esc((cur.cust.lines || []).join('\n'))}</textarea></label>
          <label class="field"><span>Delivery address / site</span><textarea rows="6" data-lines="site">${esc((cur.site?.lines || []).join('\n'))}</textarea></label>
        </div>
      </section>
      <section class="panel">
        <div class="block-head"><h3>Lines</h3><span class="row-btns">
          <button class="btn sm" id="qi-rate">${icon('list')} Price list</button>
          <button class="btn sm" id="qi-past">${icon('search')} Past quotes</button>
          <button class="btn sm" id="qi-proj">${icon('door')} From a project</button>
          <button class="btn sm" id="qi-blank">${icon('plus')} Line</button></span></div>
        <div class="qi-list">${(cur.items || []).map((it, i) => `
          <div class="qi" data-i="${i}">
            <textarea class="qi-desc" rows="2" placeholder="Description">${esc(it.desc)}</textarea>
            <div class="qi-nums">
              <label><span>Qty</span><input class="qi-qty" type="number" step="any" value="${it.qty}"></label>
              <label><span>Unit € ex VAT</span><input class="qi-unit" type="number" step="0.01" value="${it.unit}"></label>
              <b class="qi-amt">${money((Number(it.qty) || 0) * (Number(it.unit) || 0))}</b>
              <button class="icon-btn qi-del" aria-label="Remove line">${icon('trash')}</button>
            </div>
          </div>`).join('') || '<p class="muted small">No lines yet. Add from your price list, a past quote, a project, or type one.</p>'}</div>
        <label class="field"><span>Notes under the lines (one per line)</span><textarea rows="4" data-lines="notes">${esc((cur.notes || []).join('\n'))}</textarea></label>
      </section>
      <section class="panel">
        <div class="grid2">
          <label class="field"><span>VAT rate</span><select data-k="vatRate" data-num="1">${[...new Set([...VAT_RATES, Number(cur.vatRate) || 0])].map((v) => `<option value="${v}" ${v === Number(cur.vatRate) ? 'selected' : ''}>${(v * 100).toFixed(1)}%</option>`).join('')}</select></label>
          <label class="field"><span>VAT</span><select data-k="vatMode"><option value="normal" ${cur.vatMode !== 'rct' ? 'selected' : ''}>Charged on this ${isInv ? 'invoice' : 'quote'}</option><option value="rct" ${cur.vatMode === 'rct' ? 'selected' : ''}>Accounted for by the principal contractor</option></select></label>
          <label class="field"><span>Pre Lims (€)</span><input type="number" step="0.01" data-k="preLims" data-num="1" value="${cur.preLims || 0}"></label>
          <label class="field"><span>Fuel surcharge (€)</span><input type="number" step="0.01" data-k="fuel" data-num="1" value="${cur.fuel || 0}"></label>
        </div>
        <div class="q-tot">
          ${qTotHtml(t, cur)}
        </div>
      </section>
      <section class="panel">
        <label class="field"><span>Terms on page 1</span><textarea rows="4" data-k="p1Terms">${esc(cur.p1Terms || '')}</textarea></label>
        <label class="field"><span>Special-order item (adds the no-returns clause)</span><input data-k="specialOrder" value="${esc(cur.specialOrder || '')}" placeholder="e.g. back to back handles"></label>
        <p class="muted small">Page 2: your ${isInspection(cur) ? 'inspection' : 'works'} terms from the workbook${book?.terms?.[isInspection(cur) ? 'insp' : 'works'] ? '' : ' (import the workbook to include them)'}.</p>
      </section>
      <div class="row-btns q-actions">
        <button class="btn primary" id="q-pdf">${icon('report')} PDF to send</button>
        <button class="btn" id="q-xlsx">${icon('sheet')} Excel tab for the workbook</button>
        ${!isInv ? `<button class="btn" id="q-toinv">${icon('plus')} Make invoice</button>` : ''}
        ${!isInv ? `<button class="btn" id="q-portal">${icon('shield')} ${cur.portalFileId ? 'Shared on the portal · share again' : 'Customer portal: approve online'}</button>` : ''}
        <button class="btn ghost danger-text" id="q-del">${icon('trash')} Delete</button>
      </div>
      <p class="muted small pad">${cur.pd ? `The Excel file has the pricing doc <b>${esc(pdName(cur))}</b> and the quote tab, linked: the quote lines read each door's price from the PD's DOOR PRICING SUMMARY. Move <b>both</b> tabs into the workbook together (select both, then Move or Copy) so the links follow. ` : ''}The Excel file has the tab <b>${esc(tabName(cur))}</b>, in the same cells as your samples with live formulas, plus a SUMMARY ROW tab. In Excel: right-click the tab › Move or Copy › into INVOICES AND QUOTES, placed after tab ${cur.tab - 1}; then copy the SUMMARY ROW into the register.</p>`;
    // field edits
    $$('[data-k]', el).forEach((inp) => (inp.oninput = inp.onchange = () => {
      cur = { ...cur, [inp.dataset.k]: inp.dataset.num ? Number(inp.value) || 0 : inp.dataset.k === 'days' ? +inp.value || 30 : inp.value };
      if (inp.dataset.k === 'status') cur.paidOn = inp.value === 'P' ? (cur.paidOn || today()) : '';
      save();
      if (inp.tagName === 'SELECT' || inp.dataset.num) redrawTotals();
    }));
    $$('[data-lines]', el).forEach((ta) => (ta.oninput = () => {
      const lines = ta.value.split('\n').map((l) => l.trim()).filter(Boolean);
      if (ta.dataset.lines === 'notes') cur = { ...cur, notes: lines };
      else cur = { ...cur, [ta.dataset.lines]: { ...(cur[ta.dataset.lines] || {}), lines } };
      save();
    }));
    $$('.qi', el).forEach((row) => {
      const i = +row.dataset.i;
      const upd = (k, v) => { const items = [...cur.items]; items[i] = { ...items[i], [k]: v }; cur = { ...cur, items }; save(); };
      row.querySelector('.qi-desc').oninput = (e) => upd('desc', e.target.value);
      row.querySelector('.qi-qty').oninput = (e) => { upd('qty', Number(e.target.value) || 0); redrawTotals(row); };
      row.querySelector('.qi-unit').oninput = (e) => { upd('unit', Number(e.target.value) || 0); redrawTotals(row); };
      row.querySelector('.qi-del').onclick = () => { cur = { ...cur, items: cur.items.filter((_, j) => j !== i) }; save(); draw(); };
    });
    const addLines = (lines) => { if (!lines?.length) return; cur = { ...cur, items: [...(cur.items || []), ...lines] }; save(); draw(); };
    $('#qi-blank').onclick = () => addLines([{ desc: '', qty: 1, unit: 0 }]);
    $('#qi-rate').onclick = async () => addLines(await pickFromRates(book));
    $('#qi-past').onclick = async () => addLines(await pickFromPast(book));
    $('#qi-proj').onclick = async () => addLines(await linesFromProject());
    $('#q-pdf').onclick = async () => {
      await db.put('quotes', cur);
      const b = busy('Making the PDF…');
      try {
        const blob = await quotePdf(cur, { jsPDF: await loadJsPdfLib(), lists: await pdfLists(), book });
        b.done();
        await saveFile(`${safeName(tabName(cur))}.pdf`, blob);
      } catch (err) { b.done(); console.error(err); toast('PDF failed: ' + err.message, 'error'); }
    };
    $('#q-xlsx').onclick = async () => {
      await db.put('quotes', cur);
      try {
        const pd = cur.projectId && cur.pd ? priceDoors(await db.projectDoors(cur.projectId), book, cur.mult || pricingRule()) : null;
        await quoteXlsx(cur, book, pd);
      } catch (err) { console.error(err); toast('Excel failed: ' + err.message, 'error'); }
    };
    $('#q-refresh')?.addEventListener('click', async () => {
      const pd = priceDoors(await db.projectDoors(cur.projectId), book, cur.mult || pricingRule());
      const manual = (cur.items || []).filter((i) => !i.doorId);
      cur = { ...cur, items: [...pd.doors.map((d) => ({ desc: d.label, qty: 1, unit: d.price, doorId: d.doorId })), ...manual] };
      cur = await db.put('quotes', cur);
      draw();
      toast(`Prices refreshed from the report${pd.missing ? ` · ${pd.missing} item${pd.missing === 1 ? '' : 's'} still missing a rate` : ''}`);
    });
    $('#q-toinv')?.addEventListener('click', async () => { await db.put('quotes', cur); newInvoiceFrom(cur); });
    $('#q-portal')?.addEventListener('click', async () => { cur = await db.put('quotes', cur); const r = await shareQuoteOnPortal(cur, book); if (r) { cur = r; draw(); } });
    $('#q-del').onclick = async () => {
      if (!(await confirmBox('Delete this document?', `${tabName(cur)} is removed from the app. Its number is not reused.`))) return;
      await db.remove('quotes', cur.id);
      back();
    };
  };
  const redrawTotals = (row) => {
    if (row) { const it = cur.items[+row.dataset.i]; row.querySelector('.qi-amt').textContent = money((Number(it.qty) || 0) * (Number(it.unit) || 0)); }
    const t = totals(cur);
    const box = $('.q-tot', el);
    if (box) box.innerHTML = qTotHtml(t, cur);
  };
  draw();
}

const qTotHtml = (t, cur) => `<span>Subtotal</span><b>${money(t.subtotal)}</b>
  ${t.preLims ? `<span>Pre Lims</span><b>${money(t.preLims)}</b>` : ''}${t.fuel ? `<span>Fuel surcharge</span><b>${money(t.fuel)}</b>` : ''}
  <span>VAT ${(t.vatRate * 100).toFixed(1)}%${cur.vatMode === 'rct' ? ' (principal contractor)' : ''}</span><b>${money(t.vatDue)}</b>
  <span class="q-grand">TOTAL</span><b class="q-grand">${money(t.total)}</b>`;

// Search SERV PD MASTER (and the app's own price list): cost + labour → selling price
async function pickFromRates(book) {
  const rule = pricingRule();
  const rates = [
    ...(book?.rates || []).map((r) => ({ name: r.type === 'Tag' ? readableTag(r.item).name : r.item.replace(/^RECOMMENDATION(S)? FOR IMPROVEMENT\s*(\([^)]*\))?\s*:?\s*/i, ''), src: r.type, cost: r.cost, labour: r.labour, sell: sellPrice(r.cost, r.labour, rule) })),
    ...(lists.materials || []).filter((m) => Number(m.cost)).map((m) => ({ name: m.name, src: 'App price list', cost: null, labour: null, sell: Number(m.cost) })),
  ];
  return searchPick('Price list', rates, (r) => `${r.name} ${r.src}`, (r) => `<b>${esc(r.name)}</b><small>${esc(r.src)}${r.cost != null ? ` · cost €${r.cost} + labour €${r.labour} ex VAT` : ''}</small><em>${money(r.sell)}</em>`,
    (r, qty) => ({ desc: r.name.toUpperCase(), qty, unit: r.sell }));
}

async function pickFromPast(book) {
  const rows = (book?.pastLines || []).map((l) => ({ ...l }));
  return searchPick('Past quote lines', rows, (r) => `${r.desc} ${r.cust} ${r.ref}`, (r) => `<b>${esc(r.desc)}</b><small>${esc(r.cust)} · ${esc(r.ref)} · ${fmtDate(r.date)}</small><em>${money(r.unit)}</em>`,
    (r, qty) => ({ desc: r.desc, qty, unit: r.unit }));
}

async function searchPick(title, rows, hay, show, make) {
  if (!rows.length) { toast('Nothing to pick from yet. Import your workbook first.', 'error'); return []; }
  const picked = [];
  await dialog({
    title,
    body: `<label class="search">${icon('search')}<input id="sp-q" type="search" placeholder="Search…" autocomplete="off"></label>
      <div class="sp-list" id="sp-list"></div><p class="muted small" id="sp-n"></p>`,
    buttons: [{ label: 'Done', value: true, kind: 'primary' }],
    onOpen: (box) => {
      const list = box.querySelector('#sp-list');
      const q = box.querySelector('#sp-q');
      const paint = () => {
        const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
        const hits = rows.filter((r) => { const h = hay(r).toLowerCase(); return words.every((w) => h.includes(w)); }).slice(0, 60);
        list.innerHTML = hits.map((r, i) => `<div class="sp-row" data-i="${i}">${show(r)}<input class="sp-qty" type="number" value="1" min="0" step="any" aria-label="Quantity"><button type="button" class="btn sm sp-add">Add</button></div>`).join('') || '<p class="muted small">No matches.</p>';
        list.querySelectorAll('.sp-row').forEach((row) => {
          row.querySelector('.sp-add').onclick = () => {
            picked.push(make(hits[+row.dataset.i], Number(row.querySelector('.sp-qty').value) || 1));
            row.classList.add('is-added');
            box.querySelector('#sp-n').textContent = `${picked.length} line${picked.length === 1 ? '' : 's'} added`;
          };
        });
      };
      q.oninput = paint;
      q.onkeydown = (e) => { if (e.key === 'Enter') e.preventDefault(); };
      paint();
      setTimeout(() => q.focus(), 50);
    },
  });
  return picked;
}

// One line per door with its products priced (like the PD door summary)
async function linesFromProject() {
  const projects = (await db.all('projects')).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  if (!projects.length) { toast('No projects yet', 'error'); return []; }
  const r = await dialog({
    title: 'Lines from a project',
    body: `<label class="field"><span>Project</span><select name="p">${projects.map((p) => `<option value="${p.id}">${esc(p.site)}${p.client ? ' · ' + esc(p.client) : ''}</option>`).join('')}</select></label>
      <fieldset class="scheme-set"><legend>Which doors</legend>
        <label class="scheme-opt"><input type="radio" name="which" value="priced" checked><span><b>Doors with products priced</b><small>One line per door: "ID: ref - room", priced from its products.</small></span></label>
        <label class="scheme-opt"><input type="radio" name="which" value="count"><span><b>A single inspection line</b><small>Door count × a rate per door.</small></span></label></fieldset>
      <label class="field"><span>Rate per door (for an inspection line)</span><input name="rate" type="number" step="0.01" value="19"></label>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Add lines', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return [];
  const p = projects.find((x) => x.id === r.data.p);
  const doors = (await db.projectDoors(p.id)).sort((a, b) => (a.pinNo || 0) - (b.pinNo || 0));
  if (r.data.which === 'count') return [{ desc: `FIRE DOOR INSPECTION — ${(p.site || '').toUpperCase()} — ${doors.length} DOORS`, qty: doors.length, unit: Number(r.data.rate) || 0 }];
  const out = [];
  for (const d of doors) {
    const amt = (d.materials || []).reduce((a, m) => a + (Number(m.qty) || 0) * (Number(m.cost) || 0), 0);
    if (amt > 0) out.push({ desc: `ID: ${d.ref || d.pinNo} - ${(d.location || '').toUpperCase()}`, qty: 1, unit: Math.round(amt * 100) / 100 });
  }
  if (!out.length) toast('No door in that project has priced products yet. Use Cost all fails on the project first.', 'error');
  return out;
}


// A customer quote from a report: one line per failed door at its full price;
// the breakdown is a pricing doc in the SERV PD layout, linked to the quote.
// the standard lines under the items on your works quotes (as A-229)
const DEFAULT_WORKS_NOTES = ['E/O for weekend or OOH works', 'Touch up paint works if required by others', 'Each repair element to be repaired using industry best practice guidance', 'ASDMA, BS8214:2016, BWF Guidance documents', 'Costs inclusive of waste disposal. H&S, handover folder, insurance', 'admin and site supervision.', 'Drop seals are face fix drop seals.'];
// VAT the customer was last charged for this type of work
function vatPrecedent(book, custId, workType) {
  const hit = [...(book?.register || [])].reverse().find((x) => x.cust === custId && x.workType === workType && x.vatRate != null);
  return hit ? hit.vatRate : null;
}
// ---------- Prices for one site, and for one collection ----------
// A product can cost more or less on one job (e.g. a handle at €25 for Kells
// but €28 in Cork), or change between visits. Prices are layered: the
// collection's own price, then the site's (project.prices), then the normal
// price list. A new collection copied from another starts with its prices.
let siteProject = null;
let siteColl = '';
const mlist = () => siteMaterials(siteProject, siteColl);
const doorColl = (d, plan) => (plan ? plan.collection || '' : d?.collection || '');
function siteMaterials(project, coll = null) {
  const site = project?.prices || {};
  const own = coll != null ? project?.collPrices?.[coll] || {} : {};
  return (lists.materials || []).map((m) => {
    const s = site[m.id];
    const c = own[m.id];
    if (!s && !c) return m;
    return { ...m, cost: c?.cost ?? s?.cost ?? m.cost, labour: c?.labour ?? s?.labour ?? m.labour, sitePrice: true };
  });
}
const priceCount = (project, coll = null) => Object.keys((coll == null ? project?.prices : project?.collPrices?.[coll]) || {}).length;

// Products already on doors take their price from the layers again
async function repriceDoors(project) {
  const plans = Object.fromEntries((await db.projectPlans(project.id)).map((pl) => [pl.id, pl]));
  const cache = {};
  let n = 0;
  for (const d of await db.projectDoors(project.id)) {
    const coll = doorColl(d, plans[d.planId]);
    const byName = (cache[coll] ||= new Map(siteMaterials(project, coll).map((m) => [m.name.trim().toLowerCase(), m])));
    let changed = false;
    const materials = (d.materials || []).map((x) => {
      const m = !x.custom && byName.get((x.name || '').trim().toLowerCase());
      if (!m || ((Number(x.cost) || 0) === (Number(m.cost) || 0) && (Number(x.labour) || 0) === (Number(m.labour) || 0))) return x;
      changed = true;
      return { ...x, cost: Number(m.cost) || 0, labour: Number(m.labour) || 0 };
    });
    if (changed) { await saveDoor({ ...d, materials }, ['Re-priced from the site / collection prices']); n++; }
  }
  return n;
}

// scope: null = the whole site, otherwise a collection name ('' = Main drawings)
async function editSitePrices(project, scope = null) {
  const p0 = await db.get('projects', project.id);
  const colls = listCollections(await db.projectPlans(p0.id));
  if (scope != null && !colls.includes(scope)) scope = null;
  const own = (scope == null ? p0.prices : p0.collPrices?.[scope]) || {};
  const under = scope == null ? siteMaterials({ ...p0, prices: {} }) : siteMaterials(p0); // what applies without this level
  const all = (lists.materials || []).filter((m) => m.name?.trim());
  const base = Object.fromEntries(under.map((m) => [m.id, m]));
  const cats = [...new Set([...MAT_CATEGORIES, ...all.map(matCat)])].filter((c) => all.some((m) => matCat(m) === c));
  const others = colls.filter((c) => c !== scope && priceCount(p0, c));
  const scopeOpts = `<option value="__site" ${scope == null ? 'selected' : ''}>Whole site${priceCount(p0) ? ` (${priceCount(p0)})` : ''}</option>
    ${colls.length > 1 || (colls.length === 1 && colls[0] !== '') ? colls.map((c) => `<option value="${esc(c)}" ${scope === c ? 'selected' : ''}>Collection: ${esc(collLabel(c))}${priceCount(p0, c) ? ` (${priceCount(p0, c)})` : ''}</option>`).join('') : ''}`;
  const r = await dialog({
    title: `Prices · ${p0.site}`,
    body: `<label class="field"><span>Prices for</span><select name="scope" id="sp-scope">${scopeOpts}</select></label>
      <p class="small">${scope == null
        ? 'Set a different material or labour price for this site. Leave a box empty to use your normal price (shown in the box).'
        : `Set prices for <b>${esc(collLabel(scope))}</b> only. Leave a box empty to use the site price, or your normal price (shown in the box).`} Doors already priced are updated.</p>
      ${others.length ? `<div class="sp-copy"><select id="sp-from"><option value="">Copy prices from…</option>${others.map((c) => `<option value="${esc(c)}">${esc(collLabel(c))} (${priceCount(p0, c)})</option>`).join('')}${scope != null && priceCount(p0) ? '<option value="__site">Whole site</option>' : ''}</select></div>` : ''}
      <label class="search sp-search">${icon('search')}<input type="search" id="sp-q" placeholder="Search products…"></label>
      <label class="check-line small"><input type="checkbox" id="sp-only"> Only show products with a price set here</label>
      ${cats.map((c) => `<h3 class="pp-h sp-cat" data-cat="${esc(c)}">${esc(c)}</h3>
        ${all.filter((m) => matCat(m) === c).map((m) => {
          const u = base[m.id] || m;
          const from = u.sitePrice ? 'site' : 'normal';
          return `<div class="sp-row ${own[m.id] ? 'is-set' : ''}" data-cat="${esc(c)}" data-name="${esc(m.name.toLowerCase())}" data-id="${esc(m.id)}">
          <span class="sp-name"><b>${esc(m.name)}</b><small>${from === 'site' ? 'Site' : 'Normal'}: ${euro(u.cost)} + ${euro(u.labour || 0)} labour ex VAT${m.unit && m.unit !== 'each' ? ' per ' + esc(m.unit) : ''}</small></span>
          <label><small>Material € ex VAT</small><input name="c_${m.id}" type="number" inputmode="decimal" min="0" step="0.01" value="${own[m.id]?.cost ?? ''}" placeholder="${esc(u.cost || 0)}"></label>
          <label><small>Labour € ex VAT</small><input name="l_${m.id}" type="number" inputmode="decimal" min="0" step="0.01" value="${own[m.id]?.labour ?? ''}" placeholder="${esc(u.labour || 0)}"></label>
        </div>`;
        }).join('')}`).join('')}`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Save prices', value: true, kind: 'primary' }],
    onOpen: (form) => {
      const filter = () => {
        const q = $('#sp-q', form).value.trim().toLowerCase();
        const only = $('#sp-only', form).checked;
        $$('.sp-row', form).forEach((row) => {
          const set = [...row.querySelectorAll('input')].some((i) => i.value !== '');
          row.classList.toggle('is-set', set);
          row.hidden = (q && !row.dataset.name.includes(q)) || (only && !set);
        });
        $$('.sp-cat', form).forEach((h) => { h.hidden = !$$(`.sp-row[data-cat="${CSS.escape(h.dataset.cat)}"]`, form).some((x) => !x.hidden); });
      };
      $('#sp-q', form).addEventListener('input', filter);
      $('#sp-only', form).addEventListener('change', filter);
      form.addEventListener('input', (e) => { const row = e.target.closest('.sp-row'); if (row) row.classList.toggle('is-set', [...row.querySelectorAll('input')].some((i) => i.value !== '')); });
      // switch to another level: the dialog closes and opens again for it
      $('#sp-scope', form).addEventListener('change', (e) => {
        form.dataset.switchTo = e.target.value;
        form.querySelector('.modal-actions button[type=button]')?.click();
      });
      $('#sp-from', form)?.addEventListener('change', (e) => {
        const src = e.target.value === '__site' ? p0.prices || {} : p0.collPrices?.[e.target.value] || {};
        for (const [id, v] of Object.entries(src)) {
          const c = form.querySelector(`input[name="c_${CSS.escape(id)}"]`);
          const l = form.querySelector(`input[name="l_${CSS.escape(id)}"]`);
          if (c && v.cost != null) c.value = v.cost;
          if (l && v.labour != null) l.value = v.labour;
        }
        filter();
        toast(`${Object.keys(src).length} price${Object.keys(src).length === 1 ? '' : 's'} copied in. Save to keep them.`);
      });
    },
  });
  if (r.value !== true) {
    const to = r.form?.dataset.switchTo;
    if (to) return editSitePrices(p0, to === '__site' ? null : to);
    return;
  }
  const prices = {};
  for (const m of all) {
    const c = r.data['c_' + m.id];
    const l = r.data['l_' + m.id];
    if ((c ?? '') === '' && (l ?? '') === '') continue;
    prices[m.id] = { ...(c !== '' ? { cost: Number(c) || 0 } : {}), ...(l !== '' ? { labour: Number(l) || 0 } : {}) };
  }
  const next = scope == null ? { ...p0, prices } : { ...p0, collPrices: { ...(p0.collPrices || {}), [scope]: prices } };
  if (scope != null && !Object.keys(prices).length) delete next.collPrices[scope];
  const rec = await db.put('projects', next);
  const n = await repriceDoors(rec);
  const k = Object.keys(prices).length;
  toast(`${k} price${k === 1 ? '' : 's'} saved for ${scope == null ? 'the whole site' : collLabel(scope)}${n ? ` · ${n} door${n === 1 ? '' : 's'} re-priced` : ''}`);
  refresh();
}

// Site ↔ pricing link. A quote made from a report keeps its projectId; an
// invoice made from that quote keeps fromQuoteId, so both are traced back to
// the site. Failed doors (same rule as the quote: priceDoors) that are on no
// live quote are counted as "not quoted yet".
const isFailedForQuote = (d) => d.status === 'fail' || (d.actions || []).length || (d.materials || []).length;
function siteMoney(docs, projectId, doors = null) {
  const byId = Object.fromEntries(docs.map((d) => [d.id, d]));
  const siteOf = (d) => d.projectId || byId[d.fromQuoteId]?.projectId || null;
  const mine = docs.filter((d) => siteOf(d) === projectId).sort((a, b) => (b.tab || 0) - (a.tab || 0));
  const qs = mine.filter((d) => d.kind !== 'INV');
  const invs = mine.filter((d) => d.kind === 'INV');
  const tot = (list) => list.reduce((a, d) => a + (totals(d).total || 0), 0);
  const liveQ = qs.filter((d) => d.status !== 'NP');
  const onQuote = new Set(liveQ.flatMap((d) => (d.items || []).map((i) => i.doorId).filter(Boolean)));
  const unquoted = doors ? doors.filter((d) => isFailedForQuote(d) && !onQuote.has(d.id)).length : 0;
  return {
    docs: mine, qs, invs, unquoted,
    quoted: tot(liveQ), invoiced: tot(invs),
    paid: tot(invs.filter((d) => d.status === 'P')),
    owed: tot(invs.filter((d) => d.status !== 'P' && d.status !== 'NP')),
  };
}
// One quote / invoice row with its status, which can be changed here
function moneyRow(d) {
  const t = totals(d);
  return `<div class="doc-row sm-row"><button class="sm-open" data-id="${d.id}"><span class="q-kind ${d.kind === 'INV' ? 'is-inv' : ''}">${d.kind === 'INV' ? 'INV' : 'Q'}</span>
    <span class="q-main"><b>${esc(d.kind === 'INV' ? d.inv : d.quote)}${d.part ? ' ' + esc(d.part) : ''}</b><small>${fmtDate(d.date)} · ${money(t.total)}</small></span></button>
    <select class="sm-status" data-id="${d.id}" aria-label="Status">${Object.entries(Q_STATUSES).map(([k, v]) => `<option value="${k}" ${k === d.status ? 'selected' : ''}>${v}</option>`).join('')}</select></div>`;
}
function wireMoneyRows(root) {
  $$('.sm-open', root).forEach((b) => (b.onclick = () => go({ view: 'quote', quoteId: b.dataset.id })));
  $$('.sm-status', root).forEach((s) => (s.onchange = async () => {
    const d = await db.get('quotes', s.dataset.id);
    if (!d) return;
    await db.put('quotes', { ...d, status: s.value, paidOn: s.value === 'P' ? (d.paidOn || today()) : '' });
    toast(`${d.kind === 'INV' ? d.inv : d.quote}: ${Q_STATUSES[s.value]}`);
    refresh();
  }));
}
// Export tab panel: what has been quoted and invoiced for this site
async function fillSiteMoney(el, project) {
  if (!el || !priced()) return;
  const m = siteMoney(await db.all('quotes'), project.id, await db.projectDoors(project.id));
  el.innerHTML = `
    <div class="ps-costs sm-sum">
      <div><span>Quoted</span><b>${money(m.quoted)}</b></div>
      <div><span>Invoiced</span><b>${money(m.invoiced)}</b></div>
      <div><span>Paid</span><b>${money(m.paid)}</b></div>
      <div class="ps-tot"><span>Still owed</span><b>${money(m.owed)}</b></div>
    </div>
    ${m.unquoted ? `<p class="fill-note">${icon('door')} <span>${m.unquoted} failed door${m.unquoted === 1 ? ' is' : 's are'} not on any quote yet. Make a new quote to include ${m.unquoted === 1 ? 'it' : 'them'}.</span></p>` : ''}
    <div class="doc-list">${m.docs.map(moneyRow).join('') || '<p class="muted small">No quotes or invoices for this site yet.</p>'}</div>`;
  wireMoneyRows(el);
}

// Pricing Hub: every pricing tool in one owner-only page. It only gathers the
// existing tools (price list, site/collection prices, margin rule, quotes and
// invoices); it adds no new rates or rules of its own.
async function renderPricing() {
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Pricing Hub</b><small>Owner only · never shown to the customer</small></div>
    </header>
    <main class="page" id="ph-body"></main>`;
  $('#back').onclick = back;
  const body = $('#ph-body');
  if (!priced()) {
    body.innerHTML = `<p class="muted pad">Prices are locked. Unlock with your owner PIN to use the Pricing Hub.</p>
      <div class="row-btns"><button class="btn primary" id="ph-unlock">${icon('shield')} Unlock</button></div>`;
    $('#ph-unlock').onclick = () => unlockOwner();
    return;
  }
  const mats = lists.materials || [];
  const noCost = mats.filter((m) => !(Number(m.cost) > 0) && !(Number(m.labour) > 0)).length;
  const projects = (await db.all('projects')).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
  const own = [];
  for (const p of projects) {
    const colls = Object.entries(p.collPrices || {}).filter(([, v]) => Object.keys(v || {}).length);
    if (priceCount(p) || colls.length) own.push({ p, colls });
  }
  const book = await quoteBook();
  const docs = await db.all('quotes');
  const qs = docs.filter((d) => d.kind !== 'INV');
  const invs = docs.filter((d) => d.kind === 'INV');
  const sum = (list) => list.reduce((a, d) => a + (totals(d).total || 0), 0);
  const unpaid = invs.filter((d) => d.status === 'UP');
  const openQ = qs.filter((d) => d.status === 'PROC' || d.status === 'WIP');
  const bySite = [];
  for (const p of projects) {
    const m = siteMoney(docs, p.id, await db.projectDoors(p.id));
    if (m.docs.length || m.unquoted) bySite.push({ p, m });
  }
  body.innerHTML = `
    <div class="ph-stats">
      <div><span>Products</span><b>${mats.length}</b>${noCost ? `<small class="ps-warn">${noCost} with no price</small>` : '<small>all priced</small>'}</div>
      <div><span>Sites with own prices</span><b>${own.length}</b><small>of ${projects.length}</small></div>
      <div><span>Open quotes</span><b>${openQ.length}</b><small>${money(sum(openQ))}</small></div>
      <div><span>Unpaid invoices</span><b>${unpaid.length}</b><small>${money(sum(unpaid))}</small></div>
    </div>
    <button class="lib-card" id="ph-biz">${icon('sheet')}<span><b>Business overview</b><small>Overdue and paid invoices, year totals, customers, costs and margin</small></span>${icon('more')}</button>
    <h2 class="h2">By site</h2>
    ${bySite.length ? `<div class="doc-list">${bySite.map(({ p, m }) => `<button class="doc-row ph-sitem" data-id="${p.id}"><span class="q-main"><b>${esc(p.site || 'Untitled site')}</b><small>${esc([m.qs.length ? `${m.qs.length} quote${m.qs.length === 1 ? '' : 's'} ${money(m.quoted)}` : '', m.invs.length ? `${m.invs.length} invoice${m.invs.length === 1 ? '' : 's'} ${money(m.invoiced)}` : '', m.paid ? `paid ${money(m.paid)}` : ''].filter(Boolean).join(' · ') || 'Nothing quoted yet')}</small>${m.unquoted ? `<small class="ps-warn">${m.unquoted} failed door${m.unquoted === 1 ? '' : 's'} not quoted yet</small>` : ''}</span><span class="q-amt">${m.owed ? `<b>${money(m.owed)}</b><small class="muted">owed</small>` : ''}</span></button>`).join('')}</div>` : '<p class="muted small">No site has quotes, invoices or failed doors yet.</p>'}
    <h2 class="h2">Prices</h2>
    <button class="lib-card" id="ph-list">${icon('list')}<span><b>Normal price list</b><small>${mats.length} products · used on every site · Settings › Products</small></span>${icon('more')}</button>
    <button class="lib-card" id="ph-fails">${icon('list')}<span><b>Fail item costs</b><small>Products, prices and labour for each fail item</small></span>${icon('more')}</button>
    <button class="lib-card" id="ph-site">${icon('door')}<span><b>Site and collection prices</b><small>Give a site, or a collection on a site, its own prices</small></span>${icon('more')}</button>
    ${own.length ? `<div class="doc-list">${own.map(({ p, colls }) => `<button class="doc-row ph-own" data-id="${p.id}"><span class="q-main"><b>${esc(p.site || 'Untitled site')}</b><small>${esc([priceCount(p) ? `Whole site: ${priceCount(p)}` : '', ...colls.map(([c, v]) => `${collLabel(c)}: ${Object.keys(v).length}`)].filter(Boolean).join(' · '))}</small></span>${icon('more')}</button>`).join('')}</div>` : '<p class="muted small">No site has its own prices yet. Every site uses the normal price list.</p>'}
    <h2 class="h2">Margin</h2>
    <section class="panel">
      <label class="field"><span>Selling price from cost + labour</span><select id="ph-rule">
        <option value="x1.4" ${pricingRule() === 'x1.4' ? 'selected' : ''}>× 1.4 (as your pricing docs, e.g. PD-031)</option>
        <option value="margin40" ${pricingRule() === 'margin40' ? 'selected' : ''}>40% margin, ÷ 0.6 (as SERV PD MASTER)</option></select></label>
      <p class="small muted">Used when a door or a report is priced. You can still change the margin on each quote.</p>
    </section>
    <h2 class="h2">Quotes and invoices</h2>
    <button class="lib-card" id="ph-quotes">${icon('report')}<span><b>Quotes &amp; invoices</b><small>${qs.length} quote${qs.length === 1 ? '' : 's'} · ${invs.length} invoice${invs.length === 1 ? '' : 's'} made in the app${book ? '' : ' · workbook not imported yet'}</small></span>${icon('more')}</button>
    <div class="row-btns">
      <button class="btn primary" id="ph-fromrep">${icon('door')} Quote from a report</button>
      <button class="btn" id="ph-new">${icon('plus')} New quote</button>
      <button class="btn" id="ph-newinv">${icon('plus')} New invoice</button>
    </div>`;
  $('#ph-list').onclick = () => { state.allMats = true; openFolds.add('mats'); go({ view: 'settings' }); };
  $('#ph-site').onclick = () => pricesHome();
  $('#ph-fails').onclick = () => { openFolds.add('defs'); go({ view: 'settings', focus: 's-defs' }); };
  $$('.ph-sitem').forEach((b) => (b.onclick = () => go({ view: 'project', projectId: b.dataset.id, tab: 'export' })));
  $$('.ph-own').forEach((b) => (b.onclick = async () => { const p = projects.find((x) => x.id === b.dataset.id); if (p) await editSitePrices(p, null); }));
  $('#ph-rule').onchange = (e) => saveLists({ pricingRule: e.target.value });
  $('#ph-quotes').onclick = () => go({ view: 'quotes' });
  $('#ph-biz').onclick = () => go({ view: 'business' });
  $('#ph-new').onclick = () => newQuoteDoc('Q');
  $('#ph-newinv').onclick = () => newInvoiceFrom(null);
  $('#ph-fromrep').onclick = () => quoteFromReport(null);
}

// What changed since the last import, for the import dialog and the archive
function changesHtml(ch, old) {
  const ref = (r) => `${esc(r.kind === 'INV' ? r.inv : r.quote)}${r.part ? ' ' + esc(r.part) : ''}`;
  const list = (l, f) => l.length ? `<ul class="small biz-ch">${l.slice(0, 12).map(f).join('')}${l.length > 12 ? `<li class="muted">and ${l.length - 12} more</li>` : ''}</ul>` : '';
  if (ch.none) return `<p class="small"><b>No changes</b> since the last import (${esc(old.sourceName || '')}, ${fmtDate((old.importedAt || '').slice(0, 10))}).</p>`;
  return `<p class="small"><b>Changes since the last import</b> (${esc(old.sourceName || '')}, ${fmtDate((old.importedAt || '').slice(0, 10))}). The previous one is kept in Business › Workbook imports.</p>
    <div class="ps-costs">
      <div><span>New invoices</span><b>${ch.newInv.length} · ${money(ch.newInvTotal)}</b></div>
      <div><span>New quotes</span><b>${ch.newQ.length} · ${money(ch.newQTotal)}</b></div>
      <div><span>Invoices now paid</span><b>${ch.paid.length} · ${money(ch.paidTotal)}</b></div>
      ${ch.status.length ? `<div><span>Other status changes</span><b>${ch.status.length}</b></div>` : ''}
      ${ch.amount.length ? `<div><span>Amounts changed</span><b>${ch.amount.length}</b></div>` : ''}
      ${ch.removed.length ? `<div><span>Tabs no longer in the workbook</span><b>${ch.removed.length}</b></div>` : ''}
    </div>
    ${list(ch.newInv, (r) => `<li>${ref(r)} · ${esc(r.cust)} · ${money(r.subtotal)} ex VAT</li>`)}
    ${list(ch.paid, (x) => `<li>Paid: ${ref(x.r)} · ${esc(x.r.cust)} · ${money(x.r.total)}</li>`)}
    ${list(ch.amount, (x) => `<li>${ref(x.r)}: total ${money(x.from)} → ${money(x.to)}</li>`)}
    ${list(ch.status, (x) => `<li>${ref(x.r)}: ${esc(Q_STATUSES[x.from] || x.from || 'not set')} → ${esc(Q_STATUSES[x.to] || x.to || 'not set')}</li>`)}
    ${list(ch.removed, (r) => `<li>Not in the new workbook: ${esc(r.sheet)}</li>`)}`;
}
async function bookArchives() {
  return (await db.all('settings')).filter((x) => x.kind === 'bookArchive').sort((a, b) => (b.importedAt || '').localeCompare(a.importedAt || ''));
}

// ---------- Bottom tabs (owner, 26 Nov 2026: mock-up approved) ----------
// Home · Schedule · Repairs · Business · Settings, on the top-level screens.
// Hidden on a site, on a drawing and while a pin is open, so field work keeps
// the whole screen. Business asks for the owner PIN.
// Settings itself is the cog at the top of Home; the last tab is the defect list (owner, 26 Nov 2026)
const TAB_OF = { sitemap: 'home', forms: 'home', form: 'home', formTpl: 'home', projects: 'home', library: 'home', notes: 'home', assistant: 'home', hs: 'home', tools: 'home', stock: 'home', time: 'home', portalAdmin: 'business', schedule: 'schedule', repairsAll: 'repairs', bizhub: 'business', spend: 'business', customers: 'business', business: 'business', quotes: 'business', pricing: 'business', settings: 'defects' };
const TABS = [
  ['home', 'Home', '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', { view: 'projects' }],
  ['schedule', 'Schedule', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', { view: 'schedule' }],
  ['repairs', 'Repairs', '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>', { view: 'repairsAll' }],
  ['business', 'Business', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', { view: 'bizhub' }],
  ['defects', 'Defects', '<path d="M9 5h11M9 12h11M9 19h11"/><path d="M3.5 4.5l2 2M5.5 4.5l-2 2M3.5 11.5l2 2M5.5 11.5l-2 2M3.5 18.5l2 2M5.5 18.5l-2 2"/>', { view: 'settings', focus: 's-defs', openDefs: true }],
];
function updateTabBar() {
  let bar = document.getElementById('tabbar');
  if (!bar) {
    bar = document.createElement('nav');
    bar.id = 'tabbar';
    bar.className = 'tabbar';
    bar.setAttribute('aria-label', 'Main');
    bar.innerHTML = TABS.map(([id, label, path]) => `<button type="button" data-tab="${id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg><span>${label}</span><b class="tab-pip" hidden></b></button>`).join('');
    document.body.append(bar);
    bar.querySelectorAll('button').forEach((b) => (b.onclick = () => {
      const t = TABS.find((x) => x[0] === b.dataset.tab);
      if (t[0] === 'defects') openFolds.add('defs');
      if (TAB_OF[state.view] === t[0] && state.view === t[3].view && t[0] !== 'defects') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      go({ ...t[3] });
    }));
  }
  // Settings opened with the cog shows the tabs without lighting Defects
  const tab = state.view === 'settings' && !state.openDefs ? '' : TAB_OF[state.view];
  const show = state.view in TAB_OF && !state.doorId;
  bar.hidden = !show;
  document.body.classList.toggle('has-tabs', show);
  bar.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  if (show) refreshTabBadge();
}
async function refreshTabBadge() {
  try {
    const g = await scheduleGroups();
    const n = g.filter((x) => x.cat === 'over').length;
    const pip = document.querySelector('#tabbar [data-tab="schedule"] .tab-pip');
    if (pip) { pip.hidden = !n; pip.textContent = n > 99 ? '99+' : String(n); }
  } catch { /* the badge is a convenience */ }
}

// Doors due for inspection, from each door's "Next inspection due" (set on the
// door, or from the site's inspection frequency). One group per site, drawing
// and band: overdue / due in the next 30 days / upcoming.
async function scheduleGroups() {
  const [projects, plans, doors] = await Promise.all([db.all('projects'), db.all('plans'), db.all('doors')]);
  const t = today();
  const soon = addMonths(t, 1);
  const pById = Object.fromEntries(projects.map((p) => [p.id, p]));
  const plById = Object.fromEntries(plans.map((x) => [x.id, x]));
  const groups = new Map();
  for (const d of doors) {
    if (!d.nextDue || !pById[d.projectId]) continue;
    const cat = d.nextDue < t ? 'over' : d.nextDue <= soon ? 'soon' : 'later';
    const key = `${d.projectId}|${d.planId || ''}|${cat}`;
    const g = groups.get(key) || { key, cat, project: pById[d.projectId], plan: plById[d.planId] || null, doors: [] };
    g.doors.push(d);
    groups.set(key, g);
  }
  return [...groups.values()].map((g) => {
    g.doors.sort((a, b) => a.nextDue.localeCompare(b.nextDue) || (a.pinNo || 0) - (b.pinNo || 0));
    g.first = g.doors[0].nextDue;
    g.days = Math.round((Date.parse(g.first + 'T12:00:00') - Date.parse(t + 'T12:00:00')) / 864e5);
    return g;
  }).sort((a, b) => a.first.localeCompare(b.first));
}
const topBar = (title, sub) => `<header class="bar"><div class="bar-title"><b>${esc(title)}</b><small>${esc(sub)}</small></div></header>`;

async function renderSchedule() {
  const groups = await scheduleGroups();
  const f = state.schedF || 'all';
  const n = (c) => groups.filter((g) => g.cat === c).length;
  const fmtDays = (g) => (g.days < 0 ? `${-g.days} day${g.days === -1 ? '' : 's'} overdue` : g.days === 0 ? 'due today' : `in ${g.days} day${g.days === 1 ? '' : 's'}`);
  const SEC = [['over', 'Overdue', 'sch-over'], ['soon', 'Due in the next 30 days', 'sch-soon'], ['later', 'Upcoming', 'sch-later']];
  app.innerHTML = `${topBar('Inspection schedule', 'Overdue, due soon and upcoming')}
    <main class="page sched">
      <section class="panel cr-panel" id="cr-panel"><p class="small muted">Checking clients to remind…</p></section>
      <div class="chips sch-chips" role="group" aria-label="Show">${[['all', `All ${groups.length}`], ['over', `Overdue ${n('over')}`], ['soon', `Next 30 days ${n('soon')}`], ['later', `Upcoming ${n('later')}`]].map(([k, l]) => `<button class="chip ${f === k ? 'is-on' : ''}" data-f="${k}">${l}</button>`).join('')}</div>
      ${groups.length ? SEC.filter(([c]) => f === 'all' || f === c).map(([c, label, cls]) => {
        const list = groups.filter((g) => g.cat === c);
        if (!list.length) return '';
        return `<h2 class="sch-h ${cls}">${label} <span class="muted">${list.length}</span></h2>
          <div class="sch-list">${list.map((g, i) => `<div class="sch-row ${cls}" data-key="${esc(g.key)}">
            <div class="sch-main"><b>${esc(g.project.site || 'Site')}${g.plan ? ' · ' + esc(g.plan.name || 'Drawing') : ''}</b>
              <small>${g.doors.length} door${g.doors.length === 1 ? '' : 's'} · due ${fmtDate(g.first)} · <span class="sch-when">${fmtDays(g)}</span></small>
              <button type="button" class="link-btn sch-toggle">Show doors</button></div>
            <button type="button" class="btn sm ${c === 'later' ? '' : 'primary'} sch-go">Inspect</button>
            <div class="sch-doors" hidden>${g.doors.slice(0, 80).map((d) => `<button type="button" class="sch-door" data-door="${esc(d.id)}"><span>${esc(String(d.pinNo || '').padStart(3, '0'))} · ${esc(d.location || d.ref || '')}${d.doorType ? ' · ' + esc(d.doorType) : ''}</span><span>${fmtDate(d.nextDue)}</span></button>`).join('')}${g.doors.length > 80 ? `<p class="small muted">+ ${g.doors.length - 80} more</p>` : ''}</div>
          </div>`).join('')}</div>`;
      }).join('') : `<section class="panel"><p><b>Nothing due yet.</b></p><p class="small muted">Doors appear here once they have a "Next inspection due" date. Set an inspection frequency on a site (site details) and the date is worked out from each door's inspection date.</p></section>`}
      ${groups.length ? `<div class="row-btns"><button class="btn" id="sch-cal">${icon('download')} Calendar file of these</button></div>` : ''}
      <p class="small muted">Dates are each door's "Next inspection due", set on the door or from the site's inspection frequency. Inspect opens that drawing; tap a door to open it.</p>
    </main>`;
  $$('.sch-chips .chip').forEach((b) => (b.onclick = () => { state.schedF = b.dataset.f; mountedKey = null; render(); }));
  $$('.sch-toggle').forEach((b) => (b.onclick = () => { const box = b.closest('.sch-row').querySelector('.sch-doors'); box.hidden = !box.hidden; b.textContent = box.hidden ? 'Show doors' : 'Hide doors'; }));
  const byKey = Object.fromEntries(groups.map((g) => [g.key, g]));
  $$('.sch-go').forEach((b) => (b.onclick = () => {
    const g = byKey[b.closest('.sch-row').dataset.key];
    if (g.plan) go({ view: 'plan', projectId: g.project.id, planId: g.plan.id });
    else go({ view: 'project', projectId: g.project.id, tab: 'doors' });
  }));
  $$('.sch-door').forEach((b) => (b.onclick = () => {
    const g = byKey[b.closest('.sch-row').dataset.key];
    go(g.plan ? { view: 'plan', projectId: g.project.id, planId: g.plan.id, doorId: b.dataset.door } : { view: 'project', projectId: g.project.id, tab: 'doors', doorId: b.dataset.door });
  }));
  $('#sch-cal')?.addEventListener('click', async () => {
    const sites = [];
    const seen = new Set();
    for (const g of groups) if (!seen.has(g.project.id)) { seen.add(g.project.id); sites.push({ project: g.project, doors: await db.projectDoors(g.project.id) }); }
    const items = buildAgenda({ overdue: [], notDue: [], drafts: [] }, sites, today(), { days: 3650 });
    if (!items.length) return toast('Nothing to add', 'error');
    try { await saveIcs(items, `FSCF inspections due ${today()}`); } catch (err) { toast(err.message, 'error'); }
  });
  drawClientReminders();
}

// ---- Inspection-due reminders for the client (roadmap 10, owner 1 Dec 2026): per site whose doors fall due within
// lists.crDays (default 30: FSCF practice, source to be confirmed) or are overdue, an email to the site's customer that the owner
// checks and sends himself (Gmail draft inside the Claude app, or a new Gmail message). Never sent by the app. ----
const CR_DAYS = [14, 30, 60, 90];
async function clientReminderSites() {
  const days = Number(lists.crDays) || 30;
  const t = today();
  const until = new Date(Date.parse(t + 'T12:00:00') + days * 864e5).toISOString().slice(0, 10);
  const [projects, plans, doors, custs] = await Promise.all([db.all('projects'), db.all('plans'), db.all('doors'), customerList().catch(() => [])]);
  const plName = Object.fromEntries(plans.map((x) => [x.id, x.name || 'Drawing']));
  const out = [];
  for (const p of projects) {
    const due = doors.filter((d) => d.projectId === p.id && d.nextDue && d.nextDue <= until);
    if (!due.length) continue;
    const first = due.map((d) => d.nextDue).sort()[0];
    const byPlan = new Map();
    for (const d of due) { const k = plName[d.planId] || 'Doors with no drawing'; const g = byPlan.get(k) || { name: k, n: 0, first: d.nextDue }; g.n++; if (d.nextDue < g.first) g.first = d.nextDue; byPlan.set(k, g); }
    const cust = custs.find((c) => c.code === (p.customerCode || '').toUpperCase()) || null;
    const sent = (lists.crSent || {})[p.id] || null;
    out.push({ project: p, doors: due, first, overdue: first < t, plans: [...byPlan.values()], cust, emails: emailList(cust?.email), sent: sent && sent.due === first ? sent : null });
  }
  return out.sort((a, b) => a.first.localeCompare(b.first));
}
function clientEmail(x) {
  const fmtL = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en-IE', { day: 'numeric', month: 'long', year: 'numeric' });
  const words = String(x.cust?.name || '').trim().split(/\s+/).filter(Boolean);
  const first = words.length >= 1 && words.length <= 4 && !/[\d/&@,()]/.test(x.cust?.name || '') ? words[0] : '';
  const site = x.project.site || 'your site';
  const n = x.doors.length;
  const freq = freqText(x.project.frequency);
  return {
    subject: `Fire door inspection due – ${site} – FSCF Ireland Ltd`,
    body: [first ? `Hi ${first.charAt(0).toUpperCase() + first.slice(1).toLowerCase()},` : 'Hi,', '',
      (() => {
        const t = today();
        const over = x.doors.filter((d) => d.nextDue < t).length;
        const last = x.doors.map((d) => d.nextDue).sort().pop();
        const dn = (k) => `${k} door${k === 1 ? '' : 's'}`;
        if (!over) return `I hope you are well. Our records show that the next fire door inspection at ${site} falls due on ${fmtL(x.first)} (${dn(n)}${last !== x.first ? `, the last on ${fmtL(last)}` : ''}).`;
        return `I hope you are well. Our records show that the next fire door inspection at ${site} was due on ${fmtL(x.first)} (${dn(over)})${n > over ? `, and ${n - over} more door${n - over === 1 ? '' : 's'} fall${n - over === 1 ? 's' : ''} due by ${fmtL(last)}` : ''}.`;
      })(),
      '', ...(x.plans.length > 1 ? [...x.plans.map((g) => `- ${g.name}: ${g.n} door${g.n === 1 ? '' : 's'}, due ${fmtL(g.first)}`), ''] : []),
      freq ? `The inspection frequency recorded for the site is: ${freq.toLowerCase()}.` : '',
      'The due dates are taken from the next inspection date recorded for each door at the last inspection.', '',
      'Would you like us to book the inspection? Please let me know a date that suits you.', '',
      'Kind regards,', lists.inspector || 'Mark Crosby', 'FSCF Ireland Ltd'].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n'),
  };
}
async function drawClientReminders() {
  const box = $('#cr-panel');
  if (!box) return;
  const list = await clientReminderSites();
  if (!box.isConnected) return;
  const days = Number(lists.crDays) || 30;
  box.innerHTML = `<div class="cr-head"><b>Remind your clients</b>
      <label class="cr-days"><span class="small muted">Due within</span><select id="cr-days">${CR_DAYS.map((d) => `<option value="${d}" ${d === days ? 'selected' : ''}>${d} days</option>`).join('')}</select></label></div>
    ${list.length ? `<div class="cr-list">${list.map((x, i) => `<div class="cr-row" data-i="${i}">
        <div class="cr-main"><b>${esc(x.project.site || 'Site')}</b>
          <small>${x.doors.length} door${x.doors.length === 1 ? '' : 's'} · ${x.overdue ? 'overdue since' : 'due'} ${fmtDate(x.first)}</small>
          <small class="${x.emails.length ? 'muted' : 'cr-noemail'}">${x.cust ? esc(customerLabel(x.cust)) : 'No customer set on the site'}${x.cust && !x.emails.length ? ' · no email' : ''}</small>
          ${x.sent ? `<small class="cr-sent">${icon('check')} Reminder made ${esc(fmtDate(String(x.sent.at).slice(0, 10)))}</small>` : ''}</div>
        <button type="button" class="btn sm ${x.sent ? '' : 'primary'} cr-mail">${icon('mail')} ${x.sent ? 'Again' : 'Email client'}</button>
      </div>`).join('')}</div>`
    : `<p class="small muted">No site has doors due within ${days} days.</p>`}
    <p class="small muted">The email is made ready for you to check and send yourself; the app never sends it. The customer and their email come from the site details (Customer) and the customer list. How far ahead to remind: FSCF practice, source to be confirmed.</p>`;
  $('#cr-days', box).onchange = async (e) => { await saveLists({ crDays: Number(e.target.value) }); drawClientReminders(); };
  $$('.cr-mail', box).forEach((b) => (b.onclick = () => clientReminder(list[+b.closest('.cr-row').dataset.i])));
}
async function clientReminder(x) {
  const em = clientEmail(x);
  const conn = await connectorStatus();
  const canDraft = !!conn.mcp && conn.gmail === 'ok';
  const r = await dialog({
    title: `Remind ${x.cust ? x.cust.company || x.cust.name || x.cust.code : 'the client'}`,
    body: `<p class="small">${canDraft ? 'Make a Gmail draft, or open a new Gmail message.' : 'Opens a new Gmail message.'} Nothing is sent: check it and send it yourself.</p>
      <label class="field"><span>To</span><input name="to" value="${esc(x.emails.join(', '))}" placeholder="client@example.ie"></label>
      <label class="field"><span>Subject</span><input name="subject" value="${esc(em.subject)}"></label>
      <label class="field"><span>Email</span><textarea name="body" rows="12">${esc(em.body)}</textarea></label>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Open in Gmail', value: 'open', kind: canDraft ? '' : 'primary' }, ...(canDraft ? [{ label: 'Make Gmail draft', value: 'draft', kind: 'primary' }] : [])],
  });
  if (!r.value) return;
  const to = emailList(r.data.to);
  const mark = async () => { await saveLists({ crSent: { ...(lists.crSent || {}), [x.project.id]: { at: new Date().toISOString(), due: x.first, to } } }); drawClientReminders(); };
  if (r.value === 'open') {
    window.open(gmailCompose(to, r.data.subject, r.data.body), '_blank', 'noopener');
    await mark();
    return;
  }
  const bz = busy('Making a Gmail draft…');
  try {
    const d = await gmailDraft(conn.mcp, { to, subject: r.data.subject, body: r.data.body });
    bz.done();
    await mark();
    await dialog({ title: 'Draft in Gmail', body: `<p>The reminder for ${esc(x.project.site || 'the site')} is in your Gmail Drafts${to.length ? '' : ' (add the client\'s address there)'}.</p>${d.link ? `<p><a href="${esc(d.link)}" target="_blank" rel="noopener">Open the draft</a></p>` : ''}` });
  } catch (err) { bz.done(); await dialog({ title: 'No draft made', body: `<p>${esc(connectorError(err, CONNECTORS.GMAIL))}</p>` }); }
}

async function renderRepairsAll() {
  const projects = await db.all('projects');
  const rows = [];
  for (const p of projects) {
    const pr = projectProgress(await db.projectDoors(p.id));
    if (pr.items) rows.push({ p, pr });
  }
  rows.sort((a, b) => (a.pr.done === a.pr.items) - (b.pr.done === b.pr.items) || (b.p.date || '').localeCompare(a.p.date || ''));
  app.innerHTML = `${topBar('Repairs', 'Remedial work across all sites')}
    <main class="page">
      ${rows.length ? `<div class="doc-list">${rows.map(({ p, pr }) => `<button class="doc-row rep-site" data-id="${p.id}"><span class="q-main"><b>${esc(p.site || 'Site')}</b><small>${pr.doorsWith} door${pr.doorsWith === 1 ? '' : 's'} · ${pr.items} repair item${pr.items === 1 ? '' : 's'} · ${pr.done} done${pr.verified ? ` · ${pr.verified} checked` : ''}</small></span><span class="q-amt">${pr.done === pr.items ? '<small class="muted">All done</small>' : `<b>${pr.items - pr.done}</b><small class="muted">to do</small>`}</span></button>`).join('')}</div>`
        : '<section class="panel"><p><b>No repairs yet.</b></p><p class="small muted">Defects and recommended actions recorded on doors appear here, site by site.</p></section>'}
      <p class="small muted">Opens the site's Repairs tab: the repair items, repair photos and sign-off, kept separate from the inspection as before.</p>
    </main>`;
  $$('.rep-site').forEach((b) => (b.onclick = () => go({ view: 'project', projectId: b.dataset.id, tab: 'repairs' })));
}

async function renderBizHub() {
  const nCust = (await customerList()).length;
  app.innerHTML = `${topBar('Business', priced() ? 'Owner only · never shown to the customer' : 'Owner only')}
    <main class="page">
      <button class="lib-card" id="bh-customers">${icon('list')}<span><b>Customers</b><small>${nCust} customer${nCust === 1 ? '' : 's'} · codes, contacts, sites</small></span>${icon('more')}</button>
      <button type="button" class="lib-card" id="bh-cdocs">${icon('shield')}<span><b>Company documents</b><small id="bh-cdocs-sub">Insurance, tax clearance, cards · expiry warnings · contractor pack</small></span>${icon('more')}</button>
      <button type="button" class="lib-card" id="bh-portal">${icon('shield')}<span><b>Customer portal</b><small>Who can see which sites · sign-ins, views and downloads</small></span>${icon('more')}</button>
      ${priced() ? `
        <button class="lib-card" id="bh-business">${icon('sheet')}<span><b>Business</b><small>Invoices, customers, reminders</small></span>${icon('more')}</button>
        <button class="lib-card" id="bh-spend">${icon('list')}<span><b>Suppliers &amp; subcontractors</b><small>What you spent with each this year · RCT</small></span>${icon('more')}</button>
        <button class="lib-card" id="bh-quotes">${icon('report')}<span><b>Quotes &amp; invoices</b><small>Make, send, add to workbook</small></span>${icon('more')}</button>
        <button class="lib-card" id="bh-pricing">${icon('list')}<span><b>Pricing Hub</b><small>Prices, margin, fail item costs</small></span>${icon('more')}</button>
        <div class="row-btns"><button class="btn" id="bh-lock">${icon('shield')} Lock prices</button></div>`
      : `<section class="panel bh-lock"><p><b>Owner only</b></p><p class="small muted">Enter your PIN to open the Business page, Quotes &amp; invoices and the Pricing Hub.</p><button class="btn primary" id="bh-unlock">${icon('shield')} Unlock</button></section>`}
    </main>`;
  $('#bh-unlock')?.addEventListener('click', () => unlockOwner());
  $('#bh-portal')?.addEventListener('click', () => go({ view: 'portalAdmin' }));
  $('#bh-cdocs')?.addEventListener('click', () => go({ view: 'cdocs' }));
  cdocList().then((xs) => { const n = xs.filter((x) => !x.retired && ['red', 'amber'].includes(cdocStatus(x).tone)).length; const el = $('#bh-cdocs-sub'); if (el && n) { el.textContent = `${n} expired or expiring within ${CDOC_WARN_DAYS} days · contractor pack`; el.classList.add('cdoc-warn'); } }).catch(() => {});
  $('#bh-customers')?.addEventListener('click', () => go({ view: 'customers' }));
  $('#bh-business')?.addEventListener('click', () => go({ view: 'business' }));
  $('#bh-quotes')?.addEventListener('click', () => go({ view: 'quotes' }));
  $('#bh-spend')?.addEventListener('click', () => go({ view: 'spend' }));
  $('#bh-pricing')?.addEventListener('click', () => go({ view: 'pricing' }));
  $('#bh-fails')?.addEventListener('click', () => { openFolds.add('defs'); go({ view: 'settings', focus: 's-defs' }); });
  $('#bh-lock')?.addEventListener('click', () => { libUnlocked = false; toast('Locked: prices and time hidden'); refresh(); });
}

// ---------- Health & safety: RAMS templates and every signed RAMS ----------
// ---------- Document control (owner, 11 Dec 2026, for ISO; doccontrol.js) ----------
// Every template has a document number and revision; every PDF made from it prints them at the foot of each page.
// The register (Health & safety › Document control) lists them all with their history.
let docOwnForms = []; // the owner's own form templates, kept for the register
async function refreshDocs() {
  const all = await db.all('settings');
  setDocRows(all.filter((x) => x.kind === 'docRev'));
  docOwnForms = all.filter((x) => x.kind === 'formTpl' && !x.deleted);
}
const kitSnap = (k) => (kitOf(k).questions || []).filter((q) => q.text?.trim() && !q.hidden).map((q) => q.text.trim());
const formSnap = (t) => [`FORM: ${t.name || ''}`, ...(t.intro ? [`INTRO: ${t.intro}`] : []), ...(t.sections || []).flatMap((s) => [`SECTION: ${s.title || ''}`,
  ...(s.items || []).map((i) => `${i.type}: ${i.label || ''}${i.options?.length ? ` [${[].concat(i.options).join(' / ')}]` : ''}${i.ref ? ` (Ref: ${i.ref})` : ''}`)])];
const isoOfText = (s) => { const d = new Date(s); return Number.isNaN(d.getTime()) ? DC_FIRST : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const GUIDE_NOS = { owner: 'FSCF-GD-01', operative: 'FSCF-GD-02', client: 'FSCF-GD-03' };
setDocExtra(() => {
  const out = [];
  for (const k of kindIds()) {
    const own = (lists.customKits || []).find((x) => x.id === k);
    const snap = kitSnap(k);
    out.push({ key: 'chk-' + k, no: CHK_NOS[k] ? 'FSCF-CHK-' + CHK_NOS[k] : own?.docNo || 'FSCF-CHK-' + k.toUpperCase().slice(0, 10), group: 'chk', title: `Checklist: ${kitOf(k).name} (${snap.length} checks)`, revs: [[0, DC_FIRST, 'First controlled issue: the checklist as it is in the app']], fp: fnv(snap.join('\n')), snap, what: 'questions' });
  }
  for (const t of docOwnForms) {
    const snap = formSnap(t);
    out.push({ key: 'frm-' + t.id, no: t.docNo || 'FSCF-FRM-1??', group: 'frm', title: `Form: ${t.name || 'own form'} (your own)`, revs: [[0, (t.createdAt || '').slice(0, 10) > DC_FIRST ? t.createdAt.slice(0, 10) : DC_FIRST, 'First issue']], fp: fnv(snap.join('\n')), snap, what: 'items' });
  }
  for (const g of SIGNS) out.push({ key: 'sign-' + g.no, no: signNo(g), group: 'sign', title: `Sign: ${g.name}`, revs: g.revs.map(([r, d, c]) => [r, d, c]) });
  const gd = isoOfText(GUIDE_DATE);
  for (const [k, A] of Object.entries(AUDIENCES)) out.push({ key: 'guide-' + k, no: GUIDE_NOS[k], group: 'guide', title: A.title, fixedRev: String(GUIDE_REV), fixedDate: gd, fixedNote: 'The guide goes up one revision with every app release that changes a screen (GUIDE_REV)' });
  out.push({ key: 'guide-all', no: GUIDE_NOS.owner, group: 'guide', hide: true, title: AUDIENCES.owner.title, fixedRev: String(GUIDE_REV), fixedDate: gd });
  return out;
});
setSignControl((g) => stampText(docCurrent('sign-' + g.no)));

let docSweepT = 0;
function docSweepSoon(ms = 3000) { clearTimeout(docSweepT); docSweepT = setTimeout(() => docSweep().catch((err) => console.error(err)), ms); }
// numbers for the owner's own check types and forms, then the app's own revisions (a checklist's questions or an
// own form's items changed since the last revision). Waits for a signed-in device's first sync, so this device's
// starting lists are never taken for a change.
async function docSweep() {
  if (myRole === 'customer') return;
  const st = await sync.status().catch(() => ({}));
  if (st.user && !st.lastSync) return;
  const ck = lists.customKits || [];
  if (ck.some((x) => !x.docNo)) {
    let n = Math.max(100, ...ck.map((x) => Number(/(\d+)$/.exec(x.docNo || '')?.[1]) || 0));
    await saveLists({ customKits: ck.map((x) => (x.docNo ? x : { ...x, docNo: `FSCF-CHK-${++n}` })) });
  }
  let all = await db.all('settings');
  const tpls = all.filter((x) => x.kind === 'formTpl' && !x.deleted);
  if (tpls.some((x) => !x.docNo)) {
    let n = Math.max(100, ...tpls.map((x) => Number(/(\d+)$/.exec(x.docNo || '')?.[1]) || 0));
    for (const t of tpls.filter((x) => !x.docNo).sort((a, b) => String(a.createdAt || a.updatedAt || '').localeCompare(String(b.createdAt || b.updatedAt || '')))) await db.put('settings', { ...t, docNo: `FSCF-FRM-${++n}` });
    all = await db.all('settings');
  }
  setDocRows(all.filter((x) => x.kind === 'docRev'));
  docOwnForms = all.filter((x) => x.kind === 'formTpl' && !x.deleted);
  const add = sweepRows(all.filter((x) => x.kind === 'docRev'), docEntries(), { by: lists.inspector || '' });
  for (const x of add) await db.put('settings', x);
  if (add.length) await refreshDocs();
}

const dcGroupName = (g) => DC_GROUPS.find(([k]) => k === g)?.[1] || g;
async function renderDocReg() {
  await docSweep().catch((err) => console.error(err));
  await refreshDocs();
  const ents = docEntries().filter((e) => !e.hide);
  const q = (state.dcQ || '').trim().toLowerCase();
  const match = (e) => !q || `${e.no} ${e.title}`.toLowerCase().includes(q);
  const open = state.dcOpen || (state.dcOpen = new Set());
  const row = (e) => {
    const c = docCurrent(e);
    const h = docHistory(e);
    const last = h[h.length - 1];
    return `<button type="button" class="doc-row dc-row" data-key="${esc(e.key)}"><span class="q-main"><b>${esc(e.no)} · ${esc(e.title)}</b><small>REV ${esc(c.rev)} · ${esc(dcDate(c.date))}${last?.change && c.rev !== '0' ? ' · ' + esc(last.change.length > 90 ? last.change.slice(0, 88) + '…' : last.change) : ''}</small></span><span class="dc-rev">REV ${esc(c.rev)}</span></button>`;
  };
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Document control</b><small>${ents.length} controlled documents</small></div>
    </header>
    <main class="page">
      <p class="small muted">Every template the app makes documents from has a document number and a revision. Every PDF made from it prints them at the foot of each page, e.g. <b>FSCF-RAMS-T01 · REV 0</b>. A RAMS gets its own number for every job, but keeps its template's revision until the template itself changes.</p>
      <p class="small muted">When you change a checklist's questions or one of your own forms, the app raises its revision by itself and keeps what changed. Tap a document to see its history${isOperative() ? '' : ' or issue a new revision (e.g. after a review)'}.</p>
      <label class="field"><span>Search</span><input id="dc-q" type="search" placeholder="Number or name" value="${esc(state.dcQ || '')}"></label>
      ${DC_GROUPS.map(([g, gn]) => { const list = ents.filter((e) => e.group === g && match(e)); if (!list.length) return ''; return `<details class="ffold dc-fold" data-g="${g}" ${open.has(g) || q ? 'open' : ''}><summary>${icon('report')}<b>${esc(gn)}</b><span class="muted">${list.length}</span></summary><div class="ffold-body"><div class="doc-list">${list.map(row).join('')}</div></div></details>`; }).join('') || '<p class="muted small">Nothing matches.</p>'}
      <div class="row-btns"><button type="button" class="btn" id="dc-pdf">${icon('report')} Register PDF</button></div>
      <details class="type-note fold-note"><summary>Sources</summary><small class="muted keep-case">Ref: ${esc(DC_REF)}. ${esc(DC_PRACTICE)}. Your own form numbers kept as you use them: Form 114 (accident book), Form 126 (accident report), Form 129 (ladder check).</small></details>
    </main>`;
  $('#back').onclick = back;
  $('#dc-q').oninput = (e) => { state.dcQ = e.target.value; clearTimeout(renderDocReg.t); renderDocReg.t = setTimeout(async () => { await renderDocReg(); const i = $('#dc-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 300); };
  $$('.dc-fold').forEach((d) => d.addEventListener('toggle', () => { if (d.open) open.add(d.dataset.g); else open.delete(d.dataset.g); }));
  $$('.dc-row').forEach((b) => (b.onclick = async () => { if (await docDialog(b.dataset.key)) renderDocReg(); }));
  $('#dc-pdf').onclick = async () => {
    const bz = busy('Making the register…');
    try {
      const rows = ents.map((e) => { const c = docCurrent(e); const h = docHistory(e); return { no: e.no, title: e.title, group: dcGroupName(e.group), rev: c.rev, date: dcDate(c.date), change: h[h.length - 1]?.change || '' }; });
      const blob = await docRegisterPdf(rows, { ref: DC_REF, practice: DC_PRACTICE });
      bz.done();
      const name = `FSCF document register ${today()}.pdf`;
      await addBlob(LIB, blob, name, 'Document control', {});
      await saveFile(name, blob);
    } catch (err) { bz.done(); toast(err.message, 'error'); }
  };
}
// one document: its history (with what changed, where the app recorded it) and, for the owner, a new revision
async function docDialog(key) {
  const e = docEntry(key);
  if (!e) return false;
  const h = docHistory(e);
  const rows = (await db.all('settings')).filter((x) => x.kind === 'docRev' && x.key === key && x.fp).sort((a, b) => String(a.at).localeCompare(String(b.at)));
  const diff = (x) => {
    if (x.src !== 'auto') return '';
    const i = rows.findIndex((r) => r.id === x.id);
    if (i < 1) return '';
    const { added, removed } = changeLines(rows[i - 1].snap || [], rows[i].snap || []);
    if (!added.length && !removed.length) return '';
    return `<details class="dc-diff"><summary>What changed</summary>${removed.map((t) => `<div class="dc-out hc">− ${esc(t)}</div>`).join('')}${added.map((t) => `<div class="dc-in hc">+ ${esc(t)}</div>`).join('')}</details>`;
  };
  const canIssue = !isOperative() && !e.fixedRev;
  const r = await dialog({
    title: `${e.no} · REV ${docCurrent(e).rev}`,
    body: `<p class="small"><b>${esc(e.title)}</b></p>
      <div class="dc-hist">${h.slice().reverse().map((x) => `<div class="dc-h"><b>REV ${esc(x.rev)}</b> · ${esc(dcDate(x.date))}${x.by ? ' · ' + esc(x.by) : ''}<br><span class="small">${esc(x.change || '')}</span>${x.src === 'auto' ? ' <small class="muted">(recorded by the app)</small>' : ''}${diff(x)}</div>`).join('')}</div>
      ${canIssue ? `<details class="ffold" id="dc-new"><summary>${icon('plus')}<b>Issue a new revision</b></summary><div class="ffold-body">
        <label class="field"><span>What changed (or "Reviewed, no change")</span><textarea name="change" rows="3"></textarea></label>
        <label class="field"><span>Date</span><input type="date" name="date" value="${today()}"></label>
        <small class="muted">Every document made from now on prints the new revision. Documents already made keep the revision they were made from.</small>
      </div></details>` : ''}`,
    buttons: canIssue ? [{ label: 'Close', value: false }, { label: 'Issue revision', value: true, kind: 'primary' }] : [{ label: 'Close', value: false }],
  });
  if (r.value !== true) return false;
  const change = String(r.data.change || '').trim();
  if (!change) { toast('Say what changed (or "Reviewed, no change")', 'error'); return false; }
  const date = r.data.date || today();
  await db.put('settings', { id: `docrev-${key}-m-${db.uid()}`, kind: 'docRev', key, manual: true, change, date, at: `${date}T${new Date().toISOString().slice(11)}`, by: lists.inspector || '' });
  await refreshDocs();
  toast(`${e.no} is now REV ${docCurrent(e).rev}`);
  return true;
}

async function renderHealthSafety() {
  const projects = await db.all('projects');
  const { ladders, checks: lchecks } = await ladderData(true);
  const allSet = await db.all('settings');
  const signed = projects.flatMap((p) => Object.values(p.rams || {}).map((r) => ({ ...r, p })))
    .concat(allSet.filter((x) => x.kind === 'ramsDoc').map((r) => ({ ...r, p: {} })))
    .sort((a, b) => (b.startedAt || '').localeCompare(a.startedAt || ''));
  const asps = allSet.filter((x) => x.kind === 'aspSheet').sort((a, b) => (b.at || '').localeCompare(a.at || ''));
  const incs = allSet.filter((x) => x.kind === 'incident').sort((a, b) => (b.at || '').localeCompare(a.at || ''));
  const tbts = allSet.filter((x) => x.kind === 'tbtSession' && !x.deleted).sort((a, b) => ((b.date || '') + b.at).localeCompare((a.date || '') + a.at));
  const trainedBy = {};
  for (const x of tbts.filter((t) => t.status === 'signed').slice().reverse()) for (const a of x.attendees || []) trainedBy[a.name.trim().toLowerCase()] = { ...a, date: x.date };
  const trained = Object.values(trainedBy).sort((a, b) => a.name.localeCompare(b.name));
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Health &amp; safety</b><small>Incidents · Aspergillus · signs · ladders · RAMS</small></div>
    </header>
    <main class="page">
      <button type="button" class="doc-row dc-card" id="hs-dc"><span class="q-main"><b>${icon('report')} Document control</b><small>Number and revision of every template, with its history · register PDF</small></span></button>
      <h2 class="h2">Incident reports <span class="muted">${incs.length}</span></h2>
      <p class="small muted">Report an accident, a near miss or a vehicle accident on the day. Each form is signed, saved as a PDF with its photos and listed in the register (accident book).</p>
      <div class="hs-make inc-btns">${Object.entries(INC_FORMS).map(([k, F]) => `<button type="button" class="btn ${k === 'accident' ? 'primary' : ''}" data-inc="${k}">${icon(k === 'vehicle' ? 'pin' : 'shield')} ${esc(F.name)}</button>`).join('')}</div>
      <details class="ffold" id="inc-reg"><summary>${icon('report')}<b>Register (accident book)</b><span class="muted">${incs.length}</span></summary><div class="ffold-body">
        <div class="doc-list">${incs.map((x, i) => `<button type="button" class="doc-row inc-row" data-i="${i}"><span class="q-main"><b>${esc(x.ref)} · ${esc(INC_FORMS[x.form]?.short || '')}</b><small>${esc(incAnswer(x, ['date', '', 'date']))} · ${esc(x.answers?.who || x.answers?.siteName || x.answers?.place || '')}${x.answers?.hsa?.startsWith('To report') ? ' · HSA TO REPORT' : ''}</small></span></button>`).join('') || '<p class="muted small">None yet.</p>'}</div>
        ${incs.length ? '<button type="button" class="btn sm" id="inc-regpdf">' + icon('report') + ' Register PDF</button>' : ''}
        <small class="muted keep-case">Ref: ${esc(INC_REF.si370)}. Layout: FSCF Accident Book Record, Form 114.</small>
      </div></details>
      <h2 class="h2" id="hs-aspa">Aspergillus awareness</h2>
      <p class="small muted">Your toolbox talk on Aspergillus and dust control: give it on site, each person takes the 15-question test on this phone and signs, and the signed attendance sheet is saved. The sign-off sheet for the works is here too.</p>
      <div class="hs-make"><button type="button" class="btn primary" id="tbt-run">${icon('shield')} Give the toolbox talk</button><button type="button" class="btn" id="hs-asp2">${icon('report')} Aspergillus sign-off sheet</button></div>
      <details class="ffold" id="tbt-read"><summary>${icon('report')}<b>Read the talk</b><span class="muted">${TALKS.asp.sections.length}</span></summary><div class="ffold-body">${tbtReadHtml(TALKS.asp)}</div></details>
      <details class="ffold" id="tbt-rec"><summary>${icon('report')}<b>Training records</b><span class="muted">${tbts.length}</span></summary><div class="ffold-body">
        <div class="doc-list">${tbts.map((x, i) => `<button type="button" class="doc-row tbt-row" data-i="${i}"><span class="q-main"><b>${esc(x.ref)} · ${esc(x.site || 'Site')}</b><small>${esc(fmtDate(x.date))} · ${x.attendees.length} ${x.attendees.length === 1 ? 'person' : 'people'} · ${x.status === 'signed' ? 'signed' : 'NOT FINISHED: tap to continue'}</small></span></button>`).join('') || '<p class="muted small">No talks given yet.</p>'}</div>
        ${trained.length ? `<p class="small"><b>People trained</b></p><div class="doc-list">${trained.map((a) => `<div class="doc-row"><span class="q-main"><b>${esc(a.name)}</b><small>${esc(a.company || '')} · last ${esc(fmtDate(a.date))} · ${a.score}/${TALKS.asp.quiz.length} · ${a.pass ? 'Pass' : 'RE-BRIEF NEEDED'}</small></span></div>`).join('')}</div>` : ''}
      </div></details>
      <details class="ffold" id="asp-list"><summary>${icon('shield')}<b>Aspergillus sign-off sheets</b><span class="muted">${asps.length}</span></summary><div class="ffold-body">
        <div class="doc-list">${asps.map((a, i) => `<button type="button" class="doc-row hs-aspdoc" data-i="${i}"><span class="q-main"><b>${esc(a.ref)} · ${esc(a.site || 'Site')}</b><small>${esc(a.date || '')}${a.ramsRef ? ' · with ' + esc(a.ramsRef) : ' · stand-alone'}</small></span></button>`).join('') || '<p class="muted small">None yet.</p>'}</div>
      </div></details>
      <h2 class="h2" id="hs-signs">Site signs <span class="muted">${SIGNS.length}</span></h2>
      <p class="small muted">Your printable site signs, each with your logo, its sign number and revision. Tap a sign to set the arrow, works and site, then print or save the PDF.</p>
      <details class="ffold" id="sign-fold"><summary>${icon('report')}<b>Signs</b><span class="muted">${SIGNS.length}</span></summary><div class="ffold-body">
        <div class="doc-list">${SIGNS.map((g) => `<button type="button" class="doc-row sign-row" data-id="${g.id}"><span class="q-main"><b>${esc(g.name)}</b><small>${esc(signControl(g))}${g.bp ? ' · Business Plan 15.5' : ''}</small></span></button>`).join('')}</div>
        <button type="button" class="btn sm" id="sign-all">${icon('report')} All signs in one PDF</button>
        <details class="type-note fold-note"><summary>Sources and revisions</summary><small class="muted keep-case">${SIGNS.map((g) => `${esc(signNo(g))}: ${docHistory(docEntry('sign-' + g.no)).map((x) => `Rev ${esc(x.rev)} ${esc(fmtDate(x.date))} – ${esc(x.change)}`).join('; ')}`).join('<br>')}<br><br>Ref: ${Object.values(SIGN_REF).map(esc).join('. ')}.</small></details>
      </div></details>
      <h2 class="h2">Ladder checks <span class="muted">${ladders.filter((l) => !l.retired).length}</span></h2>
      <div class="doc-list">${ladders.map((l) => { const st = ladderStatus(l, lchecks); return `<button type="button" class="doc-row lad-row" data-id="${esc(l.id)}"><span class="q-main"><b>${esc(l.ref)}</b><small>${esc([l.type === 'Other' ? l.typeOther : l.type, l.make].filter(Boolean).join(' · '))}${l.kept ? ` · ${esc(l.kept)}` : ''} · ${st.last ? `last ${esc(fmtDate(st.last.at.slice(0, 10)))}` : 'never checked'}${st.next && !['out', 'retired'].includes(st.st) ? ` · next ${esc(fmtDate(st.next))}` : ''}</small></span><span class="lad-pill lp-${st.st}">${esc(LAD_STATUS[st.st])}</span></button>`; }).join('') || '<p class="muted small">No ladders yet. Add each ladder once, then check it before use and at least every 7 days.</p>'}</div>
      <button type="button" class="btn" id="lad-add">${icon('plus')} Add ladder</button>
      <details class="type-note fold-note"><summary>Sources</summary><small class="muted keep-case">Ref: ${esc(LAD_REF)}. Records kept 5 years (Reg 119(4)(b)). ${esc(INTERVAL_REF)}. Every item on the check and in its PDF names its source, with a list of the documents at the end of the PDF.</small></details>
      <h2 class="h2">Make a RAMS</h2>
      <p class="small muted">A signed RAMS for any site or job, ready to send, without starting a visit. The Aspergillus sign-off sheet can go with it or on its own.</p>
      <div class="hs-make"><button type="button" class="btn primary" id="hs-make">${icon('report')} Make a RAMS</button><button type="button" class="btn" id="hs-asp">${icon('shield')} Aspergillus sign-off sheet</button></div>
      <h2 class="h2">RAMS templates</h2>
      <p class="small muted">The generic part of every RAMS. Starting a visit fills in the site, customer, drawings and check, adds your notes, and asks for it to be read and signed.</p>
      ${Object.entries(TRADES).map(([t, tn]) => `<details class="ffold"><summary>${icon('shield')}<b>${esc(tn)}</b><span class="muted">${Object.keys(WORKS).length}</span></summary><div class="ffold-body"><div class="doc-list">${Object.entries(WORKS).map(([w, wn]) => `<button type="button" class="doc-row hs-tpl" data-t="${t}" data-w="${w}"><span class="q-main"><b>${esc(wn)}</b><small>${esc(stampText(docCurrent(ramsKey(t, w))))} · ${t === 'fd' ? 'From your own RAMS' : 'Industry standards in your format · review before first issue'}</small></span></button>`).join('')}</div></div></details>`).join('')}
      <label class="field"><span>Next RAMS number</span><input id="hs-next" type="number" inputmode="numeric" min="1" value="${esc(lists.ramsNext || 22)}"><small class="muted">Your last numbered RAMS in Drive is FSCF-RAMS-21 (Dunboyne). Change this if you've issued others since.</small></label>
      <h2 class="h2">Signed RAMS <span class="muted">${signed.length}</span></h2>
      <div class="doc-list">${signed.map((r, i) => `<button type="button" class="doc-row hs-signed" data-i="${i}"><span class="q-main"><b>${esc(r.ref)} · ${esc(r.p.site || r.siteName || 'Site')}</b><small>${esc(WORKS[r.work] || '')} · ${esc(fmtDate((r.startedAt || '').slice(0, 10)))} · signed by ${esc(r.signers.map((x) => x.name).join(', '))}${r.aspId ? ' · with Aspergillus sheet' : ''}</small></span></button>`).join('') || '<p class="muted small">None yet. Tap Make a RAMS, or start a visit on a drawing.</p>'}</div>
    </main>`;
  $('#back').onclick = back;
  $('#hs-dc').onclick = () => go({ view: 'docreg' });
  $('#hs-next').onchange = (e) => saveLists({ ramsNext: Math.max(1, Number(e.target.value) || 22) });
  $('#lad-add').onclick = async () => { const l = await editLadder(); if (l && (await ladderCheck(l)) !== undefined) {} renderHealthSafety(); };
  $$('.lad-row').forEach((b) => (b.onclick = async () => { await ladderPanel(b.dataset.id); renderHealthSafety(); }));
  $$('.hs-tpl').forEach((b) => (b.onclick = async () => {
    // inspection samples: pick the check type (6-point, 29-point, BM TRADA DCS 058 …), as a drawing's type does on site
    const kits = b.dataset.w === 'insp' ? kindIds().filter((k) => tradeOf({ inspType: k }) === b.dataset.t && (kitOf(k).questions || []).some((q) => q.text?.trim())) : [];
    let kitId = kits.includes('fd6') ? 'fd6' : kits[0] || b.dataset.t;
    const make = () => buildRams({ trade: b.dataset.t, work: b.dataset.w, kit: kitOf(kitId), site: 'Sample site', visitPath: 'Sample site › Collection › Section', drawings: ['Ground floor'], date: fmtDate(today()) });
    let r = make();
    const picker = kits.length > 1 ? `<label class="field"><span>Check type</span><select id="hs-kit">${kits.map((k) => `<option value="${k}" ${k === kitId ? 'selected' : ''}>${esc(kitOf(k).name)}</option>`).join('')}</select><small class="muted">On a site the RAMS uses the check type of the drawing the visit is started on.</small></label>` : '';
    const a = await dialog({
      title: `${r.tradeName}: ${r.workName}`,
      body: `${picker}<div class="rams-prev">${ramsHtml(r, esc)}</div>`,
      buttons: [{ label: 'Close', value: false }, { label: 'Sample PDF', value: 'pdf', kind: 'primary' }],
      onOpen: (f) => { const sel = f.querySelector('#hs-kit'); if (sel) sel.onchange = () => { kitId = sel.value; r = make(); f.querySelector('.rams-prev').innerHTML = ramsHtml(r, esc); }; },
    });
    if (a.value === 'pdf') {
      const bz = busy('Making the sample RAMS…');
      try { const blob = await ramsPdf({ ...r, ref: 'SAMPLE', signers: [] }, await pdfLists()); bz.done(); await saveFile(`SAMPLE RAMS ${r.tradeName} ${r.workName}.pdf`, blob); } catch (err) { bz.done(); toast(err.message, 'error'); }
    }
  }));
  $('#hs-make').onclick = async () => { if (await makeRams()) renderHealthSafety(); };
  $('#hs-asp').onclick = async () => { if (await aspSheet({})) renderHealthSafety(); };
  $('#hs-asp2').onclick = async () => { if (await aspSheet({})) renderHealthSafety(); };
  $('#tbt-run').onclick = async () => { await tbtSession('asp'); renderHealthSafety(); };
  $$('.tbt-row').forEach((b) => (b.onclick = async () => {
    const x = tbts[+b.dataset.i];
    if (x.status !== 'signed') { await tbtSession(x.talk || 'asp', x); renderHealthSafety(); return; }
    const f = x.fileId && (await db.get('files', x.fileId));
    if (f) openFile(f).catch((err) => toast(err.message, 'error'));
    else toast('The PDF for this talk is not on this device', 'error');
  }));
  $$('[data-inc]').forEach((b) => (b.onclick = async () => { if (await incidentForm(b.dataset.inc)) renderHealthSafety(); }));
  $$('.sign-row').forEach((b) => (b.onclick = () => signDialog(SIGNS.find((g) => g.id === b.dataset.id))));
  $('#sign-all').onclick = () => allSignsPdf();
  $$('.inc-row').forEach((b) => (b.onclick = async () => {
    const x = incs[+b.dataset.i];
    const f = x.fileId && (await db.get('files', x.fileId));
    if (f) openFile(f).catch((err) => toast(err.message, 'error'));
    else toast('The PDF for this report is not on this device', 'error');
  }));
  if ($('#inc-regpdf')) $('#inc-regpdf').onclick = async () => {
    const bz = busy('Making the register…');
    try { const blob = await incidentRegisterPdf(incs); bz.done(); await saveFile(`FSCF accident and incident register ${today()}.pdf`, blob); } catch (err) { bz.done(); toast(err.message, 'error'); }
  };
  $$('.hs-aspdoc').forEach((b) => (b.onclick = async () => {
    const a = asps[+b.dataset.i];
    const f = a.fileId && (await db.get('files', a.fileId));
    if (f) openFile(f).catch((err) => toast(err.message, 'error'));
    else toast('The PDF for this sheet is not on this device', 'error');
  }));
  $$('.hs-signed').forEach((b) => (b.onclick = async () => {
    const r = signed[+b.dataset.i];
    const f = r.fileId && (await db.get('files', r.fileId));
    if (f) openFile(f).catch((err) => toast(err.message, 'error'));
    else toast('The PDF for this RAMS is not on this device', 'error');
  }));
}

// ---------- Ladder checks (FSCF Form 129 / HSA GA3, Gen App Regs 2007 Reg 119): see ladders.js ----------
async function ladderData(withRetired = false) {
  const all = await db.all('settings');
  const ladders = all.filter((x) => x.kind === 'ladder' && (withRetired || !x.retired)).sort((a, b) => !!a.retired - !!b.retired || String(a.ref).localeCompare(String(b.ref), undefined, { numeric: true }));
  return { ladders, checks: all.filter((x) => x.kind === 'ladderCheck') };
}
// Home: the Health & safety tile says when ladder checks are due or a ladder is out of service
async function hsTile() {
  const { ladders, checks } = await ladderData();
  const due = ladders.filter((l) => ['due', 'overdue', 'new'].includes(ladderStatus(l, checks).st)).length;
  const out = ladders.filter((l) => ladderStatus(l, checks).st === 'out').length;
  const el = $('#my-hs-sub');
  if (el && (due || out)) { el.textContent = [due && `${due} ladder check${due === 1 ? '' : 's'} due`, out && `${out} out of service`].filter(Boolean).join(' · '); el.classList.add('warn-text'); }
}
// the owner's tools and their costs from his stock list in Drive (tool-seed.js), once per device. A signed-in device waits
// for its first sync so tools already online are matched, not doubled. Fixed ids, so devices never add the same one twice.
async function seedTools() {
  if (lists.toolSeed1 || isOperative()) return;
  const st = await sync.status().catch(() => ({}));
  if (st.user && !st.lastSync) return;
  const all = (await db.all('settings')).filter((x) => x.kind === 'tool');
  const low = (x) => String(x || '').toLowerCase();
  let added = 0, filled = 0;
  for (const [key, name, make, cat, code, cost, bought, sup, inv, words] of SEED_TOOLS) {
    const note = `Bought ${bought.split('-').reverse().join('/')} from ${sup}, invoice ${inv}, supplier code ${code}, €${cost.toFixed(2)} ex VAT (from ${TOOL_SEED_SRC}).`;
    const same = all.find((t) => words.some((w) => low(t.name + ' ' + t.make).includes(w)));
    if (same) {
      if (low(same.notes).includes(low(inv))) continue;
      await db.put('settings', { ...same, make: same.make || make, bought: same.bought || bought, cat: same.cat || cat,
        ...(same.newValue ? {} : { newValue: cost, valuesAt: today() }), notes: [same.notes, note].filter(Boolean).join('\n') });
      filled++;
      continue;
    }
    const id = 'tool-seed-' + key;
    if (await db.getRaw('settings', id)) continue;
    await db.put('settings', { id, kind: 'tool', name, ident: '', make, cat, kept: '', check: 'None', every: '', lastCheck: '', bought,
      notes: note, retired: false, photos: [], newValue: cost, usedValue: '', valuesAt: today() });
    added++;
  }
  await saveLists({ toolSeed1: true });
  if (added || filled) toast(`Tools from your stock list: ${added} added${filled ? `, ${filled} already on your list filled in` : ''}`);
  if (state.view === 'tools' && !document.querySelector('.modal-wrap')) renderTools();
}
// Roundtower Hardware = third supplier on the intumescent seals and hinge pads (owner, 16 Dec 2026), once per device.
// Supplier added (or an existing "Roundtower" filled in, blank boxes only); third supplier set only where that slot is
// empty and Roundtower is not already one of the item's suppliers; quoted prices added where none is set.
async function seedRoundtower() {
  if ((lists.roundtower1 && lists.roundtower2 && lists.mmGraphite1) || isOperative() || !lists.stockSeed1) return;
  const st = await sync.status().catch(() => ({}));
  if (st.user && !st.lastSync) return;
  if (lists.roundtower1) return seedMannMcGowan();
  const all = await db.all('settings');
  let sup = all.find((x) => x.kind === 'supplier' && /roundtower/i.test(x.name || ''));
  if (!sup) { sup = { ...RT_SUPPLIER, kind: 'supplier' }; await db.put('settings', sup); }
  else {
    const upd = { ...sup };
    for (const f of ['contact', 'phone', 'address', 'email']) if (!String(sup[f] || '').trim()) upd[f] = RT_SUPPLIER[f];
    if (!String(sup.notes || '').includes(RT_SUPPLIER.notes)) upd.notes = [sup.notes, RT_SUPPLIER.notes].filter(Boolean).join('\n');
    await db.put('settings', upd);
  }
  const price = {}; for (const [codes, eur, rc, prod] of RT_PRICES) for (const c of codes) price[c] = [eur, rc, prod];
  let n = 0;
  for (const x of all.filter((r) => r.kind === 'stock' && RT_ITEMS.includes(String(r.code || '').toUpperCase()))) {
    const ids = [x.supplierId, x.supplier2Id, x.supplier3Id];
    const has = ids.includes(sup.id);
    if (!has && x.supplier3Id) continue;
    const upd = { ...x, supplier3Id: has ? x.supplier3Id : sup.id, supPrices: { ...(x.supPrices || {}) } };
    const p = price[String(x.code).toUpperCase()];
    if (p && !upd.supPrices[sup.id]) {
      upd.supPrices[sup.id] = p[0];
      upd.notes = [x.notes, `Roundtower Hardware: ${p[2]} (their code ${p[1]}), €${p[0].toFixed(2)} ex VAT (${RT_SRC}, valid to 16/01/2027).`].filter(Boolean).join('\n');
    }
    await db.put('settings', upd); n++;
  }
  await saveLists({ roundtower1: true });
  if (n) toast(`Roundtower Hardware added as the third supplier on ${n} intumescent seal and hinge pad items`);
  await seedMannMcGowan();
  if (state.view === 'stock' && !document.querySelector('.modal-wrap')) renderStock();
}
// Mann McGowan seals + hinge pads as their own stock items (owner, 16 Dec 2026), Roundtower preferred, qty 0, once per device.
// Graphite seals (owner corrected 16 Dec 2026: first said sodium silicate, then "they are graphite, the note can be removed").
async function seedMannMcGowan() {
  if (lists.roundtower2 && !lists.mmGraphite1) {
    // devices that got v0.103.2: sodium silicate out of the names and notes
    for (const x of (await db.all('settings')).filter((r) => r.kind === 'stock' && /^SEA-02[6-8]$/i.test(r.code || '') && /sodium silicate/i.test((r.name || '') + (r.notes || '')))) {
      await db.put('settings', { ...x, name: String(x.name || '').replace(/sodium silicate/gi, 'graphite'), notes: String(x.notes || '').split('\n').filter((l) => !/sodium silicate/i.test(l)).join('\n') });
    }
    await saveLists({ mmGraphite1: true });
    if (state.view === 'stock' && !document.querySelector('.modal-wrap')) renderStock();
  }
  if (lists.roundtower2) return;
  const all = await db.all('settings');
  const sup = all.find((x) => x.kind === 'supplier' && /roundtower/i.test(x.name || ''));
  const sid = sup ? sup.id : '';
  let n = 0;
  for (const [code, name, unit, supCode, eur, quoted] of RT_STOCK) {
    const id = 'stock-seed-' + code.toLowerCase().replace(/[^a-z0-9]/g, '');
    if ((await db.getRaw('settings', id)) || all.some((x) => x.kind === 'stock' && (String(x.code || '').toUpperCase() === code || /mann ?mc ?gowan/i.test(x.name || '') && x.name === name))) continue;
    const notes = [`Mann McGowan. Roundtower Hardware code ${supCode}, €${eur.toFixed(2)} ex VAT (${RT_SRC}, valid to 16/01/2027).`, `Quoted as: ${quoted}.`].filter(Boolean).join('\n');
    await db.put('settings', { id, kind: 'stock', name, cat: 'Intumescent & smoke seals, hinge pads, fire protection', unit, code, supCode, qty: 0, min: 0, kept: '', photos: [], supplierId: sid, supplier2Id: '', supplier3Id: '', supPrices: sid ? { [sid]: eur } : {}, notes });
    n++;
  }
  await saveLists({ roundtower2: true, mmGraphite1: true });
  if (n) toast(`Stock list: ${n} Mann McGowan items added at 0 (Roundtower Hardware)`);
  if (state.view === 'stock' && !document.querySelector('.modal-wrap')) renderStock();
}
// the materials from the owner's stock list in Drive (stock-seed.js), added once on each device at quantity 0, minimum 0
// (owner, 14 Dec 2026: "put all stock at zero for now"). Suppliers matched by name or added; an item already in the app
// with the same FSCF code or supplier code is filled in, not doubled.
async function seedStock() {
  // owner, 14 Dec 2026: every price excludes VAT, so v0.101.1's "(VAT not stated)" notes become "ex VAT" (once per device)
  if (!lists.vatNote1 && !isOperative()) {
    for (const x of (await db.all('settings')).filter((r) => r.kind === 'stock' && /\(VAT not stated\)/.test(r.notes || ''))) await db.put('settings', { ...x, notes: x.notes.replace(/ ?\(VAT not stated\)/g, ' ex VAT') });
    await saveLists({ vatNote1: true });
  }
  // owner, 14 Dec 2026: put the stock items he had before (no category) into the category fold-outs, guessed from the name
  if (!lists.stockCatGuess1 && !isOperative()) {
    let moved = 0, left = 0;
    for (const x of (await db.all('settings')).filter((r) => r.kind === 'stock' && !r.cat)) {
      const c = guessStockCat(stockName(x));
      if (c) { await db.put("settings", { ...x, cat: c }); moved++; } else if (!stockCat(x)) left++;
    }
    await saveLists({ stockCatGuess1: true });
    if (moved) toast(`Stock list: ${moved} of your items moved into their categories${left ? `, ${left} left in Other (open one and pick its Category)` : ''}`);
    if (moved && state.view === 'stock' && !document.querySelector('.modal-wrap')) renderStock();
  }
  const runs = [[SEED_STOCK, STOCK_SEED_SRC, 'stockSeed1'], [SEED_STOCK2, STOCK2_SRC, 'stockSeed2'], [SEED_STOCK3, STOCK3_SRC, 'stockSeed3']].filter((r) => !lists[r[2]]);
  if ((!runs.length && lists.supDetails1 && lists.supDetails2) || isOperative()) return;
  const st = await sync.status().catch(() => ({}));
  if (st.user && !st.lastSync) return;
  const all = await db.all('settings');
  const items = all.filter((x) => x.kind === 'stock');
  const sups = all.filter((x) => x.kind === 'supplier');
  const low = (x) => String(x || '').toLowerCase().trim();
  const key = (n) => low(n).replace(/\(.*?\)/g, ' ').replace(/\b(ltd|limited|group|ireland|architectural|hardware)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ')[0];
  const supId = {};
  let newSups = 0, supFilled = 0;
  const supNames = [...new Set([...SEED_STOCK, ...SEED_STOCK2, ...SEED_STOCK3].map((r) => r[5]).filter(Boolean))];
  for (const name of supNames) {
    const k = key(name);
    const nick = (name.match(/\(([^)]+)\)/) || [])[1];
    const same = sups.find((x) => key(x.name) === k || (nick && low(x.name).includes(low(nick))) || low(x.name) === low(name));
    if (same) { supId[name] = same.id; continue; }
    const id = 'supplier-seed-' + k.replace(/[^a-z0-9]/g, '');
    if (!(await db.getRaw('settings', id))) { await db.put('settings', { id, kind: 'supplier', name, contact: '', phone: '', address: '', email: '', notes: `From ${STOCK_SEED_SRC}. Add the contact, phone and address.` }); newSups++; }
    supId[name] = id;
  }
  // contact details from the owner's emails: only blank boxes are filled, notes added to
  // supDetails1 = the first set (14/12/2026); supDetails2 = KCC and Screwfix (15/12/2026), for devices that had the first set
  const SUP2 = ['kcc', 'screwfix'];
  if (!lists.supDetails1 || !lists.supDetails2) {
    for (const name of supNames) {
      if (lists.supDetails1 && !SUP2.includes(key(name))) continue;
      const d = SUP_DETAILS[key(name)];
      const rec = d && (await db.get('settings', supId[name]));
      if (!rec) continue;
      const upd = { ...rec };
      let ch = false;
      for (const f of ['contact', 'phone', 'address', 'email']) if (d[f] && !String(rec[f] || '').trim()) { upd[f] = d[f]; ch = true; }
      let notes = String(rec.notes || '').replace(/ ?Add the contact, phone and address\./, '').trim();
      if (d.notes && !notes.includes(d.notes)) notes = [notes, d.notes].filter(Boolean).join('\n');
      if (ch) notes = [notes, key(name) === 'screwfix' ? '(From you, 15/12/2026.)' : `(Contact details from your emails, ${key(name) === 'kcc' ? '15' : '14'}/12/2026.)`].filter(Boolean).join('\n');
      if (notes !== String(rec.notes || '')) { upd.notes = notes; ch = true; }
      if (ch) { await db.put('settings', upd); supFilled++; }
    }
  }
  let added = 0, filled = 0;
  for (const [rows, src] of runs) for (const [code, cat, name, unit, perJob, sup, supCode, cost, bought, inv, note] of rows) {
    const sid = supId[sup] || '';
    const line = [perJob ? 'Bought per job (kept for pricing).' : '', cost ? `Last ${src === STOCK2_SRC ? 'price' : 'bought'}${bought ? ' ' + bought.split('-').reverse().join('/') : ''}${sup ? ' from ' + sup : ''}${inv ? ', ' + (/^\d/.test(inv) ? 'invoice ' : '') + inv : ''}, €${Number(cost).toFixed(2)} ex VAT.` : '', note ? note + '.' : '', `(From ${src}.)`].filter(Boolean).join(' ').replace(/\.\./g, '.');
    const same = items.find((x) => low(x.code) === low(code) || (supCode && low(x.supCode) === low(supCode) && (!x.supplierId || x.supplierId === sid)));
    if (same) {
      if (low(same.notes).includes(low(src))) continue;
      const sp = { ...(same.supPrices || {}) };
      if (sid && cost && !sp[sid]) sp[sid] = cost;
      await db.put('settings', { ...same, code: same.code || code, supCode: same.supCode || supCode, cat: same.cat || cat, supplierId: same.supplierId || sid, supPrices: sp, notes: [same.notes, line].filter(Boolean).join('\n') });
      filled++; continue;
    }
    const id = 'stock-seed-' + low(code).replace(/[^a-z0-9]/g, '');
    if (await db.getRaw('settings', id)) continue;
    await db.put('settings', { id, kind: 'stock', name, cat, unit, code, supCode, qty: 0, min: 0, kept: '', photos: [], supplierId: sid, supplier2Id: '', supplier3Id: '', supPrices: sid && cost ? { [sid]: cost } : {}, notes: line });
    added++;
  }
  await saveLists({ stockSeed1: true, stockSeed2: true, stockSeed3: true, supDetails1: true, supDetails2: true });
  if (added || filled || supFilled) toast(`Stock list: ${added} items added at 0${filled ? `, ${filled} already there filled in` : ''}${newSups ? `, ${newSups} suppliers added` : ''}${supFilled ? `, ${supFilled} suppliers' details filled in` : ''}`);
  if (state.view === 'stock' && !document.querySelector('.modal-wrap')) renderStock();
}
// the owner's two ladders and their past checks from Drive (ladder-seed.js), added once on each device
async function seedLadders() {
  if (lists.ladderSeed1) return;
  const all = await db.all('settings');
  const idOf = {};
  for (const l of SEED_LADDERS) {
    const same = all.find((x) => x.kind === 'ladder' && String(x.ref).trim().toLowerCase() === l.ref.toLowerCase());
    idOf[l.key] = same?.id || 'ladder-' + l.key;
    if (!same && !(await db.getRaw('settings', idOf[l.key]))) await db.put('settings', { id: idOf[l.key], kind: 'ladder', ref: l.ref, type: l.type, typeOther: '', make: l.make, material: '', duty: '', kept: '', interval: INTERVAL_DAYS, retired: false });
  }
  const R = { p: 'pass', n: 'na', f: 'fail' };
  for (const [key, date, reinspect, pat, file] of SEED_CHECKS) {
    const id = `lcheck-${key}-${date}`;
    if (await db.getRaw('settings', id)) continue;
    await db.put('settings', {
      id, kind: 'ladderCheck', ladderId: idOf[key], at: new Date(`${date}T12:00:00`).toISOString(), dateOnly: true, imported: file,
      where: 'Other', whereOther: 'Home (pre-work check)', forWho: 'FSCF Ireland Ltd', address: 'Copponagh, Bailieborough, Co. Cavan, A82 YK46', contact: '',
      inspector: 'Mark Crosby', position: 'Director', method: 'Visual', methodOther: '',
      items: [...pat].map((c) => ({ r: R[c], note: '' })), damage: '', fit: 'Yes', used: 'Yes', details: '',
      result: pat.includes('f') ? 'fail' : 'pass', repairable: '', defects: '', corrective: '', further: '', reinspect,
    });
  }
  await saveLists({ ladderSeed1: true });
  if (state.view === 'hs' && !document.querySelector('.modal-wrap')) renderHealthSafety();
  hsTile().catch(() => {});
}
async function editLadder(l0 = null) {
  const l = l0 || { type: 'Stepladder', material: 'Aluminium', interval: INTERVAL_DAYS };
  const r = await dialog({
    title: l0 ? `Ladder ${l0.ref}` : 'Add ladder',
    body: `<label class="field"><span>Ladder no. / identification marks</span><input name="ref" required value="${esc(l.ref || '')}" placeholder="e.g. WK2207B-3J" autocomplete="off"></label>
      <div class="grid2">
        <label class="field"><span>Type</span><select name="type">${LADDER_TYPES.map((t) => `<option ${t === l.type ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
        <label class="field"><span>If other: type</span><input name="typeOther" value="${esc(l.typeOther || '')}"></label>
        <label class="field"><span>Make / model</span><input name="make" value="${esc(l.make || '')}" placeholder="e.g. Waku WK2207B-3J 3-step, handrail"></label>
        <label class="field"><span>Material</span><select name="material">${LAD_MATERIALS.map((t) => `<option ${t === l.material ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
        <label class="field"><span>Duty rating / load class</span><input name="duty" value="${esc(l.duty || '')}" placeholder="e.g. EN 131 professional, 150 kg"></label>
        <label class="field"><span>Kept at</span><input name="kept" value="${esc(l.kept || '')}" placeholder="e.g. Van"></label>
      </div>
      <label class="field"><span>Re-check every (days)</span><input name="interval" type="number" inputmode="numeric" min="1" value="${esc(l.interval || INTERVAL_DAYS)}"><small class="muted keep-case">${esc(INTERVAL_REF)}</small></label>
      ${l0 ? `<label class="check-line"><input type="checkbox" name="retired" ${l.retired ? 'checked' : ''}> Destroyed / no longer in use (records kept 5 years)</label>` : ''}`,
    buttons: [...(l0 ? [{ label: 'Delete', value: 'del', kind: 'ghost danger-text' }] : []), { label: 'Cancel', value: false }, { label: l0 ? 'Save' : 'Add ladder', value: true, kind: 'primary' }],
  });
  if (r.value === 'del') {
    const { checks } = await ladderData(true);
    const n = checks.filter((c) => c.ladderId === l0.id).length;
    if (n) { toast(`Ladder ${l0.ref} has ${n} check${n === 1 ? '' : 's'}, kept 5 years (Reg 119(4)). Tick "Destroyed / no longer in use" instead.`, 'error'); return null; }
    if (await confirmBox('Delete ladder?', `Delete ladder ${esc(l0.ref)}? It has no checks.`)) await db.remove('settings', l0.id);
    return null;
  }
  if (r.value !== true || !r.data.ref?.trim()) return null;
  return db.put('settings', { ...l, id: l.id || 'ladder-' + db.uid(), kind: 'ladder', ref: r.data.ref.trim(), type: r.data.type, typeOther: r.data.typeOther || '', make: r.data.make || '', material: r.data.material, duty: r.data.duty || '', kept: r.data.kept || '', interval: Math.max(1, Number(r.data.interval) || INTERVAL_DAYS), retired: !!r.data.retired });
}
async function ladderPanel(id) {
  for (;;) {
    const { checks } = await ladderData(true);
    const l = await db.get('settings', id);
    if (!l) return;
    const st = ladderStatus(l, checks);
    const r = await dialog({
      title: `Ladder ${l.ref}`,
      body: `<p><span class="lad-pill lp-${st.st}">${esc(LAD_STATUS[st.st])}</span></p>
        ${st.st === 'out' ? '<p class="warn-box"><b>Failed its last check: out of service.</b> Do not use it until it is repaired and passes a new check. If it cannot be repaired, arrange for it to be destroyed (FSCF Form 129).</p>' : ''}
        <p class="small">${esc([l.type === 'Other' ? l.typeOther : l.type, l.make, l.material, l.duty, l.kept && 'kept at ' + l.kept].filter(Boolean).join(' · '))}</p>
        <p class="small muted">${st.next && !['out', 'retired'].includes(st.st) ? `Next check by ${esc(fmtDate(st.next))} · ` : ''}every ${esc(l.interval || INTERVAL_DAYS)} days</p>
        <h3 class="h3">Checks <span class="muted">${st.checks.length}</span></h3>
        <div class="doc-list">${st.checks.map((c) => `<button type="button" class="doc-row lc-row" data-c="${esc(c.id)}"><span class="q-main"><b>${esc(fmtDate(c.at.slice(0, 10)))} · ${c.result === 'fail' ? 'FAILED' : 'Passed'}</b><small>${esc(c.inspector || '')}${c.defects ? ' · ' + esc(c.defects) : ''}${c.imported ? ' · from your signed PDF in Drive' : ''}</small></span>${icon('report')}</button>`).join('') || '<p class="muted small">No checks yet.</p>'}</div>`,
      buttons: [{ label: 'Close', value: false }, { label: 'Edit', value: 'edit', kind: 'ghost' }, ...(l.retired ? [] : [{ label: 'Check now', value: 'check', kind: 'primary' }])],
      onOpen: (f) => f.querySelectorAll('.lc-row').forEach((b) => (b.onclick = (e) => { e.preventDefault(); openLadderPdf(l, checks.find((c) => c.id === b.dataset.c)).catch((err) => toast(err.message, 'error')); })),
    });
    if (r.value === 'edit') await editLadder(l);
    else if (r.value === 'check') await ladderCheck(l);
    else return;
  }
}
async function openLadderPdf(l, c) {
  const f = c.fileId && (await db.get('files', c.fileId));
  if (f) return openFile(f);
  const bz = busy('Making the ladder check PDF…');
  try { const blob = await ladderPdf(l, c); bz.done(); await saveFile(ladderFileName(l, c), blob); } catch (err) { bz.done(); throw err; }
}
const ladderFileName = (l, c) => `Ladder Check ${String(l.ref).replace(/[\\/:*?"<>|]/g, '-')} ${c.at.slice(0, 10)}.pdf`;
async function ladderCheck(l) {
  const { checks } = await ladderData(true);
  const prev = ladderStatus(l, checks).last;
  const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  let v = {
    where: /^FSCF Ireland/i.test(prev?.where || 'FSCF Ireland') ? 'FSCF Ireland Ltd' : prev.where, whereOther: prev?.whereOther || '', forWho: ltd(prev?.forWho || 'FSCF Ireland Ltd'), address: prev?.address || 'Copponagh, Bailieborough, Co. Cavan, A82 YK46', contact: '',
    inspector: prev?.inspector || lists.inspector || 'Mark Crosby', position: prev?.position || 'Director', method: prev?.method || 'Visual', methodOther: '',
    fit: 'Yes', used: 'Yes', reinspect: day(l.interval || INTERVAL_DAYS),
  };
  LAD_ITEMS.forEach((_, i) => { if (!itemApplies(i, l)) v['i' + i] = 'na'; });
  const radio = (name, val, opts) => opts.map(([o, n]) => `<label class="lc-opt lc-${o}"><input type="radio" name="${name}" value="${esc(o)}" ${o === val ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('');
  for (;;) {
    const r = await dialog({
      title: `Ladder check: ${l.ref}`,
      body: `<p class="small muted">${esc(LAD_REF)}. Answer every item.</p>
        <h3 class="h3">1. Inspection details</h3>
        <div class="lc-opts">${radio('where', v.where, [['FSCF Ireland Ltd', 'FSCF Ireland Ltd'], ['Other', 'Other']])}</div>
        <label class="field"><span>If other: where</span><input name="whereOther" value="${esc(v.whereOther)}" placeholder="e.g. Home (pre-work check), site name"></label>
        <div class="grid2">
          <label class="field"><span>Carried out for</span><input name="forWho" value="${esc(v.forWho)}"></label>
          <label class="field"><span>Client / site contact</span><input name="contact" value="${esc(v.contact)}"></label>
        </div>
        <label class="field"><span>Address where carried out</span><input name="address" value="${esc(v.address)}"></label>
        <div class="grid2">
          <label class="field"><span>Inspector</span><input name="inspector" value="${esc(v.inspector)}" required></label>
          <label class="field"><span>Position</span><input name="position" value="${esc(v.position)}"></label>
        </div>
        <h3 class="h3">3. Inspection method</h3>
        <div class="lc-opts">${radio('method', v.method, LAD_METHODS.map((m) => [m, m]))}</div>
        <h3 class="h3 lc-head">4. Condition checklist <button type="button" class="btn sm" id="lc-allpass">All pass</button></h3>
        ${LAD_ITEMS.map(([h, t], i) => `<div class="lc-item"><p><b>${i + 1}. ${esc(h)}:</b> ${esc(t)}<small class="muted lc-ref keep-case">Ref: ${esc(LAD_ITEMS[i][3] || '')}</small></p><div class="lc-opts">${radio('i' + i, v['i' + i], [['pass', 'Pass'], ['fail', 'Fail'], ['na', 'N/A']])}</div><input name="n${i}" class="lc-note" value="${esc(v['n' + i] || '')}" placeholder="Comments / location of defect"></div>`).join('')}
        <h3 class="h3">5. Visible damage or wear</h3>
        <textarea name="damage" class="lc-note" rows="2" placeholder="None">${esc(v.damage || '')}</textarea>
        <h3 class="h3">6. Fitness for use</h3>
        <p class="small">Fit for continued use?</p><div class="lc-opts">${radio('fit', v.fit, [['Yes', 'Yes'], ['No', 'No'], ['Requires further assessment', 'Further assessment']])}</div>
        <p class="small">Used in accordance with safety guidelines?</p><div class="lc-opts">${radio('used', v.used, [['Yes', 'Yes'], ['No', 'No'], ['Not applicable', 'N/A']])}</div>
        <label class="field"><span>Additional details</span><input name="details" value="${esc(v.details || '')}" placeholder="None"></label>
        <h3 class="h3">7. If it failed</h3>
        <p class="small">Can it be repaired?</p><div class="lc-opts">${radio('repairable', v.repairable, [['Yes', 'Yes'], ['No', 'No: destroy it']])}</div>
        <label class="field"><span>Corrective action taken</span><input name="corrective" value="${esc(v.corrective || '')}" placeholder="None"></label>
        <label class="field"><span>Further action necessary</span><input name="further" value="${esc(v.further || '')}" placeholder="None"></label>
        <label class="field"><span>Re-inspection date</span><input type="date" name="reinspect" value="${esc(v.reinspect)}"></label>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Sign and save', value: true, kind: 'primary' }],
      onOpen: (f) => { f.querySelector('#lc-allpass').onclick = (e) => { e.preventDefault(); LAD_ITEMS.forEach((_, i) => { const cur = f.querySelector(`input[name=i${i}]:checked`); if (cur?.value !== 'na') f.querySelector(`input[name=i${i}][value=pass]`).checked = true; }); }; },
    });
    if (r.value !== true) return null;
    v = { ...v, ...r.data };
    const missing = LAD_ITEMS.map((_, i) => i).filter((i) => !v['i' + i]);
    if (missing.length) { toast(`Answer item${missing.length === 1 ? '' : 's'} ${missing.map((i) => i + 1).join(', ')}`, 'error'); continue; }
    const failed = LAD_ITEMS.some((_, i) => v['i' + i] === 'fail') || v.fit !== 'Yes';
    if (LAD_ITEMS.some((_, i) => v['i' + i] === 'fail') && v.fit === 'Yes') { toast('An item failed, so it is not fit for continued use. Set "Fit for continued use" to No or Further assessment.', 'error'); continue; }
    if (failed && !v.repairable) { toast('It failed: say whether it can be repaired', 'error'); continue; }
    break;
  }
  const sig = await signaturePad({ title: 'Sign the ladder check', name: v.inspector, askName: false, saved: lists.signature });
  if (!sig) return null;
  const failed = LAD_ITEMS.some((_, i) => v['i' + i] === 'fail') || v.fit !== 'Yes';
  const items = LAD_ITEMS.map((_, i) => ({ r: v['i' + i], note: (v['n' + i] || '').trim() }));
  const defects = items.map((x, i) => (x.r === 'fail' ? `${LAD_ITEMS[i][0]}${x.note ? ': ' + x.note : ''}` : '')).filter(Boolean).join('; ');
  const c = {
    id: 'lcheck-' + db.uid(), kind: 'ladderCheck', ladderId: l.id, docCtl: docSnap('hs-ladder'), at: new Date().toISOString(),
    where: v.where, whereOther: v.whereOther || '', forWho: v.forWho || '', address: v.address || '', contact: v.contact || '', inspector: v.inspector || '', position: v.position || '',
    method: v.method, methodOther: v.methodOther || '', items, damage: (v.damage || '').trim(), fit: v.fit, used: v.used, details: v.details || '',
    result: failed ? 'fail' : 'pass', repairable: failed ? v.repairable : '', defects, corrective: v.corrective || '', further: v.further || '',
    reinspect: failed ? '' : v.reinspect, sig: { data: sig.data, w: sig.w, h: sig.h },
  };
  await db.put('settings', c);
  if (failed && v.repairable === 'No') await db.put('settings', { ...l, retired: true });
  try {
    const blob = await ladderPdf(l, c);
    const f = await addBlob(LIB, blob, ladderFileName(l, c), 'Ladder checks', { ladderCheckId: c.id });
    await db.put('settings', { ...c, fileId: f.id });
  } catch (err) { toast('Saved, but the PDF could not be made: ' + err.message, 'error'); }
  if (failed) await dialog({ title: 'TAKE THE LADDER OUT OF SERVICE NOW', body: `<p>Ladder <b>${esc(l.ref)}</b> failed its check${defects ? ` (${esc(defects)})` : ''}.</p><p>${v.repairable === 'No' ? 'It cannot be repaired: arrange for it to be destroyed. It is marked as destroyed / no longer in use.' : 'Do not use it until it is repaired and passes a new check.'}</p><p class="small muted">(FSCF Form 129)</p>`, buttons: [{ label: 'OK', value: true, kind: 'primary' }] });
  else toast(`Ladder ${l.ref} passed · next check by ${fmtDate(c.reinspect)} · PDF in My files › Ladder checks`);
  return c;
}

// ---------- Tool log (owner, 28 Nov 2026): every tool with photos, ID / serial, where it is kept and its checks ----------
// Records are settings rows (kind 'tool') so they merge per record across devices; photos are files in My files › Tool
// photos. Inspection of work equipment, with the results recorded: Gen App Regs 2007, Reg 30. The check type and how
// often are set per tool from its manufacturer's instructions or FSCF practice; the app sets no interval of its own.
const TOOL_CATS = ['Power tool', 'Hand tool', 'Measuring / gauge', 'Access (steps / podium)', 'Safety / PPE', 'Plant / equipment', 'Other'];
const TOOL_CHECKS = ['None', 'PAT test', 'Calibration', 'Visual inspection', 'Service'];
const toolNext = (t) => (t.check && t.check !== 'None' && t.lastCheck && t.every ? addMonths(t.lastCheck, Number(t.every)) : t.nextCheck || '');
function toolStatus(t) {
  if (t.retired) return 'retired';
  const n = toolNext(t);
  if (!n) return 'none';
  const days = (Date.parse(n) - Date.parse(today())) / 864e5;
  return days < 0 ? 'overdue' : days <= 30 ? 'due' : 'ok';
}
const TOOL_ST = { overdue: 'Check overdue', due: 'Check due soon', ok: 'OK', none: '', retired: 'Out of use' };
const toolList = async () => (await db.all('settings')).filter((x) => x.kind === 'tool').sort((a, b) => !!a.retired - !!b.retired || String(a.name).localeCompare(String(b.name)));
async function toolsTile() {
  const tools = await toolList();
  const el = $('#my-tools-sub');
  if (!el) return;
  const od = tools.filter((t) => toolStatus(t) === 'overdue').length;
  const live = tools.filter((t) => !t.retired).length;
  const low = (await stockList()).filter((x) => stockLow(x)).length;
  el.textContent = [od && `${od} check${od === 1 ? '' : 's'} overdue`, low && `${low} low stock`].filter(Boolean).join(' · ') || `${live} tool${live === 1 ? '' : 's'}`;
  el.classList.toggle('warn-text', !!(od || low));
}
const thumbUrls = [];
const thumbUrl = (f) => { const u = URL.createObjectURL(f.thumb || f.blob); thumbUrls.push(u); return u; };
// ---------- Useful links (owner, 3 + 8 Dec 2026): websites by group (trade bodies, certification, manufacturers, regulations).
// Settings rows `link-<uid>` (kind 'link': group, name, url, note) so they sync per record to every device and operative.
// The owner adds / edits / removes; operatives only open them. A starting list is put in once per device (fixed ids, so
// devices never duplicate it; flag linkSeed1). The documents themselves are filed in My files › Technical guidance.
const LINK_GROUPS = ['Trade bodies & associations', 'Certification & testing', 'Manufacturers & products', 'Regulations & guidance'];
const LINK_SEED = [
  ['bwf', 'Trade bodies & associations', 'BWF – British Woodworking Federation', 'https://www.bwf.org.uk', 'BWF-Certifire fire door scheme, best practice guides'],
  ['asdma', 'Trade bodies & associations', 'ASDMA – Architectural & Specialist Door Manufacturers Association', 'https://www.asdma.com', 'Timber fire door best practice guide, bulletins'],
  ['dhf', 'Trade bodies & associations', 'DHF – Door & Hardware Federation', 'https://www.dhfonline.org.uk', 'Hardware for fire and escape doors, EN 1125 / EN 179 guides'],
  ['ggf', 'Trade bodies & associations', 'GGF – Glass and Glazing Federation', 'https://www.ggf.org.uk', 'Fire-resistant glazing guides and standards'],
  ['gai', 'Trade bodies & associations', 'GAI – Guild of Architectural Ironmongers', 'https://www.gai.org.uk', "Specifier's guides (ironmongery on fire and escape doors)"],
  ['asfp', 'Trade bodies & associations', 'ASFP – Association for Specialist Fire Protection', 'https://www.asfp.org.uk', 'Passive fire protection and fire stopping guidance'],
  ['bmtrada', 'Certification & testing', 'BM TRADA (Q-Mark)', 'https://www.bmtrada.com', 'Q-Mark fire door maintenance scheme'],
  ['warrington', 'Certification & testing', 'Warringtonfire (Certifire)', 'https://www.warringtonfire.com', 'Certifire certificates, fields of application'],
  ['nsai', 'Certification & testing', 'NSAI – National Standards Authority of Ireland', 'https://www.nsai.ie', 'I.S. and I.S. EN standards'],
  ['nullifire', 'Manufacturers & products', 'Nullifire', 'https://www.nullifire.com', 'Fire stopping products and data sheets'],
  ['halspan', 'Manufacturers & products', 'Halspan', 'https://www.halspan.com', 'Fire door cores (Optima) and certification'],
  ['gyproc', 'Manufacturers & products', 'Gyproc Ireland', 'https://www.gyproc.ie', 'Fire-rated partitions and ceilings'],
  ['tgd', 'Regulations & guidance', 'Technical Guidance Documents (gov.ie)', 'https://www.gov.ie/en/collection/d9729-technical-guidance-documents', 'TGD A–M to the Building Regulations'],
  ['hsa', 'Regulations & guidance', 'HSA – Health and Safety Authority', 'https://www.hsa.ie', 'Gen App Regs 2007 guides, forms (e.g. GA3)'],
  ['isb', 'Regulations & guidance', 'Irish Statute Book', 'https://www.irishstatutebook.ie', 'Acts and statutory instruments as made'],
];
async function linkList() {
  if (!lists.linkSeed1) {
    for (const [k, group, name, url, note] of LINK_SEED) { const id = 'link-seed-' + k; if (!(await db.getRaw('settings', id))) await db.put('settings', { id, kind: 'link', group, name, url, note }); }
    await saveLists({ linkSeed1: true });
  }
  return (await db.all('settings')).filter((x) => x.kind === 'link');
}
const safeUrl = (u) => { const t = String(u || '').trim(); if (!t) return ''; const w = /^[a-z]+:/i.test(t) ? t : 'https://' + t; return /^https?:\/\//i.test(w) ? w : ''; };
// ---------- Spend by supplier / subcontractor (owner, 10 Dec 2026; spend.js) ----------
async function payeeList() {
  if (!lists.spendSeed1) {
    for (const [k, name, kind, words, rct] of PAYEE_SEED) {
      const id = 'payee-seed-' + k;
      if (!(await db.getRaw('settings', id))) await db.put('settings', { id, kind: 'payee', name, type: kind, words, rct, notes: '' });
    }
    for (const [date, paid, desc, inv, gross, note] of ROW_SEED) {
      const key = rowKey({ date, paid, desc });
      const id = 'spendrow-' + key;
      if (!(await db.getRaw('settings', id))) await db.put('settings', { id, kind: 'spendRow', key, payeeId: 'payee-seed-trc', inv, gross, checked: true, note, src: SEED_FILE });
    }
    await saveLists({ spendSeed1: true });
  }
  return (await db.all('settings')).filter((x) => x.kind === 'payee').map((p) => ({ ...p, kind: p.type }));
}
async function spendData() {
  const payees = await payeeList();
  const recs = Object.fromEntries((await db.all('settings')).filter((x) => x.kind === 'spendRow').map((x) => [x.key, x]));
  const book = await quoteBook();
  return { book, payees, recs, ...buildSpend(book?.ledgerRows || [], payees, recs) };
}
const HOW = { invoice: 'checked on the invoice', entered: 'invoice amount entered', rct: 'worked out from the RCT rate · to check', paid: '', unknown: 'RCT not known · to check' };
async function editPayee(p0 = null) {
  const p = p0 || { type: 'subcontractor', words: [], rct: '' };
  const r = await dialog({
    title: p0 ? 'Supplier / subcontractor' : 'New supplier or subcontractor',
    body: `<label class="field"><span>Name</span><input name="name" required value="${esc(p.name || '')}" placeholder="e.g. TR Carpentry (Thomas Reilly)" autocomplete="off"></label>
      <label class="field"><span>Type</span><select name="type"><option value="subcontractor" ${p.type === 'subcontractor' ? 'selected' : ''}>Subcontractor (RCT may apply)</option><option value="supplier" ${p.type !== 'subcontractor' ? 'selected' : ''}>Supplier</option></select></label>
      <label class="field"><span>RCT rate you deduct</span><select name="rct"><option value="">Not set</option>${RCT_RATES.map((x) => `<option value="${x}" ${String(p.rct) === String(x) ? 'selected' : ''}>${x} %</option>`).join('')}</select></label>
      <p class="small muted keep-case">${esc(RCT_REF)}</p>
      <label class="field"><span>Words in the FSCF tab that mean them (comma between)</span><input name="words" value="${esc((p.words || []).join(', '))}" placeholder="e.g. TRC, TR CARPENTRY" autocomplete="off"></label>
      <label class="field"><span>Notes</span><textarea name="notes" rows="2">${esc(p.notes || '')}</textarea></label>`,
    buttons: [...(p0 ? [{ label: 'Delete', value: 'del' }] : []), { label: 'Cancel', value: false }, { label: 'Save', value: true, kind: 'primary' }],
  });
  if (r.value === 'del') { if (await confirmBox('Delete?', `Delete ${esc(p.name)}? Their payments go back to "Not known yet".`, 'Delete', true)) { await db.remove('settings', p.id); return true; } return false; }
  if (r.value !== true) return false;
  const name = String(r.data.name || '').trim(); if (!name) { toast('Give a name', 'error'); return false; }
  const { kind, ...rest } = p;
  const rec = { ...rest, id: p.id || 'payee-' + db.uid(), kind: 'payee', name, type: r.data.type, rct: r.data.rct === '' ? '' : Number(r.data.rct), words: String(r.data.words || '').split(',').map((w) => w.trim().toUpperCase()).filter(Boolean), notes: String(r.data.notes || '').trim() };
  await db.put('settings', rec);
  return rec;
}
async function editSpendRow(x, payees) {
  const rec = x.rec || {};
  const r = await dialog({
    title: 'Payment',
    body: `<p class="small"><b>${esc(fmtDate(x.date))} · ${euro(x.paid)} paid</b><br><span class="muted">${esc(x.desc)}${x.note ? ' · ' + esc(x.note) : ''}${x.ref ? ' · ref ' + esc(x.ref) : ''}</span><br><span class="muted">FSCF tab, row ${x.row}</span></p>
      <label class="field"><span>Who was it paid to?</span><select name="payeeId" id="sp-who"><option value="">${x.auto && x.payee ? 'Found from the description: ' + esc(x.payee.name) : 'Not known yet'}</option>${payees.sort((a, b) => a.name.localeCompare(b.name)).map((p) => `<option value="${esc(p.id)}" ${rec.payeeId === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}<option value="__new">+ New supplier or subcontractor…</option><option value="none" ${rec.payeeId === 'none' ? 'selected' : ''}>Not a supplier / subcontractor payment</option></select></label>
      <div class="info-grid sp-grid"><label class="field"><span>Invoice no.</span><input name="inv" value="${esc(rec.inv || '')}" autocomplete="off"></label>
      <label class="field"><span>Invoice amount € (before RCT)</span><input name="gross" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(rec.gross || '')}"></label></div>
      <label class="check"><input type="checkbox" name="checked" ${rec.checked ? 'checked' : ''}> Checked against the invoice</label>
      <label class="field"><span>Note</span><input name="note" value="${esc(rec.note || '')}" autocomplete="off"></label>
      ${rec.src ? `<p class="small muted">Source: ${esc(rec.src)}</p>` : ''}
      <p class="small muted">Leave the invoice amount empty if the payment was the full invoice. RCT kept back = invoice amount − paid.</p>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Save', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return false;
  let payeeId = r.data.payeeId;
  if (payeeId === '__new') { const p = await editPayee(); if (!p) return false; payeeId = p.id; }
  await db.put('settings', { ...rec, id: rec.id || 'spendrow-' + x.key, kind: 'spendRow', key: x.key, payeeId, inv: String(r.data.inv || '').trim(), gross: Number(r.data.gross) || 0, checked: !!r.data.checked, note: String(r.data.note || '').trim() });
  return true;
}
async function renderSpend() {
  app.innerHTML = `<header class="bar"><button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button><div class="bar-title"><b>Suppliers &amp; subcontractors</b><small>What you spent with each · owner only</small></div></header><main class="page" id="sp-body"></main>`;
  $('#back').onclick = back;
  const body = $('#sp-body');
  if (!priced()) { body.innerHTML = `<p class="muted pad">Locked. Unlock with your owner PIN to see spend.</p><div class="row-btns"><button class="btn primary" id="sp-unlock">${icon('shield')} Unlock</button></div>`; $('#sp-unlock').onclick = () => unlockOwner(); return; }
  const d = await spendData();
  if (!body.isConnected) return; // redrawn meanwhile
  const imp = `<label class="btn ${d.book?.ledgerRows ? '' : 'primary'}">${icon('upload')} ${d.book?.ledgerRows ? 'Import a newer workbook' : 'Import your workbook'}<input type="file" id="sp-import" accept=".xlsx,.xlsm" hidden></label>`;
  if (!d.book?.ledgerRows) {
    body.innerHTML = `<section class="panel"><p><b>Your workbook's FSCF tab is needed.</b></p><p class="small muted">The spend comes from the FSCF tab (your bank ledger) of the invoices &amp; quotes workbook. ${d.book ? 'The workbook in the app was imported before this page existed: import it again (the latest REV) and the FSCF tab is read too.' : 'Import the workbook (the latest REV).'}</p><div class="row-btns">${imp}</div></section>`;
    $('#sp-import').onchange = async (e) => { const f = e.target.files[0]; if (f) { await importQuoteBook(f); renderSpend(); } };
    return;
  }
  const ys = spendYears(d.rows);
  const yr = state.spYear ?? (ys.includes(String(new Date().getFullYear())) ? String(new Date().getFullYear()) : ys[0] || '');
  const inYr = (r) => !yr || (r.date || '').startsWith(yr);
  const rows = d.rows.filter(inYr);
  const groups = byPayee(rows);
  const tot = rows.reduce((a, r) => ({ paid: a.paid + r.paid, inv: a.inv + r.invoice, rct: a.rct + r.rct }), { paid: 0, inv: 0, rct: 0 });
  const remit = d.rctRemitted.filter(inYr).reduce((s, r) => s + r.paid, 0);
  const unknown = groups.find((g) => !g.payee);
  const open = state.spPayee;
  const payRow = (r) => `<button type="button" class="doc-row sp-row" data-key="${esc(r.key)}"><span class="q-main"><b>${esc(fmtDate(r.date))} · ${esc(r.desc)}</b><small class="muted">${esc([r.rec.inv && 'Inv ' + r.rec.inv, r.note, HOW[r.how]].filter(Boolean).join(' · '))}</small></span><span class="q-amt"><b>${euro(r.invoice)}</b>${r.rct ? `<small class="muted">paid ${euro(r.paid)} · RCT ${euro(r.rct)}</small>` : ''}</span></button>`;
  const grp = (g) => { const id = g.payee?.id || ''; const isOpen = open === id; const hint = g.payee?.kind === 'subcontractor' && (g.payee.rct === '' || g.payee.rct == null) && looksLikeRct20(g.rows);
    return `<div class="sp-grp ${isOpen ? 'open' : ''}"><button type="button" class="doc-row sp-head" data-id="${esc(id)}"><span class="q-main"><b>${esc(g.payee?.name || 'Not known yet')}</b><small class="muted">${g.rows.length} payment${g.rows.length === 1 ? '' : 's'}${g.toCheck ? ` · ${g.toCheck} to check` : ''}${g.payee?.kind === 'subcontractor' ? ` · RCT ${g.payee.rct === '' || g.payee.rct == null ? 'not set' : g.payee.rct + ' %'}` : ''}</small></span><span class="q-amt"><b>${euro(g.invoice)}</b>${g.rct ? `<small class="muted">paid ${euro(g.paid)}</small>` : ''}</span></button>
      ${isOpen ? `<div class="sp-body">${hint ? '<p class="small cdoc-warn">Most payments are 80 % of a round figure: was 20 % RCT taken off? Set the RCT rate, or enter each invoice.</p>' : ''}${g.payee ? `<div class="row-btns"><button type="button" class="btn sm sp-editp" data-id="${esc(id)}">${icon('pencil')} Edit (name, RCT rate, words)</button></div>` : '<p class="small muted">Tap a payment to say who it was paid to.</p>'}${g.rows.sort((a, b) => b.date.localeCompare(a.date)).map(payRow).join('')}</div>` : ''}</div>`; };
  const subs = groups.filter((g) => g.payee?.kind === 'subcontractor');
  const sups = groups.filter((g) => g.payee && g.payee.kind !== 'subcontractor');
  body.innerHTML = `
    <div class="chips sp-years">${[...ys, ''].map((y) => `<button type="button" class="chip ${y === yr ? 'is-on' : ''}" data-y="${y}">${y || 'All years'}</button>`).join('')}</div>
    <section class="panel sp-tot"><div><span>Invoice value</span><b>${euro(tot.inv)}</b></div><div><span>Paid from the bank</span><b>${euro(tot.paid)}</b></div><div><span>RCT kept back</span><b>${euro(tot.rct)}</b></div>${remit ? `<div><span>RCT paid to Revenue</span><b>${euro(remit)}</b></div>` : ''}</section>
    <h2 class="h2">Subcontractors <span class="muted">${subs.length}</span></h2>${subs.map(grp).join('') || '<p class="small muted">None this year.</p>'}
    <h2 class="h2">Suppliers <span class="muted">${sups.length}</span></h2>${sups.map(grp).join('') || '<p class="small muted">None this year.</p>'}
    ${unknown ? `<h2 class="h2">Not known yet <span class="muted">${unknown.rows.length}</span></h2>${grp(unknown)}` : ''}
    <div class="row-btns"><button type="button" class="btn" id="sp-add">${icon('plus')} Add supplier or subcontractor</button>${imp}</div>
    <p class="small muted">From the FSCF tab of ${esc(d.book.sourceName || 'your workbook')} (imported ${esc(fmtDate((d.book.importedAt || '').slice(0, 10)))}): payments with the expense sub-category Subcontractors or Materials &amp; supplies, plus any payment that names a supplier below. Invoice value = the invoice amount where entered; otherwise, for a subcontractor with an RCT rate, the payment grossed up at that rate (to check); otherwise what was paid.</p>
    <p class="small muted keep-case">${esc(RCT_REF)}</p>`;
  $$('.sp-years .chip').forEach((b) => (b.onclick = () => { state.spYear = b.dataset.y; renderSpend(); }));
  $$('.sp-head').forEach((b) => (b.onclick = () => { state.spPayee = state.spPayee === b.dataset.id ? null : b.dataset.id; renderSpend(); }));
  $$('.sp-editp').forEach((b) => (b.onclick = async () => { if (await editPayee(d.payees.find((p) => p.id === b.dataset.id))) renderSpend(); }));
  $$('.sp-row').forEach((b) => (b.onclick = async () => { const x = d.rows.find((r) => r.key === b.dataset.key); if (x && (await editSpendRow(x, d.payees))) renderSpend(); }));
  $('#sp-add').onclick = async () => { if (await editPayee()) renderSpend(); };
  $('#sp-import').onchange = async (e) => { const f = e.target.files[0]; if (f) { await importQuoteBook(f); renderSpend(); } };
}
// ---------- Company documents + contractor pack (owner, 9 Dec 2026) ----------
async function cdocList() {
  if (!lists.cdocSeed1) {
    for (const [k, cat, title, issuer, ref, issued, expires, driveId, notes, inPack] of CDOC_SEED) {
      const id = 'cdoc-seed-' + k;
      if (!(await db.getRaw('settings', id))) await db.put('settings', { id, kind: 'companyDoc', cat, title, holder: '', issuer, ref, issued, expires, driveId, notes, inPack });
    }
    await saveLists({ cdocSeed1: true });
  }
  return (await db.all('settings')).filter((x) => x.kind === 'companyDoc');
}
async function cdocFile(x) {
  if (!x.fileId) return null;
  const f = await db.get('files', x.fileId);
  return f?.blob ? f : null;
}
// owner's devices only: one notice a day on Home when a document has expired or expires within 30 days
async function cdocNotice() {
  if (isOperative()) return;
  const day = today();
  if (lists.cdocNoticeDay === day) return;
  const due = (await cdocList()).map((x) => ({ x, st: cdocStatus(x) })).filter(({ st }) => st.tone === 'red' || st.tone === 'amber').sort((a, b) => a.st.days - b.st.days);
  if (!due.length) return;
  await saveLists({ cdocNoticeDay: day });
  toast(`Company documents: ${due[0].x.title} – ${due[0].st.label.toLowerCase()}${due.length > 1 ? ` (+${due.length - 1} more)` : ''}. Business › Company documents`, 'error');
}
async function cdocGetFromDrive(xs, rerender) {
  const bz = busy('Getting documents from Google Drive…');
  const failed = []; let done = 0;
  try {
    for (const [i, x] of xs.entries()) {
      bz.update(`Getting ${i + 1} of ${xs.length}: ${x.title}`);
      try {
        const r = await driveDownload(x.driveId);
        if (r.unavailable) { bz.done(); return toast(DRIVE_REASONS[r.unavailable] || DRIVE_REASONS.error, 'error'); }
        const ext = r.blob.type === 'application/pdf' ? 'pdf' : r.blob.type === 'image/png' ? 'png' : r.blob.type.includes('jpeg') ? 'jpg' : 'pdf';
        const f = await addBlob(LIB, r.blob, `${x.title}.${ext}`.replace(/[\\/:*?"<>|]+/g, '-'), CDOC_FOLDER, { cdocId: x.id, notes: 'Company document · from Google Drive' });
        await db.put('settings', { ...x, fileId: f.id });
        done++;
      } catch (e) { failed.push([x.title, x.driveId, e?.message || '']); }
    }
  } finally { bz.done(); }
  if (failed.length) await dialog({
    title: `${done} saved, ${failed.length} not`,
    body: `<p class="small">Google Drive could not send these through Claude. Open them in Drive, download them, then tap the document and Attach file:</p><div class="doc-list">${failed.map(([t, id, m]) => `<div class="doc-row"><span class="q-main"><b>${esc(t)}</b>${m ? `<small class="muted">${esc(m)}</small>` : ''}</span><a class="btn ghost sm" href="${esc(fileUrl(id))}" target="_blank" rel="noopener">Open in Drive</a></div>`).join('')}</div>`,
    buttons: [{ label: 'OK', value: true, kind: 'primary' }],
  });
  else if (done) toast(`${done} document${done === 1 ? '' : 's'} saved in My files › Company documents`);
  rerender();
}
async function renderCompanyDocs() {
  const all = (await cdocList()).map((x) => ({ ...x, st: cdocStatus(x) }));
  const live = all.filter((x) => !x.retired);
  const nDue = live.filter((x) => x.st.tone === 'red' || x.st.tone === 'amber').length;
  const noFile = live.filter((x) => !x.fileId && x.driveId);
  const cats = [...new Set([...CDOC_CATS, ...all.map((x) => x.cat || 'Other')])];
  const row = (x) => `<div class="doc-row cdoc-row" data-id="${esc(x.id)}"><button type="button" class="q-main cdoc-edit" data-id="${esc(x.id)}"><b>${esc(x.title)}</b><small class="muted">${esc([x.issuer, x.ref].filter(Boolean).join(' · '))}</small><span class="cdoc-st cd-${x.st.tone}">${esc(x.st.label)}</span></button>
      ${x.fileId ? `<button type="button" class="btn ghost sm cdoc-open" data-id="${esc(x.id)}">Open</button>` : x.driveId ? `<button type="button" class="btn sm cdoc-get" data-id="${esc(x.id)}">${icon('download')} Get</button>` : '<small class="muted">no file</small>'}</div>`;
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Company documents</b><small>${live.length} document${live.length === 1 ? '' : 's'}${nDue ? ` · ${nDue} need attention` : ' · all in date'}</small></div>
    </header>
    <main class="page">
      ${nDue ? `<div class="cdoc-banner">${icon('shield')} ${live.filter((x) => x.st.tone === 'red' || x.st.tone === 'amber').map((x) => `<b>${esc(x.title)}</b>: ${esc(x.st.label.toLowerCase())}`).join(' · ')}</div>` : ''}
      <div class="row-btns">
        <button type="button" class="btn primary" id="cd-pack">${icon('report')} Contractor pack</button>
        <button type="button" class="btn" id="cd-add">${icon('plus')} Add document</button>
      </div>
      ${noFile.length ? `<div class="row-btns"><button type="button" class="btn" id="cd-getall">${icon('download')} Get all ${noFile.length} from Google Drive</button></div>` : ''}
      ${cats.map((c) => { const xs = live.filter((x) => (x.cat || 'Other') === c); return xs.length ? `<details class="ffold" open><summary>${icon('folder')}<b>${esc(c)}</b><span class="muted">${xs.length}</span></summary><div class="ffold-body doc-list">${xs.map(row).join('')}</div></details>` : ''; }).join('')}
      ${all.some((x) => x.retired) ? `<details class="ffold"><summary>${icon('folder')}<b>Archived</b><span class="muted">${all.filter((x) => x.retired).length}</span></summary><div class="ffold-body doc-list">${all.filter((x) => x.retired).map(row).join('')}</div></details>` : ''}
      <p class="small muted">A warning shows on Home ${CDOC_WARN_DAYS} days before a document expires. When you renew one, tap it, change the dates and attach the new copy: the old details are kept under Previous. Files are kept in My files › Company documents. Documents found in your Google Drive on 9 Dec 2026; the Q-Mark (BM TRADA) membership certificate was not found there: add it with Add document.</p>
    </main>`;
  $('#back').onclick = back;
  $('#cd-add').onclick = async () => { if (await editCompanyDoc(null)) renderCompanyDocs(); };
  $('#cd-pack').onclick = () => contractorPack(all.filter((x) => !x.retired)).catch((e) => toast(e.message, 'error'));
  $('#cd-getall')?.addEventListener('click', () => cdocGetFromDrive(noFile, renderCompanyDocs).catch((e) => toast(e.message, 'error')));
  $$('.cdoc-get').forEach((b) => (b.onclick = () => cdocGetFromDrive(all.filter((x) => x.id === b.dataset.id), renderCompanyDocs).catch((e) => toast(e.message, 'error'))));
  $$('.cdoc-open').forEach((b) => (b.onclick = async () => { const f = await cdocFile(all.find((x) => x.id === b.dataset.id)); if (f) openFile(f); else toast('File not on this phone yet: tap the document to attach it', 'error'); }));
  $$('.cdoc-edit').forEach((b) => (b.onclick = async () => { if (await editCompanyDoc(all.find((x) => x.id === b.dataset.id))) renderCompanyDocs(); }));
}
async function editCompanyDoc(x0) {
  const x = x0 || { cat: CDOC_CATS[0], inPack: true };
  const cats = [...new Set([...CDOC_CATS, x.cat || 'Other'])];
  const hist = (x.history || []).slice().reverse();
  const r = await dialog({
    title: x0 ? 'Company document' : 'Add company document',
    body: `<label class="field"><span>Document</span><input name="title" required value="${esc(x.title || '')}" placeholder="e.g. Public liability insurance" autocomplete="off"></label>
      <label class="field"><span>Type</span><select name="cat">${cats.map((c) => `<option ${x.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label class="field"><span>Issued by</span><input name="issuer" value="${esc(x.issuer || '')}" placeholder="e.g. AXA, Revenue, SOLAS" autocomplete="off"></label>
      <label class="field"><span>Policy / certificate number</span><input name="ref" value="${esc(x.ref || '')}" autocomplete="off"></label>
      <label class="field"><span>Person (cards and training)</span><input name="holder" value="${esc(x.holder || '')}" placeholder="leave blank for the company" autocomplete="off"></label>
      <div class="info-grid cdoc-dates"><label class="field"><span>Issued / starts</span><input type="date" name="issued" value="${esc(x.issued || '')}"></label>
      <label class="field"><span>Expires</span><input type="date" name="expires" value="${esc(x.expires || '')}"></label></div>
      <label class="field"><span>Notes</span><textarea name="notes" rows="3">${esc(x.notes || '')}</textarea></label>
      <label class="check"><input type="checkbox" name="inPack" ${x.inPack !== false ? 'checked' : ''}> Put in the contractor pack</label>
      <label class="field"><span>${x.fileId ? 'Replace the file (new copy)' : 'Attach the file (PDF or photo)'}</span><input type="file" name="file" accept="application/pdf,image/*"></label>
      ${x.fileId ? '<p class="small muted">A file is attached (My files › Company documents).</p>' : x.driveId ? '<p class="small muted">Not on this phone yet: use Get on the list to bring it from Google Drive.</p>' : ''}
      ${x0 ? `<label class="check"><input type="checkbox" name="retired" ${x.retired ? 'checked' : ''}> Archived (no longer used; kept for the record)</label>` : ''}
      ${hist.length ? `<details class="ffold"><summary><b>Previous</b><span class="muted">${hist.length}</span></summary><div class="ffold-body small">${hist.map((h) => `<p>${esc(fmtWhen(h.at))}: ${esc([h.before.ref, h.before.issued && 'from ' + cdocFmt(h.before.issued), h.before.expires && 'expired ' + cdocFmt(h.before.expires)].filter(Boolean).join(' · ') || 'details changed')}</p>`).join('')}</div></details>` : ''}`,
    buttons: [...(x0 ? [{ label: 'Delete', value: 'del', kind: 'danger' }] : []), { label: 'Cancel', value: false }, { label: 'Save', value: 'save', kind: 'primary' }],
  });
  if (!r?.value) return false;
  if (r.value === 'del') {
    if (!(await confirmBox('Delete this document?', `${x.title} will be removed from the list. Its file stays in My files › Company documents.`, 'Delete'))) return false;
    await db.remove('settings', x.id);
    return true;
  }
  const d = r.data;
  const rec = { ...x, id: x.id || 'cdoc-' + db.uid(), kind: 'companyDoc', title: d.title.trim(), cat: d.cat, issuer: d.issuer.trim(), ref: d.ref.trim(), holder: d.holder.trim(), issued: d.issued, expires: d.expires, notes: d.notes, inPack: !!d.inPack, retired: !!d.retired };
  const file = r.form?.querySelector?.('input[name=file]')?.files?.[0] || (d.file instanceof File && d.file.size ? d.file : null);
  if (file) {
    const f = await addBlob(LIB, file, file.name, CDOC_FOLDER, { cdocId: rec.id, notes: 'Company document' });
    rec.fileId = f.id;
  }
  if (x0 && (x0.expires !== rec.expires || x0.ref !== rec.ref || x0.issued !== rec.issued || (file && x0.fileId))) {
    rec.history = [...(x0.history || []), { at: new Date().toISOString(), before: { ref: x0.ref || '', issued: x0.issued || '', expires: x0.expires || '', fileId: x0.fileId || '' } }];
  }
  delete rec.st;
  await db.put('settings', rec);
  toast('Saved');
  return true;
}
const cdocFmt = (d) => (d ? new Date(d + 'T12:00:00').toLocaleDateString('en-IE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '');
async function contractorPack(docs) {
  const rows = await Promise.all(docs.map(async (x) => ({ x, st: cdocStatus(x), f: await cdocFile(x) })));
  const r = await dialog({
    title: 'Contractor pack',
    body: `<p class="small">One PDF: a cover page with your company details and a contents list, then a copy of each document ticked.</p>
      <label class="field"><span>Who is it for? (contractor, tender or site)</span><input name="forWho" autocomplete="off" placeholder="e.g. Sisk – Cavan General tender"></label>
      <div class="doc-list cdoc-pick">${rows.map(({ x, st, f }) => `<label class="check cdoc-pk"><input type="checkbox" name="pk" value="${esc(x.id)}" ${x.inPack !== false && st.tone !== 'red' && (f || !x.driveId) ? 'checked' : ''}><span><b>${esc(x.title)}</b><small class="cdoc-st cd-${st.tone}">${esc(st.label)}${f ? '' : x.driveId ? ' · not on this phone (Get it from Drive first)' : ' · no file'}</small></span></label>`).join('')}</div>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Make PDF', value: true, kind: 'primary' }],
  });
  if (!r?.value) return;
  const ids = [...(r.form?.querySelectorAll?.('input[name=pk]:checked') || [])].map((i) => i.value);
  const pick = rows.filter(({ x }) => ids.includes(x.id));
  if (!pick.length) return toast('Tick at least one document', 'error');
  const bz = busy('Making the contractor pack…');
  let out;
  try {
    out = await contractorPackPdf(pick.map(({ x, f }) => ({ doc: x, blob: f?.blob || null })), { forWho: (r.data.forWho || '').trim(), logo: (lists.logoRound || lists.logoBanner)?.data || '' });
  } finally { bz.done(); }
  const name = `FSCF CONTRACTOR PACK${r.data.forWho ? ' - ' + r.data.forWho.trim() : ''} - ${today()}.pdf`.replace(/[\\/:*?"<>|]+/g, '-');
  await addBlob(LIB, out.blob, name, PACK_FOLDER, { notes: `Contractor pack · ${pick.length} documents` });
  const file = new File([out.blob], name, { type: 'application/pdf' });
  const share = canShareFile(file);
  const r2 = await dialog({
    title: 'Contractor pack ready',
    body: `<p>${pick.length} document${pick.length === 1 ? '' : 's'} · saved in My files › Contractor packs.</p>${out.left.length ? `<p class="small cdoc-st cd-amber">Listed but not attached (no PDF or photo on this phone): ${esc(out.left.join(', '))}</p>` : ''}`,
    buttons: [{ label: 'Save PDF', value: 'save' }, ...(share ? [{ label: 'Share', value: 'share', kind: 'primary' }] : [{ label: 'Done', value: false, kind: 'primary' }])],
  });
  if (r2.value === 'share') await navigator.share({ files: [file], title: name }).catch(() => {});
  else if (r2.value === 'save') await saveFile(name, out.blob);
}

async function renderLinks() {
  const all = await linkList();
  const owner = !isOperative();
  const q = (state.q || '').toLowerCase();
  const shown = all.filter((x) => !q || [x.name, x.url, x.note, x.group].join(' ').toLowerCase().includes(q));
  const groups = [...new Set([...LINK_GROUPS, ...all.map((x) => x.group || 'Other')])];
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Useful links</b><small>${all.length} website${all.length === 1 ? '' : 's'} · tap to open</small></div>
    </header>
    <main class="page">
      ${owner ? `<div class="row-btns"><button type="button" class="btn primary" id="link-add">${icon('plus')} Add link</button></div>` : ''}
      <label class="field"><span>Search</span><input id="link-q" type="search" value="${esc(state.q || '')}" placeholder="e.g. BWF, Nullifire, TGD" autocomplete="off"></label>
      ${groups.map((g) => { const xs = shown.filter((x) => (x.group || 'Other') === g).sort((a, b) => a.name.localeCompare(b.name)); return xs.length ? `<details class="ffold" open><summary>${icon('link')}<b>${esc(g)}</b><span class="muted">${xs.length}</span></summary><div class="ffold-body doc-list">${xs.map((x) => `<div class="doc-row link-row"><a class="q-main link-open" href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener"><b>${esc(x.name)}</b><small class="muted">${esc(x.note || '')}${x.note ? ' · ' : ''}${esc(String(x.url || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''))}</small></a>${owner ? `<button type="button" class="icon-btn sm link-edit" data-id="${esc(x.id)}" aria-label="Edit ${esc(x.name)}">${icon('pencil')}</button>` : ''}</div>`).join('')}</div></details>` : ''; }).join('') || '<p class="muted small">No links match.</p>'}
      <p class="small muted">Documents (TGDs, DHF, GGF, ASDMA and GAI guides) are filed in My files › Technical guidance.${owner ? ' Links you add here show on every device and for your operatives (they can open them, not change them).' : ''}</p>
    </main>`;
  $('#back').onclick = back;
  const qi = $('#link-q');
  qi.oninput = () => { state.q = qi.value; clearTimeout(qi._t); qi._t = setTimeout(async () => { await renderLinks(); const n = $('#link-q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
  $('#link-add')?.addEventListener('click', async () => { if (await editLink(null, groups)) renderLinks(); });
  $$('.link-edit').forEach((b) => (b.onclick = async () => { const x = all.find((y) => y.id === b.dataset.id); if (await editLink(x, groups)) renderLinks(); }));
}
async function editLink(x0, groups) {
  const x = x0 || {};
  const r = await dialog({
    title: x0 ? 'Edit link' : 'Add link',
    body: `<label class="field"><span>Name</span><input name="name" required value="${esc(x.name || '')}" placeholder="e.g. BWF – British Woodworking Federation" autocomplete="off"></label>
      <label class="field"><span>Website address</span><input name="url" inputmode="url" autocapitalize="off" required value="${esc(x.url || '')}" placeholder="e.g. www.bwf.org.uk" autocomplete="off"></label>
      <label class="field"><span>Group</span><select name="group">${groups.map((g) => `<option ${(x.group || LINK_GROUPS[0]) === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}<option value="__new">+ New group…</option></select></label>
      <label class="field" id="lk-newg" hidden><span>New group name</span><input name="newGroup" autocomplete="off"></label>
      <label class="field"><span>Note (optional)</span><input name="note" value="${esc(x.note || '')}" placeholder="e.g. data sheets, certificates" autocomplete="off"></label>`,
    onOpen: (form) => { const sel = $('select[name=group]', form); sel.onchange = () => { $('#lk-newg', form).hidden = sel.value !== '__new'; }; },
    buttons: [...(x0 ? [{ label: 'Delete', value: 'del', kind: 'ghost danger-text' }] : []), { label: 'Cancel', value: false }, { label: 'Save', value: true, kind: 'primary' }],
  });
  if (r.value === 'del') { if (!(await confirmBox('Delete link?', `Delete ${esc(x0.name)}?`, 'Delete', true))) return false; await db.remove('settings', x0.id); return true; }
  if (r.value !== true) return false;
  const name = String(r.data.name || '').trim(); const url = safeUrl(r.data.url);
  if (!name || !url) { toast('Type a name and a website address', 'error'); return false; }
  const group = r.data.group === '__new' ? String(r.data.newGroup || '').trim() || 'Other' : r.data.group;
  await db.put('settings', { ...x, id: x.id || 'link-' + db.uid(), kind: 'link', name, url, group, note: String(r.data.note || '').trim() });
  return true;
}

// Clear opening at 90° (owner's roadmap, 5 Dec 2026; method of his Clear Opening Calculator, src/clearop.js).
// From the Tools page on its own, or from a pin marked for replacement (result saved on the door as clearOp).
async function clearOpeningDialog(init = {}, forDoor = false) {
  let get = () => null;
  const r = await dialog({
    title: 'Clear opening at 90°',
    body: `${forDoor ? '<p class="small muted">The width from this door\'s Replacement details is put in as the wall opening: change it if it is the frame or leaf size. Save keeps the answer on the door, its report and the production list.</p>' : ''}${coForm(init)}`,
    buttons: forDoor ? [{ label: 'Cancel', value: false }, { label: 'Save to this door', value: true, kind: 'primary' }] : [{ label: 'Close', value: false, kind: 'primary' }],
    onOpen: (form) => { form.classList.add('co-modal'); get = coWire(form); },
  });
  return r.value ? get() : null;
}
async function renderTools() {
  thumbUrls.splice(0).forEach((u) => URL.revokeObjectURL(u));
  const tools = await toolList();
  const lowStock = (await stockList()).filter((x) => stockLow(x)).length;
  const q = (state.q || '').toLowerCase();
  const shown = tools.filter((t) => !q || [t.name, t.ident, t.make, t.cat, t.kept].join(' ').toLowerCase().includes(q));
  const firstPhoto = {};
  for (const t of shown) if (t.photos?.[0]) firstPhoto[t.id] = await db.get('files', t.photos[0]);
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Tools &amp; stock</b><small>${(() => { const n = tools.filter((t) => !t.retired).length; return `${n} tool${n === 1 ? '' : 's'}`; })()} · photos, ID and checks</small></div>
    </header>
    <main class="page">
      <div class="row-btns"><button type="button" class="btn primary" id="tool-add">${icon('plus')} Add tool</button><button type="button" class="btn" id="go-clearop">${icon('ruler')} Clear opening</button><button type="button" class="btn" id="go-stock">${icon('list')} Stock list${lowStock ? ` <span class="lad-pill lp-overdue">${lowStock} low</span>` : ''}</button><button type="button" class="btn" id="tool-pdf">${icon('file')} Tools PDF</button></div>
      ${priced() && tools.some((t) => t.newValue || t.usedValue) ? (() => { const live = tools.filter((t) => !t.retired); return `<p class="small tool-tot">Tools in use: <b>${euro(live.reduce((a, t) => a + (Number(t.newValue) || 0), 0))}</b> to replace new · <b>${euro(live.reduce((a, t) => a + (Number(t.usedValue) || 0), 0))}</b> second-hand <span class="muted">(ex VAT, your estimates)</span></p>`; })() : ''}
      ${tools.length > 6 ? `<label class="field"><span>Search</span><input id="tool-q" value="${esc(state.q || '')}" placeholder="e.g. drill, gauge, van" autocomplete="off"></label>` : ''}
      <div class="tool-list">${shown.map((t) => { const st = toolStatus(t); const f = firstPhoto[t.id]; return `<button type="button" class="tool-row" data-id="${esc(t.id)}">
        <span class="tool-pic">${f ? `<img alt="" src="${thumbUrl(f)}">` : icon('camera')}</span>
        <span class="q-main"><b>${esc(t.name)}</b><small>${esc([t.make, t.ident && 'ID ' + t.ident, t.kept].filter(Boolean).join(' · '))}</small>${toolNext(t) && !t.retired ? `<small>${esc(t.check)} due ${esc(fmtDate(toolNext(t)))}</small>` : ''}</span>
        ${TOOL_ST[st] ? `<span class="lad-pill lp-${{ overdue: 'overdue', due: 'due', ok: 'ok', retired: 'retired' }[st]}">${esc(TOOL_ST[st])}</span>` : ''}</button>`; }).join('') || `<p class="muted small">${tools.length ? 'No tools match.' : 'No tools yet. Tap Add tool, take a photo and fill in what you know.'}</p>`}</div>
      <p class="small muted">Ladders and steps have their own weekly checks on Health &amp; safety › Ladder checks. <span class="keep-case">Ref: Gen App Regs 2007, Reg 30 (inspection of work equipment; results recorded).</span> Check intervals come from each tool's manufacturer or your own practice.</p>
    </main>`;
  $('#back').onclick = back;
  $('#tool-add').onclick = async () => { await editTool(); renderTools(); };
  $('#go-stock').onclick = () => go({ view: 'stock' });
  $('#go-clearop').onclick = () => clearOpeningDialog(lists.coLast || {}, false);
  $('#tool-pdf').onclick = async () => {
    const bz = busy('Making the tools list…');
    try {
      const rows = tools.map((t) => ({ ...t, last: t.lastCheck, next: toolNext(t), status: TOOL_ST[toolStatus(t)] || '' }));
      const blob = await toolsPdf(rows, { priced: priced() });
      const f = await addBlob(LIB, blob, `FSCF Tools list ${today()}.pdf`, 'Tools');
      bz.done(); await openFile(f).catch(() => {}); toast('Tools list saved in My files › Tools');
    } catch (err) { bz.done(); toast('Could not make the PDF: ' + err.message, 'error'); }
  };
  $('#tool-q')?.addEventListener('input', (e) => { state.q = e.target.value; clearTimeout(renderTools.t); renderTools.t = setTimeout(() => { renderTools().then(() => { const i = $('#tool-q'); i?.focus(); i?.setSelectionRange(i.value.length, i.value.length); }); }, 300); });
  $$('.tool-row').forEach((b) => (b.onclick = async () => { await editTool(tools.find((t) => t.id === b.dataset.id)); renderTools(); }));
}
// Where a tool is kept (owner, 6 Dec 2026): Stores (was Shed) / Van / Office / a site, or other. A site is its job number (A-001…
// in 2026, B-001… in 2027, the same as the quote numbers in the owner's workbook) plus the site name typed in.
// Shed was renamed Stores for tools and stock (owner, 12 Dec 2026); an old "Shed" reads as Stores.
const LOC_TYPES = ['Stores', 'Van', 'Office', 'Site', 'Other'];
const STOCK_LOC_TYPES = LOC_TYPES;
const jobLetter = (y = new Date().getFullYear()) => String.fromCharCode(65 + Math.max(0, y - 2026));
const locOf = (t, types = LOC_TYPES) => {
  const shed = types.includes('Stores') ? (v) => (/^shed$/i.test(v || '') ? 'Stores' : v) : (v) => v;
  if (t.keptType) return { type: shed(t.keptType), job: t.keptJob || '', site: t.keptSite || '', other: t.keptType === 'Other' ? t.kept || '' : '' };
  const k = shed((t.kept || '').trim()); const hit = types.find((x) => x !== 'Site' && x !== 'Other' && x.toLowerCase() === k.toLowerCase());
  return hit ? { type: hit } : k ? { type: 'Other', other: k } : { type: '' };
};
const locField = (t, types = LOC_TYPES) => {
  const l = locOf(t, types); const [jl, jn] = (l.job || '').split('-');
  const letters = [...new Set(['A', 'B', jobLetter(), jl].filter(Boolean))].sort();
  return `<label class="field"><span>Kept at</span><select name="keptType" class="loc-type"><option value="">Not set</option>${types.map((x) => `<option ${l.type === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <div class="loc-site info-grid" ${l.type === 'Site' ? '' : 'hidden'}>
      <label class="field"><span>Job</span><select name="jobL">${letters.map((x) => `<option ${(jl || jobLetter()) === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <label class="field"><span>Number</span><select name="jobN"><option value="">–</option>${Array.from({ length: 200 }, (_, i) => String(i + 1).padStart(3, '0')).map((n) => `<option ${jn === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="field" style="grid-column: span 2"><span>Site name</span><input name="keptSite" value="${esc(l.site || '')}" autocomplete="off"></label>
    </div>
    <label class="field loc-other" ${l.type === 'Other' ? '' : 'hidden'}><span>Where</span><input name="keptOther" value="${esc(l.other || '')}" autocomplete="off"></label>
    ${(t.keptLog || []).length ? `<p class="small muted">Moved: ${t.keptLog.slice(0, 3).map((m) => `${esc(fmtDate(m.at))} from ${esc(m.from || 'not set')}`).join(' · ')}</p>` : ''}`;
};
const locWire = (f) => { const sel = f.querySelector('.loc-type'); const sh = () => { f.querySelector('.loc-site').hidden = sel.value !== 'Site'; f.querySelector('.loc-other').hidden = sel.value !== 'Other'; }; sel.onchange = sh; sh(); };
const locRead = (d, t) => {
  const type = d.keptType || ''; const job = type === 'Site' && d.jobN ? `${d.jobL}-${d.jobN}` : '';
  const site = type === 'Site' ? (d.keptSite || '').trim() : '';
  const kept = type === 'Site' ? ['Site', job, site].filter(Boolean).join(' ').replace(/^Site (\S+) /, 'Site $1 · ') : type === 'Other' ? (d.keptOther || '').trim() : type;
  const out = { kept, keptType: type, keptJob: job, keptSite: site };
  if ((t.kept || '') !== kept && t.id) out.keptLog = [{ at: today(), from: t.kept || '' }, ...(t.keptLog || [])].slice(0, 30);
  return out;
};
async function editTool(t0 = null) {
  const t = t0 || { cat: 'Power tool', check: 'None', photos: [] };
  let photos = [...(t.photos || [])];
  const files = {};
  for (const id of photos) { const f = await db.get('files', id); if (f) files[id] = f; }
  photos = photos.filter((id) => files[id]);
  const drawPics = (f) => {
    const box = f.querySelector('#tool-pics');
    box.innerHTML = photos.map((id, i) => `<span class="tool-ph"><img alt="" src="${thumbUrl(files[id])}" data-i="${i}"><button type="button" class="tool-ph-x" data-i="${i}" aria-label="Remove photo">×</button></span>`).join('') || '<small class="muted">No photos yet.</small>';
    box.querySelectorAll('img').forEach((im) => (im.onclick = () => openFile(files[photos[+im.dataset.i]]).catch(() => {})));
    box.querySelectorAll('.tool-ph-x').forEach((x) => (x.onclick = (e) => { e.preventDefault(); photos.splice(+x.dataset.i, 1); drawPics(f); }));
  };
  const addPics = async (f, list) => {
    const bz = busy('Saving photo…');
    try {
      for (const file of list) {
        const { blob } = await compressImage(file, 1600, 0.82);
        const rec = await addBlob(LIB, blob, `Tool ${(f.querySelector('[name=name]').value || 'photo').trim()} ${today()}.jpg`, 'Tool photos', { tool: true });
        files[rec.id] = rec; photos.push(rec.id);
      }
    } catch (err) { toast('Could not add the photo: ' + err.message, 'error'); }
    bz.done(); drawPics(f);
  };
  const r = await dialog({
    title: t0 ? t0.name : 'Add tool',
    body: `<div class="tool-pics" id="tool-pics"></div>
      <div class="row-btns"><label class="btn sm primary">${icon('camera')} Take photo<input type="file" id="tool-cam" accept="image/*" capture="environment" hidden></label>
        <label class="btn sm">${icon('image')} Gallery<input type="file" id="tool-gal" accept="image/*" multiple hidden></label></div>
      <label class="field"><span>Tool</span><input name="name" required value="${esc(t.name || '')}" placeholder="e.g. Makita cordless drill" autocomplete="off"></label>
      <div class="grid2">
        <label class="field"><span>ID / serial no.</span><input name="ident" value="${esc(t.ident || '')}" autocomplete="off"></label>
        <label class="field"><span>Make / model</span><input name="make" value="${esc(t.make || '')}" autocomplete="off"></label>
        <label class="field"><span>Category</span><select name="cat">${TOOL_CATS.map((c) => `<option ${c === t.cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        ${locField(t)}
        <label class="field"><span>Check</span><select name="check">${TOOL_CHECKS.map((c) => `<option ${c === t.check ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        <label class="field"><span>Every (months)</span><input name="every" type="number" inputmode="numeric" min="1" value="${esc(t.every || '')}" placeholder="from the manufacturer"></label>
        <label class="field"><span>Last checked</span><input name="lastCheck" type="date" value="${esc(t.lastCheck || '')}"></label>
        <label class="field"><span>Bought</span><input name="bought" type="date" value="${esc(t.bought || '')}"></label>
      </div>
      ${priced() ? `<div class="grid2">
        <label class="field"><span>Replacement cost (new) € ex VAT</span><input name="newValue" type="number" inputmode="decimal" min="0" step="any" value="${esc(t.newValue || '')}" placeholder="to buy new today"></label>
        <label class="field"><span>Second-hand value € ex VAT</span><input name="usedValue" type="number" inputmode="decimal" min="0" step="any" value="${esc(t.usedValue || '')}" placeholder="estimate"></label>
      </div>${t.valuesAt ? `<p class="small muted">Values last updated ${esc(fmtDate(t.valuesAt))} (your estimates).</p>` : ''}` : ''}
      <label class="field"><span>Notes</span><textarea name="notes" rows="2" placeholder="e.g. PAT label no., calibration certificate, condition">${esc(t.notes || '')}</textarea></label>
      ${t0 ? `<label class="check-line"><input type="checkbox" name="retired" ${t.retired ? 'checked' : ''}> Out of use / disposed of</label>` : ''}
      <p class="small muted keep-case">Ref: Gen App Regs 2007, Reg 30: work equipment inspected, results recorded and kept 5 years. Set the check and interval from the tool's manufacturer instructions.</p>`,
    buttons: [...(t0 ? [{ label: 'Delete', value: 'del', kind: 'ghost danger-text' }] : []), { label: 'Cancel', value: false }, { label: 'Save', value: true, kind: 'primary' }],
    onOpen: (f) => {
      drawPics(f); locWire(f);
      f.querySelector('#tool-cam').onchange = (e) => { addPics(f, [...e.target.files]); e.target.value = ''; };
      f.querySelector('#tool-gal').onchange = (e) => { addPics(f, [...e.target.files]); e.target.value = ''; };
    },
  });
  const dropUnused = async (keep) => { for (const id of Object.keys(files)) if (!keep.includes(id) && !(t.photos || []).includes(id)) await db.remove('files', id); };
  if (r.value === 'del') {
    if (await confirmBox('Delete tool?', `Delete ${esc(t0.name)} and its photos? To keep its record, tick "Out of use" instead.`)) {
      for (const id of [...(t0.photos || []), ...photos]) await db.remove('files', id).catch(() => {});
      await db.remove('settings', t0.id);
    }
    return;
  }
  if (r.value !== true || !r.data.name?.trim()) { await dropUnused([]); return; } // photos taken in a cancelled dialog are not kept
  for (const id of (t.photos || [])) if (!photos.includes(id)) await db.remove('files', id).catch(() => {});
  const d = r.data;
  // tool values: owner PIN only; kept as they were when prices are locked (owner, 5 Dec 2026)
  const vals = priced() ? { newValue: Number(d.newValue) || '', usedValue: Number(d.usedValue) || '' } : {};
  if (priced() && (String(vals.newValue) !== String(t.newValue ?? '') || String(vals.usedValue) !== String(t.usedValue ?? ''))) vals.valuesAt = today();
  await db.put('settings', { ...t, ...vals, id: t.id || 'tool-' + db.uid(), kind: 'tool', name: d.name.trim(), ident: d.ident || '', make: d.make || '', cat: d.cat, ...locRead(d, t), check: d.check, every: Number(d.every) || '', lastCheck: d.lastCheck || '', bought: d.bought || '', notes: d.notes || '', retired: !!d.retired, photos });
  toast(t0 ? 'Tool saved' : 'Tool added');
}

// ---------- Online sync (Supabase, see sync.js): Settings panel and automatic sync ----------
const ROLE_NAME = { owner: 'Owner', operative: 'Operative', customer: 'Customer' };
async function drawSyncPanel() {
  const el = $('#s-sync');
  if (!el) return;
  const st = await sync.status();
  const inClaude = !!window.claude;
  el.innerHTML = st.user ? `
      <h2 class="h2">Signed in</h2>
      <p class="small"><b>${esc(st.user.email || '')}</b> · ${esc(ROLE_NAME[st.role] || 'No access yet')}</p>
      ${st.role ? '' : '<p class="small warn-text">This account has no access yet. The owner adds operatives; the very first sign-in becomes the owner.</p>'}
      <p class="muted small">${st.lastSync ? `Last synced ${esc(new Date(st.lastSync).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' }))}` : 'Not synced yet'}${st.lastError ? ` · <span class="warn-text">Last try: ${esc(st.lastError)}</span>` : ''}</p>
      <div class="row-btns"><button class="btn primary" id="sy-now">${icon('cloud')} Sync now</button><button class="btn ghost" id="sy-out">Sign out</button></div>
      ${st.role === 'owner' ? '<div id="sy-people"><p class="muted small">Loading people…</p></div>' : ''}
      ${st.role === 'operative' ? '<p class="small">Signed in as an <b>operative</b>: prices, costs, quotes and the business pages are hidden on this device.</p>' : ''}
      <p class="muted small">Syncs by itself when the app opens and every few minutes while it is open. Each device keeps working with no signal and catches up later. Changes merge: the newer copy of each record wins, nothing is overwritten.</p>`
    : `
      <h2 class="h2">Sign in to sync your devices</h2>
      <p class="muted small">Keeps your laptop, tablet and phone the same through your FSCF online database (Supabase, Ireland). ${inClaude ? '<b>Inside the Claude app it may not be able to go online</b>: use the app\'s own web address for syncing once it is set up.' : ''}</p>
      <label class="field"><span>Email</span><input id="sy-email" type="email" autocomplete="username" value="${esc(lists.syncEmail || '')}"></label>
      <label class="field"><span>Password</span><input id="sy-pass" type="password" autocomplete="current-password"></label>
      <div class="row-btns"><button class="btn primary" id="sy-in">Sign in</button><button class="btn" id="sy-new">Create account</button></div>
      <p class="muted small">First time: Create account, click the link in the email Supabase sends you, then Sign in here. The first person to sign in becomes the owner.</p>`;
  $('#sy-in', el)?.addEventListener('click', async () => {
    const email = $('#sy-email').value.trim(); const pass = $('#sy-pass').value;
    if (!email || !pass) return toast('Enter your email and password', 'error');
    const bz = busy('Signing in…');
    try {
      const role = await sync.signIn(email, pass);
      myRole = role;
      await saveLists({ syncEmail: email });
      bz.done();
      toast(role ? `Signed in as ${ROLE_NAME[role]}` : 'Signed in, but this account has no access yet');
      if (role === 'customer' || !role) { mountedKey = null; state = { view: 'projects' }; render(); return; }
      if (role) await runSync(true);
    } catch (err) { bz.done(); toast('Sign in failed: ' + err.message, 'error'); }
    drawSyncPanel();
  });
  $('#sy-new', el)?.addEventListener('click', async () => {
    const email = $('#sy-email').value.trim(); const pass = $('#sy-pass').value;
    if (!email || pass.length < 8) return toast('Enter your email and a password of at least 8 characters', 'error');
    const bz = busy('Creating the account…');
    try {
      const role = await sync.signUp(email, pass);
      await saveLists({ syncEmail: email });
      bz.done();
      if (role === null && !(await sync.signedIn())) await dialog({ title: 'Check your email', body: `<p>Supabase has sent a confirmation link to <b>${esc(email)}</b>. Click it, then come back here and tap <b>Sign in</b>.</p>`, buttons: [{ label: 'OK', value: true, kind: 'primary' }] });
      else toast('Account created and signed in');
    } catch (err) { bz.done(); toast('Could not create the account: ' + err.message, 'error'); }
    drawSyncPanel();
  });
  $('#sy-now', el)?.addEventListener('click', () => runSync(true).then(() => drawSyncPanel()));
  if ($('#sy-people', el)) drawPeople().catch((err) => { const b = $('#sy-people'); if (b) b.innerHTML = `<p class="small warn-text">People list not available: ${esc(err.message)}. If it says a function is missing, run the operatives block in Supabase (supabase/schema.sql section 7).</p>`; });
  $('#sy-out', el)?.addEventListener('click', async () => {
    if (!(await confirmBox('Sign out?', 'Everything stays on this device. Changes made while signed out are sent the next time you sign in.'))) return;
    await sync.signOut(); myRole = null; drawSyncPanel();
  });
}
// The owner's people: operatives sign in on their own phones (roadmap 3)
async function drawPeople() {
  const box = $('#sy-people');
  if (!box) return;
  const ppl = await sync.people();
  box.innerHTML = `<h3 class="h3">People</h3>
    <div class="doc-list">${ppl.map((x) => `<div class="doc-row person-row"><span class="q-main"><b>${esc(x.name || x.email || 'Person')}</b><small>${esc(x.email || '')} · ${esc(ROLE_NAME[x.role] || x.role)}</small></span>${x.role !== 'owner' ? `<button type="button" class="btn ghost sm pp-del" data-email="${esc(x.email || '')}">Remove</button>` : ''}</div>`).join('')}</div>
    <button type="button" class="btn" id="pp-add">${icon('plus')} Add an operative</button>
    <p class="muted small">The operative opens the app's web address on their phone and taps Create account (and the email link) first. Then add them here by that email. Operatives see sites, drawings and doors, but never prices, quotes, the business pages or My files.</p>`;
  $('#pp-add', box).onclick = async () => {
    const r = await dialog({ title: 'Add an operative', body: '<label class="field"><span>Their email (the one they signed up with)</span><input name="email" type="email" required autocomplete="off"></label><label class="field"><span>Name</span><input name="name" autocomplete="off" placeholder="e.g. Nathan McGuinness"></label>', buttons: [{ label: 'Cancel', value: false }, { label: 'Add', value: true, kind: 'primary' }] });
    if (r.value !== true || !r.data.email?.trim()) return;
    try { await sync.setPerson(r.data.email.trim(), 'operative', r.data.name || ''); toast(`${r.data.name || r.data.email} added as an operative`); }
    catch (err) { toast(err.message, 'error'); }
    drawPeople();
  };
  $$('.pp-del', box).forEach((b) => (b.onclick = async () => {
    if (!(await confirmBox('Remove this person?', `${esc(b.dataset.email)} will no longer be able to sync. Nothing they recorded is deleted.`))) return;
    try { await sync.setPerson(b.dataset.email, 'none'); toast('Removed'); } catch (err) { toast(err.message, 'error'); }
    drawPeople();
  }));
}
let syncTimer = null;
async function runSync(loud = false) {
  if (!(await sync.signedIn())) return;
  const role0 = (await sync.status()).role;
  if (!role0 || role0 === 'customer') return; // customers use the portal, they don't sync
  const bz = loud ? busy('Syncing…') : null;
  try {
    await flushSave().catch(() => {});
    const r = await sync.syncNow((m) => bz?.update(m));
    bz?.done();
    const role = (await sync.status()).role;
    if (role !== myRole) { myRole = role; if (!r.got) render(); }
    if (r.got) {
      await loadLists();
      await refreshDocs().catch(() => {});
      const editing = state.doorId || document.querySelector('.modal-wrap');
      if (!editing) render();
      else toast(`${r.got} change${r.got === 1 ? '' : 's'} from your other devices: they show when you close this`);
    }
    if (loud) toast(r.skipped ? `Synced ${r.sent} sent, ${r.got} received, but ${r.skipped} could not be sent: ${r.firstFailure}` : r.sent || r.got ? `Synced: ${r.sent} sent, ${r.got} received` : 'Everything is up to date', r.skipped ? 'error' : undefined);
  } catch (err) {
    bz?.done();
    if (loud) toast('Sync failed: ' + err.message, 'error');
  }
}
function startAutoSync() {
  if (syncTimer) return;
  setTimeout(() => runSync().catch(() => {}), 4000);
  syncTimer = setInterval(() => runSync().catch(() => {}), 5 * 60e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) runSync().catch(() => {}); });
}

// ---------- Stock list (roadmap 2, 30 Nov 2026): from the price list, quantity in stock, minimum level, low warning ----------
// One settings row per stock item (kind 'stock'), so devices merge item by item. `matId` links to the price list
// (lists.materials) for name, unit and cost; costs show only with prices unlocked (owner PIN, CLAUDE.md rule 4).
// Minimum levels are the owner's own; the app sets none.
const stockList = async () => (await db.all('settings')).filter((x) => x.kind === 'stock');
const stockLow = (x) => Number(x.min) > 0 && (Number(x.qty) || 0) <= Number(x.min);
const stockMat = (x) => (lists.materials || []).find((m) => m.id === x.matId) || null;
const stockName = (x) => stockMat(x)?.name || x.name || 'Item';
const stockCat = (x) => x.cat || stockMat(x)?.cat || '';
// unit cost: the item's own cost if set, else the price list's material cost (owner, 5 Dec 2026)
// unit cost for the stock value (owner, 14 Dec 2026: a price per supplier): the item's own unit cost, else the preferred
// supplier's price, else the cheapest supplier price, else the price list's material cost
const supPriceList = (x) => ['supplierId', 'supplier2Id', 'supplier3Id'].map((k) => [x[k], Number(x.supPrices?.[x[k]]) || 0]).filter(([id, p]) => id && p > 0);
const stockCost = (x) => { const ps = supPriceList(x).map(([, p]) => p); return Number(x.cost) || Number(x.supPrices?.[x.supplierId]) || (ps.length ? Math.min(...ps) : 0) || Number(stockMat(x)?.cost) || 0; };
// Suppliers (owner, 1 Dec 2026: preferred and other supplier per stock item, with address, main contact and phone).
// One settings row per supplier (kind 'supplier'), so devices merge supplier by supplier.
const supplierList = async () => (await db.all('settings')).filter((x) => x.kind === 'supplier').sort((a, b) => (a.name || '').localeCompare(b.name || ''));
const TEL_SVG = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>';
// a supplier's details as a small card: name, main contact, address, phone (tap to ring; also copied)
const supplierCard = (sp, label = '') => sp ? `<div class="sup-card">${label ? `<small class="muted">${esc(label)}</small>` : ''}<b>${esc(sp.name || 'Supplier')}</b>
  ${sp.contact ? `<span>Main contact: ${esc(sp.contact)}</span>` : ''}${sp.address ? `<span>${esc(sp.address).replace(/\n/g, ', ')}</span>` : ''}
  ${phoneList(sp.phone).length ? `<div class="cu-mails cu-tels">${phoneList(sp.phone).map((n) => `<a class="cu-mail cu-tel" href="${esc(telHref(n))}" data-n="${esc(n)}">${TEL_SVG}<span>${esc(n)}</span></a>`).join('')}</div>` : ''}
  ${sp.email ? `<a class="sup-mail" href="${esc(gmailCompose([sp.email]))}" target="_blank" rel="noopener">${esc(sp.email)}</a>` : ''}</div>` : '';
const wireTel = (root) => $$('.cu-tel', root).forEach((a) => a.addEventListener('click', () => {
  try { navigator.clipboard?.writeText(a.dataset.n).then(() => toast(`${a.dataset.n} copied: if the dialler didn't open, paste it there`), () => {}); } catch { /* copying is a back-up only */ }
}));
const SUP_FIELDS = [['name', 'Name'], ['contact', 'Main contact'], ['phone', 'Phone'], ['address', 'Address'], ['email', 'Email'], ['notes', 'Notes']];
async function editSupplier(sp0 = null) {
  const sp = sp0 || {};
  const r = await dialog({
    title: sp0 ? sp0.name || 'Supplier' : 'New supplier',
    body: `<label class="field"><span>Supplier</span><input name="name" required value="${esc(sp.name || '')}" placeholder="e.g. Ironmongery Direct" autocomplete="off"></label>
      <label class="field"><span>Main contact</span><input name="contact" value="${esc(sp.contact || '')}" placeholder="e.g. John Murphy" autocomplete="off"></label>
      <label class="field"><span>Phone number</span><input name="phone" type="tel" value="${esc(sp.phone || '')}" placeholder="e.g. 01 234 5678, 087 123 4567" autocomplete="off"></label>
      <label class="field"><span>Address</span><textarea name="address" rows="3" placeholder="Street, town, county, Eircode">${esc(sp.address || '')}</textarea></label>
      <label class="field"><span>Email (optional)</span><input name="email" type="email" value="${esc(sp.email || '')}" autocomplete="off"></label>
      <label class="field"><span>Notes (optional)</span><input name="notes" value="${esc(sp.notes || '')}" placeholder="e.g. account number, opening hours" autocomplete="off"></label>
      ${(sp.history || []).length ? `<details class="ffold"><summary><b>Previous details</b><span class="muted">${sp.history.length}</span></summary><div class="ffold-body">${sp.history.map((h) => `<p class="small"><b>${esc(fmtDate(h.at))}</b> · changed ${esc(h.changed.join(', '))}<br>${esc(SUP_FIELDS.map(([k, l]) => h.before[k] ? `${l}: ${String(h.before[k]).replace(/\n/g, ', ')}` : '').filter(Boolean).join(' · '))}</p>`).join('')}</div></details>` : ''}`,
    buttons: [...(sp0 ? [{ label: 'Delete', value: 'del', kind: 'ghost danger-text' }] : []), { label: 'Cancel', value: false }, { label: 'Save', value: true, kind: 'primary' }],
  });
  if (r.value === 'del') {
    const used = (await stockList()).filter((x) => SUP_KEYS.some((k) => x[k] === sp0.id));
    if (!(await confirmBox('Delete supplier?', `Delete ${esc(sp0.name || 'this supplier')}?${used.length ? ` It is the supplier on ${used.length} stock item${used.length === 1 ? '' : 's'}; they will show no supplier.` : ''}`, 'Delete', true))) return null;
    for (const x of used) await db.put('settings', { ...x, ...Object.fromEntries(SUP_KEYS.filter((k) => x[k] === sp0.id).map((k) => [k, ''])) });
    await db.remove('settings', sp0.id); return null;
  }
  if (r.value !== true) return null;
  const name = String(r.data.name || '').trim();
  if (!name) { toast('Name the supplier', 'error'); return null; }
  const rec = { ...sp, id: sp.id || 'supplier-' + db.uid(), kind: 'supplier', name, contact: r.data.contact.trim(), phone: r.data.phone.trim(), address: r.data.address.trim(), email: r.data.email.trim(), notes: r.data.notes.trim() };
  // changed details: the old ones are kept under Previous details (owner, 5 Dec 2026)
  const changed = sp0 ? SUP_FIELDS.filter(([k]) => (sp0[k] || '') !== (rec[k] || '')).map(([, l]) => l) : [];
  if (changed.length) rec.history = [{ at: today(), changed, before: Object.fromEntries(SUP_FIELDS.map(([k]) => [k, sp0[k] || ''])) }, ...(sp0.history || [])].slice(0, 30);
  await db.put('settings', rec);
  return rec;
}
// Reorder list (owner, 5 Dec 2026): low items grouped by preferred supplier, with an email draft per supplier
// (opens a new Gmail message for the owner to check and send; the app never sends).
async function reorderList(low, supOf) {
  const groups = {};
  for (const x of low) (groups[x.supplierId && supOf[x.supplierId] ? x.supplierId : ''] ||= []).push(x);
  const unit = (x) => stockMat(x)?.unit || x.unit || '';
  // quantity to order: starts at what brings the item back up to its minimum (at least 1); the owner can change it
  const need = (x) => Math.max(1, (Number(x.min) || 0) - (Number(x.qty) || 0));
  // email body: a table with the FSCF Ireland Ltd code, the supplier's code and the quantity (owner, 6 Dec 2026)
  const mailBody = (sp, xs, qty) => {
    const rows = xs.map((x) => [x.code || '-', x.supCode || '-', stockName(x), `${qty[x.id]}${unit(x) && unit(x) !== 'each' ? ' ' + unit(x) : ''}`]);
    const head = ['FSCF Ireland Ltd code', 'Supplier code', 'Item', 'Qty to order'];
    const w = head.map((h, i) => Math.max(h.length, ...rows.map((r) => String(r[i]).length)));
    const fmt = (r) => r.map((c, i) => String(c).padEnd(w[i])).join(' | ');
    const rule = w.map((n) => '-'.repeat(n)).join('-|-');
    return `Hi${sp.contact ? ' ' + sp.contact.split(' ')[0] : ''},\n\nPlease supply the following:\n\n${fmt(head)}\n${rule}\n${rows.map(fmt).join('\n')}\n\nThanks,\nFSCF Ireland Ltd`;
  };
  const body = Object.entries(groups).map(([sid, xs]) => {
    const sp = supOf[sid];
    return `<div class="reo-grp" data-sid="${esc(sid)}"><b>${esc(sp ? sp.name : 'No preferred supplier')}</b>
      <div class="reo-tbl"><table><thead><tr><th>FSCF code</th><th>Supplier code</th><th>Item</th><th>Order</th></tr></thead><tbody>
      ${xs.map((x) => `<tr><td>${esc(x.code || '–')}</td><td>${esc(x.supCode || '–')}</td><td>${esc(stockName(x))}<small>in stock ${Number(x.qty) || 0} · min ${esc(x.min)}</small></td><td><input class="reo-q" data-id="${esc(x.id)}" type="number" min="0" step="any" inputmode="decimal" value="${need(x)}"></td></tr>`).join('')}
      </tbody></table></div>
      ${sp?.email ? `<a class="btn sm reo-mail" href="#" target="_blank" rel="noopener">${icon('mail')} Email order (draft)</a>` : sp ? '<small class="muted">No email saved for this supplier.</small>' : ''}</div>`;
  }).join('');
  await dialog({
    title: `Reorder list · ${low.length}`,
    body: body + '<p class="small muted">Low = at or below the minimum you set. Order starts at what brings each item back to its minimum: change it as needed. The email opens as a new message with a table of both codes and the quantities, for you to check and send.</p>',
    buttons: [{ label: 'Close', value: true, kind: 'primary' }],
    onOpen: (f) => {
      const upd = () => $$('.reo-grp', f).forEach((g) => {
        const a = $('.reo-mail', g); const sp = supOf[g.dataset.sid]; if (!a || !sp) return;
        const qty = Object.fromEntries($$('.reo-q', g).map((i) => [i.dataset.id, i.value || '0']));
        const xs = groups[g.dataset.sid].filter((x) => Number(qty[x.id]) > 0);
        a.href = gmailCompose([sp.email], 'Order from FSCF Ireland Ltd', mailBody(sp, xs, qty));
      });
      $$('.reo-q', f).forEach((i) => i.addEventListener('input', upd)); upd();
    },
  });
}
// Stock used on a job (owner, 5 Dec 2026): settings rows kind 'stockUse' (merge per record across devices).
// From stock: the quantity comes off the stock item. Bought in / supplier direct: stock is not touched.
const stockUseList = (uses) => uses.length ? `<div class="use-list">${uses.slice(0, 60).map((u) => `<div class="use-row">
    <span><b>${u.job ? `<span class="st-code">${esc(u.job)}</span> ` : ''}${esc(u.qty)} ${esc(u.unit || '')} · ${esc(u.name)}</b><small>${esc(fmtDate(u.date))}${u.site || !u.job ? ' · ' + esc(u.site || 'No site') : ''}${u.fromStock ? ' · from stock' : ' · bought in' + (u.supplier ? ' (' + u.supplier + ')' : '')}${u.who ? ' · ' + u.who : ''}${priced() && u.cost ? ' · ' + euro(u.cost * u.qty) : ''}</small></span>
    <button type="button" class="icon-btn use-del" data-id="${esc(u.id)}" aria-label="Undo">${icon('undo')}</button></div>`).join('')}</div>` : '<p class="muted small">Nothing recorded yet.</p>';
// Job numbers for stock used (owner, 6 Dec 2026): his quote numbers, A-040 to A-150 (2026) then B-001 to B-200 (2027),
// shown in fold-outs of 25 so there is less scrolling. Inside a job: tick box + stock item + quantity.
const JOB_RANGES = [['A', 40, 150], ['B', 1, 200]];
const JOB_FOLD = 25;
const USE_QTYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50, 75, 100];
const jobNo = (l, n) => l + '-' + String(n).padStart(3, '0');
function jobGroups(uses) {
  const groups = [];
  for (const [l, a, b] of JOB_RANGES) for (let i = a; i <= b; i += JOB_FOLD) {
    const jobs = []; for (let n = i; n <= Math.min(b, i + JOB_FOLD - 1); n++) jobs.push(jobNo(l, n));
    groups.push({ key: jobs[0], label: `${jobs[0]} – ${jobs[jobs.length - 1]}`, jobs });
  }
  const known = new Set(groups.flatMap((g) => g.jobs));
  const other = [...new Set(uses.map((u) => u.job).filter((j) => j && !known.has(j)))].sort();
  if (other.length) groups.push({ key: 'other', label: 'Other job numbers', jobs: other });
  return groups;
}
const jobOptions = (sel = '') => `<option value="">No job number</option>${jobGroups([]).map((g) => `<optgroup label="${esc(g.label)}">${g.jobs.map((j) => `<option ${j === sel ? 'selected' : ''}>${j}</option>`).join('')}</optgroup>`).join('')}`;
async function saveStockUse({ job = '', projectId = '', date = today(), stockId, qty }) {
  const p = projectId ? await db.get('projects', projectId) : null;
  const x = await db.get('settings', stockId);
  if (!x || !(qty > 0)) return false;
  if (qty > (Number(x.qty) || 0) && !(await confirmBox('More than in stock?', `The stock list has ${Number(x.qty) || 0} of ${esc(stockName(x))}. Record ${qty} anyway? Stock will show 0.`, 'Record'))) return false;
  await db.put('settings', { id: 'stockuse-' + db.uid(), kind: 'stockUse', job, projectId: p?.id || '', site: p?.site || '', date, at: new Date().toISOString(), who: await whoAmINow(), qty,
    stockId: x.id, name: stockName(x), code: x.code || '', unit: stockMat(x)?.unit || '', fromStock: true, ...(priced() ? { cost: stockCost(x) } : {}) });
  await db.put('settings', { ...x, qty: Math.max(0, (Number(x.qty) || 0) - qty) });
  return true;
}
async function recordStockUse(job = '') {
  const items = (await stockList()).sort((a, b) => stockName(a).localeCompare(stockName(b)));
  const projects = (await db.all('projects')).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
  const ls = await db.get('settings', 'lastSite');
  const r = await dialog({
    title: 'Record stock used',
    body: `<label class="field"><span>Job number</span><select name="job">${jobOptions(job)}</select></label>
      <label class="field"><span>Site</span><select name="projectId"><option value="">No site</option>${projects.map((p) => `<option value="${esc(p.id)}" ${p.id === ls?.projectId ? 'selected' : ''}>${esc(p.site || 'Site')}</option>`).join('')}</select></label>
      <label class="field"><span>Date</span><input name="date" type="date" value="${today()}"></label>
      <label class="field"><span>Item</span><select name="stockId" id="use-item">${items.map((x) => `<option value="${esc(x.id)}">${esc((x.code ? x.code + ' · ' : '') + stockName(x))} (in stock ${Number(x.qty) || 0})</option>`).join('')}<option value="__own">Bought in / not in stock…</option></select></label>
      <div id="use-own" hidden>
        <label class="field"><span>Item name</span><input name="name" autocomplete="off"></label>
        <label class="field"><span>Supplier (optional)</span><input name="supplier" autocomplete="off"></label>
        ${priced() ? '<label class="field"><span>Unit cost € ex VAT (optional)</span><input name="cost" type="number" step="0.01" min="0" inputmode="decimal"></label>' : ''}
      </div>
      <label class="field"><span>Quantity used</span><input name="qty" type="number" step="any" min="0" value="1" inputmode="decimal"></label>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Save', value: true, kind: 'primary' }],
    onOpen: (form) => { const sel = $('#use-item', form); const sh = () => { $('#use-own', form).hidden = sel.value !== '__own'; }; sel.onchange = sh; sh(); },
  });
  if (r.value !== true) return false;
  const qty = Number(r.data.qty) || 0;
  if (qty <= 0) { toast('Enter the quantity used', 'error'); return false; }
  const p = projects.find((pp) => pp.id === r.data.projectId);
  const base = { id: 'stockuse-' + db.uid(), kind: 'stockUse', job: r.data.job || '', projectId: p?.id || '', site: p?.site || '', date: r.data.date || today(), at: new Date().toISOString(), who: await whoAmINow(), qty };
  if (r.data.stockId === '__own') {
    const name = String(r.data.name || '').trim();
    if (!name) { toast('Name the item', 'error'); return false; }
    await db.put('settings', { ...base, name, supplier: String(r.data.supplier || '').trim(), fromStock: false, ...(priced() && Number(r.data.cost) ? { cost: Number(r.data.cost) } : {}) });
  } else {
    const x = await db.get('settings', r.data.stockId);
    if (!x) return false;
    if (qty > (Number(x.qty) || 0) && !(await confirmBox('More than in stock?', `The stock list has ${Number(x.qty) || 0} of ${esc(stockName(x))}. Record ${qty} anyway? Stock will show 0.`, 'Record'))) return false;
    await db.put('settings', { ...base, stockId: x.id, name: stockName(x), code: x.code || '', unit: stockMat(x)?.unit || '', fromStock: true, ...(priced() ? { cost: stockCost(x) } : {}) });
    await db.put('settings', { ...x, qty: Math.max(0, (Number(x.qty) || 0) - qty) });
  }
  toast('Stock used recorded');
  return true;
}
async function undoStockUse(id) {
  const u = await db.get('settings', id);
  if (!u || !(await confirmBox('Undo this entry?', `Remove ${esc(u.qty + ' ' + u.name)}${u.fromStock ? ' and put the quantity back in stock' : ''}?`, 'Undo'))) return false;
  if (u.fromStock) { const x = await db.get('settings', u.stockId); if (x) await db.put('settings', { ...x, qty: (Number(x.qty) || 0) + Number(u.qty) }); }
  await db.remove('settings', id);
  return true;
}
// ---- Deliveries (owner, 11 Dec 2026: "a delivery docket number and / or despatch note number on stock items, which records all
// past delivery notes for that product regardless of supplier"). Settings rows kind 'stockDel' (one per delivery, so devices
// merge per record): stockId, date, docket (delivery docket no.), despatch (despatch note no.), supplierId, qty, added (put into
// stock), note, photos (file ids in My files › Delivery notes), at, who. Removing one takes back what it put into stock.
const SUP_KEYS = ['supplierId', 'supplier2Id', 'supplier3Id'];
const delList = async () => (await db.all('settings')).filter((d) => d.kind === 'stockDel').sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.at || '').localeCompare(a.at || ''));
const delRefs = (d) => [d.docket && `Docket ${d.docket}`, d.despatch && `Despatch ${d.despatch}`].filter(Boolean).join(' · ');
function delRowsHtml(dels, { stockOf = {}, supOf = {}, showItem = false } = {}) {
  if (!dels.length) return '<p class="muted small">No deliveries booked in yet.</p>';
  return `<div class="del-list">${dels.map((d) => { const it = stockOf[d.stockId]; return `<div class="del-row" data-id="${esc(d.id)}">
    <span class="q-main"><b>${esc(delRefs(d))}</b><small>${esc([fmtDate(d.date), `${d.qty} ${(it && (stockMat(it)?.unit || it.unit)) || ''}`.trim() + (d.added ? ' into stock' : ' (not added to stock)'), showItem ? (it ? stockName(it) : d.itemName || 'item removed') : '', supOf[d.supplierId]?.name || d.supplierName || 'supplier not given', d.who].filter(Boolean).join(' · '))}${d.note ? `<br>${esc(d.note)}` : ''}</small></span>
    ${(d.photos || []).length ? `<button type="button" class="btn sm ghost del-pic" data-id="${esc(d.id)}">${icon('image')} ${d.photos.length}</button>` : ''}
    <button type="button" class="icon-btn del-x" data-id="${esc(d.id)}" aria-label="Remove this delivery">${icon('trash')}</button></div>`; }).join('')}</div>`;
}
function wireDelRows(root, dels, after) {
  $$('.del-pic', root).forEach((b) => (b.onclick = async () => { const d = dels.find((x) => x.id === b.dataset.id); const f = d && (await db.get('files', d.photos[0])); if (f) openFile(f).catch(() => {}); }));
  $$('.del-x', root).forEach((b) => (b.onclick = async () => { if (await undoDelivery(b.dataset.id)) after?.(); }));
}
async function undoDelivery(id) {
  const d = await db.get('settings', id); if (!d) return false;
  const it = await db.get('settings', d.stockId);
  if (!(await confirmBox('Remove this delivery?', `Remove ${esc(delRefs(d))} (${esc(fmtDate(d.date))})?${d.added && it ? ` ${esc(d.qty)} will come back off ${esc(stockName(it))}.` : ''}`, 'Remove', true))) return false;
  if (d.added && it) await db.put('settings', { ...it, qty: Math.max(0, (Number(it.qty) || 0) - (Number(d.qty) || 0)) });
  for (const fid of d.photos || []) await db.remove('files', fid).catch(() => {});
  await db.remove('settings', id);
  toast('Delivery removed'); return true;
}
// book a delivery in; returns the saved row (or null). item0 = the stock item (else picked in the dialog)
async function bookDelivery(item0 = null) {
  const items = (await stockList()).sort((a, b) => stockName(a).localeCompare(stockName(b)));
  if (!items.length) { toast('Add the item to the stock list first', 'error'); return null; }
  let sups = await supplierList();
  const supOpts = (it) => {
    const mine = it ? SUP_KEYS.map((k) => it[k]).filter(Boolean) : [];
    const first = mine.map((id) => sups.find((s2) => s2.id === id)).filter(Boolean);
    const rest = sups.filter((s2) => !mine.includes(s2.id));
    return `<option value="">Not given</option>${first.length ? `<optgroup label="This item's suppliers">${first.map((s2, i) => `<option value="${esc(s2.id)}" ${i === 0 ? 'selected' : ''}>${esc(s2.name)}</option>`).join('')}</optgroup>` : ''}${rest.length ? `<optgroup label="${first.length ? 'Other suppliers' : 'Suppliers'}">${rest.map((s2) => `<option value="${esc(s2.id)}">${esc(s2.name)}</option>`).join('')}</optgroup>` : ''}<option value="__new">+ New supplier…</option>`;
  };
  const photos = []; const files = {};
  const drawPics = (f) => { const box = f.querySelector('#dl-pics'); box.innerHTML = photos.map((id) => `<span class="tool-ph"><img alt="" src="${thumbUrl(files[id])}"></span>`).join('') || '<small class="muted">No photo of the docket yet.</small>'; };
  const addPics = async (f, list) => {
    const bz = busy('Saving photo…');
    try { for (const file of list) { const { blob } = await compressImage(file, 1800, 0.85); const rec = await addBlob(LIB, blob, `Delivery note ${today()}.jpg`, 'Delivery notes', { delivery: true }); files[rec.id] = rec; photos.push(rec.id); } } catch (err) { toast('Could not add the photo: ' + err.message, 'error'); }
    bz.done(); drawPics(f);
  };
  const r = await dialog({
    title: item0 ? `Book in a delivery: ${stockName(item0)}` : 'Book in a delivery',
    body: `${item0 ? '' : `<label class="field"><span>Stock item</span><select name="stockId" required><option value="">Pick the item…</option>${items.map((x) => `<option value="${esc(x.id)}">${esc((x.code ? x.code + ' · ' : '') + stockName(x))}</option>`).join('')}</select></label>`}
      <div class="grid2">
        <label class="field"><span>Delivery docket no.</span><input name="docket" autocomplete="off" placeholder="e.g. DD 104522"></label>
        <label class="field"><span>Despatch note no.</span><input name="despatch" autocomplete="off" placeholder="e.g. DN 88310"></label>
        <label class="field"><span>Quantity delivered</span><input name="qty" type="number" inputmode="decimal" min="0" step="any" value="1"></label>
        <label class="field"><span>Date delivered</span><input name="date" type="date" value="${today()}"></label>
      </div>
      <label class="field"><span>Supplier</span><select name="supplierId" id="dl-sup">${supOpts(item0)}</select></label>
      <label class="check-line"><input type="checkbox" name="add" value="1" checked> Add the quantity to stock</label>
      <label class="field"><span>Notes (optional)</span><input name="note" autocomplete="off" placeholder="e.g. 2 short, back order"></label>
      <div class="tool-pics" id="dl-pics"></div>
      <div class="row-btns"><label class="btn sm">${icon('camera')} Photo of the docket<input type="file" id="dl-cam" accept="image/*" capture="environment" hidden></label>
        <label class="btn sm">${icon('image')} Gallery<input type="file" id="dl-gal" accept="image/*" multiple hidden></label></div>
      <p class="small muted">Give the delivery docket number, the despatch note number, or both. Every delivery stays listed on the item, whichever supplier it came from.</p>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Book in', value: true, kind: 'primary' }],
    onOpen: (f) => {
      drawPics(f);
      $('#dl-cam', f).onchange = (e) => { addPics(f, [...e.target.files]); e.target.value = ''; };
      $('#dl-gal', f).onchange = (e) => { addPics(f, [...e.target.files]); e.target.value = ''; };
      const it = f.elements.stockId; if (it) it.onchange = () => { $('#dl-sup', f).innerHTML = supOpts(items.find((x) => x.id === it.value)); };
    },
  });
  const drop = async () => { for (const id of photos) await db.remove('files', id).catch(() => {}); };
  if (r.value !== true) { await drop(); return null; }
  const d = r.data; const item = item0 || items.find((x) => x.id === d.stockId);
  const docket = String(d.docket || '').trim(); const despatch = String(d.despatch || '').trim();
  if (!item) { await drop(); toast('Pick the stock item', 'error'); return null; }
  if (!docket && !despatch) { await drop(); toast('Give the delivery docket number or the despatch note number', 'error'); return null; }
  const qty = Math.max(0, Number(d.qty) || 0);
  let supplierId = d.supplierId || '';
  if (supplierId === '__new') supplierId = (await editSupplier())?.id || '';
  sups = await supplierList();
  const rec = { id: 'stockdel-' + db.uid(), kind: 'stockDel', stockId: item.id, itemName: stockName(item), date: d.date || today(), docket, despatch, supplierId, supplierName: sups.find((s2) => s2.id === supplierId)?.name || '', qty, added: !!d.add, note: String(d.note || '').trim(), photos, at: new Date().toISOString(), who: await whoAmINow() };
  await db.put('settings', rec);
  if (rec.added && qty) { const cur = await db.get('settings', item.id); if (cur) await db.put('settings', { ...cur, qty: (Number(cur.qty) || 0) + qty }); }
  toast(`Delivery booked in${rec.added && qty ? `: ${qty} added to stock` : ''}`);
  return rec;
}
// stock list folded by category when it is long (owner, 14 Dec 2026: 131 materials loaded); a search shows the matches flat
const stockGroupsHtml = (shown, row, flat) => {
  if (flat) return shown.map(row).join('');
  // most ordered items (flame, owner 16 Dec 2026): a copy in their own open group at the top, like Important sites on Home;
  // each item also stays in its own place below (owner: "should still stay in its original position, just duplicate")
  const hot = shown.filter((x) => x.hot);
  state.stCats ||= {};
  if (state.stCats.__hot === undefined) state.stCats.__hot = true; // open the first time
  const hotLow = hot.filter(stockLow).length;
  const hotHtml = `<details class="ffold st-cat st-hot" data-c="__hot" ${state.stCats.__hot ? 'open' : ''}><summary><span class="st-hot-ic">${FLAME}</span><b>Most ordered</b><span class="muted">${hot.length}${hotLow ? ` · ${hotLow} low` : ''}</span></summary><div class="ffold-body tool-list">${hot.length ? hot.map(row).join('') : '<p class="muted small">Nothing here yet. Tap the flame on any item to put it in this list; tap it again to take it out.</p>'}</div></details>`;
  if (shown.length <= 12) return (hot.length ? hotHtml : '') + shown.map(row).join('');
  const cats = [...new Set(shown.map((x) => stockCat(x) || 'Other'))].sort((a, b) => (a === 'Other') - (b === 'Other') || a.localeCompare(b));
  return hotHtml + cats.map((c) => { const xs = shown.filter((x) => (stockCat(x) || 'Other') === c); const lowN = xs.filter(stockLow).length;
    return `<details class="ffold st-cat" data-c="${esc(c)}" ${state.stCats[c] ? 'open' : ''}><summary>${icon('folder')}<b>${esc(c)}</b><span class="muted">${xs.length}${lowN ? ` · ${lowN} low` : ''}</span></summary><div class="ffold-body tool-list">${xs.map(row).join('')}</div></details>`; }).join('');
};
async function renderStock() {
  const sups = await supplierList(); const supOf = Object.fromEntries(sups.map((x) => [x.id, x]));
  const items = (await stockList()).sort((a, b) => stockLow(b) - stockLow(a) || stockName(a).localeCompare(stockName(b)));
  const q = (state.sq || '').toLowerCase();
  const dels = await delList(); const stockOf = Object.fromEntries(items.map((x) => [x.id, x]));
  const delTxt = {}; for (const d of dels) delTxt[d.stockId] = (delTxt[d.stockId] || '') + ' ' + [d.docket, d.despatch].join(' ');
  const shown = items.filter((x) => !q || [stockName(x), x.code, x.supCode, x.kept, stockCat(x), ...SUP_KEYS.map((k) => supOf[x[k]]?.name), delTxt[x.id]].join(' ').toLowerCase().includes(q));
  const low = items.filter(stockLow).length;
  thumbUrls.splice(0).forEach((u) => URL.revokeObjectURL(u));
  const pic = {}; for (const x of shown) if (x.photos?.[0]) pic[x.id] = await db.get('files', x.photos[0]);
  const uses = (await db.all('settings')).filter((u) => u.kind === 'stockUse').sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.at || '').localeCompare(a.at || ''));
  const value = items.reduce((s, x) => s + (Number(x.qty) || 0) * stockCost(x), 0);
  const grouped = !q && shown.length > 12;
  const stRow = (x) => `<div class="stock-row ${stockLow(x) ? 'is-low' : ''} ${pic[x.id] ? 'has-pic' : ''}" data-id="${esc(x.id)}">
        ${pic[x.id] ? `<span class="tool-pic st-pic"><img alt="" src="${thumbUrl(pic[x.id])}"></span>` : ''}
        <button type="button" class="q-main st-open"><b>${x.code || x.supCode ? `<span class="st-code">${esc([x.code, x.supCode && 'SUP ' + x.supCode].filter(Boolean).join(' · '))}</span> ` : ''}${esc(stockName(x))}</b><small>${esc([grouped ? '' : stockCat(x), x.kept, Number(x.min) > 0 ? `min ${x.min}` : ''].filter(Boolean).join(' · '))}${priced() && stockCost(x) ? ` · ${euro(stockCost(x))} each · ${euro((Number(x.qty) || 0) * stockCost(x))} ex VAT` : ''}</small>${stockLow(x) ? '<span class="lad-pill lp-overdue st-low">Low</span>' : ''}</button>
        <span class="stepper"><button type="button" class="st-minus" aria-label="One fewer">−</button><input class="st-qty" type="number" inputmode="decimal" min="0" step="any" value="${esc(x.qty ?? 0)}" aria-label="In stock"><button type="button" class="st-plus" aria-label="One more">+</button></span>
        <div class="st-foot">${supOf[x.supplierId] ? `<small class="st-sup">Supplier: ${esc(supOf[x.supplierId].name)}${phoneList(supOf[x.supplierId].phone)[0] ? ` · ${esc(phoneList(supOf[x.supplierId].phone)[0])}` : ''}</small>` : '<span></span>'}
        <button type="button" class="st-fire ${x.hot ? 'is-on' : ''}" aria-pressed="${x.hot ? 'true' : 'false'}" aria-label="${x.hot ? 'Most ordered: tap to unmark' : 'Mark as most ordered (keeps it at the top)'}" title="${x.hot ? 'Most ordered' : 'Mark as most ordered'}">${FLAME}</button></div>
      </div>`;
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Stock list</b><small>${items.length} item${items.length === 1 ? '' : 's'}${low ? ` · ${low} low` : ''}${priced() && value ? ` · stock value ${euro(value)} ex VAT` : ''}</small></div>
    </header>
    <main class="page">
      <div class="row-btns"><button type="button" class="btn primary" id="st-add">${icon('plus')} Add from price list</button><button type="button" class="btn" id="st-own">${icon('plus')} Add your own item</button><button type="button" class="btn" id="st-pdf">${icon('file')} Stock PDF</button><button type="button" class="btn" id="st-del">${icon('plus')} Book in a delivery</button></div>
      ${items.length > 6 ? `<label class="field"><span>Search</span><input id="st-q" value="${esc(state.sq || '')}" placeholder="e.g. hinge, seal, van, docket no." autocomplete="off"></label>` : ''}
      ${low ? `<div class="st-warn">${icon('shield')}<span><b>${low} item${low === 1 ? '' : 's'} low</b><small>at or below the minimum you keep</small></span><button type="button" class="btn sm primary" id="st-reorder">Reorder list</button></div>` : ''}
      <div class="tool-list">${shown.length ? stockGroupsHtml(shown, stRow, !!q) : ''}${shown.length ? '' : `<p class="muted small">${items.length ? 'No items match.' : 'No stock yet. Add items from your price list, then set how many you have and the minimum you want to keep.'}</p>`}</div>
      <p class="small muted">Items at or below their minimum show as Low, and the Tools tile on Home warns you. Minimum levels are your own${priced() ? '' : '. Prices show when you unlock with your PIN'}.</p>
      <details class="panel fold-d sup-fold" ${state.supOpen ? 'open' : ''}><summary class="h2">Suppliers <span class="muted">${sups.length}</span></summary>
        <div class="tool-list">${sups.map((sp) => `<button type="button" class="sup-row" data-id="${esc(sp.id)}"><b>${esc(sp.name)}</b><small>${esc([sp.contact, phoneList(sp.phone)[0] || sp.phone, `${items.filter((x) => x.supplierId === sp.id).length} preferred · ${items.filter((x) => x.supplier2Id === sp.id || x.supplier3Id === sp.id).length} other`].filter(Boolean).join(' · '))}</small></button>`).join('') || '<p class="muted small">No suppliers yet. Add one here, or from a stock item.</p>'}</div>
        <div class="row-btns"><button type="button" class="btn" id="sup-add">${icon('plus')} Add supplier</button></div>
      </details>
      <details class="panel fold-d del-fold" ${state.delOpen ? 'open' : ''}><summary class="h2">Deliveries <span class="muted">${dels.length}</span></summary>
        <p class="small muted">Every delivery booked in, newest first, with its delivery docket and despatch note numbers. An item's own deliveries are also in the item.</p>
        <div id="del-all">${delRowsHtml(q ? dels.filter((d) => [d.docket, d.despatch, d.itemName, d.supplierName].join(' ').toLowerCase().includes(q)) : dels, { stockOf, supOf, showItem: true })}</div>
      </details>
      <details class="panel fold-d use-fold" ${state.useOpen ? 'open' : ''}><summary class="h2">Used on jobs <span class="muted">${uses.length}</span></summary>
        <div class="row-btns"><button type="button" class="btn primary" id="use-add">${icon('plus')} Record stock used</button></div>
        <h3 class="h3 use-h">By job number</h3>
        <div class="job-groups">${jobGroups(uses).map((g) => { const n = uses.filter((u) => g.jobs.includes(u.job)).length; return `<details class="job-grp" data-g="${esc(g.key)}" ${state.jobGrp === g.key ? 'open' : ''}><summary>${esc(g.label)}${n ? ` <span class="muted">${n} used</span>` : ''}</summary><div class="job-list"></div></details>`; }).join('')}</div>
        <h3 class="h3 use-h">All entries</h3>
        ${stockUseList(uses)}
      </details>
    </main>`;
  $('#back').onclick = back;
  $('.sup-fold')?.addEventListener('toggle', (e) => { state.supOpen = e.target.open; });
  $('.use-fold')?.addEventListener('toggle', (e) => { state.useOpen = e.target.open; });
  $('.del-fold')?.addEventListener('toggle', (e) => { state.delOpen = e.target.open; });
  $('#st-del').onclick = async () => { if (await bookDelivery()) { state.delOpen = true; renderStock(); } };
  wireDelRows($('#del-all'), dels, renderStock);
  $('#use-add').onclick = async () => { if (await recordStockUse()) { state.useOpen = true; renderStock(); } };
  const groups = jobGroups(uses);
  const jobRow = (j) => {
    const ju = uses.filter((u) => u.job === j);
    const open = state.useJob === j;
    return `<div class="job-row ${open ? 'open' : ''} ${ju.length ? 'used' : ''}" data-job="${esc(j)}">
      <button type="button" class="job-head"><b>${esc(j)}</b><small>${ju.length ? `${ju.length} item${ju.length === 1 ? '' : 's'} used` : 'nothing used yet'}</small><span class="job-chev">${open ? '▴' : '▾'}</span></button>
      ${open ? `<div class="job-body">
        ${ju.map((u) => `<div class="job-line done"><input type="checkbox" checked disabled aria-label="Recorded"><span><b>${esc(u.qty)} ${esc(u.unit || '')} · ${esc(u.name)}</b><small>${esc(fmtDate(u.date))}${u.who ? ' · ' + esc(u.who) : ''}${u.fromStock ? '' : ' · bought in'}</small></span><button type="button" class="icon-btn use-del" data-id="${esc(u.id)}" aria-label="Undo">${icon('undo')}</button></div>`).join('')}
        ${items.length ? `<div class="job-line add"><input type="checkbox" class="job-tick" aria-label="Tick to record"><select class="job-item" aria-label="Stock item"><option value="">Stock item…</option>${items.slice().sort((a, b) => stockName(a).localeCompare(stockName(b))).map((x) => `<option value="${esc(x.id)}">${esc((x.code ? x.code + ' · ' : '') + stockName(x))} (${Number(x.qty) || 0})</option>`).join('')}</select><select class="job-qty" aria-label="Quantity">${USE_QTYS.map((q) => `<option>${q}</option>`).join('')}</select></div>
        <p class="small muted">Pick the item and quantity, then tick the box to record it. It comes off stock.</p>` : '<p class="small muted">No stock items yet.</p>'}
        <div class="row-btns"><button type="button" class="btn sm job-more">${icon('plus')} Other item, site or date…</button></div>
      </div>` : ''}</div>`;
  };
  const fillGroup = (d) => {
    const g = groups.find((x) => x.key === d.dataset.g); const box = $('.job-list', d);
    if (!g || !d.open) { box.innerHTML = ''; return; }
    box.innerHTML = g.jobs.map(jobRow).join('');
    $$('.job-head', box).forEach((b) => (b.onclick = () => { const j = b.closest('.job-row').dataset.job; state.useJob = state.useJob === j ? '' : j; fillGroup(d); }));
    $$('.use-del', box).forEach((b) => (b.onclick = async () => { if (await undoStockUse(b.dataset.id)) renderStock(); }));
    $$('.job-more', box).forEach((b) => (b.onclick = async () => { if (await recordStockUse(b.closest('.job-row').dataset.job)) renderStock(); }));
    $$('.job-tick', box).forEach((t) => (t.onchange = async () => {
      if (!t.checked) return;
      const row = t.closest('.job-row'); const sel = $('.job-item', row);
      if (!sel.value) { t.checked = false; toast('Pick the stock item first', 'error'); sel.focus(); return; }
      if (await saveStockUse({ job: row.dataset.job, projectId: '', stockId: sel.value, qty: Number($('.job-qty', row).value) || 1 })) { toast(`Recorded on ${row.dataset.job}`); renderStock(); } else t.checked = false;
    }));
    if (state.useJob && g.jobs.includes(state.useJob)) $(`.job-row[data-job="${state.useJob}"]`, box)?.scrollIntoView({ block: 'nearest' });
  };
  $$('.job-grp').forEach((d) => { if (d.open) fillGroup(d); d.addEventListener('toggle', () => { if (d.open) { state.jobGrp = d.dataset.g; $$('.job-grp').forEach((o) => { if (o !== d && o.open) o.open = false; }); } else if (state.jobGrp === d.dataset.g) state.jobGrp = ''; fillGroup(d); }); });
  $$('.use-del').forEach((b) => (b.onclick = async () => { if (await undoStockUse(b.dataset.id)) renderStock(); }));
  $('#st-reorder')?.addEventListener('click', () => reorderList(items.filter(stockLow), supOf));
  $('#sup-add').onclick = async () => { if (await editSupplier()) toast('Supplier added'); renderStock(); };
  $$('.sup-row').forEach((b) => (b.onclick = async () => { await editSupplier(supOf[b.dataset.id]); renderStock(); }));
  $('#st-q')?.addEventListener('input', (e) => { state.sq = e.target.value; clearTimeout(renderStock.t); renderStock.t = setTimeout(() => renderStock().then(() => { const i = $('#st-q'); i?.focus(); i?.setSelectionRange(i.value.length, i.value.length); }), 300); });
  const save = async (id, patch) => { const x = await db.get('settings', id); if (x) await db.put('settings', { ...x, ...patch }); };
  $$('.st-cat').forEach((d) => d.addEventListener('toggle', () => { state.stCats[d.dataset.c] = d.open; }));
  $$('.stock-row').forEach((row) => {
    const id = row.dataset.id;
    const inp = $('.st-qty', row);
    const set = async (v) => { inp.value = Math.max(0, v); await save(id, { qty: Math.max(0, v) }); clearTimeout(renderStock.r); renderStock.r = setTimeout(renderStock, 900); };
    $('.st-minus', row).onclick = () => set((Number(inp.value) || 0) - 1);
    $('.st-plus', row).onclick = () => set((Number(inp.value) || 0) + 1);
    inp.onchange = () => set(Number(inp.value) || 0);
    $('.st-open', row).onclick = async () => { await editStock(items.find((x) => x.id === id)); renderStock(); };
    $('.st-fire', row).onclick = async () => { const x = await db.get('settings', id); if (!x) return; await db.put('settings', { ...x, hot: !x.hot }); toast(x.hot ? 'No longer marked most ordered' : 'Marked most ordered: it stays at the top of the stock list'); renderStock(); };
  });
  $('#st-add').onclick = async () => {
    const have = new Set(items.map((x) => x.matId).filter(Boolean));
    const mats = (lists.materials || []).filter((m) => !have.has(m.id));
    if (!mats.length) return toast('Every price list item is already on the stock list. Use Add your own item.', 'error');
    const cats = [...new Set(mats.map((m) => m.cat || 'Other'))];
    const r = await dialog({
      title: 'Add from price list',
      body: `<p class="muted small">Tick the items you keep in stock.</p>${cats.map((c) => `<details class="ffold"><summary><b>${esc(c)}</b><span class="muted">${mats.filter((m) => (m.cat || 'Other') === c).length}</span></summary><div class="ffold-body">${mats.filter((m) => (m.cat || 'Other') === c).map((m) => `<label class="check-line"><input type="checkbox" name="m_${esc(m.id)}"> ${esc(m.name)}</label>`).join('')}</div></details>`).join('')}`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Add', value: true, kind: 'primary' }],
    });
    if (r.value !== true) return;
    const picked = mats.filter((m) => r.data['m_' + m.id]);
    for (const m of picked) await db.put('settings', { id: 'stock-' + db.uid(), kind: 'stock', matId: m.id, name: m.name, unit: m.unit || 'each', qty: 0, min: 0, kept: '' });
    if (picked.length) toast(`${picked.length} item${picked.length === 1 ? '' : 's'} added. Set how many you have.`);
    renderStock();
  };
  $('#st-own').onclick = async () => { await editStock(); renderStock(); };
  $('#st-pdf').onclick = async () => {
    // the value needs prices: a locked owner device is asked for the PIN first (or makes the list without money)
    if (!priced() && !isOperative() && lists.libPin) {
      const c = await dialog({ title: 'Stock PDF', body: '<p>Show prices and the value of your stock? That needs your owner PIN.</p>', buttons: [{ label: 'Without prices', value: 'plain' }, { label: 'With prices and value', value: 'pin', kind: 'primary' }] });
      if (!c.value) return;
      if (c.value === 'pin' && !(await unlockOwner({ redraw: false }))) return;
    }
    const bz = busy('Making the stock list…');
    try {
      const rows = items.map((x) => ({ code: x.code, supCode: x.supCode, name: stockName(x), cat: stockCat(x), kept: x.kept, qty: x.qty, unit: stockMat(x)?.unit || x.unit, min: x.min, low: stockLow(x), supplier: supOf[x.supplierId]?.name || '', cost: stockCost(x),
        prices: supPriceList(x).map(([id, p]) => `${supOf[id]?.name || 'Supplier'} ${euro(p)}`).join('\n') }));
      const blob = await stockPdf(rows, { priced: priced() });
      const f = await addBlob(LIB, blob, `FSCF Stock list ${today()}.pdf`, 'Stock');
      bz.done(); await openFile(f).catch(() => {}); toast('Stock list saved in My files › Stock');
    } catch (err) { bz.done(); toast('Could not make the PDF: ' + err.message, 'error'); }
  };
}
async function editStock(x0 = null) {
  const x = x0 || { qty: 0, min: 0 };
  const m = x0 && stockMat(x0);
  let sups = await supplierList(); let supOf = Object.fromEntries(sups.map((s2) => [s2.id, s2]));
  // photos of the item (owner, 5 Dec 2026), saved like tool photos in My files › Stock photos
  let photos = [...(x.photos || [])]; const files = {};
  for (const id of photos) { const f = await db.get('files', id); if (f) files[id] = f; }
  photos = photos.filter((id) => files[id]);
  const drawPics = (f) => {
    const box = f.querySelector('#st-pics');
    box.innerHTML = photos.map((id, i) => `<span class="tool-ph"><img alt="" src="${thumbUrl(files[id])}" data-i="${i}"><button type="button" class="tool-ph-x" data-i="${i}" aria-label="Remove photo">×</button></span>`).join('') || '<small class="muted">No photo yet.</small>';
    box.querySelectorAll('img').forEach((im) => (im.onclick = () => openFile(files[photos[+im.dataset.i]]).catch(() => {})));
    box.querySelectorAll('.tool-ph-x').forEach((b) => (b.onclick = (e) => { e.preventDefault(); photos.splice(+b.dataset.i, 1); drawPics(f); }));
  };
  const addPics = async (f, list) => {
    const bz = busy('Saving photo…');
    try {
      for (const file of list) {
        const { blob } = await compressImage(file, 1600, 0.82);
        const rec = await addBlob(LIB, blob, `Stock ${(m?.name || f.querySelector('[name=name]')?.value || 'item').trim()} ${today()}.jpg`, 'Stock photos', { stock: true });
        files[rec.id] = rec; photos.push(rec.id);
      }
    } catch (err) { toast('Could not add the photo: ' + err.message, 'error'); }
    bz.done(); drawPics(f);
  };
  const supSel = (name, cur) => `<select name="${name}" class="st-supsel"><option value="">None</option>${sups.map((s2) => `<option value="${esc(s2.id)}" ${s2.id === cur ? 'selected' : ''}>${esc(s2.name)}</option>`).join('')}<option value="__new">+ New supplier…</option></select>`;
  const r = await dialog({
    onOpen: (form) => {
      const show = () => { for (const [n, box] of [['supplierId', '#st-sup1'], ['supplier2Id', '#st-sup2'], ['supplier3Id', '#st-sup3']]) {
        const el = $(box, form); const sp = supOf[form.elements[n].value];
        el.innerHTML = sp ? supplierCard(sp) + `<button type="button" class="btn sm ghost st-supedit">${icon('pencil')} Edit supplier</button>` : '';
        wireTel(el);
        $('.st-supedit', el)?.addEventListener('click', async () => {
          // edit the supplier without leaving the item; the item's other answers stay as typed
          await editSupplier(sp);
          sups = await supplierList(); supOf = Object.fromEntries(sups.map((s2) => [s2.id, s2]));
          for (const nn of SUP_KEYS) { const sel = form.elements[nn]; const cur = sups.some((s2) => s2.id === sel.value) ? sel.value : ''; sel.innerHTML = `<option value="">None</option>${sups.map((s2) => `<option value="${esc(s2.id)}" ${s2.id === cur ? 'selected' : ''}>${esc(s2.name)}</option>`).join('')}<option value="__new">+ New supplier…</option>`; }
          show();
        });
      } };
      $$('.st-supsel', form).forEach((sel) => sel.addEventListener('change', show));
      show();
      drawPics(form);
      if (x0) {
        // every delivery of this item, whichever supplier it came from
        const drawDels = async () => {
          const ds = (await delList()).filter((d) => d.stockId === x0.id);
          $('#st-deln', form).textContent = ds.length;
          $('#st-dellist', form).innerHTML = delRowsHtml(ds, { stockOf: { [x0.id]: x0 }, supOf });
          wireDelRows($('#st-dellist', form), ds, async () => { const cur = await db.get('settings', x0.id); if (cur) form.elements.qty.value = cur.qty; drawDels(); });
        };
        drawDels();
        $('#st-delbook', form).onclick = async () => {
          const d = await bookDelivery(x0); if (!d) return;
          if (d.added && d.qty) form.elements.qty.value = (Number(form.elements.qty.value) || 0) + d.qty;
          sups = await supplierList(); supOf = Object.fromEntries(sups.map((s2) => [s2.id, s2]));
          drawDels();
        };
      }
      $('#st-cam', form).onchange = (e) => { addPics(form, [...e.target.files]); e.target.value = ''; };
      locWire(form);
      $('#st-gal', form).onchange = (e) => { addPics(form, [...e.target.files]); e.target.value = ''; };
    },
    title: x0 ? stockName(x0) : 'Add your own item',
    body: `<div class="tool-pics" id="st-pics"></div>
      <div class="row-btns"><label class="btn sm primary">${icon('camera')} Take photo<input type="file" id="st-cam" accept="image/*" capture="environment" hidden></label>
        <label class="btn sm">${icon('image')} Gallery<input type="file" id="st-gal" accept="image/*" multiple hidden></label></div>
      ${m ? `<p class="small muted">From your price list${m.cat ? ` (${esc(m.cat)})` : ''}. Rename or reprice it in Settings › Products.</p>` : `<label class="field"><span>Item</span><input name="name" required value="${esc(x.name || '')}" placeholder="e.g. 4 mm drill bits" autocomplete="off"></label>`}
      <label class="field"><span>Category (the fold-out it sits in)</span><select name="cat"><option value="">Other</option>${[...new Set([...STOCK_CATS, ...(stockCat(x) ? [stockCat(x)] : [])])].map((c) => `<option ${c === stockCat(x) ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <div class="grid2">
        <label class="field"><span>In stock</span><input name="qty" type="number" inputmode="decimal" min="0" step="any" value="${esc(x.qty ?? 0)}"></label>
        <label class="field"><span>Minimum to keep</span><input name="min" type="number" inputmode="decimal" min="0" step="any" value="${esc(x.min ?? 0)}"></label>
        <label class="field"><span>FSCF Ireland Ltd item code</span><input name="code" value="${esc(x.code || '')}" autocomplete="off"></label>
        <label class="field"><span>Supplier code</span><input name="supCode" value="${esc(x.supCode || '')}" placeholder="the preferred supplier's product code" autocomplete="off"></label>
        ${priced() ? `<label class="field"><span>Unit cost € ex VAT (for the stock value)</span><input name="cost" type="number" inputmode="decimal" min="0" step="any" value="${esc(x.cost || '')}" placeholder="${esc(stockCost({ ...x, cost: 0 }) ? 'blank = ' + stockCost({ ...x, cost: 0 }).toFixed(2) : 'blank = preferred supplier price')}"></label>` : ''}
      </div>
      ${locField(x, STOCK_LOC_TYPES)}
      ${priced() ? `<div class="grid2 st-supline"><label class="field"><span>Preferred supplier</span>${supSel('supplierId', x.supplierId)}</label><label class="field"><span>Price € each ex VAT</span><input name="price1" type="number" inputmode="decimal" min="0" step="any" value="${esc(x.supPrices?.[x.supplierId] || '')}" placeholder="this supplier's price"></label></div>` : `<label class="field"><span>Preferred supplier</span>${supSel('supplierId', x.supplierId)}</label>`}<div id="st-sup1"></div>
      ${priced() ? `<div class="grid2 st-supline"><label class="field"><span>Second supplier</span>${supSel('supplier2Id', x.supplier2Id)}</label><label class="field"><span>Price € each ex VAT</span><input name="price2" type="number" inputmode="decimal" min="0" step="any" value="${esc(x.supPrices?.[x.supplier2Id] || '')}" placeholder="this supplier's price"></label></div>` : `<label class="field"><span>Second supplier</span>${supSel('supplier2Id', x.supplier2Id)}</label>`}<div id="st-sup2"></div>
      ${priced() ? `<div class="grid2 st-supline"><label class="field"><span>Third supplier</span>${supSel('supplier3Id', x.supplier3Id)}</label><label class="field"><span>Price € each ex VAT</span><input name="price3" type="number" inputmode="decimal" min="0" step="any" value="${esc(x.supPrices?.[x.supplier3Id] || '')}" placeholder="this supplier's price"></label></div>` : `<label class="field"><span>Third supplier</span>${supSel('supplier3Id', x.supplier3Id)}</label>`}<div id="st-sup3"></div>
      ${x0 ? `<details class="ffold" id="st-dels"><summary>${icon('file')}<b>Deliveries</b><span class="muted" id="st-deln"></span></summary><div class="ffold-body"><div id="st-dellist"></div><div class="row-btns"><button type="button" class="btn sm primary" id="st-delbook">${icon('plus')} Book in a delivery</button></div></div></details>` : ''}
      <label class="field"><span>Notes</span><input name="notes" value="${esc(x.notes || '')}" placeholder="e.g. order code"></label>`,
    buttons: [...(x0 ? [{ label: 'Remove', value: 'del', kind: 'ghost danger-text' }] : []), { label: 'Cancel', value: false }, { label: 'Save', value: true, kind: 'primary' }],
  });
  const dropNew = async () => { for (const id of Object.keys(files)) if (!(x.photos || []).includes(id)) await db.remove('files', id).catch(() => {}); };
  if (r.value === 'del') { if (await confirmBox('Remove from stock list?', `Remove ${esc(stockName(x0))} from the stock list? The price list is not changed.`)) { for (const id of [...(x0.photos || []), ...photos]) await db.remove('files', id).catch(() => {}); await db.remove('settings', x0.id); } else await dropNew(); return; }
  if (r.value !== true) { await dropNew(); return; } // photos taken in a cancelled dialog are not kept
  for (const id of (x.photos || [])) if (!photos.includes(id)) await db.remove('files', id).catch(() => {});
  if (!m && !String(r.data.name || '').trim()) return toast('Name the item', 'error');
  // "+ New supplier…" picked: add the supplier now, then put it on the item
  const supPick = async (v) => (v === '__new' ? (await editSupplier())?.id || '' : v || '');
  const supplierId = await supPick(r.data.supplierId); let supplier2Id = await supPick(r.data.supplier2Id); let supplier3Id = await supPick(r.data.supplier3Id);
  if (supplier2Id === supplierId) supplier2Id = '';
  if (supplier3Id === supplierId || supplier3Id === supplier2Id) supplier3Id = '';
  // a price per supplier (owner PIN only); prices of suppliers taken off the item are kept in case they go back on
  const supPrices = { ...(x.supPrices || {}) };
  if (priced()) [[supplierId, r.data.price1], [supplier2Id, r.data.price2], [supplier3Id, r.data.price3]].forEach(([id, v]) => { if (!id) return; if (Number(v) > 0) supPrices[id] = Number(v); else delete supPrices[id]; });
  await db.put('settings', { ...x, supPrices, id: x.id || 'stock-' + db.uid(), kind: 'stock', ...(m ? {} : { name: r.data.name.trim() }), ...(priced() ? { cost: Number(r.data.cost) || 0 } : {}), cat: r.data.cat || '', code: (r.data.code || '').trim(), supCode: (r.data.supCode || '').trim(), photos, qty: Math.max(0, Number(r.data.qty) || 0), min: Math.max(0, Number(r.data.min) || 0), ...locRead(r.data, x), supplierId, supplier2Id, supplier3Id, notes: r.data.notes || '' });
}

// ---------- GPS timesheets (roadmap 4): see timesheet.js ----------
// Greeting when the app opens (owner, 14 Dec 2026): Good morning until 12:00, Good afternoon 12:00–16:00, Good evening
// from 16:00, to whoever opens it. The owner (or nobody signed in) = Settings › inspector name; an operative or customer =
// the first part of their sign-in email (Settings carries the owner's name, so it is not used for them).
function greetWord(h) { return h < 12 ? 'Good morning' : h < 16 ? 'Good afternoon' : 'Good evening'; }
function greetName(st) {
  const role = st?.role || null;
  const email = st?.user?.email || '';
  if (email && role && role !== 'owner') {
    const meta = st.user.user_metadata || {};
    const n = meta.name || meta.full_name || email.split('@')[0].split(/[._\-+0-9]/).filter(Boolean)[0] || '';
    return n ? n[0].toUpperCase() + n.slice(1).toLowerCase() : '';
  }
  return (lists.inspector || '').trim().split(/\s+/)[0] || '';
}
let greeted = false, greetSt = null, hiddenAt = 0;
// owner, 16 Dec 2026: "the greeting never came up". It was shown the moment the app started (often before the screen was
// drawn or while the Claude app was still opening it) and for 3.5 s only. Now: shown once the app is on screen and visible,
// 1.5 s after the first screen is drawn, for 6 s (tap to close), and again when the app comes back to the front after
// being away 2 hours or more (phones keep the app open in the background, so it is not "opened" again).
async function greet(st) {
  if (greeted) return;
  greetSt = st;
  if (st?.user && !st.role) return; // account not set up yet: the gate page says so
  if (!st?.user && await needsGate().catch(() => false)) return; // sign-in page
  if (greeted) return;
  greeted = true;
  const go = () => setTimeout(showGreet, 1500);
  if (document.visibilityState === 'visible') go();
  else { const on = () => { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', on); go(); } }; document.addEventListener('visibilitychange', on); }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt >= 2 * 3600e3) setTimeout(showGreet, 800);
    hiddenAt = 0;
  });
}
function showGreet() {
  if (document.visibilityState !== 'visible') return;
  document.querySelectorAll('.greet-bar').forEach((x) => x.remove());
  const name = greetName(greetSt);
  const el = document.createElement('div');
  el.className = 'greet-bar';
  el.setAttribute('role', 'status');
  el.textContent = `${greetWord(new Date().getHours())}${name ? ', ' + name : ''}`;
  document.body.append(el);
  const close = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 600); };
  el.addEventListener('click', close);
  el.getBoundingClientRect(); // so the fade-in runs
  el.classList.add('show');
  setTimeout(close, 6000);
}
// who this device's person is: the signed-in email, else the inspector name on Settings
async function whoAmINow() { return (await sync.status()).user?.email || lists.inspector || 'Owner'; }
const timeRows = async () => (await db.all('settings')).filter((x) => x.kind === 'time');
async function lastTimeEvent(who) { return (await timeRows()).filter((e) => e.who === who && !e.void && (e.ev === 'in' || e.ev === 'out')).sort((a, b) => b.at.localeCompare(a.at))[0] || null; }
async function drawTimeBar() {
  const el = $('#time-bar');
  if (!el) return;
  const who = await whoAmINow();
  const last = await lastTimeEvent(who);
  const inNow = last?.ev === 'in' && new Date(last.at).toDateString() === new Date().toDateString();
  el.classList.toggle('tb-out', !inNow);
  el.innerHTML = `${inNow ? `<span class="tb-state is-in">${icon('clock')}<span>Since ${esc(new Date(last.at).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' }))} · ${esc(catLabel(last))}</span></span>` : ''}
    <span class="tb-btns">${inNow ? '<button type="button" class="btn sm" id="tb-switch">Switch</button>' : ''}<button type="button" class="btn sm ${inNow ? '' : 'primary'}" id="tb-sign">${inNow ? 'Sign out' : 'Sign in'}</button><button type="button" class="btn sm ${inNow ? 'tb-wide' : ''}" id="tb-sheet">Timesheet</button></span>`;
  $('#tb-sign', el).onclick = () => signInOut(inNow ? 'out' : 'in');
  $('#tb-switch', el)?.addEventListener('click', () => signInOut('in', { switching: true }));
  $('#tb-sheet', el).onclick = () => go({ view: 'time' });
}
async function signInOut(ev, { switching = false } = {}) {
  const who = await whoAmINow();
  const radius = Number(lists.tsRadius) || TS_DEFAULTS.radius;
  const bz = busy('Finding your location…');
  const fix = await getPosition({ timeout: 12000, maxAge: 0 });
  bz.done();
  const projects = (await db.all('projects')).filter((p) => p.id !== LIB);
  const near = projects.map((p) => ({ p, d: p.loc && fix ? distM(fix, p.loc) : Infinity })).sort((a, b) => a.d - b.d);
  let site = null;
  if (isOperative()) {
    // operatives: only on the site of the works (owner, 29 Nov 2026)
    if (!fix) return toast(`Can't find your location, so you can't sign ${ev} yet. Turn on location for this browser and try again on site.`, 'error');
    site = near.find((x) => onSite(fix, x.p, radius))?.p || null;
    if (!site) {
      const noLoc = projects.filter((p) => !p.loc);
      if (!noLoc.length) return toast(`You need to be on site to sign ${ev}.${near[0] && near[0].d < Infinity ? ` Nearest site: ${near[0].p.site} (${(near[0].d / 1000).toFixed(1)} km).` : ''}`, 'error');
      const r = await dialog({ title: 'Which site are you on?', body: `<p class="small muted">This site has no location saved yet, so where you are now becomes its location.</p><label class="field"><span>Site</span><select name="pid">${noLoc.map((p) => `<option value="${esc(p.id)}">${esc(p.site || 'Site')}</option>`).join('')}</select></label>`, buttons: [{ label: 'Cancel', value: false }, { label: `Sign ${ev}`, value: true, kind: 'primary' }] });
      if (r.value !== true) return;
      site = await db.get('projects', r.data.pid);
      await db.put('projects', { ...site, loc: { lat: fix.lat, lng: fix.lng, acc: fix.acc, at: fix.at, by: who } });
    }
  } else {
    // the owner: from anywhere; say where (admin / office, or a site)
    const other = Object.entries(TS_CATS).filter(([k]) => k !== 'job' && !TS_LEAVE.includes(k));
    const r = ev === 'out' ? { value: true, data: {} } : await dialog({
      title: switching ? 'Switch to…' : 'Sign in',
      body: `<label class="field"><span>What are you doing?</span><select name="what">
          <optgroup label="Other time">${other.map(([k, l]) => `<option value="cat:${k}">${esc(l)}</option>`).join('')}</optgroup>
          <optgroup label="Jobs (sites)">${near.slice(0, 40).map((x) => `<option value="${esc(x.p.id)}" ${fix && onSite(fix, x.p, radius) ? 'selected' : ''}>${esc(x.p.site || 'Site')}${x.d < Infinity ? ` (${x.d < 1000 ? Math.round(x.d) + ' m' : (x.d / 1000).toFixed(1) + ' km'})` : ''}</option>`).join('')}</optgroup>
        </select></label>
        ${fix ? '<label class="check-line"><input type="checkbox" name="setloc"> Save where I am now as this site\'s location (jobs)</label>' : '<p class="small muted">Location not available: signing without it.</p>'}
        <p class="small muted">Annual leave, sick leave and public holidays: Timesheet › Add time or leave.</p>`,
      buttons: [{ label: 'Cancel', value: false }, { label: switching ? 'Switch' : 'Sign in', value: true, kind: 'primary' }],
    });
    if (r.value !== true) return;
    const what = r.data.what || '';
    var cat = what.startsWith('cat:') ? what.slice(4) : what ? 'job' : '';
    site = what && !what.startsWith('cat:') ? await db.get('projects', what) : null;
    if (site && fix && (r.data.setloc || !site.loc)) await db.put('projects', { ...site, loc: { lat: fix.lat, lng: fix.lng, acc: fix.acc, at: fix.at, by: who } });
  }
  const catNow = ev === 'out' ? '' : (typeof cat !== 'undefined' && cat) || (site ? 'job' : 'admin');
  await db.put('settings', { id: 'time-' + db.uid(), kind: 'time', who, role: myRole || 'owner', ev, at: new Date().toISOString(), gps: fix || null, projectId: site?.id || '', site: site?.site || '', cat: catNow, dist: site?.loc && fix ? Math.round(distM(fix, site.loc)) : null });
  toast(ev === 'out' ? 'Signed out' : `${switching ? 'Switched to' : 'Signed in'}: ${catNow === 'job' ? site?.site || 'job' : TS_CATS[catNow]}`);
  drawTimeBar().catch(() => {});
}
// ---------- Timesheet: the owner changes times by hand (owner, 2 Dec 2026: "only me for now") ----------
// Edit a stretch of time (start, end, what it was for), add a missed sign in and out, or delete one. Nothing is thrown
// away: each changed event keeps `edits [{at, by, before}]`, deleted ones are kept with `void`, added ones have `added`,
// and the timesheet shows "Edited (was …)" / "Added by hand" on screen and in the PDF.
async function editSpan(who, day, sp) {
  const me = await whoAmINow();
  if (isOperative() && who !== me) return false; // operatives change only their own times (owner, 2 Dec 2026 roadmap)
  const hhmm = (iso) => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const at = (v) => { const [h, m] = String(v || '').split(':').map(Number); if (!(h >= 0 && h < 24 && m >= 0 && m < 60)) return null; const d = new Date(day.date); d.setHours(h, m, 0, 0); return d.toISOString(); };
  const projects = (await db.all('projects')).filter((p) => p.id !== LIB).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
  const other = Object.entries(TS_CATS).filter(([k]) => k !== 'job' && !TS_LEAVE.includes(k));
  const cur = sp ? (catOf(sp.inEv) === 'job' && sp.inEv.projectId ? sp.inEv.projectId : `cat:${catOf(sp.inEv)}`) : 'cat:admin';
  const isToday = new Date(day.date).toDateString() === new Date().toDateString();
  const endKnown = sp && (sp.outEv || sp.switched);
  const r = await dialog({
    title: sp ? 'Change this time' : 'Add sign in and out',
    body: `<p class="small muted">${esc(day.date.toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'long' }))}${sp?.switched ? '. It ended when you switched, so a new end time also moves the start of the next activity.' : ''}</p>
      <div class="grid2">
        <label class="field"><span>Start</span><input name="start" type="time" required value="${sp ? hhmm(sp.start) : '08:00'}"></label>
        <label class="field"><span>End</span><input name="end" type="time" value="${sp ? (endKnown ? hhmm(sp.end) : '') : '17:00'}"></label>
      </div>
      ${sp && !endKnown ? `<p class="small muted">Not signed out${isToday ? ': leave End empty if you are still on it' : ''}. Type an end time to sign out then.</p>` : ''}
      <label class="field"><span>What was the time for?</span><select name="what">
        <optgroup label="Other time">${other.map(([k, l]) => `<option value="cat:${k}" ${cur === 'cat:' + k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</optgroup>
        <optgroup label="Jobs (sites)">${projects.map((p) => `<option value="${esc(p.id)}" ${cur === p.id ? 'selected' : ''}>${esc(p.site || 'Site')}</option>`).join('')}</optgroup>
      </select></label>
      ${sp?.orig ? `<p class="small muted">${esc(origNote(sp.orig))}</p>` : ''}
      <p class="small muted">Changes are marked on the timesheet and its PDF, with what was recorded first${isOperative() ? ', and the owner sees every change' : ''}.</p>`,
    buttons: [...(sp ? [{ label: 'Delete', value: 'del', kind: 'ghost danger-text' }] : []), { label: 'Cancel', value: false }, { label: sp ? 'Save' : 'Add', value: true, kind: 'primary' }],
  });
  if (!r.value) return false;
  const now = new Date().toISOString();
  const snap = (e) => ({ ev: e.ev, at: e.at, cat: e.cat || '', projectId: e.projectId || '', site: e.site || '' });
  const change = (e, patch) => db.put('settings', { ...e, ...patch, edits: [...(e.edits || []), { at: now, by: me, before: snap(e) }] });
  // this person's live sign ins / outs, in time order
  const evs = (await timeRows()).filter((e) => e.who === who && !e.void && (e.ev === 'in' || e.ev === 'out')).sort((a, b) => a.at.localeCompare(b.at));
  if (r.value === 'del') {
    if (!(await confirmBox('Delete this time?', 'It comes off the timesheet. A record of it is kept.', 'Delete'))) return false;
    const i = evs.findIndex((e) => e.id === sp.inEv.id); const prev = evs[i - 1];
    // the activity before ran into this one (Switch): it now ends here instead of running on
    if (prev && prev.ev === 'in' && new Date(prev.at).toDateString() === new Date(sp.inEv.at).toDateString()) await change(sp.inEv, { ev: 'out' });
    else await change(sp.inEv, { void: true });
    if (sp.outEv) await change(sp.outEv, { void: true });
    toast('Deleted'); return true;
  }
  const start = at(r.data.start); const end = r.data.end ? at(r.data.end) : null;
  if (!start) { toast('Type the start time', 'error'); return false; }
  if (!end && !(sp && !endKnown)) { toast('Type the end time', 'error'); return false; }
  if (end && end <= start) { toast('The end must be after the start', 'error'); return false; }
  const what = r.data.what || '';
  const site = what.startsWith('cat:') ? null : projects.find((p) => p.id === what);
  const tag = { cat: site ? 'job' : what.slice(4) || 'admin', projectId: site?.id || '', site: site?.site || '' };
  if (!sp) {
    // a missed sign in and out: must not overlap time already on that day
    const clash = day.spans.find((x) => start < x.end && end > x.start);
    if (clash) { toast(`That overlaps ${new Date(clash.start).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' })}–${new Date(clash.end).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' })}. Edit that one instead.`, 'error'); return false; }
    const role = evs[0]?.role || 'owner';
    await db.put('settings', { id: 'time-' + db.uid(), kind: 'time', who, role, ev: 'in', at: start, ...tag, gps: null, added: true, addedBy: me, addedAt: now });
    await db.put('settings', { id: 'time-' + db.uid(), kind: 'time', who, role, ev: 'out', at: end, cat: '', projectId: '', site: '', gps: null, added: true, addedBy: me, addedAt: now });
    toast('Added'); return true;
  }
  // keep the order of the day: the new start can't go before the event before it, nor the end past the event after it
  const iIn = evs.findIndex((e) => e.id === sp.inEv.id); const prev = evs[iIn - 1];
  const iEnd = sp.endEv ? evs.findIndex((e) => e.id === sp.endEv.id) : iIn; const next = evs[iEnd + 1];
  const tm2 = (iso) => new Date(iso).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' });
  if (prev && (prev.ev === 'in' ? start <= prev.at : start < prev.at)) { toast(`The start can't be before ${tm2(prev.at)} (the time before it). Change that one first.`, 'error'); return false; }
  if (end && next && end > next.at) { toast(`The end can't be after ${tm2(next.at)} (the next time). Change that one first.`, 'error'); return false; }
  if (end && sp.switched && next && end >= next.at) { toast(`The end must be before ${tm2(next.at)}.`, 'error'); return false; }
  const inPatch = {};
  if (start !== sp.inEv.at) inPatch.at = start;
  if (tag.cat !== catOf(sp.inEv) || tag.projectId !== (sp.inEv.projectId || '')) Object.assign(inPatch, tag);
  if (Object.keys(inPatch).length) await change(sp.inEv, inPatch);
  if (end && sp.endEv && end !== sp.endEv.at) await change(sp.endEv, { at: end });
  if (end && !sp.endEv) await db.put('settings', { id: 'time-' + db.uid(), kind: 'time', who, role: sp.inEv.role || 'owner', ev: 'out', at: end, cat: '', projectId: '', site: '', gps: null, added: true, addedBy: me, addedAt: now });
  toast('Saved'); return true;
}
const weekLabel = (from) => `${from.toLocaleDateString('en-IE', { day: 'numeric', month: 'short' })} – ${new Date(from.getTime() + 6 * 864e5).toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' })}`;
async function sheetFor(who, from) {
  const me = await whoAmINow();
  const ownerName = lists.inspector || 'Owner';
  const mine = (sv) => (sv.startedBy || '') === who || (!isOperative() && who === me && (!sv.startedBy || sv.startedBy === ownerName));
  return weekSheet({ who, events: await timeRows(), projects: await db.all('projects'), plans: await db.all('plans'), from, mine });
}
async function renderTimesheet() {
  const me = await whoAmINow();
  const rows = await timeRows();
  const people = isOperative() ? [me] : [...new Set([me, ...rows.map((e) => e.who)])];
  const who = people.includes(state.tsWho) ? state.tsWho : me;
  const from = state.tsFrom ? new Date(state.tsFrom) : weekStartOf(new Date(), Number(lists.tsWeekStart ?? TS_DEFAULTS.weekStart));
  const sh = await sheetFor(who, from);
  const canEdit = !isOperative() || who === me; // owner: anyone's; operatives: their own (marked, owner sees every change)
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Timesheet</b><small>${esc(who)} · ${esc(weekLabel(from))}</small></div>
    </header>
    <main class="page">
      ${people.length > 1 ? `<label class="field"><span>Person</span><select id="ts-who">${people.map((p) => `<option ${p === who ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></label>` : ''}
      <div class="row-btns"><button type="button" class="btn sm" id="ts-prev">${icon('back')} Week before</button><button type="button" class="btn sm" id="ts-next">Week after</button><button type="button" class="btn sm" id="ts-add">${icon('plus')} Add time or leave</button><button type="button" class="btn sm primary" id="ts-pdf">${icon('report')} PDF</button>${isOperative() ? '' : `<button type="button" class="btn sm" id="ts-drive">${icon('cloud')} Save to Drive</button><button type="button" class="btn sm" id="ts-mail">${icon('mail')} Email timesheets</button>`}</div>
      ${!isOperative() && lists.tsMail?.to ? `<p class="small muted ts-mailline">Emailed ${esc((TS_FREQ[lists.tsMail.freq] || '').toLowerCase())} to <span class="keep-case">${esc(lists.tsMail.to)}</span>${lists.tsMail.lastAt ? ` · last made ready ${esc(fmtDate(lists.tsMail.lastAt.slice(0, 10)))}` : ''}</p>` : ''}
      <div class="ts-tot"><span><b>${hm(sh.signed)}</b><small>Signed in</small></span><span><b>${hm(sh.brk)}</b><small>Breaks</small></span><span><b>${hm(sh.paid)}</b><small>Paid</small></span><span><b>${hm(sh.leave)}</b><small>Leave</small></span><span><b>${hm(sh.svc)}</b><small>On site work</small></span></div>
      <div class="doc-list">${sh.days.map((d, di) => { const t = (x) => new Date(x).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' }); const dur = (a, b) => hm(Math.max(0, Date.parse(b) - Date.parse(a))); return `<div class="doc-row ts-day"><span class="q-main"><b>${esc(d.date.toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'short' }))}</b>
        ${[...d.spans.map((s, si) => [s.start, `<small class="ts-span">${t(s.start)}–${s.outEv || s.switched ? t(s.end) : 'not signed out'} · ${esc(catLabel(s.inEv))} · ${dur(s.start, s.end)}${canEdit ? ` <button type="button" class="link-btn ts-edit" data-d="${di}" data-s="${si}">Edit</button>` : ''}</small>${s.orig ? `<small class="ts-orig">${esc(origNote(s.orig))}</small>` : ''}`]), ...d.work.map((w) => [w.start, `<small>${t(w.start)}–${t(w.end)} · On site work: ${esc(w.site)}${w.drawing ? ' › ' + esc(w.drawing) : ''} · ${dur(w.start, w.end)}</small>`])].sort((a, b) => a[0].localeCompare(b[0])).map((r) => r[1]).join('') || (d.entries.length ? '' : '<small>Not signed in</small>')}
        ${d.entries.map((e) => `<small class="ts-entry">${esc(TS_CATS[e.cat] || 'Other')} · ${hm((Number(e.mins) || 0) * 60000)} (added)${e.note ? ' · ' + esc(e.note) : ''} <button type="button" class="link-btn ts-del" data-id="${esc(e.id)}">Remove</button></small>`).join('')}
        ${d.brk ? `<small>Break · − ${hm(d.brk)}</small>` : ''}
        ${canEdit ? `<small><button type="button" class="link-btn ts-addspan" data-d="${di}">+ Add sign in and out</button></small>` : ''}
        ${d.signed || d.leave ? `<small class="ts-daytot">Day total: ${[d.signed ? `Signed ${hm(d.signed)}` : '', d.brk ? `Breaks ${hm(d.brk)}` : '', d.signed ? `Paid ${hm(d.paid)}` : '', d.leave ? `Leave ${hm(d.leave)}` : ''].filter(Boolean).join(' · ')}${d.svc ? ` · On site work ${hm(d.svc)}` : ''}</small>` : ''}</span></div>`; }).join('')}</div>
      ${Object.keys(sh.cats).length ? `<h2 class="h2">Time by activity</h2><div class="doc-list ts-cats">${Object.keys(TS_CATS).filter((k) => sh.cats[k]).map((k) => `<div class="doc-row"><span class="q-main"><b>${esc(TS_CATS[k])}</b></span><span class="ts-h">${hm(sh.cats[k])}</span></div>`).join('')}</div>` : ''}
      <p class="small muted">Each stretch of time shows what it was: a job, admin, office, travel and so on (Sign in, then Switch when you change).${canEdit ? ' Edit changes the times or what the time was for; anything changed by hand is marked, with what was recorded first.' : ''} On site work comes from the services you start on drawings. A PDF of each finished week is made automatically${isOperative() ? '' : ' and saved in My files › Timesheets and in Google Drive › 01 COMPANY &amp; ADMIN › TIMESHEETS (FROM THE APP)'}. ${esc(TS_NOTE)}</p>
    </main>`;
  $('#back').onclick = back;
  $('#ts-who')?.addEventListener('change', (e) => { state.tsWho = e.target.value; renderTimesheet(); });
  $('#ts-prev').onclick = () => { state.tsFrom = new Date(from.getTime() - 7 * 864e5).toISOString(); renderTimesheet(); };
  $('#ts-next').onclick = () => { state.tsFrom = new Date(from.getTime() + 7 * 864e5).toISOString(); renderTimesheet(); };
  $('#ts-add').onclick = async () => {
    const r = await dialog({
      title: 'Add time or leave',
      body: `${people.length > 1 ? `<label class="field"><span>Person</span><select name="who">${people.map((p) => `<option ${p === who ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></label>` : ''}
        <label class="field"><span>What</span><select name="cat">${Object.entries(TS_CATS).filter(([k]) => k !== 'job').map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></label>
        <label class="field"><span>Date</span><input name="date" type="date" value="${esc(today())}" required></label>
        <label class="field"><span>Hours</span><input name="hours" inputmode="decimal" value="8" required></label>
        <label class="field"><span>Note</span><input name="note" autocomplete="off" placeholder="e.g. NCT, toolbox talk, client meeting"></label>
        <p class="small muted">For time you weren't signed in for. Annual leave, sick leave and public holidays show as Leave, not work.</p>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Add', value: true, kind: 'primary' }],
    });
    if (r.value !== true) return;
    const mins = Math.round(Number(String(r.data.hours || '').replace(',', '.')) * 60);
    if (!(mins > 0) || !r.data.date) return toast('Type the date and the hours', 'error');
    await db.put('settings', { id: 'time-' + db.uid(), kind: 'time', ev: 'entry', who: r.data.who || who, role: myRole || 'owner', cat: r.data.cat, date: r.data.date, mins, note: r.data.note || '', at: `${r.data.date}T12:00:00.000Z`, addedBy: me });
    toast(`${TS_CATS[r.data.cat]} added`);
    renderTimesheet();
  };
  $$('.ts-edit').forEach((b) => (b.onclick = async () => { if (await editSpan(who, sh.days[+b.dataset.d], sh.days[+b.dataset.d].spans[+b.dataset.s])) renderTimesheet(); }));
  $$('.ts-addspan').forEach((b) => (b.onclick = async () => { if (await editSpan(who, sh.days[+b.dataset.d], null)) renderTimesheet(); }));
  $$('.ts-del').forEach((b) => (b.onclick = async () => {
    if (!(await confirmBox('Remove this time?', 'It comes off the timesheet.', 'Remove'))) return;
    await db.remove('settings', b.dataset.id);
    renderTimesheet();
  }));
  $('#ts-mail')?.addEventListener('click', async () => { await tsMailSettings(); renderTimesheet(); });
  $('#ts-drive')?.addEventListener('click', async () => {
    const bz = busy('Making the timesheet…');
    try {
      const blob = await timesheetPdf(sh, { jsPDF: await loadJsPdfLib(), capsPdf });
      const name = `Timesheet ${who} week ${from.toISOString().slice(0, 10)}.pdf`;
      bz.update('Saving to Google Drive…');
      const r = await fileToDrive(blob, name, TS_DRIVE_FOLDER);
      bz.done();
      if (!r.unavailable) return toast('Saved in Google Drive › 01 COMPANY & ADMIN › TIMESHEETS (FROM THE APP)');
      // on the web address: hand it to the phone's share sheet (pick Drive)
      const file = new File([blob], name, { type: 'application/pdf' });
      if (canShareFile(file)) await navigator.share({ files: [file], title: name }).catch(() => {});
      else { await saveFile(name, blob); toast('Saved on this device. Upload it to Drive › 01 COMPANY & ADMIN › TIMESHEETS (FROM THE APP)'); }
    } catch (err) { bz.done(); toast(err.message, 'error'); }
  });
  $('#ts-pdf').onclick = async () => {
    const bz = busy('Making the timesheet…');
    try { const blob = await timesheetPdf(sh, { jsPDF: await loadJsPdfLib(), capsPdf }); bz.done(); await saveFile(`Timesheet ${who} ${from.toISOString().slice(0, 10)}.pdf`, blob); }
    catch (err) { bz.done(); toast(err.message, 'error'); }
  };
}
// each finished week, one PDF per person, saved in My files › Timesheets (owner's devices only)
// the three short guides in My files › App guides, made again whenever the guide changes (owner's device only)
async function autoGuides(force = false) {
  if (isOperative() || (!force && lists.appGuidesRev === GUIDE_REV)) return;
  const old = (await projectFiles(LIB)).filter((f) => f.appGuide);
  for (const [k, a] of Object.entries(AUDIENCES)) {
    const blob = await guidePdf(k);
    await addBlob(LIB, blob, `FSCF Ireland Ltd app guide - ${a.file} - rev ${GUIDE_REV}.pdf`, 'App guides', { appGuide: k, guideRev: GUIDE_REV });
  }
  for (const f of old) await db.remove('files', f.id);
  await saveLists({ appGuidesRev: GUIDE_REV });
}
// ---------- Timesheets by email (owner, 12 Dec 2026: "enter the email addresses that it goes to in the app and the
// frequency"). The app never sends email by itself: when a period is finished it makes the email ready with every
// person's timesheet PDF attached (a Gmail draft inside the Claude app, or the phone's share sheet on the web address),
// for the owner to check and send. lists.tsMail = { to: 'a@b, c@d', freq: 'week' | 'fortnight' | 'month', anchor, lastKey, lastAt }
const TS_FREQ = { week: 'Every week', fortnight: 'Every 2 weeks', month: 'Every month' };
const dayIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// the last finished period: { key, label, weeks: [Monday dates] } or null
function tsMailPeriod(cfg = lists.tsMail || {}, now = new Date()) {
  const ws = Number(lists.tsWeekStart ?? TS_DEFAULTS.weekStart);
  const thisWeek = weekStartOf(now, ws);
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; }; // calendar days (safe over clock changes)
  const fmtD = (d) => d.toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' });
  if (cfg.freq === 'month') {
    const m0 = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const m1 = new Date(now.getFullYear(), now.getMonth(), 1);
    const weeks = [];
    for (let d = weekStartOf(m0, ws); d < m1; d = add(d, 7)) weeks.push(d);
    return { key: dayIso(m0).slice(0, 7), label: m0.toLocaleDateString('en-IE', { month: 'long', year: 'numeric' }), weeks };
  }
  if (cfg.freq === 'fortnight') {
    const anchor = weekStartOf(new Date((cfg.anchor || dayIso(thisWeek)) + 'T12:00:00'), ws);
    const wk = Math.round((thisWeek - anchor) / (7 * 864e5));
    const n = Math.floor(wk / 2);
    if (n < 1) return null;
    const end = add(anchor, n * 14);
    const a = add(end, -14); const b = add(end, -7);
    return { key: dayIso(a), label: `${fmtD(a)} – ${fmtD(add(end, -1))}`, weeks: [a, b] };
  }
  const a = add(thisWeek, -7);
  return { key: dayIso(a), label: `week of ${fmtD(a)}`, weeks: [a] };
}
// every person's timesheet PDF for the weeks of a period
async function tsMailFiles(per) {
  const rows = await timeRows();
  const me = await whoAmINow();
  const people = [...new Set([me, ...rows.map((e) => e.who)])].filter(Boolean);
  const files = [];
  for (const who of people) for (const w of per.weeks) {
    const sh = await sheetFor(who, w);
    if (!sh.signed && !sh.svc && !sh.leave) continue;
    const blob = await timesheetPdf(sh, { jsPDF: await loadJsPdfLib(), capsPdf });
    files.push({ blob, name: `Timesheet ${who} week ${dayIso(w)}.pdf`, type: 'application/pdf', who });
  }
  return files;
}
// make the email ready (draft / share), then mark the period as done
async function tsMailSend(per, { quiet = false } = {}) {
  const cfg = lists.tsMail || {};
  const to = emailList(cfg.to || '');
  if (!to.length) { if (!quiet) toast('Add the email addresses first (Timesheet › Email timesheets)', 'error'); return false; }
  const bz = busy('Making the timesheets…');
  let files;
  try { files = await tsMailFiles(per); } catch (err) { bz.done(); toast(err.message, 'error'); return false; }
  bz.done();
  if (!files.length) { if (!quiet) toast(`No time recorded for ${per.label}`); await saveLists({ tsMail: { ...cfg, lastKey: per.key, lastAt: new Date().toISOString() } }); return false; }
  const people = [...new Set(files.map((f) => f.who))];
  const subject = `FSCF Ireland Ltd timesheets – ${per.label}`;
  const body = ['Hi,', '', `Please find attached the FSCF Ireland Ltd timesheets for ${per.label} (${people.join(', ')}).`, '', 'Kind regards,', 'Mark Crosby', 'FSCF Ireland Ltd'].join('\n');
  const conn = await connectorStatus();
  const canDraft = !!conn.mcp && conn.gmail === 'ok';
  const fileObjs = files.map((f) => new File([f.blob], f.name, { type: 'application/pdf' }));
  const canShare = fileObjs.length && canShareFile(fileObjs[0]) && (!navigator.canShare || navigator.canShare({ files: fileObjs }));
  const r = await dialog({
    title: 'Timesheets ready to send',
    body: `<p><b>${esc(per.label)}</b>: ${files.length} timesheet${files.length === 1 ? '' : 's'} (${esc(people.join(', '))}).</p>
      <p class="small">To: <b class="keep-case">${esc(to.join(', '))}</b></p>
      <p class="small muted">${canDraft ? 'Make a Gmail draft with the PDFs attached, then check it and press Send in Gmail.' : canShare ? 'Share opens your phone\'s share menu: pick Gmail and the PDFs go in as attachments (fill in the To line if Gmail doesn\'t).' : 'Save the PDFs, then attach them to an email.'} The app never sends email by itself.</p>`,
    buttons: [{ label: 'Later', value: false }, ...(canDraft ? [{ label: 'Make Gmail draft', value: 'draft', kind: 'primary' }] : canShare ? [{ label: 'Share', value: 'share', kind: 'primary' }] : [{ label: 'Save PDFs', value: 'save', kind: 'primary' }])],
  });
  if (!r.value) return false;
  try {
    if (r.value === 'draft') {
      const bz2 = busy('Making a Gmail draft…');
      try {
        const lt = await conn.mcp.listTools().catch(() => null);
        const d = await gmailDraft(conn.mcp, { to, subject, body, files: lt?.fileArgs === false ? null : files });
        bz2.done();
        await dialog({ title: 'Draft in Gmail', body: `<p>The timesheets email is in your Gmail Drafts with ${files.length} PDF${files.length === 1 ? '' : 's'} attached. Check it and press Send.</p>${d.link ? `<p><a href="${esc(d.link)}" target="_blank" rel="noopener">Open the draft</a></p>` : ''}` });
      } catch (err) { bz2.done(); await dialog({ title: 'No draft made', body: `<p>${esc(connectorError(err, CONNECTORS.GMAIL))}</p>` }); return false; }
    } else if (r.value === 'share') {
      try { await navigator.clipboard.writeText(to.join(', ')); } catch { /* clipboard not allowed */ }
      await navigator.share({ files: fileObjs, title: subject, text: body });
      toast('Addresses copied: paste them into the To line if they are not filled in');
    } else {
      for (const f of files) await saveFile(f.name, f.blob);
    }
  } catch (err) { if (err?.name !== 'AbortError') toast(err.message, 'error'); return false; }
  await saveLists({ tsMail: { ...cfg, lastKey: per.key, lastAt: new Date().toISOString() } });
  return true;
}
// on opening (owner's devices): offer the email once a period is finished
async function tsMailDue() {
  const cfg = lists.tsMail || {};
  if (isOperative() || !emailList(cfg.to || '').length || !TS_FREQ[cfg.freq]) return;
  const per = tsMailPeriod(cfg);
  if (!per || cfg.lastKey === per.key || (cfg.since && per.key < cfg.since)) return;
  if (document.querySelector('.modal-wrap')) return;
  await tsMailSend(per, { quiet: true });
}
async function tsMailSettings() {
  const cfg = lists.tsMail || {};
  const r = await dialog({
    title: 'Email timesheets',
    body: `<p class="small muted">When each period ends, the app makes an email with every person's timesheet PDF attached, ready for you to check and send (a Gmail draft inside the Claude app, or your phone's share menu). It never sends email by itself.</p>
      <label class="field"><span>Send to (email addresses, separated by commas)</span><input name="to" type="text" inputmode="email" autocomplete="off" class="keep-case" value="${esc(cfg.to || '')}" placeholder="you@example.ie, accountant@example.ie"></label>
      <label class="field"><span>How often</span><select name="freq">${Object.entries(TS_FREQ).map(([k, l]) => `<option value="${k}" ${k === (cfg.freq || 'week') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select><small class="muted">Weeks start on Monday. Every 2 weeks counts from this week; every month = the weeks of the month before.</small></label>
      ${cfg.lastAt ? `<p class="small muted">Last made ready: ${esc(fmtDate(cfg.lastAt.slice(0, 10)))} (${esc(cfg.lastKey || '')}).</p>` : ''}`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Save and send the last period now', value: 'now' }, { label: 'Save', value: true, kind: 'primary' }],
  });
  if (!r.value) return;
  const to = emailList(r.data.to || '');
  const bad = String(r.data.to || '').split(/[,;\s]+/).filter((x) => x && !to.includes(x.toLowerCase()));
  if (bad.length) return toast(`Not an email address: ${bad.join(', ')}`, 'error');
  const freq = r.data.freq || 'week';
  const next = { ...cfg, to: to.join(', '), freq, anchor: freq === cfg.freq && cfg.anchor ? cfg.anchor : dayIso(weekStartOf(new Date(), Number(lists.tsWeekStart ?? TS_DEFAULTS.weekStart))) };
  // a new set-up starts with the next finished period, unless "send now"
  if (!cfg.to || freq !== cfg.freq) { const p = tsMailPeriod(next); next.lastKey = p ? p.key : ''; }
  await saveLists({ tsMail: next });
  toast(to.length ? `Timesheets: ${TS_FREQ[freq].toLowerCase()} to ${to.join(', ')}` : 'Timesheet emails turned off');
  if (r.value === 'now' && to.length) { const p = tsMailPeriod(next) || tsMailPeriod({ ...next, freq: 'week' }); if (p) await tsMailSend(p); }
}

// Saturday reminder (owner, 7 Dec 2026): opened on a Saturday, if any working day of this week (Mon–Fri) has no time
// at all (no sign-in, no added time, no leave, no service), say which days, once that day. Counts only days up to
// today. "Not filled in" = a day with nothing recorded (FSCF practice, source to be confirmed).
async function tsSaturday(force = false) {
  const now = new Date();
  if (!force && now.getDay() !== 6) return null;
  const day = today();
  if (!force && lists.tsRemindDay === day) return null;
  const ws = Number(lists.tsWeekStart ?? TS_DEFAULTS.weekStart);
  const sh = await sheetFor(await whoAmINow(), weekStartOf(now, ws));
  const empty = sh.days.filter((d) => d.date.getDay() >= 1 && d.date.getDay() <= 5 && d.date <= now && !d.signed && !d.leave && !d.svc);
  if (!force) await saveLists({ tsRemindDay: day });
  if (!empty.length) return [];
  const names = empty.map((d) => d.date.toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'short' }));
  const r = await dialog({
    title: 'Timesheet not filled in',
    body: `<p>This week has no time recorded for:</p><ul class="ts-miss">${names.map((x) => `<li><b>${esc(x)}</b></li>`).join('')}</ul><p class="small muted">Add the time you worked (Timesheet › Add time or leave${isOperative() ? '' : ', or + Add sign in and out'}), or the leave you took, before the week's timesheet is made. A day with nothing recorded counts as not filled in (FSCF practice, source to be confirmed).</p>`,
    buttons: [{ label: 'Later', value: false }, { label: 'Open timesheet', value: true, kind: 'primary' }],
  });
  if (r.value) go({ view: 'time' });
  return empty;
}
async function autoTimesheets() {
  if (isOperative()) return;
  const ws = Number(lists.tsWeekStart ?? TS_DEFAULTS.weekStart);
  const lastWeek = new Date(weekStartOf(new Date(), ws).getTime() - 7 * 864e5);
  const key = lastWeek.toISOString().slice(0, 10);
  const rows = await timeRows();
  const me = await whoAmINow();
  const people = [...new Set([me, ...rows.map((e) => e.who)])];
  const done = { ...(lists.tsDoneBy || {}) }; // per person, so times that arrive later by sync still get their PDF
  let made = 0;
  for (const who of people) {
    if ((done[who] || '') >= key) continue;
    const sh = await sheetFor(who, lastWeek);
    if (!sh.signed && !sh.svc) continue;
    const blob = await timesheetPdf(sh, { jsPDF: await loadJsPdfLib(), capsPdf });
    await addBlob(LIB, blob, `Timesheet ${who} week ${key}.pdf`, 'Timesheets', { timesheet: key });
    done[who] = key;
    made++;
  }
  if (made) await saveLists({ tsDoneBy: done });
  const sent = await timesheetsToDrive().catch(() => 0);
  if (made) toast(`${made} timesheet${made === 1 ? '' : 's'} for last week saved in My files › Timesheets${sent ? ' and Google Drive' : ''}`);
}
// owner, 30 Nov 2026: timesheets saved in the app AND in Drive › 01 COMPANY & ADMIN › TIMESHEETS (FROM THE APP)
const TS_DRIVE_FOLDER = '18a7qUmf4Bf99KHGBEqI9gjI9NdCSDtIM';
async function timesheetsToDrive() {
  const todo = (await db.all('files')).filter((f) => f.projectId === LIB && f.timesheet && !f.driveId && f.blob);
  let n = 0;
  for (const f of todo) {
    const r = await fileToDrive(f.blob, f.name, TS_DRIVE_FOLDER);
    if (r.unavailable) break; // not inside the Claude app: try again next time
    await db.put('files', { ...(await db.get('files', f.id)), driveId: r.id || 'sent', driveAt: new Date().toISOString() });
    n++;
  }
  return n;
}

// ---------- Voice notes (owner, 1 Dec 2026, "like Plaud"): dictate, tidy with Claude, edit later, PDF (notes.js) ----------
// Google Maps directions to a site: its saved location, else its address (owner, 1 Dec 2026)
function mapsDirections(p) {
  const dest = p.loc ? `${p.loc.lat},${p.loc.lng}` : `${(p.address || '').trim() || p.site}, Ireland`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
}
// ---------- Map of all sites (owner roadmap, 1 Dec 2026) ----------
// Every site with a saved location as a pin (red = doors overdue for inspection, copper = the rest). Locations come from
// sign-ins on site, "Save my position as the site location", or the owner placing the site on the map here.
let siteMapApi = null;
async function renderSiteMap() {
  const projects = (await db.all('projects')).filter((p) => p.id !== LIB).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
  const doors = await db.all('doors');
  const t0 = today();
  const over = new Set(doors.filter((d) => d.nextDue && d.nextDue < t0).map((d) => d.projectId));
  const withLoc = projects.filter((p) => p.loc && isFinite(p.loc.lat) && isFinite(p.loc.lng));
  const noLoc = projects.filter((p) => !withLoc.includes(p));
  const canSet = !isOperative();
  app.innerHTML = `
    <header class="bar"><button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button><div class="bar-title"><b>Map of sites</b><small>${withLoc.length} on the map${noLoc.length ? ` · ${noLoc.length} without a location` : ''}</small></div></header>
    <main class="page">
      <div id="smap-place" class="smap-place" hidden></div>
      <div id="smap" class="smap-box"></div>
      <p class="small muted smap-key"><span class="smap-k" style="--pc:#c0392b"></span> Doors overdue for inspection <span class="smap-k" style="--pc:#c2672c"></span> Other sites. Tap a pin for the site.</p>
      <div id="smap-card"></div>
      ${noLoc.length ? `<details class="fold" ${withLoc.length ? '' : 'open'}><summary><b>Sites without a location</b> <span class="muted">${noLoc.length}</span></summary>
        <p class="small muted">A site gets its location from the first sign-in on site, or ${canSet ? 'tap Place on map and then tap the map where the site is' : 'the owner places it on the map'}.</p>
        <div class="doc-list">${noLoc.map((p) => `<div class="doc-row"><span class="q-main"><b>${esc(p.site || 'Untitled site')}</b><small>${esc([p.client, p.address].filter(Boolean).join(' · ') || 'No address')}</small></span>${canSet ? `<button type="button" class="btn sm smap-set" data-id="${esc(p.id)}">${icon('pin')} Place on map</button>` : ''}</div>`).join('')}</div></details>` : ''}
    </main>`;
  $('#back').onclick = () => history.back();
  let placing = null;
  const card = (p) => {
    const box = $('#smap-card');
    if (!p) { box.innerHTML = ''; return; }
    const n = doors.filter((d) => d.projectId === p.id).length;
    box.innerHTML = `<div class="card smap-cardin"><b>${p.important ? FLAME : ''}${esc(p.site || 'Untitled site')}</b>
      <small class="muted">${esc([p.client, p.address].filter(Boolean).join(' · '))}</small>
      <small>${n} door${n === 1 ? '' : 's'}${over.has(p.id) ? ' · <b class="smap-over">doors overdue</b>' : ''}${p.loc?.at ? ` · location saved ${esc(fmtDate(String(p.loc.at).slice(0, 10)))}` : ''}</small>
      <div class="row-btns"><button type="button" class="btn sm primary" id="smap-open">Open site</button><button type="button" class="btn sm" id="smap-dir">${icon('pin')} Directions</button>${canSet ? '<button type="button" class="btn sm" id="smap-move">Move pin</button>' : ''}</div></div>`;
    $('#smap-open').onclick = () => go({ view: 'project', projectId: p.id, tab: 'plans' });
    $('#smap-dir').onclick = () => window.open(mapsDirections(p), '_blank', 'noopener');
    if ($('#smap-move')) $('#smap-move').onclick = () => startPlace(p);
  };
  const points = () => withLoc.map((p) => ({ id: p.id, lat: p.loc.lat, lng: p.loc.lng, label: p.site || 'Site', color: over.has(p.id) ? '#c0392b' : '#c2672c' }));
  function startPlace(p) {
    placing = p;
    const bar = $('#smap-place');
    bar.hidden = false;
    bar.innerHTML = `<span>Tap the map where <b>${esc(p.site || 'the site')}</b> is</span><button type="button" class="btn sm" id="smap-here">Use where I am</button><button type="button" class="btn sm ghost" id="smap-cancel">Cancel</button>`;
    $('#smap-cancel').onclick = () => { placing = null; bar.hidden = true; };
    $('#smap-here').onclick = async () => { const fix = await getPosition(); if (!fix) { toast(geoError() || 'Location not found', 'error'); return; } await savePlace(fix); };
    $('#smap').scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  async function savePlace(pt) {
    const p = placing; if (!p) return;
    const cur = await db.get('projects', p.id);
    await db.put('projects', { ...cur, loc: { lat: Math.round(pt.lat * 1e6) / 1e6, lng: Math.round(pt.lng * 1e6) / 1e6, acc: pt.acc || null, at: new Date().toISOString(), by: await whoAmINow(), how: pt.acc ? 'gps' : 'map' } });
    placing = null;
    toast(`Location saved: ${p.site || 'site'}`);
    renderSiteMap();
  }
  siteMapApi?.destroy();
  siteMapApi = mountMap($('#smap'), {
    points: points(),
    onPin: (id) => card(projects.find((p) => p.id === id)),
    onTap: (pt) => { if (placing) savePlace(pt); else card(null); },
  });
  $$('.smap-set').forEach((b) => (b.onclick = () => startPlace(projects.find((p) => p.id === b.dataset.id))));
}
const noteRows = async () => (await db.all('settings')).filter((x) => x.kind === 'note').sort((a, b) => (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || ''));
async function renderNotes() {
  const notes = await noteRows();
  app.innerHTML = `
    <header class="bar"><button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button><div class="bar-title"><b>Voice notes</b><small>Dictate · tidy · PDF</small></div></header>
    <main class="page">
      <button type="button" class="btn primary" id="nt-new">${icon('plus')} New voice note</button>
      <p class="small muted">Tap the microphone in the note box and talk. Tidy up turns it into a clear note with headings and actions. You can open a note any time and add to it.</p>
      <div class="doc-list">${notes.map((n) => `<button type="button" class="doc-row nt-row" data-id="${esc(n.id)}"><span class="q-main"><b>${esc(n.tidy?.title || n.title || 'Note')}</b><small>${esc(new Date(n.updatedAt || n.createdAt).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' }))}${n.where ? ' · ' + esc(n.where) : ''}${n.tidy ? ' · tidied' : ''}</small></span>${icon('down')}</button>`).join('') || '<p class="muted small">No notes yet.</p>'}</div>
    </main>`;
  $('#back').onclick = back;
  $('#nt-new').onclick = () => go({ view: 'note', noteId: '' });
  $$('.nt-row').forEach((b) => (b.onclick = () => go({ view: 'note', noteId: b.dataset.id })));
}
async function renderNote() {
  let note = state.noteId ? await db.get('settings', state.noteId) : null;
  const projects = (await db.all('projects')).filter((p) => p.id !== LIB).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
  const tidyHtml = (t) => t ? `<div class="nt-tidy">${t.summary ? `<p>${esc(t.summary)}</p>` : ''}${(t.sections || []).map((x) => `<h3 class="h3">${esc(x.heading)}</h3><ul>${(x.points || []).map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>`).join('')}${t.actions?.length ? `<h3 class="h3">Actions</h3><ul>${t.actions.map((a) => `<li>${esc(a.text)}${a.who ? ` <small>· ${esc(a.who)}</small>` : ''}${a.when ? ` <small>· ${esc(a.when)}</small>` : ''}</li>`).join('')}</ul>` : ''}</div>` : '';
  app.innerHTML = `
    <header class="bar"><button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button><div class="bar-title"><b>${note ? 'Voice note' : 'New voice note'}</b><small id="nt-saved">${note ? 'Saved' : 'Not saved yet'}</small></div>${note ? `<span class="bar-btns"><button class="icon-btn" id="nt-del" aria-label="Delete note">${icon('trash')}</button></span>` : ''}</header>
    <main class="page nt-page">
      <label class="field"><span>Title</span><input id="nt-title" value="${esc(note?.title || '')}" placeholder="e.g. Kells site meeting" autocomplete="off"></label>
      <label class="field"><span>Date of the note</span><input id="nt-date" type="date" value="${esc(note?.date || (note?.createdAt || new Date().toISOString()).slice(0, 10))}"></label>
      <label class="field"><span>Site (optional)</span><select id="nt-site"><option value="">Not for a site</option>${projects.map((p) => `<option value="${esc(p.id)}" ${note?.projectId === p.id ? 'selected' : ''}>${esc(p.site || p.client || 'Site')}</option>`).join('')}</select></label>
      <label class="field"><span>Note <small class="muted">tap in the box, then the microphone, and talk</small></span><textarea id="nt-raw" rows="12" placeholder="Talk or type…">${esc(note?.raw || '')}</textarea></label>
      <div class="row-btns nt-btns">
        <button type="button" class="btn" id="nt-tidy">${icon('spark')} Tidy up</button>
        <button type="button" class="btn primary" id="nt-pdf">${icon('report')} PDF</button>
      </div>
      <p class="cost-note">${icon('spark')} <span><b>Tidy up uses Claude: cost will be charged to your account.</b> It only re-arranges what you said; nothing is added. ${lists.aiKey ? '' : 'Set up the key in Settings › Drawing reader first.'}</span></p>
      ${note?.tidy ? `<h2 class="h2">Tidied note${note.tidyStale ? ' <small class="warn-text">(added to since: tap Tidy up again)</small>' : ''}</h2>${tidyHtml(note.tidy)}` : ''}
      ${note?.versions?.length ? `<details class="nt-vers"><summary class="muted small">Earlier versions (${note.versions.length})</summary>${note.versions.slice().reverse().map((v) => `<div class="nt-ver"><small class="muted">${esc(new Date(v.at).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' }))}</small><p class="small">${esc(v.raw || '')}</p></div>`).join('')}</details>` : ''}
    </main>`;
  $('#back').onclick = async () => { await save(); back(); };
  let timer = null;
  const save = async (extra = {}) => {
    clearTimeout(timer);
    const title = $('#nt-title')?.value.trim() || ''; const raw = $('#nt-raw')?.value || ''; const pid = $('#nt-site')?.value || ''; const date = $('#nt-date')?.value || '';
    if (!note && !title && !raw.trim()) return null;
    const p = projects.find((x) => x.id === pid);
    const now = new Date().toISOString();
    if (!note) note = { id: 'note-' + db.uid(), kind: 'note', createdAt: now, versions: [] };
    const changed = (note.raw || '') !== raw;
    // keep what the note said before each change (one version per hour of editing)
    let versions = note.versions || [];
    if (changed && note.raw && (!versions.length || Date.parse(now) - Date.parse(versions[versions.length - 1].at) > 36e5)) versions = [...versions, { at: note.updatedAt || note.createdAt, raw: note.raw, tidy: note.tidy || null }].slice(-30);
    note = await db.put('settings', { ...note, title, raw, date, projectId: pid, where: p ? p.site || '' : '', versions, tidyStale: note.tidy && changed ? true : note.tidyStale, ...extra });
    if (state.noteId !== note.id) state.noteId = note.id;
    const sv = $('#nt-saved'); if (sv) sv.textContent = 'Saved';
    return note;
  };
  ['#nt-title', '#nt-raw'].forEach((q) => $(q).addEventListener('input', () => { $('#nt-saved').textContent = 'Saving…'; clearTimeout(timer); timer = setTimeout(save, 800); }));
  $('#nt-site').onchange = () => save();
  $('#nt-date').onchange = () => save();
  $('#nt-del')?.addEventListener('click', async () => {
    if (!(await confirmBox('Delete this note?', 'The note and its earlier versions are deleted. PDFs already made stay in Files.'))) return;
    await db.remove('settings', note.id); back();
  });
  $('#nt-tidy').onclick = async () => {
    const n = await save();
    if (!n?.raw?.trim()) return toast('Say or type the note first', 'error');
    if (!lists.aiKey) return noKeyDialog();
    const bz = busy('Tidying the note…');
    try {
      const t = await tidyNote(lists.aiKey, n.raw, n.where ? `Site: ${n.where}` : '');
      const { cost, ...tidy } = t;
      await save({ tidy, tidyStale: false, tidyAt: new Date().toISOString(), title: n.title || tidy.title || '' });
      bz.done();
      toast(priced() ? `Tidied (cost about $${cost.toFixed(3)})` : 'Tidied');
      renderNote();
    } catch (err) { bz.done(); toast('Could not tidy the note: ' + (err.message || err), 'error'); }
  };
  $('#nt-pdf').onclick = async () => {
    const n = await save();
    if (!n) return toast('Say or type the note first', 'error');
    const bz = busy('Making the PDF…');
    try {
      const blob = await notePdf(n);
      const name = `Note ${(n.tidy?.title || n.title || 'note').replace(/[\\/:*?"<>|]+/g, '-')} ${new Date().toISOString().slice(0, 10)}.pdf`;
      if (n.fileId) { const old = await db.get('files', n.fileId); if (old) await db.remove('files', n.fileId); }
      const f = await addBlob(n.projectId || LIB, blob, name, 'Notes', { noteId: n.id });
      await save({ fileId: f.id });
      bz.done();
      toast(`PDF saved in ${n.projectId ? 'the site\'s' : 'My'} Files › Notes`);
      openFile(f).catch(() => {});
    } catch (err) { bz.done(); toast(err.message, 'error'); }
  };
  if (!note) setTimeout(() => $('#nt-raw')?.focus(), 100);
}

// ---------- Customer portal (roadmap 5; supabase/portal.sql) ----------
// A customer signs in on the web address and sees only their shared sites: doors, results, defects with their remedial
// wording, and the reports / certificates / RAMS on those sites. Never prices. Every sign-in, view and download is logged.
let portalCache = null;
let portalLogged = false;
// ---------- sign-in page (web address) and "no access yet" page ----------
async function needsGate() {
  // inside the Claude app the link itself is private to the owner; on the web address everyone must sign in
  if (window.claude || !/^https?:$/.test(location.protocol) || /localhost|127\.0\.0\.1/.test(location.hostname) && !/[?&]gate=1/.test(location.search)) return false;
  return true;
}
async function renderGate(st) {
  const signed = !!st.user;
  app.innerHTML = `<header class="bar themed"><div class="brand"><span class="brand-mark">${icon('shield')}</span><div class="brand-txt"><b>FSCF Ireland Ltd</b><small>${signed ? esc(st.user.email || '') : 'Sign in'}</small></div></div></header>
    <main class="page gate-page">${signed ? `
      <div class="panel"><h2 class="h2">Your account is not set up yet</h2>
        <p>You are signed in as <b class="keep-case">${esc(st.user.email || '')}</b>, but FSCF Ireland Ltd has not given this account access yet.</p>
        <p class="muted small">If you are a customer, FSCF Ireland Ltd will share your sites with you and you will see them here the next time you open this page. Nothing else is shown until then.</p>
        <div class="row-btns"><button type="button" class="btn primary" id="gt-again">Check again</button><button type="button" class="btn" id="gt-out">Sign out</button></div></div>` : `
      <div class="panel"><h2 class="h2">Sign in</h2>
        <label class="field"><span>Email</span><input id="gt-email" type="email" autocomplete="username" value="${esc(lists.syncEmail || '')}"></label>
        <label class="field"><span>Password</span><input id="gt-pass" type="password" autocomplete="current-password"></label>
        <div class="row-btns"><button type="button" class="btn primary" id="gt-in">Sign in</button><button type="button" class="btn" id="gt-new">Create account</button></div>
        <p class="muted small">First time: tap Create account, open the confirmation email and tap the link in it, then come back and sign in.</p></div>
      `}
    </main>`;
  const done = async (role) => { myRole = role || null; document.body.classList.remove('is-portal'); mountedKey = null; if (role && role !== 'customer') { await runSync(true).catch(() => {}); } render(); };
  $('#gt-again')?.addEventListener('click', async () => { const bz = busy('Checking…'); try { const role = await sync.whoAmI(); bz.done(); if (!role) toast('No access yet'); done(role); } catch (err) { bz.done(); toast(err.message, 'error'); } });
  $('#gt-out')?.addEventListener('click', async () => { await sync.signOut(); myRole = null; portalCache = null; render(); });
  $('#gt-in')?.addEventListener('click', async () => {
    const email = $('#gt-email').value.trim(); const pass = $('#gt-pass').value;
    if (!email || !pass) return toast('Enter your email and password', 'error');
    const bz = busy('Signing in…');
    try { const role = await sync.signIn(email, pass); await saveLists({ syncEmail: email }); bz.done(); done(role); }
    catch (err) { bz.done(); toast('Sign in failed: ' + err.message, 'error'); }
  });
  $('#gt-new')?.addEventListener('click', async () => {
    const email = $('#gt-email').value.trim(); const pass = $('#gt-pass').value;
    if (!email || pass.length < 8) return toast('Enter your email and a password of at least 8 characters', 'error');
    const bz = busy('Creating the account…');
    try {
      const role = await sync.signUp(email, pass); await saveLists({ syncEmail: email }); bz.done();
      if (role === null && !(await sync.signedIn())) await dialog({ title: 'Check your email', body: `<p>A confirmation link has been sent to <b class="keep-case">${esc(email)}</b>. Tap the link in it, then come back here and tap <b>Sign in</b>.</p>`, buttons: [{ label: 'OK', value: true, kind: 'primary' }] });
      else done(role);
    } catch (err) { bz.done(); toast('Could not create the account: ' + err.message, 'error'); }
  });
}
let pendingPortalDoor = ''; // a #door= link opened by a customer: shown on the portal, not in the app
async function renderPortal() {
  const st = await sync.status();
  app.innerHTML = `<header class="bar themed"><div class="brand"><span class="brand-mark">${icon('shield')}</span><div class="brand-txt"><b>FSCF Ireland Ltd</b><small>Customer portal · ${esc(st.user?.email || '')}</small></div></div><span class="bar-btns"><button class="icon-btn" id="pt-out" aria-label="Sign out">${icon('close')}</button></span></header><main class="page" id="pt-main"><p class="muted">Loading your sites…</p></main>`;
  $('#pt-out').onclick = async () => { if (await confirmBox('Sign out?', 'You can sign in again any time.')) { await sync.signOut(); myRole = null; portalCache = null; render(); } };
  let reqs = [];
  try {
    portalCache = await sync.portalData();
    if (!portalLogged) { portalLogged = true; sync.logActivity('sign in'); }
  } catch (err) { $('#pt-main').innerHTML = `<p class="warn-text">Could not load your sites: ${esc(err.message)}</p>`; return; }
  try { reqs = await sync.portalRequests(); } catch { reqs = []; } // portal2.sql not run yet: no fault reports / quote answers
  const sites = portalCache;
  // a door label scanned with the phone camera (#door=…): open its site, and ask which service when there are several
  if (pendingPortalDoor) {
    const id = pendingPortalDoor;
    pendingPortalDoor = '';
    const s0 = sites.find((x) => x.doors.some((d) => d.id === id));
    if (s0) { state.ptSite = s0.id; state.ptDoor = id; state.ptAsk = true; }
  }
  const site = sites.find((x) => x.id === state.ptSite);
  const main = $('#pt-main');
  const statusOf = (d) => (STATUSES.find((s) => s.id === (d.status || 'not_inspected')) || STATUSES[0]);
  const t0 = today();
  // copies of one door on other services (monthly visits): follow sourceDoorId to the first one
  const famRoot = (doors, d) => { const by = Object.fromEntries(doors.map((x) => [x.id, x])); let cur = d; const seen = new Set(); while (cur?.sourceDoorId && by[cur.sourceDoorId] && !seen.has(cur.id)) { seen.add(cur.id); cur = by[cur.sourceDoorId]; } return cur?.id || d.id; };
  const families = (doors) => { const m = new Map(); for (const d of doors) { const r = famRoot(doors, d); if (!m.has(r)) m.set(r, []); m.get(r).push(d); } for (const l of m.values()) l.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))); return [...m.values()]; };
  const nextDueOf = (x) => families(x.doors).map((l) => l[0].nextDue).filter(Boolean).sort()[0] || '';
  const svcName = (d) => [d.collection, d.plan].filter(Boolean).join(' · ') || 'Service';
  const reqLine = (r) => `<div class="doc-row pt-req"><span class="q-main"><b>${r.kind === 'fault' ? 'Fault reported' : r.decision === 'accept' ? 'Quote accepted' : 'Quote declined'}${r.quote_ref ? ' · ' + esc(r.quote_ref) : ''}</b><small>${esc(fmtDate(String(r.created_at).slice(0, 10)))} · ${r.status === 'new' ? 'Sent to FSCF Ireland Ltd' : r.status === 'seen' ? 'Seen by FSCF Ireland Ltd' : 'Done'}</small>${r.text ? `<small class="muted keep-case">${esc(r.text)}</small>` : ''}${r.reply ? `<small class="keep-case"><b>FSCF Ireland Ltd:</b> ${esc(r.reply)}</small>` : ''}</span></div>`;
  if (!site) {
    main.innerHTML = `<h1 class="h1">Your sites <span class="muted">${sites.length}</span></h1>
      <div class="doc-list">${sites.map((x) => { const fams = families(x.doors).map((l) => l[0]); const n = (k) => fams.filter((d) => (d.status || 'not_inspected') === k).length; const due = nextDueOf(x); return `<button type="button" class="doc-row pt-site" data-id="${esc(x.id)}"><span class="q-main"><b>${esc(x.site || 'Site')}</b><small>${fams.length} doors · ${n('pass')} pass · ${n('fail')} fail${due ? ` · next inspection due ${esc(fmtDate(due))}${due < t0 ? ' (overdue)' : ''}` : ''}</small></span>${icon('down')}</button>`; }).join('') || '<p class="muted">No sites have been shared with you yet. FSCF Ireland Ltd will let you know when they are.</p>'}</div>
      ${reqs.length ? `<h2 class="h2">Your messages <span class="muted">${reqs.length}</span></h2><div class="doc-list">${reqs.slice(0, 20).map(reqLine).join('')}</div>` : ''}`;
    $$('.pt-site', main).forEach((b) => (b.onclick = () => go({ ...state, ptSite: b.dataset.id })));
    return;
  }
  sync.logActivity('site viewed', { site: site.id, detail: site.site });
  const fams = families(site.doors);
  const due = nextDueOf(site);
  const reports = site.files.filter((f) => f.folder !== 'Quotes');
  const quotes = site.files.filter((f) => f.folder === 'Quotes' && f.quoteId);
  const answerOf = (q) => reqs.find((r) => r.kind === 'quote' && r.quote_id === q.quoteId);
  const siteReqs = reqs.filter((r) => r.project_id === site.id);
  main.innerHTML = `<button type="button" class="btn ghost sm" id="pt-back">${icon('back')} All sites</button>
    <h1 class="h1">${esc(site.site || 'Site')}</h1><p class="muted small">${esc(site.address || '')}</p>
    ${due ? `<div class="pt-due ${due < t0 ? 'is-over' : ''}">${icon('clock')} <span>Next inspection due: <b>${esc(fmtDate(due))}</b>${due < t0 ? ' (overdue)' : ''}</span></div>` : ''}
    <div class="ts-tot">${['pass', 'fail', 'not_inspected'].map((k) => `<span><b>${fams.filter((l) => (l[0].status || 'not_inspected') === k).length}</b><small>${esc(STATUSES.find((s) => s.id === k)?.label || k)}</small></span>`).join('')}</div>
    <div class="row-btns"><button type="button" class="btn sm primary" id="pt-fault">${icon('plus')} Report a fault</button></div>
    ${quotes.length ? `<h2 class="h2">Quotes <span class="muted">${quotes.length}</span></h2>
      <div class="doc-list">${quotes.map((q) => { const a = answerOf(q); return `<div class="doc-row pt-quote"><span class="q-main"><b>${esc(q.quoteRef || q.name || 'Quote')}</b><small>${q.quoteTotal ? esc(`€${Number(q.quoteTotal).toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} incl. VAT · `) : ''}${a ? (a.decision === 'accept' ? `Accepted by ${esc(a.name || '')} on ${esc(fmtDate(String(a.created_at).slice(0, 10)))}` : `Declined on ${esc(fmtDate(String(a.created_at).slice(0, 10)))}`) : 'Waiting for your answer'}</small></span><span class="row-btns"><button type="button" class="btn sm pt-file" data-path="${esc(q.path || '')}" data-name="${esc(q.name || 'quote.pdf')}">Open</button>${a ? '' : `<button type="button" class="btn sm primary pt-answer" data-id="${esc(q.id)}">Accept or decline</button>`}</span></div>`; }).join('')}</div>` : ''}
    <h2 class="h2">Reports, certificates &amp; logbooks <span class="muted">${reports.length}</span></h2>
    <div class="doc-list">${reports.map((f) => `<button type="button" class="doc-row pt-file" data-path="${esc(f.path || '')}" data-name="${esc(f.name || 'file')}" data-type="${esc(f.type || '')}"><span class="q-main"><b>${esc(f.name || 'File')}</b><small>${esc(f.folder || '')}${f.date ? ' · ' + esc(fmtDate(String(f.date).slice(0, 10))) : ''}</small></span>${icon('down')}</button>`).join('') || '<p class="muted small">No reports yet.</p>'}</div>
    <h2 class="h2">Doors <span class="muted">${fams.length}</span></h2>
    <div class="doc-list">${fams.map((l) => { const d = l[0]; return `<div class="doc-row pt-door" id="ptd-${esc(d.id)}"><span class="q-main"><b>${esc(d.ref || '')}${d.location ? ' · ' + esc(d.location) : ''}</b><small>${esc(d.doorType || '')}${d.inspectedOn ? ' · inspected ' + esc(fmtDate(d.inspectedOn)) : ''} · <b>${esc(statusOf(d).label)}</b>${d.nextDue ? ' · next due ' + esc(fmtDate(d.nextDue)) : ''}</small>${l.length > 1 ? `<small class="muted">${esc(svcName(d))} · also on ${l.length - 1} earlier service${l.length > 2 ? 's' : ''} <button type="button" class="link-btn pt-svc" data-root="${esc(d.id)}">Choose service</button></small>` : ''}${(d.defects || []).map((x) => `<small class="pt-def"><span class="hc">${esc(x.label || '')}</span>${x.remedial ? ` → <span class="hc">${esc(x.remedial)}</span>` : ''}</small>`).join('')}<small><button type="button" class="link-btn pt-dfault" data-id="${esc(d.id)}">Report a fault on this door</button></small></span></div>`; }).join('')}</div>
    ${siteReqs.length ? `<h2 class="h2">Your messages <span class="muted">${siteReqs.length}</span></h2><div class="doc-list">${siteReqs.map(reqLine).join('')}</div>` : ''}
    <p class="small muted">Defects show the remedial work recommended in the inspection report. Prices are only shown on quotes FSCF Ireland Ltd has sent you.</p>`;
  $('#pt-back').onclick = () => go({ ...state, ptSite: '' });
  $$('.pt-file', main).forEach((b) => (b.onclick = async () => {
    if (!b.dataset.path) return toast('This file is not online yet', 'error');
    const bz = busy('Opening…');
    try { const blob = await sync.storageBlob(b.dataset.path); bz.done(); sync.logActivity('download', { site: site.id, detail: b.dataset.name }); await saveFile(b.dataset.name, blob); }
    catch (err) { bz.done(); toast('Could not open: ' + err.message, 'error'); }
  }));
  const chooseService = async (list) => {
    const r = await dialog({
      title: 'Which service?',
      body: `<p class="small muted">This door has been inspected on more than one service. Pick the one you want to see.</p><div class="doc-list">${list.map((d, i) => `<label class="doc-row"><input type="radio" name="svc" value="${i}" ${i ? '' : 'checked'}> <span class="q-main"><b>${esc(svcName(d))}</b><small>${d.inspectedOn ? 'Inspected ' + esc(fmtDate(d.inspectedOn)) : 'Not inspected yet'} · ${esc(statusOf(d).label)}</small></span></label>`).join('')}</div>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Show', value: true, kind: 'primary' }],
    });
    if (!r.value) return;
    const d = list[+r.data.svc || 0];
    await dialog({ title: `${d.ref || 'Door'}${d.location ? ' · ' + d.location : ''}`, body: `<p><b>${esc(svcName(d))}</b></p><p>${esc(d.doorType || '')}</p><p>${d.inspectedOn ? 'Inspected ' + esc(fmtDate(d.inspectedOn)) + ' · ' : ''}<b>${esc(statusOf(d).label)}</b>${d.nextDue ? ' · next due ' + esc(fmtDate(d.nextDue)) : ''}</p>${(d.defects || []).map((x) => `<p class="small"><span class="hc">${esc(x.label || '')}</span>${x.remedial ? ` → <span class="hc">${esc(x.remedial)}</span>` : ''}</p>`).join('') || '<p class="small muted">No defects recorded.</p>'}` });
  };
  $$('.pt-svc', main).forEach((b) => (b.onclick = () => chooseService(fams.find((l) => l[0].id === b.dataset.root) || [])));
  const fault = async (door) => {
    const r = await dialog({
      title: door ? `Report a fault: ${door.ref || 'door'}` : 'Report a fault',
      body: `<p class="small muted">${door ? esc(door.location || '') : esc(site.site || '')}</p>
        <label class="field"><span>What is wrong?</span><textarea name="text" rows="4" required placeholder="e.g. door does not close fully, closer leaking"></textarea></label>
        <label class="field"><span>Photo (optional)</span><input type="file" name="photo" id="pt-ph" accept="image/*" capture="environment"></label>
        <p class="small muted">Sent to FSCF Ireland Ltd. You will see here when it has been seen and done.</p>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Send', value: true, kind: 'primary' }],
    });
    if (!r.value) return;
    const text = String(r.data.text || '').trim();
    if (!text) return toast('Describe the fault', 'error');
    const bz = busy('Sending…');
    try {
      let photo = null;
      const file = r.form.querySelector('#pt-ph')?.files?.[0];
      if (file) photo = await sync.uploadPortalPhoto((await compressImage(file, 1600, 0.8)).blob);
      await sync.portalRequest({ kind: 'fault', project: site.id, door: door?.id || null, text, photo });
      bz.done();
      sync.logActivity('fault reported', { site: site.id, door: door?.id || '', detail: text.slice(0, 120) });
      toast('Sent to FSCF Ireland Ltd');
      renderPortal();
    } catch (err) { bz.done(); toast('Not sent: ' + err.message, 'error'); }
  };
  $('#pt-fault').onclick = () => fault(null);
  $$('.pt-dfault', main).forEach((b) => (b.onclick = () => fault(site.doors.find((d) => d.id === b.dataset.id))));
  $$('.pt-answer', main).forEach((b) => (b.onclick = async () => {
    const q = quotes.find((x) => x.id === b.dataset.id);
    const r = await dialog({
      title: `Quote ${q.quoteRef || ''}`,
      body: `<p class="small">Open the quote first and read its terms.</p>
        <label class="field"><span>Your answer</span><select name="decision"><option value="accept">Accept the quote</option><option value="decline">Decline the quote</option></select></label>
        <label class="field"><span>Comment (optional)</span><textarea name="text" rows="3" placeholder="e.g. purchase order number, access times"></textarea></label>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Next: sign', value: true, kind: 'primary' }],
    });
    if (!r.value) return;
    const sig = await signaturePad({ title: r.data.decision === 'accept' ? 'Sign to accept' : 'Sign to decline', name: '' });
    if (!sig || !sig.name) return toast('Type your name and sign', 'error');
    const bz = busy('Sending…');
    try {
      await sync.portalRequest({ kind: 'quote', project: site.id, file: q.id, quote: q.quoteId, quote_ref: q.quoteRef || '', text: r.data.text || '', name: sig.name, decision: r.data.decision, signature: sig.data });
      bz.done();
      sync.logActivity(r.data.decision === 'accept' ? 'quote accepted' : 'quote declined', { site: site.id, detail: q.quoteRef || '' });
      toast(r.data.decision === 'accept' ? 'Quote accepted. Thank you' : 'Quote declined');
      renderPortal();
    } catch (err) { bz.done(); toast('Not sent: ' + err.message, 'error'); }
  }));
  if (state.ptDoor) {
    const id = state.ptDoor; const ask = state.ptAsk; state.ptDoor = ''; state.ptAsk = false;
    const l = fams.find((x) => x.some((d) => d.id === id));
    if (l) { document.getElementById('ptd-' + l[0].id)?.scrollIntoView({ block: 'center' }); if (ask && l.length > 1) chooseService(l); }
  }
}
// Customer portal quote approval (owner roadmap 9, 1 Dec 2026): the customer PDF of the quote goes into the site's
// Files › Quotes; once synced, the customer sees it on the portal and accepts or declines it with a signature
// (supabase/portal2.sql). Only the quote PDF itself is shared: never costs or margins.
async function shareQuoteOnPortal(cur, book) {
  let projectId = cur.projectId;
  const projects = (await db.all('projects')).filter((p) => p.id !== LIB).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
  if (!projectId) {
    const r = await dialog({ title: 'Which site is this quote for?', body: `<label class="field"><span>Site</span><select name="pid">${projects.map((p) => `<option value="${esc(p.id)}">${esc(p.site || 'Site')}</option>`).join('')}</select></label><p class="small muted">The customer sees the quote on that site's portal page.</p>`, buttons: [{ label: 'Cancel', value: false }, { label: 'Next', value: true, kind: 'primary' }] });
    if (!r.value || !r.data.pid) return null;
    projectId = r.data.pid;
  }
  const site = projects.find((p) => p.id === projectId);
  const ok = await confirmBox('Share this quote on the customer portal?', `The quote PDF (customer prices only) is put in ${site?.site || 'the site'} › Files › Quotes. ${site?.portalShare ? 'The customer sees it after the next sync, and can accept or decline it with a signature.' : 'This site is NOT shared on the portal yet: tick "share on the customer portal" in the site details.'}`, 'Share');
  if (!ok) return null;
  const bz = busy('Making the PDF…');
  try {
    const blob = await quotePdf(cur, { jsPDF: await loadJsPdfLib(), lists: await pdfLists(), book });
    if (cur.portalFileId) { const old = await db.get('files', cur.portalFileId).catch(() => null); if (old) await db.remove('files', old.id).catch(() => {}); }
    const f = await addBlob(projectId, blob, `${safeName(tabName(cur))}.pdf`, 'Quotes', { quoteId: cur.id, quoteRef: cur.quote, quoteTotal: totals(cur).total });
    bz.done();
    const next = await db.put('quotes', { ...cur, portalFileId: f?.id || '', portalAt: new Date().toISOString(), portalProject: projectId });
    toast('Quote put in the site\'s Files › Quotes for the portal');
    runSync().catch(() => {});
    return next;
  } catch (err) { bz.done(); toast('Not shared: ' + err.message, 'error'); return null; }
}
// the app's own web address (the Netlify page): this page's address when opened there, else the last one seen
// The app's official web address (owner, 16 Dec 2026: Cloudflare for now; a domain such as app.fscfireland.ie later).
// QR door labels, NFC tags, invites and links always use this one, whichever address the app was opened on.
const WEB_ADDRESS = 'https://fscf-ireland.f-s-c-f-ireland.workers.dev/';
function appWebAddress() {
  return WEB_ADDRESS;
}
// The owner's side: which customers have access, and what they looked at
async function renderPortalAdmin() {
  app.innerHTML = `<header class="bar"><button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button><div class="bar-title"><b>Customer portal</b><small>Access and activity</small></div></header><main class="page" id="pa-main"><p class="muted">Loading…</p></main>`;
  $('#back').onclick = back;
  const main = $('#pa-main');
  const st = await sync.status();
  if (st.role !== 'owner') { main.innerHTML = '<p class="muted">Sign in as the owner (Settings › Online sync) on the app\'s web address to manage the portal.</p>'; return; }
  let ppl = []; let acts = [];
  try { ppl = (await sync.people()).filter((x) => x.role === 'customer'); acts = await sync.activity(); }
  catch (err) { main.innerHTML = `<p class="warn-text">${esc(err.message)}. If it mentions a missing function, run supabase/portal.sql in Supabase.</p>`; return; }
  let reqs = []; let reqErr = '';
  try { reqs = await sync.portalRequests(); } catch (err) { reqErr = err.message; }
  const custs = await customerList();
  const projects = await db.all('projects');
  const shared = (code) => projects.filter((p) => (p.customerCode || '').toUpperCase() === code && p.portalShare);
  const nameOf = (uid) => { const x = ppl.find((p) => p.user_id === uid); return x ? (x.name || x.email) : 'Customer'; };
  const webAddr = appWebAddress();
  const INVITE_SU = 'FSCF Ireland Ltd customer portal';
  const inviteBody = (nm) => `Hi${nm ? ' ' + nm.split(' ')[0] : ''},\n\nYou can now see your fire door inspection results and reports online. Tap this link to open the FSCF Ireland Ltd portal:\n\n${webAddr}\n\n1. Tap the link above (or copy it into your phone's browser, Chrome or Safari, in the address bar at the top, not the Google search box).\n2. Tap Create account and use this email address and a password of your choice.\n3. Open the confirmation email from the portal and tap the link in it.\n4. Sign in. You will see the sites FSCF Ireland Ltd has shared with you.\n\nTip: in Chrome tap the menu (three dots) › Add to Home screen to keep it as an app.\n\nRegards,\nFSCF Ireland Ltd`;
  const allDoors = await db.all('doors');
  const reqHtml = (r) => {
    const pr = projects.find((p) => p.id === r.project_id);
    const d = r.door_id ? allDoors.find((x) => x.id === r.door_id) : null;
    return `<div class="doc-row pa-req ${r.status === 'new' ? 'is-new' : ''}"><span class="q-main"><b>${r.kind === 'fault' ? 'Fault reported' : r.decision === 'accept' ? 'Quote accepted' : 'Quote declined'}${r.quote_ref ? ' · ' + esc(r.quote_ref) : ''} · ${esc(pr?.site || 'site')}${d ? ' · ' + esc(d.ref || padNo(d.pinNo)) : ''}</b>
      <small>${esc(new Date(r.created_at).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' }))} · ${esc(r.name || r.by_email || r.customer_code)} · ${r.status === 'new' ? '<b>New</b>' : r.status === 'seen' ? 'Seen' : 'Done'}</small>
      ${r.text ? `<small class="keep-case">${esc(r.text)}</small>` : ''}${r.reply ? `<small class="keep-case">Your reply: ${esc(r.reply)}</small>` : ''}
      <span class="row-btns">${r.photo ? `<button type="button" class="btn sm pa-ph" data-path="${esc(r.photo)}">${icon('image')} Photo</button>` : ''}${r.signature ? `<button type="button" class="btn sm pa-sig" data-id="${esc(r.id)}">Signature</button>` : ''}${d && r.kind === 'fault' ? `<button type="button" class="btn sm pa-door" data-id="${esc(r.id)}">Add to the door</button>` : ''}${r.kind === 'quote' && r.quote_id ? `<button type="button" class="btn sm pa-q" data-id="${esc(r.id)}">Record on the quote</button>` : ''}<button type="button" class="btn sm pa-st" data-id="${esc(r.id)}">Reply / status</button></span></span></div>`;
  };
  const nNew = reqs.filter((r) => r.status === 'new').length;
  main.innerHTML = `
    <h2 class="h2">From customers <span class="muted">${nNew ? nNew + ' new · ' : ''}${reqs.length}</span></h2>
    ${reqErr ? `<p class="small warn-text">Fault reports and quote answers need supabase/portal2.sql run once in Supabase (${esc(reqErr)}).</p>` : reqs.length ? `<div class="doc-list">${reqs.map(reqHtml).join('')}</div>` : '<p class="small muted">No fault reports or quote answers yet.</p>'}
    <h2 class="h2">Customers with access <span class="muted">${ppl.length}</span></h2>
    <div class="pa-link"><span class="muted small">The app's web address (send this to the customer):</span><a href="${esc(webAddr)}" target="_blank" rel="noopener" class="keep-case">${esc(webAddr)}</a>
      <div class="pa-link-btns"><button type="button" class="btn sm" id="pa-copy">${icon('copy')} Copy link</button><a class="btn sm" id="pa-mail" href="${esc(gmailCompose('', INVITE_SU, inviteBody('')))}" target="_blank" rel="noopener">${icon('mail')} Email invite</a>${navigator.share ? `<button type="button" class="btn sm" id="pa-share">${icon('share')} Share</button>` : ''}</div></div>
    <div class="doc-list">${ppl.map((x) => `<div class="doc-row"><span class="q-main"><b>${esc(x.name || x.email)}</b><small><a class="keep-case" href="${esc(gmailCompose(x.email || ''))}" target="_blank" rel="noopener">${esc(x.email || '')}</a> · ${esc(x.customer_code || '')} · ${shared((x.customer_code || '').toUpperCase()).length} shared site(s)</small></span><a class="btn ghost sm" href="${esc(gmailCompose(x.email || '', INVITE_SU, inviteBody(x.name || '')))}" target="_blank" rel="noopener">Invite</a><button type="button" class="btn ghost sm pa-del" data-email="${esc(x.email || '')}">Remove</button></div>`).join('') || '<p class="muted small">Nobody yet.</p>'}</div>
    <button type="button" class="btn primary" id="pa-add">${icon('plus')} Give a customer access</button>
    <p class="muted small">The customer opens the app's web address, taps Create account and clicks the email link. Then give them access here and tick "Share this site with the customer on the customer portal" in each site's details. They see doors, results, defects and the site's reports, certificates and RAMS, never prices.</p>
    <h2 class="h2">Activity <span class="muted">${acts.length}</span></h2>
    <div class="doc-list">${acts.map((a) => `<div class="doc-row"><span class="q-main"><b>${esc(nameOf(a.user_id))} · ${esc(a.action)}</b><small>${esc(new Date(a.at).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' }))}${a.detail ? ' · ' + esc(a.detail) : ''}</small></span></div>`).join('') || '<p class="muted small">No activity yet.</p>'}</div>`;
  const reqOf = (id) => reqs.find((r) => r.id === id);
  $$('.pa-ph', main).forEach((b) => (b.onclick = async () => { const bz = busy('Opening…'); try { const blob = await sync.storageBlob(b.dataset.path); bz.done(); await saveFile('customer-photo.jpg', blob); } catch (err) { bz.done(); toast(err.message, 'error'); } }));
  $$('.pa-sig', main).forEach((b) => (b.onclick = () => { const r = reqOf(b.dataset.id); dialog({ title: `Signed by ${r.name || ''}`, body: `<p class="small">${esc(new Date(r.created_at).toLocaleString('en-IE'))}</p><img class="pa-sigimg" alt="Signature" src="${esc(String(r.signature).startsWith('data:image/') ? r.signature : '')}">` }); }));
  $$('.pa-st', main).forEach((b) => (b.onclick = async () => {
    const r = reqOf(b.dataset.id);
    const d = await dialog({ title: 'Reply / status', body: `<label class="field"><span>Status</span><select name="status">${[['new', 'New'], ['seen', 'Seen'], ['done', 'Done']].map(([k, l]) => `<option value="${k}" ${r.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label class="field"><span>Reply the customer sees (optional)</span><textarea name="reply" rows="3">${esc(r.reply || '')}</textarea></label>`, buttons: [{ label: 'Cancel', value: false }, { label: 'Save', value: true, kind: 'primary' }] });
    if (!d.value) return;
    try { await sync.updatePortalRequest(r.id, { status: d.data.status, reply: d.data.reply || null }); toast('Saved'); } catch (err) { toast(err.message, 'error'); }
    renderPortalAdmin();
  }));
  $$('.pa-door', main).forEach((b) => (b.onclick = async () => {
    const r = reqOf(b.dataset.id);
    const d = await db.get('doors', r.door_id);
    if (!d) return toast('That door is not on this device', 'error');
    const line = `Customer reported ${fmtDate(String(r.created_at).slice(0, 10))} (${r.name || r.by_email || r.customer_code}): ${r.text}`;
    await db.put('doors', { ...d, notes: [d.notes, line].filter(Boolean).join('\n'), customerFaults: [...(d.customerFaults || []), { id: r.id, at: r.created_at, text: r.text, by: r.by_email || '', photo: r.photo || '' }] });
    try { if (r.status === 'new') await sync.updatePortalRequest(r.id, { status: 'seen' }); } catch { /* status stays */ }
    toast("Added to the door's notes");
    renderPortalAdmin();
  }));
  $$('.pa-q', main).forEach((b) => (b.onclick = async () => {
    const r = reqOf(b.dataset.id);
    const q = await db.get('quotes', r.quote_id);
    if (!q) return toast('That quote is not on this device', 'error');
    const ans = { decision: r.decision, name: r.name, at: r.created_at, email: r.by_email || '', comment: r.text || '', signature: r.signature || '', requestId: r.id };
    await db.put('quotes', { ...q, portalAnswer: ans, ...(r.decision === 'decline' ? { status: 'NP' } : {}) });
    try { if (r.status === 'new') await sync.updatePortalRequest(r.id, { status: 'seen' }); } catch { /* status stays */ }
    toast(r.decision === 'accept' ? `Quote ${q.quote} marked accepted by ${r.name}` : `Quote ${q.quote} marked declined (Not proceeding)`);
    renderPortalAdmin();
  }));
  $('#pa-copy').onclick = async () => { try { await navigator.clipboard.writeText(webAddr); toast('Link copied: paste it into a text or email'); } catch { toast(webAddr); } };
  if ($('#pa-share')) $('#pa-share').onclick = () => navigator.share({ title: 'FSCF Ireland Ltd', text: 'FSCF Ireland Ltd customer portal', url: webAddr }).catch(() => {});
  $('#pa-add').onclick = async () => {
    const r = await dialog({ title: 'Give a customer access', body: `<label class="field"><span>Customer</span><select name="code">${custs.map((c) => `<option value="${esc(c.code)}">${esc(customerLabel(c))}</option>`).join('')}</select></label><label class="field"><span>Their email (the one they signed up with)</span><input name="email" type="email" required autocomplete="off"></label><label class="field"><span>Name</span><input name="name" autocomplete="off"></label>`, buttons: [{ label: 'Cancel', value: false }, { label: 'Give access', value: true, kind: 'primary' }] });
    if (r.value !== true || !r.data.email?.trim()) return;
    try { await sync.setPerson(r.data.email.trim(), 'customer', r.data.name || '', r.data.code); toast('Access given'); } catch (err) { toast(err.message, 'error'); }
    renderPortalAdmin();
  };
  $$('.pa-del', main).forEach((b) => (b.onclick = async () => {
    if (!(await confirmBox('Remove access?', `${esc(b.dataset.email)} will no longer see any sites.`))) return;
    try { await sync.setPerson(b.dataset.email, 'none'); toast('Access removed'); } catch (err) { toast(err.message, 'error'); }
    renderPortalAdmin();
  }));
}

// ---------- Customers ----------
// Customers typed into the app (settings lists.customers) plus every customer in the
// owner's workbook. A new customer gets a code made like the workbook's (customers.js).
async function customerList() {
  const book = await quoteBook().catch(() => null);
  const names = (await db.get('settings', 'bizNames').catch(() => null))?.names || {};
  return allCustomers(lists.customers || [], book, names, lists.gmailContacts || {});
}
// the details kept for a customer, and how each is named in the archive
const CUST_FIELDS = [['name', 'Contact name'], ['company', 'Company'], ['code', 'Customer code'], ['role', 'Role'], ['phone', 'Phone'], ['mobile', 'Mobile'], ['email', 'Email'], ['address', 'Address'], ['notes', 'Notes']];
async function editCustomer(existing, { name: name0 = '', company: company0 = '' } = {}) {
  const all = await customerList();
  const c = existing || { code: '', name: name0, company: company0, role: '', email: '', phone: '', address: '', notes: '' };
  const projects = await db.all('projects');
  const sites = existing ? projects.filter((x) => (x.customerCode || '').toUpperCase() === c.code) : [];
  let codeTouched = !!existing;
  const r = await dialog({
    title: existing ? `Customer ${c.code}` : 'New customer',
    body: `
      <label class="field"><span>Contact name</span><input name="name" id="cu-name" value="${esc(c.name || '')}" placeholder="e.g. Majella Grainger" autocomplete="off"></label>
      <label class="field"><span>Company they work for</span><input name="company" id="cu-company" value="${esc(c.company || '')}" placeholder="e.g. Cheshire Ireland" autocomplete="off"></label>
      <label class="field"><span>Customer code</span><input name="code" id="cu-code" value="${esc(c.code || '')}" autocomplete="off" required>
        <small class="muted">Made from the company name, like the codes in your workbook (CHES-001). Change it if you like.</small></label>
      <label class="field"><span>Role</span><input name="role" value="${esc(c.role || '')}" placeholder="e.g. Facilities manager" autocomplete="off"></label>
      <div class="grid2">
        <label class="field"><span>Phone (landline)</span><input name="phone" type="tel" value="${esc(c.phone || '')}" placeholder="e.g. 042 969 8498" autocomplete="off"></label>
        <label class="field"><span>Mobile</span><input name="mobile" type="tel" value="${esc(c.mobile || '')}" placeholder="e.g. 087 123 4567" autocomplete="off"></label>
      </div>
      ${[...phoneList(c.phone).map((n) => ['Phone', n]), ...phoneList(c.mobile).map((n) => ['Mobile', n])].length ? `<div class="cu-mails cu-tels">${[...phoneList(c.phone).map((n) => ['Phone', n]), ...phoneList(c.mobile).map((n) => ['Mobile', n])].map(([k, n]) => `<a class="cu-mail cu-tel" href="${esc(telHref(n))}" data-n="${esc(n)}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg><span>${esc(n)}</span><small>${k}</small></a>`).join('')}</div>` : ''}
      <label class="field"><span>Email (several allowed, separated by commas)</span><input name="email" type="text" inputmode="email" value="${esc(c.email || '')}" autocomplete="off"><small class="muted">Used for the customer portal sign-in when it goes live.${c.gmailFound ? ` ${c.gmailFound} found in your sent Gmail.` : ''}</small></label>
      ${emailList(c.email).length ? `<div class="cu-mails">${emailList(c.email).map((m) => `<a class="cu-mail" href="${esc(gmailCompose(m))}" target="_blank" rel="noopener">${icon('mail')}<span>${esc(m)}</span></a>`).join('')}<button type="button" class="cu-mail cu-inbox" id="cu-inbox">${icon('search')}<span>Recent emails</span></button>${emailList(c.email).length > 1 ? `<a class="cu-mail cu-mail-all" href="${esc(gmailCompose(emailList(c.email)))}" target="_blank" rel="noopener">${icon('mail')}<span>Email all ${emailList(c.email).length}</span></a>` : ''}</div>` : ''}
      <label class="field"><span>Address</span><input name="address" value="${esc(c.address || '')}" autocomplete="off"></label>
      <label class="field"><span>Notes</span><textarea name="notes" rows="2">${esc(c.notes || '')}</textarea></label>
      ${existing ? `<p class="small muted">${c.source === 'workbook' ? 'From your workbook. Updating keeps your changes in the app (the workbook is not changed). ' : ''}Sites: ${sites.length ? sites.map((x) => esc(x.site || 'Site')).join(', ') : 'none yet (pick this customer in a site\'s details)'}.</p>` : ''}
      ${existing ? (() => {
        const hist = [...(c.history || [])].reverse();
        if (!hist.length) return '<p class="small muted">Previous details: none yet. Each time you tap Update details, the details as they were are archived here with the date.</p>';
        return `<details class="cu-hist"><summary><b>Previous details</b> <span class="muted">${hist.length}</span></summary>
          ${hist.map((h, k) => `<div class="cu-old"><p class="cu-old-when">${esc(new Date(h.at).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' }))} · replaced</p>
            <dl>${CUST_FIELDS.filter(([f]) => h.changed?.includes(f)).map(([f, l]) => `<dt>${esc(l)} was</dt><dd>${esc(h.before[f] || '(blank)')}</dd>`).join('')}</dl>
            <details class="cu-old-all"><summary>All details then</summary><dl>${CUST_FIELDS.map(([f, l]) => `<dt>${esc(l)}</dt><dd>${esc(h.before[f] || '—')}</dd>`).join('')}</dl></details>
            <button type="button" class="btn ghost sm cu-restore" data-k="${hist.length - 1 - k}">Use these again</button></div>`).join('')}
        </details>`;
      })() : ''}`,
    buttons: [{ label: 'Cancel', value: false }, { label: existing ? 'Update details' : 'Add customer', value: true, kind: 'primary' }],
    onOpen: (form) => {
      if ($('#cu-inbox', form)) $('#cu-inbox', form).onclick = () => openMailbox({ title: `Emails: ${c.company || c.name || c.code}`, query: mailQuery({ emails: emailList(c.email), words: [c.code] }) });
      const code = $('#cu-code', form);
      const taken = all.filter((x) => x.code !== existing?.code).map((x) => x.code);
      const fill = () => { if (!codeTouched) code.value = (($('#cu-company', form).value + $('#cu-name', form).value).trim()) ? makeCode($('#cu-company', form).value, $('#cu-name', form).value, taken) : ''; };
      code.addEventListener('input', () => { codeTouched = true; });
      $('#cu-company', form).addEventListener('input', fill);
      $('#cu-name', form).addEventListener('input', fill);
      fill();
      // tapping a number opens the phone's dialler; it is also copied, in case the dialler can't open from here
      $$('.cu-tel', form).forEach((a) => a.addEventListener('click', () => {
        try { navigator.clipboard?.writeText(a.dataset.n).then(() => toast(`${a.dataset.n} copied: if the dialler didn't open, paste it there`), () => {}); } catch { /* copying is a back-up only */ }
      }));
      $$('.cu-restore', form).forEach((b) => (b.onclick = () => {
        const old = c.history[+b.dataset.k].before;
        codeTouched = true;
        for (const [f] of CUST_FIELDS) { const box = form.elements[f]; if (box) box.value = old[f] || ''; }
        toast('Old details put back in the boxes: tap Update details to keep them');
        form.scrollTop = 0;
      }));
    },
  });
  if (r.value !== true) return null;
  const code = (r.data.code || '').trim().toUpperCase().replace(/\s+/g, '-');
  if (!code) return null;
  if (all.some((x) => x.code !== existing?.code && x.code === code)) { toast(`Code ${code} is already used by another customer`, 'error'); return null; }
  const rec = { code, name: r.data.name.trim(), company: r.data.company.trim(), role: r.data.role.trim(), email: r.data.email.trim(), phone: r.data.phone.trim(), mobile: r.data.mobile.trim(), address: r.data.address.trim(), notes: r.data.notes.trim(), source: 'app', updatedAt: new Date().toISOString(), history: existing?.history || [] };
  if (existing) {
    const changed = CUST_FIELDS.map(([f]) => f).filter((f) => (existing[f] || '') !== (rec[f] || ''));
    if (!changed.length) { toast('Nothing changed'); return null; }
    rec.history = [...rec.history, { at: new Date().toISOString(), changed, before: Object.fromEntries(CUST_FIELDS.map(([f]) => [f, existing[f] || ''])) }];
  }
  const own = (lists.customers || []).filter((x) => x.code !== (existing?.code || code));
  await saveLists({ customers: [...own, rec] });
  // a renamed code follows on the sites that used it
  if (existing && existing.code !== code) for (const x of sites) await db.put('projects', { ...x, customerCode: code });
  toast(existing ? `${code} updated · old details archived` : `Customer ${code} added`);
  return rec;
}
async function renderCustomers() {
  const all = await customerList();
  const projects = await db.all('projects');
  const sitesOf = (code) => projects.filter((x) => (x.customerCode || '').toUpperCase() === code);
  const q = (state.custQ || '').toLowerCase();
  const shown = all.filter((c) => !q || [c.code, c.name, c.company, c.email, c.role].join(' ').toLowerCase().includes(q));
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Customers</b><small>${all.length} · from your workbook and the app</small></div>
    </header>
    <main class="page">
      <div class="row-btns import-row"><button class="btn primary sm" id="cu-new">${icon('plus')} New customer</button></div>
      <label class="search">${icon('search')}<input id="cu-q" type="search" placeholder="Search name, company or code…" value="${esc(state.custQ || '')}" autocomplete="off"></label>
      <div class="doc-list">${shown.map((c, i) => { const n = sitesOf(c.code).length; return `<button type="button" class="doc-row cu-row" data-i="${i}"><span class="q-main"><span class="cu-code">${esc(c.code)}</span><b>${esc(c.company || c.name || c.code)}</b><small>${esc([c.company ? c.name : '', c.role].filter(Boolean).join(' · ') || '—')}${n ? ` · ${n} site${n === 1 ? '' : 's'} in the app` : ''}${emailList(c.email).length ? ` · ${emailList(c.email).length} email${emailList(c.email).length === 1 ? '' : 's'}` : ''}</small></span></button>`; }).join('') || '<p class="muted small">No customers match.</p>'}</div>
      <p class="small muted">Tap a customer to add their email and phone, or change their details. Customers from your workbook come in automatically each time you import it; your changes here are kept.</p>
    </main>`;
  $('#back').onclick = back;
  $('#cu-new').onclick = async () => { if (await editCustomer(null)) refresh(); };
  const qi = $('#cu-q');
  qi.oninput = () => { state.custQ = qi.value; const pos = qi.selectionStart; renderCustomers().then(() => { const n = $('#cu-q'); n.focus(); n.setSelectionRange(pos, pos); }); };
  $$('.cu-row').forEach((b) => (b.onclick = async () => { if (await editCustomer(shown[+b.dataset.i])) refresh(); }));
}

// ---------- Business ----------
// Owner-only overview of the business, worked out from the owner's own records
// (workbook + app quotes and invoices, see business.js for every rule and its source).
async function bizMarks() { return (await db.get('settings', 'bizMarks'))?.marks || {}; }
async function businessData() {
  const book = await quoteBook();
  const appDocs = await db.all('quotes');
  // app quotes made from a report before costs were stored: price them again
  const extra = {};
  for (const d of appDocs) {
    if (d.kind === 'INV' || d.matCost != null || !d.projectId || !book) continue;
    try {
      const pd = priceDoors(await db.projectDoors(d.projectId), book, d.mult || pricingRule());
      const ids = new Set((d.items || []).map((i) => i.doorId).filter(Boolean));
      const doors = pd.doors.filter((x) => ids.has(x.doorId));
      if (doors.length) extra[d.id] = { materials: doors.reduce((a, x) => a + x.materials, 0), labour: doors.reduce((a, x) => a + x.labour, 0) + (d.preLimsCost || 0), from: d.pd || 'app quote' };
    } catch { /* site removed */ }
  }
  const ownNames = (await db.get('settings', 'bizNames'))?.names || {};
  return { book, appDocs, ledger: buildLedger(book, appDocs, await bizMarks(), extra, ownNames) };
}
async function setPaid(e, paid) {
  if (e.src === 'app') {
    const d = await db.get('quotes', e.id);
    if (d) await db.put('quotes', { ...d, status: paid ? 'P' : 'UP', paidOn: paid ? today() : '' });
  } else {
    const marks = await bizMarks();
    marks[e.id] = paid ? { status: 'P', paidOn: today() } : { status: 'UP', paidOn: '' };
    await db.put('settings', { id: 'bizMarks', marks });
  }
  toast(`${e.ref}${e.part ? ' ' + e.part : ''}: ${paid ? 'paid' : 'unpaid'}`);
  refresh();
}
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '–');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function bizChart(bars) {
  const max = Math.max(1, ...bars.map((b) => b.v));
  const W = 100 / bars.length;
  return `<div class="biz-chart" role="img" aria-label="Work invoiced ex VAT">
    <div class="biz-bars">${bars.map((b, i) => `<button type="button" class="biz-bar" data-i="${i}" style="--h:${Math.max(b.v ? 2 : 0, (b.v / max) * 100)}%" aria-label="${esc(b.label)}: ${money(b.v)}"><span></span></button>`).join('')}</div>
    <div class="biz-axis">${bars.map((b) => `<span style="width:${W}%">${esc(b.short)}</span>`).join('')}</div>
    <p class="small muted biz-read" id="biz-read">Tap a bar to see its value. Highest: ${money(max === 1 && !bars.some((b) => b.v) ? 0 : max)}</p>
  </div>`;
}
function invRow(e, { late = false, paid = false } = {}) {
  return `<div class="doc-row biz-row">
    <button class="biz-open" data-id="${esc(e.id)}" data-src="${e.src}"><span class="q-kind is-inv">INV</span>
      <span class="q-main"><b>${esc(e.ref)}${e.part ? ' ' + esc(e.part) : ''} · ${esc(e.custName || e.cust)}</b>
      <small>${esc(e.site || '')}${e.site ? ' · ' : ''}${fmtDate(e.date)}${paid ? (e.paidOn ? ` · paid ${fmtDate(e.paidOn)}` : ' · paid') : ` · due ${fmtDate(e.due)}`}</small>
      ${late ? `<small class="ps-warn">${e.late} day${e.late === 1 ? '' : 's'} overdue</small>` : ''}</span>
      <span class="q-amt"><b>${money(e.total)}</b></span></button>
    ${late && !invRow.readOnly ? `<button class="btn sm biz-chase" data-id="${esc(e.id)}">${icon('upload')} Draft email</button>` : ''}
    <button class="btn sm ${paid ? '' : 'primary'} biz-pay" ${invRow.readOnly ? 'hidden' : ''} data-id="${esc(e.id)}" data-paid="${paid ? '0' : '1'}">${paid ? 'Mark unpaid' : 'Mark paid'}</button>
  </div>`;
}
// Statement of account (layout as the owner's SOA tabs; rules in statement.js)
async function statementFor(custId, ledger, book, conn) {
  const t = today();
  const first = t.slice(0, 8) + '01';
  const custLines = (book?.customers || []).find((c) => c.id === custId)?.lines || [];
  const name = ledger.find((e) => e.cust === custId)?.custName || custLines[0] || custId;
  const r = await dialog({
    title: `Statement · ${name}`,
    body: `<p class="small">Every unpaid invoice, plus the invoices dated in the period (paid ones show nothing outstanding). Invoices not sent yet (WIP) are left off. Laid out like your SOA tabs.</p>
      <div class="grid2"><label class="field"><span>Period from</span><input type="date" name="from" value="${first}"></label><label class="field"><span>to</span><input type="date" name="to" value="${t}"></label></div>
      <div class="ps-costs" id="soa-sum"></div>
      <label class="field"><span>Email to (for the Gmail draft)</span><input name="to_email" value="${esc([...new Set(ledger.filter((e) => e.cust === custId).flatMap((e) => e.emails || []))].join(', '))}" placeholder="customer@example.ie"></label>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Gmail draft', value: 'mail' }, { label: 'Save PDF', value: 'pdf', kind: 'primary' }],
    onOpen: (form) => {
      const upd = () => {
        const st = statementRows(ledger, custId, form.from.value, form.to.value);
        $('#soa-sum', form).innerHTML = `<div><span>Invoices on the statement</span><b>${st.rows.length}</b></div><div><span>Invoiced (inc VAT)</span><b>${money(st.total)}</b></div><div class="ps-tot"><span>Outstanding</span><b>${money(st.out)}</b></div>${st.overdue ? `<div><span class="ps-warn">of which overdue</span><b class="ps-warn">${money(st.overdue)}</b></div>` : ''}`;
      };
      form.from.onchange = upd; form.to.onchange = upd; upd();
    },
  });
  if (!r.value) return;
  const from = r.data.from || first;
  const to = r.data.to || t;
  const st = statementRows(ledger, custId, from, to);
  if (!st.rows.length) return toast('No invoices for that period', 'error');
  const bz = busy('Making the statement…');
  try {
    const blob = await statementPdf({ jsPDF: await loadJsPdfLib(), lists: await pdfLists(), book, cust: custId, custLines: custLines.length ? custLines : [name], from, to, asAt: t, st });
    const mon = new Date(to + 'T12:00:00').toLocaleDateString('en-IE', { month: 'short', year: 'numeric' }).toUpperCase();
    const fname = `${custId} ${mon} SOA.pdf`;
    bz.done();
    if (r.value === 'pdf') return saveFile(fname, blob);
    if (!conn?.mcp) return toast('Gmail cannot be reached here. Use Save PDF and attach it.', 'error');
    const lt = await conn.mcp.listTools().catch(() => null);
    const canAttach = !!lt?.fileArgs;
    const toList = String(r.data.to_email || '').split(/[,;\s]+/).filter((x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x));
    const body = [`Hi,`, '', `Please find attached our statement of account for ${monthName(to)}.`, '', `Balance outstanding: ${money(st.out)}${st.overdue ? ` (of which ${money(st.overdue)} is overdue)` : ''}.`, '', 'Please quote the invoice number with all payments. If you have any questions, just let me know.', '', 'Kind regards,', 'Mark Crosby', 'FSCF Ireland Ltd'].join('\n');
    const bz2 = busy('Making a Gmail draft…');
    try {
      const d = await gmailDraft(conn.mcp, { to: toList, subject: `Statement of account – ${name} – ${monthName(to)}`, body, file: canAttach ? { blob, name: fname, type: 'application/pdf' } : null });
      bz2.done();
      if (!canAttach) saveFile(fname, blob);
      await dialog({ title: 'Draft in Gmail', body: `<p>The statement email is in your Gmail Drafts${toList.length ? '' : " (add the customer's address there)"}.${canAttach ? ' The PDF is attached.' : ' This app cannot attach files here, so the PDF was saved: attach it in Gmail.'}</p>${d.link ? `<p><a href="${esc(d.link)}" target="_blank" rel="noopener">Open the draft</a></p>` : ''}` });
    } catch (err) { bz2.done(); await dialog({ title: 'No draft made', body: `<p>${esc(connectorError(err, CONNECTORS.GMAIL))}</p>` }); }
  } catch (err) { bz.done(); toast(err.message, 'error'); }
}
const monthName = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en-IE', { month: 'long', year: 'numeric' });

// Quotes and invoices made in the app → a new revision of the owner's workbook
// (bookwriter.js). The owner's file is read, never changed.
async function addToWorkbook() {
  const book = await quoteBook();
  const inBook = new Set((book?.register || []).map((r) => r.sheet));
  const docs = (await db.all('quotes')).filter((d) => d.cust?.id && d.quote).sort((a, b) => (a.tab || 0) - (b.tab || 0));
  const todo = docs.filter((d) => !inBook.has(tabName(d).slice(0, 31)));
  if (!todo.length) return toast('Every quote and invoice made in the app is already in your workbook.');
  const r = await dialog({
    title: 'Add to the workbook',
    body: `<p class="small">Pick your latest INVOICES AND QUOTES workbook. The ticked quotes and invoices are added as tabs (copied from your own latest tab of the same kind, so they keep your layout and logo) and as rows in the SUMMARY register. Your file is not changed: a new revision is saved for you.</p>
      <label class="field"><span>Workbook (.xlsx)</span><input type="file" name="wbfile" accept=".xlsx,.xlsm" required></label>
      ${book?.sourceName ? `<p class="small muted">Last imported: ${esc(book.sourceName)} (${fmtDate((book.importedAt || '').slice(0, 10))}). Pick that one or a newer one.</p>` : ''}
      <div class="wb-add-list">${todo.map((d, i) => `<label class="pp-row"><input type="checkbox" name="d${i}" checked><span><b>${esc(tabName(d))}</b><small>${fmtDate(d.date)} · ${esc(Q_STATUSES[d.status] || d.status || '')} · ${money(totals(d).total)}${d.wbAddedAt ? ` · added to ${esc(d.wbFile || 'a workbook')} on ${fmtDate(d.wbAddedAt.slice(0, 10))}` : ''}</small></span></label>`).join('')}</div>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Make new revision', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return;
  const file = r.form.querySelector('input[name=wbfile]').files[0];
  const picked = todo.filter((_, i) => r.data['d' + i]);
  if (!file || !picked.length) return toast('Pick the workbook and at least one document', 'error');
  const bz = busy('Reading your workbook…');
  try {
    const out = await writeIntoWorkbook(file, picked, book, bz.update);
    bz.done();
    await saveFile(out.name, out.blob);
    const at = new Date().toISOString();
    for (const a of out.added.filter((x) => x.row)) await db.put('quotes', { ...a.doc, wbAddedAt: at, wbFile: out.name });
    const ok = out.added.filter((a) => a.row);
    const skipped = out.added.filter((a) => a.skipped);
    const again = await dialog({
      title: 'New revision saved',
      body: `<p><b>${esc(out.name)}</b> has ${ok.length} new tab${ok.length === 1 ? '' : 's'} and SUMMARY row${ok.length === 1 ? '' : 's'}:</p>
        <ul class="small">${ok.map((a) => `<li>${esc(a.name)} (SUMMARY row ${a.row})</li>`).join('')}${skipped.map((a) => `<li class="muted">${esc(a.name)}: ${esc(a.skipped)}</li>`).join('')}</ul>
        <p class="small">Open it in Excel and check it, then keep it as your latest revision (upload it to Drive in place of the old one). Excel recalculates every formula when it opens.</p>
        <p class="small">Import this new revision into the app now, so the app and the workbook stay in step?</p>`,
      buttons: [{ label: 'Not now', value: false }, { label: 'Import it', value: true, kind: 'primary' }],
    });
    if (again.value === true) await importQuoteBook(new File([out.blob], out.name, { type: out.blob.type }));
    else refresh();
  } catch (err) {
    bz.done();
    console.error(err);
    await dialog({ title: 'Not added', body: `<p>${esc(err.message)}</p><p class="small muted">Your workbook was not changed.</p>` });
  }
}

async function renderBusiness() {
  app.innerHTML = `
    <header class="bar themed">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Business</b><small>Owner only · never shown to the customer</small></div>
    </header>
    <nav class="biz-jump" id="biz-jump" aria-label="Jump to" hidden>${[['biz-body', 'Money'], ['bj-overdue', 'Overdue'], ['bj-cust', 'Customers'], ['bj-sites', 'Sites'], ['bj-work', 'Work'], ['bj-costs', 'Costs'], ['__spend', 'Spend'], ['bj-quotes', 'Quotes'], ['biz-rem-h', 'Reminders'], ['bj-imports', 'Imports']].map(([id, t]) => `<button type="button" class="chip" data-to="${id}">${t}</button>`).join('')}</nav>
    <main class="page" id="biz-body"></main>`;
  $('#back').onclick = back;
  const body = $('#biz-body');
  if (!priced()) {
    body.innerHTML = `<p class="muted pad">Locked. Unlock with your owner PIN to see the business figures.</p>
      <div class="row-btns"><button class="btn primary" id="biz-unlock">${icon('shield')} Unlock</button></div>`;
    $('#biz-unlock').onclick = () => unlockOwner();
    return;
  }
  const arcs = await bookArchives();
  const arc = state.bizArchive ? arcs.find((a) => a.id === state.bizArchive) : null;
  if (state.bizArchive && !arc) state.bizArchive = null;
  // an archived import is shown on its own: the workbook as it stood, read-only
  const { book, ledger } = arc ? { book: arc, ledger: buildLedger(arc, [], {}, {}, (await db.get('settings', 'bizNames'))?.names || {}) } : await businessData();
  if (!body.isConnected) return; // the page was redrawn meanwhile
  const ys = bizYears(ledger);
  // the year picked on this page, else this year (or the latest year with work)
  invRow.readOnly = !!arc;
  // reminders: needs the sites' doors (next inspection due) and what is already in the calendar
  const agendaSites = [];
  if (!arc) for (const p of await db.all('projects')) agendaSites.push({ project: p, doors: await db.projectDoors(p.id) });
  const calSync = (await db.get('settings', 'calSync'))?.items || {};
  const conn = arc ? {} : await connectorStatus();
  if (!body.isConnected) return;
  const yr = state.bizYear != null && (state.bizYear === '' || ys.includes(state.bizYear)) ? state.bizYear : ys.includes(today().slice(0, 4)) ? today().slice(0, 4) : (ys[0] || '');
  const s = summarise(ledger, yr, today());
  const label = yr || 'all years';
  const agenda = arc ? [] : buildAgenda(summarise(ledger, '', today()), agendaSites, today());
  const needsReimport = !arc && book && !book.pds;
  const bars = yr ? s.months.map((m) => ({ v: m.invoiced, label: `${MONTHS[m.m]} ${yr} · ${m.n} invoice${m.n === 1 ? '' : 's'} · paid ${money(m.paid)}`, short: MONTHS[m.m].slice(0, 1) }))
    : s.byYear.map((y) => ({ v: y.invoiced, label: `${y.y} · ${y.n} invoices`, short: y.y.slice(2) }));
  const c = s.cost;
  // customer order: needs action first (WIP, then money owed, each A–Z), paid up last; or A–Z; or largest
  const csOrder = state.bizCustOrder || 'action';
  const nameOf = (x) => (x.custName || x.key || '').toUpperCase();
  const rank = (x) => (x.draft ? 0 : x.owed ? 1 : 2);
  const cs = [...s.customers].sort(csOrder === 'az' ? (a, b) => nameOf(a).localeCompare(nameOf(b))
    : csOrder === 'size' ? (a, b) => b.invoiced - a.invoiced
    : (a, b) => rank(a) - rank(b) || nameOf(a).localeCompare(nameOf(b)));
  const groupLabel = ['WIP: invoices not sent yet', 'Money owed', 'Paid up'];
  const topWork = Math.max(1, ...s.work.map((w) => w.invoiced));
  body.innerHTML = `
    ${arc ? `<div class="backup-warn biz-arc">${icon('folder')}<span><b>Archive: ${esc(arc.sourceName || 'workbook')}</b><small>As imported on ${fmtDate((arc.importedAt || '').slice(0, 10))}. Read-only; quotes and invoices made in the app are not included. Today's date is used for overdue.</small></span><button class="btn sm primary" id="biz-arc-back">Back to current</button></div>` : ''}
    ${!book ? `<div class="backup-warn">${icon('upload')}<span><b>Import your workbook</b><small>Import INVOICES AND QUOTES so every past invoice and quote is counted. Until then only documents made in the app are shown.</small></span><label class="btn sm primary">Import<input type="file" id="biz-import" accept=".xlsx,.xlsm" hidden></label></div>` : ''}
    ${needsReimport ? `<div class="backup-warn">${icon('upload')}<span><b>Re-import your workbook</b><small>Re-import the latest INVOICES AND QUOTES once to bring in due dates, paid dates and the costs from your SERV PD pricing documents.</small></span><label class="btn sm primary">Re-import<input type="file" id="biz-import" accept=".xlsx,.xlsm" hidden></label></div>` : ''}
    <div class="biz-years" role="tablist">${[...ys, ''].map((y) => `<button class="chip ${y === yr ? 'is-on' : ''}" data-y="${y}">${y || 'All years'}</button>`).join('')}</div>
    <div class="ph-stats">
      <div><span>Work invoiced ${esc(label)}</span><b>${money(s.invoiced)}</b><small>ex VAT · ${s.invs.length} invoice${s.invs.length === 1 ? '' : 's'}</small></div>
      <div><span>Received ${esc(label)}</span><b>${money(s.received)}</b><small>inc VAT · ${s.paid.length} paid${s.avgDaysToPay != null ? ` · ${s.avgDaysToPay} days to pay on average` : ''}</small></div>
      <div><span>Owed to you now</span><b>${money(s.owed)}</b><small>inc VAT · ${s.overdue.length + s.notDue.length} unpaid · all years</small></div>
      <div class="${s.overdue.length ? 'biz-alert' : ''}"><span>Overdue now</span><b>${money(s.overdueTotal)}</b><small>${s.overdue.length} invoice${s.overdue.length === 1 ? '' : 's'} past the due date</small></div>
      <button type="button" class="biz-wide ${s.drafts.length ? 'biz-wip' : ''}" id="biz-wip-tile"><span>Not sent yet (WIP)</span><b>${money(s.draftTotal)}</b><small>ex VAT · ${s.drafts.length} invoice${s.drafts.length === 1 ? '' : 's'} with status WIP or PROC · all years · ${[...new Set(s.drafts.map((e) => e.cust))].length} customer${[...new Set(s.drafts.map((e) => e.cust))].length === 1 ? '' : 's'}</small></button>
    </div>
    <h2 class="h2">${yr ? `Work invoiced by month, ${esc(yr)}` : 'Work invoiced by year'} <span class="muted small">ex VAT</span></h2>
    ${bizChart(bars)}

    <h2 class="h2" id="bj-overdue">Overdue <span class="muted">${s.overdue.length}</span></h2>
    ${s.overdue.length ? `<div class="biz-ageing">${s.ageing.map((a) => `<div><span>${a.label}</span><b>${money(a.total)}</b><small>${a.n}</small></div>`).join('')}</div>
      <div class="doc-list">${s.overdue.map((e) => invRow(e, { late: true })).join('')}</div>` : '<p class="muted small">Nothing overdue.</p>'}

    <details class="biz-fold" ${s.notDue.length && s.notDue.length < 8 ? 'open' : ''}><summary><b>Unpaid, not due yet</b> <span class="muted">${s.notDue.length} · ${money(s.notDue.reduce((a, e) => a + e.total, 0))}</span></summary>
      <div class="doc-list">${s.notDue.map((e) => invRow(e)).join('') || '<p class="muted small">None.</p>'}</div></details>
    <details class="biz-fold" id="biz-wip-fold"><summary><b>Not sent yet (WIP)</b> <span class="muted">${s.drafts.length} · ${money(s.draftTotal)} ex VAT</span></summary>
      <p class="small muted">All years. Invoice tabs with status WIP or PROC in your SUMMARY register. Not counted as invoiced or owed until set to UP (unpaid) or P (paid).</p>
      <div class="doc-list">${s.drafts.map((e) => `<button class="doc-row biz-open" data-id="${esc(e.id)}" data-src="${e.src}"><span class="q-kind is-inv">INV</span><span class="q-main"><b>${esc(e.ref)}${e.part ? ' ' + esc(e.part) : ''} · ${esc(e.custName || e.cust)}</b><small>${esc(e.site || '')}${e.site ? ' · ' : ''}${fmtDate(e.date)} · ${esc(e.workType || '')}</small></span><span class="q-amt"><b>${money(e.subtotal)}</b></span></button>`).join('') || '<p class="muted small">None.</p>'}</div></details>
    <details class="biz-fold"><summary><b>Paid ${esc(label)}</b> <span class="muted">${s.paid.length} · ${money(s.received)}</span></summary>
      <div class="doc-list">${s.paid.slice(0, 200).map((e) => invRow(e, { paid: true })).join('') || '<p class="muted small">None.</p>'}</div></details>

    <h2 class="h2" id="bj-cust">Customers <span class="muted">${cs.length}</span></h2>
    <div class="biz-years biz-order">${[['action', 'WIP and owed first'], ['az', 'A–Z'], ['size', 'Largest first']].map(([k, t]) => `<button class="chip ${csOrder === k ? 'is-on' : ''}" data-o="${k}">${t}</button>`).join('')}</div>
    <div class="doc-list">${cs.map((x, i) => `${csOrder === 'action' && (i === 0 || rank(cs[i - 1]) !== rank(x)) ? `<p class="biz-sub biz-group">${groupLabel[rank(x)]} <span class="muted">${cs.filter((y) => rank(y) === rank(x)).length}</span></p>` : ''}<button type="button" class="doc-row biz-cust" data-i="${i}"><span class="q-main"><b>${esc(x.custName || x.key)}</b><small>${x.n} invoice${x.n === 1 ? '' : 's'} · ${x.sites.length} site${x.sites.length === 1 ? '' : 's'}</small></span>
        <span class="q-amt"><small class="muted">Invoiced</small><b>${money(x.invoiced)}</b>${x.owed ? `<small class="ps-warn">${money(x.owed)} owed</small>` : '<small class="muted">nothing owed</small>'}${x.draft ? `<small class="biz-wip-amt">${money(x.draft)} WIP</small>` : ''}</span></button>
        <div class="biz-sites" data-i="${i}" hidden>
          <p class="small muted">${esc(x.key)} · ${pct(x.invoiced, s.invoiced)} of the total${x.contacts?.length ? ` · Contacts: ${esc(x.contacts.join(', '))}` : ''}</p>
          <p class="biz-sub">Invoices <span class="muted">${x.list.length}</span></p>
          ${x.list.map((e) => { const draft = isDraftInv(e); const late = !draft && !isPaid(e) && e.due && e.due < today(); return `<button type="button" class="biz-open biz-inv ${draft ? 'is-draft' : ''}" data-id="${esc(e.id)}" data-src="${e.src}"><span><b>${esc(e.ref)}${e.part ? ' ' + esc(e.part) : ''}${e.workType ? ` <i class="biz-wt" title="${esc(WORK_TYPES[e.workType] || '')}">${esc(e.workType)}</i>` : ''}</b><small>${fmtDate(e.date)}${e.site ? ' · ' + esc(e.site) : ''}${e.contact && x.contacts?.length ? ' · ' + esc(e.contact) : ''}</small></span><span class="q-amt"><b>${money(e.subtotal)}</b><small class="${isPaid(e) || draft ? 'muted' : late ? 'ps-warn' : ''}">${isPaid(e) ? 'Paid' : draft ? 'Not sent yet (' + esc(e.status) + ')' : late ? 'Overdue' : 'Unpaid'}</small></span></button>`; }).join('')}
          <div class="biz-inv-tot"><span>Total invoiced ex VAT</span><b>${money(x.invoiced)}</b></div>
          ${x.draft ? `<div class="biz-inv-tot muted"><span>Not sent yet (WIP), not counted</span><b>${money(x.draft)}</b></div>` : ''}
          <p class="small muted biz-wt-key">${[...new Set(x.list.map((e) => e.workType).filter(Boolean))].map((k) => `${esc(k)} = ${esc(WORK_TYPES[k] || k)}`).join(' · ')}</p>
          ${x.byContact.length > 1 ? `<p class="biz-sub">By contact</p>${x.byContact.map((c) => `<div><span>${esc(c.name)} <small class="muted">${c.n} invoice${c.n === 1 ? '' : 's'}</small></span><b>${money(c.invoiced)}</b></div>`).join('')}` : ''}
          <p class="biz-sub">Sites</p>
          ${x.sites.map(([k, v]) => `<div><span>${esc(k)}</span><b>${money(v)}</b></div>`).join('')}<div class="row-btns biz-cust-btns"><button type="button" class="btn sm biz-soa" data-id="${esc(x.key)}">${icon('report')} Statement</button><button type="button" class="btn sm biz-rename" data-id="${esc(x.key)}" data-name="${esc(x.custName || '')}">${icon('pencil')} Customer name</button></div></div>`).join('') || '<p class="muted small">No invoices in this period.</p>'}</div>
    <p class="small muted">Invoiced is the total of that customer's invoices in this period, ex VAT. Owed is their unpaid invoices, inc VAT. Tap a customer to see their invoices and sites, and to set the customer name.</p>

    <h2 class="h2" id="bj-work">Type of work</h2>
    <div class="biz-work">${s.work.map((w) => `<div><span>${esc(w.label)} <small class="muted">${w.n}</small></span><i style="--w:${(w.invoiced / topWork) * 100}%"></i><b>${money(w.invoiced)}</b></div>`).join('') || '<p class="muted small">No invoices in this period.</p>'}</div>

    <h2 class="h2" id="bj-costs">Costs and margin</h2>
    ${c.n ? `<div class="ps-costs">
        <div><span>Sales on these jobs (ex VAT)</span><b>${money(c.sell)}</b></div>
        <div><span>Materials</span><b>${money(c.materials)}</b></div>
        <div><span>Labour</span><b>${money(c.labour)}</b></div>
        <div class="ps-tot"><span>Margin</span><b>${money(c.margin)} (${pct(c.margin, c.sell)})</b></div>
      </div>
      <p class="small muted">From ${c.n} of ${c.of} invoices: the ones whose quote has a pricing document (SERV PD). Jobs priced without one are not counted here.</p>`
      : `<p class="muted small">No invoices in this period have a pricing document (SERV PD) to take materials and labour from.${needsReimport ? ' Re-import the workbook to read them.' : ''}</p>`}

    <h2 class="h2" id="bj-quotes">Quotes ${esc(label)}</h2>
    <div class="ph-stats">
      <div><span>Quoted</span><b>${money(s.quoted)}</b><small>ex VAT · ${s.quotes.length} quote${s.quotes.length === 1 ? '' : 's'}</small></div>
      <div><span>Won</span><b>${s.won.length}</b><small>${s.winRate != null ? `${s.winRate}% of decided quotes` : 'invoiced'}</small></div>
      <div><span>Not proceeding</span><b>${s.lost.length}</b><small>status NP</small></div>
      <div><span>Still open</span><b>${s.open.length}</b><small>${money(s.openTotal)}</small></div>
    </div>

    <h2 class="h2" id="bj-sites">Top sites</h2>
    <div class="doc-list">${s.siteRows.map((x, i) => { const custs = [...new Set(x.list.map((e) => e.custName || e.cust))]; return `<button type="button" class="doc-row biz-cust biz-site" data-i="${i}"><span class="q-main"><b>${esc(x.key)}</b><small>${esc(custs.join(', '))} · ${x.n} invoice${x.n === 1 ? '' : 's'}</small></span><span class="q-amt"><small class="muted">Invoiced</small><b>${money(x.invoiced)}</b>${x.owed ? `<small class="ps-warn">${money(x.owed)} owed</small>` : '<small class="muted">nothing owed</small>'}${x.draft ? `<small class="biz-wip-amt">${money(x.draft)} WIP</small>` : ''}</span></button>
        <div class="biz-sites biz-site-drop" data-si="${i}" hidden>
          <p class="biz-sub">Invoices <span class="muted">${x.list.length}</span></p>
          ${x.list.map((e) => { const draft = isDraftInv(e); const late = !draft && !isPaid(e) && e.due && e.due < today(); return `<button type="button" class="biz-open biz-inv ${draft ? 'is-draft' : ''}" data-id="${esc(e.id)}" data-src="${e.src}"><span><b>${esc(e.ref)}${e.part ? ' ' + esc(e.part) : ''}${e.workType ? ` <i class="biz-wt" title="${esc(WORK_TYPES[e.workType] || '')}">${esc(e.workType)}</i>` : ''}</b><small>${fmtDate(e.date)} · ${esc(e.custName || e.cust)}${e.contact && e.contact.toUpperCase() !== (e.custName || '').toUpperCase() ? ' · ' + esc(e.contact) : ''}</small></span><span class="q-amt"><b>${money(e.subtotal)}</b><small class="${isPaid(e) || draft ? 'muted' : late ? 'ps-warn' : ''}">${isPaid(e) ? 'Paid' : draft ? 'Not sent yet (' + esc(e.status) + ')' : late ? 'Overdue' : 'Unpaid'}</small></span></button>`; }).join('')}
          <div class="biz-inv-tot"><span>Total invoiced ex VAT</span><b>${money(x.invoiced)}</b></div>
          ${x.draft ? `<div class="biz-inv-tot muted"><span>Not sent yet (WIP), not counted</span><b>${money(x.draft)}</b></div>` : ''}
          <p class="small muted biz-wt-key">${[...new Set(x.list.map((e) => e.workType).filter(Boolean))].map((k) => `${esc(k)} = ${esc(WORK_TYPES[k] || k)}`).join(' · ')}</p>
          ${x.byContact.length > 1 ? `<p class="biz-sub">By contact</p>${x.byContact.map((c) => `<div><span>${esc(c.name)} <small class="muted">${c.n} invoice${c.n === 1 ? '' : 's'}</small></span><b>${money(c.invoiced)}</b></div>`).join('')}` : ''}
        </div>`; }).join('') || '<p class="muted small">None.</p>'}</div>
    <p class="small muted">The 15 sites with the most work invoiced in this period (ex VAT). Tap a site to see its invoices.${s.noSite?.n ? ` ${s.noSite.n} invoice${s.noSite.n === 1 ? '' : 's'} (${money(s.noSite.invoiced)}) have no site in the workbook (LOCATION and delivery address blank, or only the contact's name), so they are not in this list; they still show under their customer.` : ''}</p>

    ${arc ? '' : `<h2 class="h2" id="biz-rem-h">Reminders: calendar and email <span class="muted">${agenda.length}</span></h2>
    <section class="panel biz-rem">
      <p class="small">Invoices to chase, invoices not sent yet (WIP) and inspections due in the next 90 days, from your workbook and the doors' Next inspection due dates.</p>
      <ul class="small biz-conn">
        <li><b>Google Calendar:</b> ${conn.cal === 'ok' ? 'connected' : esc(typeof CONNECT_HELP[conn.cal] === 'function' ? CONNECT_HELP[conn.cal](CONNECTORS.CAL) : CONNECT_HELP[conn.cal] || 'status not known yet; it is checked when you send')}</li>
        <li><b>Gmail:</b> ${conn.gmail === 'ok' ? 'connected (drafts only: nothing is sent without you)' : esc(typeof CONNECT_HELP[conn.gmail] === 'function' ? CONNECT_HELP[conn.gmail](CONNECTORS.GMAIL) : CONNECT_HELP[conn.gmail] || 'status not known yet; it is checked when you send')}</li>
        <li><b>Google Tasks:</b> ${esc(TASKS.reason)}</li>
      </ul>
      <div class="biz-rem-tools"><button class="link-btn" id="rem-all">Tick all</button> · <button class="link-btn" id="rem-none">Untick all</button> · <button class="link-btn" id="rem-new">Tick only the ones not in the calendar yet</button></div>
      <div class="biz-rem-list">${agenda.map((it, i) => { const sent = calSync[it.id]; return `<label class="biz-rem-row"><input type="checkbox" class="rem-tick" data-i="${i}" ${sent ? '' : 'checked'}>
        <span><i class="biz-wt biz-k-${it.kind}">${it.kind === 'chase' ? 'CHASE' : it.kind === 'send' ? 'SEND' : 'INSPECT'}</i> <b>${fmtDate(it.date)}</b><small>${esc(it.title.replace(/^[A-Z ]+: /, ''))}${sent ? ` · in calendar since ${fmtDate((sent.at || '').slice(0, 10))}${sent.link ? '' : ''}` : ''}</small></span></label>`; }).join('') || '<p class="muted small">Nothing to remind you about right now.</p>'}</div>
      <div class="row-btns">
        <button class="btn primary" id="rem-cal">${icon('plus')} Add ticked to Google Calendar</button>
        <button class="btn" id="rem-ics">${icon('download')} Calendar file (works on any phone)</button>
        <button class="btn" id="rem-mail">${icon('upload')} Email me this list (Gmail draft)</button>
      </div>
      <p class="small muted">The calendar file opens in your Samsung or Google Calendar and adds the ticked items as all-day reminders at 9am. Gmail drafts wait in your Drafts folder: nothing is sent until you send it.</p>
    </section>`}
    <h2 class="h2" id="bj-imports">Workbook imports <span class="muted">${arcs.length + (arc ? 0 : book ? 1 : 0)}</span></h2>
    <div class="doc-list">
      ${!arc && book ? `<div class="doc-row biz-imp"><span class="q-main"><b>${esc(book.sourceName || 'Workbook')}</b><small>Current · imported ${fmtDate((book.importedAt || '').slice(0, 10))} · ${book.register.length} tabs up to tab ${book.seq?.tab || 0}</small></span>
        <label class="btn sm">${icon('upload')} Import newer<input type="file" class="biz-import2" accept=".xlsx,.xlsm" hidden></label></div>` : ''}
      ${arcs.map((a) => `<div class="doc-row biz-imp ${arc?.id === a.id ? 'is-on' : ''}"><span class="q-main"><b>${esc(a.sourceName || 'Workbook')}</b><small>Archived · imported ${fmtDate((a.importedAt || '').slice(0, 10))} · ${a.register.length} tabs up to tab ${a.seq?.tab || 0}</small></span>
        <span class="biz-imp-btns"><button class="btn sm biz-arc-view" data-id="${esc(a.id)}">${arc?.id === a.id ? 'Viewing' : 'View'}</button><button class="btn sm biz-arc-diff" data-id="${esc(a.id)}">Changes since</button><button class="icon-btn sm biz-arc-del" data-id="${esc(a.id)}" aria-label="Delete this archive">${icon('trash')}</button></span></div>`).join('')}
    </div>
    <p class="small muted">Each new import keeps the one it replaces here, so you can look back at any month and see what changed.</p>
    ${arc ? '' : `<div class="row-btns"><button class="btn" id="biz-towb">${icon('sheet')} Add app quotes &amp; invoices to the workbook</button></div>`}
    <div class="row-btns"><button class="btn primary" id="biz-xlsx">${icon('sheet')} Excel summary (${esc(label)})</button></div>
    <section class="panel biz-src"><p class="small"><b>Where these figures come from</b></p><ul class="small muted">
      <li>Invoices and quotes: ${esc(BIZ_SOURCES.book)}, plus those made in the app${book ? ` (workbook imported ${fmtDate(book.importedAt.slice(0, 10))})` : ''}.</li>
      <li>Revenue is each invoice's Subtotal ex VAT; money owed is its TOTAL inc VAT.</li>
      <li>Due date: ${esc(BIZ_SOURCES.due)}.</li>
      <li>Paid: ${esc(BIZ_SOURCES.paid)}, or marked paid on this page.</li>
      <li>Costs: ${esc(BIZ_SOURCES.cost)}.</li>
      <li>Marking an invoice paid here does not change the Excel workbook. Update the SUMMARY register there too.</li>
    </ul></section>`;

  const ticked = () => $$('.rem-tick').filter((c) => c.checked).map((c) => agenda[+c.dataset.i]);
  $('#rem-all')?.addEventListener('click', () => $$('.rem-tick').forEach((c) => (c.checked = true)));
  $('#rem-none')?.addEventListener('click', () => $$('.rem-tick').forEach((c) => (c.checked = false)));
  $('#rem-new')?.addEventListener('click', () => $$('.rem-tick').forEach((c) => (c.checked = !calSync[agenda[+c.dataset.i].id])));
  $('#rem-ics')?.addEventListener('click', async () => { const l = ticked(); if (!l.length) return toast('Tick at least one reminder', 'error'); try { await saveIcs(l, `FSCF reminders ${today()}`); } catch (err) { toast(err.message, 'error'); } });
  $('#rem-cal')?.addEventListener('click', async () => {
    const l = ticked();
    if (!l.length) return toast('Tick at least one reminder', 'error');
    if (!conn.mcp) return toast(CONNECT_HELP[conn.cal] || 'Google Calendar cannot be reached here. Use the calendar file instead.', 'error');
    const again = l.filter((it) => calSync[it.id]);
    if (again.length && !(await confirmBox('Some are in the calendar already', `${again.length} of the ticked reminders were added before. Add them again? (Untick them to skip.)`, 'Add again', false))) return;
    const bz = busy('Adding to Google Calendar…');
    const store = (await db.get('settings', 'calSync'))?.items || {};
    let n = 0;
    let fail = null;
    for (const it of l) {
      bz.update(`Adding ${n + 1} of ${l.length} to Google Calendar…`);
      try { const r = await addToCalendar(conn.mcp, it); store[it.id] = { at: new Date().toISOString(), date: it.date, eventId: r.eventId, link: r.link }; n++; }
      catch (err) { fail = err; break; }
    }
    await db.put('settings', { id: 'calSync', items: store });
    bz.done();
    if (fail) await dialog({ title: n ? `${n} added, then it stopped` : 'Not added', body: `<p>${esc(fail.code === 'schema' ? fail.message : connectorError(fail, CONNECTORS.CAL))}</p><p class="small muted">You can use "Calendar file" instead: it works without the connector.</p>` });
    else toast(`${n} reminder${n === 1 ? '' : 's'} added to Google Calendar`);
    refresh();
  });
  $('#rem-mail')?.addEventListener('click', async () => {
    const l = ticked();
    if (!l.length) return toast('Tick at least one reminder', 'error');
    if (!conn.mcp) return toast(CONNECT_HELP[conn.gmail] || 'Gmail cannot be reached here.', 'error');
    const bz = busy('Making a Gmail draft…');
    try { const r = await gmailDraft(conn.mcp, { to: lists.ownerEmail ? [lists.ownerEmail] : [], ...listEmail(l, today()) }); bz.done(); await dialog({ title: 'Draft in Gmail', body: `<p>The to-do list is in your Gmail Drafts${lists.ownerEmail ? '' : ' (add yourself as the recipient)'}.</p>${r.link ? `<p><a href="${esc(r.link)}" target="_blank" rel="noopener">Open the draft</a></p>` : ''}` }); }
    catch (err) { bz.done(); await dialog({ title: 'No draft made', body: `<p>${esc(connectorError(err, CONNECTORS.GMAIL))}</p>` }); }
  });
  $$('.biz-chase').forEach((b) => (b.onclick = async () => {
    const e = ledger.find((x) => x.id === b.dataset.id);
    if (!e) return;
    if (!conn.mcp) return toast(CONNECT_HELP[conn.gmail] || 'Gmail cannot be reached here.', 'error');
    const em = chaseEmail(e, book?.company || {});
    const r0 = await dialog({
      title: `Chase ${e.ref}${e.part ? ' ' + e.part : ''}`,
      body: `<p class="small">Makes a draft in your Gmail. Nothing is sent: check it and send it from Gmail.</p>
        <label class="field"><span>To</span><input name="to" value="${esc((e.emails || []).join(', '))}" placeholder="customer@example.ie"></label>
        <label class="field"><span>Subject</span><input name="subject" value="${esc(em.subject)}"></label>
        <label class="field"><span>Email</span><textarea name="body" rows="11">${esc(em.body)}</textarea></label>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Make Gmail draft', value: true, kind: 'primary' }],
    });
    if (r0.value !== true) return;
    const to = String(r0.data.to || '').split(/[,;\s]+/).map((x) => x.trim()).filter((x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x));
    const bz = busy('Making a Gmail draft…');
    try { const r = await gmailDraft(conn.mcp, { to, subject: r0.data.subject, body: r0.data.body }); bz.done(); await dialog({ title: 'Draft in Gmail', body: `<p>The chase email for ${esc(e.ref)} is in your Gmail Drafts${to.length ? '' : ' (add the customer\'s address there)'}.</p>${r.link ? `<p><a href="${esc(r.link)}" target="_blank" rel="noopener">Open the draft</a></p>` : ''}` }); }
    catch (err) { bz.done(); await dialog({ title: 'No draft made', body: `<p>${esc(connectorError(err, CONNECTORS.GMAIL))}</p>` }); }
  }));
  const jump = $('#biz-jump');
  if (jump) {
    jump.hidden = false;
    $$('.chip', jump).forEach((c) => { c.hidden = c.dataset.to !== 'biz-body' && c.dataset.to !== '__spend' && !$('#' + c.dataset.to); });
    $$('.chip', jump).forEach((c) => (c.onclick = () => {
      if (c.dataset.to === 'biz-body') return window.scrollTo({ top: 0, behavior: 'smooth' });
      if (c.dataset.to === '__spend') return go({ view: 'spend' });
      const t = $('#' + c.dataset.to);
      if (!t) return;
      const y = t.getBoundingClientRect().top + window.scrollY - (jump.getBoundingClientRect().bottom + 8);
      window.scrollTo({ top: y, behavior: 'smooth' });
    }));
  }
  $$('.biz-order .chip').forEach((b) => (b.onclick = () => { state.bizCustOrder = b.dataset.o; refresh(); }));
  $('#biz-wip-tile')?.addEventListener('click', () => { const f = $('#biz-wip-fold'); if (f) { f.open = true; f.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  $$('.biz-years:not(.biz-order) .chip').forEach((b) => (b.onclick = () => { state.bizYear = b.dataset.y; refresh(); }));
  $$('.biz-bar').forEach((b) => (b.onclick = b.onmouseenter = () => {
    $$('.biz-bar').forEach((x) => x.classList.toggle('on', x === b));
    const v = bars[+b.dataset.i];
    $('#biz-read').textContent = `${v.label} · ${money(v.v)} ex VAT`;
  }));
  // Long lists (overdue, customers, sites): first few rows, then "Show all" (owner: one section ran very long)
  const foldList = (list, n = 5) => {
    if (!list || list.dataset.folded) return;
    list.dataset.folded = '1';
    let seg = [];
    const close = (after) => {
      const rows = seg.filter((x) => x.classList.contains('doc-row'));
      if (rows.length > n + 1) {
        const extra = rows.slice(n);
        extra.forEach((r) => { r.hidden = true; });
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn sm ghost biz-more';
        b.textContent = `Show all ${rows.length} (${extra.length} more)`;
        b.onclick = () => { extra.forEach((r) => { r.hidden = false; }); b.remove(); };
        after.after(b);
      }
      seg = [];
    };
    const kids = [...list.children];
    kids.forEach((k, i) => {
      if (k.classList.contains('biz-group') && seg.length) close(kids[i - 1]);
      seg.push(k);
    });
    if (seg.length) close(kids[kids.length - 1]);
  };
  if (s.overdue.length) foldList($('#bj-overdue ~ .doc-list'));
  foldList($('#bj-cust ~ .doc-list'));
  foldList($('#bj-sites ~ .doc-list'));
  $$('.biz-cust:not(.biz-site)').forEach((r) => (r.onclick = () => { const x = $(`.biz-sites[data-i="${r.dataset.i}"]:not(.biz-site-drop)`); x.hidden = !x.hidden; }));
  $$('.biz-site').forEach((r) => (r.onclick = () => { const x = $(`.biz-site-drop[data-si="${r.dataset.i}"]`); x.hidden = !x.hidden; }));
  $$('.biz-soa').forEach((b) => (b.onclick = () => statementFor(b.dataset.id, ledger, book, conn)));
  $$('.biz-rename').forEach((b) => (b.onclick = async () => {
    const r = await dialog({
      title: `Customer name · ${b.dataset.id}`,
      body: `<p class="small">The name shown for this customer ID on the Business page and in its Excel summary. Leave blank to use the name read from your workbook.</p><label class="field"><span>Name</span><input name="n" value="${esc(b.dataset.name)}" placeholder="e.g. HSE Mid West"></label>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Save', value: true, kind: 'primary' }],
    });
    if (r.value !== true) return;
    const names = (await db.get('settings', 'bizNames'))?.names || {};
    if ((r.data.n || '').trim()) names[b.dataset.id] = r.data.n.trim();
    else names[b.dataset.id] = undefined;
    await db.put('settings', { id: 'bizNames', names: JSON.parse(JSON.stringify(names)) });
    refresh();
  }));
  $$('.biz-pay').forEach((b) => (b.onclick = () => { const e = ledger.find((x) => x.id === b.dataset.id); if (e) setPaid(e, b.dataset.paid === '1'); }));
  $$('.biz-open').forEach((b) => (b.onclick = () => {
    if (b.dataset.src === 'app') return go({ view: 'quote', quoteId: b.dataset.id });
    const e = ledger.find((x) => x.id === b.dataset.id);
    if (e) dialog({ title: `${e.ref}${e.part ? ' ' + e.part : ''}`, body: `<ul class="sheet-list small"><li>Workbook tab <b>${esc(e.id)}</b></li><li>${esc(e.custName || '')} (${esc(e.cust)})</li><li>${esc(e.site || '')}</li><li>Date ${fmtDate(e.date)} · due ${fmtDate(e.due)}${e.paidOn ? ` · paid ${fmtDate(e.paidOn)}` : ''}</li><li>Subtotal ${money(e.subtotal)} · total ${money(e.total)}</li><li>Status ${esc(Q_STATUSES[e.status] || e.status || 'not set')}</li>${e.cost ? `<li>Materials ${money(e.cost.materials)} · labour ${money(e.cost.labour)} (${esc(e.cost.from)})</li>` : ''}</ul>` });
  }));
  $('#biz-xlsx').onclick = async () => { const bz = busy('Making the Excel summary…'); try { await businessXlsx(s, label); } catch (err) { toast(err.message, 'error'); } bz.done(); };
  $('#biz-towb')?.addEventListener('click', () => addToWorkbook());
  $('#biz-arc-back')?.addEventListener('click', () => { state.bizArchive = null; refresh(); });
  $$('.biz-arc-view').forEach((b) => (b.onclick = () => { state.bizArchive = state.bizArchive === b.dataset.id ? null : b.dataset.id; state.bizYear = null; refresh(); }));
  $$('.biz-arc-diff').forEach((b) => (b.onclick = async () => {
    const a = arcs.find((x) => x.id === b.dataset.id);
    const cur = await quoteBook();
    if (!a || !cur) return;
    await dialog({ title: `Changes since ${fmtDate((a.importedAt || '').slice(0, 10))}`, body: changesHtml(compareBooks(a, cur), a).replace('The previous one is kept in Business › Workbook imports.', `Compared with the current workbook (${esc(cur.sourceName || '')}).`) });
  }));
  $$('.biz-arc-del').forEach((b) => (b.onclick = async () => {
    const a = arcs.find((x) => x.id === b.dataset.id);
    if (!a || !(await confirmBox('Delete this archive?', `${a.sourceName || 'Workbook'} imported ${fmtDate((a.importedAt || '').slice(0, 10))}. Your Excel file is not affected.`))) return;
    await db.remove('settings', a.id);
    if (state.bizArchive === a.id) state.bizArchive = null;
    refresh();
  }));
  $$('.biz-import2').forEach((inp) => (inp.onchange = async () => { if (inp.files[0]) await importQuoteBook(inp.files[0]); }));
  const imp = $('#biz-import');
  if (imp) imp.onchange = async () => { if (imp.files[0]) { await importQuoteBook(imp.files[0]); refresh(); } };
}

// Home screen: pick any site and collection to price, or the normal list
async function pricesHome() {
  const projects = (await db.all('projects')).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
  const collsOf = {};
  for (const p of projects) collsOf[p.id] = listCollections(await db.projectPlans(p.id));
  const r = await dialog({
    title: 'Prices',
    body: `<p class="small">Your normal price list applies everywhere. A site can have its own prices, and each collection on a site can have its own again (e.g. a later visit).</p>
      <button type="button" class="lib-card" id="ph-normal">${icon('list')}<span><b>Normal price list</b><small>${(lists.materials || []).length} products · used on every site</small></span>${icon('more')}</button>
      <label class="field"><span>Site</span><select name="p" id="ph-p">${projects.map((p) => `<option value="${p.id}">${esc(p.site)}${priceCount(p) || Object.keys(p.collPrices || {}).length ? ' ✦' : ''}</option>`).join('')}</select></label>
      <label class="field"><span>Prices for</span><select name="c" id="ph-c"></select></label>
      <p class="small muted">✦ = has its own prices.</p>`,
    buttons: [{ label: 'Close', value: false }, { label: 'Open prices', value: true, kind: 'primary' }],
    onOpen: (form) => {
      const fill = () => {
        const p = projects.find((x) => x.id === $('#ph-p', form).value);
        const cs = collsOf[p?.id] || [];
        $('#ph-c', form).innerHTML = `<option value="__site">Whole site${priceCount(p) ? ` (${priceCount(p)})` : ''}</option>` + (cs.length > 1 || (cs.length === 1 && cs[0] !== '') ? cs.map((c) => `<option value="${esc(c)}">Collection: ${esc(collLabel(c))}${priceCount(p, c) ? ` (${priceCount(p, c)})` : ''}</option>`).join('') : '');
      };
      $('#ph-p', form).addEventListener('change', fill);
      fill();
      $('#ph-normal', form).onclick = () => { form.dataset.normal = '1'; form.querySelector('.modal-actions button[type=button]')?.click(); };
    },
  });
  if (r.value !== true) {
    if (r.form?.dataset.normal) { state.allMats = true; openFolds.add('mats'); go({ view: 'settings' }); }
    return;
  }
  const p = projects.find((x) => x.id === r.data.p);
  if (p) await editSitePrices(p, r.data.c === '__site' ? null : r.data.c);
}

// Before a quote is made from a report: the cost (materials + labour), the
// margin to put on it, and prelims. The margin is for the owner only: the
// quote shows each door's price, never the cost or margin.
const MARGINS = [
  { id: 'x1.4', label: '× 1.4', hint: 'as your PD sheets (28.6% margin)', mult: 1.4 },
  { id: 'm40', label: '40% margin', hint: '÷ 0.6, as SERV PD MASTER', mult: 1 / 0.6 },
];
const marginMult = (choice, pct) => {
  const m = MARGINS.find((x) => x.id === choice);
  if (m) return m.mult;
  const p = Math.min(90, Math.max(0, Number(pct) || 0));
  return 1 / (1 - p / 100);
};
async function pricingStep(project, pd, pdNo) {
  const mat = pd.doors.reduce((a, d) => a + d.materials, 0);
  const lab = pd.doors.reduce((a, d) => a + d.labour, 0);
  const cost = mat + lab;
  const last = lists.lastMargin || { choice: pricingRule() === 'margin40' ? 'm40' : 'x1.4', pct: 35 };
  const noLabour = pd.items.filter((i) => i.status !== 'MISSING' && !i.labour).length;
  const r = await dialog({
    title: `Price the quote · ${project.site}`,
    body: `<p class="small"><b>${pd.doors.length}</b> failed door${pd.doors.length === 1 ? '' : 's'}. Only you see this: the quote shows each door's price, not the cost or margin.</p>
      <div class="ps-costs">
        <div><span>Materials</span><b>${money(mat)}</b></div>
        <div><span>Labour</span><b>${money(lab)}</b></div>
        <div class="ps-tot"><span>Cost</span><b>${money(cost)}</b></div>
      </div>
      ${pd.missing ? `<p class="small ps-warn">${pd.missing} item${pd.missing === 1 ? ' has' : 's have'} no rate yet (shown as MISSING at €0 in the pricing doc).</p>` : ''}
      ${noLabour ? `<p class="small muted">${noLabour} item${noLabour === 1 ? ' has' : 's have'} no labour set. Add labour in Settings › Products.</p>` : ''}
      <fieldset class="ps-set"><legend>Margin</legend>
        ${MARGINS.map((m) => `<label class="ps-opt"><input type="radio" name="mg" value="${m.id}" ${last.choice === m.id ? 'checked' : ''}><span><b>${m.label}</b><small>${m.hint}</small></span></label>`).join('')}
        <label class="ps-opt"><input type="radio" name="mg" value="pct" ${last.choice === 'pct' ? 'checked' : ''}><span><b>Margin %</b><small>of the selling price</small></span><input class="ps-pct" name="pct" type="number" inputmode="decimal" min="0" max="90" step="0.5" value="${esc(last.pct ?? 35)}"></label>
      </fieldset>
      <fieldset class="ps-set"><legend>Pre Lims</legend>
        <label class="field"><span>Cost € ex VAT (your margin is added on top)</span><input name="pl" type="number" inputmode="decimal" min="0" step="0.01" value="" placeholder="0.00"></label>
        <label class="field"><span>What it covers (for you)</span><input name="pln" placeholder="e.g. site set-up, access equipment, travel"></label>
      </fieldset>
      <div class="ps-costs ps-out">
        <div><span>Doors at selling price</span><b id="ps-sell"></b></div>
        <div><span>Your margin</span><b id="ps-margin"></b></div>
        <div><span>Pre Lims at selling price</span><b id="ps-pl"></b></div>
        <div class="ps-tot"><span>Quote total ex VAT</span><b id="ps-total"></b></div>
      </div>
      <p class="small muted">Next: choose the customer and site. Pricing doc: <b>${pdNo}</b>.</p>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Next', value: true, kind: 'primary' }],
    onOpen: (form) => {
      const upd = () => {
        const fd = Object.fromEntries(new FormData(form).entries());
        const mult = marginMult(fd.mg, fd.pct);
        const sell = pd.doors.reduce((a, d) => a + Math.round(d.exMargin * mult * 100) / 100, 0);
        const plCost = Number(fd.pl) || 0;
        const pl = Math.round(plCost * mult * 100) / 100;
        const allCost = cost + plCost;
        const allSell = sell + pl;
        $('#ps-sell', form).textContent = money(sell);
        $('#ps-margin', form).textContent = `${money(allSell - allCost)}${allSell ? ` (${((1 - allCost / allSell) * 100).toFixed(1)}%)` : ''}`;
        $('#ps-pl', form).textContent = money(pl);
        $('#ps-total', form).textContent = money(sell + pl);
      };
      form.addEventListener('input', upd);
      form.addEventListener('change', upd);
      $('.ps-pct', form).addEventListener('focus', () => { $('input[value=pct]', form).checked = true; upd(); });
      upd();
    },
  });
  if (r.value !== true) return null;
  const choice = r.data.mg || 'x1.4';
  await saveLists({ lastMargin: { choice, pct: Number(r.data.pct) || 0 } });
  const mult = marginMult(choice, r.data.pct);
  const plCost = Math.round((Number(r.data.pl) || 0) * 100) / 100;
  return { mult, choice: choice === 'pct' ? `${Number(r.data.pct) || 0}%` : choice, preLims: Math.round(plCost * mult * 100) / 100, preLimsCost: plCost, preLimsNote: (r.data.pln || '').trim() };
}

async function quoteFromReport(project) {
  const book = await quoteBook();
  if (!book) return toast('Import your INVOICES AND QUOTES workbook first (Quotes & invoices).', 'error');
  if (!project) {
    const projects = (await db.all('projects')).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    if (!projects.length) return toast('No projects yet', 'error');
    const r = await dialog({
      title: 'Quote from which report?',
      body: `<label class="field"><span>Project</span><select name="p">${projects.map((p) => `<option value="${p.id}">${esc(p.site)}${p.client ? ' · ' + esc(p.client) : ''}</option>`).join('')}</select></label>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Next', value: true, kind: 'primary' }],
    });
    if (r.value !== true) return;
    project = projects.find((p) => p.id === r.data.p);
  }
  const doors = await db.projectDoors(project.id);
  const pd = priceDoors(doors, book, pricingRule());
  if (!pd.doors.length) return toast('No failed doors in this report to price.', 'error');
  const appDocs = await db.all('quotes');
  const pdNo = 'PD-' + pad3(nextPd(book, appDocs));
  const setup = await pricingStep(project, pd, pdNo);
  if (!setup) return;
  const priced2 = priceDoors(doors, book, setup.mult);
  const pick = await pickCustomer(book);
  if (!pick) return;
  const nx = nextNumbers(book, appDocs);
  const notes = [...DEFAULT_WORKS_NOTES];
  const vat = vatPrecedent(book, pick.cust.id, 'FDREM') ?? 0.135;
  const doc = await db.put('quotes', {
    id: db.uid(), kind: 'Q', tab: nx.tab, quote: nx.quote, inv: '', part: '', date: today(), days: 30,
    cust: pick.cust, site: pick.site, po: pick.po || '', workType: 'FDREM', status: 'PROC',
    vatRate: vat, vatMode: vat === 0 ? 'rct' : 'normal', preLims: setup.preLims, preLimsCost: setup.preLimsCost, preLimsNote: setup.preLimsNote, fuel: 0, specialOrder: '',
    items: priced2.doors.map((d) => ({ desc: d.label, qty: 1, unit: d.price, doorId: d.doorId })),
    notes, mult: setup.mult, marginChoice: setup.choice,
    p1Terms: QTERMS.worksQuote.replace('13.5%', `${+(vat * 100).toFixed(1)}%`),
    projectId: project.id, pd: pdNo,
    matCost: Math.round(priced2.doors.reduce((a, d) => a + d.materials, 0) * 100) / 100,
    labCost: Math.round(priced2.doors.reduce((a, d) => a + d.labour, 0) * 100) / 100,
  });
  go({ view: 'quote', quoteId: doc.id });
}

// ---------- Ask Claude ----------
// A chat that looks through the sites, doors and reports on this device and
// changes details when asked; every change is shown first with Apply / Skip.
const chat = { messages: [], items: [], busy: false, cost: 0 };
const AI_SUGGEST = ['Which doors failed on my last site, and why?', 'What inspections are due in the next month?', 'Summarise the latest report for a site', 'Mark door 012 as failed with a loose handle'];

const mdLite = (t) => {
  const lines = esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split('\n');
  let html = '';
  let inList = false;
  for (const l of lines) {
    const m = /^\s*(?:[-•*]|\d+[.)])\s+(.*)$/.exec(l);
    if (m) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${m[1]}</li>`; continue; }
    if (inList) { html += '</ul>'; inList = false; }
    html += l.trim() ? `<p>${l}</p>` : '';
  }
  return html + (inList ? '</ul>' : '');
};

async function pdfText(blob, max) {
  const lib = await loadPdfJs();
  const pdf = await lib.getDocument({ data: await blob.arrayBuffer() }).promise;
  let out = '';
  for (let i = 1; i <= pdf.numPages && out.length < max; i++) {
    const tc = await (await pdf.getPage(i)).getTextContent();
    out += `\n--- page ${i} ---\n` + tc.items.map((x) => x.str + (x.hasEOL ? '\n' : ' ')).join('');
  }
  return out.slice(0, max);
}

const aiCtx = {
  confirm: (card) => new Promise((resolve) => {
    chat.items.push({ kind: 'card', card, state: 'pending', resolve });
    drawChat();
  }),
  applyFrequency: (p) => applyFrequency(p),
  productsFor: async (def, door) => defaultProductsFor(def, siteMaterials(await db.get('projects', door.projectId), doorColl(door, door.planId ? await db.get('plans', door.planId) : null)), db.uid),
  pdfText,
  questionText: (d, plan) => {
    const qs = questionsFor(d, kitOf(kindOfDoor(d, plan)).questions || []);
    const answered = qs.filter((q) => d.checks?.[q.id]?.answer).map((q) => ({ question: q.text, answer: d.checks[q.id].answer, ...(d.checks[q.id].note ? { note: d.checks[q.id].note } : {}) }));
    return { answered, unanswered: qs.length - answered.length };
  },
};

function drawChat() {
  const log = $('#ai-log');
  if (!log) return;
  const card = (it, i) => {
    const c = it.card;
    const btns = it.state === 'pending'
      ? `<div class="ai-card-btns"><button class="btn ai-skip" data-i="${i}">Skip</button><button class="btn primary ai-apply" data-i="${i}">${icon('check')} Apply</button></div>`
      : it.state === 'applied' ? `<div class="ai-card-btns"><span class="ai-done">${icon('check')} Applied</span><button class="btn ghost sm ai-undo" data-i="${i}">${icon('undo')} Undo</button></div>`
        : `<div class="ai-card-btns"><span class="ai-done muted">${it.state === 'undone' ? 'Undone' : 'Skipped'}</span></div>`;
    return `<div class="ai-change is-${it.state}"><b>${esc(c.summary)}</b>
      ${c.items.map((x) => `<div class="ai-chg-item"><span>${esc(x.title)}</span><ul>${x.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>`).join('')}
      ${c.problems?.length ? `<p class="small muted">Left out: ${esc(c.problems.join('; '))}</p>` : ''}${btns}</div>`;
  };
  log.innerHTML = (chat.items.length ? '' : `<div class="ai-hello">${icon('spark')}<p><b>Ask me about your sites, doors and reports.</b> I can also change details for you; you'll see every change first and tap Apply or Skip.</p>
      <div class="ai-suggest">${AI_SUGGEST.map((s) => `<button class="chip ai-sug">${esc(s)}</button>`).join('')}</div>
      <p class="small muted">Uses your Claude key from Settings. What you ask, and the records Claude looks at, are sent to Anthropic to answer.</p></div>`)
    + chat.items.map((it, i) => it.kind === 'user' ? `<div class="ai-msg is-user">${esc(it.text)}</div>`
      : it.kind === 'claude' ? `<div class="ai-msg is-claude">${mdLite(it.text)}</div>`
        : it.kind === 'act' ? `<div class="ai-act">${esc(it.text)}…</div>`
          : it.kind === 'error' ? `<div class="ai-msg is-error">${esc(it.text)}</div>`
            : card(it, i)).join('')
    + (chat.busy ? '<div class="ai-act ai-thinking"><span class="spinner"></span> Claude is working…</div>' : '')
    + (chat.cost && priced() ? `<p class="ai-cost">This chat so far: about ${usd(chat.cost)}</p>` : '');
  $$('.ai-sug', log).forEach((b) => (b.onclick = () => { $('#ai-q').value = b.textContent; $('#ai-q').focus(); }));
  $$('.ai-apply, .ai-skip', log).forEach((b) => (b.onclick = () => {
    const it = chat.items[Number(b.dataset.i)];
    if (it.state !== 'pending') return;
    it.state = b.classList.contains('ai-apply') ? 'applied' : 'skipped';
    it.resolve(it.state === 'applied' ? 'apply' : 'skip');
    drawChat();
  }));
  $$('.ai-undo', log).forEach((b) => (b.onclick = async () => {
    const it = chat.items[Number(b.dataset.i)];
    try { await it.card.undo(); it.state = 'undone'; toast('Change undone'); } catch (err) { toast('Undo failed: ' + err.message, 'error'); }
    drawChat();
  }));
  const send = $('#ai-send');
  if (send) send.disabled = chat.busy;
  log.lastElementChild?.scrollIntoView({ block: 'end' });
}

async function renderAssistant() {
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Ask Claude</b><small>Your sites, doors and reports</small></div>
      <button class="btn ghost sm" id="ai-new">New chat</button>
    </header>
    <main class="page ai-page"><div class="ai-log" id="ai-log"></div></main>
    <form class="ai-input" id="ai-form">
      <textarea id="ai-q" rows="1" placeholder="Ask about a site, door or report…" enterkeyhint="send"></textarea>
      <button class="btn primary" id="ai-send" type="submit" aria-label="Send">${icon('up')}</button>
    </form>`;
  $('#back').onclick = back;
  $('#ai-new').onclick = () => {
    if (chat.busy) return toast('Wait for Claude to finish first');
    for (const it of chat.items) if (it.state === 'pending') it.resolve('skip');
    Object.assign(chat, { messages: [], items: [], cost: 0 });
    drawChat();
  };
  const q = $('#ai-q');
  q.oninput = () => { q.style.height = 'auto'; q.style.height = Math.min(140, q.scrollHeight) + 'px'; };
  $('#ai-form').onsubmit = (e) => {
    e.preventDefault();
    const text = q.value.trim();
    if (!text || chat.busy) return;
    q.value = '';
    q.style.height = 'auto';
    askClaude(text);
  };
  drawChat();
}

async function askClaude(text) {
  if (!lists.aiKey) {
    const r = await dialog({
      title: 'Ask Claude is not set up',
      body: `<p>Ask Claude uses your own Anthropic API key, the same one as the drawing reader, added once in <b>Settings › Drawing reader</b>. Each question costs a few cents, billed by Anthropic.</p>`,
      buttons: [{ label: 'Not now', value: false }, { label: 'Open Settings', value: 'set', kind: 'primary' }],
    });
    if (r.value === 'set') go({ view: 'settings' });
    return;
  }
  const mark = chat.messages.length;
  chat.items.push({ kind: 'user', text });
  chat.messages.push({ role: 'user', content: text });
  chat.busy = true;
  drawChat();
  const run = makeRunner(aiCtx);
  const system = systemPrompt(fmtDate(todayDublin()), lists.inspector || '');
  const unlock = await keepAwake();
  try {
    const R = await reader();
    for (let turn = 0; turn < 25; turn++) {
      const res = await R.chatTurn(lists.aiKey, { system, tools: AI_TOOLS, messages: chat.messages });
      const u = res.usage || {};
      chat.cost += ((u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) * 1.25 + (u.cache_read_input_tokens || 0) * 0.1) * 4 / 1e6 + (u.output_tokens || 0) * 20 / 1e6;
      chat.messages.push({ role: 'assistant', content: res.content });
      for (const b of res.content) if (b.type === 'text' && b.text.trim()) chat.items.push({ kind: 'claude', text: b.text.trim() });
      if (res.stop_reason === 'pause_turn') continue;
      if (res.stop_reason === 'refusal') { chat.items.push({ kind: 'error', text: 'Claude declined to answer that.' }); break; }
      if (res.stop_reason === 'max_tokens') { chat.items.push({ kind: 'error', text: 'The answer was cut short. Ask for less at once.' }); break; }
      if (res.stop_reason !== 'tool_use') break;
      const results = [];
      for (const t of res.content.filter((b) => b.type === 'tool_use')) {
        chat.items.push({ kind: 'act', text: activityText(t.name, t.input) });
        drawChat();
        try {
          results.push({ type: 'tool_result', tool_use_id: t.id, content: JSON.stringify(await run(t.name, t.input)) });
        } catch (err) {
          results.push({ type: 'tool_result', tool_use_id: t.id, content: err.message || String(err), is_error: true });
        }
      }
      chat.messages.push({ role: 'user', content: results });
      drawChat();
    }
  } catch (err) {
    console.error(err);
    chat.messages.length = mark; // forget the failed question so the chat can carry on
    const msg = err?.status === 401 ? 'Your Claude key was not accepted. Check it in Settings › Drawing reader.'
      : /fetch|network|load failed/i.test(err?.message || '') ? 'No internet connection. Try again when you have signal.'
        : 'Claude could not answer: ' + (err?.message || err);
    chat.items.push({ kind: 'error', text: msg });
  } finally {
    unlock?.();
    chat.busy = false;
    drawChat();
  }
}

async function importFieldwire(file) {
  const b = busy('Reading the report…');
  let fw;
  try { fw = await readFieldwire(file); } catch (err) { b.done(); return toast('Could not read that report: ' + err.message, 'error'); }
  b.done();
  if (!fw.doors.length) return toast('No tasks / doors found in that report.', 'error');
  // Fieldwire attributes (height, width, wall, undercut, finish…) onto the door's fields
  for (const d of fw.doors) {
    if (!d.text) continue;
    const { attrs, swing, handing } = readFwAttrs(d.text, lists.fieldSections || DEFAULT_FIELD_SECTIONS);
    d.attrs = attrs;
    const sw = (swing || handing || '').toUpperCase();
    const base = /SADD/.test(sw) ? 'SADD' : /DADD/.test(sw) ? 'DADD' : /SASD/.test(sw) ? 'SASD' : '';
    const hand = /LEFT|\bLH\b/.test(sw + ' ' + (handing || '').toUpperCase()) ? 'LH' : /RIGHT|\bRH\b/.test(sw + ' ' + (handing || '').toUpperCase()) ? 'RH' : '';
    const cand = base === 'SASD' && hand ? `SASD ${hand}` : base === 'DADD' ? 'DADD' : '';
    if (cand && LEAF_CONFIGS.includes(cand)) d.leaf = cand;
  }
  // does the checklist match one we already have?
  const norm = (x) => x.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const want = fw.checklist.map(norm).sort().join('|');
  const match = fw.checklist.length ? kindIds().find((k) => (kitOf(k).questions || []).filter((q) => q.text?.trim() && !q.hidden).map((q) => norm(q.text)).sort().join('|') === want) : null;
  const plans = [...new Set(fw.doors.map((d) => d.plan).filter(Boolean))];
  const withRecs = fw.doors.filter((d) => d.recommendations.length).length;
  const r = await dialog({
    title: 'New project from a report',
    body: `<p>Found <b>${fw.doors.length} doors</b>${plans.length ? ` on ${plans.length} drawing${plans.length === 1 ? '' : 's'}` : ''}, ${withRecs} with recommendations${fw.checklist.length ? `, and a ${fw.checklist.length}-question checklist` : ''}.</p>
      <label class="field"><span>Site</span><input name="site" required value="${esc(fw.site)}"></label>
      <div class="grid2"><label class="field"><span>Client</span><input name="client" placeholder="e.g. HSE"></label>
        <label class="field"><span>Inspection date</span><input type="date" name="date" value="${esc(fw.date)}"></label></div>
      <label class="field"><span>Address / Eircode</span><input name="address" value="${esc(fw.eircode)}"></label>
      <label class="field"><span>Inspection frequency</span><select name="frequency">${freqOpts('')}</select><small class="muted">Each door's next inspection due date is worked out from its inspection date.</small></label>
      ${fw.checklist.length ? `<label class="field"><span>Checklist</span><select name="kit">
        ${match ? `<option value="${match}" selected>Use "${esc(kitOf(match).name)}" (same questions)</option>` : `<option value="__new" selected>Create "${esc(fw.checklist.length + ' point check')}" from the report</option>`}
        ${kindIds().filter((k) => k !== match).map((k) => `<option value="${k}">${esc(kitOf(k).name)}</option>`).join('')}</select></label>` : ''}
      <p class="muted small">Doors come in <b>not yet placed</b>. Add the drawing on the Plans tab, then use <b>Place</b> to tap each door onto it. Doors with recommendations come in as Fail, with each recommendation as a repair action; the others as Pass.</p>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Create project', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return;
  const bz = busy('Creating the project…');
  try {
    let kind = r.data.kit || 'fd';
    if (kind === '__new') {
      kind = 'c-' + db.uid().slice(0, 8);
      const name = `Fire doors – ${fw.checklist.length} point check`;
      await saveLists({
        customKits: [...(lists.customKits || []), { id: kind, base: 'fd', name }],
        kits: { ...(lists.kits || {}), [kind]: { name, item: 'Door', report: `${fw.checklist.length} Point Fire Door Inspection Report`, questions: fw.checklist.map((text, i) => ({ id: `${kind}-${i + 1}`, text, defect: guessDefect(text, lists.defects || []) || undefined })) } },
      });
    }
    const zones = [];
    for (const d of fw.doors) if (d.zoneNo && !zones.some((z) => z.no === d.zoneNo)) zones.push({ no: d.zoneNo, name: d.zoneName });
    const maxNo = Math.max(0, ...fw.doors.map((d) => d.no || 0));
    const project = await db.put('projects', {
      id: db.uid(), site: r.data.site.trim() || fw.site, client: r.data.client.trim(), address: r.data.address.trim(), date: r.data.date || today(),
      workType: 'Fire door inspection', scheme: lists.lastScheme || DEFAULT_SCHEME, zones, nextPin: maxNo + 1, sourceReport: fw.title,
    });
    for (const d of [...fw.doors].sort((a, c) => a.no - c.no)) {
      const notes = [
        d.plan ? `Source plan: ${d.plan}` : '',
        d.rating ? `Door rating: ${d.rating}` : '',
        d.rfid ? `RFID tag: ${d.rfid}` : '',
        d.tags.length ? `Tags: ${d.tags.join(', ')}` : '',
        d.messages.length ? `Notes: ${d.messages.join(' · ')}` : '',
      ].filter(Boolean).join('\n');
      await saveDoor({
        id: db.uid(), projectId: project.id, planId: null, collection: '', pinNo: d.no, x: null, y: null, kind,
        ref: d.ref, location: d.location, doorType: d.doorType, leaf: '', zoneNo: d.zoneNo, zoneName: d.zoneName, risk: '', category: '',
        sourcePlan: d.plan, status: d.recommendations.length ? 'fail' : 'pass', defects: [], actions: d.recommendations, checks: {}, materials: [],
        ...(d.attrs && Object.keys(d.attrs).length ? { attrs: d.attrs, replacement: d.attrs.h || d.attrs.w ? 'df' : '' } : {}),
        ...(d.leaf ? { leaf: d.leaf } : {}),
        notes, inspectedOn: r.data.date || fw.date || '', inspectedBy: lists.inspector || '',
      }, [`Imported from report "${fw.title}"`]);
    }
    // keep the original report with the project
    await addBlob(project.id, file, file.name, 'Reports', { notes: 'Original report this project was created from' });
    bz.done();
    toast(`${fw.doors.length} doors imported. Add the drawing, then tap Place`);
    go({ view: 'project', projectId: project.id, tab: 'plans' });
  } catch (err) {
    bz.done();
    console.error(err);
    toast('Import failed: ' + err.message, 'error');
  }
}

const freqOpts = (cur) => `<option value="">Not set</option>${FREQUENCIES.map(([n, t]) => `<option value="${n}" ${Number(cur) === n ? 'selected' : ''}>${t}</option>`).join('')}`;

// The site's visit frequency changed: work out every inspected door's next due date again
async function applyFrequency(project) {
  const f = Number(project.frequency) || 0;
  if (!f) return;
  let n = 0;
  for (const d of await db.projectDoors(project.id)) {
    if (!d.inspectedOn) continue;
    const due = addMonths(d.inspectedOn, f);
    if (due !== d.nextDue) { await saveDoor({ ...d, nextDue: due }, [`Next inspection due set from the site's frequency (${freqText(f).toLowerCase()})`]); n++; }
  }
  if (n) toast(`Next inspection due updated on ${n} door${n === 1 ? '' : 's'} (${freqText(f).toLowerCase()})`);
}

async function editProject(existing) {
  const p = existing || { client: '', site: '', address: '', date: today(), scheme: lists.lastScheme || DEFAULT_SCHEME };
  const cur = schemeById(p.scheme) ? p.scheme : DEFAULT_SCHEME;
  const allProjects = await db.all('projects');
  const groupNames = [...new Set(allProjects.map((x) => x.group).filter(Boolean))].sort();
  const clientNames = [...new Set(allProjects.map((x) => x.client).filter(Boolean))].sort();
  // every type of work: the saved list, plus each checklist (inspection type) by name
  const wtNow = p.workType ?? (existing ? '' : 'Fire door inspection');
  const workTypeOpts = [...new Set([...(lists.workTypes || DEFAULT_WORK_TYPES), ...kindIds().filter((k) => !['fd', 'dampers', 'alarm', 'emlight', 'ext', 'fstop'].includes(k)).map((k) => kitOf(k).name), ...(wtNow ? [wtNow] : []), ...(existing ? [''] : [])])];
  setTimeout(() => {
    const sel = $('#pf-type');
    const other = $('#pf-type-other');
    if (sel && other) sel.onchange = () => { other.hidden = sel.value !== '__other'; if (!other.hidden) other.focus(); };
  }, 0);
  const custs = await customerList();
  const curCust = (p.customerCode || '').toUpperCase();
  setTimeout(() => {
    const cs = $('#pf-cust');
    if (cs) cs.onchange = async () => {
      if (cs.value !== '__new') return;
      const rec = await editCustomer(null, { company: $('#pf-client')?.value || '' });
      if (rec) { cs.insertAdjacentHTML('afterbegin', `<option value="${esc(rec.code)}">${esc(customerLabel(rec))}</option>`); cs.value = rec.code; if ($('#pf-client') && !$('#pf-client').value) $('#pf-client').value = rec.company || rec.name; }
      else cs.value = curCust;
    };
  }, 0);
  const r = await dialog({
    title: existing ? 'Project details' : 'New project',
    body: `
      <label class="field"><span>Site name</span><input name="site" id="pf-site" required value="${esc(p.site)}" placeholder="e.g. Tearmann Ward, Cavan General"></label>
      <label class="field"><span>Client</span><input name="client" id="pf-client" value="${esc(p.client)}" placeholder="e.g. HSE Estates" list="pf-clients"></label>
      <div class="grid2">
        <label class="field"><span>Group</span><input name="group" id="pf-group" value="${esc(p.group || '')}" placeholder="e.g. Cavan / Monaghan, or Block B" list="pf-groups" autocomplete="off"></label>
        <label class="field"><span>Type of work</span><select name="workType" id="pf-type">${workTypeOpts.map((t) => `<option value="${esc(t)}" ${t === wtNow ? 'selected' : ''}>${esc(t || 'None')}</option>`).join('')}<option value="__other">Other – type your own…</option></select>
          <input name="workTypeOther" id="pf-type-other" placeholder="e.g. Fire curtain check" autocomplete="off" hidden></label>
      </div>
      <datalist id="pf-groups">${groupNames.map((g) => `<option value="${esc(g)}"></option>`).join('')}</datalist>
      <label class="field"><span>Customer</span><select name="customerCode" id="pf-cust"><option value="">Not set</option>${custs.map((c) => `<option value="${esc(c.code)}" ${c.code === curCust ? 'selected' : ''}>${esc(customerLabel(c))}</option>`).join('')}<option value="__new">+ New customer…</option></select></label>
      <label class="check-line"><input type="checkbox" name="portalShare" ${p.portalShare ? 'checked' : ''}> <span>Share this site with the customer on the customer portal</span></label>
      <datalist id="pf-clients">${clientNames.map((g) => `<option value="${esc(g)}"></option>`).join('')}</datalist>
      <label class="field"><span>Address</span><input name="address" id="pf-address" value="${esc(p.address)}" placeholder="Town, county / Eircode"></label>
      <div class="grid2">
        <label class="field"><span>Inspection date</span><input type="date" name="date" id="pf-date" value="${esc(p.date)}"></label>
        <label class="field"><span>Inspection frequency</span><select name="frequency">${freqOpts(p.frequency)}</select><small class="muted">Each door's next inspection due date is worked out from its inspection date.</small></label>
      </div>
      <label class="field"><span>Fire alarm zones (one per line: number, name)</span>
        <textarea name="zones" id="pf-zones" rows="4" placeholder="1, Main entrance\n2, East wing ground floor\n3, Stair core">${esc(zonesToText(p.zones))}</textarea>
        <small class="muted">Typing a zone number on a door fills in its name. New zones typed on doors are added here.</small></label>
      <fieldset class="scheme-set">
        <legend>Status scheme</legend>
        ${allSchemes().map((sc) => `
          <label class="scheme-opt">
            <input type="radio" name="scheme" value="${sc.id}" ${sc.id === cur ? 'checked' : ''}>
            <span><b>${esc(sc.name)}</b><small>${esc(sc.hint)}</small></span>
          </label>`).join('')}
        <small class="muted">Make your own wording in Settings → Status schemes.</small>
      </fieldset>`,
    buttons: [{ label: 'Cancel', value: false }, { label: existing ? 'Save' : 'Create project', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return null;
  const { zones: zonesRaw, workTypeOther, ...form } = r.data;
  if (form.customerCode === '__new') form.customerCode = curCust;
  form.portalShare = !!r.data.portalShare;
  if (form.workType === '__other') form.workType = (workTypeOther || '').trim();
  r.data.workType = form.workType;
  form.frequency = Number(form.frequency) || 0;
  const rec = await db.put('projects', { ...p, ...form, zones: parseZones(zonesRaw), id: p.id || db.uid(), nextPin: p.nextPin || 1 });
  if (existing && form.frequency && form.frequency !== (Number(p.frequency) || 0)) await applyFrequency(rec);
  if (r.data.scheme && r.data.scheme !== lists.lastScheme) await saveLists({ lastScheme: r.data.scheme });
  const wt = (r.data.workType || '').trim();
  if (wt && !(lists.workTypes || DEFAULT_WORK_TYPES).includes(wt)) await saveLists({ workTypes: [...(lists.workTypes || DEFAULT_WORK_TYPES), wt] });
  if (!existing) go({ view: 'project', projectId: rec.id, tab: 'plans' });
  else refresh();
  return rec;
}

async function loadDemo() {
  const b = busy('Creating demo project…');
  try {
    const project = await db.put('projects', {
      id: db.uid(), site: 'DEMO – Rosewood Nursing Home', client: 'Example client', address: 'Bailieborough, Co. Cavan', date: today(), nextPin: 1, demo: true, scheme: 'passfail', group: 'Demo – Cavan', workType: 'Fire door inspection',
    });
    const canvas = drawDemoPlan();
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.9));
    const thumb = await thumbFromCanvas(canvas);
    const plan = await db.put('plans', { id: db.uid(), projectId: project.id, name: 'Ground floor', blob, thumb, width: canvas.width, height: canvas.height, order: 0 });
    const demoDoors = [
      { x: 0.15, y: 0.44, ref: 'GF-01', location: 'Bedroom 1', status: 'pass', doorType: 'E30Sa (FD30S)' },
      { x: 0.36, y: 0.44, ref: 'GF-02', location: 'Bedroom 2', status: 'fail', doorType: 'E30Sa (FD30S)', defects: [0, 4] },
      { x: 0.57, y: 0.44, ref: 'GF-03', location: 'Day room', status: 'fail', doorType: 'E30Sa (FD30S)', defects: [3, 7, 18] },
      { x: 0.73, y: 0.44, ref: 'GF-04', location: 'Store', status: 'no_access', doorType: 'E30 (FD30)' },
      { x: 0.19, y: 0.56, ref: 'GF-05', location: 'Kitchen', status: 'repaired', doorType: 'E60Sa (FD60S)' },
      { x: 0.42, y: 0.56, ref: 'GF-06', location: 'Dining', status: 'not_inspected', doorType: '' },
      { x: 0.835, y: 0.44, ref: 'GF-08', location: 'Office', status: 'na', doorType: 'Non-rated' },
      { x: 0.875, y: 0.56, ref: 'GF-07', location: 'Stair core', status: 'fail', doorType: 'E60Sa (FD60S)', defects: [1, 9] },
    ];
    let n = 1;
    for (const d of demoDoors) {
      await db.put('doors', {
        id: db.uid(), projectId: project.id, planId: plan.id, pinNo: n, x: d.x, y: d.y, ref: String(n++).padStart(3, '0'), location: d.location,
        status: d.status, doorType: d.doorType, leaf: 'Single leaf',
        defects: (d.defects || []).map((i) => ({ ...DEFAULT_DEFECTS[i], qty: 1 })),
        actions: d.defects ? ['Repair / upgrade on site'] : [],
        checks: ['not_inspected', 'no_access', 'na'].includes(d.status) ? {} : Object.fromEntries(DEFAULT_QUESTIONS.map((q, i) => [q.id, { text: q.text, answer: d.defects && i % 3 === 1 ? 'fail' : 'pass' }])),
        materials: d.defects ? [{ id: db.uid(), name: 'Intumescent + smoke seal 15 × 4 mm (2.1 m) — example price', unit: 'length', qty: 3, cost: 6.5 }] : [],
        notes: '', inspectedOn: d.status === 'not_inspected' ? '' : today(), inspectedBy: 'Demo',
      });
    }
    await db.put('projects', { ...project, nextPin: n });
    b.done();
    go({ view: 'project', projectId: project.id, tab: 'plans' });
  } catch (e) {
    b.done();
    toast(e.message, 'error');
  }
}

// ---------- Project screen ----------
async function renderProject() {
  if (state.projectId) rememberSite(state.projectId);
  const project = await db.get('projects', state.projectId);
  if (!project) return go({ view: 'projects' }, { replace: true });
  useScheme(project);
  const allPlans = await db.projectPlans(project.id);
  const allDoors = await db.projectDoors(project.id);
  const files = await projectFiles(project.id);
  const tab = state.tab || 'plans';
  const colls = listCollections(allPlans);
  const coll = activeCollection(project, allPlans, state.coll);
  const plans = plansIn(allPlans, coll);
  const planIds = new Set(plans.map((p) => p.id));
  const doors = allDoors.filter((d) => planIds.has(d.planId) || (!d.planId && inColl(d.collection || '', coll)));
  state.curColl = coll;
  state.collText = colls.length > 1 ? (coll === '*' ? 'All collections' : collLabel(coll)) : '';

  app.innerHTML = `
    <header class="bar themed">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>${esc(project.site || 'Untitled site')}</b><small>${esc([project.client, fmtDate(project.date), freqText(project.frequency).toLowerCase()].filter(Boolean).join(' · '))}</small></div>
      ${project.loc || (project.address || '').trim() ? `<a class="icon-btn" id="proj-map" href="${esc(mapsDirections(project))}" target="_blank" rel="noopener" aria-label="Directions in Google Maps" title="Directions in Google Maps">${icon('pin')}</a>` : `<button type="button" class="icon-btn" id="proj-map-none" aria-label="Directions: add the site address first">${icon('pin')}</button>`}
      <button class="icon-btn" id="proj-edit" aria-label="Project details">${icon('more')}</button>
    </header>
    <nav class="tabs" role="tablist">
      ${[['plans', 'Plans', allPlans.length], ['doors', 'Doors', doors.length], ['repairs', 'Repairs', ''], ['files', 'Files', files.length || ''], ['export', 'Export', '']].map(([id, label, n]) =>
        `<button role="tab" class="tab ${tab === id ? 'is-on' : ''}" data-tab="${id}" aria-selected="${tab === id}">${label}${n !== '' ? ` <span class="tab-n">${n}</span>` : ''}</button>`).join('')}
    </nav>
    <main class="page" id="tab-body"></main>
  `;
  if (liveKeys(project).length) noteWeather(project.id);
  $('#back').onclick = back;
  $('#proj-map-none')?.addEventListener('click', () => { toast("Add the site's address (or Eircode) in its details first: tap … at the top right"); });
  $('#proj-edit').onclick = () => editProject(project);
  $$('.tab').forEach((t) => (t.onclick = () => go({ ...state, tab: t.dataset.tab }, { replace: true })));
  const body = $('#tab-body');
  if (tab === 'plans') {
    custCache = await customerList().catch(() => []);
    renderPlansTab(body, project, allPlans, allDoors, coll);
    $$('[data-edit-site]', body).forEach((b) => (b.onclick = () => editProject(project)));
    $$('[data-site-mail]', body).forEach((b) => (b.onclick = () => openMailbox({ title: `Emails: ${project.site || 'site'}`, query: siteMailQuery(project), projectId: project.id })));
    return;
  }
  if (tab === 'files') return renderFilesTab(body, project, files, { plans: allPlans });
  // Doors and Export work on one collection at a time (or all)
  body.innerHTML = '<div id="coll-bar"></div><div id="tab-inner"></div>';
  if (colls.length > 1) {
    $('#coll-bar').innerHTML = `
      <label class="coll-bar">${icon('plan')}<span>Collection</span>
        <select id="coll-sel">
          ${collOptions(colls, coll)}
          <option value="*" ${coll === '*' ? 'selected' : ''}>All collections</option>
        </select>
      </label>`;
    $('#coll-sel').onchange = (e) => pickCollection(project, e.target.value);
  }
  if (tab === 'doors') renderDoorsTab($('#tab-inner'), project, plans, doors);
  else if (tab === 'repairs') renderRepairsTab($('#tab-inner'), project, plans, doors);
  else renderExportTab($('#tab-inner'), project, plans, doors);
}

// ---------- Start / End service bar (project screen) ----------
const fmtWhen = (iso) => new Date(iso).toLocaleString('en-IE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const planSvcName = (plan) => [plan.collection ? collLabel(plan.collection) : '', plan.name].filter(Boolean).join(' › ');

// Status and button for one drawing's service. `full` adds Reopen (Export tab).
// Time on the job, shown only in the app (never in reports or exports).
// Tap it for the dated log of every work session.
function timerChip(project, key) {
  const sv = project.services?.[key];
  if (!sv) return '';
  const closed = sessionsOf(sv).filter((x) => x.end).reduce((t, x) => t + (Date.parse(x.end) - Date.parse(x.start)), 0);
  const open = sessionsOf(sv).find((x) => !x.end)?.start || '';
  return `<button type="button" class="svc-timer svc-act" data-act="time" data-plan="${esc(key.slice(5))}" data-base="${closed}" data-open="${esc(open)}" title="Time on this job (only you see this)">⏱ <b>${fmtJobTime(elapsedMs(sv))}</b></button>`;
}
setInterval(() => {
  for (const el of document.querySelectorAll('.svc-timer[data-base]')) {
    const open = el.dataset.open ? Date.now() - Date.parse(el.dataset.open) : 0;
    const b = el.querySelector('b');
    if (b) b.textContent = fmtJobTime(Number(el.dataset.base) + open);
  }
}, 20000);

// The dated time log for a service; times can be corrected (e.g. forgot to pause)
async function timeLog(project, plan, after) {
  const key = planKey(plan.id);
  const p = await db.get('projects', project.id);
  const sv = p.services?.[key];
  if (!sv) return;
  const ss = sessionsOf(sv);
  const local = (iso) => { if (!iso) return ''; const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
  const byDay = {};
  for (const x of ss) {
    const day = x.start.slice(0, 10);
    byDay[day] = (byDay[day] || 0) + Math.max(0, (x.end ? Date.parse(x.end) : Date.now()) - Date.parse(x.start));
  }
  const r = await dialog({
    title: 'Time on this job',
    body: `
      <p class="lib-note">${icon('shield')}<span>Only you see this. It is never put in reports, exports or the client copy.</span></p>
      <p><b>${esc(planSvcName(plan))}</b> · total <b>${fmtJobTime(elapsedMs(sv))}</b> over ${Object.keys(byDay).length} day${Object.keys(byDay).length === 1 ? '' : 's'}</p>
      <div class="tl-days">${Object.entries(byDay).map(([d, ms]) => `<span>${esc(new Date(d + 'T12:00').toLocaleDateString('en-IE', { weekday: 'short', day: 'numeric', month: 'short' }))} <b>${fmtJobTime(ms)}</b></span>`).join('')}</div>
      <div class="tl-list">${ss.map((x, i) => `
        <div class="tl-row" data-i="${i}">
          <label class="field"><span>Started</span><input type="datetime-local" name="s${i}" value="${local(x.start)}"></label>
          <label class="field"><span>${x.end ? 'Stopped' : 'Running now'}</span><input type="datetime-local" name="e${i}" value="${local(x.end)}" ${x.end ? '' : 'placeholder="still running"'}></label>
          <b class="tl-dur">${fmtJobTime(Math.max(0, (x.end ? Date.parse(x.end) : Date.now()) - Date.parse(x.start)))}</b>
          <button type="button" class="icon-btn sm tl-del" aria-label="Remove this session">${icon('trash')}</button>
        </div>`).join('')}</div>
      <p class="muted small">Correct any time here, e.g. if you forgot to pause at the end of a day.</p>`,
    buttons: [{ label: 'Close', value: false }, { label: 'Save changes', value: true, kind: 'primary' }],
    onOpen: (form) => {
      $$('.tl-del', form).forEach((b) => (b.onclick = () => { b.closest('.tl-row').remove(); }));
    },
  });
  if (r.value !== true) return;
  const rows = [...new Set(Object.keys(r.data).map((k) => k.slice(1)))];
  const next = rows.map((i) => {
    const st = r.data['s' + i];
    const en = r.data['e' + i];
    return st ? { start: new Date(st).toISOString(), end: en ? new Date(en).toISOString() : null } : null;
  }).filter(Boolean).sort((a, b) => a.start.localeCompare(b.start));
  // only the newest session can still be running
  next.forEach((x, i) => { if (!x.end && i < next.length - 1) x.end = next[i + 1].start; });
  await saveSessions(project.id, key, next);
  toast('Time log saved');
  after?.();
}

function svcControls(project, plan, full = false) {
  const key = planKey(plan.id);
  const co = project.closeouts?.[key];
  const sv = project.services?.[key];
  if (co) {
    return `<span class="svc-chip is-closed">${icon('check')} Closed ${esc(fmtDate(co.closedAt.slice(0, 10)))}</span>
      ${co.reportFileId ? `<button class="btn sm svc-act" data-act="report" data-plan="${plan.id}">${icon('report')} Report</button>` : ''}
      ${full ? `<button class="btn ghost sm svc-act" data-act="reopen" data-plan="${plan.id}">Reopen</button>` : ''}`;
  }
  if (sv) {
    const run = isRunning(sv);
    return `<span class="svc-chip ${run ? 'is-live' : 'is-paused'}">${run ? '<span class="live-dot" aria-hidden="true"></span> Live' : '⏸ Paused'}</span>
      ${timerChip(project, key)}
      ${sv.ramsId && project.rams?.[sv.ramsId] ? `<button class="btn sm svc-act svc-rams" data-act="rams" data-plan="${plan.id}">${icon('shield')} RAMS ✓ ${project.rams[sv.ramsId].signers.length}</button>` : ''}
      <button class="btn sm svc-act" data-act="${run ? 'pause' : 'resume'}" data-plan="${plan.id}">${run ? '⏸ Pause' : icon('play') + ' Resume'}</button>
      <button class="btn primary sm svc-act" data-act="end" data-plan="${plan.id}">${icon('check')} End service</button>`;
  }
  return `<button class="btn sm svc-act" data-act="start" data-plan="${plan.id}">${icon('play')} Start service</button>`;
}

function bindSvc(root, project, plans, after = refresh) {
  $$('.svc-act', root).forEach((b) => (b.onclick = async (e) => {
    e.stopPropagation();
    const plan = plans.find((x) => x.id === b.dataset.plan);
    if (!plan) return;
    const key = planKey(plan.id);
    const fresh = await db.get('projects', project.id);
    if (b.dataset.act === 'start') {
      if (!(await startVisit(fresh, plan, plans))) return;
      await after();
      try {
        const doors = await db.projectDoors(project.id);
        const day = await recordWeather(project.id, doors, phoneFix, { force: true });
        const w = day && weatherDays({ weatherLog: { [todayDublin()]: day } }, [todayDublin()])[0];
        if (w && weatherLine(w)) toast("Today's weather recorded: " + weatherLine(w));
      } catch (err) {
        toast('Weather not recorded yet: ' + (/fetch|network|load failed/i.test(err.message) ? 'no internet' : err.message));
      }
    } else if (b.dataset.act === 'rams') {
      const rec = fresh.rams?.[fresh.services?.[key]?.ramsId];
      if (!rec) return;
      const a = await dialog({
        title: `RAMS ${rec.ref}`,
        body: `<p>${esc(WORKS[rec.work] || '')} · signed by ${esc(rec.signers.map((x) => x.name).join(', '))}</p><p class="small muted">In force for this visit until End service.</p>`,
        buttons: [{ label: 'Close', value: false }, ...(rec.fileId ? [{ label: 'Open PDF', value: 'open' }] : []), { label: 'Sign on', value: 'sign', kind: 'primary' }],
      });
      if (a.value === 'open') { const f = await db.get('files', rec.fileId); if (f) openFile(f); }
      if (a.value === 'sign') await signOnRams(fresh, rec.id, after);
    } else if (b.dataset.act === 'pause') {
      await pauseService(project.id, key);
      toast(`Paused. ${fmtJobTime(elapsedMs((await db.get('projects', project.id)).services[key]))} so far; Resume when you're back`);
      after();
    } else if (b.dataset.act === 'resume') {
      await resumeService(project.id, key);
      toast('Resumed: the timer carries on from where you left off');
      after();
      noteWeather(project.id);
    } else if (b.dataset.act === 'time') {
      if (!priced() && !(await unlockOwner())) return;
      await timeLog(fresh, plan, after);
    } else if (b.dataset.act === 'end') {
      const doors = (await db.byIndex('doors', 'planId', plan.id)).sort((a, c) => (a.pinNo || 0) - (c.pinNo || 0));
      await closeService(fresh, plan, doors);
      after();
    } else if (b.dataset.act === 'report') {
      const f = await db.get('files', fresh.closeouts?.[key]?.reportFileId);
      if (!f) return toast('The report file was deleted from Files', 'error');
      openFile(f).catch((err) => toast(err.message, 'error'));
    } else if (b.dataset.act === 'reopen') {
      if (!(await confirmBox('Reopen this service?', 'Your end-of-service answers are kept so you can end it again. The report already saved in Files stays there.', 'Reopen', false))) return;
      await reopenService(project.id, key);
      toast('Service reopened');
      after();
    }
  }));
}

// ---------- Weather recorded on site ----------
const phoneFix = () => (lists.gps !== false ? getPosition({ timeout: 8000, maxAge: 10 * 60e3 }) : Promise.resolve(null));
// Called when working on a project: quietly records today's weather (every 3 h at most)
function noteWeather(projectId) {
  if (!navigator.onLine) return;
  db.get('projects', projectId).then((p) => (p && liveKeys(p).length ? db.projectDoors(projectId) : Promise.reject())).then((doors) => recordWeather(projectId, doors, phoneFix)).catch(() => {});
}

// ---------- End of service close-out ----------
// ---------- Visits and RAMS (owner, 27 Nov 2026) ----------
// A visit = a started service on one or more drawings. Work can't be recorded on a drawing until a
// visit is started and its RAMS (rams.js) read and signed. The signed RAMS lasts for the whole visit
// (pauses, closing the app) until End service; others on the visit sign the same RAMS ("Sign on").
const tradeOf = (plan) => { const k = plan?.inspType || 'fd'; const b = k === 'fd' || TRADES[k] ? k : kitOf(k).base || 'fd'; return TRADES[b] ? b : 'fd'; };
async function ramsContext(project, plans, work, extra = {}) {
  const cust = (await customerList().catch(() => [])).find((c) => c.code === (project.customerCode || '').toUpperCase());
  const first = plans[0];
  const colls = [...new Set(plans.map((x) => (x.collection ? collLabel(x.collection) : '')).filter(Boolean))];
  return buildRams({
    trade: tradeOf(first), work, kit: kitOf(first?.inspType || 'fd'),
    site: project.site || '', address: project.address || '', client: cust?.company || project.client || '', customer: cust?.code || project.customerCode || '',
    contact: [cust?.name, cust?.role].filter(Boolean).join(', '), phone: [cust?.phone, cust?.mobile].filter(Boolean).join(' / '), email: (cust?.email || '').split(/[,;\s]+/)[0] || '',
    visitPath: [project.site, ...colls].filter(Boolean).join(' › '), drawings: plans.map((x) => x.name || 'Drawing'),
    ae: project.ramsAE || '', siteNotes: project.ramsSiteNotes || '', date: fmtDate(today()), dates: fmtDate(today()), ...extra,
  });
}
function nextRamsRef() { return `FSCF-RAMS-${String(lists.ramsNext || 22).padStart(2, '0')}`; }

// ---------- Incident reports (incidents.js; owner, 9 Dec 2026): workplace accident, near miss / dangerous occurrence,
// vehicle accident. Settings rows kind 'incident' (sync per record) + a signed PDF in the site's Files › Incident reports
// (or My files › Incident reports), with photos. The register (accident book, Form 114 columns) is on the H&S page.
const blobToDataUrl = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
async function incidentForm(formKey) {
  const F = INC_FORMS[formKey];
  const projects = (await db.all('projects')).filter((p) => !p.deleted).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
  const all = (await db.all('settings')).filter((x) => x.kind === 'incident');
  const year = new Date().getFullYear();
  const n = all.filter((x) => (x.ref || '').startsWith(`INC-${year}-`)).length + 1;
  const ref = `INC-${year}-${String(n).padStart(3, '0')}`;
  const pics = [];
  const field = ([k, label, type, opts]) => {
    if (type === 'area') return `<label class="field"><span>${esc(label)}</span><textarea name="${k}" rows="3"></textarea></label>`;
    if (type === 'date') return `<label class="field"><span>${esc(label)}</span><input name="${k}" type="date" ${k === 'date' || k === 'reportedAt' ? `value="${today()}"` : ''}></label>`;
    if (type === 'time') return `<label class="field"><span>${esc(label)}</span><input name="${k}" type="time"></label>`;
    if (type === 'site') return `<label class="field"><span>${esc(label)}</span><select name="${k}"><option value="">Not a site in the app (type it below)</option>${projects.map((p) => `<option value="${p.id}">${esc(p.site || 'Site')}</option>`).join('')}</select><input name="${k}Text" placeholder="Site / job, if not in the list" autocomplete="off" style="margin-top:6px"></label>`;
    if (type === 'yn' || type === 'one') return `<fieldset class="inc-one"><legend>${esc(label)}</legend>${opts.map((o) => `<label class="check-line"><input type="radio" name="${k}" value="${esc(o)}"> <span>${esc(o)}</span></label>`).join('')}</fieldset>`;
    if (type === 'many') return `<fieldset class="inc-one"><legend>${esc(label)}</legend>${opts.map((o) => `<label class="check-line"><input type="checkbox" name="${k}" value="${esc(o)}"> <span>${esc(o)}</span></label>`).join('')}</fieldset>`;
    return `<label class="field"><span>${esc(label)}</span><input name="${k}" autocomplete="off" ${k === 'who' && formKey === 'vehicle' ? `value="${esc(lists.inspector || '')}"` : ''}></label>`;
  };
  const drawPics = (f) => { f.querySelector('#inc-pics').innerHTML = pics.map((p, i) => `<span class="inc-pic"><img src="${p.url}" alt=""><button type="button" class="icon-btn sm" data-i="${i}" aria-label="Remove photo">${icon('close')}</button></span>`).join(''); f.querySelectorAll('.inc-pic button').forEach((b) => (b.onclick = () => { pics.splice(+b.dataset.i, 1); drawPics(f); })); };
  const addPics = async (f, files) => { for (const file of files) { try { const c = await compressImage(file, 1600, 0.8); pics.push({ ...c, url: URL.createObjectURL(c.blob) }); } catch { toast('Could not read that photo', 'error'); } } drawPics(f); };
  const r = await dialog({
    title: F.name,
    body: `<p class="small muted">${esc(F.intro)}</p>
      <label class="field"><span>Reference</span><input name="ref" value="${esc(ref)}" autocomplete="off"></label>
      ${F.sections.map(([h, refs, fields]) => `<h3 class="h3">${esc(h)}</h3>${fields.map(field).join('')}<small class="muted keep-case inc-ref">Ref: ${esc(refs.map((x) => INC_REF[x]).join('; '))}</small>`).join('')}
      <h3 class="h3">Photos</h3>
      <div class="inc-pics" id="inc-pics"></div>
      <div class="row-btns"><label class="btn sm primary">${icon('camera')} Take photo<input type="file" id="inc-cam" accept="image/*" capture="environment" hidden></label><label class="btn sm">${icon('image')} Gallery<input type="file" id="inc-gal" accept="image/*" multiple hidden></label></div>
      <small class="muted">Personal details on this form are kept only for the accident record and the insurer.</small>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Sign', value: true, kind: 'primary' }],
    onOpen: (f) => {
      f.querySelector('#inc-cam').onchange = (e) => { addPics(f, [...e.target.files]); e.target.value = ''; };
      f.querySelector('#inc-gal').onchange = (e) => { addPics(f, [...e.target.files]); e.target.value = ''; };
    },
  });
  if (r.value !== true) return null;
  const answers = {};
  for (const [, , fields] of F.sections) for (const [k, , type] of fields) {
    if (type === 'many') answers[k] = [...r.form.querySelectorAll(`input[name="${k}"]:checked`)].map((x) => x.value);
    else if (type === 'site') { const p = projects.find((x) => x.id === r.data[k]); answers[k] = p?.id || ''; answers[k + 'Name'] = p ? p.site : (r.data[k + 'Text'] || '').trim(); }
    else answers[k] = (r.data[k] || '').trim();
  }
  const sig = await signaturePad({ title: 'Signed by the person making the report', name: lists.inspector || '', saved: lists.signature });
  if (!sig) return null;
  const now = new Date().toISOString();
  const rec = { id: 'inc-' + db.uid(), kind: 'incident', form: formKey, docCtl: docSnap('hs-inc'), at: now, ref: (r.data.ref || ref).trim(), answers, signers: [{ role: 'Reported by', name: sig.name, at: now, sig: { data: sig.data, w: sig.w, h: sig.h } }] };
  const projectId = Object.entries(answers).find(([k, v]) => v && projects.some((p) => p.id === v && (k === 'site' || k === 'journey')))?.[1] || '';
  const bz = busy('Making the report…');
  try {
    const photos = [];
    rec.photos = [];
    for (const [i, p] of pics.entries()) {
      const f = await addBlob(projectId || LIB, p.blob, `${rec.ref} photo ${i + 1}.jpg`, INC_FOLDER, { incidentId: rec.id });
      rec.photos.push(f.id);
      photos.push({ data: await blobToDataUrl(p.blob), w: p.width, h: p.height });
    }
    const blob = await incidentPdf(rec, photos);
    const f = await addBlob(projectId || LIB, blob, `${rec.ref} ${F.name} ${answers.siteName || answers.journeyName || ''}.pdf`.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').replace(' .pdf', '.pdf'), INC_FOLDER, { incidentId: rec.id });
    rec.fileId = f.id; rec.projectId = projectId;
    await db.put('settings', rec);
    bz.done();
    toastAction(`${rec.ref} saved in Files › ${INC_FOLDER}`, 'Open', () => openFile(f).catch(() => {}));
    if (answers.hsa?.startsWith('To report')) await confirmBox('Report it to the HSA', 'You marked this as one to report. Report it to the Health and Safety Authority on its website (IR1 form for accidents; the dangerous occurrence form for a dangerous occurrence), then open the report again to note the date.', 'OK', false);
  } catch (err) { bz.done(); toast('Could not make the report: ' + err.message, 'error'); return null; }
  return rec;
}

// ---------- Forms (forms.js; roadmap 3 Dec 2026, built 11 Dec 2026) ----------
// Templates: the built-in ones (BUILTIN_FORMS) + the owner's own (settings rows kind 'formTpl'). Filled forms: settings
// rows kind 'form' (draft → signed), autosaved while filling; photos are files in Files › Forms; the signed PDF too.
const formTpls = async () => {
  const own = (await db.all('settings')).filter((x) => x.kind === 'formTpl' && !x.deleted).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  const hidden = new Set(lists.hiddenForms || []);
  return [...BUILTIN_FORMS.filter((t) => !hidden.has(t.id)), ...own];
};
const formRecs = async () => (await db.all('settings')).filter((x) => x.kind === 'form' && !x.deleted);
const formWhere = (rec) => [rec.site, rec.planName, rec.doorRef ? 'Door ' + rec.doorRef : ''].filter(Boolean).join(' · ');

// pick the site / drawing / door a form is for, then open it
async function startForm(tpl, ctx = {}) {
  const projects = (await db.all('projects')).filter((p) => !p.deleted).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
  const plansOf = async (pid) => (pid ? (await db.projectPlans(pid)).filter((p) => !p.deleted) : []);
  const doorsOf = async (pid, plid) => (pid ? (await db.projectDoors(pid)).filter((d) => !d.deleted && (!plid || d.planId === plid)).sort((a, b) => (a.pinNo || 0) - (b.pinNo || 0)) : []);
  const fill = async (f) => {
    const pid = f.elements.pid.value;
    const pls = await plansOf(pid);
    const cur = f.elements.plid.value || ctx.planId || '';
    f.elements.plid.innerHTML = `<option value="">${pid ? 'Whole site (no drawing)' : '–'}</option>${pls.map((p) => `<option value="${esc(p.id)}" ${p.id === cur ? 'selected' : ''}>${esc(p.name || 'Drawing')}</option>`).join('')}`;
    const ds = await doorsOf(pid, f.elements.plid.value);
    const dcur = f.elements.did.value || ctx.doorId || '';
    f.elements.did.innerHTML = `<option value="">${pid ? 'No particular door' : '–'}</option>${ds.map((d) => `<option value="${esc(d.id)}" ${d.id === dcur ? 'selected' : ''}>${esc(d.ref || padNo(d.pinNo))}${d.location ? ' · ' + esc(d.location) : ''}</option>`).join('')}`;
    f.elements.plid.disabled = !pid; f.elements.did.disabled = !pid;
  };
  const r = await dialog({
    title: tpl.name,
    body: `${tpl.intro ? `<p class="small muted">${esc(tpl.intro)}</p>` : ''}
      <label class="field"><span>Site</span><select name="pid"><option value="">Not a site in the app (My files)</option>${projects.map((p) => `<option value="${esc(p.id)}" ${p.id === ctx.projectId ? 'selected' : ''}>${esc(p.site || p.client || 'Site')}</option>`).join('')}</select></label>
      <label class="field"><span>Drawing</span><select name="plid"></select></label>
      <label class="field"><span>Door / pin</span><select name="did"></select></label>
      <label class="field"><span>Date</span><input type="date" name="date" value="${today()}"></label>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Start the form', value: true, kind: 'primary' }],
    onOpen: (f) => { fill(f); f.elements.pid.onchange = () => { f.elements.plid.value = ''; f.elements.did.value = ''; fill(f); }; f.elements.plid.onchange = () => { f.elements.did.value = ''; fill(f); }; },
  });
  if (r.value !== true) return null;
  const rec = await newFormRec(tpl, { projectId: r.data.pid || '', planId: r.data.plid || '', doorId: r.data.did || '', date: r.data.date || today() });
  go({ view: 'form', formId: rec.id });
  return rec;
}
async function newFormRec(tpl, { projectId = '', planId = '', doorId = '', date = today(), work = '' } = {}) {
  const p = projectId ? await db.get('projects', projectId) : null;
  const pl = planId ? await db.get('plans', planId) : null;
  const d = doorId ? await db.get('doors', doorId) : null;
  const year = new Date().getFullYear();
  const n = (await db.all('settings')).filter((x) => x.kind === 'form' && (x.ref || '').startsWith(`FORM-${year}-`)).length + 1;
  const { id: tplId, builtin, kind, updatedAt, ...snap } = tpl;
  const rec = {
    id: 'form-' + db.uid(), kind: 'form', ref: `FORM-${year}-${String(n).padStart(3, '0')}`, tplId, tpl: JSON.parse(JSON.stringify(snap)), docCtl: docSnap('frm-' + tplId),
    projectId: p?.id || '', site: p?.site || '', client: p?.client || '', planId: pl?.id || '', planName: pl?.name || '', doorId: d?.id || '', doorRef: d ? (d.ref || padNo(d.pinNo)) + (d.location ? ' ' + d.location : '') : '',
    date, work, answers: {}, photos: {}, sigs: {}, status: 'draft', createdAt: new Date().toISOString(), by: lists.inspector || '',
  };
  await db.put('settings', rec);
  return rec;
}
// offered when a visit starts / a service ends (template setting "Offer")
async function offerForms(when, project, planId, work) {
  const tpls = (await formTpls()).filter((t) => t.offer === when && (!t.offerWork || t.offerWork === work));
  if (!tpls.length) return;
  const r = await dialog({
    title: when === 'start' ? 'Forms for this visit' : 'Forms to finish the service',
    body: `<p class="small">Tick the forms to fill in. They are kept under Forms until signed.</p>${tpls.map((t) => `<label class="check-line"><input type="checkbox" name="t-${esc(t.id)}" checked> <span>${esc(t.name)}</span></label>`).join('')}`,
    buttons: [{ label: 'Not now', value: false }, { label: 'Add forms', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return;
  const made = [];
  for (const t of tpls) if (r.data['t-' + t.id]) made.push(await newFormRec(t, { projectId: project.id, planId, work }));
  if (!made.length) return;
  if (await confirmBox(`${made.length} form${made.length === 1 ? '' : 's'} added`, 'Fill in now? They are also on the Forms page (Home › Forms).', 'Fill in now', false)) go({ view: 'form', formId: made[0].id });
}

async function renderForms() {
  const tpls = await formTpls();
  const recs = (await formRecs()).filter((x) => !state.projectId || x.projectId === state.projectId).sort((a, b) => (b.signedAt || b.createdAt || '').localeCompare(a.signedAt || a.createdAt || ''));
  const site = state.projectId ? await db.get('projects', state.projectId) : null;
  const owner = !isOperative();
  const own = tpls.filter((t) => !t.builtin);
  const row = (x) => `<button type="button" class="form-row" data-form="${esc(x.id)}"><span><b>${esc(x.tpl?.name || 'Form')}</b><small>${esc([x.ref, formWhere(x), x.date ? fmtDate(x.date) : ''].filter(Boolean).join(' · '))}</small></span><span class="status-pill" style="--c:${x.status === 'signed' ? 'var(--st-pass, #2f8a4a)' : 'var(--accent, #c2672c)'}">${x.status === 'signed' ? 'Signed' : 'Draft'}</span></button>`;
  const drafts = recs.filter((x) => x.status !== 'signed');
  const signed = recs.filter((x) => x.status === 'signed');
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Forms</b><small>${site ? esc(site.site || 'Site') : 'Fill in, sign, PDF'}</small></div>
    </header>
    <main class="page forms-page">
      ${site ? `<p class="small">Forms for this site. <button type="button" class="link-btn" id="forms-all">Show every site</button></p>` : ''}
      <h2 class="h2">Fill in a form</h2>
      <div class="form-tpls">${tpls.map((t) => `<button type="button" class="form-tpl" data-tpl="${esc(t.id)}">${icon('check')}<span><b>${esc(t.name)}</b><small>${countItems(t)} item${countItems(t) === 1 ? '' : 's'}${t.builtin ? '' : ' · your template'}</small></span></button>`).join('')}</div>
      <h2 class="h2">In progress <span class="muted">${drafts.length}</span></h2>
      ${drafts.length ? `<div class="form-list">${drafts.map(row).join('')}</div>` : '<p class="muted small">None.</p>'}
      <h2 class="h2">Signed <span class="muted">${signed.length}</span></h2>
      ${signed.length ? `<div class="form-list">${signed.map(row).join('')}</div>` : '<p class="muted small">None yet.</p>'}
      ${owner ? `<details class="ffold"><summary>${icon('gear')}<b>Form templates</b><span class="muted">${tpls.length}</span></summary>
        <p class="small muted">Build your own forms: sections and items (Yes / No / N/A, Pass / Fail / N/A, text, number, date, drop-down, tick list, photo, signature), each with its reference. The built-in ones can be copied and changed.</p>
        <div class="row-btns"><button type="button" class="btn primary sm" id="tpl-new">${icon('plus')} New template</button></div>
        ${BUILTIN_FORMS.map((t) => `<div class="tpl-row"><span><b>${esc(t.name)}</b><small>Built in${(lists.hiddenForms || []).includes(t.id) ? ' · hidden' : ''}</small></span><span class="row-btns"><button type="button" class="btn sm" data-copy="${esc(t.id)}">Copy</button><button type="button" class="btn ghost sm" data-hide="${esc(t.id)}">${(lists.hiddenForms || []).includes(t.id) ? 'Show' : 'Hide'}</button></span></div>`).join('')}
        ${own.map((t) => `<div class="tpl-row"><span><b>${esc(t.name)}</b><small>${countItems(t)} items${t.offer ? ' · ' + esc((OFFER_AT.find(([k]) => k === t.offer) || [])[1] || '') : ''}</small></span><span class="row-btns"><button type="button" class="btn sm" data-edit="${esc(t.id)}">Edit</button></span></div>`).join('')}
      </details>` : ''}
    </main>`;
  $('#back').onclick = back;
  $('#forms-all')?.addEventListener('click', () => go({ view: 'forms' }, { replace: true }));
  $$('[data-tpl]').forEach((b) => (b.onclick = () => startForm(tpls.find((t) => t.id === b.dataset.tpl), { projectId: state.projectId || '' })));
  $$('[data-form]').forEach((b) => (b.onclick = () => go({ view: 'form', formId: b.dataset.form })));
  $('#tpl-new')?.addEventListener('click', () => { tplDraft = newTemplate(); go({ view: 'formTpl', tplId: 'new' }); });
  $$('[data-copy]').forEach((b) => (b.onclick = () => { const t = BUILTIN_FORMS.find((x) => x.id === b.dataset.copy); const { id, builtin, ...rest } = JSON.parse(JSON.stringify(t)); tplDraft = { ...rest, name: rest.name + ' (copy)' }; go({ view: 'formTpl', tplId: 'new' }); }));
  $$('[data-hide]').forEach((b) => (b.onclick = async () => { const h = new Set(lists.hiddenForms || []); if (h.has(b.dataset.hide)) h.delete(b.dataset.hide); else h.add(b.dataset.hide); await saveLists({ hiddenForms: [...h] }); renderForms(); }));
  $$('[data-edit]').forEach((b) => (b.onclick = () => { tplDraft = JSON.parse(JSON.stringify(own.find((t) => t.id === b.dataset.edit))); go({ view: 'formTpl', tplId: b.dataset.edit }); }));
}

async function renderFormFill() {
  const rec = await db.get('settings', state.formId);
  if (!rec || rec.deleted) { toast('That form is no longer here'); return go({ view: 'forms' }, { replace: true }); }
  const T = rec.tpl || { sections: [] };
  const signed = rec.status === 'signed';
  const files = Object.fromEntries((await Promise.all(Object.values(rec.photos || {}).flat().map((id) => db.get('files', id)))).filter(Boolean).map((f) => [f.id, f]));
  const all = (T.sections || []).flatMap((s) => s.items || []);
  const done = all.filter((i) => isAnswered(i, rec)).length;
  const dis = signed ? 'disabled' : '';
  const itemHtml = (i) => {
    const v = rec.answers?.[i.id];
    const ref = i.ref ? `<small class="muted keep-case fi-ref">Ref: ${esc(i.ref)}</small>` : '';
    const head = `<div class="fi-label hc">${esc(i.label || 'Item')}</div>${ref}`;
    if (ANS[i.type]) return `<div class="fi" data-item="${esc(i.id)}">${head}<div class="fi-seg">${ANS[i.type].map(([k, l]) => {
      const good = i.type === 'yesno' ? k === (i.passIs || 'yes') : k === 'pass';
      const cls = k === 'na' ? 'is-na' : good ? 'is-pass' : 'is-fail';
      return `<button type="button" class="fi-opt ${cls} ${v === k ? 'is-on' : ''}" data-v="${k}" ${dis}>${l}</button>`;
    }).join('')}</div></div>`;
    if (i.type === 'long') return `<div class="fi" data-item="${esc(i.id)}">${head}<textarea data-in rows="3" ${dis}>${esc(v || '')}</textarea></div>`;
    if (i.type === 'number') return `<div class="fi" data-item="${esc(i.id)}">${head}<span class="unit-in"><input data-in inputmode="decimal" value="${esc(v ?? '')}" ${dis}>${i.unit ? `<em>${esc(i.unit)}</em>` : ''}</span></div>`;
    if (i.type === 'date') return `<div class="fi" data-item="${esc(i.id)}">${head}<input data-in type="date" value="${esc(v || '')}" ${dis}></div>`;
    if (i.type === 'select') return `<div class="fi" data-item="${esc(i.id)}">${head}<select data-in ${dis}><option value="">Select…</option>${(i.options || []).map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;
    if (i.type === 'checks') return `<div class="fi" data-item="${esc(i.id)}">${head}${(i.options || []).map((o) => `<label class="check-line"><input type="checkbox" data-chk value="${esc(o)}" ${(v || []).includes(o) ? 'checked' : ''} ${dis}> <span>${esc(o)}</span></label>`).join('')}</div>`;
    if (i.type === 'photo') return `<div class="fi" data-item="${esc(i.id)}">${head}<div class="fi-pics">${(rec.photos?.[i.id] || []).map((id) => files[id] ? `<span class="inc-pic"><img src="${objUrl(files[id].thumb || files[id].blob)}" alt="" data-open="${esc(id)}">${signed ? '' : `<button type="button" class="icon-btn sm" data-rm="${esc(id)}" aria-label="Remove photo">${icon('close')}</button>`}</span>` : '').join('')}</div>
      ${signed ? '' : `<div class="row-btns"><label class="btn sm">${icon('camera')} Photo<input type="file" accept="image/*" capture="environment" data-cam hidden></label><label class="btn sm">${icon('image')} Gallery<input type="file" accept="image/*" multiple data-cam hidden></label></div>`}</div>`;
    if (i.type === 'signature') { const s = rec.sigs?.[i.id]; return `<div class="fi" data-item="${esc(i.id)}">${head}${s ? `<div class="fi-sig"><img src="${s.data}" alt="Signature"><small>${esc(s.name || '')} · ${esc(fmtDate(String(s.at || '').slice(0, 10)))}</small></div>` : ''}${signed ? '' : `<button type="button" class="btn sm" data-sign>${s ? 'Sign again' : 'Sign'}</button>`}</div>`; }
    return `<div class="fi" data-item="${esc(i.id)}">${head}<input data-in value="${esc(v || '')}" autocomplete="off" ${dis}></div>`;
  };
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>${esc(T.name || 'Form')}</b><small>${esc(rec.ref)} · <span id="fm-n">${done}</span> of ${all.length} answered</small></div>
    </header>
    <main class="page form-fill">
      ${signed ? `<div class="form-signed">${icon('check')} <span>Signed by <b>${esc(rec.signers?.[0]?.name || '')}</b> on ${esc(fmtDate(String(rec.signedAt || '').slice(0, 10)))}</span></div>` : ''}
      <p class="small">${esc(formWhere(rec) || 'Not linked to a site (saved in My files › Forms)')}</p>
      ${rec.docCtl ? `<p class="small muted">Form ${esc(stampText(rec.docCtl))}</p>` : ''}
      <label class="field"><span>Date</span><input type="date" id="fm-date" value="${esc(rec.date || '')}" ${dis}></label>
      ${T.intro ? `<p class="small muted">${esc(T.intro)}</p>` : ''}
      ${(T.sections || []).map((s, si) => `<section class="block fm-sec"><div class="block-head"><h3>${esc(s.title || 'Section')}</h3>${!signed && (s.items || []).some((i) => ANS[i.type]) ? `<button type="button" class="btn ghost sm" data-allpass="${si}">All pass</button>` : ''}</div>${(s.items || []).map(itemHtml).join('')}</section>`).join('')}
      <div class="row-btns fm-actions">
        ${signed ? `${rec.fileId ? `<button type="button" class="btn primary" id="fm-pdf">${icon('report')} Open PDF</button>` : ''}<button type="button" class="btn" id="fm-reopen">Change and sign again</button>`
    : `<button type="button" class="btn primary" id="fm-sign">${icon('check')} Sign and make the PDF</button>`}
        <button type="button" class="btn ghost danger-text" id="fm-del">${icon('trash')} Delete</button>
      </div>
    </main>`;
  $('#back').onclick = back;
  let t0 = null;
  const save = (now) => { clearTimeout(t0); const run = async () => { const cur = await db.get('settings', rec.id); await db.put('settings', { ...cur, answers: rec.answers, photos: rec.photos, sigs: rec.sigs, date: rec.date }); }; if (now) return run(); t0 = setTimeout(run, 400); };
  const count = () => { const el = $('#fm-n'); if (el) el.textContent = all.filter((i) => isAnswered(i, rec)).length; };
  const item = (el) => all.find((i) => i.id === el.closest('[data-item]').dataset.item);
  $('#fm-date')?.addEventListener('change', (e) => { rec.date = e.target.value; save(); });
  $$('.fi-opt').forEach((b) => (b.onclick = () => {
    const i = item(b); const on = rec.answers[i.id] === b.dataset.v;
    rec.answers = { ...rec.answers, [i.id]: on ? '' : b.dataset.v };
    $$('.fi-opt', b.parentElement).forEach((x) => x.classList.toggle('is-on', !on && x === b));
    save(); count();
  }));
  $$('[data-in]').forEach((inp) => inp.addEventListener(inp.tagName === 'SELECT' || inp.type === 'date' ? 'change' : 'input', () => { const i = item(inp); rec.answers = { ...rec.answers, [i.id]: i.type === 'number' && inp.value.trim() !== '' && Number.isFinite(Number(inp.value.replace(',', '.'))) ? Number(inp.value.replace(',', '.')) : inp.value }; save(); count(); }));
  $$('[data-chk]').forEach((c) => (c.onchange = () => { const i = item(c); rec.answers = { ...rec.answers, [i.id]: $$('[data-chk]', c.closest('.fi')).filter((x) => x.checked).map((x) => x.value) }; save(); count(); }));
  $$('[data-allpass]').forEach((b) => (b.onclick = async () => {
    const s = T.sections[+b.dataset.allpass];
    for (const i of s.items || []) if (ANS[i.type] && !rec.answers[i.id]) rec.answers[i.id] = i.type === 'yesno' ? (i.passIs || 'yes') : 'pass';
    await save(true); renderFormFill();
  }));
  $$('[data-cam]').forEach((inp) => (inp.onchange = async (e) => {
    const i = item(inp); const list = [...e.target.files]; e.target.value = '';
    const bz = busy('Saving photo…');
    try {
      for (const file of list) {
        const c = await compressImage(file, 1600, 0.8);
        const n2 = (rec.photos[i.id] || []).length + 1;
        const f = await addBlob(rec.projectId || LIB, c.blob, `${rec.ref} ${(i.label || 'photo').split(':')[0]} ${n2}.jpg`, FORMS_FOLDER, { formId: rec.id });
        rec.photos = { ...rec.photos, [i.id]: [...(rec.photos[i.id] || []), f.id] };
      }
      await save(true);
    } catch (err) { toast('Could not save the photo: ' + err.message, 'error'); }
    bz.done(); renderFormFill();
  }));
  $$('[data-rm]').forEach((b) => (b.onclick = async () => {
    const i = item(b);
    rec.photos = { ...rec.photos, [i.id]: (rec.photos[i.id] || []).filter((x) => x !== b.dataset.rm) };
    await db.remove('files', b.dataset.rm).catch(() => {});
    await save(true); renderFormFill();
  }));
  $$('[data-open]').forEach((im) => (im.onclick = () => { const f = files[im.dataset.open]; if (f) openFile(f); }));
  $$('[data-sign]').forEach((b) => (b.onclick = async () => {
    const i = item(b);
    const sg = await signaturePad({ title: i.label || 'Sign', name: '' });
    if (!sg) return;
    rec.sigs = { ...rec.sigs, [i.id]: { name: sg.name, data: sg.data, w: sg.w, h: sg.h, at: new Date().toISOString() } };
    await save(true); renderFormFill();
  }));
  $('#fm-del').onclick = async () => {
    if (!(await confirmBox('Delete this form?', signed ? 'The form and its PDF are removed (the PDF also from Files).' : 'The draft and its photos are removed.', 'Delete', true))) return;
    for (const id of [...Object.values(rec.photos || {}).flat(), ...(rec.fileId ? [rec.fileId] : [])]) await db.remove('files', id).catch(() => {});
    await db.remove('settings', rec.id);
    toast('Form deleted'); back();
  };
  $('#fm-reopen')?.addEventListener('click', async () => {
    if (!(await confirmBox('Change this form?', 'It goes back to a draft. Sign it again to make a new PDF (the old one is replaced).', 'Change it', false))) return;
    const cur = await db.get('settings', rec.id);
    await db.put('settings', { ...cur, status: 'draft' }); renderFormFill();
  });
  $('#fm-pdf')?.addEventListener('click', async () => { const f = await db.get('files', rec.fileId); if (f) openFile(f); else toast('The PDF is not on this device'); });
  $('#fm-sign')?.addEventListener('click', async () => {
    await save(true);
    const left = all.filter((i) => !isAnswered(i, rec)).length;
    if (left && !(await confirmBox(`${left} item${left === 1 ? '' : 's'} not answered`, 'Sign the form anyway? Unanswered items are left blank on the PDF.', 'Sign anyway', false))) return;
    const sg = await signaturePad({ title: 'Sign the form', name: lists.inspector || '', saved: lists.signature });
    if (!sg) return;
    const bz = busy('Making the PDF…');
    try {
      const now = new Date().toISOString();
      const cur = { ...(await db.get('settings', rec.id)), answers: rec.answers, photos: rec.photos, sigs: rec.sigs, date: rec.date };
      cur.signers = [{ role: 'Completed by', name: sg.name, at: now, sig: { data: sg.data, w: sg.w, h: sg.h } }];
      cur.signedAt = now; cur.status = 'signed';
      const ph = {};
      for (const [k, ids] of Object.entries(cur.photos || {})) {
        for (const id of ids) {
          const f = await db.get('files', id); if (!f?.blob) continue;
          let w = 4; let h = 3; try { const bm = await createImageBitmap(f.blob); w = bm.width; h = bm.height; bm.close?.(); } catch { /* 4:3 */ }
          (ph[k] ||= []).push({ data: await blobToDataUrl(f.blob), w, h });
        }
      }
      const blob = await formPdf(cur, ph);
      if (cur.fileId) await db.remove('files', cur.fileId).catch(() => {});
      const name = `${cur.ref} ${cur.tpl.name} ${cur.site || ''}`.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim() + '.pdf';
      const f = await addBlob(cur.projectId || LIB, blob, name, FORMS_FOLDER, { formId: cur.id });
      cur.fileId = f.id;
      await db.put('settings', cur);
      bz.done();
      await renderFormFill();
      toastAction(`${cur.ref} signed · PDF in ${cur.projectId ? "the site's" : 'My'} Files › ${FORMS_FOLDER}`, 'Open', () => openFile(f).catch(() => {}));
    } catch (err) { bz.done(); toast('Could not make the PDF: ' + err.message, 'error'); }
  });
}

// ---- template builder (owner) ----
let tplDraft = null;
async function renderFormTpl() {
  if (isOperative()) return go({ view: 'forms' }, { replace: true });
  if (!tplDraft) {
    const t = state.tplId && state.tplId !== 'new' ? await db.get('settings', state.tplId) : null;
    tplDraft = t ? JSON.parse(JSON.stringify(t)) : newTemplate();
  }
  const T = tplDraft;
  const typeOpts = (cur) => ITEM_TYPES.map(([k, l]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(l)}</option>`).join('');
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>${state.tplId === 'new' ? 'New form template' : 'Edit form template'}</b><small>${countItems(T)} items</small></div>
    </header>
    <main class="page tpl-edit">
      <label class="field"><span>Form name</span><input id="tp-name" value="${esc(T.name || '')}" autocomplete="off"></label>
      <label class="field"><span>Note at the top (optional)</span><textarea id="tp-intro" rows="2">${esc(T.intro || '')}</textarea></label>
      <div class="grid2">
        <label class="field"><span>Offer it</span><select id="tp-offer">${OFFER_AT.map(([k, l]) => `<option value="${k}" ${k === (T.offer || '') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        <label class="field"><span>For</span><select id="tp-work">${OFFER_WORK.map(([k, l]) => `<option value="${k}" ${k === (T.offerWork || '') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
      </div>
      ${(T.sections || []).map((s, si) => `<section class="block tp-sec" data-si="${si}">
        <div class="tp-sec-head"><input class="tp-stitle" value="${esc(s.title || '')}" placeholder="Section title" aria-label="Section title">
          <span class="row-btns"><button type="button" class="icon-btn sm" data-smove="-1" aria-label="Move section up">↑</button><button type="button" class="icon-btn sm" data-smove="1" aria-label="Move section down">↓</button><button type="button" class="icon-btn sm" data-sdel aria-label="Delete section">${icon('trash')}</button></span></div>
        ${(s.items || []).map((i, ii) => `<div class="tp-item" data-ii="${ii}">
          <div class="tp-item-top"><select class="tp-type" aria-label="Item type">${typeOpts(i.type)}</select>
            <span class="row-btns"><button type="button" class="icon-btn sm" data-imove="-1" aria-label="Move up">↑</button><button type="button" class="icon-btn sm" data-imove="1" aria-label="Move down">↓</button><button type="button" class="icon-btn sm" data-idel aria-label="Delete item">${icon('close')}</button></span></div>
          <textarea class="tp-label" rows="2" placeholder="HEADING: the question or item">${esc(i.label || '')}</textarea>
          <input class="tp-ref" value="${esc(i.ref || '')}" placeholder="Reference, e.g. BS 8214:2026, 10.5" autocomplete="off">
          ${i.type === 'select' || i.type === 'checks' ? `<textarea class="tp-opts" rows="3" placeholder="One choice per line">${esc((i.options || []).join('\n'))}</textarea>` : ''}
          ${i.type === 'number' ? `<input class="tp-unit" value="${esc(i.unit || '')}" placeholder="Unit, e.g. mm" autocomplete="off">` : ''}
          ${i.type === 'yesno' ? `<select class="tp-pass"><option value="yes" ${(i.passIs || 'yes') === 'yes' ? 'selected' : ''}>Yes is the good answer</option><option value="no" ${i.passIs === 'no' ? 'selected' : ''}>No is the good answer</option></select>` : ''}
        </div>`).join('')}
        <button type="button" class="btn sm" data-iadd>${icon('plus')} Add item</button>
      </section>`).join('')}
      <div class="row-btns"><button type="button" class="btn" id="tp-sadd">${icon('plus')} Add section</button></div>
      <p class="small muted">Every item needs its reference (a standard, regulation, guide, data sheet or FSCF document). Items left without one are saved as "FSCF practice, source to be confirmed".</p>
      <div class="row-btns fm-actions"><button type="button" class="btn primary" id="tp-save">${icon('check')} Save template</button>${state.tplId !== 'new' ? `<button type="button" class="btn ghost danger-text" id="tp-del">${icon('trash')} Delete template</button>` : ''}</div>
    </main>`;
  const sync = () => {
    T.name = $('#tp-name').value; T.intro = $('#tp-intro').value; T.offer = $('#tp-offer').value; T.offerWork = $('#tp-work').value;
    $$('.tp-sec').forEach((sec) => {
      const s = T.sections[+sec.dataset.si];
      s.title = $('.tp-stitle', sec).value;
      $$('.tp-item', sec).forEach((el) => {
        const i = s.items[+el.dataset.ii];
        i.type = $('.tp-type', el).value; i.label = $('.tp-label', el).value; i.ref = $('.tp-ref', el).value;
        const o = $('.tp-opts', el); if (o) i.options = o.value.split('\n').map((x) => x.trim()).filter(Boolean);
        const u = $('.tp-unit', el); if (u) i.unit = u.value.trim();
        const pz = $('.tp-pass', el); if (pz) i.passIs = pz.value;
      });
    });
  };
  const redraw = () => { const y = window.scrollY; renderFormTpl().then(() => window.scrollTo(0, y)); };
  $('#back').onclick = () => { tplDraft = null; back(); };
  $$('.tp-type').forEach((s) => (s.onchange = () => { sync(); redraw(); }));
  $$('[data-iadd]').forEach((b) => (b.onclick = () => { sync(); T.sections[+b.closest('.tp-sec').dataset.si].items.push(newItem()); redraw(); }));
  $$('[data-idel]').forEach((b) => (b.onclick = () => { sync(); const s = T.sections[+b.closest('.tp-sec').dataset.si]; s.items.splice(+b.closest('.tp-item').dataset.ii, 1); redraw(); }));
  $$('[data-imove]').forEach((b) => (b.onclick = () => { sync(); const s = T.sections[+b.closest('.tp-sec').dataset.si]; const a = +b.closest('.tp-item').dataset.ii; const z = a + +b.dataset.imove; if (z < 0 || z >= s.items.length) return; [s.items[a], s.items[z]] = [s.items[z], s.items[a]]; redraw(); }));
  $$('[data-sdel]').forEach((b) => (b.onclick = async () => { sync(); if (!(await confirmBox('Delete this section?', 'The section and its items are removed from the template.', 'Delete', true))) return; T.sections.splice(+b.closest('.tp-sec').dataset.si, 1); redraw(); }));
  $$('[data-smove]').forEach((b) => (b.onclick = () => { sync(); const a = +b.closest('.tp-sec').dataset.si; const z = a + +b.dataset.smove; if (z < 0 || z >= T.sections.length) return; [T.sections[a], T.sections[z]] = [T.sections[z], T.sections[a]]; redraw(); }));
  $('#tp-sadd').onclick = () => { sync(); T.sections.push({ title: `Section ${T.sections.length + 1}`, items: [newItem()] }); redraw(); };
  $('#tp-save').onclick = async () => {
    sync();
    if (!T.name.trim()) return toast('Give the form a name', 'error');
    T.sections = T.sections.map((s) => ({ ...s, items: (s.items || []).filter((i) => i.label.trim()) })).filter((s) => s.items.length);
    if (!T.sections.length) return toast('Add at least one item with its wording', 'error');
    let noRef = 0;
    for (const s of T.sections) for (const i of s.items) if (!i.ref.trim()) { i.ref = 'FSCF practice, source to be confirmed'; noRef++; }
    const rec = { ...T, id: T.id || 'formtpl-' + db.uid(), kind: 'formTpl', name: T.name.trim(), createdAt: T.createdAt || new Date().toISOString() };
    await db.put('settings', rec);
    docSweepSoon(500); // its document number, and a new revision when its items changed
    tplDraft = null;
    toast(`Template saved${noRef ? ` · ${noRef} item${noRef === 1 ? '' : 's'} marked "source to be confirmed"` : ''}`);
    back();
  };
  $('#tp-del')?.addEventListener('click', async () => {
    if (!(await confirmBox('Delete this template?', 'Forms already filled in from it are kept.', 'Delete', true))) return;
    await db.remove('settings', T.id); tplDraft = null; back();
  });
}

// ---------- Aspergillus / infection control sign-off sheet (aspergillus.js; Business Plan 25.7, HPSC 2018) ----------
// Stand-alone or with a RAMS. Saved as a settings row (kind 'aspSheet', syncs per record) + a PDF in the site's
// Files › RAMS (or My files › RAMS when the job has no site in the app). Returns the record, or null.
// ---------- Toolbox talks: Aspergillus awareness (toolbox.js; owner, 15 Dec 2026) ----------
// Give the talk on a site: attendees take the 15-question test on the phone (marked against the trainer key, pass 12/15),
// sign that they attended and understood, the presenter signs, and the attendance and sign-off sheet PDF goes to the
// site's Files › Toolbox talks (or My files › Toolbox talks). Settings rows kind 'tbtSession' (sync per record); the
// session is saved after every attendee, so a talk stopped half way can be continued (status 'draft').
async function tbtQuiz(t, name) {
  let prev = [];
  const qs = () => t.quiz.map(([q, opts], i) => `<fieldset class="asp-step tbt-q"><legend>${i + 1}. ${esc(q)}</legend>${opts.map((o, j) => `<label class="check-line"><input type="radio" name="q${i}" value="${j}" ${prev[i] === j ? 'checked' : ''}> <span>${LETTERS[j]}) ${esc(o)}</span></label>`).join('')}</fieldset>`).join('');
  for (;;) {
    const r = await dialog({
      title: `Test: ${name}`,
      body: `<p class="small muted">Pick ONE answer for each question. ${t.quiz.length} questions; the pass mark is ${t.pass} out of ${t.quiz.length} (80%). Hand the phone to ${esc(name)}.</p>${qs()}`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Mark the test', value: true, kind: 'primary' }],
    });
    if (r.value !== true) return null;
    const answers = t.quiz.map((_, i) => (r.data['q' + i] === undefined || r.data['q' + i] === '' ? null : Number(r.data['q' + i])));
    prev = answers;
    const missing = answers.map((a, i) => (a == null ? i + 1 : 0)).filter(Boolean);
    if (missing.length) { toast(`Answer every question (missing: ${missing.join(', ')})`, 'error'); continue; }
    const score = quizScore(t, answers);
    const pass = score >= t.pass;
    const wrong = t.quiz.map((q, i) => (answers[i] === q[2] ? '' : `<li><b>${i + 1}. ${esc(q[0])}</b><br>Correct: ${LETTERS[q[2]]}) ${esc(q[1][q[2]])}<br><small class="muted keep-case">${esc(q[3])}</small></li>`)).filter(Boolean).join('');
    const a = await dialog({
      title: `${name}: ${score} / ${t.quiz.length} · ${pass ? 'Pass' : 'Below the pass mark'}`,
      body: `${pass ? '<p>Passed.</p>' : `<p><b>Re-brief needed.</b> Anyone scoring below the pass mark is re-briefed and re-tested before working in a clinical area (${esc(t.no)}).</p>`}${wrong ? `<p class="small">Go over these:</p><ol class="small tbt-wrong">${wrong}</ol>` : ''}`,
      buttons: pass ? [{ label: 'Next: sign', value: 'ok', kind: 'primary' }] : [{ label: 'Record as re-brief', value: 'ok' }, { label: 'Take the test again', value: 'again', kind: 'primary' }],
    });
    if (a.value === 'again') { prev = []; continue; }
    return { answers, score, pass };
  }
}
async function tbtSession(talkKey = 'asp', rec0 = null) {
  const t = TALKS[talkKey];
  let rec = rec0;
  if (!rec) {
    const projects = (await db.all('projects')).filter((p) => !p.deleted).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
    const nowT = new Date().toTimeString().slice(0, 5);
    const r = await dialog({
      title: `Toolbox talk ${t.no}`,
      body: `<p class="small"><b>${esc(t.title)}</b><br>${esc(t.duration)}. Who must attend: ${esc(t.who)}.</p>
        <label class="field"><span>Site</span><select name="pid"><option value="">Not in the app (type it below)</option>${projects.map((p) => `<option value="${esc(p.id)}" ${p.id === state.projectId ? 'selected' : ''}>${esc(p.site || 'Site')}</option>`).join('')}</select></label>
        <label class="field"><span>Site / project name (if not in the app)</span><input name="site" autocomplete="off"></label>
        <div class="grid2"><label class="field"><span>Date</span><input name="date" type="date" value="${esc(today())}"></label>
        <label class="field"><span>Start time</span><input name="start" type="time" value="${esc(nowT)}"></label></div>
        <label class="field"><span>Presenter</span><input name="presenter" value="${esc(lists.inspector || 'Mark Crosby')}, Director, FSCF Ireland Ltd" autocomplete="off"></label>
        <small class="muted keep-case">Source: ${esc(t.source)}.</small>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Start', value: true, kind: 'primary' }],
    });
    if (r.value !== true) return null;
    const p = projects.find((x) => x.id === r.data.pid);
    const n = (await db.all('settings')).filter((x) => x.kind === 'tbtSession').length + 1;
    rec = { id: 'tbt-' + db.uid(), kind: 'tbtSession', talk: talkKey, docCtl: docSnap('hs-tbt-' + talkKey), ref: `${t.no}-${(r.data.date || today()).replace(/-/g, '')}-${String(n).padStart(2, '0')}`,
      projectId: p?.id || '', site: p?.site || r.data.site || '', date: r.data.date || today(), start: r.data.start || '', finish: '', presenter: r.data.presenter || '', attendees: [], status: 'draft', at: new Date().toISOString() };
    await db.put('settings', rec);
  }
  for (;;) {
    const list = rec.attendees.map((a, i) => `<div class="doc-row"><span class="q-main"><b>${i + 1}. ${esc(a.name)}</b><small>${esc(a.company || '')} · test ${a.score}/${t.quiz.length} · ${a.pass ? 'Pass' : 'RE-BRIEF'} · signed</small></span></div>`).join('') || '<p class="muted small">No one yet. Add each person: they take the test on this phone, then sign.</p>';
    const r = await dialog({
      title: `${t.no} · ${rec.site || 'Site'}`,
      body: `<p class="small muted">${esc(fmtDate(rec.date))}${rec.start ? ' · started ' + esc(rec.start) : ''} · ${esc(rec.presenter)}</p><div class="doc-list">${list}</div>`,
      buttons: [{ label: 'Later', value: false }, { label: 'Add a person', value: 'add', kind: rec.attendees.length ? '' : 'primary' }, ...(rec.attendees.length ? [{ label: 'Finish and sign', value: 'fin', kind: 'primary' }] : [])],
    });
    if (r.value === 'add') {
      const who = await dialog({
        title: 'Add a person',
        body: `<label class="field"><span>Name</span><input name="name" required autocomplete="off"></label><label class="field"><span>Company / trade</span><input name="company" value="FSCF Ireland Ltd" autocomplete="off"></label>`,
        buttons: [{ label: 'Cancel', value: false }, { label: 'Start the test', value: true, kind: 'primary' }],
      });
      const name = String(who.data?.name || '').trim();
      if (who.value !== true || !name) continue;
      const q = await tbtQuiz(t, name);
      if (!q) continue;
      const sig = await signaturePad({ title: `${name}: I attended this talk and understood it`, name, askName: false });
      if (!sig) { toast('Not added: the person must sign', 'error'); continue; }
      rec.attendees.push({ name, company: String(who.data.company || '').trim(), ...q, at: new Date().toISOString(), sig: { data: sig.data, w: sig.w, h: sig.h } });
      await db.put('settings', rec);
      continue;
    }
    if (r.value !== 'fin') { if (rec.attendees.length) toast('Saved. Continue it from Health & safety › Aspergillus awareness › Training records'); else await db.remove('settings', rec.id); return null; }
    const f = await dialog({
      title: 'Finish the talk',
      body: `<label class="field"><span>Finish time</span><input name="finish" type="time" value="${esc(new Date().toTimeString().slice(0, 5))}"></label><p class="small keep-case">${esc(t.presenterDecl)}</p>`,
      buttons: [{ label: 'Back', value: false }, { label: 'Sign as presenter', value: true, kind: 'primary' }],
    });
    if (f.value !== true) continue;
    const ps = await signaturePad({ title: 'Presenter signature', name: lists.inspector || 'Mark Crosby', saved: lists.signature, askName: false });
    if (!ps) continue;
    rec = { ...rec, finish: f.data.finish || '', presenterSig: { data: ps.data, w: ps.w, h: ps.h }, status: 'signed', signedAt: new Date().toISOString() };
    const bz = busy('Making the sign-off sheet…');
    try {
      const blob = await tbtPdf({ ...rec, date: fmtDate(rec.date) });
      const file = await addBlob(rec.projectId || LIB, blob, `${rec.ref} Toolbox talk ${t.title} ${rec.site || ''}.pdf`.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' '), 'Toolbox talks', { tbtId: rec.id });
      rec.fileId = file.id;
      await db.put('settings', rec);
      bz.done();
      toastAction(`Toolbox talk signed and saved in ${rec.projectId ? 'the site\'s Files' : 'My files'} › Toolbox talks`, 'Open', () => openFile(file).catch(() => {}));
    } catch (err) { bz.done(); await db.put('settings', { ...rec, status: 'draft' }); toast('Could not make the sheet: ' + err.message, 'error'); return null; }
    return rec;
  }
}
// the talk to read on screen (and the trainer notes)
function tbtReadHtml(t) {
  const item = (x) => (Array.isArray(x) ? `<p class="small"><b>${esc(x[0])}:</b> ${esc(x[1])}</p>` : `<p class="small">${esc(x)}</p>`);
  return `<p class="small muted">${esc(t.no)} · ${esc(t.duration)}</p><p class="small"><b>Why we are talking about this today.</b> ${esc(t.why)}</p>
    ${t.sections.map(([h, xs]) => `<details class="ffold tbt-sec"><summary><b>${esc(h)}</b></summary><div class="ffold-body">${xs.map(item).join('')}</div></details>`).join('')}
    <details class="ffold tbt-sec"><summary><b>Trainer notes: answer key and model answers</b></summary><div class="ffold-body">
      ${t.quiz.map((q, i) => `<p class="small"><b>${i + 1}. ${esc(q[0])}</b><br>${LETTERS[q[2]]}) ${esc(q[1][q[2]])}<br><span class="muted">${esc(q[3])}</span></p>`).join('')}
      ${t.model.map((m, i) => `<p class="small"><b>Scenario ${i + 1}:</b> ${esc(m)}</p>`).join('')}
    </div></details>
    <div class="row-btns"><a class="btn sm" href="${esc(fileUrl(t.drive.trainer))}" target="_blank" rel="noopener">${icon('report')} Trainer copy (Drive)</a><a class="btn sm" href="${esc(fileUrl(t.drive.contractor))}" target="_blank" rel="noopener">${icon('report')} Contractor copy (Drive)</a></div>
    <small class="muted keep-case">Reference: ${esc(t.ref)}</small>`;
}

async function aspSheet({ project = null, site = '', ramsRef = '', date = '' } = {}) {
  const ref = (ramsRef ? `${ramsRef}-ASP` : `FSCF-ASP-${new Date().toISOString().slice(0, 10)}`);
  const choose = ([key, h, opts, note]) => `<fieldset class="asp-step"><legend>${esc(h)}</legend>${opts.map(([v, t]) => `<label class="check-line"><input type="radio" name="st_${key}" value="${v}" ${key === 'type' && v === 'A2' ? 'checked' : ''}> <span>${esc(t)}</span></label>`).join('')}${note ? `<small class="muted">${esc(note)}</small>` : ''}</fieldset>`;
  const item = ([k, t]) => `<div class="asp-item"><span>${esc(t)}</span><span class="asp-ans">${['yes', 'no', 'na'].map((v) => `<label><input type="radio" name="it_${k}" value="${v}"><span>${v === 'na' ? 'N/A' : v === 'yes' ? 'Yes' : 'No'}</span></label>`).join('')}</span></div>`;
  const r = await dialog({
    title: 'Aspergillus sign-off sheet',
    body: `<p class="small muted keep-case">${esc(ASP_INTRO)}</p>
      <label class="field"><span>Reference</span><input name="ref" value="${esc(ref)}" autocomplete="off"></label>
      <label class="field"><span>Site</span><input name="site" value="${esc(project?.site || site)}" autocomplete="off"></label>
      <label class="field"><span>Ward / area</span><input name="ward" autocomplete="off"></label>
      <label class="field"><span>Date</span><input name="date" type="date" value="${esc(date || today())}"></label>
      <label class="field"><span>Nearest clinical area(s)</span><input name="near" autocomplete="off"></label>
      <label class="field"><span>IPCT contact</span><input name="ipct" autocomplete="off"></label>
      ${ASP_STEPS.map(choose).join('')}
      ${ASP_ITEMS.map(([h, items]) => `<h3 class="h3">${esc(h)}</h3><div class="asp-items">${items.map(item).join('')}</div>`).join('')}
      <label class="field"><span>Notes</span><textarea name="notes" rows="2"></textarea></label>
      <label class="check-line"><input type="checkbox" name="ipctSign"> <span>The IPCT / Estates contact will countersign now on this phone</span></label>
      <small class="muted keep-case">Source: ${esc(ASP_SOURCE)}.</small>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Sign', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return null;
  const d = r.data;
  const sig = await signaturePad({ title: 'Sign for FSCF Ireland Ltd', name: lists.inspector || 'Mark Crosby', saved: lists.signature });
  if (!sig) return null;
  const now = new Date().toISOString();
  const signers = [{ name: sig.name, role: 'FSCF Ireland Ltd', at: now, sig: { data: sig.data, w: sig.w, h: sig.h } }];
  if (d.ipctSign) {
    const s2 = await signaturePad({ title: 'Countersign (IPCT / Estates)', name: d.ipct || '' });
    if (s2) signers.push({ name: s2.name, role: 'IPCT / Estates', at: new Date().toISOString(), sig: { data: s2.data, w: s2.w, h: s2.h } });
  }
  const rec = {
    id: 'asp-' + db.uid(), kind: 'aspSheet', docCtl: docSnap('hs-asp'), at: now, ref: (d.ref || ref).trim(), projectId: project?.id || '', site: d.site || '', ward: d.ward || '',
    date: d.date ? fmtDate(d.date) : '', near: d.near || '', ipct: d.ipct || '', ramsRef,
    steps: Object.fromEntries(ASP_STEPS.map(([k]) => [k, d['st_' + k] || ''])),
    items: Object.fromEntries(ASP_ITEMS.flatMap(([, it]) => it.map(([k]) => [k, d['it_' + k] || '']))), notes: d.notes || '', signers,
  };
  const bz = busy('Making the sheet…');
  try {
    const blob = await aspPdf(rec, await pdfLists());
    const f = await addBlob(project?.id || LIB, blob, `${rec.ref} Aspergillus sign-off ${rec.site || ''}.pdf`.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' '), 'RAMS', { aspId: rec.id });
    rec.fileId = f.id;
    await db.put('settings', rec);
    bz.done();
    toastAction('Aspergillus sheet signed and saved in Files › RAMS', 'Open', () => openFile(f).catch(() => {}));
  } catch (err) { bz.done(); toast('Could not make the sheet: ' + err.message, 'error'); return null; }
  return rec;
}

// ---------- Make a RAMS without starting a visit (owner, 30 Nov 2026: the templates must also generate real RAMS) ----------
async function makeRams() {
  const projects = (await db.all('projects')).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
  let projId = projects[0]?.id || '';
  let trade = 'fd'; let work = 'insp'; let kitId = 'fd6';
  const kitsFor = (t) => kindIds().filter((k) => tradeOf({ inspType: k }) === t && (kitOf(k).questions || []).some((q) => q.text?.trim()));
  const ctx = async (form) => {
    const p = projects.find((x) => x.id === projId);
    const plans = p ? (await db.projectPlans(p.id)).filter((x) => tradeOf(x) === trade && form.elements['d_' + x.id]?.checked) : [];
    const extra = { trade, kit: kitOf(kitId) };
    if (p) return ramsContext(p, plans.length ? plans : [{}], work, { ...extra, drawings: plans.map((x) => x.name || 'Drawing') });
    return buildRams({ trade, work, kit: kitOf(kitId), site: form.elements.site?.value || '', address: form.elements.address?.value || '', client: form.elements.client?.value || '', visitPath: form.elements.site?.value || '', drawings: [], date: fmtDate(today()), dates: fmtDate(today()) });
  };
  const fill = async (form) => {
    const p = projects.find((x) => x.id === projId);
    $('#mr-other', form).hidden = !!p;
    const plans = p ? (await db.projectPlans(p.id)).filter((x) => tradeOf(x) === trade) : [];
    $('#mr-dwgs', form).innerHTML = plans.length ? `<legend>Drawings this RAMS covers</legend>${plans.map((x) => `<label class="check-line"><input type="checkbox" name="d_${x.id}" checked> <span>${esc(planSvcName(x))}</span></label>`).join('')}` : '';
    const kits = work === 'insp' ? kitsFor(trade) : [];
    if (!kits.includes(kitId)) kitId = kits.includes('fd6') ? 'fd6' : kits[0] || trade;
    $('#mr-kit', form).innerHTML = kits.length > 1 ? `<label class="field"><span>Check type</span><select name="kit">${kits.map((k) => `<option value="${k}" ${k === kitId ? 'selected' : ''}>${esc(kitOf(k).name)}</option>`).join('')}</select></label>` : '';
    const sel = form.elements.kit; if (sel) sel.onchange = () => { kitId = sel.value; prev(form); };
    $$('#mr-dwgs input', form).forEach((x) => (x.onchange = () => prev(form)));
    if (p) { form.elements.ae.value = p.ramsAE || form.elements.ae.value; form.elements.siteNotes.value = p.ramsSiteNotes || ''; }
    prev(form);
  };
  const prev = async (form) => { const r = await ctx(form); $('#mr-prev', form).innerHTML = ramsHtml(r, esc); };
  const r = await dialog({
    title: 'Make a RAMS',
    body: `<label class="field"><span>Site</span><select name="proj">${projects.map((p) => `<option value="${esc(p.id)}">${esc(p.site || p.client || 'Site')}</option>`).join('')}<option value="">A job not in the app…</option></select></label>
      <div id="mr-other" hidden><label class="field"><span>Site name</span><input name="site" autocomplete="off"></label><label class="field"><span>Site address</span><input name="address" autocomplete="off"></label><label class="field"><span>Client</span><input name="client" autocomplete="off"></label></div>
      <label class="field"><span>Trade</span><select name="trade">${Object.entries(TRADES).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></label>
      <fieldset class="seg3"><legend>What work?</legend>${Object.entries(WORKS).map(([k, l]) => `<label><input type="radio" name="work" value="${k}" ${k === work ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</fieldset>
      <div id="mr-kit"></div><fieldset class="rams-dwgs" id="mr-dwgs"></fieldset>
      <label class="field"><span>RAMS reference</span><input name="ref" value="${esc(nextRamsRef())}" autocomplete="off"></label>
      <label class="field"><span>Date(s) of works</span><input name="dates" value="${esc(fmtDate(today()))}" autocomplete="off"></label>
      <label class="field"><span>Person(s) in charge / on site</span><input name="persons" value="${esc(lists.inspector || 'Mark Crosby')}" autocomplete="off"></label>
      <label class="field"><span>Nearest A&amp;E hospital (name, address, phone)</span><input name="ae" autocomplete="off"></label>
      <label class="field"><span>Site-specific notes</span><textarea name="siteNotes" rows="2"></textarea></label>
      <label class="field"><span>Project notes</span><textarea name="visitNotes" rows="2"></textarea></label>
      <label class="check-line"><input type="checkbox" name="asp"> <span><b>Add the Aspergillus sign-off sheet</b> (healthcare sites, dust-generating work)</span></label>
      <details class="rams-read"><summary><b>Read the RAMS</b></summary><div id="mr-prev" class="rams-prev"></div></details>
      <label class="check-line rams-ack"><input type="checkbox" name="read"> <span><b>I have read and understood this RAMS</b></span></label>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Sign and make', value: true, kind: 'primary' }],
    onOpen: (form) => {
      form.elements.proj.onchange = () => { projId = form.elements.proj.value; fill(form); };
      form.elements.trade.onchange = () => { trade = form.elements.trade.value; fill(form); };
      $$('[name=work]', form).forEach((x) => (x.onchange = () => { work = x.value; fill(form); }));
      ['site', 'address', 'client'].forEach((n) => (form.elements[n].oninput = () => prev(form)));
      fill(form);
    },
  });
  if (r.value !== true) return false;
  const d = r.data;
  if (!d.read) { toast('Tick "I have read and understood this RAMS" first', 'error'); return false; }
  const p = projects.find((x) => x.id === d.proj);
  if (!p && !(d.site || '').trim()) { toast('Type the site name', 'error'); return false; }
  const sig = await signaturePad({ title: 'Sign the RAMS', name: (d.persons || '').split(/[,/&]/)[0].trim() || lists.inspector || '', saved: lists.signature });
  if (!sig) return false;
  const now = new Date().toISOString();
  const planIds = p ? (await db.projectPlans(p.id)).filter((x) => tradeOf(x) === d.trade && d['d_' + x.id]).map((x) => x.id) : [];
  const rec = { id: db.uid(), ref: (d.ref || nextRamsRef()).trim(), work: d.work || 'insp', trade: d.trade || 'fd', docCtl: docSnap(ramsKey(d.trade || 'fd', d.work || 'insp')), kitId: d.kit || kitId, planIds, persons: d.persons || '', ae: d.ae || '', siteNotes: d.siteNotes || '', visitNotes: d.visitNotes || '', dates: d.dates || '', startedAt: now, standalone: true, signers: [{ name: sig.name || d.persons || '', role: 'Person in charge', at: now, sig: { data: sig.data, w: sig.w, h: sig.h } }] };
  const m = /(\d+)\s*$/.exec(rec.ref);
  if (m && Number(m[1]) >= (lists.ramsNext || 22)) await saveLists({ ramsNext: Number(m[1]) + 1 });
  let fileId = '';
  if (p) {
    const p1 = await db.get('projects', p.id);
    await db.put('projects', { ...p1, rams: { ...(p1.rams || {}), [rec.id]: rec }, ramsAE: rec.ae || p1.ramsAE, ramsSiteNotes: rec.siteNotes || p1.ramsSiteNotes });
    await saveRamsPdf(p.id, rec.id);
    fileId = (await db.get('projects', p.id)).rams[rec.id].fileId;
  } else {
    const bz = busy('Making the RAMS…');
    try {
      const rr = buildRams({ trade: rec.trade, work: rec.work, kit: kitOf(rec.kitId), site: d.site, address: d.address || '', client: d.client || '', visitPath: d.site, drawings: [], ref: rec.ref, persons: rec.persons, ae: rec.ae, siteNotes: rec.siteNotes, visitNotes: rec.visitNotes, signers: rec.signers, date: fmtDate(today()), dates: rec.dates, docCtl: rec.docCtl });
      const blob = await ramsPdf(rr, await pdfLists());
      const f = await addBlob(LIB, blob, `${rec.ref} ${d.site} ${rr.workName} ${now.slice(0, 10)}.pdf`.replace(/[\\/:*?"<>|]+/g, ' '), 'RAMS', { ramsId: rec.id });
      fileId = f.id;
      await db.put('settings', { ...rec, id: 'ramsdoc-' + rec.id, kind: 'ramsDoc', siteName: d.site, address: d.address || '', client: d.client || '', fileId });
      bz.done();
    } catch (err) { bz.done(); toast('Could not make the RAMS: ' + err.message, 'error'); return false; }
  }
  toast(`RAMS ${rec.ref} signed and saved in Files › RAMS`);
  if (d.asp) {
    const a = await aspSheet({ project: p, site: p?.site || d.site, ramsRef: rec.ref });
    if (a) {
      if (p) { const p2 = await db.get('projects', p.id); await db.put('projects', { ...p2, rams: { ...p2.rams, [rec.id]: { ...p2.rams[rec.id], aspId: a.id } } }); }
      else { const row = await db.get('settings', 'ramsdoc-' + rec.id); await db.put('settings', { ...row, aspId: a.id }); }
    }
  } else if (fileId) {
    const f = await db.get('files', fileId);
    if (f) toastAction('RAMS saved', 'Open', () => openFile(f).catch(() => {}));
  }
  return true;
}
async function startVisit(project, plan, plans) {
  const p0 = await db.get('projects', project.id);
  const all = (plans?.length ? plans : await db.projectPlans(project.id)).filter((x) => x.id === plan.id || (!p0.services?.[planKey(x.id)] && !p0.closeouts?.[planKey(x.id)]));
  const sameTrade = all.filter((x) => tradeOf(x) === tradeOf(plan));
  let work = state.repair ? 'rem' : 'insp';
  const preview = async (form) => {
    const picked = sameTrade.filter((x) => form.elements['d_' + x.id]?.checked);
    const r = await ramsContext(p0, picked.length ? picked : [plan], work);
    $('#rams-prev', form).innerHTML = ramsHtml(r, esc);
    $('#rams-made', form).textContent = `${r.tradeName} — ${r.workName}${work === 'insp' && r.kit?.name ? ' · ' + r.kit.name : ''}`;
  };
  const r = await dialog({
    title: 'Start visit: RAMS first',
    body: `<p class="small muted">Work can't be recorded until this visit's RAMS has been read and signed. It lasts for the whole visit, until End service.</p>
      <fieldset class="seg3" id="rams-work"><legend>What work?</legend>${Object.entries(WORKS).map(([k, l]) => `<label><input type="radio" name="work" value="${k}" ${k === work ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</fieldset>
      <fieldset class="rams-dwgs"><legend>Drawings on this visit</legend>${sameTrade.map((x) => `<label class="check-line"><input type="checkbox" name="d_${x.id}" ${x.id === plan.id ? 'checked' : ''}> <span>${esc(planSvcName(x))}</span></label>`).join('')}</fieldset>
      <label class="field"><span>RAMS reference</span><input name="ref" value="${esc(nextRamsRef())}" autocomplete="off"></label>
      <label class="field"><span>Person(s) in charge / on site</span><input name="persons" value="${esc(lists.inspector || 'Mark Crosby')}" autocomplete="off"></label>
      <label class="field"><span>Nearest A&amp;E hospital (name, address, phone)</span><input name="ae" value="${esc(p0.ramsAE || '')}" placeholder="e.g. Cavan General Hospital, Lisdarn, Cavan, H12 Y7W1 — 049 437 6000" autocomplete="off"></label>
      <label class="field"><span>Site-specific notes (kept for this site)</span><textarea name="siteNotes" rows="3" placeholder="e.g. Sign in at main reception; boiler house keys from the porter">${esc(p0.ramsSiteNotes || '')}</textarea></label>
      <label class="field"><span>Project / visit notes</span><textarea name="visitNotes" rows="2" placeholder="e.g. Ward 3 only before 10am"></textarea></label>
      <details class="rams-read" open><summary><b>Read the RAMS</b> <span class="muted" id="rams-made"></span></summary><div id="rams-prev" class="rams-prev"></div></details>
      <label class="check-line"><input type="checkbox" name="asp" ${sameTrade.some((x) => CLINICAL.includes(x.building)) ? 'checked' : ''}> <span><b>Add the Aspergillus sign-off sheet</b> (healthcare sites, dust-generating work)</span></label>
      <label class="check-line rams-ack"><input type="checkbox" name="read" required> <span><b>I have read and understood this RAMS</b> and will stop work and seek guidance if conditions change.</span></label>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Sign and start', value: true, kind: 'primary' }],
    onOpen: (form) => {
      preview(form);
      $$('[name=work]', form).forEach((x) => (x.onchange = () => { work = x.value; preview(form); }));
      $$('.rams-dwgs input', form).forEach((x) => (x.onchange = () => preview(form)));
    },
  });
  if (r.value !== true) return false;
  if (!r.data.read) { toast('Tick "I have read and understood this RAMS" to start the visit', 'error'); return false; }
  const picked = sameTrade.filter((x) => r.data['d_' + x.id]);
  if (!picked.length) { toast('Pick at least one drawing', 'error'); return false; }
  const sig = await signaturePad({ title: 'Sign the RAMS', name: (r.data.persons || '').split(/[,/&]/)[0].trim() || lists.inspector || '', saved: lists.signature });
  if (!sig) return false;
  const ramsId = db.uid();
  const now = new Date().toISOString();
  const rec = { id: ramsId, ref: (r.data.ref || nextRamsRef()).trim(), work: r.data.work || work, trade: tradeOf(plan), docCtl: docSnap(ramsKey(tradeOf(plan), r.data.work || work)), planIds: picked.map((x) => x.id), persons: r.data.persons || '', ae: r.data.ae || '', siteNotes: r.data.siteNotes || '', visitNotes: r.data.visitNotes || '', startedAt: now, signers: [{ name: sig.name || r.data.persons || '', role: 'Person in charge', at: now, sig: { data: sig.data, w: sig.w, h: sig.h } }] };
  for (const x of picked) await startService(project.id, planKey(x.id), await whoAmINow());
  const p1 = await db.get('projects', project.id);
  const services = { ...p1.services };
  for (const x of picked) services[planKey(x.id)] = { ...services[planKey(x.id)], ramsId, work: rec.work, confirmedAt: now };
  await db.put('projects', { ...p1, services, rams: { ...(p1.rams || {}), [ramsId]: rec }, ramsAE: rec.ae, ramsSiteNotes: rec.siteNotes });
  const m = /(\d+)\s*$/.exec(rec.ref);
  if (m && Number(m[1]) >= (lists.ramsNext || 22)) await saveLists({ ramsNext: Number(m[1]) + 1 });
  await saveRamsPdf(project.id, ramsId);
  toast(`RAMS ${rec.ref} signed · visit started on ${picked.length} drawing${picked.length === 1 ? '' : 's'}`);
  if (r.data.asp) {
    const a = await aspSheet({ project: await db.get('projects', project.id), ramsRef: rec.ref });
    if (a) { const p3 = await db.get('projects', project.id); await db.put('projects', { ...p3, rams: { ...p3.rams, [ramsId]: { ...p3.rams[ramsId], aspId: a.id } } }); }
  }
  if (picked.some((x) => CLINICAL.includes(x.building))) setTimeout(() => handCheck(true).catch(() => {}), 1500);
  await offerForms('start', project, plan?.id || '', rec.work).catch(() => {});
  return true;
}
// (re)make the signed RAMS PDF and keep it in the site's Files › RAMS
async function saveRamsPdf(projectId, ramsId) {
  try {
    const p = await db.get('projects', projectId);
    const rec = p.rams?.[ramsId];
    if (!rec) return;
    const plans = (await db.projectPlans(projectId)).filter((x) => rec.planIds.includes(x.id));
    const r = await ramsContext(p, plans.length ? plans : [{}], rec.work, { ref: rec.ref, docCtl: rec.docCtl, persons: rec.persons, ae: rec.ae, siteNotes: rec.siteNotes, visitNotes: rec.visitNotes, signers: rec.signers, date: fmtDate(rec.startedAt.slice(0, 10)), dates: rec.dates || fmtDate(rec.startedAt.slice(0, 10)), ...(rec.standalone ? { trade: rec.trade, kit: kitOf(rec.kitId || rec.trade), drawings: plans.map((x) => x.name || 'Drawing') } : {}) });
    const blob = await ramsPdf(r, await pdfLists());
    const name = `${rec.ref} ${p.site || 'Site'} ${r.workName} ${rec.startedAt.slice(0, 10)}.pdf`.replace(/[\\/:*?"<>|]+/g, ' ');
    if (rec.fileId) { const f = await db.get('files', rec.fileId); if (f) await db.remove('files', rec.fileId); }
    const f = await addBlob(projectId, blob, name, 'RAMS', { ramsId });
    const p2 = await db.get('projects', projectId);
    await db.put('projects', { ...p2, rams: { ...p2.rams, [ramsId]: { ...p2.rams[ramsId], fileId: f.id } } });
  } catch (err) { console.error(err); toast('RAMS signed, but the PDF could not be made: ' + err.message, 'error'); }
}
// someone else on the visit signs the same RAMS
async function signOnRams(project, ramsId, after) {
  const rec = project.rams?.[ramsId];
  if (!rec) return;
  const r = await dialog({
    title: `Sign on to ${rec.ref}`,
    body: `<p class="small">Everyone working on this visit reads and signs the same RAMS before recording work.</p>
      <label class="field"><span>Role</span><input name="role" value="Operative" autocomplete="off"></label>
      <label class="check-line"><input type="checkbox" name="read"> <span><b>I have read and understood this RAMS</b></span></label>
      ${rec.fileId ? '<button type="button" class="btn sm" id="rams-open">' + icon('report') + ' Open the RAMS</button>' : ''}`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Sign', value: true, kind: 'primary' }],
    onOpen: (form) => { $('#rams-open', form)?.addEventListener('click', async () => { const f = await db.get('files', rec.fileId); if (f) openFile(f); }); },
  });
  if (r.value !== true) return;
  if (!r.data.read) return toast('Tick "I have read and understood this RAMS" first', 'error');
  const sig = await signaturePad({ title: 'Sign the RAMS', name: '' });
  if (!sig) return;
  const p = await db.get('projects', project.id);
  const cur = p.rams[ramsId];
  await db.put('projects', { ...p, rams: { ...p.rams, [ramsId]: { ...cur, signers: [...cur.signers, { name: sig.name, role: r.data.role || 'Operative', at: new Date().toISOString(), sig: { data: sig.data, w: sig.w, h: sig.h } }] } } });
  await saveRamsPdf(project.id, ramsId);
  toast(`${sig.name || 'Signed'}: signed on to ${cur.ref}`);
  after?.();
}
// can work be recorded on this drawing now? (a live visit; with a RAMS for visits started since this release)
// Building type of a drawing (owner, 27 Nov 2026). The two residential healthcare types turn on the
// hand hygiene reminder during a live visit. Categories: (FSCF practice, source to be confirmed).
const BUILDINGS = [
  ['acute_res', 'Acute residential', 'e.g. hospital wards'],
  ['nonacute_res', 'Non-acute residential', 'e.g. nursing home, care unit, residential disability'],
  ['nonacute_nonres', 'Non-acute non-residential', 'e.g. health centre, clinic, offices, school'],
];
const CLINICAL = ['acute_res', 'nonacute_res'];
const HAND_EVERY = 2 * 36e5; // every 2 hours (FSCF practice, owner's instruction 27 Nov 2026)
const HAND_REF = 'Hand hygiene before and after work in patient / resident areas (WHO Guidelines on Hand Hygiene in Health Care 2009; Dept of Health National Clinical Guideline No. 30, Infection Prevention and Control 2023). Every 2 hours: FSCF practice, source to be confirmed.';
const buildingName = (b) => BUILDINGS.find(([k]) => k === b)?.[1] || '';
function buildingField(cur, name = 'building') {
  return `<label class="field"><span>Building type</span><select name="${name}" id="f-building"><option value="">Select…</option>${BUILDINGS.map(([k, n, eg]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(n)} (${esc(eg)})</option>`).join('')}</select><small class="muted">Acute and non-acute residential turn on a "have you cleaned your hands?" reminder every 2 hours during a visit.</small></label>`;
}
// Home: small date and time beside the settings cog (owner, 27 Nov 2026), kept current every 20 s
const clockText = () => { const d = new Date(); return `<span class="ck-wd">${d.toLocaleDateString('en-IE', { weekday: 'short' })}</span><span class="ck-dt">${d.toLocaleDateString('en-IE', { day: 'numeric', month: 'short' })}</span><b>${d.toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' })}</b>`; };
// v0.99.8 (owner: LTD was cut off on his phone): FSCF IRELAND LTD always shows in full; when the line is too narrow the
// clock drops the weekday, then the date, keeping the time.
const fitClock = () => {
  const el = document.getElementById('bar-clock'); const l1 = el?.closest('.brand-l1'); if (!l1) return;
  el.classList.remove('ck-t1', 'ck-t2');
  if (l1.scrollWidth > l1.clientWidth + 1) el.classList.add('ck-t1');
  if (l1.scrollWidth > l1.clientWidth + 1) el.classList.add('ck-t2');
  const sm = l1.parentElement.querySelector('small'); if (!sm) return;
  sm.style.fontSize = ''; let f = parseFloat(getComputedStyle(sm).fontSize);
  while (sm.scrollWidth > sm.clientWidth + 1 && f > 8) { f -= 0.5; sm.style.fontSize = f + 'px'; }
};
setInterval(() => { const el = document.getElementById('bar-clock'); if (el) { el.innerHTML = clockText(); fitClock(); } }, 20e3);
new MutationObserver(() => { if (document.getElementById('bar-clock')) { requestAnimationFrame(fitClock); setTimeout(fitClock, 400); setTimeout(fitClock, 1500); } }).observe(app, { childList: true });
addEventListener('resize', () => requestAnimationFrame(fitClock));
document.fonts?.ready?.then(() => fitClock());
let handBusy = false;
let handTimer = null;
async function handCheck(force = false) {
  if (handBusy || document.querySelector('.modal-wrap')) return;
  if (!force && Date.now() - (lists.handAt || 0) < HAND_EVERY) return;
  const live = [];
  for (const p of await db.all('projects')) {
    for (const key of Object.keys(p.services || {})) {
      if (p.closeouts?.[key]) continue;
      const pl = await db.get('plans', key.replace(/^plan:/, ''));
      if (pl && CLINICAL.includes(pl.building)) live.push(`${p.site || 'Site'} › ${planSvcName(pl)}`);
    }
  }
  if (!live.length) return;
  handBusy = true;
  try {
    navigator.vibrate?.([200, 100, 200]);
    await dialog({
      title: 'Have you cleaned your hands?',
      body: `<p class="hand-q">${icon('shield')}<span>Clean your hands before and after work in patient and resident areas, and after touching doors, ironmongery or waste.</span></p><p class="small muted">${esc(live.slice(0, 3).join(' · '))}</p><p class="small muted">${esc(HAND_REF)}</p>`,
      buttons: [{ label: 'Yes, hands cleaned', value: true, kind: 'primary' }],
    });
    await saveLists({ handAt: Date.now() });
  } finally { handBusy = false; }
}

function visitFor(project, planId) {
  const key = planKey(planId);
  const sv = project?.services?.[key];
  if (!sv || project.closeouts?.[key]) return null;
  return { sv, rams: sv.ramsId ? project.rams?.[sv.ramsId] : null };
}
let officeEdit = false; // owner PIN: edit records outside a visit (office corrections)
async function applyVisitLock(door) {
  const el = $('#sheet');
  if (!el || !door?.planId) return;
  const project = await db.get('projects', door.projectId);
  const v = visitFor(project, door.planId);
  const okWork = (w) => (state.repair ? ['rem', 'inst'].includes(w) : w === 'insp');
  const open = officeEdit || (v && (!v.sv.ramsId || okWork(v.sv.work || 'insp')));
  el.classList.toggle('rec-locked', !open);
  $('#visit-lock', el)?.remove();
  if (open) return;
  const msg = v ? `This visit is for ${esc((WORKS[v.sv.work] || '').toLowerCase())}. End it and start a ${state.repair ? 'remedial repairs' : 'inspection'} visit to record this.` : 'Start a visit and sign its RAMS to record work here. You can still look at everything.';
  const bar = document.createElement('div');
  bar.id = 'visit-lock';
  bar.className = 'visit-lock';
  bar.innerHTML = `${icon('shield')}<span>${msg}</span>${v ? '' : '<button type="button" class="btn sm primary" id="vl-start">Start visit</button>'}<button type="button" class="link-btn" id="vl-office">Office edit (PIN)</button>`;
  ($('.sheet-body', el) || el).prepend(bar);
  $('#vl-start', bar)?.addEventListener('click', async () => {
    const plan = await db.get('plans', door.planId);
    if (await startVisit(project, plan)) { sheetDoorId = null; render(); }
  });
  $('#vl-office', bar).onclick = async () => {
    if (!priced() && !(await unlockOwner({ redraw: false }))) return;
    officeEdit = true; toast('Office edit on until the app is closed'); sheetDoorId = null; render();
  };
}
// "Still on this visit?" after 7 days
let visitCheckDone = false;
async function checkOldVisits() {
  if (visitCheckDone) return;
  visitCheckDone = true;
  const week = 7 * 864e5;
  for (const p of await db.all('projects')) {
    for (const [key, sv] of Object.entries(p.services || {})) {
      if (p.closeouts?.[key] || Date.now() - Date.parse(sv.confirmedAt || sv.startedAt || 0) < week) continue;
      const plan = await db.get('plans', key.replace(/^plan:/, ''));
      if (!plan) continue;
      const a = await dialog({
        title: 'Still on this visit?',
        body: `<p><b>${esc(p.site || 'Site')} › ${esc(planSvcName(plan))}</b></p><p class="small muted">Started ${esc(fmtDate((sv.startedAt || '').slice(0, 10)))}. The signed RAMS stays in force until you end the visit.</p>`,
        buttons: [{ label: 'Open it to end', value: 'open' }, { label: 'Still on it', value: 'yes', kind: 'primary' }],
      });
      const fresh = await db.get('projects', p.id);
      if (a.value === 'yes') await db.put('projects', { ...fresh, services: { ...fresh.services, [key]: { ...fresh.services[key], confirmedAt: new Date().toISOString() } } });
      else if (a.value === 'open') return go({ view: 'plan', projectId: p.id, planId: plan.id });
    }
  }
}

async function closeService(project, plan, doors) {
  const key = planKey(plan.id);
  const plans = [plan];
  const name = planSvcName(plan);
  const questions = closeQuestions(lists);
  const p0 = await db.get('projects', project.id);
  const draft = { answers: {}, declIds: [], reason: '', weather: null, closedBy: lists.inspector || '', ...(p0.closeDrafts?.[key] || {}) };
  const svc = serviceOf(p0, key);
  const dates = [...new Set([...sessionsOf(svc).map((x) => x.start.slice(0, 10)), ...doors.map((d) => d.inspectedOn).filter(Boolean)])].sort();
  if (!dates.length) dates.push(todayDublin());
  const declFiles = (await Promise.all((draft.declIds || []).map((id) => db.get('files', id)))).filter(Boolean);
  let weather = draft.weather;
  const thumbUrls = [];
  const declHtml = () => declFiles.map((f) => {
    const u = URL.createObjectURL(f.thumb || f.blob);
    thumbUrls.push(u);
    return `<span class="co-decl"><img src="${u}" alt="Declaration sheet"><button type="button" class="co-decl-x" data-id="${f.id}" aria-label="Remove photo">${icon('close')}</button></span>`;
  }).join('');
  const wxRows = () => dates.map((d) => {
    const w = weather?.days?.find((x) => x.date === d);
    return `<label class="co-wx"><span>${esc(new Date(d + 'T12:00').toLocaleDateString('en-IE', { weekday: 'short', day: 'numeric', month: 'short' }))}</span>
      <input name="wx_${d}" value="${esc(w ? weatherLine(w) : '')}" placeholder="e.g. Dry, 8–12 °C, light wind"></label>`;
  }).join('');

  const saveDraft = async (data) => {
    const answers = {};
    questions.forEach((q, i) => {
      if (data['q' + i] || data['n' + i]) answers[q] = { a: data['q' + i] || '', note: (data['n' + i] || '').trim() };
    });
    const p = await db.get('projects', project.id);
    const d = { answers, declIds: declFiles.map((f) => f.id), reason: (data.reason || '').trim(), weather: collectWeather(data), closedBy: (data.closedBy || '').trim() };
    await db.put('projects', { ...p, closeDrafts: { ...(p.closeDrafts || {}), [key]: d } });
    return d;
  };
  const collectWeather = (data) => {
    if (!weather && !dates.some((d) => data['wx_' + d])) return null;
    return {
      ...(weather || {}),
      days: dates.map((d) => {
        const auto = weather?.days?.find((x) => x.date === d);
        const typed = (data['wx_' + d] || '').trim();
        if (auto && typed === weatherLine({ ...auto, manual: '' })) return { ...auto, manual: '' };
        return { ...(auto || { date: d }), manual: typed };
      }),
    };
  };

  const r = await dialog({
    title: 'End of service',
    body: `
      <p><b>${esc(name)}</b> · ${doors.length} door${doors.length === 1 ? '' : 's'} · inspected ${esc(dates.map((d) => fmtDate(d)).join(', '))}. Every question starts as a fail: tap All pass, then change any that did not pass.</p>
      <div class="row-btns co-all"><button type="button" class="btn sm" id="co-all-pass">${icon('check')} All pass</button><button type="button" class="btn ghost sm" id="co-all-fail">${icon('close')} All fail</button></div>
      <div class="co-qs">
        ${questions.map((q, i) => {
          const a = draft.answers[q] || {};
          const chosen = a.a || failAnswer(q); // not answered yet: starts on its fail answer
          return `<fieldset class="co-q"><legend><b>${i + 1}.</b> ${esc(q)}</legend>
            <div class="co-ans">${CLOSE_ANSWERS.map((o) => `<label class="co-opt co-${o.id} ${o.id === passAnswer(q) ? 'is-pass' : o.id === failAnswer(q) ? 'is-fail' : ''}"><input type="radio" name="q${i}" value="${o.id}" ${chosen === o.id ? 'checked' : ''} required><span>${o.label}</span></label>`).join('')}</div>
            <input class="co-note" name="n${i}" value="${esc(a.note || '')}" placeholder="Note (optional)">
          </fieldset>`;
        }).join('')}
      </div>
      <h3 class="co-h">${icon('camera')} Signed declaration sheet</h3>
      <div class="co-decls" id="co-decls">${declHtml()}</div>
      <div class="row-btns">
        <label class="btn sm">${icon('camera')} Take photo<input type="file" id="co-cam" accept="image/*" capture="environment" hidden></label>
        <label class="btn ghost sm">${icon('image')} From library<input type="file" id="co-lib" accept="image/*" multiple hidden></label>
      </div>
      <input class="co-valid" id="co-decl-ok" tabindex="-1" aria-hidden="true" required value="${declFiles.length || draft.reason ? 'ok' : ''}">
      <details class="co-nodecl" ${draft.reason ? 'open' : ''}><summary>No signed sheet available?</summary>
        <label class="field"><span>Reason (printed on the report)</span><input name="reason" id="co-reason" value="${esc(draft.reason || '')}" placeholder="e.g. Client not on site; sheet to follow by email"></label></details>
      <h3 class="co-h">${icon('cloud')} Weather on the inspection days</h3>
      <p class="muted small" id="co-wx-status">${weather ? 'From Met Éireann, recorded on site. You can type over any line.' : 'Checking the recorded weather…'}</p>
      <div id="co-wx">${wxRows()}</div>
      <button type="button" class="btn ghost sm" id="co-wx-get">${icon('cloud')} Record today's weather now</button>
      <label class="field"><span>Closed by</span><input name="closedBy" value="${esc(draft.closedBy || lists.inspector || '')}" placeholder="Your name"></label>`,
    buttons: [{ label: 'Save for later', value: false }, { label: 'Close service', value: true, kind: 'primary' }],
    onOpen: (form) => {
      const setAll = (pass) => questions.forEach((q, i) => {
        const v = pass ? passAnswer(q) : failAnswer(q);
        const r = form.querySelector(`input[name="q${i}"][value="${v}"]`);
        if (r) r.checked = true;
      });
      $('#co-all-pass', form).onclick = () => { setAll(true); toast('All questions set to pass'); };
      $('#co-all-fail', form).onclick = () => { setAll(false); toast('All questions set to fail'); };
      const ok = $('#co-decl-ok', form);
      const setValid = () => {
        const v = declFiles.length || $('#co-reason', form).value.trim();
        ok.value = v ? 'ok' : '';
        ok.setCustomValidity(v ? '' : 'Add a photo of the signed declaration sheet, or give the reason there isn\'t one.');
      };
      setValid();
      $('#co-reason', form).oninput = setValid;
      const redrawDecl = () => {
        $('#co-decls', form).innerHTML = declHtml();
        $$('.co-decl-x', form).forEach((b) => (b.onclick = async () => {
          const i = declFiles.findIndex((f) => f.id === b.dataset.id);
          if (i >= 0) { await db.remove('files', declFiles[i].id); declFiles.splice(i, 1); }
          redrawDecl();
          setValid();
        }));
      };
      redrawDecl();
      const addDecl = async (e) => {
        const list = [...e.target.files];
        e.target.value = '';
        for (const file of list) {
          try {
            const img = await compressImage(file, 2400, 0.85);
            const n = declFiles.length + 1;
            const rec = await addBlob(project.id, img.blob, `Client declaration – ${project.site || 'site'} – ${name} – ${today()}${n > 1 ? ' (' + n + ')' : ''}.jpg`, 'Certificates', { notes: 'Signed end-of-service declaration' });
            declFiles.push(rec);
          } catch (err) {
            toast('Could not use that photo: ' + err.message, 'error');
          }
        }
        redrawDecl();
        setValid();
        await saveDraft(Object.fromEntries(new FormData(form).entries()));
      };
      $('#co-cam', form).onchange = addDecl;
      $('#co-lib', form).onchange = addDecl;
      const getWx = async (force) => {
        const st = $('#co-wx-status', form);
        const today = todayDublin();
        if (dates.includes(today) || force) {
          st.textContent = "Recording today's weather from Met Éireann…";
          try {
            await recordWeather(project.id, doors, phoneFix, { force: !!force });
          } catch (err) {
            st.textContent = (/fetch|network|load failed/i.test(err.message) ? 'No internet, so today\'s weather could not be recorded.' : err.message) + ' ';
          }
        }
        const p = await db.get('projects', project.id);
        const days = weatherDays(p, dates);
        const typed = Object.fromEntries(new FormData(form).entries());
        weather = { place: Object.values(p.weatherLog || {}).find((x) => x.place)?.place || '', source: WEATHER_SOURCE, days: days.map((w) => ({ ...w, manual: weatherLine(w) ? '' : (typed['wx_' + w.date] || '').trim() })) };
        $('#co-wx', form).innerHTML = wxRows();
        const missing = days.filter((w) => !weatherLine(w)).length;
        st.textContent = (st.textContent.endsWith(' ') ? st.textContent : '') + (missing
          ? `${missing} day${missing > 1 ? 's have' : ' has'} no weather recorded on site. Type ${missing > 1 ? 'them' : 'it'} in (e.g. from met.ie).`
          : 'Recorded on site from Met Éireann. You can type over any line.');
      };
      $('#co-wx-get', form).onclick = () => getWx(true);
      if (!weather) getWx(false);
    },
  });
  thumbUrls.forEach((u) => URL.revokeObjectURL(u));
  const d = await saveDraft(r.data);
  if (r.value !== true) {
    if (r.value === false) toast('Close-out saved for later');
    return;
  }
  const b = busy('Closing the service…');
  try {
    const p = await db.get('projects', project.id);
    const closedAt = new Date().toISOString();
    const rec = { startedAt: svc?.startedAt || '', closedAt, closedBy: d.closedBy, coll: name, planId: plan.id, questions, answers: d.answers, declIds: d.declIds, declaration: { reason: declFiles.length ? '' : d.reason }, weather: d.weather };
    b.update('Building the final PDF report…');
    const pdf = await exportProjectPdf(p, await pdfLists({ questions: allQuestions() }), { title: kitOf(kindOfPlan(plan)).report, photos: true, passDetail: true, costs: false, doors, plans, filterText: '', returnBlob: true, closeout: { ...rec, declarationBlobs: declFiles.map((f) => f.blob) } }, b.update);
    const stamp = closedAt.slice(0, 10);
    const label = [p.site || p.client || 'Project', rec.coll].filter(Boolean).join(' – ');
    const pdfRec = await addBlob(p.id, pdf.blob, `Closed report – ${label} – ${stamp}.pdf`, 'Reports', { notes: `Final report, service closed ${fmtDate(stamp)}${rec.closedBy ? ' by ' + rec.closedBy : ''}` });
    b.update('Building the Excel workbook…');
    let xlsRec = null;
    try {
      const qs = allQuestions().filter((q) => q.text?.trim() && !q.hidden);
      const xl = await exportProjectXlsx(p, qs, { doors, filterText: '', returnBlob: true });
      xlsRec = await addBlob(p.id, xl.blob, `Closed report – ${label} – ${stamp}.xlsx`, 'Reports', { notes: 'Excel for the closed service' });
    } catch (e) {
      console.warn('Excel not saved', e);
    }
    const p2 = await db.get('projects', project.id);
    const drafts = { ...(p2.closeDrafts || {}) };
    delete drafts[key];
    if (p2.services?.[key]) p2.services = { ...p2.services, [key]: { ...p2.services[key], sessions: sessionsOf(p2.services[key]).map((x) => (x.end ? x : { ...x, end: closedAt })) } };
    await db.put('projects', { ...p2, closeDrafts: drafts, closeouts: { ...(p2.closeouts || {}), [key]: { ...rec, reportFileId: pdfRec.id, excelFileId: xlsRec?.id || null } } });
    b.done();
    toast('Service closed. Report saved in Files › Reports');
    await offerForms('end', p2, key.replace(/^plan:/, ''), p2.services?.[key]?.work || '').catch(() => {});
  } catch (e) {
    b.done();
    console.error(e);
    toast('Could not close: ' + e.message, 'error');
  }
}

// ---------- Files: certificates, manuals, quotes and other documents ----------
// The same list serves a project's Files tab and "My files", the private
// library (files kept under projectId 'library', never in reports or shared).
const KIND_ICON = { pdf: 'report', image: 'image', video: 'video', sheet: 'sheet', doc: 'file', cad: 'plan', other: 'file' };
const libProject = () => ({ id: LIB, fileFolders: lists.libFolders?.length ? lists.libFolders : DEFAULT_LIB_FOLDERS });

// Where in the project a file is attached: a drawing, a collection, or the whole project
function attachText(x, plans) {
  if (x.planId) {
    const pl = plans.find((p) => p.id === x.planId);
    return pl ? planSvcName(pl) : '';
  }
  if (x.attachColl != null) return collLabel(x.attachColl);
  return '';
}
function attachMatches(x, a, plans) {
  if (!a) return true;
  if (a === 'none') return !x.planId && x.attachColl == null;
  if (a.startsWith('p:')) return x.planId === a.slice(2);
  const c = a.slice(2);
  return x.attachColl === c || (!!x.planId && plans.find((p) => p.id === x.planId)?.collection === c);
}
function attachOptions(plans, cur) {
  const colls = listCollections(plans);
  const named = colls.length > 1 || (colls[0] ?? '') !== '';
  return `<option value="none" ${cur === 'none' ? 'selected' : ''}>Whole project</option>
    ${named ? `<optgroup label="Collection">${colls.map((c) => `<option value="c:${esc(c)}" ${cur === 'c:' + c ? 'selected' : ''}>${esc(collLabel(c))}</option>`).join('')}</optgroup>` : ''}
    ${plans.length ? `<optgroup label="Drawing">${plans.map((p) => `<option value="p:${p.id}" ${cur === 'p:' + p.id ? 'selected' : ''}>${esc(planSvcName(p))}</option>`).join('')}</optgroup>` : ''}`;
}
const attachValue = (x) => (x.planId ? 'p:' + x.planId : x.attachColl != null ? 'c:' + x.attachColl : 'none');
const attachFields = (v) => (v.startsWith('p:') ? { planId: v.slice(2), attachColl: undefined } : v.startsWith('c:') ? { planId: null, attachColl: v.slice(2) } : { planId: null, attachColl: undefined });

function fileRowHtml(x, { showFolder = true, plans = [] } = {}) {
  const k = fileKind(x);
  const at = attachText(x, plans);
  return `<button class="file-row" data-id="${x.id}">
    <span class="file-thumb">${x.thumb ? `<img data-thumb="${x.id}" alt="">` : `<span class="file-ico k-${k}">${icon(KIND_ICON[k])}<small>${esc((x.name.split('.').pop() || '').slice(0, 4).toUpperCase())}</small></span>`}</span>
    <span class="dr-main"><b>${esc(x.name)}</b>
      <small>${esc([showFolder ? x.folder : '', KIND_LABEL[k] + (x.pages > 1 ? ` · ${x.pages} pages` : ''), fmtBytes(x.size), fmtDate(x.createdAt.slice(0, 10))].filter(Boolean).join(' · '))}</small>
      ${at ? `<small class="file-attach">${icon('plan')} ${esc(at)}</small>` : ''}
      ${x.notes ? `<small class="file-note">${esc(x.notes)}</small>` : ''}
    </span>
    <span class="file-more" aria-hidden="true">${icon('more')}</span>
  </button>`;
}
function fillThumbs(root, files) {
  for (const x of files) {
    const img = $(`img[data-thumb="${x.id}"]`, root);
    if (img && x.thumb) { const u = URL.createObjectURL(x.thumb); urls.add(u); img.src = u; }
  }
}

// Technical guidance: one section per Technical Guidance Document (owner, 6 Dec 2026). Titles of the TGDs to the
// Building Regulations (Ireland), Parts A to M (there is no Part I).
const TGD_PARTS = [['A', 'Structure'], ['B', 'Fire safety'], ['C', 'Site preparation and resistance to moisture'], ['D', 'Materials and workmanship'], ['E', 'Sound'], ['F', 'Ventilation'], ['G', 'Hygiene'], ['H', 'Drainage and wastewater disposal'], ['J', 'Heat producing appliances'], ['K', 'Stairways, ladders, ramps and guards'], ['L', 'Conservation of fuel and energy'], ['M', 'Access and use']];
// owner, 8 Dec 2026: also sections for the DHF, GGF, ASDMA and GAI guidance (techlib.js), after TGD A–M
const SEC_KEYS = [...TGD_PARTS.map((t) => t[0]), ...OTHER_SECS.map((t) => t[0])];
const isTgdFolder = (n) => /^(technical guidance( documents?)?|tgds?)$/i.test(String(n || '').trim());
const tgdName = (l) => { const t = TGD_PARTS.find((x) => x[0] === l); if (t) return `TGD ${t[0]} – ${t[1]}`; const o = OTHER_SECS.find((x) => x[0] === l); return o ? o[1] : 'Not sorted yet'; };
// Section from a file name: "TGD B…", "technical-guidance-document-b-2024…", "TECHNICAL_GUIDANCE_DOCUMENT_B-…", "Part M…" (dashes and
// underscores count as spaces); then publisher names (DHF, GGF / FRGG, ASDMA, GAI); then the TGD subject words (e.g. "Fire safety" = B).
function tgdGuess(name) {
  const n = String(name || '').replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[_.\-–]+/g, ' ');
  const m = n.match(/\b(?:tgd|technical\s+guidance\s+docu?m\w*|part)\s+([a-hj-m])\b/i);
  if (m) return m[1].toUpperCase();
  if (/\bdhf\b|door\s+(?:and|&)\s+hardware/i.test(n)) return 'DHF';
  if (/\b(?:ggf|frgg)\b|glass\s+and\s+glazing/i.test(n)) return 'GGF';
  if (/\basdma\b|specialist\s+door\s+manufacturers/i.test(n)) return 'ASDMA';
  if (/\bgai\b|architectural\s+ironmongers/i.test(n)) return 'GAI';
  if (/state\s+claims/i.test(n)) return 'SCA';
  if (/\bbdm\s*\d|riscauthority|\brisc\b|insurers?'?\s|\binsurance\b|\bcfpa|\bfpa\s+design|\blpc\b/i.test(n)) return 'INS';
  if (/safety,?\s+health\s+and\s+welfare|general\s+application\s+reg|\bhsa\b/i.test(n)) return 'HSW';
  if (/code\s+of\s+practice.*fire\s+safety|guide\s+to\s+fire\s+safety|fire\s+safety\s+(?:in\s+(?:existing|hostels|pre|ireland|the\s+workplace|new)|guide\s+for\s+building)|fire\s+doors?\s+and\s+the\s+law|responsibilit/i.test(n)) return 'LAW';
  const t = TGD_PARTS.find(([, sub]) => n.toLowerCase().includes(sub.toLowerCase()));
  if (t) return t[0];
  if (/fire\s+safety/i.test(n)) return 'B';
  if (/access\s+(?:and\s+use|for\s+(?:disabled|people))/i.test(n)) return 'M';
  return '';
}
// a file's section: the one chosen in the app, else guessed from its name (a blank choice is guessed again)
const tgdOf = (x) => x.tgd || tgdGuess(x.name);
function tgdSections(list, rowHtml, folder, prefix, saved) {
  const drive = !!saved;
  const todo = drive ? LIB_DOCS.filter((d) => !saved.has(d[3])) : [];
  const groups = [...SEC_KEYS, ''].map((l) => [l, list.filter((x) => (tgdOf(x) || '') === l), todo.filter((d) => d[0] === l), LIB_LINKS.filter((d) => d[0] === l)]);
  // web-only documents (owner saved just the link to Drive): open the website, download, then Add files here
  const wRow = ([, t, note, url]) => `<div class="doc-row trn-row lib-doc"><span class="q-main"><b>${esc(t)}</b><small class="muted">${note ? esc(note) + ' · ' : ''}on the website only: open it, download the PDF, then Add files</small></span><a class="btn ghost sm" href="${esc(url)}" target="_blank" rel="noopener">${icon('link')} Website</a></div>`;
  const dRow = ([, t, note, id]) => `<div class="doc-row trn-row lib-doc"><span class="q-main"><b>${esc(t)}</b><small class="muted">${note ? esc(note) + ' · ' : ''}in your Google Drive</small></span><button type="button" class="btn sm lib-get" data-lib="${esc(id)}">${icon('download')} Save to app</button><a class="btn ghost sm" href="${esc(fileUrl(id))}" target="_blank" rel="noopener">Open</a></div>`;
  return `<div class="tgd-list">${drive && todo.length ? `<div class="lib-getall"><button type="button" class="btn primary sm" id="lib-getall">${icon('download')} Get all ${todo.length} from Google Drive</button><p class="muted small">Your TGDs, the DHF, GGF, ASDMA and GAI guides, the State Claims Agency and insurers' fire guides are in your Google Drive. Save them into the app (each one files itself in its section) so they open on this device with no signal. Works in the app inside Claude.</p></div>` : ''}${groups.map(([l, xs, ds, ws]) => `<details class="ffold tgd-sec" data-f="${esc(folder + '§' + l)}" ${openFileFolders.has(prefix + folder + '§' + l) ? 'open' : ''}>
    <summary>${icon('folder')}<b>${esc(tgdName(l))}</b><span class="muted">${xs.length}${ds.length ? ` + ${ds.length} in Drive` : ''}${ws.length ? ` + ${ws.length} web` : ''}</span></summary>
    <div class="ffold-body"><div class="file-list">${xs.map(rowHtml).join('')}</div>${ds.length || ws.length ? `<div class="doc-list trn-box">${ds.map(dRow).join('')}${ws.map(wRow).join('')}</div>` : ''}${xs.length || ds.length || ws.length ? '' : '<p class="muted small pad">Nothing filed here yet.</p>'}</div></details>`).join('')}</div>`;
}
// Save Drive documents (techlib.js) into My files › Technical guidance, each in its section. One at a time; the ones Drive
// can't send are listed with an Open in Drive link.
async function saveLibDocs(ids, rerender) {
  const docs = LIB_DOCS.filter((d) => ids.includes(d[3]));
  const have = new Set((await db.all('files')).filter((x) => x.libDocId).map((x) => x.libDocId));
  const bz = busy('Getting documents from Google Drive…');
  const failed = []; let done = 0;
  try {
    for (const [i, [key, title, note, id]] of docs.entries()) {
      if (have.has(id)) continue;
      bz.update(`Getting ${i + 1} of ${docs.length}: ${title}`);
      try {
        const r = await driveDownload(id);
        if (r.unavailable) { bz.done(); return toast(DRIVE_REASONS[r.unavailable] || DRIVE_REASONS.error, 'error'); }
        await addBlob(LIB, r.blob, `${title}.pdf`.replace(/[\\/:*?"<>|]+/g, '-'), 'Technical guidance', { tgd: key, libDocId: id, notes: [note, 'From Google Drive'].filter(Boolean).join(' · ') });
        done++;
      } catch (e) { failed.push([title, id, e?.message || '']); }
    }
  } finally { bz.done(); }
  if (failed.length) await dialog({
    title: `${done} saved, ${failed.length} not`,
    body: `<p class="small">Google Drive could not send these through Claude (usually because the file is very big). Open them in Drive and use Add to Technical guidance, or try again later:</p><div class="doc-list">${failed.map(([t, id, m]) => `<div class="doc-row"><span class="q-main"><b>${esc(t)}</b>${m ? `<small class="muted">${esc(m)}</small>` : ''}</span><a class="btn ghost sm" href="${esc(fileUrl(id))}" target="_blank" rel="noopener">Open in Drive</a></div>`).join('')}</div>`,
    buttons: [{ label: 'OK', value: true, kind: 'primary' }],
  });
  else if (done) toast(`${done} document${done === 1 ? '' : 's'} saved in Technical guidance`);
  rerender();
}
function wireTechLib(body, rerender) {
  $$('.lib-get', body).forEach((b) => (b.onclick = () => saveLibDocs([b.dataset.lib], rerender).catch((e) => toast(e.message, 'error'))));
  const all = $('#lib-getall', body);
  if (all) all.onclick = () => saveLibDocs(LIB_DOCS.map((d) => d[3]), rerender).catch((e) => toast(e.message, 'error'));
}

// folders opened on the Files tab / My files (kept while the app is open)
const openFileFolders = new Set(); // all folders start closed (owner, 10 Dec 2026: Training was always open)
// ctx: { lib, plans, rerender }
function renderFilesTab(body, project, files, ctx = {}) {
  const lib = !!ctx.lib;
  const plans = ctx.plans || [];
  const rerender = ctx.rerender || (() => renderProject());
  const folders = fileFolders(project, files);
  const f = ''; // folders are sections now (no folder filter)
  const a = lib ? '' : state.fileA || '';
  const q = (state.fq || '').toLowerCase();
  const shown = files.filter((x) => (!f || x.folder === f) && attachMatches(x, a, plans) && (!q || [x.name, x.folder, x.notes, attachText(x, plans)].join(' ').toLowerCase().includes(q)));
  const count = (name) => files.filter((x) => x.folder === name).length;
  const anyAttached = files.some((x) => x.planId || x.attachColl != null);
  body.innerHTML = `
    ${lib ? `<p class="lib-note">${icon('shield')}<span>Private to you. Files here never go into reports or to clients. Tap a file and choose <b>Send to a project</b> to put it on a drawing or collection.</span></p>` : ''}
    <div class="row-btns import-row">
      <label class="btn primary sm">${icon('upload')} Add files<input type="file" id="file-add" multiple hidden></label>
      <button class="btn sm" id="file-newf">${icon('plus')} New folder</button>
      <button class="btn ghost sm" id="file-folders">${icon('pencil')} Rename / order</button>
    </div>
    ${!lib && (anyAttached || a) && plans.length ? `<label class="coll-bar">${icon('plan')}<span>Attached to</span>
      <select id="file-attach"><option value="">Anything</option>${attachOptions(plans, a)}</select></label>` : ''}
    ${files.length > 4 ? `<label class="search">${icon('search')}<input id="file-q" type="search" placeholder="Search file names and notes…" value="${esc(state.fq || '')}"></label>` : ''}
    ${files.length ? '' : lib
      ? `<div class="empty-files">${icon('folder')}<p><b>Your own files</b><br>Templates, product data sheets, certificates you reuse, anything you want on hand. Send any of them to a project's drawing or collection when you need it there.</p></div>`
      : `<div class="empty-files">${icon('folder')}<p><b>Keep the project's documents here</b><br>Fire door certificates, O&amp;M manuals, fire cert drawings, quotes, previous reports. They're saved on this phone and open with no signal.</p></div>`}
    ${q || a ? `<div class="file-list">${shown.map((x) => fileRowHtml(x, { showFolder: true, plans })).join('')}</div>`
      : files.length || folders.length ? folders.map((n) => { const inF = shown.filter((x) => x.folder === n && !x.trainingModule); const ex = ctx.folderExtra?.(n); return `<details class="ffold" data-f="${esc(n)}" ${openFileFolders.has((lib ? 'L:' : project.id + ':') + n) ? 'open' : ''}>
        <summary>${icon('folder')}<b>${esc(n)}</b><span class="muted">${inF.length + (ex?.count || 0)}</span></summary>
        <div class="ffold-body">
          ${ex?.html || ''}
          ${isTgdFolder(n) ? tgdSections(inF, (x) => fileRowHtml(x, { showFolder: false, plans }), n, lib ? 'L:' : project.id + ':', lib ? new Set(files.filter((x) => x.libDocId).map((x) => x.libDocId)) : null) : `<div class="file-list">${inF.map((x) => fileRowHtml(x, { showFolder: false, plans })).join('') || (ex ? '' : '<p class="muted small pad">Empty folder.</p>')}</div>`}
          <label class="btn ghost sm ffold-add">${icon('upload')} Add to ${esc(n)}<input type="file" multiple hidden data-folder="${esc(n)}"></label>
        </div></details>`; }).join('') : ''}
    ${files.length && !shown.length ? '<p class="muted pad">No files match.</p>' : ''}
  `;
  fillThumbs(body, shown);
  ctx.afterRender?.(body);
  const again = () => renderFilesTab(body, project, files, ctx);
  const fkey = (n) => (lib ? 'L:' : project.id + ':') + n;
  $$('.ffold', body).forEach((d) => d.addEventListener('toggle', () => { if (d.open) openFileFolders.add(fkey(d.dataset.f)); else openFileFolders.delete(fkey(d.dataset.f)); }));
  // add straight into a folder
  $$('.ffold-add input', body).forEach((inp) => (inp.onchange = async (e) => {
    const list = [...e.target.files];
    e.target.value = '';
    if (!list.length) return;
    const b = busy('Saving files…');
    try {
      const added = await addFiles(project, list, inp.dataset.folder, (m) => b.update(m), {});
      if (isTgdFolder(inp.dataset.folder)) for (const x of added) { const g = tgdGuess(x.name); if (g) await db.put('files', { ...x, tgd: g }); }
      b.done();
      openFileFolders.add(fkey(inp.dataset.folder));
      toast(`${added.length} file${added.length > 1 ? 's' : ''} added to ${inp.dataset.folder}`);
    } catch (err) { b.done(); toast('Could not save: ' + err.message, 'error'); }
    rerender();
  }));
  $('#file-newf').onclick = async () => {
    const r = await dialog({
      title: 'New folder',
      body: `<label class="field"><span>Folder name</span><input name="name" required placeholder="e.g. Technical guidance" autocomplete="off"></label>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Make folder', value: true, kind: 'primary' }],
    });
    const name = r.value === true ? (r.data.name || '').trim() : '';
    if (!name) return;
    const cur = fileFolders(project);
    if (cur.some((x) => x.toLowerCase() === name.toLowerCase())) return toast(`There is already a folder called ${name}`);
    const next = [...cur, name];
    if (lib) await saveLists({ libFolders: next });
    else await db.put('projects', { ...(await db.get('projects', project.id)), fileFolders: next });
    openFileFolders.add(fkey(name));
    toast(`Folder ${name} made. Tap a file and change its folder to move it in.`);
    rerender();
  };
  $('#file-attach')?.addEventListener('change', (e) => { state.fileA = e.target.value; again(); });
  const qi = $('#file-q');
  if (qi) qi.oninput = () => {
    state.fq = qi.value;
    const pos = qi.selectionStart;
    again();
    const n = $('#file-q');
    n.focus();
    n.setSelectionRange(pos, pos);
  };
  $('#file-add').onchange = async (e) => {
    const list = [...e.target.files];
    e.target.value = '';
    if (!list.length) return;
    const b = busy('Saving files…');
    try {
      const extra = a && a !== 'none' ? attachFields(a) : {};
      const added = await addFiles(project, list, f || null, (m) => b.update(m), extra);
      b.done();
      const where = [...new Set(added.map((x) => x.folder))];
      toast(`${added.length} file${added.length > 1 ? 's' : ''} added to ${where.join(', ')}`);
    } catch (err) {
      b.done();
      toast('Could not save: ' + err.message, 'error');
    }
    rerender();
  };
  $('#file-folders').onclick = async () => {
    const r = await dialog({
      title: lib ? 'My file folders' : 'File folders',
      body: `<label class="field"><span>One folder per line</span>
        <textarea name="folders" rows="9">${esc(fileFolders(project).join('\n'))}</textarea>
        <small class="muted">Rename a folder here and its files move with it (keep it on the same line).</small></label>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Save', value: true, kind: 'primary' }],
    });
    if (r.value !== true) return;
    const old = fileFolders(project);
    const next = [...new Set(r.data.folders.split('\n').map((x) => x.trim()).filter(Boolean))];
    if (!next.length) return;
    // A line that changed in place is a rename: move its files too
    if (next.length === old.length) {
      for (let i = 0; i < old.length; i++) {
        if (old[i] === next[i] || old.includes(next[i])) continue;
        for (const x of files.filter((y) => y.folder === old[i])) await db.put('files', { ...x, folder: next[i] });
        if (state.fileF === old[i]) state.fileF = next[i];
      }
    }
    if (lib) await saveLists({ libFolders: next });
    else await db.put('projects', { ...(await db.get('projects', project.id)), fileFolders: next });
    rerender();
  };
  $$('.file-row', body).forEach((row) => (row.onclick = () => fileDetails(project, files.find((x) => x.id === row.dataset.id), { ...ctx, rerender })));
}

async function fileDetails(project, rec, ctx = {}) {
  const lib = !!ctx.lib;
  const plans = ctx.plans || [];
  const rerender = ctx.rerender || (() => renderProject());
  const folders = fileFolders(project, [rec]);
  const k = fileKind(rec);
  let thumbUrl = '';
  if (rec.thumb) thumbUrl = URL.createObjectURL(rec.thumb);
  let sent = false;
  const r = await dialog({
    title: lib ? 'My file' : 'File',
    body: `
      ${thumbUrl ? `<img class="file-preview" src="${thumbUrl}" alt="">` : ''}
      <button type="button" class="btn wide" id="fd-open">${icon('eye')} Open ${esc(KIND_LABEL[k].toLowerCase())}</button>
      ${lib ? `<button type="button" class="btn primary wide" id="fd-send">${icon('plan')} Send to a project</button>` : ''}
      <label class="field"><span>Name</span><input name="name" value="${esc(rec.name)}" required></label>
      <button type="button" class="btn wide" id="fd-move">${icon('folder')} Move to another folder${lib ? '' : ' or site'}</button>
      <label class="field"><span>Folder</span><select name="folder" id="fd-folder">${folders.map((n) => `<option ${n === rec.folder ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <label class="field" id="fd-tgd-f" ${isTgdFolder(rec.folder) ? '' : 'hidden'}><span>Section (TGD A–M, DHF, GGF, ASDMA, GAI, law, SCA, insurers)</span><select name="tgd">${[...SEC_KEYS, ''].map((l) => `<option value="${l}" ${(tgdOf(rec) || '') === l ? 'selected' : ''}>${esc(tgdName(l))}</option>`).join('')}</select></label>
      ${!lib && plans.length ? `<label class="field"><span>Attached to</span><select name="attach">${attachOptions(plans, attachValue(rec))}</select>
        <small class="muted">Files on a drawing also show on that drawing's screen.</small></label>` : ''}
      <label class="field"><span>Notes</span><textarea name="notes" rows="2" placeholder="e.g. Valid until Nov 2027 · Door set 3 to 9">${esc(rec.notes || '')}</textarea></label>
      <p class="muted small">${esc([KIND_LABEL[k], rec.pages > 1 ? rec.pages + ' pages' : '', fmtBytes(rec.size), 'added ' + fmtDate(rec.createdAt.slice(0, 10))].filter(Boolean).join(' · '))}</p>
      <div class="row-btns"><button type="button" class="btn ghost sm" id="fd-dl">${icon('download')} Save a copy</button>
      ${!lib ? `<button type="button" class="btn ghost sm" id="fd-tolib">${icon('folder')} Copy to My files</button>` : ''}
      <button type="button" class="btn ghost sm danger-text" id="fd-del">${icon('trash')} Delete</button></div>`,
    buttons: [{ label: 'Close', value: false }, { label: 'Save', value: true, kind: 'primary' }],
    onOpen: (form) => {
      const closeMe = () => { form.parentElement.remove(); if (thumbUrl) URL.revokeObjectURL(thumbUrl); };
      $('#fd-open', form).onclick = () => openFile(rec).catch((e) => toast(e.message, 'error'));
      $('#fd-folder', form).onchange = (e) => { $('#fd-tgd-f', form).hidden = !isTgdFolder(e.target.value); };
      $('#fd-move', form).onclick = async () => {
        const fresh = { ...rec, name: $('[name=name]', form).value.trim() || rec.name, notes: $('[name=notes]', form).value.trim() };
        const r2 = await moveFilePicker(project, fresh, folders, lib);
        if (r2) { sent = true; closeMe(); rerender(); }
      };
      $('#fd-dl', form).onclick = () => downloadFile(rec).catch((e) => toast(e.message, 'error'));
      $('#fd-send', form)?.addEventListener('click', async () => {
        const fresh = { ...rec, name: $('[name=name]', form).value.trim() || rec.name, notes: $('[name=notes]', form).value.trim() };
        if (await sendToProject(fresh)) { sent = true; closeMe(); rerender(); }
      });
      $('#fd-tolib', form)?.addEventListener('click', async () => {
        const lp = libProject();
        const folder = fileFolders(lp).includes(rec.folder) ? rec.folder : guessFolder(rec.name, rec.type || '', fileFolders(lp)) || fileFolders(lp)[0];
        const { createdAt, updatedAt, ...rest } = rec;
        await db.put('files', { ...rest, id: db.uid(), projectId: LIB, folder, planId: null, attachColl: undefined });
        toast('Copied to My files');
      });
      $('#fd-del', form).onclick = async () => {
        if (!(await confirmBox('Delete file?', `${rec.name} will be removed from ${lib ? 'My files' : 'this project'}.`))) return;
        await db.remove('files', rec.id);
        closeMe();
        toast('File deleted');
        rerender();
      };
    },
  });
  if (thumbUrl) URL.revokeObjectURL(thumbUrl);
  if (sent || r.value !== true) return;
  const name = r.data.name.trim() || rec.name;
  await db.put('files', { ...rec, name, folder: r.data.folder, notes: r.data.notes.trim(), ...(isTgdFolder(r.data.folder) ? { tgd: r.data.tgd || '' } : {}), ...(r.data.attach ? attachFields(r.data.attach) : {}) });
  toast('Saved');
  rerender();
}

// Move a file to another folder (or a TGD section of Technical guidance), or to another site (owner, 6 Dec 2026)
async function moveFilePicker(project, rec, folders, lib) {
  const opts = [];
  for (const n of folders) {
    if (isTgdFolder(n)) for (const l of [...SEC_KEYS, '']) opts.push({ v: n + '§' + l, label: `${n} › ${tgdName(l)}`, cur: rec.folder === n && (tgdOf(rec) || '') === l });
    else opts.push({ v: n + '§', label: n, cur: rec.folder === n });
  }
  const r = await dialog({
    title: 'Move file',
    body: `<p><b>${esc(rec.name)}</b></p><p class="muted small">Now in: ${esc(rec.folder || 'no folder')}${isTgdFolder(rec.folder) ? ' › ' + esc(tgdName(tgdOf(rec) || '')) : ''}</p>
      <div class="mv-list">${opts.map((o) => `<label class="check-line mv-opt"><input type="radio" name="to" value="${esc(o.v)}" ${o.cur ? 'checked' : ''}> ${esc(o.label)}${o.cur ? ' <span class="muted">(now)</span>' : ''}</label>`).join('')}
      <label class="check-line mv-opt"><input type="radio" name="to" value="@site"> ${lib ? 'A site (Send to a project)…' : 'Another site…'}</label></div>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Move', value: true, kind: 'primary' }],
    pickOnTap: 'to',
  });
  if (r.value !== true || !r.data.to) return false;
  if (r.data.to === '@site') return sendToProject(rec);
  const [folder, l] = r.data.to.split('§');
  await db.put('files', { ...rec, folder, ...(isTgdFolder(folder) ? { tgd: l || '' } : {}) });
  toast(`Moved to ${folder}${isTgdFolder(folder) ? ' › ' + tgdName(l || '') : ''}`);
  return true;
}

// Move (or copy) a file from My files to a project's drawing, collection or the whole project
async function sendToProject(rec) {
  const projects = (await db.all('projects')).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
  if (!projects.length) return toast('Make a project first', 'error'), false;
  const plansOf = async (pid) => db.projectPlans(pid);
  let tPlans = await plansOf(state.projectId && projects.some((p) => p.id === state.projectId) ? state.projectId : projects[0].id);
  const r = await dialog({
    title: 'Send to a project',
    body: `
      <p><b>${esc(rec.name)}</b></p>
      <label class="field"><span>Project</span><select name="pid" id="sp-pid">${projects.map((p) => `<option value="${p.id}" ${tPlans[0]?.projectId === p.id ? 'selected' : ''}>${esc(p.site || 'Untitled site')}${p.client ? ' – ' + esc(p.client) : ''}</option>`).join('')}</select></label>
      <label class="field"><span>Put it on</span><select name="target" id="sp-target"></select></label>
      <label class="field"><span>Folder in the project</span><select name="folder" id="sp-folder"></select></label>
      <label class="check-line"><input type="checkbox" name="keep"> Keep a copy in My files</label>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Send', value: true, kind: 'primary' }],
    onOpen: (form) => {
      const fill = async () => {
        const pid = $('#sp-pid', form).value;
        tPlans = await plansOf(pid);
        const proj = projects.find((p) => p.id === pid);
        $('#sp-target', form).innerHTML = attachOptions(tPlans, tPlans.length === 1 ? 'p:' + tPlans[0].id : 'none');
        const fl = fileFolders(proj);
        const pick = fl.includes(rec.folder) ? rec.folder : guessFolder(rec.name, rec.type || '', fl) || 'Other';
        $('#sp-folder', form).innerHTML = fl.map((n) => `<option ${n === pick ? 'selected' : ''}>${esc(n)}</option>`).join('');
      };
      $('#sp-pid', form).onchange = fill;
      fill();
    },
  });
  if (r.value !== true) return false;
  const moved = { ...rec, projectId: r.data.pid, folder: r.data.folder || 'Other', ...attachFields(r.data.target || 'none') };
  if (r.data.keep) {
    const { createdAt, updatedAt, ...rest } = moved;
    await db.put('files', { ...rest, id: db.uid() });
  } else {
    await db.put('files', moved);
  }
  const proj = projects.find((p) => p.id === r.data.pid);
  const pl = tPlans.find((p) => 'p:' + p.id === r.data.target);
  toast(`${r.data.keep ? 'Copied' : 'Moved'} to ${proj.site || 'project'}${pl ? ' › ' + pl.name : r.data.target?.startsWith('c:') ? ' › ' + collLabel(r.data.target.slice(2)) : ''}`);
  return true;
}

// ---------- My files: private library with an optional PIN ----------
let libUnlocked = false;
// Owner lock: with an Owner PIN set, prices, costs, totals and time on the
// job are hidden until the PIN is entered. It locks again when the app is
// closed or put in the background. With no PIN, everything shows.
// Operatives (signed in with the operative role) never see prices or costs, PIN or not (owner, roadmap 3).
let myRole = null;
const isOperative = () => myRole === 'operative' || myRole === 'customer';
const priced = () => !isOperative() && (!lists?.libPin || libUnlocked);
// redraw: false when the caller opens another page straight after, so the
// redraw of the current page can't land on top of the page being opened
async function unlockOwner({ redraw = true } = {}) {
  if (isOperative()) { toast('Prices and the business pages are for the owner only', 'error'); return false; }
  if (!lists.libPin) return true;
  const r = await dialog({
    title: 'Owner PIN',
    body: '<p>Enter your PIN to show prices, costs and time on the job.</p><label class="field"><span>PIN</span><input name="pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" required></label>',
    buttons: [{ label: 'Cancel', value: false }, { label: 'Unlock', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return false;
  if ((await pinHash(r.data.pin)) !== lists.libPin) { toast('Wrong PIN', 'error'); return false; }
  libUnlocked = true;
  toast('Unlocked: prices showing');
  if (redraw) refresh();
  return true;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && lists?.libPin) {
    libUnlocked = false;
    refresh();
  }
});
async function pinHash(pin) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fscf-files:' + pin));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// ---------- Training modules (My files › Training, owner PIN): one PDF per module, title "MODULE 21.x - SUBJECT - REV n" ----------
// Rev 142 lives in the owner's Google Drive (training.js). A newer revision uploaded here (Update training modules) is cut into
// modules in the app and saved in My files › Training; it then replaces the Drive list, and older uploads show as superseded.
const modNum = (m) => m.split('.').map(Number);
const byModule = (a, b) => { const [x1, y1] = modNum(a.trainingModule || a[0]); const [x2, y2] = modNum(b.trainingModule || b[0]); return x1 - x2 || y1 - y2; };
function trainingHtml(files) {
  const up = files.filter((x) => x.trainingModule);
  const cur = up.filter((x) => !x.superseded).sort(byModule);
  const old = up.filter((x) => x.superseded).sort((a, b) => Number(b.trainingRev) - Number(a.trainingRev) || byModule(a, b));
  const row = (title, btns) => `<div class="doc-row trn-row"><span class="q-main"><b>${esc(title)}</b></span>${btns}</div>`;
  const local = (x) => row(x.trainingTitle || x.name, `<button type="button" class="btn ghost sm trn-open" data-id="${esc(x.id)}">Open</button><button type="button" class="btn ghost sm trn-dl" data-id="${esc(x.id)}">${icon('download')} PDF</button>`);
  const list = cur.length ? cur.map(local).join('')
    : MODULES.map(([m, t, id]) => row(moduleTitle(m, t, TRAINING_REV), `<a class="btn ghost sm" href="${esc(fileUrl(id))}" target="_blank" rel="noopener">Open</a><a class="btn ghost sm" href="${esc(fileDownload(id))}" target="_blank" rel="noopener">${icon('download')} PDF</a>`)).join('');
  const rev = cur.length ? cur[0].trainingRev : TRAINING_REV;
  return { count: cur.length || MODULES.length, html: `<div class="trn-box">
    <p class="muted small">Training modules · Rev ${esc(rev)} · ${cur.length || MODULES.length} modules${cur.length ? '' : ' (in your Google Drive: they open when you are signed in to the FSCF Ireland Ltd Google account)'}</p>
    <label class="btn sm trn-up-btn">${icon('upload')} Update training modules<input type="file" id="trn-up" accept="application/pdf,.pdf" hidden></label>
    <div class="doc-list trn-list">${list}</div>
    ${old.length || cur.length ? `<details class="trn-old"><summary class="muted small">Earlier revisions (superseded) ${old.length + (cur.length ? MODULES.length : 0)}</summary><div class="doc-list">${old.map((x) => local({ ...x, trainingTitle: (x.trainingTitle || x.name) + ' (SUPERSEDED)' })).join('')}${cur.length ? `<p class="muted small">Rev ${TRAINING_REV}: <a href="https://drive.google.com/drive/folders/${TRAINING_DRIVE_FOLDER}" target="_blank" rel="noopener">open the folder in Google Drive</a></p>` : ''}</div></details>` : ''}
  </div>` };
}
function wireTraining(body, files) {
  const byId = Object.fromEntries(files.map((x) => [x.id, x]));
  $$('.trn-open', body).forEach((b) => (b.onclick = () => openFile(byId[b.dataset.id]).catch((e) => toast(e.message, 'error'))));
  $$('.trn-dl', body).forEach((b) => (b.onclick = () => downloadFile(byId[b.dataset.id]).catch((e) => toast(e.message, 'error'))));
  const inp = $('#trn-up', body);
  if (inp) inp.onchange = async () => {
    const file = inp.files[0]; inp.value = '';
    if (!file) return;
    const cur = files.filter((x) => x.trainingModule && !x.superseded);
    const was = Number(cur[0]?.trainingRev || TRAINING_REV);
    const r = await dialog({
      title: 'Update training modules',
      body: `<p class="small">${esc(file.name)}</p><label class="field"><span>Revision of this manual</span><input name="rev" inputmode="numeric" value="${esc(String(was + 1))}" required autocomplete="off"></label>
        <p class="muted small">The app cuts the manual into one PDF per module at each module heading (e.g. "21.1 MODULE — THE FIRE DOOR LEAF") and names each one "MODULE 21.1 - THE FIRE DOOR LEAF - REV n". The current modules are kept as superseded. Tip: start each module on a new page in your document.</p>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Make the modules', value: true, kind: 'primary' }],
    });
    if (r.value !== true) return;
    const rev = String(r.data.rev || '').trim().replace(/^rev\s*/i, '');
    if (!rev) return toast('Type the revision number', 'error');
    const bz = busy('Reading the manual…');
    try {
      const known = Object.fromEntries(MODULES.map(([m, t]) => [m, t]));
      const mods = await splitModules(file, rev, known);
      bz.update(`Saving ${mods.length} modules…`);
      for (const x of cur) await db.put('files', { ...(await db.get('files', x.id)), superseded: true });
      for (const m of mods) await addBlob(LIB, m.blob, `${m.title}.pdf`.replace(/[\\/:*?"<>|]+/g, '-'), 'Training', { trainingModule: m.mod, trainingRev: rev, trainingTitle: m.title });
      bz.done();
      toast(`${mods.length} training modules saved as Rev ${rev}`);
      renderLibrary();
    } catch (e) { bz.done(); toast(e.message || 'Could not read the manual', 'error'); }
  };
}

async function renderLibrary() {
  const locked = (lists.libPin && !libUnlocked) || isOperative(); // My files are the owner's own (roadmap 3)
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>My files</b><small>Private · only on this phone${lists.libPin ? ' · PIN locked' : ''}</small></div>
      <button class="icon-btn" id="lib-lock" aria-label="PIN lock">${icon('shield')}</button>
    </header>
    <main class="page" id="lib-body"></main>`;
  $('#back').onclick = back;
  $('#lib-lock').onclick = () => libPinMenu();
  const body = $('#lib-body');
  if (locked) {
    body.innerHTML = `
      <form class="lib-lockbox" id="lib-unlock">
        <span class="lib-lock-ico">${icon('shield')}</span>
        <h2 class="h2">My files are locked</h2>
        <label class="field"><span>PIN</span><input id="lib-pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" required></label>
        <button class="btn primary" type="submit">Unlock</button>
      </form>`;
    setTimeout(() => $('#lib-pin')?.focus(), 50);
    $('#lib-unlock').onsubmit = async (e) => {
      e.preventDefault();
      if ((await pinHash($('#lib-pin').value)) === lists.libPin) {
        libUnlocked = true;
        renderLibrary();
      } else {
        toast('Wrong PIN', 'error');
        $('#lib-pin').value = '';
      }
    };
    return;
  }
  const files = await projectFiles(LIB);
  renderFilesTab(body, libProject(), files, { lib: true, rerender: renderLibrary, folderExtra: (n) => (/^training$/i.test(n) ? trainingHtml(files) : null), afterRender: (b) => { wireTraining(b, files); wireTechLib(b, renderLibrary); } });
}

async function libPinMenu(fromSettings = false) {
  const has = !!lists.libPin;
  if (has && !libUnlocked) return toast('Unlock with your PIN first');
  const r = await dialog({
    title: has ? 'Owner PIN' : 'Set an owner PIN',
    body: `
      <p>${has ? 'Your prices, costs, time on the job and My files ask for this PIN each time the app is opened or switched back to.' : 'Hide your prices, costs, time on the job and My files behind a PIN, e.g. if someone else uses this phone or app.'}</p>
      <label class="field"><span>${has ? 'New PIN (to change it)' : 'PIN (4 to 8 digits)'}</span><input name="pin" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8" pattern="[0-9]{4,8}" ${has ? '' : 'required'}></label>
      <label class="field"><span>Type it again</span><input name="pin2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8" ${has ? '' : 'required'}></label>
      <p class="muted small">If you forget it, the files can't be shown. Keep a backup (Settings › Backup).</p>`,
    buttons: has
      ? [{ label: 'Close', value: false }, { label: 'Remove PIN', value: 'remove' }, { label: 'Lock now', value: 'lock' }, { label: 'Change PIN', value: true, kind: 'primary' }]
      : [{ label: 'Cancel', value: false }, { label: 'Set PIN', value: true, kind: 'primary' }],
  });
  if (r.value === 'lock') { libUnlocked = false; return fromSettings ? null : renderLibrary(); }
  if (r.value === 'remove') {
    if (!(await confirmBox('Remove the PIN?', 'My files will open without a PIN.', 'Remove', false))) return;
    await saveLists({ libPin: '' });
    toast('PIN removed');
    return fromSettings ? null : renderLibrary();
  }
  if (r.value !== true) return;
  const { pin, pin2 } = r.data;
  if (!/^\d{4,8}$/.test(pin || '')) return toast('Use 4 to 8 digits', 'error');
  if (pin !== pin2) return toast("The two PINs don't match", 'error');
  await saveLists({ libPin: await pinHash(pin) });
  libUnlocked = true;
  toast('PIN set');
  if (!fromSettings) renderLibrary();
}

// Files attached to one drawing (or its collection), shown on the drawing screen
async function drawingFiles(project, plan) {
  const all = await projectFiles(project.id);
  const mine = all.filter((x) => x.planId === plan.id || (x.attachColl != null && !x.planId && x.attachColl === (plan.collection || '')));
  const plans = await db.projectPlans(project.id);
  let wrapEl = null;
  const r = await dialog({
    title: `Files · ${plan.name}`,
    body: `
      ${mine.length ? `<div class="file-list">${mine.map((x) => fileRowHtml(x, { plans })).join('')}</div>`
        : '<p>No files on this drawing yet. Add them here, or send them from <b>My files</b> or the project\'s Files tab.</p>'}
      <label class="btn sm">${icon('upload')} Add files to this drawing<input type="file" id="df-add" multiple hidden></label>`,
    buttons: [{ label: 'Close', value: false }],
    onOpen: (form) => {
      wrapEl = form.parentElement;
      fillThumbs(form, mine);
      const reopen = () => { wrapEl.remove(); drawingFiles(project, plan); refreshPlanFiles(project, plan); };
      $$('.file-row', form).forEach((row) => (row.onclick = () => {
        wrapEl.remove();
        fileDetails(project, mine.find((x) => x.id === row.dataset.id), { plans, rerender: () => { drawingFiles(project, plan); refreshPlanFiles(project, plan); } });
      }));
      $('#df-add', form).onchange = async (e) => {
        const list = [...e.target.files];
        e.target.value = '';
        if (!list.length) return;
        const b = busy('Saving files…');
        try {
          await addFiles(project, list, null, (m) => b.update(m), { planId: plan.id });
          b.done();
          toast(`${list.length} file${list.length > 1 ? 's' : ''} added to ${plan.name}`);
        } catch (err) {
          b.done();
          toast('Could not save: ' + err.message, 'error');
        }
        reopen();
      };
    },
  });
  return r;
}
async function refreshPlanFiles(project, plan) {
  const el = $('#plan-files-n');
  if (!el) return;
  const all = await projectFiles(project.id);
  const n = all.filter((x) => x.planId === plan.id || (x.attachColl != null && !x.planId && x.attachColl === (plan.collection || ''))).length;
  el.textContent = n || '';
  el.hidden = !n;
}

// ---------- Repairs: remedial works list for the repairer ----------
const repPhotoCache = {};
let repViewer = null;
// Pin colour on the repairs drawing: where each door's repairs are up to
const REP_STAGES = [
  ['todo', 'To do', '#c62828'],
  ['part', 'Started', '#ef8f00'],
  ['done', 'Done', '#1565c0'],
  ['verified', 'Verified', '#2e7d32'],
];
const repStage = (p) => (p.allVerified ? 'verified' : p.complete ? 'done' : p.done ? 'part' : 'todo');

// The drawing in the Repairs tab: only doors with repairs, coloured by
// progress; tapping a pin opens that door's repair list.
async function drawRepairPlan(body, plans, withWork) {
  repViewer?.destroy();
  repViewer = null;
  const box = $('#rep-plan', body);
  if (!box) return;
  const onPlans = plans.filter((pl) => withWork.some(({ d }) => d.planId === pl.id));
  if (!onPlans.length) { box.hidden = true; return; }
  const plan = onPlans.find((pl) => pl.id === state.repPlan) || onPlans[0];
  const pins = withWork.filter(({ d }) => d.planId === plan.id && d.x != null);
  const count = (k) => pins.filter(({ p }) => repStage(p) === k).length;
  box.innerHTML = `
    <div class="block-head"><h2 class="h2">${icon('plan')} Drawing</h2>
      ${onPlans.length > 1 ? `<select id="rep-plan-sel" aria-label="Drawing">${onPlans.map((pl) => `<option value="${pl.id}" ${pl.id === plan.id ? 'selected' : ''}>${esc(pl.name)}</option>`).join('')}</select>` : `<span class="muted small">${esc(plan.name)}</span>`}</div>
    <div class="rep-viewer" id="rep-viewer"></div>
    <div class="rep-plan-ctl">
      <div class="rep-legend">${REP_STAGES.map(([k, label, c]) => `<span><i style="--c:${c}"></i>${label} <b>${count(k)}</b></span>`).join('')}</div>
      <span class="row-btns"><button class="icon-btn sm" id="rp-zout" aria-label="Zoom out">${icon('zoomOut')}</button><button class="icon-btn sm" id="rp-zin" aria-label="Zoom in">${icon('zoomIn')}</button><button class="icon-btn sm" id="rp-fit" aria-label="Fit">${icon('fit')}</button></span>
    </div>
    <p class="muted small">Tap a pin to open that door's repair list. Pinch to zoom.</p>`;
  $('#rep-plan-sel', box)?.addEventListener('change', (e) => { state.repPlan = e.target.value; drawRepairPlan(body, plans, withWork); });
  const full = await db.get('plans', plan.id);
  if (!full?.blob || !$('#rep-viewer', box)) return;
  const vb = $('#rep-viewer', box);
  vb.style.height = Math.round(Math.max(240, Math.min(window.innerHeight * 0.62, vb.clientWidth * (full.height / full.width) + 24))) + 'px';
  repViewer = new PlanViewer(vb, {
    onTap: () => {},
    onPinTap: (id) => go({ ...state, doorId: id, repair: true }),
  });
  await repViewer.load(full.blob, full.width, full.height);
  if (full.markups?.length) repViewer.setMarkups?.(full.markups);
  repViewer.setPins(pins.map(({ d, p }) => {
    const st = REP_STAGES.find(([k]) => k === repStage(p));
    return { id: d.id, x: d.x, y: d.y, label: d.pinNo, color: st[2], hollow: false, title: `Pin ${d.pinNo} ${d.ref || ''}: ${p.done} of ${p.total} repairs done` };
  }), null);
  $('#rp-zin', box).onclick = () => repViewer?.zoomBy(1.5);
  $('#rp-zout', box).onclick = () => repViewer?.zoomBy(1 / 1.5);
  $('#rp-fit', box).onclick = () => repViewer?.fit();
}

// One door's repairs: tick and verify each item, repair photos (kept apart
// from the inspection photos) and repair notes. Opened from the Repairs tab,
// or from a pin when the drawing is in Repairs mode.
async function drawRepairSheet(door) {
  const el = $('#sheet');
  const project = await db.get('projects', door.projectId);
  useScheme(project);
  const plan = door.planId ? await db.get('plans', door.planId) : null;
  let d = door;
  const when = (iso) => (iso ? new Date(iso).toLocaleString('en-IE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
  const save = async (patch, note) => {
    d = await saveDoor({ ...(await db.get('doors', d.id)), ...patch }, note ? [note] : []);
    delete repPhotoCache[project.id];
  };
  const draw = () => {
    const p = remedialProgress(d);
    const st = statusById[d.status || 'not_inspected'];
    el.innerHTML = `
      <div class="sheet-grip"></div>
      <header class="sheet-head">
        <span class="pin-badge ${st.id === 'not_inspected' ? 'is-hollow' : ''}" style="--pin:${st.color}">${d.pinNo ?? ''}</span>
        <div class="sheet-title"><b>Repairs · ${esc(d.ref || 'Door ' + d.pinNo)}</b><small>${esc([d.location, plan?.name].filter(Boolean).join(' · '))} · ${p.done} of ${p.total} done${p.verified ? ` · ${p.verified} verified` : ''}</small></div>
        <button class="icon-btn" id="rs-close" aria-label="Close">${icon('close')}</button>
      </header>
      <div class="sheet-body">
        <div class="rep-bar"><i style="--w:${p.total ? (p.done / p.total) * 100 : 0}%"></i></div>
        <section class="block">
          <div class="block-head"><h3>Repair items</h3>${p.awaiting ? `<button class="btn sm" id="rs-verify-all">${icon('shield')} Verify all (${p.awaiting})</button>` : ''}</div>
          ${p.total ? `<ul class="rep-items">${p.items.map((it) => {
            const r = d.remedials?.[it.key];
            return `<li><label class="rep-check ${r?.done ? 'is-done' : ''}"><input type="checkbox" class="rs-tick" data-key="${esc(it.key)}" ${r?.done ? 'checked' : ''}>
              <span><b>${esc(it.text)}${it.qty ? ` (×${it.qty})` : ''}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}${r?.done ? `<small class="rep-by">Done by ${esc(r.by || 'unknown')} · ${esc(when(r.at))}</small>` : ''}${r?.verified ? `<small class="rep-ver">Verified by ${esc(r.vby || 'unknown')} · ${esc(when(r.vat))}</small>` : ''}</span></label>
              ${r?.done ? `<label class="ver-check ${r.verified ? 'is-on' : ''}"><input type="checkbox" class="rs-ver" data-key="${esc(it.key)}" ${r.verified ? 'checked' : ''}>${icon('shield')} Verified</label>` : ''}</li>`;
          }).join('')}</ul>` : '<p class="muted small">No repair items on this door.</p>'}
        </section>
        <section class="block">
          <div class="block-head"><h3>Repair photos &amp; videos <span class="muted" id="rs-n"></span></h3>
            <div class="row-btns">
              <label class="btn sm primary">${icon('camera')} Photo<input type="file" accept="image/*" capture="environment" id="rs-cam" hidden></label>
              <label class="btn sm">${icon('video')} Video<input type="file" accept="video/*" capture="environment" id="rs-vid" hidden></label>
              <label class="btn sm">${icon('image')} Gallery<input type="file" accept="image/*,video/*" multiple id="rs-lib" hidden></label>
            </div>
          </div>
          <div class="photo-strip" id="rs-photos"></div>
          <p class="muted small">Kept apart from the inspection photos. They go in the repairs completion report, not the inspection report.</p>
        </section>
        <section class="block">
          <label class="field"><span>Repair notes</span><textarea id="rs-notes" rows="3" placeholder="e.g. Closer replaced with Dorma TS83; frame packed at hinge side">${esc(d.repairNotes || '')}</textarea></label>
        </section>
        <div class="row-btns">
          <button class="btn" id="rs-insp">${icon('door')} Inspection record</button>
          ${p.complete && d.status !== 'repaired' && STATUSES.some((s) => s.id === 'repaired') ? `<button class="btn primary" id="rs-repaired">${icon('check')} Set status to ${esc(statusById.repaired.label)}</button>` : ''}
        </div>
      </div>`;
    $('#rs-close').onclick = () => back();
    $('#rs-insp').onclick = () => go({ ...state, repair: false }, { replace: true });
    $$('.rs-tick', el).forEach((cb) => (cb.onchange = async () => {
      const remedials = { ...((await db.get('doors', d.id)).remedials || {}) };
      remedials[cb.dataset.key] = cb.checked ? { done: true, by: lists.inspector || project.remedialAck?.by || '', at: new Date().toISOString() } : { done: false, verified: false };
      await save({ remedials });
      draw();
    }));
    const verify = async (keys, on) => {
      const remedials = { ...((await db.get('doors', d.id)).remedials || {}) };
      let who = '';
      if (on) {
        who = await askVerifier(keys.map((k) => remedials[k]?.by).filter(Boolean));
        if (!who) return draw();
      }
      for (const k of keys) {
        if (!remedials[k]?.done) continue;
        remedials[k] = on ? { ...remedials[k], verified: true, vby: who, vat: new Date().toISOString() } : { ...remedials[k], verified: false, vby: '', vat: '' };
      }
      await save({ remedials });
      draw();
    };
    $$('.rs-ver', el).forEach((cb) => (cb.onchange = () => verify([cb.dataset.key], cb.checked)));
    $('#rs-verify-all')?.addEventListener('click', () => verify(remedialItems(d).map((i) => i.key).filter((k) => d.remedials?.[k]?.done && !d.remedials?.[k]?.verified), true));
    $('#rs-repaired')?.addEventListener('click', async () => { await save({ status: 'repaired' }); toast(`Door set to ${statusById.repaired.label}`); draw(); if (state.view === 'plan') refreshPins(); });
    let nt = null;
    $('#rs-notes').oninput = (e) => { clearTimeout(nt); const v = e.target.value; nt = setTimeout(() => save({ repairNotes: v }), 500); };
    $('#rs-cam').onchange = (e) => { addRepairPhotos([...e.target.files]); e.target.value = ''; };
    $('#rs-lib').onchange = (e) => { addRepairPhotos([...e.target.files]); e.target.value = ''; };
    $('#rs-vid').onchange = (e) => { addRepairPhotos([...e.target.files]); e.target.value = ''; };
    drawPhotos();
  };
  const drawPhotos = async () => {
    const photos = (await db.doorPhotos(d.id)).filter((x) => x.stage === 'repair');
    if (!$('#rs-photos')) return;
    const nv = photos.filter(isVideo).length;
    $('#rs-n').textContent = photos.length ? `(${photos.length - nv} photo${photos.length - nv === 1 ? '' : 's'}${nv ? `, ${nv} video${nv === 1 ? '' : 's'}` : ''})` : '';
    $('#rs-photos').innerHTML = photos.length
      ? photos.map((x) => isVideo(x)
        ? `<button class="photo is-video" data-id="${x.id}" aria-label="Play video"><img alt="" src="${objUrl(x.thumb)}"><span class="play">${icon('play')}</span><span class="dur">${esc(fmtDuration(x.duration))}</span></button>`
        : `<button class="photo" data-id="${x.id}"><img alt="Repair photo" src="${objUrl(x.thumb)}"></button>`).join('')
      : '<p class="muted small">No repair photos or videos yet. Photograph each door after repair.</p>';
    $$('#rs-photos .photo', el).forEach((b) => (b.onclick = () => openPhoto(photos.find((x) => x.id === b.dataset.id), drawPhotos)));
  };
  const addRepairPhotos = async (files) => {
    if (!files.length) return;
    const bz = busy('Saving…');
    try {
      let nVid = 0;
      let bigVideo = false;
      for (const f of files) {
        if (f.type.startsWith('video/') || /\.(mov|mp4|m4v|webm|3gp)$/i.test(f.name)) {
          bz.update('Saving video…');
          const info = await videoInfo(f);
          await db.put('photos', { id: db.uid(), projectId: d.projectId, doorId: d.id, stage: 'repair', inspection: '', kind: 'video', blob: f, mime: f.type || 'video/mp4', size: f.size, name: f.name, link: '', ...info });
          nVid++;
          if (f.size > 150 * 1048576) bigVideo = true;
          continue;
        }
        bz.update('Saving photo…');
        const { blob, thumb, width, height } = await compressImage(f, 1600, 0.8);
        const gps = lists.gps !== false ? await getPosition({ timeout: 4000 }) : null;
        await db.put('photos', { id: db.uid(), projectId: d.projectId, doorId: d.id, stage: 'repair', inspection: '', blob, thumb, width, height, ...(gps ? { gps } : {}) });
      }
      bz.done();
      const nPh = files.length - nVid;
      await logEvent(d.id, [nPh ? `Added ${nPh} repair photo${nPh > 1 ? 's' : ''}` : '', nVid ? `Added ${nVid} repair video${nVid > 1 ? 's' : ''}` : ''].filter(Boolean).join(', '));
      if (bigVideo) toast('Large video saved. Short clips (under a minute) keep the phone from filling up.');
      delete repPhotoCache[project.id];
      drawPhotos();
    } catch (e) {
      bz.done();
      toast('Could not save: ' + e.message, 'error');
    }
  };
  draw();
}

function renderRepairsTab(body, project, plans, doors) {
  const instructions = project.remedialText ?? lists.remedialText ?? DEFAULT_REMEDIAL_TEXT;
  const ack = project.remedialAck;
  const show = state.repShow || 'outstanding';
  const planName = Object.fromEntries(plans.map((p) => [p.id, p.name]));
  const planById = Object.fromEntries(plans.map((p) => [p.id, p]));
  const prog = projectProgress(doors);
  const withWork = doors.map((d) => ({ d, p: remedialProgress(d) })).filter(({ p }) => p.total);
  const FILTERS = {
    outstanding: ['Outstanding', ({ p }) => !p.complete],
    awaiting: ['Awaiting verification', ({ p }) => p.awaiting > 0],
    verified: ['Verified', ({ p }) => p.allVerified],
    all: ['All', () => true],
  };
  const shown = withWork.filter((FILTERS[show] || FILTERS.outstanding)[1]);
  const repPhotoCount = repPhotoCache[project.id] || {};
  if (!repPhotoCache[project.id]) {
    // count each door's repair photos, then show them on the buttons
    db.byIndex('photos', 'projectId', project.id).catch(() => []).then((ps) => {
      const c = {};
      for (const p of ps || []) if (p.stage === 'repair') c[p.doorId] = (c[p.doorId] || 0) + 1;
      repPhotoCache[project.id] = c;
      if (Object.keys(c).length && body.isConnected) renderRepairsTab(body, project, plans, doors);
    });
  }
  const when = (iso) => (iso ? new Date(iso).toLocaleString('en-IE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
  body.innerHTML = `
    <section class="panel rep-intro">
      <div class="block-head"><h2 class="h2">${icon('shield')} Instructions for the repairer</h2>
        <button class="btn ghost sm" id="rep-reset">Use default wording</button></div>
      <label class="field"><span>Shown at the top of the repair list and the printed sheet. Change it for this project, e.g. the standard to repair to and the competencies required.</span>
        <textarea id="rep-text" rows="7">${esc(instructions)}</textarea></label>
      <div class="rep-ack ${ack ? 'is-done' : ''}">
        <label class="rep-check"><input type="checkbox" id="rep-ack" ${ack ? 'checked' : ''}>
          <span><b>I have read these instructions and have the competencies required to carry out these repairs</b>
          ${ack ? `<small>Confirmed by ${esc(ack.by || 'unknown')} on ${esc(when(ack.at))}</small>` : ''}</span></label>
        ${ack ? (ack.sig
          ? `<div class="sig-show"><img alt="Signature of ${esc(ack.by)}" src="${ack.sig.data}"><span><small>Repairer's signature</small></span><button class="btn ghost sm" id="rep-sign">Sign again</button></div>`
          : '<div class="row-btns"><button class="btn sm" id="rep-sign">' + icon('pencil') + ' Add repairer\'s signature</button></div>') : ''}
        ${ack ? '' : `<label class="field"><span>Repairer's name</span><input id="rep-name" value="${esc(lists.inspector || '')}" placeholder="Name of the person doing the repairs"></label>`}
      </div>
    </section>

    <section class="panel rep-summary">
      <div class="rep-bar"><i style="--w:${prog.items ? (prog.done / prog.items) * 100 : 0}%"></i></div>
      <p><b>${prog.done} of ${prog.items}</b> repair items done · <b>${prog.verified}</b> verified · <b>${prog.doorsDone} of ${prog.doorsWith}</b> doors complete (${prog.doorsVerified} verified)</p>
      <div class="rep-bar verify"><i style="--w:${prog.items ? (prog.verified / prog.items) * 100 : 0}%"></i></div>
      <div class="row-btns">
        <button class="btn primary sm" id="rep-pdf">${icon('download')} Repair sheet for repairer (PDF)</button>
        <button class="btn sm" id="rep-report">${icon('report')} Completion report (PDF)</button>
        <button class="btn sm" id="rep-xlsx">${icon('sheet')} Repairs (Excel)</button>
      </div>
      <div class="row-btns rep-price">
        <span class="rf-label">For a subcontractor to price</span>
        <button class="btn sm" id="price-xlsx">${icon('sheet')} Pricing sheet (Excel)</button>
        <button class="btn ghost sm" id="price-pdf">${icon('download')} Pricing sheet (PDF)</button>
      </div>
      <p class="muted small rep-out-note">These cover the doors shown below (${esc((FILTERS[show] || FILTERS.outstanding)[0].toLowerCase())}). Choose <b>All</b> to include every door with repairs.</p>
    </section>

    <section class="panel rep-plan" id="rep-plan"></section>

    <div class="chips" role="group" aria-label="Show">
      ${Object.entries(FILTERS).map(([id, [label, fn]]) =>
        `<button class="chip rep-show ${show === id ? 'is-on' : ''}" data-s="${id}">${label} <b>${withWork.filter(fn).length}</b></button>`).join('')}
    </div>
    ${withWork.length ? '' : '<p class="muted pad">No remedial works yet. Defects and recommended actions recorded on doors appear here as a tick list.</p>'}
    ${shown.map(({ d, p }) => {
      const st = statusById[d.status || 'not_inspected'];
      return `
      <section class="rep-door ${p.complete ? 'is-complete' : ''}" data-id="${d.id}">
        <div class="rep-head">
          <span class="pin-badge ${st.id === 'not_inspected' ? 'is-hollow' : ''}" style="--pin:${st.color}">${d.pinNo ?? ''}</span>
          <span class="rep-title"><b>${esc(d.ref || 'Door ' + d.pinNo)}${d.location ? ` <span class="muted">· ${esc(d.location)}</span>` : ''}</b>
            <small>${esc([d.doorType, d.zoneNo ? 'Zone ' + d.zoneNo : '', planName[d.planId] || (d.planId ? '' : 'Not on a drawing')].filter(Boolean).join(' · '))}</small></span>
          <span class="rep-count">${p.done}/${p.total}${p.verified ? `<small class="rep-vcount">${icon('shield')} ${p.verified}</small>` : ''}</span>
        </div>
        ${d.planId && planById[d.planId] ? `<img class="rep-map" alt="Location of pin ${d.pinNo} on ${esc(planName[d.planId] || 'the drawing')}" data-door="${d.id}">` : ''}
        <ul class="rep-items">
          ${p.items.map((it) => {
            const r = d.remedials?.[it.key];
            return `<li><label class="rep-check ${r?.done ? 'is-done' : ''}"><input type="checkbox" class="rep-tick" data-key="${esc(it.key)}" ${r?.done ? 'checked' : ''}>
              <span><b>${esc(it.text)}${it.qty ? ` (×${it.qty})` : ''}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}${r?.done ? `<small class="rep-by">Done by ${esc(r.by || 'unknown')} · ${esc(when(r.at))}</small>` : ''}${r?.verified ? `<small class="rep-ver">Verified by ${esc(r.vby || 'unknown')} · ${esc(when(r.vat))}</small>` : ''}</span></label>
              ${r?.done ? `<label class="ver-check ${r.verified ? 'is-on' : ''}"><input type="checkbox" class="ver-tick" data-key="${esc(it.key)}" ${r.verified ? 'checked' : ''}>${icon('shield')} Verified</label>` : ''}</li>`;
          }).join('')}
        </ul>
        <div class="row-btns">
          <button class="btn sm rep-open-r">${icon('camera')} Repair photos &amp; notes${repPhotoCount[d.id] ? ` (${repPhotoCount[d.id]})` : ''}</button>
          ${d.planId ? `<button class="btn ghost sm rep-plan">${icon('plan')} On the drawing</button>` : ''}
          <button class="btn ghost sm rep-open">Inspection record</button>
          ${p.awaiting ? `<button class="btn sm rep-verify-all">${icon('shield')} Verify all (${p.awaiting})</button>` : ''}
          ${p.complete && d.status !== 'repaired' && STATUSES.some((s) => s.id === 'repaired') ? `<button class="btn sm rep-repaired">${icon('check')} Set status to ${esc(statusById.repaired.label)}</button>` : ''}
        </div>
      </section>`;
    }).join('')}`;

  const saveProject = async (patch) => {
    const cur = await db.get('projects', project.id);
    Object.assign(project, await db.put('projects', { ...cur, ...patch }));
  };
  $('#rep-text').onchange = async (e) => {
    // changing the instructions after they were confirmed asks for confirmation again
    await saveProject({ remedialText: e.target.value, ...(project.remedialAck ? { remedialAck: null } : {}) });
    if (ack) toast('Instructions changed: the repairer needs to confirm them again');
    renderRepairsTab(body, project, plans, doors);
  };
  $('#rep-reset').onclick = async () => {
    await saveProject({ remedialText: lists.remedialText ?? DEFAULT_REMEDIAL_TEXT, remedialAck: null });
    renderRepairsTab(body, project, plans, doors);
  };
  $('#rep-ack').onchange = async (e) => {
    if (e.target.checked) {
      const by = ($('#rep-name')?.value || '').trim();
      if (!by) {
        e.target.checked = false;
        return toast('Enter the repairer\'s name first.', 'error');
      }
      await saveProject({ remedialAck: { by, at: new Date().toISOString() } });
    } else await saveProject({ remedialAck: null });
    renderRepairsTab(body, project, plans, doors);
  };
  $('#rep-sign')?.addEventListener('click', async () => {
    const sig = await signaturePad({ title: "Repairer's signature", name: project.remedialAck?.by || '', askName: false });
    if (!sig) return;
    await saveProject({ remedialAck: { ...project.remedialAck, sig } });
    renderRepairsTab(body, project, plans, doors);
  });
  $$('.rep-show', body).forEach((b) => (b.onclick = () => { state.repShow = b.dataset.s; renderRepairsTab(body, project, plans, doors); }));
  drawRepairPlan(body, plans, withWork);
  $$('.rep-door', body).forEach((sec) => {
    const id = sec.dataset.id;
    $$('.rep-tick', sec).forEach((cb) => (cb.onchange = async () => {
      const d = await db.get('doors', id);
      const remedials = { ...(d.remedials || {}) };
      remedials[cb.dataset.key] = cb.checked ? { done: true, by: lists.inspector || project.remedialAck?.by || '', at: new Date().toISOString() } : { done: false, verified: false };
      const saved = await saveDoor({ ...d, remedials });
      Object.assign(doors.find((x) => x.id === id), saved);
      renderRepairsTab(body, project, plans, doors);
    }));
    const verify = async (keys, on) => {
      const d = await db.get('doors', id);
      const remedials = { ...(d.remedials || {}) };
      let who = '';
      if (on) {
        who = await askVerifier(keys.map((k) => remedials[k]?.by).filter(Boolean));
        if (!who) return renderRepairsTab(body, project, plans, doors);
      }
      for (const k of keys) {
        if (!remedials[k]?.done) continue;
        remedials[k] = on ? { ...remedials[k], verified: true, vby: who, vat: new Date().toISOString() } : { ...remedials[k], verified: false, vby: '', vat: '' };
      }
      const saved = await saveDoor({ ...d, remedials });
      Object.assign(doors.find((x) => x.id === id), saved);
      renderRepairsTab(body, project, plans, doors);
    };
    $$('.ver-tick', sec).forEach((cb) => (cb.onchange = () => verify([cb.dataset.key], cb.checked)));
    $('.rep-verify-all', sec)?.addEventListener('click', () => {
      const d = doors.find((x) => x.id === id);
      verify(remedialItems(d).map((i) => i.key).filter((k) => d.remedials?.[k]?.done && !d.remedials?.[k]?.verified), true);
    });
    $('.rep-open', sec).onclick = () => go({ ...state, doorId: id, repair: false });
    const openRepair = () => go({ ...state, doorId: id, repair: true });
    $('.rep-open-r', sec).onclick = openRepair;
    $('.rep-head', sec).onclick = openRepair;
    $('.rep-map', sec)?.addEventListener('click', openRepair);
    $('.rep-plan', sec)?.addEventListener('click', () => {
      const d = doors.find((x) => x.id === id);
      go({ view: 'plan', projectId: project.id, planId: d.planId, repair: true });
      setTimeout(() => { if (state.view === 'plan') go({ ...state, doorId: id }); }, 350); // closing the repairs leaves you on the drawing
    });
    $('.rep-repaired', sec)?.addEventListener('click', async () => {
      const d = await db.get('doors', id);
      const saved = await saveDoor({ ...d, status: 'repaired' });
      Object.assign(doors.find((x) => x.id === id), saved);
      toast(`Door set to ${statusById.repaired.label}`);
      renderRepairsTab(body, project, plans, doors);
    });
  });
  // fill in the location maps
  for (const img of $$('.rep-map', body)) {
    const d = doors.find((x) => x.id === img.dataset.door);
    const pl = planById[d?.planId];
    if (d && pl) doorMapURL(pl, d, doors.filter((x) => x.planId === pl.id), '#cc2a1f', { w: 640, h: 300 }).then((u) => (img.src = u)).catch(() => img.remove());
  }
  const repOpts = () => ({
    doors: shown.map(({ d }) => d), plans, instructions, ack: project.remedialAck,
    filterText: [state.collText, show === 'outstanding' ? 'Outstanding repairs' : show === 'done' ? 'Completed doors' : ''].filter(Boolean).join(' · '),
  });
  const run = async (label, fn) => {
    if (!shown.length) return toast('No doors with repairs in this list. Choose All to include every door.', 'error');
    const b = busy(`Building ${label}…`);
    try {
      const r = await fn(b.update);
      b.done();
      if (r === 'saved') toast(`${label[0].toUpperCase() + label.slice(1)} saved`);
    } catch (e) {
      b.done();
      console.error(e);
      toast(`Could not build the ${label}: ${e.message}`, 'error');
    }
  };
  $('#rep-pdf').onclick = () => run('repair sheet', async (up) => exportRemedialPdf(project, await pdfLists(), repOpts(), up));
  $('#rep-report').onclick = () => run('completion report', async (up) => exportRemedialPdf(project, await pdfLists(), { ...repOpts(), mode: 'report' }, up));
  $('#rep-xlsx').onclick = () => run('repairs workbook', () => exportRemedialXlsx(project, repOpts()));
  $('#price-xlsx').onclick = () => run('pricing sheet', () => exportPricingXlsx(project, repOpts()));
  $('#price-pdf').onclick = () => run('pricing sheet', async (up) => exportRemedialPdf(project, await pdfLists(), { ...repOpts(), mode: 'price' }, up));
}

// Who is verifying? Asked once per session; must not be the person who did the work
let verifierName = '';
async function askVerifier(doneBy) {
  const r = await dialog({
    title: 'Verify repairs',
    body: `<p>Verification is a second check by someone other than the person who did the work${doneBy.length ? ` (<b>${esc([...new Set(doneBy)].join(', '))}</b>)` : ''}.</p>
      <label class="field"><span>Verified by</span><input name="who" id="ver-who" required value="${esc(verifierName || lists.inspector || '')}" placeholder="Name of the person checking"></label>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Verify', value: true, kind: 'primary' }],
  });
  const who = (r.data?.who || '').trim();
  if (r.value !== true || !who) return '';
  const same = doneBy.some((b) => b && b.trim().toLowerCase() === who.toLowerCase());
  if (same) {
    toast(`Verification must be by someone other than ${who}, who did the work.`, 'error');
    return '';
  }
  verifierName = who;
  return who;
}

// <option>s for a collection picker: plain collections, then each main
// folder as a group with "All sections" and its sections
function collOptions(colls, selected, { folders: withFolderPick = true } = {}) {
  const plain = colls.filter((c) => !splitColl(c).folder);
  const opt = (v, label) => `<option value="${esc(v)}" ${v === selected ? 'selected' : ''}>${esc(label)}</option>`;
  return plain.map((c) => opt(c, collLabel(c))).join('') +
    listFolders(colls).map((f) => `<optgroup label="${esc(f)}">
      ${withFolderPick ? opt('F:' + f, `All of ${f}`) : ''}
      ${colls.filter((c) => splitColl(c).folder === f).map((c) => opt(c, sectionLabel(c))).join('')}
    </optgroup>`).join('');
}

async function pickCollection(project, coll) {
  state.coll = coll;
  if (coll !== '*') await db.put('projects', { ...((await db.get('projects', project.id)) || project), activeCollection: coll });
  state.rf = emptyFilter(); // report filters belong to the collection shown
  refresh();
}

// ---------- Gmail in the app (owner roadmap, 1 Dec 2026) ----------
// Recent emails for a site or a customer, read inside the Claude app through the Gmail connector (search_threads,
// get_thread). Save an email to the site's Files › Emails; Reply makes a Gmail draft (create_draft with
// replyToMessageId) for the owner to check and send: the app never sends email. Outside the Claude app there is no
// connector, so it opens the same search in Gmail.
const mailAddr = (x) => (typeof x === 'string' ? x : x?.email || x?.address || '');
const mailWho = (x) => (typeof x === 'string' ? x : x?.name || x?.displayName || x?.email || '');
const mailDate = (d) => { const t = Date.parse(d); return isFinite(t) ? new Date(t).toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
function mailQuery({ emails = [], words = [] }) {
  const parts = [...emails.map((m) => `from:${m} OR to:${m}`), ...words.filter(Boolean).map((w) => `"${String(w).replace(/"/g, '')}"`)];
  return parts.length ? `(${parts.join(' OR ')}) newer_than:2y` : 'newer_than:30d';
}
function siteMailQuery(project) {
  const c = custCache.find((x) => x.code === (project.customerCode || '').toUpperCase());
  return mailQuery({ emails: c ? emailList(c.email) : [], words: [project.site, c?.code] });
}
async function openMailbox({ title = 'Emails', query, projectId = null }) {
  if (isOperative()) return;
  const conn = await connectorStatus();
  const gmailSearch = (q) => `https://mail.google.com/mail/u/0/#search/${encodeURIComponent(q)}`;
  if (!conn.mcp || conn.gmail !== 'ok') {
    const why = conn.gmail === 'outside' ? 'Emails can be read inside the app only when it is opened in the Claude app (Gmail connector).' : conn.gmail === 'needs_reauth' ? 'Gmail needs signing in again: claude.ai › Settings › Connectors › Gmail.' : conn.gmail === 'notconnected' ? 'Gmail is not connected: claude.ai › Settings › Connectors › Gmail.' : 'Gmail can\'t be reached from here.';
    await dialog({ title, body: `<p>${esc(why)}</p><p><a class="btn sm" href="${esc(gmailSearch(query))}" target="_blank" rel="noopener">${icon('mail')} Open this search in Gmail</a></p>` });
    return;
  }
  const mcp = conn.mcp;
  let list = [];
  const draw = (form, msg = '') => {
    const box = $('#mb-list', form);
    box.innerHTML = msg ? `<p class="small muted">${esc(msg)}</p>` : list.length ? list.map((t, i) => {
      const m = (t.messages || [])[0] || t;
      const last = (t.messages || []).slice(-1)[0] || m;
      return `<button type="button" class="doc-row mb-row" data-i="${i}"><span class="q-main"><b class="keep-case">${esc(m.subject || t.subject || '(no subject)')}</b><small class="keep-case">${esc(mailWho(last.sender || m.sender))} · ${esc(mailDate(last.date || m.date))}${t.messageCount > 1 ? ` · ${t.messageCount} emails` : ''}</small><small class="muted keep-case mb-snip">${esc(t.snippet || m.snippet || '')}</small></span>${icon('down')}</button>`;
    }).join('') : '<p class="small muted">No emails found. Change the search and tap Search.</p>';
    $$('.mb-row', form).forEach((b) => (b.onclick = () => openMailThread(mcp, list[+b.dataset.i], projectId)));
  };
  const run = async (form) => {
    draw(form, 'Searching Gmail…');
    try {
      const r = await mcp.callTool(CONNECTORS.GMAIL, 'search_threads', { query: $('#mb-q', form).value.trim(), pageSize: 20, view: 'THREAD_VIEW_SUMMARY' });
      list = r?.payload?.threads || [];
      draw(form);
    } catch (err) { draw(form, connectorError(err, CONNECTORS.GMAIL)); }
  };
  await dialog({
    title,
    body: `<label class="field"><span>Gmail search</span><input id="mb-q" type="search" class="keep-case" value="${esc(query)}" autocomplete="off"></label>
      <div class="row-btns"><button type="button" class="btn sm primary" id="mb-go">${icon('search')} Search</button><a class="btn sm" href="${esc(gmailSearch(query))}" target="_blank" rel="noopener" id="mb-open">Open in Gmail</a></div>
      <div class="doc-list mb-list" id="mb-list"></div>
      <p class="small muted">Read from your Gmail. Replies are made as drafts for you to check and send; the app never sends email.</p>`,
    buttons: [{ label: 'Close', value: false }],
    onOpen: (form) => {
      $('#mb-go', form).onclick = () => { $('#mb-open', form).href = gmailSearch($('#mb-q', form).value.trim()); run(form); };
      $('#mb-q', form).addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#mb-go', form).click(); } });
      run(form);
    },
  });
}
async function openMailThread(mcp, t, projectId) {
  const bz = busy('Opening the email…');
  let th;
  try { th = (await mcp.callTool(CONNECTORS.GMAIL, 'get_thread', { threadId: t.id, messageFormat: 'PLAIN_TEXT' }))?.payload || {}; }
  catch (err) { bz.done(); toast(connectorError(err, CONNECTORS.GMAIL), 'error'); return; }
  bz.done();
  const msgs = th.messages || [];
  const subject = msgs[0]?.subject || t.subject || '(no subject)';
  const text = msgs.map((m) => [`From: ${mailWho(m.sender)} <${mailAddr(m.sender)}>`, `To: ${(m.toRecipients || []).map(mailAddr).join(', ')}`, `Date: ${m.date || ''}`, `Subject: ${m.subject || subject}`, (m.attachments || []).length ? `Attachments: ${(m.attachments || []).map((a) => a.filename || a.name || 'file').join(', ')}` : '', '', m.plaintextBody || m.snippet || ''].filter((l, i) => l !== '' || i === 5).join('\n')).join('\n\n――――――――――\n\n');
  const lastIn = [...msgs].reverse().find((m) => mailAddr(m.sender) && !(m.labelIds || []).includes('SENT')) || msgs[msgs.length - 1];
  const view = th.viewUrl || t.viewUrl || '';
  const r = await dialog({
    title: 'Email',
    body: `<p class="keep-case"><b>${esc(subject)}</b></p>
      ${view && view.startsWith('https://') ? `<p><a href="${esc(view)}" target="_blank" rel="noopener">Open in Gmail</a></p>` : ''}
      <pre class="mb-text keep-case">${esc(text)}</pre>`,
    buttons: [{ label: 'Close', value: false }, ...(projectId ? [{ label: 'Save to site', value: 'save' }] : []), { label: 'Reply (draft)', value: 'reply', kind: 'primary' }],
  });
  if (r.value === 'save') {
    const day = (msgs[msgs.length - 1]?.date ? new Date(Date.parse(msgs[msgs.length - 1].date)) : new Date());
    const name = safeName(`${isFinite(day) ? dayIso(day) : today()} ${subject}`).slice(0, 90) + '.txt';
    await addBlob(projectId, new Blob([text], { type: 'text/plain' }), name, 'Emails', { gmailThread: t.id });
    toast('Saved in the site\'s Files › Emails');
  } else if (r.value === 'reply') {
    const to = (lastIn?.labelIds || []).includes('SENT') ? mailAddr((lastIn.toRecipients || [])[0]) : mailAddr(lastIn?.sender);
    const rr = await dialog({
      title: 'Reply',
      body: `<p class="small">To: <b class="keep-case">${esc(to)}</b> · Re: <span class="keep-case">${esc(subject)}</span></p>
        <label class="field"><span>Your reply</span><textarea name="body" rows="7" class="keep-case"></textarea></label>
        <p class="small muted">Made as a Gmail draft with your signature. Check it in Gmail and press Send.</p>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Make draft', value: true, kind: 'primary' }],
    });
    if (!rr.value) return;
    try {
      const d = await mcp.callTool(CONNECTORS.GMAIL, 'create_draft', { to: to ? [to] : [], subject: /^re:/i.test(subject) ? subject : `Re: ${subject}`, body: rr.data.body || '', replyToMessageId: lastIn?.id, includeSignature: true });
      const link = d?.payload?.viewUrl;
      await dialog({ title: 'Draft in Gmail', body: `<p>Your reply is in Gmail Drafts. Check it and press Send.</p>${typeof link === 'string' && link.startsWith('https://') ? `<p><a href="${esc(link)}" target="_blank" rel="noopener">Open the draft</a></p>` : ''}` });
    } catch (err) { toast(connectorError(err, CONNECTORS.GMAIL), 'error'); }
  }
}
// "Customer · shared with" line at the top of a site (tap to change it in the site details)
let custCache = [];
function siteCustLine(project) {
  const c = custCache.find((x) => x.code === (project.customerCode || '').toUpperCase());
  if (!c) return `<button type="button" class="site-cust is-empty" data-edit-site>${icon('list')} <span>No customer set for this site · tap to pick one</span></button>`;
  return `<button type="button" class="site-cust" data-edit-site>${icon('list')} <span><span><b>${esc(c.code)}</b> · ${esc(c.company || c.name)}${c.company && c.name ? ' · ' + esc(c.name) : ''}</span><small>Shared with: ${project.portalShare ? esc(c.name || c.company) + (c.email ? '' : ' (add their email)') : 'nobody'}</small></span></button>`;
}
function renderPlansTab(body, project, plans, doors, active) {
  const n = {};
  for (const d of doors) n[d.planId] = (n[d.planId] || 0) + 1;
  const colls = listCollections(plans);
  const named = colls.length > 1 || (colls[0] ?? '') !== '';
  const pinsOn = (pl) => doors.filter((d) => d.planId === pl.id && d.x != null);
  const card = (p) => {
    const wide = (p.width || 4) / (p.height || 3) >= 4 / 3;
    return `
        <div class="plan-card">
          <button class="plan-open" data-id="${p.id}">
            <span class="thumb-inner" style="${wide ? 'width:100%' : 'height:100%'};aspect-ratio:${p.width || 4} / ${p.height || 3}">
              <img alt="" src="${objUrl(p.thumb || p.blob)}">
              ${pinsOn(p).map((d) => { const st = statusById[d.status || 'not_inspected'] || statusById.not_inspected; return `<i class="tpin ${st.id === 'not_inspected' ? 'is-hollow' : ''}" style="left:${(d.x * 100).toFixed(2)}%;top:${(d.y * 100).toFixed(2)}%;--pin:${st.color}">${d.pinNo ?? ''}</i>`; }).join('')}
            </span>
          </button>
          <div class="plan-meta">
            <div><b>${esc(p.name)}</b><small><button type="button" class="kind-chip kind-pick ${kcls(kindOfPlan(p))}" data-id="${p.id}" aria-label="Inspection type: ${esc(kitOf(kindOfPlan(p)).name)}. Tap to change">${esc(kitOf(kindOfPlan(p)).name)} ${icon('down')}</button> ${n[p.id] || 0} pin${(n[p.id] || 0) === 1 ? '' : 's'}</small></div>
            <button class="icon-btn sm plan-menu" data-id="${p.id}" aria-label="Plan options">${icon('more')}</button>
          </div>
          <div class="plan-svc">${svcControls(project, p)}</div>
        </div>`;
  };
  const group = (c) => {
    const ps = plansIn(plans, c);
    const pins = ps.reduce((t, p) => t + (n[p.id] || 0), 0);
    return `
      <section class="coll ${c === active ? 'is-active' : ''}" data-c="${esc(c)}">
        <div class="coll-head">
          <span class="coll-name">${icon('plan')}<span><b>${esc(splitColl(c).folder ? sectionLabel(c) : collLabel(c))}</b><small>${ps.length} drawing${ps.length === 1 ? '' : 's'} · ${pins} pin${pins === 1 ? '' : 's'}${c === active && colls.length > 1 ? ' · <span class="coll-cur">current</span>' : ''}</small></span></span>
          <span class="row-btns">
            <button class="btn sm coll-copy" title="Repeat service: start next month's folder with the same drawings and pins">${icon('plus')} Copy to new collection</button>
            <button class="icon-btn sm coll-menu" aria-label="Collection options">${icon('more')}</button>
          </span>
        </div>
        <div class="plan-grid">${ps.map(card).join('')}</div>
      </section>`;
  };
  body.innerHTML = `
    ${siteCustLine(project)}
    ${isOperative() ? '' : `<button type="button" class="btn sm site-mail" data-site-mail>${icon('mail')} Emails for this site</button>`}
    ${colls.filter((c) => !splitColl(c).folder).map(group).join('')}
    ${listFolders(colls).map((f) => {
      const inF = colls.filter((c) => splitColl(c).folder === f);
      const nPlans = plansIn(plans, 'F:' + f).length;
      const closedF = (state.closedFolders || []).includes(f);
      return `<section class="cfolder ${closedF ? 'is-closed' : ''}" data-f="${esc(f)}">
        <div class="cfolder-head">
          <button class="cfolder-toggle" aria-expanded="${!closedF}">${icon('down')}<b>${esc(f)}</b><small>${inF.length} section${inF.length === 1 ? '' : 's'} · ${nPlans} drawing${nPlans === 1 ? '' : 's'}</small></button>
          <button class="icon-btn sm folder-menu" aria-label="Folder options">${icon('more')}</button>
        </div>
        <div class="cfolder-body">${inF.map(group).join('')}</div>
      </section>`;
    }).join('')}
    <div class="plan-grid">
      <label class="plan-card upload">
        <input type="file" id="plan-file" accept="application/pdf,image/*" multiple hidden>
        <span class="upload-ico">${icon('upload')}</span>
        <b>Upload drawings</b>
        <small>PDFs or photos of floor plans – pick several at once. Each PDF page becomes a plan.</small>
      </label>
      <button type="button" class="plan-card upload sk-new" id="plan-sketch">
        <span class="upload-ico">${icon('pencil')}</span>
        <b>Sketch a plan</b>
        <small>No drawing? Draw the rooms with your finger: the app straightens them, then add pins as usual.</small>
      </button>
    </div>`;
  bindSvc(body, project, plans);
  $$('.plan-open', body).forEach((b) => (b.onclick = async () => {
    // opening a drawing makes its collection the current one
    const c = plans.find((p) => p.id === b.dataset.id)?.collection || '';
    if (c !== active) {
      state.coll = c;
      await db.put('projects', { ...project, activeCollection: c });
    }
    go({ view: 'plan', projectId: project.id, planId: b.dataset.id });
  }));
  $$('.plan-menu', body).forEach((b) => (b.onclick = () => planMenu(plans.find((p) => p.id === b.dataset.id), colls)));
  $('#plan-sketch').onclick = () => newSketchPlan(project, plans, active === '*' || isFolderPick(active) ? plansIn(plans, active)[0]?.collection || colls[0] || '' : active);
  $$('.kind-pick', body).forEach((b) => (b.onclick = async (e) => {
    e.stopPropagation();
    const pl = plans.find((p) => p.id === b.dataset.id);
    const k = await pickKind(`Inspection type for "${pl.name}"`, kindOfPlan(pl));
    if (k) { await setPlanKind(pl, k); refresh(); }
  }));
  $$('.coll', body).forEach((sec) => {
    const c = sec.dataset.c;
    $('.coll-copy', sec).onclick = () => copyCollectionDialog(project, plans, c);
    $('.coll-menu', sec).onclick = () => collectionMenu(project, plans, doors, c);
  });
  $$('.cfolder', body).forEach((fs) => {
    const f = fs.dataset.f;
    $('.cfolder-toggle', fs).onclick = () => {
      const set = new Set(state.closedFolders || []);
      set.has(f) ? set.delete(f) : set.add(f);
      state.closedFolders = [...set];
      fs.classList.toggle('is-closed');
    };
    $('.folder-menu', fs).onclick = () => folderMenu(project, plans, doors, f);
  });
  $('#plan-file').onchange = async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    if (!files.length) return;
    // which collection do they go in?
    let target = active === '*' || isFolderPick(active) ? plansIn(plans, active)[0]?.collection || colls[0] || '' : active;
    if (named) {
      const r = await dialog({
        title: files.length > 1 ? `Add ${files.length} drawings to…` : 'Add drawing to…',
        body: `
          <label class="field"><span>Collection</span>
            <select name="coll" id="up-coll">${collOptions(colls, target, { folders: false })}<option value="__new">New collection…</option></select></label>
          <div class="grid2">
            <label class="field"><span>If new: main folder (optional)</span><input name="newfolder" id="up-newf" list="up-folders" placeholder="e.g. Remedial repairs"></label>
            <label class="field"><span>If new: name / section</span><input name="newname" id="up-new" placeholder="${esc(suggestName(colls, false))}"></label>
          </div>
          <datalist id="up-folders">${listFolders(colls).map((f) => `<option value="${esc(f)}"></option>`).join('')}</datalist>`,
        buttons: [{ label: 'Cancel', value: false }, { label: files.length > 1 ? `Add ${files.length} drawings` : 'Add drawing', value: true, kind: 'primary' }],
      });
      if (r.value !== true) return;
      target = r.data.coll === '__new' ? joinColl((r.data.newfolder || '').trim(), (r.data.newname || '').trim() || suggestName(colls, !(r.data.newfolder || '').trim())) : r.data.coll;
    }
    const picked = await pickKind(files.length > 1 ? 'What are these drawings for?' : 'What is this drawing for?', kindIds().find((k) => kitOf(k).name === project.workType) || kindForWork(project.workType), { building: plans.find((x) => x.building)?.building || project.building || '' });
    if (!picked) return;
    const { kind, building } = picked;
    if (building && building !== project.building) await db.put('projects', { ...(await db.get('projects', project.id)), building });
    const bz = busy('Reading drawing…');
    let order = plansIn(plans, target).length;
    let first = null;
    let added = 0;
    const failed = [];
    // in name order, so "1 Lower ground", "2 Ground"… stay in sequence
    files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    for (const [n, file] of files.entries()) {
      try {
        const pages = await importDrawing(file, (m) => bz.update(files.length > 1 ? `Drawing ${n + 1} of ${files.length}: ${m}` : m));
        for (const pg of pages) {
          const rec = await db.put('plans', { id: db.uid(), projectId: project.id, order: order++, sourceName: file.name, collection: target, inspType: kind, building, ...pg });
          first ||= rec;
          added++;
        }
      } catch (err) {
        console.error(err);
        failed.push(file.name);
      }
    }
    bz.done();
    if (failed.length) toast(`Could not read ${failed.join(', ')}`, 'error');
    else toast(added > 1 ? `${added} plans added` : 'Plan added');
    if (added === 1) go({ view: 'plan', projectId: project.id, planId: first.id });
    else refresh();
  };
}

async function copyCollectionDialog(project, plans, from) {
  const colls = listCollections(plans);
  const ps = plansIn(plans, from);
  const r = await dialog({
    title: `Copy "${collLabel(from)}"`,
    body: `
      <p>Makes a new collection with the same ${ps.length} drawing${ps.length === 1 ? '' : 's'} and every pin in the same place, with the same numbers. "${esc(collLabel(from))}" stays as it is.</p>
      <div class="grid2">
        <label class="field"><span>Main folder (optional)</span><input name="folder" id="cc-folder" value="${esc(splitColl(from).folder)}" list="cc-folders" placeholder="e.g. Remedial repairs"></label>
        <label class="field"><span>Section / name</span><input name="name" id="cc-name" required value="${esc(suggestName(colls.map((c) => splitColl(c).section), !splitColl(from).folder))}"></label>
      </div>
      <datalist id="cc-folders">${listFolders(colls).map((f) => `<option value="${esc(f)}"></option>`).join('')}</datalist>
      <p class="muted small">With a main folder, the new collection becomes a section inside it, e.g. <b>Remedial repairs › December 2026</b>.</p>
      <fieldset class="scheme-set">
        <legend>What to copy for each door</legend>
        <label class="scheme-opt"><input type="radio" name="mode" value="reset" checked>
          <span><b>Pins and door details</b><small>Pin ref, room, door type and leaf. Every door starts as Not inspected with a blank checklist. Best for a repeat service.</small></span></label>
        <label class="scheme-opt"><input type="radio" name="mode" value="all">
          <span><b>Everything</b><small>Also status, checklist answers, defects, actions, materials and notes, ready to update.</small></span></label>
        <label class="scheme-opt"><input type="radio" name="mode" value="none">
          <span><b>Drawings only, no pins</b><small>Start a different inspection (e.g. dampers or emergency lighting) on the same drawings.</small></span></label>
      </fieldset>
      <label class="field"><span>Inspection type for the copied drawings</span><select name="kind"><option value="">Same as now</option>${kindIds().map((k) => `<option value="${k}">${esc(kitOf(k).name)}</option>`).join('')}</select></label>
      <p class="muted small">Photos and videos aren't copied; they stay with "${esc(collLabel(from))}".</p>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Copy', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return;
  const sec = (r.data.name || '').trim();
  if (!sec) return toast('Give the new collection a name.', 'error');
  const name = joinColl((r.data.folder || '').trim(), sec);
  if (colls.includes(name)) return toast(`There's already a collection called "${collLabel(name)}".`, 'error');
  const b = busy('Copying drawings and pins…');
  try {
    const res = await copyCollection(project, plans, from, name, r.data.mode, lists.inspector || '');
    const pp = await db.get('projects', project.id);
    if (pp.collPrices?.[from]) await db.put('projects', { ...pp, collPrices: { ...pp.collPrices, [name]: { ...pp.collPrices[from] } } });
    if (r.data.kind) {
      // the copies become a different type; any copied pins keep their own type
      for (const pl of await db.projectPlans(project.id)) {
        if ((pl.collection || '') !== name) continue;
        for (const d of await db.byIndex('doors', 'planId', pl.id)) if (!d.kind) await db.put('doors', { ...d, kind: kindOfPlan(pl) });
        await db.put('plans', { ...pl, inspType: r.data.kind });
      }
    }
    b.done();
    toast(`Copied ${res.drawings} drawing${res.drawings === 1 ? '' : 's'}${res.pins ? ` and ${res.pins} pin${res.pins === 1 ? '' : 's'}` : ''} to "${collLabel(name)}"`);
    await pickCollection(project, name);
  } catch (e) {
    b.done();
    toast(e.message, 'error');
  }
}

async function collectionMenu(project, plans, doors, c) {
  const ps = plansIn(plans, c);
  const ids = new Set(ps.map((p) => p.id));
  const nd = doors.filter((d) => ids.has(d.planId)).length;
  const colls = listCollections(plans);
  const r = await dialog({
    title: 'Collection',
    body: `<div class="grid2">
        <label class="field"><span>Main folder (optional)</span><input name="folder" id="coll-folder" value="${esc(splitColl(c).folder)}" list="coll-folders" placeholder="e.g. Remedial repairs"></label>
        <label class="field"><span>Name / section</span><input name="name" id="coll-name" value="${esc(splitColl(c).section)}" placeholder="${esc(sectionLabel(c))}"></label>
      </div>
      <datalist id="coll-folders">${listFolders(colls).map((f) => `<option value="${esc(f)}"></option>`).join('')}</datalist>
      <p class="muted small">Put it in a main folder to group it with other sections, e.g. months of a repair programme.</p>`,
    buttons: [{ label: 'Delete collection', value: 'delete', kind: 'ghost danger-text' }, { label: 'Cancel', value: false }, { label: 'Save', value: 'save', kind: 'primary' }],
  });
  if (r.value === 'save') {
    const name = joinColl((r.data.folder || '').trim(), (r.data.name || '').trim());
    if (name === c) return;
    if (colls.includes(name)) return toast(`There's already a collection called "${collLabel(name)}".`, 'error');
    await renameCollection(plans, c, name);
    const pp = await db.get('projects', project.id);
    if (pp.collPrices?.[c]) { const cp = { ...pp.collPrices, [name]: pp.collPrices[c] }; delete cp[c]; await db.put('projects', { ...pp, collPrices: cp }); }
    if ((project.activeCollection ?? '') === c || state.coll === c) await pickCollection(project, name);
    else refresh();
    toast('Collection renamed');
  } else if (r.value === 'delete') {
    if (await confirmBox('Delete collection?', `This deletes "${collLabel(c)}": ${ps.length} drawing(s) and ${nd} door record(s) with their photos and history. Other collections aren't affected. This cannot be undone.`)) {
      await deleteCollection(plans, c);
      state.coll = null;
      refresh();
      toast('Collection deleted');
    }
  }
}

// Main folder menu: rename it (its sections move with it) or delete it all
async function folderMenu(project, plans, doors, f) {
  const ps = plansIn(plans, 'F:' + f);
  const ids = new Set(ps.map((p) => p.id));
  const nd = doors.filter((d) => ids.has(d.planId)).length;
  const r = await dialog({
    title: 'Main folder',
    body: `<label class="field"><span>Folder name</span><input name="name" id="folder-name" value="${esc(f)}"></label>`,
    buttons: [{ label: 'Delete folder', value: 'delete', kind: 'ghost danger-text' }, { label: 'Cancel', value: false }, { label: 'Save', value: 'save', kind: 'primary' }],
  });
  if (r.value === 'save') {
    const name = (r.data.name || '').trim();
    if (!name || name === f) return;
    if (listFolders(listCollections(plans)).includes(name)) return toast(`There's already a folder called "${name}".`, 'error');
    await renameFolder(plans, f, name);
    const cur = state.coll ?? project.activeCollection ?? '';
    const moved = isFolderPick(cur) && cur.slice(2) === f ? 'F:' + name : splitColl(cur).folder === f ? joinColl(name, splitColl(cur).section) : null;
    if (moved != null) await pickCollection(project, moved);
    else refresh();
    toast('Folder renamed');
  } else if (r.value === 'delete') {
    if (await confirmBox('Delete folder?', `This deletes "${f}" and every section in it: ${ps.length} drawing(s) and ${nd} door record(s) with their photos and history. This cannot be undone.`)) {
      await deleteCollection(plans, 'F:' + f);
      state.coll = null;
      refresh();
      toast('Folder deleted');
    }
  }
}

// Choose an inspection type (big buttons, one tap)
async function pickKind(title, current, opts = {}) {
  const r = await dialog({
    title,
    body: `<p class="muted small">${opts.noDrawing ? 'Sets the checklist, defects and item types for this door (it is not on a drawing). You can change it later on the door.' : opts.pin ? 'Changes the check for this pin only. The drawing and its other pins keep their own check.' : 'Sets the checklist, defects and item types for every new pin on the drawing.'}</p>
      <div class="kind-list">${kindIds().map((k) => `<label class="kind-opt ${kcls(k)}"><input type="radio" name="kind" value="${k}" ${k === current ? 'checked' : ''}><span><b>${esc(kitOf(k).name)}</b><small>Each pin is ${/^[aeiou]/i.test(kitOf(k).item) ? 'an' : 'a'} ${esc(kitOf(k).item.toLowerCase())} · ${(kitOf(k).questions || []).filter((q) => q.text?.trim() && !q.hidden).length} checks</small></span></label>`).join('')}</div>
      ${'building' in opts ? buildingField(opts.building) : ''}`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Use this type', value: true, kind: 'primary' }],
    pickOnTap: 'building' in opts ? null : 'kind',
  });
  if ('building' in opts) return r.value === true ? { kind: r.data.kind || current, building: r.data.building || '' } : null;
  return r.value === true ? r.data.kind || current : null;
}
async function setPlanKind(plan, newKind) {
  if (newKind === kindOfPlan(plan)) return;
  const oldKind = kindOfPlan(plan);
  const pins = await db.byIndex('doors', 'planId', plan.id);
  const nNew = kitOf(newKind).name.toLowerCase();
  let moveAll = true;
  if (pins.length) {
    const inspected = pins.filter((d) => (d.status || 'not_inspected') !== 'not_inspected' || Object.keys(d.checks || {}).length).length;
    const r = await dialog({
      title: `Change the pins too?`,
      body: `<p>There ${pins.length === 1 ? 'is 1 pin' : `are ${pins.length} pins`} on "${esc(plan.name)}" already${inspected ? ` (${inspected} inspected)` : ''}.</p>
        <p>Change ${pins.length === 1 ? 'it' : 'them'} to <b>${esc(nNew)}</b> as well, or keep ${pins.length === 1 ? 'it' : 'them'} as ${esc(kitOf(oldKind).name.toLowerCase())}? New pins will be ${esc(nNew)} either way.</p>`,
      buttons: [{ label: `Keep as ${kitOf(oldKind).name.toLowerCase()}`, value: 'keep' }, { label: `Change ${pins.length === 1 ? 'it' : 'all'}`, value: 'move', kind: 'primary' }],
    });
    if (r.value == null) return false;
    moveAll = r.value === 'move';
  }
  for (const d of pins) {
    if (moveAll) { if (d.kind !== newKind) await db.put('doors', { ...d, kind: newKind }); }
    else if (!d.kind) await db.put('doors', { ...d, kind: oldKind });
  }
  await db.put('plans', { ...(await db.get('plans', plan.id)), inspType: newKind });
  toast(`${plan.name}: ${kitOf(newKind).name}`);
  return true;
}

// Remove pins from a drawing, all of them or only one type (e.g. door pins
// copied onto a dampers drawing). Their photos go with them.
async function removePins(plan) {
  const pins = await db.byIndex('doors', 'planId', plan.id);
  if (!pins.length) return toast('There are no pins on this drawing');
  const byKind = {};
  for (const d of pins) (byKind[kindOfDoor(d, plan)] ||= []).push(d);
  const kinds = Object.keys(byKind);
  const r = await dialog({
    title: `Remove pins from "${plan.name}"`,
    body: `<p>Tick the pins to remove. Their details and photos are deleted; this cannot be undone.</p>
      <div class="kind-list">${kinds.map((k) => `<label class="kind-opt ${kcls(k)}"><input type="checkbox" name="k_${k}" ${kinds.length === 1 || k !== kindOfPlan(plan) ? 'checked' : ''}><span><b>${esc(kitOf(k).name)}</b><small>${byKind[k].length} pin${byKind[k].length === 1 ? '' : 's'}${byKind[k].some((d) => (d.status || 'not_inspected') !== 'not_inspected') ? ` · ${byKind[k].filter((d) => (d.status || 'not_inspected') !== 'not_inspected').length} inspected` : ''}</small></span></label>`).join('')}</div>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Remove', value: true, kind: 'primary danger' }],
  });
  if (r.value !== true) return;
  const gone = kinds.filter((k) => r.data['k_' + k]).flatMap((k) => byKind[k]);
  if (!gone.length) return;
  for (const d of gone) await db.deleteDoor(d.id);
  toast(`${gone.length} pin${gone.length === 1 ? '' : 's'} removed`);
  refresh();
}

// ---- Door labels with a QR code + Scan (owner approved the mock-up 9 Dec 2026: mockups/door-labels.html) ----
const SCAN_ICON = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 12h8"/></svg>';
// ---- Site signs (owner, 11 Dec 2026): printable signs with the FSCF logo, sign number and revision (src/signs.js) ----
function signContact() {
  const c = lists.signContact || {};
  return { phone: c.phone || '083 100 7192', email: c.email || 'f.s.c.f.ireland@gmail.com', foreman: c.foreman || '', foremanPhone: c.foremanPhone || '' };
}
async function signDialog(sign) {
  if (!sign) return;
  const projects = (await db.all('projects')).filter((p) => !p.deleted && !p.archived).sort((a, b) => (a.site || '').localeCompare(b.site || ''));
  const last = lists.signLast || {};
  const c = signContact();
  const has = (k) => (sign.opts || []).includes(k);
  const arrowOpts = (sign.noArrowOk || sign.id === 'custom' ? [['none', 'No arrow']] : []).concat(Object.entries(SIGN_ARROWS));
  const arrow0 = sign.noArrowOk || sign.id === 'custom' ? 'none' : last.arrow || 'right';
  const body = `<p class="small muted">${esc(signControl(sign))}</p>
    <div class="sign-prev" id="sg-prev"><span class="muted small">Making the preview…</span></div>
    ${has('works') ? `<label class="field"><span>Works</span><select name="works">${SIGN_WORKS.map((w) => `<option ${w === (last.works || SIGN_WORKS[0]) ? 'selected' : ''}>${esc(w)}</option>`).join('')}</select></label>` : ''}
    ${has('place') ? `<label class="field"><span>Place (where the diversion goes)</span><input name="place" value="${esc(last.place || 'X-RAY')}"></label>` : ''}
    ${has('custom') ? `<label class="field"><span>Wording (one line each)</span><textarea name="custom" rows="3">${esc(last.custom || 'PLEASE KEEP\nTHIS DOOR CLOSED')}</textarea></label>
      <label class="field"><span>Symbol</span><select name="symbol"><option value="none">None</option><option value="arrow">Arrow</option><option value="stop">STOP</option><option value="warn">Caution triangle</option></select></label>` : ''}
    ${has('arrow') ? `<label class="field"><span>Arrow</span><select name="arrow">${arrowOpts.map(([k, n]) => `<option value="${k}" ${k === arrow0 ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : ''}
    ${has('word') ? '<label class="field"><span>Words with the arrow (optional)</span><input name="word" value="" placeholder="e.g. EXIT VIA RECEPTION"></label>' : ''}
    ${has('stop') ? `<label class="field"><span>Words</span><select name="stopWord">${STOP_WORDS.map((w) => `<option>${esc(w)}</option>`).join('')}</select></label>` : ''}
    ${has('details') ? `<label class="field"><span>Site foreman's name (leave blank to write it on the line by hand)</span><input name="foreman" value="${esc(c.foreman)}"></label>
      <label class="field"><span>Site foreman's phone (leave blank to write it on the line by hand)</span><input name="foremanPhone" inputmode="tel" value="${esc(c.foremanPhone)}"></label>
      <label class="field"><span>Email</span><input name="email" inputmode="email" class="keep-case" value="${esc(c.email)}"></label>
      <label class="field"><span>Office phone</span><input name="phone" inputmode="tel" value="${esc(c.phone)}"></label>` : ''}
    <label class="field"><span>Site (optional: printed on the sign, PDF saved in its Files › ${SIGN_FOLDER})</span><select name="pid"><option value="">No site (My files › ${SIGN_FOLDER})</option>${projects.map((p) => `<option value="${esc(p.id)}" ${p.id === state.projectId ? 'selected' : ''}>${esc(p.site || 'Site')}</option>`).join('')}</select></label>
    <div class="grid2"><label class="field"><span>Size</span><select name="size"><option value="a4">A4</option><option value="a3" ${last.size === 'a3' ? 'selected' : ''}>A3</option><option value="a5" ${last.size === 'a5' ? 'selected' : ''}>A5</option></select></label>
    <label class="field"><span>Way round</span><select name="orient"><option value="p">Portrait</option><option value="l" ${(sign.orient || 'p') === 'l' ? 'selected' : ''}>Landscape</option></select></label></div>`;
  const read = (f) => {
    const d = Object.fromEntries(new FormData(f).entries());
    const p = projects.find((x) => x.id === d.pid);
    return { ...d, site: p?.site || '' };
  };
  let timer = 0; let seq = 0;
  const preview = async (f) => {
    const my = ++seq;
    try {
      const blob = await signsPdf([{ sign, opts: read(f) }]);
      const t = await pdfThumb(new File([blob], 'sign.pdf', { type: 'application/pdf' }));
      if (my !== seq) return;
      const box = f.querySelector('#sg-prev'); if (!box) return;
      box.innerHTML = `<img alt="Preview of the sign" src="${URL.createObjectURL(t.thumb)}">`;
    } catch (err) { const box = f.querySelector('#sg-prev'); if (box) box.textContent = 'No preview: ' + (err.message || err); }
  };
  const r = await dialog({
    title: sign.name, body,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Make the sign', value: true, kind: 'primary' }],
    onOpen: (f) => {
      preview(f);
      f.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => preview(f), 350); });
      f.addEventListener('change', () => { clearTimeout(timer); timer = setTimeout(() => preview(f), 150); });
    },
  });
  if (r.value !== true) return;
  const o = read(r.form);
  await saveLists({ signLast: { works: o.works || last.works, place: o.place || last.place, custom: o.custom || last.custom, arrow: o.arrow && o.arrow !== 'none' ? o.arrow : last.arrow, size: o.size }, ...(has('details') ? { signContact: { phone: o.phone, email: o.email, foreman: o.foreman || '', foremanPhone: o.foremanPhone || '' } } : {}) });
  const nm = safeName(`${signNo(sign)} REV ${signRev(sign)[0]} ${sign.name}${o.site ? ' ' + o.site : ''}`) + '.pdf';
  await makeSignFile([{ sign, opts: o }], nm, o.pid);
}
async function makeSignFile(items, name, pid) {
  const bz = busy('Making the sign…');
  try {
    const blob = await signsPdf(items);
    await addBlob(pid || LIB, blob, name, SIGN_FOLDER, { sign: items.map((x) => `${signNo(x.sign)} REV ${signRev(x.sign)[0]}`).join(', ') });
    bz.done();
    const file = new File([blob], name, { type: 'application/pdf' });
    const share = canShareFile(file);
    const r2 = await dialog({
      title: 'Sign ready',
      body: `<p>Saved in ${pid ? "the site's" : 'My'} Files › ${SIGN_FOLDER}.</p><p class="small">${share ? 'Tap <b>Print</b>, then pick your printer (or Drive / email).' : 'Save the PDF, then print it.'} Print at actual size (100 %).</p>`,
      buttons: [{ label: 'Save PDF', value: 'save' }, ...(share ? [{ label: 'Print', value: 'share', kind: 'primary' }] : [{ label: 'Done', value: false, kind: 'primary' }])],
    });
    if (r2.value === 'share') await navigator.share({ files: [file], title: name }).catch(() => {});
    else if (r2.value === 'save') await saveFile(name, blob);
  } catch (err) { bz.done(); toast(err.message || 'Could not make the sign', 'error'); }
}
async function allSignsPdf() {
  const c = signContact(); const last = lists.signLast || {};
  const items = SIGNS.filter((g) => g.id !== 'custom').map((g) => ({ sign: g, opts: { size: 'a4', orient: g.orient || 'p', works: last.works, place: last.place || 'X-RAY', arrow: g.noArrowOk ? 'none' : 'right', phone: c.phone, email: c.email, foreman: c.foreman, foremanPhone: c.foremanPhone } }));
  await makeSignFile(items, safeName(`FSCF site signs (all) ${today()}`) + '.pdf', '');
}
const padNo = (n) => String(n || '').padStart(3, '0');
async function printLabels(project, doors, planName = '') {
  doors = [...doors].filter((d) => !d.deleted).sort((a, b) => (a.pinNo || 0) - (b.pinNo || 0));
  if (!doors.length) return toast('No doors here to label yet');
  const planNames = Object.fromEntries((await db.byIndex('plans', 'projectId', project.id)).map((p) => [p.id, p.name]));
  const noLabel = doors.filter((d) => !d.labelAt);
  const kind0 = lists.labelKind || 't36';
  const r = await dialog({
    title: 'Door labels',
    body: `<p class="small">${esc(project.site || "")}${planName ? ' · ' + esc(planName) : ''}</p>
      <fieldset class="lab-set"><legend>Which doors</legend>
        <label class="lab-opt"><input type="radio" name="which" value="all" checked> All ${doors.length} door${doors.length === 1 ? '' : 's'}</label>
        <label class="lab-opt"><input type="radio" name="which" value="new"> Only doors with no label yet (${noLabel.length})</label>
        <label class="lab-opt"><input type="radio" name="which" value="pick"> Pick doors</label>
        <div class="lab-pick" id="lab-pick" hidden>${doors.map((d) => `<label class="lab-opt"><input type="checkbox" name="d-${esc(d.id)}" value="1"> ${esc(d.ref || padNo(d.pinNo))}${d.location ? ' · ' + esc(d.location) : ''}${d.labelAt ? ' <span class="muted">(label fitted)</span>' : ''}</label>`).join('')}</div>
      </fieldset>
      <fieldset class="lab-set"><legend>Label</legend>
        ${LABEL_KINDS.map(([k, n]) => `<label class="lab-opt"><input type="radio" name="kind" value="${k}" ${k === kind0 ? 'checked' : ''}> ${esc(n)}</label>`).join('')}
      </fieldset>
      <p class="small muted">Each label: logo, QR code, door number, place, site, rating. With a label printer, share the PDF to the printer's app (e.g. Brother iPrint). Tick "Door label fitted" on each door as you stick it on. Keep labels clear of the door's certification label (FSCF practice, source to be confirmed).</p>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Make labels', value: true, kind: 'primary' }],
    onOpen: (f) => $$('input[name=which]', f).forEach((x) => (x.onchange = () => ($('#lab-pick', f).hidden = !(x.value === 'pick' && x.checked)))),
  });
  if (r.value !== true) return;
  const kind = r.data.kind || 't36';
  const pick = r.data.which === 'new' ? noLabel : r.data.which === 'pick' ? doors.filter((d) => r.data['d-' + d.id]) : doors;
  if (!pick.length) return toast('No doors picked');
  if (kind !== lists.labelKind) await saveLists({ labelKind: kind });
  const bz = busy(`Making ${pick.length} label${pick.length === 1 ? '' : 's'}…`);
  try {
    const logo = (lists.logoRound || BRAND_ROUND)?.data || BRAND_ROUND?.data || '';
    const items = pick.map((d) => ({ id: d.id, no: d.ref || padNo(d.pinNo), place: withExitPrefix(d.location || '', kindOfDoor(d)) || '', where: [project.site, planNames[d.planId]].filter(Boolean).join(' · '), rating: d.doorType || '' }));
    const blob = await labelsPdf(items, { kind, base: appWebAddress(), logo, mono: kind === 'a4' ? '' : await monoLogo(logo) });
    const name = safeName(`Door labels ${project.site || "site"}${planName ? ' ' + planName : ''} ${today()}`) + '.pdf';
    await addBlob(project.id, blob, name, 'Labels');
    bz.done();
    const file = new File([blob], name, { type: 'application/pdf' });
    const share = canShareFile(file);
    const r2 = await dialog({
      title: 'Labels ready',
      body: `<p>${pick.length} label${pick.length === 1 ? '' : 's'} · saved in the site's Files › Labels.</p><p class="small">${kind === 'a4' ? 'Print on A4 sheets of 21 labels (63.5 × 38.1 mm) at actual size (100 %).' : share ? 'Tap <b>Print</b>, then pick your label printer\'s app (e.g. Brother iPrint).' : 'Save the PDF, then open it in your label printer\'s app (e.g. Brother iPrint).'}</p>`,
      buttons: [{ label: 'Save PDF', value: 'save' }, ...(share ? [{ label: 'Print', value: 'share', kind: 'primary' }] : [{ label: 'Done', value: false, kind: 'primary' }])],
    });
    if (r2.value === 'share') await navigator.share({ files: [file], title: name }).catch(() => {});
    else if (r2.value === 'save') await saveFile(name, blob);
  } catch (err) { bz.done(); toast(err.message || 'Could not make the labels', 'error'); }
}
// ---- Door logbook (roadmap, owner 1 Dec 2026): one PDF with each door's whole history, per door or per site ----
// ---- Fire stopping penetration register (roadmap 1 Dec 2026): every fire stopping pin on the site, PDF or Excel ----
async function fstopRegister(project, planId = '') {
  const plans = await db.projectPlans(project.id);
  const planOf = Object.fromEntries(plans.map((p) => [p.id, p]));
  const all = (await db.projectDoors(project.id)).filter((d) => !d.deleted && kitOf(kindOfDoor(d, planOf[d.planId])).base === 'fstop' && (!planId || d.planId === planId))
    .sort((a, b) => (planOf[a.planId]?.name || '').localeCompare(planOf[b.planId]?.name || '') || (a.pinNo || 0) - (b.pinNo || 0));
  if (!all.length) return toast('No fire stopping pins here yet');
  const r = await dialog({
    title: 'Fire stopping register',
    body: `<p class="small">${all.length} penetration${all.length === 1 ? '' : 's'}: number, location, service, wall / floor, rating, size, product, tested system, label, result, fail items and data sheet, with the before / after photos in the PDF. No prices.</p>
      <label class="check-line"><input type="checkbox" name="ph" checked> Photo record in the PDF (before / during / after)</label>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Excel', value: 'xlsx' }, { label: 'PDF', value: 'pdf', kind: 'primary' }],
  });
  if (!r.value) return;
  const bz = busy('Making the register…');
  try {
    const toUrl = (b) => new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(''); fr.readAsDataURL(b); });
    const photos = await db.byIndex('photos', 'projectId', project.id);
    const fileName = {};
    for (const d of all) if (d.fsDocId && !(d.fsDocId in fileName)) { const f = await db.get('files', d.fsDocId); fileName[d.fsDocId] = f && !f.deleted ? f.name : ''; }
    const rows = [];
    for (const d of all) {
      const mine = photos.filter((p) => p.doorId === d.id && !isVideo(p) && photoInView(p, { ...d, _current: true }));
      const order = { before: 0, during: 1, after: 2, '': 3 };
      const pick = r.value === 'pdf' && r.data.ph ? [...mine].sort((a, b) => order[a.stage || ''] - order[b.stage || '']).slice(0, 6) : [];
      const ph = [];
      for (const p of pick) { const src = p.thumb || p.blob; const url = await toUrl(src); if (!url) continue; let w = 4; let h = 3; try { const bm = await createImageBitmap(src); w = bm.width; h = bm.height; bm.close?.(); } catch { /* keep 4:3 */ } ph.push({ stage: p.stage || '', url, w, h }); }
      rows.push({
        ref: d.ref || padNo(d.pinNo), location: d.location || '', drawing: planOf[d.planId]?.name || '', type: d.doorType || '', a: d.attrs || {},
        status: statusById[d.status || 'not_inspected']?.label || '', fails: (d.defects || []).map((x) => x.label),
        before: mine.filter((p) => p.stage === 'before').length, after: mine.filter((p) => p.stage === 'after').length, photos: ph, doc: fileName[d.fsDocId] || '',
      });
    }
    const base = safeName(`Fire stopping register ${project.site || 'site'}${planId ? ' ' + (planOf[planId]?.name || '') : ''} ${today()}`);
    let blob; let name;
    if (r.value === 'xlsx') {
      const XLSX = await loadSheetJS();
      const wb = await registerXlsx(XLSX, project, rows);
      blob = new Blob([XLSX.write(capsWorkbook(wb), { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      name = base + '.xlsx';
    } else {
      blob = await registerPdf(project, rows, { logo: lists.logoRound });
      name = base + '.pdf';
    }
    await addBlob(project.id, blob, name, 'Reports');
    bz.done();
    const file = new File([blob], name, { type: blob.type });
    const share = canShareFile(file);
    const r2 = await dialog({
      title: 'Register ready',
      body: `<p>${rows.length} penetration${rows.length === 1 ? '' : 's'} · saved in the site's Files › Reports.</p>`,
      buttons: [{ label: r.value === 'pdf' ? 'Save PDF' : 'Save file', value: 'save' }, ...(share ? [{ label: 'Share', value: 'share', kind: 'primary' }] : [{ label: 'Done', value: false, kind: 'primary' }])],
    });
    if (r2.value === 'share') await navigator.share({ files: [file], title: name }).catch(() => {});
    else if (r2.value === 'save') await saveFile(name, blob);
  } catch (err) { bz.done(); toast(err.message || 'Could not make the register', 'error'); }
}
async function doorLogbook(project, doors, one = false) {
  doors = [...doors].filter((d) => !d.deleted).sort((a, b) => (a.pinNo || 0) - (b.pinNo || 0));
  if (!doors.length) return toast('No doors here yet');
  let pick = doors;
  if (!one) {
    const r = await dialog({
      title: 'Door logbook',
      body: `<p class="small">One PDF with each door's whole history: details, every inspection, fail items and remedials, repairs done and checked, signs, products, photos, other services and the change log. No prices and no access codes.</p>
        <fieldset class="lab-set"><legend>Which doors</legend>
          <label class="lab-opt"><input type="radio" name="which" value="all" checked> All ${doors.length} door${doors.length === 1 ? '' : 's'}</label>
          <label class="lab-opt"><input type="radio" name="which" value="pick"> Pick doors</label>
          <div class="lab-pick" id="lb-pick" hidden>${doors.map((d) => `<label class="lab-opt"><input type="checkbox" name="d-${esc(d.id)}" value="1"> ${esc(d.ref || padNo(d.pinNo))}${d.location ? ' · ' + esc(d.location) : ''}</label>`).join('')}</div>
        </fieldset>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Make logbook', value: true, kind: 'primary' }],
      onOpen: (f) => $$('input[name=which]', f).forEach((x) => (x.onchange = () => ($('#lb-pick', f).hidden = !(x.value === 'pick' && x.checked)))),
    });
    if (r.value !== true) return;
    if (r.data.which === 'pick') pick = doors.filter((d) => r.data['d-' + d.id]);
    if (!pick.length) return toast('No doors picked');
  }
  const bz = busy('Making the door logbook…');
  try {
    const planNames = Object.fromEntries((await db.byIndex('plans', 'projectId', project.id)).map((p) => [p.id, [collLabel(p.collection || ''), p.name].filter(Boolean).join(' › ')]));
    const family = {};
    for (const d of pick) family[d.id] = (await doorFamily(d)).filter((f) => f.door.id !== d.id).map((f) => famLabel(f) + ' · ' + (statusById[f.door.status || 'not_inspected']?.label || ''));
    const blob = await logbookPdf(project, pick, await pdfLists({ questions: allQuestions() }), { planNames, family, onProgress: (m) => bz.update?.(m) });
    const name = safeName(`Door logbook ${project.site || 'site'}${pick.length === 1 ? ' door ' + (pick[0].ref || padNo(pick[0].pinNo)) : ''} ${today()}`) + '.pdf';
    await addBlob(project.id, blob, name, 'Logbooks');
    bz.done();
    const file = new File([blob], name, { type: 'application/pdf' });
    const share = canShareFile(file);
    const r2 = await dialog({
      title: 'Logbook ready',
      body: `<p>${pick.length} door${pick.length === 1 ? '' : 's'} · saved in the site's Files › Logbooks.</p>`,
      buttons: [{ label: 'Save PDF', value: 'save' }, ...(share ? [{ label: 'Share', value: 'share', kind: 'primary' }] : [{ label: 'Done', value: false, kind: 'primary' }])],
    });
    if (r2.value === 'share') await navigator.share({ files: [file], title: name }).catch(() => {});
    else if (r2.value === 'save') await saveFile(name, blob);
  } catch (err) { bz.done(); toast(err.message || 'Could not make the logbook', 'error'); }
}
// ---- Door types sheet (owner, 14 Dec 2026): A3 CAD-style sheet, types 1–7 at 30 min, 8–14 at 60 min (src/doortypes.js) ----
async function doorTypesSheet(project) {
  const bz = busy('Making the door types sheet…');
  try {
    const blob = await doorTypesPdf({ site: project?.site || '' });
    const name = safeName(`Door types ${project?.site || ''} ${today()}`) + '.pdf';
    if (project) await addBlob(project.id, blob, name, 'Door types');
    bz.done();
    const file = new File([blob], name, { type: 'application/pdf' });
    const share = canShareFile(file);
    const r2 = await dialog({
      title: 'Door types sheet ready',
      body: `<p>Two A3 sheets: types 1–7 doors, 8–14 with over / side panels, 15–25 with small vision panels; fire rating in the notes${project ? " · saved in the site's Files › Door types" : ''}.</p>`,
      buttons: [{ label: 'Save PDF', value: 'save' }, ...(share ? [{ label: 'Share', value: 'share', kind: 'primary' }] : [{ label: 'Done', value: false, kind: 'primary' }])],
    });
    if (r2.value === 'share') await navigator.share({ files: [file], title: name }).catch(() => {});
    else if (r2.value === 'save') await saveFile(name, blob);
  } catch (err) { bz.done(); toast(err.message || 'Could not make the sheet', 'error'); }
}
// ---- One physical door, many services: every copy made for a later service ("Copy to new collection", or Copy to… › Same
// door) keeps sourceDoorId = the pin it came from. A door's family = every pin on that chain, so a label printed for any of them
// reaches all of them (owner, 9 Dec 2026).
async function doorFamily(d) {
  if (!d) return [];
  const live = await db.byIndex('doors', 'projectId', d.projectId);
  const byId = new Map(live.map((x) => [x.id, x]));
  const srcOf = async (id) => (byId.get(id) || (await db.getRaw('doors', id)) || {}).sourceDoorId || '';
  const roots = new Map();
  const rootOf = async (id) => {
    if (roots.has(id)) return roots.get(id);
    let r = id; const seen = new Set([id]);
    for (let s2 = await srcOf(id); s2 && !seen.has(s2); s2 = await srcOf(s2)) { seen.add(s2); r = s2; }
    roots.set(id, r); return r;
  };
  const root = await rootOf(d.id);
  const fam = [];
  for (const x of live) if ((await rootOf(x.id)) === root) fam.push(x);
  const plans = Object.fromEntries((await db.byIndex('plans', 'projectId', d.projectId)).map((pl) => [pl.id, pl]));
  return fam.map((x) => ({ door: x, plan: plans[x.planId] || null }))
    .sort((a, b) => String(b.door.createdAt || '').localeCompare(String(a.door.createdAt || '')));
}
const famLabel = ({ door, plan }) => [plan ? [collLabel(plan.collection || ''), plan.name].filter(Boolean).join(' › ') : door.collection ? collLabel(door.collection) : 'No drawing', door.inspectedOn ? 'inspected ' + fmtDate(door.inspectedOn) : 'not inspected yet'].join(' · ');
function openFamDoor({ door, plan }) {
  go(plan ? { view: 'plan', projectId: door.projectId, planId: plan.id, doorId: door.id } : { view: 'project', projectId: door.projectId, tab: 'doors', doorId: door.id });
}
// open a door by its id (from a scanned label or a #door= link): the newest service's copy of that door
async function openDoorById(id) {
  const d = id && ((await db.get('doors', id)) || (await db.getRaw('doors', id)));
  const fam = await doorFamily(d);
  if (!fam.length) { toast('That door is not on this phone. Open the site here first (sync, or restore its backup).', 'error'); return false; }
  openFamDoor(fam[0]);
  if (fam.length > 1) toast(`Opened the latest service (${famLabel(fam[0])}). Earlier services: History › This door on other services`);
  return true;
}
// copy a pin onto another drawing as the SAME door for another service: all its details, linked so labels follow it
async function copySameDoor(d, toPlan, note = '') {
  const clone = JSON.parse(JSON.stringify({ ...d, blob: undefined }));
  for (const k of ['id', 'log', 'history', 'gps', 'createdAt', 'updatedAt', 'dirty']) delete clone[k];
  const from = await db.get('plans', d.planId);
  return db.put('doors', {
    ...clone, id: db.uid(), projectId: toPlan.projectId, planId: toPlan.id, sourceDoorId: d.id,
    inspectedOn: '', inspectedBy: '', history: [],
    log: [{ at: new Date().toISOString(), by: lists.inspector || '', text: `Copied from ${from ? '"' + [collLabel(from.collection || ''), from.name].filter(Boolean).join(' › ') + '"' : 'another drawing'} as the same door${note}` }],
  });
}
async function copyPinsDialog(plan) {
  const doors = (await db.byIndex('doors', 'planId', plan.id)).sort((a, b) => (a.pinNo || 0) - (b.pinNo || 0));
  if (!doors.length) return toast('No pins on this drawing yet');
  const plans = (await db.projectPlans(plan.projectId)).filter((pl) => pl.id !== plan.id).sort((a, b) => (a.collection || '').localeCompare(b.collection || '') || (a.order || 0) - (b.order || 0));
  if (!plans.length) return toast('There is no other drawing on this site to copy to. Add one first (or use Copy to new collection).');
  const r = await dialog({
    title: 'Copy pins to another drawing',
    body: `<p class="small">Each pin is copied as the <b>same door</b> for another service: all its details (door, checklist answers, defects, products, notes). Photos stay on the original. Door labels open the newest copy.</p>
      <label class="field"><span>Copy to drawing</span><select name="plan">${plans.map((pl) => `<option value="${pl.id}">${esc([collLabel(pl.collection || ''), pl.name].filter(Boolean).join(' › '))}</option>`).join('')}</select></label>
      <fieldset class="lab-set"><legend>Which pins</legend>
        <label class="lab-opt"><input type="radio" name="which" value="all" checked> All ${doors.length} pin${doors.length === 1 ? '' : 's'}</label>
        <label class="lab-opt"><input type="radio" name="which" value="pick"> Pick pins</label>
        <div class="lab-pick" id="cp-pick" hidden>${doors.map((d) => `<label class="lab-opt"><input type="checkbox" name="d-${esc(d.id)}" value="1"> ${esc(d.ref || padNo(d.pinNo))}${d.location ? ' · ' + esc(d.location) : ''}</label>`).join('')}</div>
      </fieldset>
      <label class="lab-opt"><input type="checkbox" name="reset" value="1"> Start each copy as Not inspected (clear answers and result; keep the door details)</label>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Copy pins', value: true, kind: 'primary' }],
    onOpen: (f) => $$('input[name=which]', f).forEach((x) => (x.onchange = () => ($('#cp-pick', f).hidden = !(x.value === 'pick' && x.checked)))),
  });
  if (r.value !== true) return;
  const to = plans.find((pl) => pl.id === r.data.plan);
  const pick = r.data.which === 'pick' ? doors.filter((d) => r.data['d-' + d.id]) : doors;
  if (!to || !pick.length) return toast('No pins picked');
  let n = 0, skip = 0;
  for (const d of pick) {
    const fam = await doorFamily(d);
    if (fam.some((f) => f.door.planId === to.id)) { skip++; continue; }
    const c = await copySameDoor(d, to);
    if (r.data.reset) await db.put('doors', { ...c, status: 'not_inspected', checks: {}, defects: [], actions: [], materials: [], notes: '' });
    n++;
  }
  toast(`${n} pin${n === 1 ? '' : 's'} copied to ${to.name}${skip ? ` · ${skip} already there (skipped)` : ''}`);
  if (n) go({ view: 'plan', projectId: to.projectId, planId: to.id });
}
// ---------- Sketch a plan (owner, 8 Dec 2026; mock-up mockups/sketch-plan.html) ----------
// the sketch is kept on the plan (plan.sketch) and drawn into its image, so pins, markups and reports work as usual
async function sketchImage(sk) {
  const { canvas, frame, width, height } = renderSketch(sk);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  const thumb = await thumbFromCanvas(canvas);
  return { blob, thumb, width, height, sketch: { ...sk, frame }, scale: sk.scale ? 1 / frame.ppm : null };
}
const sketchConfirm = () => confirmBox('Leave the sketch?', 'The changes to this sketch are not saved.', 'Leave without saving', true);
async function newSketchPlan(project, plans, target) {
  const picked = await pickKind('What is this sketch for?', kindIds().find((k) => kitOf(k).name === project.workType) || kindForWork(project.workType), { building: plans.find((x) => x.building)?.building || project.building || '' });
  if (!picked) return;
  const n = plans.filter((p) => p.sketch).length + 1;
  const r = await dialog({
    title: 'Sketch a plan',
    body: `<label class="field"><span>Name of the drawing</span><input name="name" id="sk-name" value="SKETCH ${n}" autocapitalize="characters"></label>
      <p class="small muted">Draw a rough box for each room with your finger: the app straightens it and snaps the next room on. Tap a wall to type its real length (the first one sets the scale). HOW TO in the sketch explains the rest.</p>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Start sketching', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return;
  const name = (r.data.name || '').trim() || `SKETCH ${n}`;
  const res = await openSketchEditor({ title: project.site || 'SITE', sub: name, sketch: newSketch(), confirm: sketchConfirm });
  if (!res) return;
  const pg = await sketchImage(res.sketch);
  if (picked.building && picked.building !== project.building) await db.put('projects', { ...(await db.get('projects', project.id)), building: picked.building });
  const rec = await db.put('plans', { id: db.uid(), projectId: project.id, order: plansIn(plans, target).length, sourceName: 'Sketch', collection: target, inspType: picked.kind, building: picked.building, name, ...pg });
  toast('Sketch saved as a drawing');
  go({ view: 'plan', projectId: project.id, planId: rec.id });
}
async function editSketch(plan0) {
  const plan = await db.get('plans', plan0.id);
  if (!plan?.sketch) return;
  const fr = plan.sketch.frame || { x0: 0, y0: 0, ppm: 1 };
  const toWorld = (x, y) => [x * plan.width / fr.ppm + fr.x0, y * plan.height / fr.ppm + fr.y0];
  const pins = (await db.byIndex('doors', 'planId', plan.id)).filter((d) => !d.deleted && d.x != null);
  const marks = pins.map((d) => { const [x, y] = toWorld(d.x, d.y); return { id: d.id, x, y, label: d.pinNo ?? '' }; });
  const project = await db.get('projects', plan.projectId);
  const { frame: _f, ...sk } = plan.sketch;
  const res = await openSketchEditor({ title: project?.site || 'SITE', sub: plan.name, sketch: sk, marks, confirm: sketchConfirm });
  if (!res) return;
  const pg = await sketchImage(res.sketch);
  const nf = pg.sketch.frame;
  const toNorm = ([x, y]) => [(x - nf.x0) * nf.ppm / pg.width, (y - nf.y0) * nf.ppm / pg.height];
  for (const m of res.marks) {
    const d = pins.find((q) => q.id === m.id);
    if (!d) continue;
    const [x, y] = toNorm([m.x, m.y]);
    await db.put('doors', { ...(await db.get('doors', d.id)), x, y });
  }
  // markups keep their place on the plan (in metres) when the sketch grows or shrinks
  const markups = (plan.markups || []).map((m) => (m.pts ? { ...m, pts: m.pts.map((p) => toNorm(toWorld(p[0], p[1]))) } : m));
  await db.put('plans', { ...plan, ...pg, markups, ...(pg.scale ? {} : { scale: plan.markups?.some((m) => m.guide) ? plan.scale : null }) });
  toast('Sketch saved');
  refresh();
}
async function scanDoor() {
  let stop = null;
  let nfcStop = null;
  const r = await dialog({
    title: 'Scan a door label',
    body: `<div class="scan-cam"><video id="scan-video" playsinline muted></video><div class="scan-frame" aria-hidden="true"></div></div>
      <p class="small" id="scan-msg">Point the camera at the QR code on the door label.</p>
      <label class="btn scan-photo">Take a photo of the label<input type="file" id="scan-file" accept="image/*" capture="environment" hidden></label>
      ${nfcSupported() ? '<button type="button" class="btn scan-photo" id="scan-nfc">Tap an NFC tag</button>' : ''}
      <input type="hidden" name="code" id="scan-code">`,
    buttons: [{ label: 'Cancel', value: null }],
    onOpen: async (f) => {
      const found = (t) => { $('#scan-code', f).value = t; f.requestSubmit(); };
      $('#scan-file', f).onchange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        $('#scan-msg', f).textContent = 'Reading the label…';
        const t = await decodePhoto(file).catch(() => '');
        if (t) found(t); else $('#scan-msg', f).textContent = 'No QR code found in that photo. Try again closer, square on, in good light.';
      };
      if ($('#scan-nfc', f)) $('#scan-nfc', f).onclick = async () => {
        try { nfcStop?.(); nfcStop = await nfcRead(found, (m) => { $('#scan-msg', f).textContent = m; }); $('#scan-msg', f).textContent = 'Hold the back of the phone on the NFC tag.'; }
        catch (err) { $('#scan-msg', f).textContent = err?.name === 'NotAllowedError' ? 'NFC was not allowed. ' + NFC_HELP : NFC_HELP; }
      };
      try { stop = await startCamera($('#scan-video', f), found); }
      catch { $('.scan-cam', f).hidden = true; $('#scan-msg', f).textContent = 'The live camera is not available here. Take a photo of the label instead.'; }
    },
  });
  stop?.();
  nfcStop?.();
  if (!r || r.value === null || !r.data?.code) return;
  const id = doorIdFrom(r.data.code);
  if (!id) return toast('That QR code is not an FSCF door label', 'error');
  await openDoorById(id);
}

async function planMenu(plan, colls = []) {
  const r = await dialog({
    title: 'Plan',
    body: `<label class="field"><span>Name</span><input name="name" id="plan-name" value="${esc(plan.name)}"></label>
      <label class="field"><span>Inspection type</span><select name="kind" id="plan-kind">${kindIds().map((k) => `<option value="${k}" ${k === kindOfPlan(plan) ? 'selected' : ''}>${esc(kitOf(k).name)}</option>`).join('')}</select>
        <small class="muted">Sets the checklist, defects and item types for every pin on this drawing.</small></label>
      ${buildingField(plan.building || '')}
      ${colls.length > 1 || plan.collection ? `<label class="field"><span>Collection</span>
        <select name="coll" id="plan-coll">${collOptions(colls, plan.collection || '', { folders: false })}</select></label>` : ''}`,
    buttons: [{ label: 'Delete plan', value: 'delete', kind: 'ghost danger-text' }, { label: 'Remove pins…', value: 'pins', kind: 'ghost' }, { label: 'Find doors…', value: 'find', kind: 'ghost' }, { label: 'Door labels…', value: 'labels', kind: 'ghost' }, { label: 'Copy pins to…', value: 'copypins', kind: 'ghost' }, ...(plan.sketch ? [{ label: 'Edit sketch…', value: 'sketch', kind: 'ghost' }] : []), { label: 'Cancel', value: false }, { label: 'Save', value: 'save', kind: 'primary' }],
  });
  if (r.value === 'copypins') return copyPinsDialog(plan);
  if (r.value === 'sketch') return editSketch(plan);
  if (r.value === 'labels') {
    const project = await db.get('projects', plan.projectId);
    await printLabels(project, (await db.byIndex('doors', 'planId', plan.id)).filter((d) => !d.deleted), plan.name);
  } else if (r.value === 'save') {
    await setPlanKind(plan, r.data.kind || kindOfPlan(plan));
    await db.put('plans', { ...(await db.get('plans', plan.id)), name: r.data.name || plan.name, building: r.data.building || '', ...(r.data.coll != null ? { collection: r.data.coll } : {}) });
    refresh();
  } else if (r.value === 'pins') {
    await removePins(plan);
  } else if (r.value === 'find') {
    await findDoorsOnPlan(plan);
  } else if (r.value === 'delete') {
    const doors = await db.byIndex('doors', 'planId', plan.id);
    if (await confirmBox('Delete plan?', `This deletes "${plan.name}" and the ${doors.length} door record(s) pinned on it, with their photos. This cannot be undone.`)) {
      await db.deletePlan(plan.id);
      refresh();
      toast('Plan deleted');
    }
  }
}

function renderDoorsTab(body, project, plans, doors) {
  const filter = state.filter || 'all';
  const q = (state.q || '').toLowerCase();
  const counts = countStatuses(doors);
  const planName = Object.fromEntries(plans.map((p) => [p.id, p.name]));
  const shown = doors.filter((d) => (filter === 'all' || (d.status || 'not_inspected') === filter) &&
    (!state.catF || (d.category || '') === state.catF.slice(1)) &&
    (!q || [d.ref, d.location, d.doorType, String(d.pinNo), planName[d.planId], d.zoneNo && 'zone ' + d.zoneNo, d.zoneName, d.category].join(' ').toLowerCase().includes(q)));
  body.innerHTML = `
    <div class="row-btns import-row door-tools">
      <button class="btn sm primary dt-wide" id="add-nodraw">${icon('plus')} Add door (no drawing)</button>
      <button class="btn sm" id="door-labels">${SCAN_ICON} Labels</button>
      <button class="btn sm" id="door-logbook">${icon('report')} Logbook</button>
      <button class="btn sm" id="door-types">${icon('door')} Door types</button>
      <button class="btn sm" id="site-forms">${icon('check')} Forms</button>
      ${doors.some((d) => kitOf(kindOfDoor(d, plans.find((p) => p.id === d.planId))).base === 'fstop') ? `<button class="btn sm dt-wide" id="fs-register">${icon('sheet')} Fire stopping register</button>` : ''}
      <label class="btn sm">${icon('upload')} Import Excel<input type="file" id="imp-file" accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv" hidden></label>
      <button class="btn sm" id="imp-template">${icon('download')} Template</button>
    </div>
    <div class="chips" role="group" aria-label="Filter by status">
      <button class="chip ${filter === 'all' ? 'is-on' : ''}" data-f="all">All <b>${doors.length}</b></button>
      ${statusesInUse(doors).map((s) => `<button class="chip ${filter === s.id ? 'is-on' : ''}" data-f="${s.id}" style="--c:${s.color}"><i></i>${s.label} <b>${counts[s.id] || 0}</b></button>`).join('')}
    </div>
    ${(() => {
      const used = [...new Set(doors.map((d) => d.category || ''))];
      if (used.length < 2 && !used[0]) return '';
      return `<div class="chips" role="group" aria-label="Filter by category">
        <button class="chip cat-chip ${!state.catF ? 'is-on' : ''}" data-cat="">All categories</button>
        ${used.sort((a, b) => (a === '') - (b === '') || a.localeCompare(b)).map((c) => `<button class="chip cat-chip ${state.catF === '=' + c ? 'is-on' : ''}" data-cat="=${esc(c)}">${esc(c || 'No category')} <b>${doors.filter((d) => (d.category || '') === c).length}</b></button>`).join('')}
      </div>`;
    })()}
    <label class="search">${icon('search')}<input id="door-q" type="search" placeholder="Search doors…" title="Search by door ref, room, type or zone" value="${esc(state.q || '')}"></label>
    ${doors.length ? '' : `<p class="muted pad">No doors yet. Open a plan and tap <b>Add door</b> to drop a pin.</p>`}
    <div class="door-table" role="table">
      ${shown.map((d) => doorRow(d, planName)).join('')}
    </div>
    ${doors.length && !shown.length ? '<p class="muted pad">No doors match this filter.</p>' : ''}
  `;
  $$('.chip:not(.cat-chip)', body).forEach((c) => (c.onclick = () => { state.filter = c.dataset.f; renderDoorsTab(body, project, plans, doors); }));
  $$('.cat-chip', body).forEach((c) => (c.onclick = () => { state.catF = c.dataset.cat; renderDoorsTab(body, project, plans, doors); }));
  $('#imp-template').onclick = () => downloadTemplate().catch((e) => toast(e.message, 'error'));
  $('#imp-file').onchange = (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const pick = state.coll && state.coll !== '*' ? state.coll : project.activeCollection ?? (plans[0]?.collection || '');
    const coll = isFolderPick(pick) ? plans[0]?.collection || '' : pick;
    importDoors(project, f, coll);
  };
  const qi = $('#door-q');
  qi.oninput = () => {
    state.q = qi.value;
    const pos = qi.selectionStart;
    renderDoorsTab(body, project, plans, doors);
    const n = $('#door-q');
    n.focus();
    n.setSelectionRange(pos, pos);
  };
  $$('.door-row', body).forEach((r) => (r.onclick = () => go({ ...state, doorId: r.dataset.id })));
  // a door with no drawing, like a task (owner, 28 Nov 2026): buildings with no drawings
  $('#door-labels', body)?.addEventListener('click', () => printLabels(project, doors, ''));
  $('#door-logbook', body)?.addEventListener('click', () => doorLogbook(project, doors));
  $('#door-types', body)?.addEventListener('click', () => doorTypesSheet(project));
  $('#fs-register', body)?.addEventListener('click', () => fstopRegister(project));
  $('#site-forms', body)?.addEventListener('click', () => go({ view: 'forms', projectId: project.id }));
  $('#add-nodraw', body)?.addEventListener('click', async () => {
    const guess = kindIds().find((k) => kitOf(k).name === project.workType) || kindForWork(project.workType) || lists.lastNoDrawKind || 'fd';
    const kind = await pickKind('Which check for this door?', guess, { noDrawing: true });
    if (!kind) return;
    if (kind !== lists.lastNoDrawKind) saveLists({ lastNoDrawKind: kind }).catch(() => {});
    const pinNo = await db.nextPinNo(project.id);
    const id = db.uid();
    await saveDoor({
      id, projectId: project.id, planId: null, collection: '', pinNo, x: null, y: null, kind,
      ref: String(pinNo).padStart(3, '0'), location: '', doorType: '', leaf: '', zoneNo: '', zoneName: '', risk: '', category: '',
      status: 'not_inspected', defects: [], actions: [], checks: {}, materials: [], notes: '', inspectedOn: '', inspectedBy: '',
    }, ['Added with no drawing']);
    toast(`${String(pinNo).padStart(3, '0')} added (no drawing)`);
    go({ ...state, doorId: id });
  });
}

function doorRow(d, planName) {
  const s = statusById[d.status || 'not_inspected'];
  const nDef = (d.defects || []).length;
  return `
    <button class="door-row" data-id="${d.id}" role="row">
      <span class="pin-badge ${s.id === 'not_inspected' ? 'is-hollow' : ''}" style="--pin:${s.color}">${d.pinNo ?? ''}</span>
      <span class="dr-main">
        <b>${esc(d.ref || 'No ref')}${d.location ? ` <span class="muted">· ${esc(d.location)}</span>` : ''}${d.access ? ` <span class="acc-tag">${d.access === 'code' ? `Code${d.accessCode ? ' ' + esc(d.accessCode) : ''}` : 'Swipe'}</span>` : ''}${d.labelAt ? ' <span class="acc-tag lab-tag">Label</span>' : ''}</b>
        <small>${esc([d.category, d.doorType, d.zoneNo ? 'Zone ' + d.zoneNo : '', d.risk ? 'Risk: ' + d.risk : '', planName[d.planId]].filter(Boolean).join(' · ') || 'No details yet')}${d.planId ? '' : ' <span class="unplaced">Not on a drawing</span>'}${d.replacement ? ` <span class="rep-badge">${esc(SUPPLY[d.replacement])}</span>` : ''}</small>
      </span>
      <span class="dr-side">
        <span class="status-pill" style="--c:${s.color}">${s.short}</span>
        ${nDef ? `<small>${nDef} defect${nDef > 1 ? 's' : ''}</small>` : ''}
        ${signsNeeded(d).length ? `<small>${signsNeeded(d).reduce((a, x) => a + (Number(x.qty) || 0), 0)} sign${signsNeeded(d).reduce((a, x) => a + (Number(x.qty) || 0), 0) === 1 ? '' : 's'} needed</small>` : ''}
        ${priced() && materialsTotal(d) ? `<small class="money" title="ex VAT">${euro(materialsTotal(d))}</small>` : ''}
      </span>
    </button>`;
}

function renderExportTab(body, project, plans, allDoors) {
  if (state.rfProject !== project.id) {
    state.rfProject = project.id;
    state.rf = emptyFilter();
  }
  const f = state.rf;
  const questions = allQuestions().filter((q) => q.text?.trim() && !q.hidden);
  const opts = filterOptions(allDoors, questions);
  const doors = applyFilter(allDoors, f);
  const filterText = [state.collText, describeFilter(f, plans, opts.checks)].filter(Boolean).join(' · ');
  const nDef = doors.reduce((a, d) => a + (d.defects || []).length, 0);
  const chip = (group, value, label, on, color) =>
    `<button class="chip ${on ? 'is-on' : ''}" data-g="${group}" data-v="${esc(value)}" ${color ? `style="--c:${color}"` : ''}>${color ? '<i></i>' : ''}${esc(label)}</button>`;
  body.innerHTML = `
    <section class="panel svc-panel">
      <h2 class="h2">${icon('check')} Services</h2>
      <p class="muted small">Each drawing is its own service. Start it on site; End service answers the ${closeQuestions(lists).length} end-of-service questions, takes the signed declaration and saves the report into Files › Reports.</p>
      <div class="svc-rows">${plans.map((pl) => `<div class="svc-row"><span class="svc-name"><b>${esc(pl.name)}</b>${pl.collection ? `<small>${esc(collLabel(pl.collection))}</small>` : ''}</span><span class="svc-ctl">${svcControls(project, pl, true)}</span></div>`).join('') || '<p class="muted">No drawings yet.</p>'}</div>
    </section>
    <section class="panel filter-panel">
      <div class="block-head"><h2 class="h2">${icon('search')} Report filters</h2>
        ${isFiltered(f) ? '<button class="btn ghost sm" id="rf-clear">Clear filters</button>' : ''}</div>
      <p class="muted small">Apply to both the Excel and the PDF. Nothing selected means everything.</p>

      <div class="rf-group">
        <span class="rf-label">Inspection date</span>
        <div class="seg" role="group">
          ${[['all', 'Latest'], ['on', 'On a date'], ['range', 'Between dates']].map(([v, l]) => `<button class="seg-btn ${f.dateMode === v ? 'is-on' : ''}" data-mode="${v}">${l}</button>`).join('')}
        </div>
        ${f.dateMode === 'on' ? `<label class="field"><span>Date</span><input type="date" id="rf-from" value="${esc(f.from)}" list="rf-dates"></label>` : ''}
        ${f.dateMode === 'range' ? `<div class="grid2"><label class="field"><span>From</span><input type="date" id="rf-from" value="${esc(f.from)}"></label><label class="field"><span>To</span><input type="date" id="rf-to" value="${esc(f.to)}"></label></div>` : ''}
        ${f.dateMode !== 'all' && opts.dates.length ? `<p class="muted small">Inspection dates on this project: ${opts.dates.map((d) => `<button class="link-btn rf-date" data-d="${d}">${esc(fmtDate(d))}</button>`).join(', ')}</p>` : ''}
        ${f.dateMode !== 'all' ? '<p class="muted small">Each door is reported as it was at its latest inspection in that period, including inspections now in its history.</p>' : ''}
      </div>

      <div class="rf-group"><span class="rf-label">Status</span>
        <div class="chips wrap">${STATUSES.map((st) => chip('statuses', st.id, st.label, f.statuses.includes(st.id), st.color)).join('')}</div></div>
      <div class="rf-group"><span class="rf-label">Door type</span>
        <div class="chips wrap">${opts.types.map((t) => chip('types', t, t, f.types.includes(t))).join('')}</div></div>
      ${opts.zones.length > 1 || (opts.zones[0] && opts.zones[0].key !== '(no zone)') ? `<div class="rf-group"><span class="rf-label">Fire alarm zone</span>
        <div class="chips wrap">${opts.zones.map((z) => chip('zones', z.key, z.label, (f.zones || []).includes(z.key))).join('')}</div></div>` : ''}
      ${opts.cats.length > 1 || (opts.cats[0] ?? '') !== '' ? `<div class="rf-group"><span class="rf-label">Category</span>
        <div class="chips wrap">${opts.cats.map((c) => chip('cats', c, c || 'No category', (f.cats || []).includes(c))).join('')}</div></div>` : ''}
      ${opts.risks.length > 1 || (opts.risks[0] ?? '') !== '' ? `<div class="rf-group"><span class="rf-label">Risk rating</span>
        <div class="chips wrap">${opts.risks.map((r) => chip('risks', r, r || NO_RISK, (f.risks || []).includes(r))).join('')}</div></div>` : ''}
      ${plans.length > 1 ? `<div class="rf-group"><span class="rf-label">Plan / level</span>
        <div class="chips wrap">${plans.map((pl) => chip('plans', pl.id, pl.name, f.plans.includes(pl.id))).join('')}</div></div>` : ''}
      <div class="grid2">
        <label class="field"><span>Has defect</span>
          <select id="rf-defect"><option value="">Any</option>${opts.defects.map((d) => `<option ${d === f.defect ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select></label>
        <label class="field"><span>Failed check (${esc(ANSWERS[1].label)})</span>
          <select id="rf-check"><option value="">Any</option>${opts.checks.map((q) => `<option value="${esc(q.id)}" ${q.id === f.check ? 'selected' : ''}>${esc(q.text)}</option>`).join('')}</select></label>
      </div>
      <p class="rf-count"><b>${doors.length}</b> of ${allDoors.length} doors will be included${filterText ? `<br><span class="muted small">${esc(filterText)}</span>` : ''}</p>
    </section>

    <section class="panel">
      <h2 class="h2">${icon('sheet')} Excel for pricing</h2>
      <p>One workbook with these sheets:</p>
      <ul class="sheet-list">
        <li><b>Summary</b>: counts and the materials total</li>
        <li><b>Doors</b>: one row per door, with all its actions</li>
        <li><b>Checklist</b>: Pass / Fail / N/A for every question</li>
        <li><b>Defects (pricing)</b>: one row per defect with Qty × Unit rate formulas</li>
        <li><b>Materials</b>: one row per material with costs and a total</li>
        <li><b>Material totals</b>: what to order for the whole site</li>
        <li><b>Defect totals</b>: how many of each defect</li>
        <li><b>Inspection history</b>: every inspection of every door, by date</li>
      </ul>
      <p class="muted">${doors.length} doors · ${nDef} defects${priced() ? ` · materials ${euro(doors.reduce((t, d) => t + materialsTotal(d), 0))} ex VAT` : ' · prices hidden (locked)'}</p>
      ${(() => {
        const pk = Object.fromEntries(plans.map((pl) => [pl.id, kindOfPlan(pl)]));
        const n = doors.filter((d) => uncostedFails(d, kitOf(d.kind || pk[d.planId]).questions, lists.materials || []).count).length;
        return n ? `<p class="fill-note">${icon('sheet')} <span>${n} door${n === 1 ? ' has' : 's have'} fails that aren't costed yet (failed checks with no defect, or defects with no product). <button class="link-btn" id="fill-all">Cost all fails</button> so they're on the repairs and pricing sheets.</span></p>` : '';
      })()}
      <div class="row-btns"><button class="btn primary" id="xlsx">${icon('download')} Export Excel</button>
        <button class="btn" id="prod-xlsx">${icon('sheet')} Production list (replacements)</button></div>
      ${(() => { const n = doors.filter((d) => d.replacement).length; return `<p class="muted small">${n ? `${n} door${n === 1 ? '' : 's'} marked for replacement. The production list has one row per door with its sizes and choices, for the joinery. No prices.` : 'No doors are marked for replacement yet. Set the Replacement box on a door to add it to the production list.'}</p>`; })()}
    </section>
    ${`<section class="panel">
      <h2 class="h2">${icon('report')} Customer quote from this report</h2>
      <p>One line per failed door at its full price, numbered on from your workbook. The door-by-door breakdown goes in a pricing doc tab laid out like your SERV PDs, with the quote's lines linked to it, so changing a rate in Excel updates the quote.</p>
      <div class="row-btns"><button class="btn primary" id="rep-quote">${icon(priced() ? 'report' : 'shield')} Make the quote${priced() ? '' : ' (owner PIN)'}</button>
      ${priced() ? `<button class="btn" id="site-prices">${icon('list')} Prices for this site${priceCount(project) + Object.values(project.collPrices || {}).reduce((a, x) => a + Object.keys(x).length, 0) ? ' ✦' : ''}</button>` : ''}</div>
      ${priced() ? `<h3 class="h2 sm-head">Quotes and invoices for this site</h3><div id="site-money"></div>` : ''}
    </section>`}
    <section class="panel">
      <h2 class="h2">${icon('shield')} Backup</h2>
      <p>Until cloud sync is switched on, this project is stored only on this phone. Save a backup file (includes plans and photos; videos are too large and stay on the phone) and keep it in Google Drive or email it to yourself.</p>
      <button class="btn" id="backup">Save backup of this project</button>
    </section>
    <section class="panel">
      <h2 class="h2">${icon('report')} Client PDF report</h2>
      <div class="signoff ${project.signoff ? 'is-signed' : ''}">
        <span class="rf-label">Inspector sign-off (printed on the report cover)</span>
        ${project.signoff
          ? `<div class="sig-show"><img alt="Signature of ${esc(project.signoff.name)}" src="${project.signoff.data}"><span><b>${esc(project.signoff.name)}</b><small>Signed ${esc(fmtDate(project.signoff.at.slice(0, 10)))}</small></span></div>
             <div class="row-btns"><button class="btn sm" id="sign-insp">Sign again</button><button class="btn ghost sm danger-text" id="sign-clear">Remove</button></div>`
          : `<div class="row-btns"><button class="btn sm" id="sign-insp">${icon('pencil')} Sign the report</button></div>`}
      </div>
      <p>A report for the client with these sections:</p>
      <ul class="sheet-list">
        <li>Cover page with the headline figures</li>
        <li>Summary charts: door status pie, failure rate by inspection check, most common defects</li>
        <li>Each plan marked up with numbered, colour-coded pins</li>
        <li>Door schedule</li>
        <li>A page per door with its plan location, checklist, defects, actions and photos</li>
      </ul>
      <div class="opt-list">
        <label class="check-line"><input type="checkbox" id="pdf-photos" checked> Include photos</label>
        <label class="check-line"><input type="checkbox" id="pdf-pass" checked> Include pages for doors marked ${esc(statusById.pass.label)} or ${esc(statusById.na.label)}</label>
        <label class="check-line"><input type="checkbox" id="pdf-costs" ${priced() ? '' : 'disabled'}> Include material costs${priced() ? '' : ' <span class="muted">(unlock with your PIN first)</span>'} <span class="muted">(leave off for the client copy)</span></label>
      </div>
      <button class="btn primary" id="pdf">${icon('download')} Export PDF report</button>
    </section>
    <section class="panel danger-zone">
      <button class="btn ghost danger-text" id="del-proj">${icon('trash')} Delete project</button>
    </section>`;
  // filter controls
  const rerender = () => {
    const y = window.scrollY;
    renderExportTab(body, project, plans, allDoors);
    window.scrollTo(0, y);
  };
  $$('.filter-panel .chip', body).forEach((c) => (c.onclick = () => {
    const list = (f[c.dataset.g] ||= []);
    const i = list.indexOf(c.dataset.v);
    if (i >= 0) list.splice(i, 1);
    else list.push(c.dataset.v);
    rerender();
  }));
  $$('.seg-btn', body).forEach((b) => (b.onclick = () => { f.dateMode = b.dataset.mode; rerender(); }));
  $$('.rf-date', body).forEach((b) => (b.onclick = () => {
    f.from = b.dataset.d;
    if (f.dateMode === 'range') f.to = b.dataset.d;
    rerender();
  }));
  $('#rf-from')?.addEventListener('change', (e) => { f.from = e.target.value; rerender(); });
  $('#rf-to')?.addEventListener('change', (e) => { f.to = e.target.value; rerender(); });
  $('#rf-defect').onchange = (e) => { f.defect = e.target.value; rerender(); };
  $('#rf-check').onchange = (e) => { f.check = e.target.value; rerender(); };
  $('#rf-clear')?.addEventListener('click', () => { state.rf = emptyFilter(); rerender(); });
  const noneMsg = () => toast('No doors match these filters. Change or clear the filters first.', 'error');

  $('#fill-all')?.addEventListener('click', async () => {
    const { added, nDoors } = await fillProjectMaterials(doors);
    toast(`${added} item${added === 1 ? '' : 's'} added on ${nDoors} door${nDoors === 1 ? '' : 's'}. Check the products and quantities on each door`);
    refresh();
  });
  $('#rep-quote')?.addEventListener('click', async () => { if (priced() || (await unlockOwner({ redraw: false }))) quoteFromReport(project); });
  fillSiteMoney($('#site-money'), project);
  $('#site-prices')?.addEventListener('click', () => editSitePrices(project, state.coll && state.coll !== '*' && !String(state.coll).startsWith('F:') ? state.coll : null));
  $('#xlsx').onclick = async () => {
    const b = busy('Building Excel workbook…');
    try {
      if (!doors.length) return b.done(), noneMsg();
      const r = await exportProjectXlsx(project, questions, { doors, filterText, hideCosts: !priced(), fieldSections: lists.fieldSections || DEFAULT_FIELD_SECTIONS });
      b.done();
      if (r === 'saved') toast('Excel file saved');
    } catch (e) {
      b.done();
      toast(e.message, 'error');
    }
  };
  $('#prod-xlsx').onclick = async () => {
    const reps = doors.filter((d) => d.replacement);
    if (!reps.length) return toast('No doors are marked for replacement. Set the Replacement box on a door first.', 'error');
    const b = busy('Building the production list…');
    try {
      const r = await exportProductionXlsx(project, { doors: reps, plans, sections: lists.fieldSections || DEFAULT_FIELD_SECTIONS, filterText });
      b.done();
      if (r === 'saved') toast('Production list saved');
    } catch (e) {
      b.done();
      toast(e.message, 'error');
    }
  };
  $('#sign-insp').onclick = async () => {
    const sig = await signaturePad({ title: 'Inspector signature', name: project.signoff?.name || lists.inspector || '', saved: lists.signature });
    if (!sig) return;
    await db.put('projects', { ...(await db.get('projects', project.id)), signoff: { ...sig, at: new Date().toISOString() } });
    toast('Report signed');
    refresh();
  };
  $('#sign-clear')?.addEventListener('click', async () => {
    await db.put('projects', { ...(await db.get('projects', project.id)), signoff: null });
    refresh();
  });
  $('#pdf').onclick = async () => {
    const b = busy('Building PDF report…');
    try {
      if (!doors.length) return b.done(), noneMsg();
      const opts = { photos: $('#pdf-photos').checked, passDetail: $('#pdf-pass').checked, costs: priced() && $('#pdf-costs').checked, doors, filterText, plans };
      const r = await exportProjectPdf(project, await pdfLists({ questions: allQuestions() }), opts, b.update);
      b.done();
      if (r === 'saved') toast('PDF report saved');
    } catch (e) {
      b.done();
      console.error(e);
      toast('Could not build the PDF: ' + e.message, 'error');
    }
  };
  $('#backup').onclick = async () => {
    const b = busy('Preparing backup…');
    try {
      const { result, videosLeftOut } = await backupProjects([project]);
      b.done();
      if (result === 'saved') saveLists({ lastFileAt: new Date().toISOString() }), toast(videosLeftOut ? `Backup file saved on this phone (${videosLeftOut} video(s)/large file(s) left out – too large)` : 'Backup file saved on this phone');
    } catch (e) {
      b.done();
      toast(e.message, 'error');
    }
  };
  bindSvc(body, project, plans);
  $('#del-proj').onclick = async () => {
    if (await confirmBox('Delete project?', `This deletes "${project.site}", its ${plans.length} plan(s), ${doors.length} door record(s) and all photos from this phone. This cannot be undone.`)) {
      await db.deleteProject(project.id);
      toast('Project deleted');
      stack.length = 0;
      go({ view: 'projects' }, { replace: true });
    }
  };
}

// ---------- Plan viewer screen ----------
let mode = null; // null | 'add' | 'move'
// The fire alarm zone last entered on a plan, so neighbouring doors get it too
const lastZone = { planId: '', no: '', name: '' };
// Zone drop-down on a pin (owner, 3 Dec 2026): the site's zones as "4 · EAST WING", plus a new one
function zoneOpts(zones, cur) {
  const list = [...zones];
  if (cur && !list.some(([n]) => n === String(cur))) list.push([String(cur), '']);
  return `<option value="">–</option>${list.map(([n, nm]) => `<option value="${esc(n)}" ${n === String(cur || '') ? 'selected' : ''}>${esc(n)}${nm && n !== String(cur || '') ? ' · ' + esc(nm) : ''}</option>`).join('')}<option value="__new">+ New zone…</option>`;
}
const lastCategory = { planId: '', value: '' }; // new pins on a drawing get the last category used there
const restMemo = new Map(); // door id → the questions a "Rest" toggle filled, so it can be undone
let planColl = ''; // collection of the plan on screen
let placingId = null; // an imported door waiting to be placed as a pin
let placingLabel = '';
let placingQueue = []; // the doors still to place after this one, in order
let selectedPin = null;

async function rememberSite(projectId, planId = '', doorId = '') {
  try {
    const cur = await db.get('settings', 'lastSite');
    const same = cur?.projectId === projectId;
    const plan = planId || (same ? cur.planId || '' : '');
    const door = doorId || (same && (cur.planId || '') === plan ? cur.doorId || '' : '');
    if (same && (cur.planId || '') === plan && (cur.doorId || '') === door) return;
    await db.put('settings', { id: 'lastSite', projectId, planId: plan, doorId: door });
  } catch { /* a convenience only */ }
}
async function renderPlan() {
  if (state.projectId) rememberSite(state.projectId, state.planId);
  const plan = await db.get('plans', state.planId);
  noteWeather(state.projectId);
  useScheme(await db.get('projects', state.projectId));
  planColl = plan?.collection || '';
  if (!plan) return go({ view: 'project', projectId: state.projectId, tab: 'plans' }, { replace: true });
  kindNow = kindOfPlan(plan);
  planKind = kindNow;
  mode = null;
  selectedPin = null;
  app.innerHTML = `
    <div class="plan-screen">
      <header class="bar overlay">
        <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
        <div class="bar-title"><b>${esc(plan.name)}</b><small id="plan-counts"></small></div>
        <span class="bar-btns">
          <button class="icon-btn" id="plan-undo" aria-label="Undo" disabled>${icon('undo')}</button>
          <button class="icon-btn badge-btn" id="plan-files" aria-label="Drawing files">${icon('file')}<span class="ib-badge" id="plan-files-n" hidden></span></button>
          <button class="icon-btn" id="plan-filter" aria-label="Filter pins">${icon('filter')}</button>
          <button class="icon-btn" id="to-list" aria-label="Door list">${icon('list')}</button>
        </span>
      </header>
      <div class="viewer" id="viewer"></div>
      <div class="mode-banner" id="banner" hidden></div>
      <div class="plan-svc-pill" id="plan-svc"></div>
      <div class="zoom-ctl">
        <button class="icon-btn" id="zin" aria-label="Zoom in">${icon('zoomIn')}</button>
        <button class="icon-btn" id="zout" aria-label="Zoom out">${icon('zoomOut')}</button>
        <button class="icon-btn" id="zfit" aria-label="Fit to screen">${icon('fit')}</button>
      </div>
      <div class="plan-toolbar">
        <button class="btn big ${state.repair ? 'is-on' : ''}" id="rep-toggle" aria-label="Repairs" aria-pressed="${state.repair ? 'true' : 'false'}">${icon('check')}<span class="tb-txt"> Repairs</span></button>
        <button class="btn big" id="sel-toggle" aria-label="Select">${icon('cursor')}<span class="tb-txt"> Select</span></button>
        <button class="btn big" id="mk-toggle" aria-label="Markup">${icon('pencil')}<span class="tb-txt"> Markup</span></button>
        <button class="btn primary big" id="add-door">${icon('pin')} Add ${esc(kitOf(planKind).item.toLowerCase())}</button>
        <button class="btn big" id="place-list" hidden>${icon('list')} Place <span id="place-n"></span></button>
      </div>
      <div class="mk-panel" id="mk-panel" hidden></div>
    </div>`;
  $('#back').onclick = back;
  $('#to-list').onclick = () => go({ view: 'project', projectId: state.projectId, tab: 'doors' });
  const drawSvc = async () => {
    const pr = await db.get('projects', state.projectId);
    const el = $('#plan-svc');
    if (!el || !pr) return;
    el.innerHTML = svcControls(pr, plan);
    bindSvc(el, pr, [plan], drawSvc);
  };
  drawSvc();
  db.get('projects', state.projectId).then((pr) => {
    if (!pr) return;
    refreshPlanFiles(pr, plan);
    $('#plan-files').onclick = () => drawingFiles(pr, plan);
  });
  viewer = new PlanViewer($('#viewer'), {
    onTap: onPlanTap,
    onPinTap: (id) => {
      if (mode === 'move') return;
      go({ ...state, doorId: id });
    },
    onPinDrag: async (id, x, y) => {
      const d = await db.get('doors', id);
      pushUndo(`Pin ${d.pinNo} moved`, async () => saveDoor({ ...(await db.get('doors', id)), x: d.x, y: d.y }));
      await saveDoor({ ...d, x, y });
      toast('Pin moved');
      setMode(null);
    },
  });
  // measure lines, labels and end points keep the same size on screen at every zoom
  viewer.onView = () => { if (mk.on || (curPlan?.markups || []).some((m) => m.type === 'measure' || m.type === 'walk')) drawMarkups(); };
  await viewer.load(plan.blob, plan.width, plan.height);
  curPlan = plan;
  mk.on = false;
  mk.selected = null;
  mk.draft = null;
  drawMarkups();
  $('#mk-toggle').onclick = () => setMarkup(true);
  $('#sel-toggle').onclick = () => setSelecting(true);
  $('#rep-toggle').onclick = (e) => {
    state.repair = !state.repair;
    e.currentTarget.classList.toggle('is-on', !!state.repair);
    e.currentTarget.setAttribute('aria-pressed', state.repair ? 'true' : 'false');
    toast(state.repair ? 'Repairs mode: tap a pin to see and tick its repairs' : 'Inspection mode: tap a pin to open its inspection record');
  };
  picked.clear();
  selecting = false;
  undoStack.length = 0;
  updateUndoBtn();
  $('#plan-undo').onclick = doUndo;
  $('#plan-filter').onclick = pickPlanFilter;
  $('#place-list').onclick = pickDoorToPlace;
  updatePlaceButton();
  $('#zin').onclick = () => viewer.zoomBy(1.6);
  $('#zout').onclick = () => viewer.zoomBy(1 / 1.6);
  $('#zfit').onclick = () => viewer.fit();
  $('#add-door').onclick = () => setMode(mode === 'add' ? null : 'add');
  await refreshPins();
  // Show the press-and-hold tip the first few times a plan with pins is opened
  try {
    const seen = Number(localStorage.getItem('fscf-hint-drag') || 0);
    if (seen < 3 && $$('.pin').length) {
      localStorage.setItem('fscf-hint-drag', String(seen + 1));
      setMode('hint');
    }
  } catch {
    /* storage blocked: skip the tip */
  }
  if (state.placeDoor) {
    const d = await db.get('doors', state.placeDoor);
    delete state.placeDoor;
    if (d && !d.planId) startPlacing(d);
  }
  if (state.focusDoor) {
    const d = await db.get('doors', state.focusDoor);
    if (d) viewer.focus(d.x, d.y);
    selectedPin = state.focusDoor;
    delete state.focusDoor;
    await refreshPins();
  }
}

// ---------- Imported doors: placing them as pins ----------
async function unplacedDoors() {
  const all = await db.byIndex('doors', 'projectId', state.projectId);
  return all.filter((d) => !d.planId && inColl(d.collection || '', planColl)).sort((a, b) => a.pinNo - b.pinNo);
}

async function updatePlaceButton() {
  const btn = $('#place-list');
  if (!btn) return;
  const n = (await unplacedDoors()).length;
  btn.hidden = !n;
  $('#place-n').textContent = n ? `(${n})` : '';
}

// The drawing a door came from in its source report (Fieldwire), if known
const sourcePlanOf = (d) => d.sourcePlan || /(?:Fieldwire|Source) plan:\s*(.+)/.exec(d.notes || '')?.[1]?.trim() || '';

function startPlacing(d, queue = []) {
  placingId = d.id;
  placingQueue = queue;
  placingLabel = `pin ${d.pinNo}${d.ref ? ' · ' + d.ref : ''}${d.location ? ' · ' + d.location : ''}`;
  setMode('place');
}

async function placeNextInQueue() {
  while (placingQueue.length) {
    const d = await db.get('doors', placingQueue.shift());
    if (d && !d.planId) return startPlacing(d, placingQueue);
  }
  placingId = null;
  setMode(null);
}

async function pickDoorToPlace() {
  const list = await unplacedDoors();
  if (!list.length) return;
  // group by the drawing each came from; the group most like this drawing's name first
  const plan = await db.get('plans', state.planId);
  const words = (t) => new Set(String(t).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1));
  const here = words(plan?.name || '');
  const score = (name) => [...words(name)].filter((w) => here.has(w)).length;
  const groups = new Map();
  for (const d of list) {
    const g = sourcePlanOf(d) || 'Not linked to a drawing';
    (groups.get(g) || groups.set(g, []).get(g)).push(d);
  }
  const ordered = [...groups.entries()].sort((a, b) => score(b[0]) - score(a[0]) || a[0].localeCompare(b[0]));
  const many = ordered.length > 1;
  const r = await dialog({
    title: `Place on this drawing (${list.length} waiting)`,
    body: `<p class="small">Pick the first one. After you tap where it is, the next one from the same group comes up, so you can place them one after another. <b>Skip</b> or <b>Stop</b> at any time.</p>
      <div class="pick-list place-pick">${ordered.map(([g, ds]) => `
        ${many ? `<p class="pick-group">${esc(g)} <span class="muted">(${ds.length})</span></p>` : ''}
        ${ds.map((d) => `<label class="pick"><input type="radio" name="door" value="${d.id}">
          <span><b>${esc(d.pinNo + (d.ref ? ' · ' + d.ref : ''))}</b><small>${esc([d.location, d.doorType].filter(Boolean).join(' · '))}</small></span></label>`).join('')}`).join('')}</div>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Start placing', value: true, kind: 'primary' }],
    pickOnTap: 'door',
  });
  if (r.value !== true) return;
  const d = list.find((x) => x.id === r.data?.door);
  if (!d) return toast('Pick a door to start with', 'error');
  const group = groups.get(sourcePlanOf(d) || 'Not linked to a drawing');
  // the rest of its group first, then everything else still waiting
  const inGroup = [...group.slice(group.indexOf(d) + 1), ...group.slice(0, group.indexOf(d))];
  const rest = [...inGroup, ...ordered.flatMap(([, ds]) => ds).filter((x) => x !== d && !inGroup.includes(x))].map((x) => x.id);
  startPlacing(d, rest);
}

// From a door record: choose the drawing (if more than one) and place it
async function placeDoor(door) {
  const project = await db.get('projects', door.projectId);
  const allPlans = await db.projectPlans(door.projectId);
  const plans = plansIn(allPlans, door.collection || '');
  const choices = plans.length ? plans : allPlans;
  if (!choices.length) return toast('Upload a drawing first, then place the door on it.', 'error');
  let planId = choices[0].id;
  if (choices.length > 1) {
    const r = await dialog({
      title: 'Which drawing?',
      body: `<label class="field"><span>Drawing</span><select name="plan" id="place-plan">${choices.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Open drawing', value: true, kind: 'primary' }],
    });
    if (r.value !== true) return;
    planId = r.data.plan;
  }
  if (project) state.coll = choices.find((p) => p.id === planId)?.collection || '';
  go({ view: 'plan', projectId: door.projectId, planId, placeDoor: door.id }, { replace: true });
}

// ---------- Import doors from Excel ----------
async function importDoors(project, file, coll) {
  const b = busy('Reading spreadsheet…');
  let parsed;
  try {
    parsed = await parseDoorFile(file);
    b.done();
  } catch (e) {
    b.done();
    return toast(e.message, 'error');
  }
  const existing = await db.projectDoors(project.id);
  const have = new Set(existing.filter((d) => (d.planId ? true : (d.collection || '') === coll) && d.ref).map((d) => d.ref.trim().toLowerCase()));
  const fresh = parsed.doors.filter((d) => !d.ref || !have.has(d.ref.trim().toLowerCase()));
  const dupes = parsed.doors.length - fresh.length;
  const r = await dialog({
    title: 'Import doors',
    body: `<p><b>${parsed.doors.length}</b> door${parsed.doors.length === 1 ? '' : 's'} found on sheet "${esc(parsed.sheet)}"${dupes ? `; <b>${dupes}</b> already on this site (same door ref) will be skipped` : ''}.</p>
      <p class="muted small">Columns used:</p>
      <ul class="sheet-list small">${parsed.columns.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <p class="muted small">Imported doors get pin numbers and appear in the door list as "Not on a drawing". Open a door and tap <b>Place on drawing</b>, or use <b>Place</b> on a drawing, to pin them.</p>`,
    buttons: [{ label: 'Cancel', value: false }, { label: `Import ${fresh.length} door${fresh.length === 1 ? '' : 's'}`, value: true, kind: 'primary' }],
  });
  if (r.value !== true || !fresh.length) return;
  const bz = busy('Importing doors…');
  const zones = [...(project.zones || [])];
  for (const row of fresh) {
    const pinNo = await db.nextPinNo(project.id);
    const location = [row.floor, row.location].filter(Boolean).join(' · ');
    await saveDoor({
      id: db.uid(), projectId: project.id, planId: null, collection: coll, pinNo, x: null, y: null,
      ref: row.ref, location, doorType: matchListValue(row.doorType, lists.doorTypes || []), leaf: matchListValue(row.leaf, LEAF_CONFIGS.filter(Boolean)),
      zoneNo: row.zoneNo.replace(/^zone\s*/i, ''), zoneName: row.zoneName, risk: matchListValue(row.risk, lists.risks || DEFAULT_RISKS), category: matchListValue(row.category, lists.categories || DEFAULT_CATEGORIES),
      status: 'not_inspected', defects: [], actions: [], checks: {}, materials: [], notes: row.notes, inspectedOn: '', inspectedBy: '',
    }, [`Imported from ${file.name}`]);
    const no = row.zoneNo.replace(/^zone\s*/i, '');
    if (no && row.zoneName && !zones.some((z) => String(z.no) === no)) zones.push({ no, name: row.zoneName });
  }
  const p = await db.get('projects', project.id);
  zones.sort((a, b) => String(a.no).localeCompare(String(b.no), undefined, { numeric: true }));
  await db.put('projects', { ...p, zones });
  bz.done();
  toast(`${fresh.length} door${fresh.length === 1 ? '' : 's'} imported`);
  refresh();
}

// ---------- Markup tools ----------
let curPlan = null;
const mk = { on: false, tool: 'line', color: MK_COLORS[0], selected: null, draft: null, drag: null, size: 'M', lw: 'M', sym: 'fr30', symSize: 'M' };
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const P = (p) => [clamp01(p.x), clamp01(p.y)];

function drawMarkups() {
  if (!viewer || !curPlan) return;
  let list = curPlan.markups || [];
  if (mk.drag && mk.drag.id !== '__draft') list = list.map((m) => (m.id === mk.drag.id ? { ...m, pts: mk.drag.pts } : m));
  // end points you can drag: every measure line while measuring (or selecting), and the line just drawn
  const handles = [];
  // and corners of walls, areas and boxes: every one of the tool in use, or the one selected (owner, 3 Dec 2026)
  const DRAG = ['measure', 'walk', 'area', 'rect', 'symbol'];
  if (mk.on) {
    for (const m of list) if (DRAG.includes(m.type) && (m.type === mk.tool || m.id === mk.selected)) handles.push({ id: m.id, pts: m.pts, color: m.color });
    // (a symbol has one point: its ring moves it)
    if (mk.draft?.type === 'measure' && mk.draft.pts.length === 2) handles.push({ id: '__draft', pts: mk.draft.pts, color: mk.draft.color });
  }
  renderSvg(viewer.markLayer, curPlan, list, mk.selected, mk.draft, { k: 1 / (viewer.s || 1), handles });
}

// Magnifier above the finger while drawing or moving a measure point (the finger hides the drawing underneath)
function showLoupe(pt) {
  const host = viewer?.el;
  if (!host || !viewer.url) return;
  let lp = host.querySelector('.mk-loupe');
  if (!lp) {
    lp = document.createElement('div');
    lp.className = 'mk-loupe';
    lp.innerHTML = '<div class="lp-stage"><img alt=""><svg class="lp-mk" preserveAspectRatio="none"></svg></div><i class="lp-x"></i>';
    host.append(lp);
  }
  const img = lp.querySelector('img');
  if (img.getAttribute('src') !== viewer.url) img.src = viewer.url;
  const st = lp.querySelector('.lp-stage');
  st.style.width = viewer.w + 'px';
  st.style.height = viewer.h + 'px';
  const svg = lp.querySelector('svg');
  svg.setAttribute('viewBox', `0 0 ${viewer.w} ${viewer.h}`);
  svg.innerHTML = viewer.markLayer.innerHTML;
  const R = 65; // half the loupe size
  const L = Math.min(viewer.s * 3, viewer.maxScale * 1.5); // 3 × the current zoom
  st.style.transform = `translate(${R - pt[0] * viewer.w * L}px, ${R - pt[1] * viewer.h * L}px) scale(${L})`;
  const sp = viewer.toScreen(pt[0], pt[1]);
  const box = host.getBoundingClientRect();
  let top = sp.y - 2 * R - 70;
  if (top < 6) top = sp.y + 60;
  const left = Math.max(6, Math.min(box.width - 2 * R - 6, sp.x - R));
  lp.style.transform = `translate(${left}px, ${top}px)`;
  lp.hidden = false;
}
function hideLoupe() {
  const lp = viewer?.el?.querySelector('.mk-loupe');
  if (lp) lp.hidden = true;
}
const mkBusy = (on) => $('#mk-panel')?.classList.toggle('is-busy', on);

async function savePlanMarkups(patch, label = 'Markup changed') {
  if (!undoing) {
    const prev = { markups: curPlan.markups || [], scale: curPlan.scale ?? null };
    pushUndo(label, () => savePlanMarkups(prev));
  }
  curPlan = await db.put('plans', { ...curPlan, ...patch });
  drawMarkups();
}

async function addMarkup(m) {
  const name = { line: 'Line', arrow: 'Arrow', pen: 'Pen drawing', text: 'Text bubble', rect: 'Shaded box', area: 'Shaded area', measure: 'Measurement', symbol: symOf(m.sym).label }[m.type] || 'Markup';
  await savePlanMarkups({ markups: [...(curPlan.markups || []), { id: db.uid(), createdAt: new Date().toISOString(), color: mk.color, lw: mk.lw, ...m }] }, `${name} added`);
}

// ---------- Undo on the drawing ----------
// Steps back through pins added, moved, placed or deleted and markup changes
// made on this drawing (cleared when you leave the drawing).
const undoStack = [];
let undoing = false;

function pushUndo(label, run) {
  if (undoing) return;
  undoStack.push({ label, run });
  if (undoStack.length > 60) undoStack.shift();
  updateUndoBtn();
}

function updateUndoBtn() {
  const b = $('#plan-undo');
  if (!b) return;
  b.disabled = !undoStack.length;
  b.title = undoStack.length ? `Undo: ${undoStack[undoStack.length - 1].label}` : 'Nothing to undo';
}

async function doUndo() {
  const u = undoStack.pop();
  if (!u) return toast('Nothing to undo');
  undoing = true;
  try {
    await u.run();
  } finally {
    undoing = false;
  }
  if (curPlan) curPlan = (await db.get('plans', curPlan.id)) || curPlan;
  mk.selected = null;
  drawMarkups();
  await refreshPins();
  updatePlaceButton();
  if (mk.on) drawMarkupPanel();
  updateUndoBtn();
  toast(`Undone: ${u.label}`);
}

// ---------- Select several pins and change them together ----------
const picked = new Set();
let selecting = false;

function setSelecting(on) {
  selecting = on;
  if (on) {
    setMode(null);
    if (mk.on) setMarkup(false);
  } else picked.clear();
  $('.plan-toolbar').hidden = on;
  viewer.drawHandler = on ? boxHandler : null;
  drawSelectBar();
  refreshPins();
}

async function visiblePins() {
  return (await db.byIndex('doors', 'planId', state.planId)).filter(pinMatches);
}

function drawSelectBar() {
  const banner = $('#banner');
  if (!banner) return;
  if (!selecting) {
    banner.hidden = true;
    $('#sel-panel')?.remove();
    return;
  }
  banner.hidden = false;
  banner.innerHTML = `<span>${picked.size ? `${picked.size} selected` : 'Drag a box over pins, or tap pins'}</span>`;
  let panel = $('#sel-panel');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'sel-panel';
    panel.className = 'sel-panel';
    $('.plan-screen').append(panel);
  }
  panel.innerHTML = `
    <button class="btn" id="sel-all">All${planFilter.cats.length || planFilter.statuses.length ? ' shown' : ''}</button>
    <button class="btn" id="sel-none" ${picked.size ? '' : 'disabled'}>Clear</button>
    <button class="btn primary" id="sel-edit" ${picked.size ? '' : 'disabled'}>${icon('pencil')} Edit ${picked.size || ''}</button>
    <button class="btn ghost" id="sel-done">Done</button>`;
  $('#sel-all').onclick = async () => {
    for (const d of await visiblePins()) picked.add(d.id);
    drawSelectBar();
    refreshPins();
  };
  $('#sel-none').onclick = () => {
    picked.clear();
    drawSelectBar();
    refreshPins();
  };
  $('#sel-done').onclick = () => setSelecting(false);
  $('#sel-edit').onclick = bulkEdit;
}

// drag a box to select the pins inside it; a tap toggles one pin
const boxHandler = {
  start: null,
  down(p, target) {
    this.start = p;
    this.target = target?.closest?.('.pin')?.dataset.id || null;
    this.moved = false;
  },
  move(p) {
    const a = this.start;
    if (!a) return;
    const dx = Math.abs(p.x - a.x) * viewer.w * viewer.s;
    const dy = Math.abs(p.y - a.y) * viewer.h * viewer.s;
    if (dx + dy > 10) this.moved = true;
    if (!this.moved) return;
    const box = viewer.selBox;
    box.hidden = false;
    box.style.left = Math.min(a.x, p.x) * 100 + '%';
    box.style.top = Math.min(a.y, p.y) * 100 + '%';
    box.style.width = Math.abs(p.x - a.x) * 100 + '%';
    box.style.height = Math.abs(p.y - a.y) * 100 + '%';
  },
  async up(p) {
    const a = this.start;
    this.start = null;
    viewer.selBox.hidden = true;
    if (!a) return;
    if (!this.moved) {
      if (this.target) picked.has(this.target) ? picked.delete(this.target) : picked.add(this.target);
    } else {
      const [x1, x2] = [Math.min(a.x, p.x), Math.max(a.x, p.x)];
      const [y1, y2] = [Math.min(a.y, p.y), Math.max(a.y, p.y)];
      for (const d of await visiblePins()) if (d.x >= x1 && d.x <= x2 && d.y >= y1 && d.y <= y2) picked.add(d.id);
    }
    drawSelectBar();
    refreshPins();
  },
  cancel() {
    this.start = null;
    viewer.selBox.hidden = true;
  },
};

const KEEP = '__keep';
async function bulkEdit() {
  const ids = [...picked];
  if (!ids.length) return;
  const keepOpt = `<option value="${KEEP}" selected>— leave unchanged —</option>`;
  const opts = (list, blankLabel) => keepOpt + (blankLabel != null ? `<option value="">${esc(blankLabel)}</option>` : '') + list.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
  const r = await dialog({
    title: `Change ${ids.length} door${ids.length === 1 ? '' : 's'}`,
    body: `
      <p class="muted small">Only what you change here is updated. Everything else on each door (defects, photos, checklist, history) stays as it is.</p>
      <div class="grid2">
        <label class="field"><span>Category</span><select name="category" id="b-cat">${opts(lists.categories || DEFAULT_CATEGORIES, 'No category')}</select></label>
        <label class="field"><span>${esc(kitOf(kindNow).item)} type</span><select name="doorType" id="b-type">${opts(kt(), 'No type')}</select></label>
        <label class="field"><span>Leaf / swing</span><select name="leaf" id="b-leaf">${opts(LEAF_CONFIGS.filter(Boolean), 'Not set')}</select></label>
        <label class="field"><span>Status</span><select name="status" id="b-status">${keepOpt}${STATUSES.map((s) => `<option value="${s.id}">${esc(s.label)}</option>`).join('')}</select></label>
        <label class="field"><span>Risk rating</span><select name="risk" id="b-risk">${opts(lists.risks || DEFAULT_RISKS, NO_RISK)}</select></label>
        <label class="field"><span>Inspected by</span><input name="inspectedBy" id="b-by" placeholder="leave unchanged"></label>
        <label class="field"><span>Fire alarm zone no.</span><input name="zoneNo" id="b-zone" placeholder="leave unchanged"></label>
        <label class="field"><span>Fire alarm zone name</span><input name="zoneName" id="b-zname" placeholder="leave unchanged (fills from zone list)"></label>
        <label class="field"><span>Next inspection due</span><input type="date" name="nextDue" id="b-due"></label>
      </div>
      <fieldset class="scheme-set">
        <legend>New inspection</legend>
        <label class="field"><span>Start a new inspection on this date (optional)</span><input type="date" name="newInsp" id="b-new"></label>
        <small class="muted">Each door's current inspection is kept in its history with its photos, and its details carry forward to the new date.</small>
      </fieldset>`,
    buttons: [{ label: 'Cancel', value: false }, { label: `Update ${ids.length} door${ids.length === 1 ? '' : 's'}`, value: true, kind: 'primary' }],
    onOpen: (form) => {
      // a zone number from the project's zone list fills the name
      $('#b-zone', form).addEventListener('change', async (e) => {
        const p = await db.get('projects', state.projectId);
        const z = (p?.zones || []).find((x) => String(x.no) === e.target.value.trim());
        if (z && !$('#b-zname', form).value) $('#b-zname', form).value = z.name;
      });
    },
  });
  if (r.value !== true) return;
  const d = r.data;
  const patch = {};
  for (const k of ['category', 'doorType', 'leaf', 'status', 'risk']) if (d[k] !== KEEP) patch[k] = d[k];
  for (const k of ['inspectedBy', 'zoneNo', 'zoneName', 'nextDue']) if ((d[k] || '').trim()) patch[k] = d[k].trim();
  const newInsp = d.newInsp || '';
  if (!Object.keys(patch).length && !newInsp) return toast('Nothing was changed.');
  const b = busy(`Updating ${ids.length} doors…`);
  const before = [];
  try {
    for (const id of ids) {
      const cur = await db.get('doors', id);
      if (!cur) continue;
      before.push(cur);
      let next = { ...cur, ...patch };
      if (patch.status && patch.status !== 'not_inspected' && !cur.inspectedOn && !newInsp) next.inspectedOn = today();
      if (newInsp) {
        // keep the current inspection in history; carry everything forward
        next = { ...next, history: [snapshotOf(cur), ...(cur.history || [])], inspectedOn: newInsp };
        await tagPhotosForSnapshot(cur.id, cur.inspectedOn || '');
      }
      await saveDoor(next, [`Changed with ${ids.length - 1} other door${ids.length === 2 ? '' : 's'} (bulk edit)`]);
    }
  } finally {
    b.done();
  }
  pushUndo(`Bulk change to ${before.length} doors`, async () => {
    for (const prev of before) await saveDoor(prev, ['Bulk change undone']);
  });
  toast(`${before.length} door${before.length === 1 ? '' : 's'} updated`);
  await refreshPins();
}

// ---------- Filter pins on the drawing ----------
const planFilter = { cats: [], statuses: [] }; // kept while moving between drawings
const pinMatches = (d) =>
  (!planFilter.cats.length || planFilter.cats.includes(d.category || '')) &&
  (!planFilter.statuses.length || planFilter.statuses.includes(d.status || 'not_inspected'));

async function pickPlanFilter() {
  const all = await db.byIndex('doors', 'planId', state.planId);
  const cats = [...new Set([...(lists.categories || []), ...all.map((d) => d.category || '')])].sort((a, b) => (a === '') - (b === '') || 0);
  const count = (fn) => all.filter(fn).length;
  const r = await dialog({
    title: 'Show pins',
    body: `
      <div class="rf-group"><span class="rf-label">Category</span>
        <div class="pick-list compact">${cats.map((c, i) => `<label class="pick"><input type="checkbox" name="c${i}" value="${esc(c)}" ${planFilter.cats.includes(c) ? 'checked' : ''}><span><b>${esc(c || 'No category')}</b><small>${count((d) => (d.category || '') === c)} on this drawing</small></span></label>`).join('')}</div></div>
      <div class="rf-group"><span class="rf-label">Status</span>
        <div class="pick-list compact">${statusesInUse(all).map((st) => `<label class="pick"><input type="checkbox" name="s_${st.id}" value="${st.id}" ${planFilter.statuses.includes(st.id) ? 'checked' : ''}><span><b>${esc(st.label)}</b><small>${count((d) => (d.status || 'not_inspected') === st.id)} on this drawing</small></span></label>`).join('')}</div></div>
      <p class="muted small">Nothing ticked shows every pin. The filter stays on as you move between drawings.</p>`,
    buttons: [{ label: 'Show all', value: 'clear' }, { label: 'Apply', value: true, kind: 'primary' }],
  });
  if (r.value === 'clear') {
    planFilter.cats = [];
    planFilter.statuses = [];
  } else if (r.value === true) {
    planFilter.cats = Object.entries(r.data).filter(([k]) => /^c\d+$/.test(k)).map(([, v]) => v);
    planFilter.statuses = Object.entries(r.data).filter(([k]) => k.startsWith('s_')).map(([, v]) => v);
  } else return;
  await refreshPins();
}

const TOOL_HINT = {
  select: 'Tap a markup to change its colour, edit or delete it',
  line: 'Drag to draw a line',
  arrow: 'Drag from the start to the point of the arrow',
  pen: 'Draw freehand with one finger',
  text: 'Tap to place a text bubble, or drag from the item to where the bubble goes',
  rect: 'Drag to shade a box',
  area: 'Tap each corner of the area, then tap the first corner or Finish',
  measure: 'First line sets the scale: drag along something you know the length of',
  walk: 'Tap each corner along the walls; each length and the running total show. Tap the last corner again or Finish',
  symbol: 'Pick a symbol, then tap the drawing to place it. Drag its ring to move it',
};
// small picture of a fire safety symbol for the markup panel (same shapes as markup.js draws)
function symIconSvg(x) {
  const r = 9;
  const sh = x.shape === 'circle' ? `<circle r="${r}" fill="#fff" stroke="currentColor" stroke-width="1.8"/>` : x.shape === 'square' ? `<rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" fill="#fff" stroke="currentColor" stroke-width="1.8"/>` : `<rect x="${-r * 1.4}" y="${-r * 0.55}" width="${2.8 * r}" height="${1.1 * r}" fill="#fff" stroke="currentColor" stroke-width="1.8"/>`;
  const d = x.diag ? `<line x1="${-r}" y1="${r}" x2="${r}" y2="${-r}" stroke="currentColor" stroke-width="1.2"/>` : '';
  const q = r * 0.7;
  const c = x.cross ? `<path d="M${-q} ${-q}L${q} ${q}M${-q} ${q}L${q} ${-q}" stroke="currentColor" stroke-width="1.6"/>` : '';
  const fs = x.text ? (x.text.length > 1 ? 7.5 : 10) : 0;
  const t = x.text ? `<text y="${fs * 0.36}" font-size="${fs}" text-anchor="middle" fill="currentColor" font-family="Helvetica, Arial, sans-serif" font-weight="800">${esc(x.text)}</text>` : '';
  return sh + d + c + t;
}

function setMarkup(on) {
  mk.on = on;
  mk.selected = null;
  mk.draft = null;
  if (on) setMode(null);
  $('.plan-toolbar').hidden = on;
  $('#mk-panel').hidden = !on;
  viewer.markLayer.classList.toggle('is-editing', on);
  viewer.el.classList.toggle('mk-on', on); // pins fade so the drawing underneath can be seen
  if (!on) { hideLoupe(); $('#banner')?.classList.remove('mk-hint', 'mk-scalebar'); }
  viewer.drawHandler = on ? markupHandler : null;
  drawMarkups();
  if (on) drawMarkupPanel();
  const banner = $('#banner');
  if (!on && banner) banner.hidden = true;
}

function drawMarkupPanel() {
  const panel = $('#mk-panel');
  const sel = (curPlan.markups || []).find((m) => m.id === mk.selected);
  const icons = { select: 'cursor', line: 'lineTool', arrow: 'arrowTool', pen: 'penTool', text: 'textTool', rect: 'box', area: 'areaTool', measure: 'ruler', walk: 'ruler', symbol: 'shield' };
  let context = '';
  if (sel) {
    context = `<div class="mk-row mk-ctx"><span>Selected ${esc(TOOLS.find((t) => t.id === (sel.type === 'measure' ? 'measure' : sel.type))?.label || '')}</span>
      ${sel.type === 'text' ? '<button class="btn sm" id="mk-edit">Edit text</button>' : ''}
      ${sel.type === 'symbol' ? `<span class="muted mk-symlbl">${esc(symOf(sel.sym).label)}</span>${Object.keys(SYM_SIZES).map((k) => `<button class="btn sm mk-ssize ${(sel.size || 'M') === k ? 'is-on' : ''}" data-s="${k}">${k}</button>`).join('')}` : ''}
      ${sel.type === 'measure' && sel.guide ? '<button class="btn sm" id="mk-rescale">Change scale</button>' : ''}
      ${['area', 'rect', 'walk', 'measure'].includes(sel.type) ? `<button class="btn sm" id="mk-name">${sel.name ? 'Rename' : 'Name'}</button>` : ''}
      <button class="btn sm danger-text" id="mk-del">${icon('trash')} Delete</button></div>`;
  } else if (mk.tool === 'area' && mk.draft?.pts?.length) {
    context = `<div class="mk-row mk-ctx"><span>${mk.draft.pts.length} corner${mk.draft.pts.length > 1 ? 's' : ''}</span>
      <button class="btn sm" id="mk-area-done" ${mk.draft.pts.length < 3 ? 'disabled' : ''}>Finish area</button></div>`;
  } else if (mk.tool === 'walk' && mk.draft?.pts?.length) {
    context = `<div class="mk-row mk-ctx"><span>${mk.draft.pts.length} corner${mk.draft.pts.length > 1 ? 's' : ''}${curPlan.scale && mk.draft.pts.length > 1 ? ' · ' + esc(measureText(curPlan, mk.draft)) : ''}</span>
      <button class="btn sm" id="mk-walk-done" ${mk.draft.pts.length < 2 ? 'disabled' : ''}>Finish</button></div>`;
  } else if (mk.tool === 'walk') {
    context = curPlan.scale ? '' : '<div class="mk-row mk-ctx"><span>Set the scale first: Measure, then drag along something you know the length of</span></div>';
  } else if (mk.tool === 'measure') {
    context = curPlan.scale ? `<div class="mk-row mk-ctx"><span>Scale set from the guide line</span><button class="btn sm" id="mk-rescale">Reset scale</button></div>` : '';
  } else if (mk.tool === 'symbol') {
    const cnt = Object.fromEntries(symbolRows(curPlan).map((r) => [r.id, r.count]));
    context = `<div class="mk-row mk-ctx mk-syms">${SYMBOLS.map((x) => `<button type="button" class="mk-sym ${mk.sym === x.id ? 'is-on' : ''}" data-sym="${x.id}" title="${esc(x.label)}" aria-label="${esc(x.label)}"><svg viewBox="-14 -14 28 28" aria-hidden="true">${symIconSvg(x)}</svg><small>${cnt[x.id] || ''}</small></button>`).join('')}</div>
      <div class="mk-row mk-ctx"><span class="mk-symlbl">${esc(symOf(mk.sym).label)}</span>${Object.keys(SYM_SIZES).map((k) => `<button class="btn sm mk-ssize ${mk.symSize === k ? 'is-on' : ''}" data-s="${k}">${k}</button>`).join('')}</div>`;
  } else if (mk.tool === 'text') {
    context = `<div class="mk-row mk-ctx"><span>Text size</span>${Object.keys(TEXT_SIZES).map((k) => `<button class="btn sm mk-size ${mk.size === k ? 'is-on' : ''}" data-s="${k}">${k}</button>`).join('')}</div>`;
  }
  panel.innerHTML = `
    ${context}
    <div class="mk-row mk-tools" role="toolbar" aria-label="Markup tools">
      ${TOOLS.map((t) => `<button class="mk-tool ${mk.tool === t.id ? 'is-on' : ''}" data-t="${t.id}" aria-pressed="${mk.tool === t.id}">${icon(icons[t.id])}<span>${t.label}</span></button>`).join('')}
    </div>
    <div class="mk-row">
      <span class="mk-colors">${MK_COLORS.map((c) => `<button class="mk-color ${mk.color === c ? 'is-on' : ''}" data-c="${c}" style="--c:${c}" aria-label="Colour"></button>`).join('')}</span>
      <button type="button" class="mk-lw" id="mk-lw" data-w="${mk.lw}" aria-label="Line thickness: ${LINE_W[mk.lw].label}: tap to change" title="Line thickness: ${LINE_W[mk.lw].label}"><svg viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="12" x2="20" y2="12" stroke="currentColor" stroke-linecap="round" stroke-width="${LINE_W[mk.lw].icon}"/></svg><small>${LINE_W[mk.lw].label}</small></button>
      <button class="icon-btn" id="mk-undo" aria-label="Undo">${icon('undo')}</button>
      <button class="btn primary sm" id="mk-done">Done</button>
    </div>`;
  $('.mk-tool.is-on', panel)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const banner = $('#banner');
  if (!banner.classList.contains('mk-scalebar')) {
    banner.hidden = false;
    banner.classList.add('mk-hint');
    banner.innerHTML = `<span>${esc(mk.tool === 'measure' && curPlan.scale ? 'Drag to measure. Move a line by its end points' : TOOL_HINT[mk.tool])}</span>`;
  }
  $$('.mk-tool', panel).forEach((b) => (b.onclick = () => {
    mk.tool = b.dataset.t;
    mk.selected = null;
    mk.draft = null;
    drawMarkups();
    drawMarkupPanel();
  }));
  $$('.mk-color', panel).forEach((b) => (b.onclick = async () => {
    mk.color = b.dataset.c;
    if (sel) await savePlanMarkups({ markups: curPlan.markups.map((m) => (m.id === sel.id ? { ...m, color: mk.color } : m)) }, 'Colour changed');
    drawMarkupPanel();
  }));
  $$('.mk-size', panel).forEach((b) => (b.onclick = () => { mk.size = b.dataset.s; drawMarkupPanel(); }));
  $$('.mk-sym', panel).forEach((b) => (b.onclick = () => { mk.sym = b.dataset.sym; drawMarkupPanel(); }));
  $$('.mk-ssize', panel).forEach((b) => (b.onclick = async () => {
    mk.symSize = b.dataset.s;
    if (sel?.type === 'symbol') await savePlanMarkups({ markups: curPlan.markups.map((m) => (m.id === sel.id ? { ...m, size: mk.symSize } : m)) }, 'Size changed');
    drawMarkupPanel();
  }));
  $('#mk-lw', panel).onclick = async () => {
    const order = Object.keys(LINE_W);
    mk.lw = order[(order.indexOf(mk.lw) + 1) % order.length];
    if (sel) await savePlanMarkups({ markups: curPlan.markups.map((m) => (m.id === sel.id ? { ...m, lw: mk.lw } : m)) }, `Line ${LINE_W[mk.lw].label.toLowerCase()}`);
    else toast(`Line thickness: ${LINE_W[mk.lw].label}`);
    drawMarkupPanel();
  };
  $('#mk-done').onclick = () => setMarkup(false);
  $('#mk-undo').onclick = async () => {
    if (mk.draft?.pts?.length) {
      // still tapping the corners of an area: remove the last corner
      mk.draft.pts.pop();
      if (!mk.draft.pts.length) mk.draft = null;
      drawMarkups();
      return drawMarkupPanel();
    }
    await doUndo();
  };
  $('#mk-del')?.addEventListener('click', async () => {
    await savePlanMarkups({ markups: curPlan.markups.filter((m) => m.id !== sel.id), ...(sel.guide ? { scale: null } : {}) }, 'Markup deleted');
    mk.selected = null;
    drawMarkupPanel();
  });
  $('#mk-edit')?.addEventListener('click', async () => {
    const t = await askText(sel.text, sel.size);
    if (t) await savePlanMarkups({ markups: curPlan.markups.map((m) => (m.id === sel.id ? { ...m, text: t.text, size: t.size } : m)) });
    drawMarkupPanel();
  });
  $('#mk-rescale')?.addEventListener('click', async () => {
    const guide = (curPlan.markups || []).find((m) => m.guide);
    if (guide && sel?.id === guide.id) {
      const metres = await scaleBar(guide.pts, guideReal(guide));
      const px = lineLengthPx(curPlan, guide.pts[0], guide.pts[1]);
      if (metres && px) await savePlanMarkups({ scale: metres / px, markups: curPlan.markups.map((m) => (m.id === guide.id ? { ...m, realM: metres } : m)) }, 'Scale changed');
    } else {
      await savePlanMarkups({ scale: null, markups: (curPlan.markups || []).map((m) => ({ ...m, guide: false })) });
      toast('Scale cleared. Your next measure line sets it again.');
    }
    drawMarkupPanel();
  });
  $('#mk-area-done')?.addEventListener('click', finishArea);
  $('#mk-name')?.addEventListener('click', async () => {
    const n = await askMkName(sel.name || '', sel.type);
    if (n !== null) await savePlanMarkups({ markups: curPlan.markups.map((m) => (m.id === sel.id ? { ...m, name: n } : m)) }, n ? 'Named ' + n : 'Name removed');
    drawMarkupPanel();
  });
  $('#mk-walk-done')?.addEventListener('click', finishWalk);
}

// an optional name for an area / walls / measure line (e.g. "Corridor ceiling"), shown with its size and in the report
async function askMkName(name = '', type = 'area') {
  const r = await dialog({
    title: name ? 'Rename' : `Name this ${type === 'walk' ? 'wall run' : type === 'measure' ? 'measurement' : 'area'}`,
    body: `<label class="field"><span>Name (optional)</span><input name="name" id="mk-nm" value="${esc(name)}" placeholder="e.g. Corridor ceiling" autocomplete="off"></label>
      <p class="small muted">Shown beside its size on the drawing and in the report's list of areas and measurements.</p>`,
    buttons: [{ label: name ? 'Cancel' : 'Skip', value: false }, { label: 'Save', value: true, kind: 'primary' }],
    onOpen: () => setTimeout(() => $('#mk-nm')?.focus(), 50),
  });
  if (r.value !== true) return name ? null : '';
  return String(r.data.name || '').trim();
}
async function finishWalk() {
  const pts = mk.draft?.pts || [];
  mk.draft = null;
  drawMarkups();
  if (pts.length >= 2) { const name = curPlan.scale ? await askMkName('', 'walk') : ''; await addMarkup({ type: 'walk', pts, ...(name ? { name } : {}) }); }
  drawMarkups();
  drawMarkupPanel();
}

async function finishArea() {
  const pts = mk.draft?.pts || [];
  mk.draft = null;
  drawMarkups();
  if (pts.length >= 3) { const name = curPlan.scale ? await askMkName('', 'area') : ''; await addMarkup({ type: 'area', pts, ...(name ? { name } : {}) }); }
  drawMarkups();
  drawMarkupPanel();
}

async function askText(text = '', size = mk.size) {
  const r = await dialog({
    title: 'Text bubble',
    body: `<label class="field"><span>Text</span><textarea name="text" id="mk-text" rows="3" required placeholder="e.g. Fire stopping required above door">${esc(text)}</textarea></label>
      <label class="field"><span>Size</span><select name="size" id="mk-tsize">${Object.keys(TEXT_SIZES).map((k) => `<option ${k === size ? 'selected' : ''}>${k}</option>`).join('')}</select></label>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Save', value: true, kind: 'primary' }],
  });
  if (r.value !== true || !r.data.text.trim()) return null;
  mk.size = r.data.size;
  return { text: r.data.text.trim(), size: r.data.size };
}

// Slim bar at the top of the drawing (owner, 3 Dec 2026: the pop-up covered the line): the line and its end points stay in
// view and can still be moved while the real length is typed. Resolves to metres, or null when cancelled.
function scaleBar(pts, current = null) {
  // bring the line into the top half of the screen, above the phone's keyboard
  const box = viewer.el.getBoundingClientRect();
  const mid = viewer.toScreen((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
  if (mid.y > box.height * 0.42) { viewer.ty -= mid.y - box.height * 0.3; viewer._apply(); }
  mk.asking = true;
  return new Promise((resolve) => {
    const banner = $('#banner');
    banner.hidden = false;
    banner.classList.add('mk-scalebar');
    banner.innerHTML = `<form class="sb-form" autocomplete="off"><span class="sb-lbl">Real length</span>
      <input id="sb-len" type="number" inputmode="decimal" min="0" step="any" placeholder="e.g. 926" value="${current ? esc(String(Math.round(current * 1000))) : ''}" aria-label="Real length">
      <select id="sb-unit" aria-label="Unit"><option value="mm">mm</option><option value="m">m</option></select>
      <button type="submit" class="btn primary sm">Set</button><button type="button" class="btn sm" id="sb-x" aria-label="Cancel">${icon('close')}</button></form>
      <small class="sb-tip">Move the end points onto a door opening, grid line or printed dimension first</small>`;
    const done = (v) => {
      mk.asking = false;
      banner.classList.remove('mk-scalebar');
      drawMarkupPanel(); // puts the normal hint back
      resolve(v);
    };
    const f = banner.querySelector('form');
    f.onsubmit = (e) => {
      e.preventDefault();
      const len = Number($('#sb-len').value);
      if (!(len > 0)) return $('#sb-len').focus();
      $('#sb-len').blur();
      done($('#sb-unit').value === 'mm' ? len / 1000 : len);
    };
    $('#sb-x').onclick = () => done(null);
    setTimeout(() => $('#sb-len')?.focus(), 250);
  });
}

async function askScale(pts) {
  const px = lineLengthPx(curPlan, pts[0], pts[1]);
  const r = await dialog({
    title: 'Set the scale',
    body: `<p>How long is this line in real life? Every measurement on this drawing is worked out from it.</p>
      <div class="grid2">
        <label class="field"><span>Length</span><input name="len" id="mk-len" type="number" inputmode="decimal" min="0" step="any" required placeholder="e.g. 926"></label>
        <label class="field"><span>Unit</span><select name="unit" id="mk-unit"><option value="mm">mm</option><option value="m">m</option></select></label>
      </div>
      <p class="muted small">Tip: draw along a door opening, a grid line or a printed dimension for an accurate scale.</p>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Set scale', value: true, kind: 'primary' }],
  });
  const len = Number(r.data?.len);
  if (r.value !== true || !(len > 0) || !px) return null;
  const metres = r.data.unit === 'mm' ? len / 1000 : len;
  toast(`Scale set: this line is ${fmtLength(metres)}`);
  return metres / px;
}

// one-finger gestures while Markup is on (two fingers still zoom and pan)
const markupHandler = {
  down(p, target) {
    const pt = P(p);
    // grab an end point of a measure line and move it (the point moves with the finger, from where it was grabbed)
    const end = target?.closest?.('[data-end-id]');
    if (end) {
      const id = end.dataset.endId;
      const i = Number(end.dataset.end);
      const m = id === '__draft' ? mk.draft : (curPlan.markups || []).find((x) => x.id === id);
      if (m) {
        mk.drag = { id, i, pts: m.pts.map((q) => [...q]), start: pt, from: [...m.pts[i]] };
        mkBusy(true);
        showLoupe(m.pts[i]);
        return;
      }
    }
    if (mk.asking) return; // the scale bar is open: only the end points of that line move
    if (mk.tool === 'select') {
      const id = target?.closest?.('[data-mk]')?.dataset.mk || null;
      mk.selected = id && id !== '__draft' ? id : null;
      const m = (curPlan.markups || []).find((x) => x.id === mk.selected);
      if (m) { mk.color = m.color || mk.color; mk.lw = m.lw || 'M'; }
      drawMarkups();
      drawMarkupPanel();
      return;
    }
    if (mk.tool === 'area' || mk.tool === 'walk' || mk.tool === 'symbol') return; // corners / symbols are added on lift
    mk.draft = { type: mk.tool, color: mk.color, lw: mk.lw, pts: mk.tool === 'pen' ? [pt] : [pt, pt] };
    drawMarkups();
  },
  move(p) {
    const pt = P(p);
    if (mk.drag) {
      const g = mk.drag;
      const np = [clamp01(g.from[0] + pt[0] - g.start[0]), clamp01(g.from[1] + pt[1] - g.start[1])];
      g.pts[g.i] = np;
      if (g.id === '__draft') mk.draft.pts[g.i] = np;
      drawMarkups();
      return showLoupe(np);
    }
    if (mk.asking) return;
    const d = mk.draft;
    if (d && mk.tool !== 'select' && mk.tool !== 'area' && mk.tool !== 'walk') mkBusy(true);
    if (d && mk.tool === 'measure') showLoupe(pt);
    if (!d || mk.tool === 'select' || mk.tool === 'area' || mk.tool === 'walk') return;
    if (mk.tool === 'pen') {
      const last = d.pts[d.pts.length - 1];
      if (Math.hypot((pt[0] - last[0]) * curPlan.width, (pt[1] - last[1]) * curPlan.height) * viewer.s > 3) d.pts.push(pt);
    } else d.pts[1] = pt;
    // a text bubble being dragged shows its leader line as a preview
    if (mk.tool === 'text') d.type = 'line';
    drawMarkups();
  },
  async up(p) {
    const pt = P(p);
    mkBusy(false);
    hideLoupe();
    if (mk.drag) {
      const g = mk.drag;
      mk.drag = null;
      if (g.id === '__draft') return drawMarkups();
      const m = (curPlan.markups || []).find((x) => x.id === g.id);
      if (!m) return drawMarkups();
      const patch = { markups: curPlan.markups.map((x) => (x.id === g.id ? { ...x, pts: g.pts, ...(x.guide ? { realM: guideReal(x) } : {}) } : x)) };
      // moving the guide keeps its real length, so the scale follows it
      if (m.guide && curPlan.scale) {
        const px = lineLengthPx(curPlan, g.pts[0], g.pts[1]);
        if (px) patch.scale = guideReal(m) / px;
      }
      await savePlanMarkups(patch, 'Measurement moved');
      return drawMarkupPanel();
    }
    if (mk.asking) return;
    const d = mk.draft;
    const screenLen = (a, b) => Math.hypot((b[0] - a[0]) * curPlan.width, (b[1] - a[1]) * curPlan.height) * viewer.s;
    if (mk.tool === 'select') return;
    if (mk.tool === 'symbol') {
      await addMarkup({ type: 'symbol', sym: mk.sym, size: mk.symSize, pts: [pt] });
      drawMarkups();
      return drawMarkupPanel();
    }
    if (mk.tool === 'walk') {
      if (!curPlan.scale) { toast('Set the scale first: tap Measure and drag along something you know the length of', 'error'); return; }
      const pts = mk.draft?.pts || [];
      if (pts.length >= 2 && screenLen(pts[pts.length - 1], pt) < 24) return finishWalk(); // tapped the last corner again
      mk.draft = { type: 'walk', color: mk.color, lw: mk.lw, pts: [...pts, pt] };
      drawMarkups();
      return drawMarkupPanel();
    }
    if (mk.tool === 'area') {
      const pts = mk.draft?.pts || [];
      if (pts.length >= 3 && screenLen(pts[0], pt) < 24) return finishArea(); // tapped the first corner
      mk.draft = { type: 'area', color: mk.color, lw: mk.lw, pts: [...pts, pt] };
      drawMarkups();
      return drawMarkupPanel();
    }
    mk.draft = null;
    if (!d) return drawMarkups();
    if (mk.tool === 'text') {
      const moved = screenLen(d.pts[0], pt) > 12;
      const t = await askText('', mk.size);
      if (t) await addMarkup({ type: 'text', pts: moved ? [d.pts[0], pt] : [pt], ...t });
      return drawMarkups();
    }
    if (mk.tool === 'pen') {
      if (d.pts.length > 1) await addMarkup({ type: 'pen', pts: d.pts });
      return drawMarkups();
    }
    d.pts[1] = pt;
    if (screenLen(d.pts[0], d.pts[1]) < 10) return drawMarkups(); // too short: treat as a stray tap
    if (mk.tool === 'measure' && !curPlan.scale) {
      mk.draft = d; // stays on the drawing with its end points while the real length is typed
      drawMarkups();
      const metres = await scaleBar(d.pts);
      const pts = mk.draft?.pts || d.pts; // the end points may have been moved meanwhile
      mk.draft = null;
      const px = lineLengthPx(curPlan, pts[0], pts[1]);
      if (metres && px) {
        await savePlanMarkups({ scale: metres / px });
        await addMarkup({ type: 'measure', pts, guide: true, realM: metres });
        toast(`Scale set: this line is ${fmtLength(metres)}`);
      }
      drawMarkupPanel();
      return drawMarkups();
    }
    await addMarkup({ type: mk.tool, pts: d.pts });
  },
  cancel() {
    mkBusy(false);
    hideLoupe();
    if (mk.asking && !mk.drag) return drawMarkups();
    if (mk.drag) {
      if (mk.drag.id === '__draft') mk.draft.pts[mk.drag.i] = mk.drag.from;
      mk.drag = null;
    } else if (mk.tool !== 'area' && mk.tool !== 'walk') mk.draft = null;
    drawMarkups();
  },
};
// the guide line's real length (older guides only stored the scale)
const guideReal = (m) => m.realM || (curPlan.scale ? curPlan.scale * lineLengthPx(curPlan, m.pts[0], m.pts[1]) : 0);

function setMode(m, doorId = null) {
  mode = m;
  selectedPin = m === 'move' ? doorId : null;
  if (viewer) viewer.dragPinId = m === 'move' ? doorId : null;
  const banner = $('#banner');
  const add = $('#add-door');
  if (!banner) return;
  banner.classList.remove('mk-hint', 'mk-scalebar');
  if (m === 'add') {
    banner.hidden = false;
    banner.innerHTML = `<span>Tap to add</span><button type="button" class="kind-chip kind-pick ${kcls(planKind)}" id="add-kind" aria-label="New pin type: ${esc(kitOf(planKind).name)}. Tap to change">${esc(kitOf(planKind).name)} ${icon('down')}</button><button class="btn sm" id="cancel-mode">Cancel</button>`;
    add.classList.add('is-on');
    add.innerHTML = `${icon('close')} Cancel`;
  } else if (m === 'move') {
    banner.hidden = false;
    banner.innerHTML = `<span>Drag the pin, or tap its new position</span><button class="btn sm" id="cancel-mode">Done</button>`;
  } else if (m === 'place') {
    banner.hidden = false;
    banner.innerHTML = `<span>Tap where <b>${esc(placingLabel)}</b> is${placingQueue.length ? ` <small>(${placingQueue.length} more after)</small>` : ''}</span>${placingQueue.length ? '<button class="btn sm" id="place-skip">Skip</button>' : ''}<button class="btn sm" id="cancel-mode">${placingQueue.length ? 'Stop' : 'Cancel'}</button>`;
  } else if (m === 'hint') {
    banner.hidden = false;
    banner.innerHTML = `<span>Tip: press and hold a pin to drag it</span><button class="btn sm" id="cancel-mode">OK</button>`;
  } else {
    banner.hidden = true;
    add.classList.remove('is-on');
    add.innerHTML = `${icon('pin')} Add ${esc(kitOf(planKind).item.toLowerCase())}`;
  }
  $('#cancel-mode')?.addEventListener('click', () => { placingQueue = []; placingId = null; setMode(null); });
  $('#place-skip')?.addEventListener('click', () => placeNextInQueue());
  // change the type for new pins right here; pins already placed are not touched
  $('#add-kind')?.addEventListener('click', async (e) => {
    e.stopPropagation();
    const k = await pickKind('What are you adding?', planKind);
    if (!k || k === planKind) return;
    const pl = await db.get('plans', state.planId);
    // existing pins keep their own type
    for (const d of await db.byIndex('doors', 'planId', pl.id)) if (!d.kind) await db.put('doors', { ...d, kind: kindOfPlan(pl) });
    await db.put('plans', { ...pl, inspType: k });
    planKind = k;
    kindNow = k;
    setMode('add');
    toast(`New pins: ${kitOf(k).name.toLowerCase()}`);
  });
  $('.viewer')?.classList.toggle('is-adding', m === 'add' || m === 'move');
  refreshPins();
}

async function onPlanTap(x, y) {
  if (mode === 'hint') return setMode(null);
  if (mode === 'place' && placingId) {
    const d = await db.get('doors', placingId);
    placingId = null;
    setMode(null);
    if (d) {
      await saveDoor({ ...d, planId: state.planId, x, y });
      pushUndo(`Pin ${d.pinNo} placed`, async () => saveDoor({ ...(await db.get('doors', d.id)), planId: null, x: null, y: null }));
      toast(`Pin ${d.pinNo} placed`);
      await refreshPins();
      updatePlaceButton();
    }
    if (placingQueue.length) await placeNextInQueue();
    return;
  }
  if (mode === 'add') {
    const pinNo = await db.nextPinNo(state.projectId);
    const ref = nextFreeRef(await db.projectDoors(state.projectId));
    const door = await saveDoor({
      id: db.uid(), projectId: state.projectId, planId: state.planId, pinNo, x, y, kind: planKind,
      ref, location: '', doorType: '', leaf: '', status: 'not_inspected', defects: [], actions: [], checks: {}, materials: [], notes: '',
      zoneNo: lastZone.planId === state.planId ? lastZone.no : '', zoneName: lastZone.planId === state.planId ? lastZone.name : '',
      inspectedOn: '', inspectedBy: lists.inspector || '', category: lastCategory.planId === state.planId ? lastCategory.value : '',
    });
    pushUndo(`Pin ${pinNo} added`, () => db.deleteDoor(door.id));
    setMode(null);
    go({ ...state, doorId: door.id, isNew: true });
  } else if (mode === 'move' && selectedPin) {
    const d = await db.get('doors', selectedPin);
    pushUndo(`Pin ${d.pinNo} moved`, async () => saveDoor({ ...(await db.get('doors', d.id)), x: d.x, y: d.y }));
    await saveDoor({ ...d, x, y });
    toast('Pin moved');
    setMode(null);
  }
}

async function refreshPins() {
  if (!viewer) return;
  const all = (await db.byIndex('doors', 'planId', state.planId)).sort((a, b) => a.pinNo - b.pinNo);
  const doors = all.filter(pinMatches);
  const filtered = doors.length !== all.length || planFilter.cats.length || planFilter.statuses.length;
  $('#plan-filter')?.classList.toggle('is-on', !!(planFilter.cats.length || planFilter.statuses.length));
  viewer.setPins(
    doors.map((d) => ({
      id: d.id, x: d.x, y: d.y, label: d.pinNo,
      color: statusById[d.status || 'not_inspected'].color,
      hollow: (d.status || 'not_inspected') === 'not_inspected',
      title: `Pin ${d.pinNo} ${d.ref || ''} ${statusById[d.status || 'not_inspected'].label}`,
    })),
    selectedPin || state.doorId,
    picked
  );
  const c = countStatuses(doors);
  const el = $('#plan-counts');
  if (el) el.textContent = filtered
    ? `Showing ${doors.length} of ${all.length} · ${[...planFilter.cats.map((x) => x || 'No category'), ...planFilter.statuses.map((x) => statusById[x]?.short || x)].join(', ')}`
    : `${planColl ? collLabel(planColl) + ' · ' : ''}${doors.length} pin${doors.length === 1 ? "" : "s"} · ${c.fail || 0} ${statusById.fail.short.toLowerCase()} · ${c.not_inspected || 0} to do`;
}

// ---------- Door record sheet ----------
let sheetDoorId = null;
let afterSave = null; // refreshes the open door's history after each save
let saveTimer = null;
let pending = null;

// Jump bar on a pin: one button per section, kept under the sheet's title while
// scrolling. Sections that are hidden on this pin (no replacement, no signs)
// hide their button; counts follow the section headings.
function wireSheetJump(el) {
  const bar = $('#sheet-jump', el);
  if (!bar) return;
  const sheet = el.closest('.sheet') || el;
  const head = $('.sheet-head', el);
  const setTop = () => sheet.style.setProperty('--sheet-head-h', `${head ? head.offsetHeight : 0}px`);
  setTop();
  const visible = (t) => t && !t.hidden && t.offsetParent !== null;
  // only change what differs, and ignore changes inside the bar itself, so
  // updating the bar never sets off another update
  const sync = () => {
    for (const c of $$('.chip', bar)) {
      const hide = !visible($('#' + c.dataset.to, el));
      if (c.hidden !== hide) c.hidden = hide;
      const n = c.querySelector('b[data-n]');
      if (n) {
        const v = ($('#' + n.dataset.n, el)?.textContent || '').replace(/[()]/g, '').trim();
        if (n.textContent !== v) n.textContent = v;
      }
    }
  };
  sync();
  let queued = false;
  const mo = new MutationObserver((list) => {
    if (queued || list.every((m) => bar.contains(m.target))) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; sync(); });
  });
  mo.observe($('.sheet-body', el) || el, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
  for (const c of $$('.chip', bar)) {
    c.onclick = () => {
      const t = $('#' + c.dataset.to, el);
      if (!t) return;
      if (c.dataset.to === 'sj-info') return sheet.scrollTo({ top: 0, behavior: 'smooth' }); // back to the map image and status
      setTop();
      const y = t.getBoundingClientRect().top - sheet.getBoundingClientRect().top + sheet.scrollTop - (head?.offsetHeight || 0) - bar.offsetHeight - 8;
      sheet.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    };
  }
}

async function renderSheet() {
  if (!state.doorId) {
    openedAt.clear();
    if (sheetDoorId) {
      await flushSave();
      sheetDoorId = null;
      sheetRoot.innerHTML = '';
      document.body.classList.remove('sheet-open');
      if (state.view === 'project') renderProject();
      else refreshPins();
    }
    return;
  }
  const sheetKey = state.doorId + (state.repair ? '|r' : '');
  if (sheetDoorId === sheetKey) return;
  if (sheetDoorId) await flushSave();
  sheetDoorId = sheetKey;
  const door = await db.get('doors', state.doorId);
  if (!door) {
    sheetDoorId = null;
    return back();
  }
  document.body.classList.add('sheet-open');
  sheetRoot.innerHTML = `<div class="sheet-backdrop" id="sheet-bd"></div><section class="sheet ${state.repair ? 'is-repair' : ''}" role="dialog" aria-label="${state.repair ? 'Repairs' : 'Door record'}" id="sheet"></section>`;
  $('#sheet-bd').onclick = () => back();
  try {
    if (state.repair) await drawRepairSheet(door);
    else await drawSheet(door);
    await applyVisitLock(door).catch((err) => console.error(err));
  } catch (err) {
    // never leave a half-drawn pin behind a backdrop (it looks frozen): close it and say why
    console.error(err);
    sheetDoorId = null;
    sheetRoot.innerHTML = '';
    document.body.classList.remove('sheet-open');
    state = { ...state, doorId: null, repair: false };
    showAppError(err, `opening pin ${door.pinNo || ''}`);
    return;
  }
  if (state.view === 'plan') refreshPins();
}

// Errors are shown on screen (once each), so the owner can send a screenshot
// instead of the app silently stopping.
const shownErrors = new Set();
function showAppError(err, where = '') {
  const msg = String(err?.message || err || 'unknown error').slice(0, 200);
  const key = where + msg;
  if (shownErrors.has(key)) return;
  shownErrors.add(key);
  const line = (err?.stack || '').split('\n').find((l) => /app\.js|artifact|main|:\d+:\d+/.test(l)) || '';
  dialog({
    title: 'Something went wrong',
    body: `<p>${esc(where ? `While ${where}: ` : '')}<b>${esc(msg)}</b></p><p class="small">Please take a screenshot of this and send it to Claude.</p><p class="small muted">${esc(VERSION_TAG)}${line ? ' · ' + esc(line.trim().slice(0, 120)) : ''}</p>`,
  });
}
const VERSION_TAG = 'app v0.103.3';
// one line for the "Updated" notice; change it with every release
const WHATS_NEW = 'Notes, Scan, Lock and Backup are now round buttons across the top of Home (the floating Scan button is gone), the Signed out line is gone, and the Mann McGowan seals are noted as graphite.';
// the browser's harmless "ResizeObserver loop" notice is not an app error
window.addEventListener('error', (e) => { if (/ResizeObserver loop/i.test(String(e.message || ''))) return; showAppError(e.error || e.message); });
window.addEventListener('unhandledrejection', (e) => showAppError(e.reason));

const openedAt = new Set(); // pins already jumped to Inspection while open (re-draws keep their scroll)
const wasInspected = (d) => !!(d.inspectedOn || (d.history || []).length || (d.status && d.status !== 'not_inspected') || Object.values(d.checks || {}).some((v) => v));
async function drawSheet(door) {
  const el = $('#sheet');
  rememberSite(door.projectId, door.planId || '', door.id); // for Continue on Home
  const plan = await db.get('plans', door.planId);
  kindNow = kindOfDoor(door, plan);
  const K = kitOf(kindNow);
  useScheme(await db.get('projects', door.projectId));
  const s = statusById[door.status || 'not_inspected'];
  const types = [...new Set([...(kt() || []), door.doorType].filter(Boolean))];
  // pass / fail comes from the checklist and defects (unless switched off in
  // Settings, or no checklist is set up)
  const autoRes = lists.autoResult !== false && questionsFor(door, kq() || []).length > 0;
  // fire alarm zones already used on this project: number → name
  const project = await db.get('projects', door.projectId);
  siteProject = project;
  siteColl = doorColl(door, plan);
  const freq = Number(project?.frequency) || 0;
  const zoneMap = new Map((project?.zones || []).filter((z) => z.no).map((z) => [String(z.no), z.name || '']));
  for (const x of await db.byIndex('doors', 'projectId', door.projectId)) {
    if (x.zoneNo && !zoneMap.get(x.zoneNo)) zoneMap.set(x.zoneNo, x.zoneName || '');
  }
  const zones = [...zoneMap.entries()].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }));
  el.innerHTML = `
    <div class="sheet-grip" aria-hidden="true"></div>
    <header class="sheet-head">
      <span class="pin-badge lg ${s.id === 'not_inspected' ? 'is-hollow' : ''}" id="sh-badge" style="--pin:${s.color}">${door.pinNo}</span>
      <div class="sheet-title"><b><span id="sh-title">${esc(door.ref || K.item + ' ' + door.pinNo)}</span><span class="sh-loc" id="sh-loc">${withExitPrefix(door.location, kindNow) ? ' · ' + esc(withExitPrefix(door.location, kindNow)) : ''}</span></b><small><button type="button" class="kind-chip kind-pick ${kcls(kindNow)}" id="sh-kind" aria-label="Inspection type: ${esc(K.name)}. Tap to change">${esc(K.name)} ${icon('down')}</button><span class="sh-plan">${esc(plan?.name || '')}</span><span id="saved" class="saved">Saved</span></small></div>
      <button class="icon-btn" id="sh-close" aria-label="Close">${icon('close')}</button>
    </header>
    <div class="sheet-body">
      ${door.planId ? `<button type="button" class="door-map" id="door-map" aria-label="Show on the drawing"><img alt="Where this door is on ${esc(plan?.name || 'the drawing')}" id="door-map-img"><span>${icon('plan')} ${esc(plan?.name || 'Drawing')} · tap to view</span></button>` : ''}
      <nav class="sheet-jump" id="sheet-jump" aria-label="Jump to">${[['sj-info', 'Info'], ['sj-insp', 'Inspection', 'q-n'], ['sj-photos', 'Photos', 'ph-n'], ['rep-block', kitOf(kindNow).base === 'fstop' ? 'Penetration' : 'Replacement'], ['sj-defs', 'Defects', 'def-n'], ['sj-acts', 'Recommendations', 'act-n'], ['sj-signs', 'Signs', 'sign-n'], ['sj-mats', 'Materials'], ['sj-dates', 'Notes & dates'], ['sj-result', 'Result'], ['sj-hist', 'History']].map(([id, t, n]) => `<button type="button" class="chip" data-to="${id}">${t}${n ? ` <b data-n="${n}"></b>` : ''}</button>`).join('')}</nav>
      <div class="dup-row" id="sj-info">
        <button type="button" class="btn" id="sh-dup" title="Duplicate this pin here">${icon('plus')} Duplicate</button>
        <button type="button" class="btn" id="sh-copyto" title="Copy this pin to another drawing">${icon('plan')} Copy to…</button>
        <button type="button" class="btn" id="sh-copyfrom" title="Copy details from another pin">${icon('sheet')} Copy from…</button>
      </div>

      <div class="info-grid">
        <label class="field"><span>Pin ref</span><input id="f-ref" data-k="ref" value="${esc(door.ref)}" placeholder="001" autocomplete="off" inputmode="numeric"></label>
        <label class="field"><span>Zone no.</span><select id="f-zone" aria-label="Fire alarm zone number">${zoneOpts(zones, door.zoneNo)}</select></label>
        <label class="field leaf-f" ${kitOf(kindNow).base === 'fd' ? '' : 'hidden'}><span>Leaf / swing</span>
          <select id="f-leaf" data-k="leaf">${[...LEAF_CONFIGS, ...(door.leaf && !LEAF_CONFIGS.includes(door.leaf) ? [door.leaf] : [])].map((t) => `<option value="${esc(t)}" ${t === (door.leaf || '') ? 'selected' : ''}>${esc(t || 'Select…')}</option>`).join('')}</select>
        </label>
        <label class="field wide"><span>Location / room</span><input id="f-location" data-k="location" value="${esc(withExitPrefix(door.location, kindNow))}" placeholder="e.g. Bedroom 4" autocomplete="off"></label>
        <label class="field wide"><span>${esc(K.item)} type</span>
          <select id="f-type" data-k="doorType"><option value="">Select…</option>${(() => {
            const groups = [...new Set(types.map(doorTypeGroup))];
            const opt = (t) => `<option ${t === door.doorType ? 'selected' : ''}>${esc(t)}</option>`;
            return groups.length < 2 ? types.map(opt).join('') : groups.map((g) => `<optgroup label="${esc(g)}">${types.filter((t) => doorTypeGroup(t) === g).map(opt).join('')}</optgroup>`).join('');
          })()}</select>
          <small class="muted type-note" id="f-type-note">${esc(screenTypeNote(door.doorType))}</small>
        </label>
        <label class="field wide"><span>Fire alarm zone name</span><input id="f-zname" data-k="zoneName" value="${esc(door.zoneName)}" placeholder="e.g. East wing ground floor" autocomplete="off" list="zone-names"></label>
      </div>
      <div class="field acc-field"><span>Access (door code / swipe)</span>
          <div class="acc-chips" role="radiogroup" aria-label="Access">${[['', 'None'], ['code', 'Code'], ['swipe', 'Swipe']].map(([v, n]) => `<label class="acc-chip"><input type="radio" name="f-access" data-k="access" value="${v}" ${v === (door.access || '') ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>
          <input id="f-acode" data-k="accessCode" value="${esc(door.accessCode || '')}" placeholder="Door code" autocomplete="off" inputmode="text" ${door.access === 'code' ? '' : 'hidden'}>
        </div>
      <label class="lab-fit"><input type="checkbox" id="f-label" ${door.labelAt ? 'checked' : ''}> <span>Door label fitted</span> <small class="muted" id="f-label-at">${door.labelAt ? esc(new Date(door.labelAt).toLocaleDateString('en-IE')) : ''}</small></label>
      <div class="nfc-row"><button type="button" class="btn sm" id="f-nfc">Write NFC tag</button><small class="muted" id="f-nfc-at">${door.nfcAt ? 'NFC tag written ' + esc(new Date(door.nfcAt).toLocaleDateString('en-IE')) : ''}</small></div>
      <datalist id="zone-nos">${zones.map(([n, nm]) => `<option value="${esc(n)}">${esc(nm)}</option>`).join('')}</datalist>
      <datalist id="zone-names">${[...new Set(zones.map(([, nm]) => nm).filter(Boolean))].map((nm) => `<option value="${esc(nm)}"></option>`).join('')}</datalist>


      <section class="block" id="sj-insp">
        <div class="block-head"><h3>Inspection questions <span class="muted" id="q-n"></span></h3>
          <span class="row-btns">
            <button type="button" class="btn sm q-all q-all-pass" id="q-all-pass" aria-pressed="false" title="Set every question to ${esc(ANSWERS[0].label)}; tap again to undo">${icon('check')} All ${esc(ANSWERS[0].label)}</button>
            <button type="button" class="btn sm q-all q-all-fail" id="q-all-fail" aria-pressed="false" title="Set every question to ${esc(ANSWERS[1].label)}; tap again to undo">${icon('close')} All ${esc(ANSWERS[1].label)}</button>
            <button type="button" class="btn sm q-all q-rest-pass" id="q-rest-pass" aria-pressed="false" title="Answer only the unanswered questions ${esc(ANSWERS[0].label)}; tap again to undo">Rest ${esc(ANSWERS[0].label)}</button>
            <button type="button" class="btn sm q-all q-rest-fail" id="q-rest-fail" aria-pressed="false" title="Answer only the unanswered questions ${esc(ANSWERS[1].label)}; tap again to undo">Rest ${esc(ANSWERS[1].label)}</button>
            <button type="button" class="btn sm q-all q-rest-na" id="q-rest-na" aria-pressed="false" title="Answer only the unanswered questions ${esc(ANSWERS[2].label)}; tap again to undo">Rest ${esc(ANSWERS[2].label)}</button>
            <button type="button" class="btn ghost sm" id="q-arrange" aria-pressed="false">${icon('grip')} Arrange</button>
            <button class="btn ghost sm" id="q-edit">${icon('gear')} Edit questions</button>
          </span>
        </div>
        ${door.planId ? '' : `<div class="q-kind"><span>Check: <b>${esc(K.name)}</b></span><button type="button" class="btn sm" id="q-kind">${icon('list')} Change check</button></div>`}
        <div class="q-list" id="questions"></div>
      </section>

      <section class="block" id="sj-photos">
        <div class="block-head"><h3>Photos &amp; videos <span class="muted" id="ph-n"></span></h3>
          <div class="row-btns">
            <label class="btn sm">${icon('camera')} Photo<input type="file" accept="image/*" capture="environment" id="ph-cam" hidden></label>
            <label class="btn sm">${icon('video')} Video<input type="file" accept="video/*" capture="environment" id="ph-vid" hidden></label>
            <label class="btn sm">${icon('image')} Gallery<input type="file" accept="image/*,video/*" multiple id="ph-lib" hidden></label>
          </div>
        </div>
        ${kitOf(kindNow).base === 'fstop' ? `<div class="ph-stage" role="group" aria-label="New photos are">${PHOTO_STAGES.map(([v, l]) => `<button type="button" class="chip ${v === 'before' ? 'is-on' : ''}" data-stage="${v}">${l}</button>`).join('')}<small class="muted">New photos are tagged with this</small></div>` : ''}
        <div class="photo-strip" id="photos"></div>
      </section>

      <section class="block rep-block" id="rep-block">
        ${kitOf(kindNow).base === 'fstop' ? '<div id="fs-doc"></div>' : ''}<label class="field" ${kitOf(kindNow).base === 'fstop' ? 'hidden' : ''}><span>Replacement</span>
          <select id="f-repl">${REPLACEMENTS.map(([v, l]) => `<option value="${v}" ${v === (door.replacement || '') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        ${kitOf(kindNow).base === 'fd' ? `<label class="field"><span>Fire door status</span>
          <select id="f-fds" data-k="fdStatus">${['', ...FD_STATUSES.map(([v]) => v)].map((v) => `<option value="${esc(v)}" ${v === (door.fdStatus || '') ? 'selected' : ''}>${esc(v || 'Select…')}</option>`).join('')}</select>
          <small class="muted" id="f-fds-note">${esc(fdStatusNote(door.fdStatus))}</small></label>` : ''}
        <div id="rep-switches"></div>
        <div id="rep-fields"></div>
        <div id="rep-clear"></div>
      </section>

      <section class="block" id="sj-defs">
        <div class="block-head"><h3>Defects &amp; remedial work <span class="muted" id="def-n"></span></h3>
          <button class="btn sm" id="add-defect">${icon('plus')} Add defect</button>
        </div>
        <p class="fill-note" id="cost-fails" hidden></p>
        ${kitOf(kindNow).base === 'fd' ? `<label class="iron-maint"><input type="checkbox" id="f-iron" ${door.ironMaint !== false ? 'checked' : ''}><span class="hc"><b>IRONMONGERY: maintenance required</b><small>Clean hinges, check for wear, lightly oil the keeper (BM TRADA Q-Mark ART 10; GAI guide s.8). On the repair and pricing sheets; untick if not needed.</small></span></label>` : ''}
        <div id="defects"></div>
      </section>

      <section class="block" id="sj-acts">
        <div class="block-head"><h3>Recommended actions <span class="muted" id="act-n"></span></h3>
          <button class="btn sm" id="add-action">${icon('plus')} Add action</button>
        </div>
        <div id="actions"></div>
      </section>

      <section class="block" id="sj-signs" ${(door.signs || []).length ? '' : 'hidden'}>
        <div class="block-head"><h3>Signs <span class="muted" id="sign-n"></span></h3></div>
        <div class="sign-add" id="sign-add"></div>
        <div id="signs"></div>
      </section>

      <section class="block" id="sj-mats">
        <div class="block-head"><h3>Materials</h3>
          <span class="row-btns"><button class="btn ghost sm" id="fill-mats" hidden>${icon('check')} From defects</button>
          <button class="btn sm" id="add-material">${icon('plus')} Add material</button></span>
        </div>
        <div id="materials"></div>
      </section>

      <label class="field" id="sj-dates"><span>Notes</span><textarea id="f-notes" data-k="notes" rows="3" placeholder="Anything else about this door">${esc(door.notes)}</textarea></label>
      <div class="grid2">
        <label class="field"><span>Inspected on</span><input type="date" id="f-on" data-k="inspectedOn" value="${esc(door.inspectedOn)}"></label>
        <label class="field"><span>Inspected by</span><input id="f-by" data-k="inspectedBy" value="${esc(door.inspectedBy)}" placeholder="Name"></label>
        <label class="field"><span>Next inspection due</span><input type="date" id="f-due" data-k="nextDue" value="${esc(door.nextDue || (freq && door.inspectedOn ? addMonths(door.inspectedOn, freq) : ''))}">${freq ? `<small class="muted">Auto: ${esc(freqText(freq).toLowerCase())} from the inspection date</small>` : ''}</label>
      </div>
      ${lists.gps !== false ? '<p class="gps-line" id="gps-line"></p>' : ''}

      <section class="block res-block" id="sj-result">
        <div class="block-head"><h3>Result, category and risk</h3></div>
      <fieldset class="status-set" aria-label="Status">
        ${STATUSES.filter((st) => !autoRes || !['pass', 'fail'].includes(st.id)).map((st) => `<label class="status-opt" style="--c:${st.color}"><input type="radio" name="status" value="${st.id}" ${st.id === (door.status || 'not_inspected') ? 'checked' : ''}><span>${st.label}</span></label>`).join('')}
      </fieldset>
      ${autoRes ? '<p class="auto-res" id="auto-res"></p>' : ''}
      <label class="field"><span class="field-head">Category <button type="button" class="link-btn" id="cat-edit">Edit list</button></span>
        <select id="f-cat" data-k="category">${['', ...new Set([...(lists.categories || DEFAULT_CATEGORIES), door.category].filter(Boolean))].map((c) => `<option value="${esc(c)}" ${c === (door.category || '') ? 'selected' : ''}>${esc(c || 'No category')}</option>`).join('')}<option value="__new">+ Add new category…</option></select>
      </label>
      <label class="field"><span>Risk rating</span>
        <select id="f-risk" data-k="risk">${['', ...new Set([...(lists.risks || DEFAULT_RISKS), door.risk].filter(Boolean))].map((r) => `<option value="${esc(r)}" ${r === (door.risk || '') ? 'selected' : ''}>${esc(r || NO_RISK)}</option>`).join('')}</select>
      </label>
      </section>

      <section class="block" id="sj-hist">
        <div class="block-head"><h3>History</h3>
          <button class="btn sm" id="new-insp">${icon('plus')} New inspection</button>
        </div>
        <div id="history"></div>
        <div id="fam-list"></div>
        <button class="btn sm" id="sh-logbook">${icon('report')} Door logbook (PDF)</button>
        <button class="btn sm" id="sh-form">${icon('check')} Fill in a form</button>
      </section>

      <div class="sheet-actions">
        ${!door.planId ? `<button class="btn primary" id="sh-place">${icon('pin')} Place on drawing</button>`
          : state.view === 'plan' ? `<button class="btn" id="sh-move">${icon('move')} Move pin</button>` : `<button class="btn" id="sh-show">${icon('plan')} Show on plan</button>`}
        <button class="btn ghost danger-text" id="sh-del">${icon('trash')} Delete ${esc(K.item.toLowerCase())}</button>
      </div>
    </div>
    <nav class="sheet-nav" id="sheet-nav" aria-label="Doors on this drawing">
      <button type="button" class="btn" id="sn-prev" disabled>${icon('back')} <span>Prev</span></button>
      <button type="button" class="btn primary" id="sn-done">${icon('check')} Done</button>
      <button type="button" class="btn" id="sn-next" disabled><span>Next</span> <span class="sn-fwd">${icon('back')}</span></button>
    </nav>`;

  try { wireSheetJump(el); } catch (err) { console.error(err); $('#sheet-jump', el)?.remove(); } // the bar must never stop a pin opening
  // a pin inspected before opens at its Inspection section; Info stays one tap away on the jump bar (owner, 5 Dec 2026)
  if (wasInspected(door) && !openedAt.has(door.id)) {
    openedAt.add(door.id);
    setTimeout(() => {
      const sheet = el.closest('.sheet') || el; const t = $('#sj-insp', el); const head = $('.sheet-head', el); const bar = $('#sheet-jump', el);
      if (!t || t.offsetParent === null) return;
      const y = t.getBoundingClientRect().top - sheet.getBoundingClientRect().top + sheet.scrollTop - (head?.offsetHeight || 0) - (bar?.offsetHeight || 0) - 8;
      sheet.scrollTo({ top: Math.max(0, y) });
    }, 60);
  }
  // one-thumb: copy / duplicate buttons sit down by Delete, out of the way of Pass / Fail
  { const dup = $('.dup-row', el); const acts = $('.sheet-actions', el); if (dup && acts) acts.before(dup); }
  // Prev / Done / Next: work along the drawing door by door without closing the pin
  (async () => {
    try {
      const sibs = (await db.projectDoors(door.projectId)).filter((x) => (x.planId || '') === (door.planId || '')).sort((a, b) => (a.pinNo || 0) - (b.pinNo || 0));
      const i = sibs.findIndex((x) => x.id === door.id);
      const prev = sibs[i - 1];
      const next = sibs[i + 1];
      const pad = (n) => String(n || '').padStart(3, '0');
      const bp = $('#sn-prev', el); const bn = $('#sn-next', el);
      if (!bp || !bn) return;
      if (prev) { bp.disabled = false; bp.querySelector('span').textContent = pad(prev.pinNo); bp.onclick = () => go({ ...state, doorId: prev.id }, { replace: true }); }
      if (next) { bn.disabled = false; bn.querySelector('span').textContent = pad(next.pinNo); bn.onclick = () => go({ ...state, doorId: next.id }, { replace: true }); }
    } catch { /* the bar is a convenience */ }
  })();
  $('#sn-done', el)?.addEventListener('click', () => back());
  // a due date shown but not yet stored (frequency set after this door was inspected)
  let current = freq && door.inspectedOn && !door.nextDue ? { ...door, nextDue: addMonths(door.inspectedOn, freq) } : door;
  let redrawDefects = null;
  // A failed checklist question adds its defect (and that defect's usual
  // product); answering it again as pass / N/A takes them back off.
  const syncChecks = (patch) => {
    const checks = patch.checks;
    const qs = kq() || [];
    let defects = [...(patch.defects || current.defects || [])];
    let mats = [...(patch.materials || current.materials || [])];
    let changed = false;
    for (const q of qs) {
      const label = q.defect || QUESTION_DEFECT[q.id];
      if (!label) continue;
      const failed = checks[q.id]?.answer === 'fail';
      const has = defects.find((x) => x.label === label);
      if (failed && !has) {
        const known = (kd() || []).find((x) => x.label === label);
        if (!known) addToDefectList([{ label, remedial: '' }]);
        const tmpl = known || { label, remedial: '' };
        const nd = { label, remedial: tmpl.remedial || '', qty: 1, fromQ: q.id };
        defects.push(nd);
        mats.push(...defaultProductsFor(nd, mlist(), db.uid));
        changed = true;
      } else if (!failed && has?.fromQ === q.id) {
        defects = defects.filter((x) => x !== has);
        mats = mats.filter((m) => m.forKey !== 'd:' + label);
        changed = true;
      }
    }
    if (changed) { patch.defects = defects; patch.materials = mats; setTimeout(() => redrawDefects?.(), 0); }
    return patch;
  };
  const queue = (patch) => {
    if ('checks' in patch) patch = syncChecks({ ...patch });
    if (freq && patch.inspectedOn && !('nextDue' in patch)) {
      patch = { ...patch, nextDue: addMonths(patch.inspectedOn, freq) };
      const due = $('#f-due');
      if (due) due.value = patch.nextDue;
    }
    current = naDefaultsFor({ ...current, ...patch }, kindNow);
    pending = current;
    $('#saved').textContent = 'Saving…';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSave, 400);
    // inspecting (status, checklist or defects) records where the phone is
    if ((patch.status && patch.status !== 'not_inspected') || 'checks' in patch || 'defects' in patch) stampGps();
  };
  // ---- location of the inspector for this visit
  let gpsBusy = false;
  const showGps = (failed = false) => {
    const el2 = $('#gps-line');
    if (!el2) return;
    const g = current.gps;
    el2.innerHTML = g
      ? `${icon('pin')} <span>Recorded at <b>${esc(gpsText(g))}</b> · ${esc(new Date(g.at).toLocaleString('en-IE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</span> <a href="${mapLink(g)}" target="_blank" rel="noopener">View map</a>`
      : failed ? `${icon('pin')} <span class="muted">Location not recorded: ${esc(geoError() || 'not available here')}</span>`
        : `${icon('pin')} <span class="muted">Your location is recorded when you inspect this door.</span>`;
  };
  const stampGps = async () => {
    if (lists.gps === false || gpsBusy) return;
    const visit = current.inspectedOn || today();
    if (current.gps?.visit === visit) return;
    gpsBusy = true;
    const g = await getPosition();
    gpsBusy = false;
    if (g && current.id === door.id) {
      queue({ gps: { ...g, visit } });
      showGps();
    } else showGps(true);
  };
  const setStatus = (id) => {
    const st = statusById[id];
    $('#sh-badge').style.setProperty('--pin', st.color);
    $('#sh-badge').classList.toggle('is-hollow', id === 'not_inspected');
    const patch = { status: id };
    if (id !== 'not_inspected' && !current.inspectedOn) {
      patch.inspectedOn = today();
      $('#f-on').value = patch.inspectedOn;
    }
    queue(patch);
  };

  // The door's result, worked out from its checklist and defects:
  //   any failed check or any defect → fail; everything answered → pass.
  // Not applicable / No access / Repaired are left alone.
  const showStatus = (id) => {
    const st = statusById[id || 'not_inspected'];
    $('#sh-badge').style.setProperty('--pin', st.color);
    $('#sh-badge').classList.toggle('is-hollow', st.id === 'not_inspected');
    const r = $(`input[name=status][value=${st.id}]`, el);
    if (r) r.checked = true;
    else $$('input[name=status]', el).forEach((x) => (x.checked = false));
    const ar = $('#auto-res');
    if (ar) {
      ar.innerHTML = ['pass', 'fail'].includes(st.id)
        ? `Result: <span class="status-pill" style="--c:${st.color}">${esc(st.label)}</span> <small>from the checklist and defects</small>`
        : st.id === 'not_inspected' ? '<small>The result is set from the checklist: any failed check or defect gives <b>' + esc(statusById.fail.label) + '</b>, all answered gives <b>' + esc(statusById.pass.label) + '</b>.</small>' : '';
    }
  };
  const autoFail = (patch) => {
    const merged = { ...current, ...patch };
    const cur = merged.status || 'not_inspected';
    if (autoRes && ['not_inspected', 'pass', 'fail'].includes(cur)) {
      const qs = questionsFor(merged, kq() || []);
      const checks = merged.checks || {};
      const failed = (merged.defects || []).length > 0 || qs.some((q) => checks[q.id]?.answer === 'fail');
      const allDone = qs.length > 0 && qs.every((q) => checks[q.id]?.answer);
      const next = failed ? 'fail' : allDone ? 'pass' : 'not_inspected';
      if (next !== cur) patch.status = next;
    } else if (!autoRes && ['not_inspected', 'pass'].includes(cur) && ((merged.defects || []).length || Object.values(merged.checks || {}).some((c) => c?.answer === 'fail'))) {
      patch.status = 'fail';
    }
    if (patch.status) showStatus(patch.status);
    if (!current.inspectedOn && (patch.status || '') !== 'not_inspected') {
      patch.inspectedOn = today();
      $('#f-on').value = patch.inspectedOn;
    }
    return patch;
  };

  $('#sh-close').onclick = () => back();
  if (EXIT_PREFIX[kindNow] && withExitPrefix(door.location, kindNow) !== (door.location || '')) queue({ location: withExitPrefix(door.location, kindNow) }); // final exit name start
  // A final exit door type brings its own checklist (panic EN 1125 / emergency EN 179)
  const switchForType = async (type) => {
    const k = exitKindOf(type);
    if (!k || k === kindNow || !kindIds().includes(k)) return;
    if ((current.status || 'not_inspected') !== 'not_inspected' || Object.keys(current.checks || {}).length) {
      if (!(await confirmBox('Switch to the final exit checklist?', `This is now a ${type.toLowerCase()} door. Switch pin ${door.pinNo} to the "${kitOf(k).name}" checklist? Answers already given are kept on the record.`, 'Switch checklist', false))) return;
    }
    queue({ kind: k });
    await flushSave();
    await drawSheet(await db.get('doors', door.id));
    if (state.view === 'plan') refreshPins();
    toast(`Checklist switched to ${kitOf(k).name}`);
  };
  $('#sh-kind').onclick = async () => {
    const k = await pickKind(`What is pin ${door.pinNo}?`, kindNow, door.planId ? { pin: true } : { noDrawing: true });
    if (!k || k === kindNow) return;
    if ((current.status || 'not_inspected') !== 'not_inspected' || Object.keys(current.checks || {}).length) {
      if (!(await confirmBox('Change this pin\'s type?', `This pin already has ${esc(K.name.toLowerCase())} answers. They are kept on the record, and the ${esc(kitOf(k).name.toLowerCase())} checks are added.`, 'Change type', false))) return;
    }
    queue({ kind: k });
    await flushSave();
    await drawSheet(await db.get('doors', door.id));
    if (state.view === 'plan') refreshPins();
  };
  $$('input[name=status]', el).forEach((r) => (r.onchange = () => {
    setStatus(r.value);
    // back to "Not inspected" with a checklist: work the result out again
    if (autoRes && r.value === 'not_inspected') queue(autoFail({}));
    else showStatus(r.value);
    drawQuestions(); // a question that starts as N/A shows straight away
  }));
  showStatus(door.status);
  showGps();
  // Redraw the whole record (after history changes), keeping the scroll place
  const redraw = async () => {
    await flushSave();
    const top = el.scrollTop;
    await drawSheet(await db.get('doors', door.id));
    el.scrollTop = top;
  };
  // Keep the current inspection in history, then start from `patch`
  const archive = async (patch, message) => {
    const old = current.inspectedOn || '';
    queue({ ...patch, history: [snapshotOf(current), ...(current.history || [])] });
    await flushSave();
    await tagPhotosForSnapshot(door.id, old);
    toast(message);
    await redraw();
  };
  let dateAsk = false;
  const hasInspection = () => (current.status || 'not_inspected') !== 'not_inspected' || Object.keys(current.checks || {}).length;
  $$('[data-k]', el).forEach((inp) => {
    const ev = inp.tagName === 'SELECT' || inp.type === 'date' ? 'change' : 'input';
    inp.addEventListener(ev, () => {
      if (inp.dataset.k === 'inspectedOn') {
        const old = current.inspectedOn || '';
        if (old && inp.value && inp.value !== old && hasInspection()) {
          if (dateAsk) return; // one question at a time
          dateAsk = true;
          const newDate = inp.value;
          dialog({
            title: 'Change inspection date',
            body: `<p>Is this a new visit, or are you correcting the date of the inspection already recorded?</p>`,
            buttons: [
              { label: 'Correct the date', value: 'fix' },
              { label: `Keep ${fmtDate(old)} in history`, value: 'keep', kind: 'primary' },
            ],
          }).then(({ value }) => {
            dateAsk = false;
            if (value === 'keep') archive({ inspectedOn: newDate }, `Inspection of ${fmtDate(old)} saved to history`);
            else if (value === 'fix') queue({ inspectedOn: newDate });
            else inp.value = old; // dismissed: leave the date as it was
          });
          return;
        }
      }
      if (inp.value === '__new') return; // handled by the "Add new category" dialog
      queue({ [inp.dataset.k]: inp.value });
      if (inp.dataset.k === 'fdStatus' && $('#f-fds-note')) $('#f-fds-note').textContent = fdStatusNote(inp.value);
      if (inp.dataset.k === 'doorType' && $('#f-type-note')) $('#f-type-note').textContent = screenTypeNote(inp.value);
      if (inp.dataset.k === 'doorType') switchForType(inp.value);
      if (inp.dataset.k === 'ref') $('#sh-title').textContent = inp.value || K.item + ' ' + door.pinNo;
      if (inp.dataset.k === 'location' && EXIT_PREFIX[kindNow] && inp.value !== withExitPrefix(inp.value, kindNow)) {
        const at = inp.selectionStart;
        const v = withExitPrefix(inp.value, kindNow);
        inp.value = v;
        queue({ location: v });
        try { const c = Math.max(at, EXIT_PREFIX[kindNow].length); inp.setSelectionRange(c, c); } catch {}
      }
      if (inp.dataset.k === 'location' && $('#sh-loc')) $('#sh-loc').textContent = inp.value.trim() ? ' · ' + inp.value.trim() : '';
      if (inp.dataset.k === 'zoneNo' || inp.dataset.k === 'zoneName') {
        // a zone number from the project's zone list fills in its name
        const known = zoneMap.get(inp.value.trim().replace(/^zone\s*/i, ''));
        if (inp.dataset.k === 'zoneNo' && known) {
          $('#f-zname').value = known;
          queue({ zoneName: known });
        }
        Object.assign(lastZone, { planId: door.planId, no: $('#f-zone').value, name: $('#f-zname').value });
      }
      if (inp.dataset.k === 'category') Object.assign(lastCategory, { planId: door.planId, value: inp.value });
      if (inp.dataset.k === 'access') { const c = $('#f-acode'); c.hidden = inp.value !== 'code'; if (inp.value === 'code') c.focus(); }
    });
  });
  $('#f-nfc')?.addEventListener('click', async () => {
    if (!nfcSupported()) { await dialog({ title: 'NFC door tag', body: `<p>${esc(NFC_HELP)}</p><p class="small muted">The QR door label works everywhere: Door labels on the Doors tab.</p>` }); return; }
    const url = doorLink(appWebAddress(), door.id);
    let cancelled = false;
    const wait = dialog({ title: 'Write NFC tag', body: `<p>Hold the back of the phone on the NFC sticker for this door.</p><p class="small muted keep-case">${esc(url)}</p>`, buttons: [{ label: 'Cancel', value: false }] }).then(() => { cancelled = true; });
    try {
      await nfcWrite(url);
      document.querySelector('.modal-wrap:last-of-type .modal-actions button')?.click();
      await wait;
      const at = today();
      queue({ nfcAt: at });
      $('#f-nfc-at').textContent = 'NFC tag written ' + new Date(at).toLocaleDateString('en-IE');
      toast('NFC tag written: tap it with the phone to open this door');
    } catch (err) {
      document.querySelector('.modal-wrap:last-of-type .modal-actions button')?.click();
      if (!cancelled) toast(err?.name === 'AbortError' ? 'No tag found in time. Try again.' : err?.name === 'NotAllowedError' ? 'NFC was not allowed for the app.' : `The tag could not be written: ${err?.message || 'unknown error'}`, 'error');
    }
  });
  $('#f-label')?.addEventListener('change', (e) => {
    const at = e.target.checked ? today() : '';
    queue({ labelAt: at });
    $('#f-label-at').textContent = at ? new Date(at).toLocaleDateString('en-IE') : '';
    const chip = $('#sh-lab'); if (chip) chip.hidden = !at;
  });
  // location map: tap to see the pin on the full drawing
  if (door.planId && plan) {
    const others = await db.byIndex('doors', 'planId', door.planId);
    doorMapURL(plan, door, others, getComputedStyle(document.documentElement).getPropertyValue(statusById[door.status || 'not_inspected'].color.slice(4, -1)).trim() || '#cc2a1f')
      .then((u) => { const img = $('#door-map-img'); if (img) img.src = u; })
      .catch(() => $('#door-map')?.remove());
    $('#door-map').onclick = async () => {
      await flushSave();
      if (state.view === 'plan' && state.planId === door.planId) {
        back();
        setTimeout(() => viewer?.focus(door.x, door.y), 80);
      } else go({ view: 'plan', projectId: door.projectId, planId: door.planId, focusDoor: door.id }, { replace: true });
    };
  }
  // category: add a new one from here, or open the list in Settings
  $('#f-cat').addEventListener('change', async (e) => {
    if (e.target.value !== '__new') return;
    const r = await dialog({
      title: 'New category',
      body: `<label class="field"><span>Category name</span><input name="name" id="cat-new" required placeholder="e.g. Plant room"></label>
        <p class="muted small">It's added to your category list for every door and project. Change the list any time in Settings → Door categories.</p>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Add', value: true, kind: 'primary' }],
    });
    const name = (r.data?.name || '').trim();
    if (r.value !== true || !name) {
      e.target.value = current.category || '';
      return;
    }
    if (!(lists.categories || []).includes(name)) await saveLists({ categories: [...(lists.categories || DEFAULT_CATEGORIES), name] });
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    e.target.insertBefore(opt, e.target.querySelector('option[value="__new"]'));
    e.target.value = name;
    queue({ category: name });
    Object.assign(lastCategory, { planId: door.planId, value: name });
  });
  $('#cat-edit').onclick = async (e) => {
    e.preventDefault();
    await flushSave();
    go({ view: 'settings', focus: 's-cats' });
  };

  // defects
  // Each defect has its own list of products that fix it, each with a quantity
  // (e.g. 3 × 10 mm seal + 4 × 20 mm seal). They are stored as the door's
  // materials, tagged with the defect, so they are costed with everything else.
  const prodOptions = (d) => {
    const cat = defectCat(d);
    const cats = cat === 'Ironmongery' ? ['Ironmongery', 'Hinges'] : [cat];
    return { cat, opts: mlist().filter((m) => m.name?.trim() && (!cat || cats.includes(matCat(m)))) };
  };
  // photos tagged with a fail item show under that item
  let drawPhotosRef = null;
  const fillDefectPhotos = async () => {
    const all = (await db.doorPhotos(door.id)).filter((p) => p.defectKey && !isVideo(p) && photoInView(p, { ...current, _current: true }));
    $$('.def-ph', el).forEach((box) => {
      const mine = all.filter((p) => p.defectKey === box.dataset.key);
      const list = $('.def-ph-list', box);
      if (!list) return;
      list.innerHTML = mine.map((p) => `<button type="button" class="photo def-ph-th" data-id="${p.id}"><img alt="Fail item photo" src="${objUrl(p.thumb)}"></button>`).join('');
      $$('.def-ph-th', list).forEach((b) => (b.onclick = () => openPhoto(mine.find((p) => p.id === b.dataset.id), () => { fillDefectPhotos(); drawPhotosRef?.(); })));
    });
  };
  const drawDefects = () => {
    const list = current.defects || [];
    $('#def-n').textContent = list.length ? `(${list.length})` : '';
    $('#defects').innerHTML = list.length
      ? list.map((d, i) => {
        const key = 'd:' + d.label;
        const linked = (current.materials || []).filter((m) => m.forKey === key);
        const { cat, opts } = prodOptions(d);
        return `
        <div class="defect" data-i="${i}">
          <div class="defect-top"><b>${esc(d.label)}</b><button class="icon-btn sm def-del" aria-label="Remove defect">${icon('close')}</button></div>
          <div class="defect-fields ${linked.length ? 'no-qty' : ''}">
            ${kitOf(kindNow).base === 'fd' ? `<label class="field def-art-f"><span>BM TRADA repair (ART)</span><select class="def-art" id="def-art-${i}">${artSelectHtml(d)}</select></label>` : ''}
            <label class="field"><span>Remedial work</span><textarea rows="2" class="def-rem" id="def-rem-${i}">${esc(d.remedial)}</textarea></label>
            ${linked.length ? '' : `<label class="field qty"><span>Qty</span><input type="number" inputmode="numeric" min="1" class="def-qty" id="def-qty-${i}" value="${esc(d.qty ?? 1)}"></label>`}
          </div>
          <div class="def-ph" data-key="${esc(key)}"><span class="def-ph-list"></span>
            <label class="btn sm def-ph-btn">${icon('camera')} Photo<input type="file" accept="image/*" capture="environment" class="def-ph-cam" hidden></label>
            <label class="btn ghost sm def-ph-btn">${icon('image')} Gallery<input type="file" accept="image/*" multiple class="def-ph-gal" hidden></label></div>
          <div class="def-prods">
            ${linked.length ? `<span class="def-prods-h">Products${cat ? ' · ' + esc(cat) : ''}</span>` : ''}
            ${linked.map((m) => `
              <div class="def-prod-row ${m.custom ? 'is-custom' : ''}" data-id="${esc(m.id)}">
                ${m.custom ? `<input class="dp-name dp-text" value="${esc(m.name || '')}" placeholder="Type the item, e.g. 100 mm stainless hinge" aria-label="Product">
                ${priced() ? `<span class="dp-cost-l"><label>Material € ex VAT<input class="dp-cost" type="number" inputmode="decimal" min="0" step="any" value="${m.cost ? esc(m.cost) : ''}" placeholder="0.00"></label><label>Labour € ex VAT<input class="dp-lab" type="number" inputmode="decimal" min="0" step="any" value="${m.labour ? esc(m.labour) : ''}" placeholder="0.00"></label></span>` : ''}`
                : `<select class="dp-name" aria-label="Product">
                  ${opts.map((o) => `<option value="${esc(o.id)}" ${o.name === m.name ? 'selected' : ''}>${esc(o.name)}${o.cost && priced() ? ' – ' + euro(o.cost) + ' ex VAT' : ''}</option>`).join('')}
                  ${!opts.some((o) => o.name === m.name) ? `<option value="" selected>${esc(m.name)}</option>` : ''}
                </select>`}
                <span class="stepper"><button type="button" class="dp-minus" aria-label="One fewer">−</button><input class="dp-qty" type="number" inputmode="decimal" min="0" step="any" value="${esc(m.qty ?? 1)}" aria-label="Quantity"><button type="button" class="dp-plus" aria-label="One more">+</button></span>
                <input class="dp-spec" value="${esc(m.spec || '')}" placeholder="${cat === 'Signs' ? 'e.g. push side' : 'note, e.g. head + hinge side'}" aria-label="Note">
                <button class="icon-btn sm dp-del" aria-label="Remove product">${icon('close')}</button>
              </div>`).join('')}
            <div class="dp-btns">
              ${opts.length ? `<button type="button" class="btn sm dp-pick">${icon('list')} Pick products${cat ? ' (' + esc(cat.toLowerCase()) + ')' : ''}</button>` : ''}
              <button type="button" class="btn ghost sm dp-add">${icon('plus')} ${linked.length ? 'Add another product' : 'Add your own product'}</button>
            </div>
          </div>
        </div>`;
      }).join('')
      : '<p class="muted small">No defects recorded.</p>';
    const setMat = (id, patch) => queue({ materials: current.materials.map((m) => (m.id === id ? { ...m, ...patch } : m)) });
    // A typed-in product joins the price list (Settings › Products) so it can be
    // picked on any site from now on; later edits on this line update that entry.
    const rememberProduct = async (id) => {
      const m = (current.materials || []).find((x) => x.id === id);
      const name = (m?.name || '').trim();
      if (!m || !name || m.labourLine) return;
      const all = lists.materials || [];
      const own = m.libId && all.find((x) => x.id === m.libId);
      const same = all.find((x) => (x.name || '').trim().toLowerCase() === name.toLowerCase());
      if (own) {
        if (own.name === name && (Number(own.cost) || 0) === (Number(m.cost) || 0) && (Number(own.labour) || 0) === (Number(m.labour) || 0)) return;
        if (same && same.id !== own.id) return; // renamed to an item that already exists: leave the list alone
        await saveLists({ materials: all.map((x) => (x.id === own.id ? { ...x, name, cost: Number(m.cost) || x.cost || 0, labour: Number(m.labour) || 0 } : x)) });
        return;
      }
      if (same) { setMat(id, { libId: same.id }); return; }
      const item = { id: db.uid(), cat: m.cat && m.cat !== 'Other' ? m.cat : matCat({ name }), name, unit: m.unit || 'each', cost: Number(m.cost) || 0, labour: Number(m.labour) || 0 };
      await saveLists({ materials: [...all, item] });
      setMat(id, { libId: item.id });
      toast(`"${name}" saved to your products, ready to pick on any site`);
    };
    fillDefectPhotos();
    $$('.defect', el).forEach((row) => {
      const i = Number(row.dataset.i);
      const d = current.defects[i];
      const key = 'd:' + d.label;
      // a photo for this fail item (owner, 28 Nov 2026): kept with the door's photos, tagged with the defect
      const addDefPhotos = async (files) => {
        if (!files.length) return;
        const bz = busy('Saving photo…');
        try {
          for (const f of files) {
            const { blob, thumb, width, height } = await compressImage(f, 1600, 0.8);
            const gps = lists.gps !== false ? await getPosition({ timeout: 4000 }) : null;
            await db.put('photos', { id: db.uid(), projectId: door.projectId, doorId: door.id, inspection: current.inspectedOn || '', defectKey: key, blob, thumb, width, height, ...(gps ? { gps } : {}) });
          }
          bz.done();
          await flushSave();
          await logEvent(door.id, `Added ${files.length} photo${files.length > 1 ? 's' : ''} to fail item "${d.label}"`);
          fillDefectPhotos(); drawPhotosRef?.();
        } catch (e) { bz.done(); toast('Could not save: ' + e.message, 'error'); }
      };
      $('.def-ph-cam', row).onchange = (e) => { addDefPhotos([...e.target.files]); e.target.value = ''; };
      $('.def-ph-gal', row).onchange = (e) => { addDefPhotos([...e.target.files]); e.target.value = ''; };
      $('.def-del', row).onclick = () => {
        const defects = [...current.defects];
        defects.splice(i, 1);
        queue(autoFail({ defects, materials: (current.materials || []).filter((m) => m.forKey !== key) }));
        drawDefects();
        drawMaterials();
      };
      $('.def-art', row)?.addEventListener('change', (e) => {
        const v = e.target.value;
        queue({ defects: current.defects.map((x, j) => {
          if (j !== i) return x;
          if (!v) return { ...x, art: '', remedial: x.remedialOrig ?? x.remedial };
          return { ...x, art: v, remedialOrig: x.remedialOrig ?? x.remedial, remedial: artRemedial(v) };
        }) });
        drawDefects();
      });
      $('.def-rem', row).oninput = (e) => {
        queue({ defects: current.defects.map((x, j) => (j === i ? { ...x, remedial: e.target.value } : x)) });
      };
      $('.def-qty', row)?.addEventListener('input', (e) => {
        queue({ defects: current.defects.map((x, j) => (j === i ? { ...x, qty: Number(e.target.value) || 1 } : x)) });
      });
      $('.dp-add', row)?.addEventListener('click', () => {
        const { cat } = prodOptions(d);
        queue({ materials: [...(current.materials || []), { id: db.uid(), custom: true, name: '', unit: 'each', cost: 0, qty: 1, cat: cat || 'Other', forKey: key, spec: '' }] });
        drawDefects();
        $$('.dp-text', $$('.defect', el)[i]).at(-1)?.focus();
      });
      // tick several products at once, each with its quantity
      $('.dp-pick', row)?.addEventListener('click', async () => {
        const { cat, opts } = prodOptions(d);
        const optNames = new Set(opts.map((o) => o.name.trim().toLowerCase()));
        const mine = (current.materials || []).filter((m) => m.forKey === key && (!m.custom || optNames.has((m.name || '').trim().toLowerCase())));
        const groups = [...new Set(opts.map((o) => matCat(o)))].sort((x, y) => (y === cat) - (x === cat));
        const r = await dialog({
          title: `Products for: ${d.label}`,
          body: `<p class="small muted">Tick everything this fault needs and set the quantities. Untick to take a product off.</p>
            ${groups.map((g) => `${groups.length > 1 ? `<h3 class="pp-h">${esc(g)}</h3>` : ''}<div class="pp-list">
              ${opts.map((o, j) => [o, j]).filter(([o]) => matCat(o) === g).map(([o, j]) => {
                const have = mine.find((m) => m.name.trim().toLowerCase() === o.name.trim().toLowerCase());
                return `<label class="pp-row"><input type="checkbox" name="c${j}" ${have ? 'checked' : ''}>
                  <span><b>${esc(o.name)}</b>${priced() && o.cost ? `<small>${euro(o.cost)} ${esc(o.unit && o.unit !== 'each' ? 'per ' + o.unit : 'each')} ex VAT</small>` : ''}</span>
                  <span class="stepper pp-step"><button type="button" class="pp-minus" aria-label="One fewer">−</button><input class="pp-qty" type="number" inputmode="decimal" min="0" step="any" name="q${j}" value="${esc(have ? have.qty ?? 1 : 1)}" aria-label="Quantity"><button type="button" class="pp-plus" aria-label="One more">+</button></span></label>`;
              }).join('')}</div>`).join('')}`,
          buttons: [{ label: 'Cancel', value: false }, { label: 'Done', value: true, kind: 'primary' }],
          onOpen: (form) => {
            // typing a quantity ticks the product
            $$('.pp-qty', form).forEach((q) => q.addEventListener('input', () => { q.closest('.pp-row').querySelector('input[type=checkbox]').checked = Number(q.value) > 0; }));
            $$('.pp-minus, .pp-plus', form).forEach((b) => b.addEventListener('click', (e) => {
              e.preventDefault();
              const row = b.closest('.pp-row');
              const q = row.querySelector('.pp-qty');
              const box = row.querySelector('input[type=checkbox]');
              const was = Number(q.value) || 0;
              // the first + on an unticked product just ticks it at its quantity
              const next = b.classList.contains('pp-plus') ? (box.checked ? was + 1 : Math.max(1, was)) : Math.max(0, was - 1);
              q.value = next;
              box.checked = next > 0;
            }));
          },
        });
        if (r.value !== true) return;
        const keepOthers = (current.materials || []).filter((m) => m.forKey !== key);
        const typed = (current.materials || []).filter((m) => m.forKey === key && m.custom && !optNames.has((m.name || '').trim().toLowerCase()));
        const chosen = opts.map((o, j) => [o, j]).filter(([, j]) => r.data['c' + j] && Number(r.data['q' + j]) > 0).map(([o, j]) => {
          const have = mine.find((m) => m.name.trim().toLowerCase() === o.name.trim().toLowerCase());
          return { ...(have || { id: db.uid(), spec: '' }), name: o.name, unit: o.unit || 'each', cost: Number(o.cost) || 0, labour: Number(o.labour) || 0, cat: matCat(o), forKey: key, qty: Number(r.data['q' + j]) };
        });
        queue({ materials: [...keepOthers, ...chosen, ...typed] });
        drawDefects();
        drawMaterials();
        toast(`${chosen.length} product${chosen.length === 1 ? '' : 's'} on this fault`);
      });
      $$('.def-prod-row', row).forEach((pr) => {
        const id = pr.dataset.id;
        const qty = $('.dp-qty', pr);
        const setQty = (n) => { qty.value = Math.max(0, Math.round(n * 100) / 100); setMat(id, { qty: Number(qty.value) }); drawMaterials(); };
        qty.oninput = () => { setMat(id, { qty: Number(qty.value) || 0 }); drawMaterials(); };
        $('.dp-minus', pr).onclick = () => setQty((Number(qty.value) || 0) - 1);
        $('.dp-plus', pr).onclick = () => setQty((Number(qty.value) || 0) + 1);
        if (pr.classList.contains('is-custom')) {
          const nm = $('.dp-name', pr);
          nm.oninput = () => { setMat(id, { name: nm.value }); drawMaterials(); };
          // an empty free-text line is dropped when you leave it
          nm.onblur = () => setTimeout(() => {
            if (!nm.value.trim() && !pr.contains(document.activeElement)) { queue({ materials: current.materials.filter((m) => m.id !== id) }); drawDefects(); drawMaterials(); return; }
            rememberProduct(id);
          }, 150);
          $('.dp-cost', pr)?.addEventListener('input', (e) => { setMat(id, { cost: Number(e.target.value) || 0 }); drawMaterials(); });
          $('.dp-cost', pr)?.addEventListener('change', () => rememberProduct(id));
          $('.dp-lab', pr)?.addEventListener('input', (e) => { setMat(id, { labour: Number(e.target.value) || 0 }); drawMaterials(); });
          $('.dp-lab', pr)?.addEventListener('change', () => rememberProduct(id));
        } else {
          $('.dp-name', pr).onchange = (e) => {
            const o = mlist().find((x) => x.id === e.target.value);
            if (o) { setMat(id, { name: o.name, unit: o.unit || 'each', cost: Number(o.cost) || 0, labour: Number(o.labour) || 0, cat: matCat(o) }); drawMaterials(); }
          };
        }
        $('.dp-spec', pr).oninput = (e) => setMat(id, { spec: e.target.value });
        $('.dp-del', pr).onclick = () => { queue({ materials: current.materials.filter((m) => m.id !== id) }); drawDefects(); drawMaterials(); };
      });
    });
  };
  drawDefects();
  $('#add-defect').onclick = async () => {
    const picked = await pickDefects(current.defects || []);
    if (!picked) return;
    const fresh = picked.map((d) => ({ ...d, qty: 1 }));
    const defects = [...(current.defects || []), ...fresh];
    const patch = { defects, materials: [...(current.materials || []), ...fresh.flatMap((d) => defaultProductsFor(d, mlist(), db.uid))] };
    if (picked.length) autoFail(patch);
    queue(patch);
    drawDefects();
    drawMaterials();
  };
  redrawDefects = () => { drawDefects(); drawMaterials(); showFill?.(); };

  // inspection questions
  let arranging = false;
  const openNotes = new Set(); // questions with their note box open
  const drawQuestions = () => {
    if (!$('#questions')) return;
    const qs = questionsFor(current, kq() || []);
    const checks = current.checks || {};
    const answered = qs.filter((q) => checks[q.id]?.answer).length;
    const fails = qs.filter((q) => checks[q.id]?.answer === 'fail').length;
    $('#q-n').textContent = qs.length ? `(${answered}/${qs.length}${fails ? ` · ${fails} fail` : ''})` : '';
    // All … toggles light up when every answer matches; Rest N/A while the
    // questions it filled are still N/A
    const allAre = (a) => qs.some((q) => !isNaDefault(q.id)) && qs.every((q) => isNaDefault(q.id) || checks[q.id]?.answer === a);
    const memo = restMemo.get(door.id);
    for (const [id, on] of [['#q-all-pass', allAre('pass')], ['#q-all-fail', allAre('fail')], ['#q-rest-pass', !!(memo && memo.answer === 'pass' && restStillSet(memo))], ['#q-rest-fail', !!(memo && memo.answer === 'fail' && restStillSet(memo))], ['#q-rest-na', !!(memo && memo.answer === 'na' && restStillSet(memo))]]) {
      $(id).hidden = !qs.length || arranging;
      $(id).setAttribute('aria-pressed', String(on));
    }
    $('#q-arrange').hidden = qs.length < 2;
    $('#q-arrange').setAttribute('aria-pressed', String(arranging));
    $('#q-arrange').innerHTML = arranging ? `${icon('check')} Done arranging` : `${icon('grip')} Arrange`;
    if (arranging) return drawArrange();
    // checklists split into sections (FDIS): a heading per section with a Section N/A button (owner: less ticking)
    const secOn = !!kitOf(kindNow).sections;
    const secOf = (q) => (String(q.text || '').match(/^([^:]{2,40}):/) || [])[1] || '';
    $('#questions').innerHTML = qs.length
      ? qs.map((q, i) => {
        const a = checks[q.id]?.answer || '';
        const sec = secOn ? secOf(q) : '';
        const secHead = sec && sec !== (i ? secOf(qs[i - 1]) : '') ? (() => {
          const inSec = qs.filter((x) => secOf(x) === sec);
          const allNa = inSec.every((x) => checks[x.id]?.answer === 'na');
          return `<div class="q-sec"><b>${esc(sec)}</b> <small class="muted">${inSec.length}</small><button type="button" class="btn ghost sm q-sec-na" data-sec="${esc(sec)}" aria-pressed="${allNa}" title="Answer every check in this section ${esc(ANSWERS[2].label)} (e.g. not fitted); tap again to undo">Section ${esc(ANSWERS[2].label)}</button></div>`;
        })() : '';
        const note = checks[q.id]?.note || '';
        const open = note || openNotes.has(q.id);
        return `${secHead}
        <div class="q-row ${a ? 'is-' + a : ''}" data-id="${esc(q.id)}">
          <span class="q-text"><span class="q-label"><b class="q-no-in">${i + 1}:</b> ${esc(q.text)}${isNaDefault(q.id) ? ` <small class="muted q-nadef">${esc(NA_NOTE)}</small>` : ''}${q.removed ? ` <small class="muted">(${q.hidden ? 'hidden question' : 'removed from list'})</small>` : ''}</span>
            <button type="button" class="q-note-btn ${note ? 'has-note' : ''}" aria-label="${note ? 'Edit note' : 'Add a note'}" aria-expanded="${!!open}">${icon('pencil')}<span>${note ? 'Note' : 'Note'}</span></button></span>
          <span class="q-ans" role="group" aria-label="Answer">
            ${ANSWERS.map((x) => `<button type="button" class="q-btn q-${x.id}" data-a="${x.id}" aria-pressed="${a === x.id}">${x.label}</button>`).join('')}
          </span>
          ${open ? `<textarea class="q-note" id="q-note-${esc(q.id)}" rows="2" placeholder="Note on this check, e.g. closer leaking oil">${esc(note)}</textarea>` : ''}
        </div>`;
      }).join('')
      : '<p class="muted small q-empty">No questions for this checklist yet. Tap <b>Set up</b> to add them.</p>';
    $('#q-edit').innerHTML = qs.length ? `${icon('gear')} Edit questions` : `${icon('plus')} Set up`;
    $$('.q-sec-na', el).forEach((b) => (b.onclick = () => {
      const inSec = qs.filter((x) => secOf(x) === b.dataset.sec);
      const checks = { ...(current.checks || {}) };
      const undo = inSec.every((x) => checks[x.id]?.answer === 'na');
      for (const q of inSec) {
        if (undo) { const note = checks[q.id]?.note; if (note) checks[q.id] = { text: q.text, note }; else delete checks[q.id]; }
        else checks[q.id] = { ...checks[q.id], text: q.text, answer: 'na' };
      }
      queue(autoFail({ checks }));
      drawQuestions();
    }));
    $$('.q-row', el).forEach((row) => {
      $$('.q-btn', row).forEach((b) => (b.onclick = () => {
        const q = qs.find((x) => x.id === row.dataset.id);
        const checks = { ...(current.checks || {}) };
        const prev = checks[q.id]?.answer;
        const keepNote = checks[q.id]?.note;
        if (prev === b.dataset.a) {
          // tap again to clear the answer (a note stays)
          if (keepNote) checks[q.id] = { text: q.text, note: keepNote };
          else delete checks[q.id];
        } else checks[q.id] = { ...checks[q.id], text: q.text, answer: b.dataset.a };
        queue(autoFail({ checks }));
        drawQuestions();
      }));
      const id = row.dataset.id;
      $('.q-note-btn', row).onclick = () => {
        if (openNotes.has(id) && !(current.checks?.[id]?.note)) openNotes.delete(id);
        else openNotes.add(id);
        drawQuestions();
        $(`#q-note-${CSS.escape(id)}`)?.focus();
      };
      const ta = $('.q-note', row);
      if (ta) ta.oninput = () => {
        const q = qs.find((x) => x.id === id);
        const checks = { ...(current.checks || {}) };
        const v = ta.value;
        if (v.trim()) checks[id] = { ...checks[id], text: q.text, note: v };
        else if (checks[id]) {
          const { note, ...rest } = checks[id];
          if (rest.answer) checks[id] = rest;
          else delete checks[id];
        }
        queue({ checks });
        const btn = $('.q-note-btn', row);
        btn.classList.toggle('has-note', !!v.trim());
      };
    });
  };
  drawQuestions();
  $('#q-kind')?.addEventListener('click', async () => {
    const k = await pickKind('Which check for this door?', kindNow, { noDrawing: true });
    if (!k || k === kindNow) return;
    if (Object.keys(current.checks || {}).length && !(await confirmBox('Change the check?', `Answers already given stay on the door's record, but the questions shown will be the ${esc(kitOf(k).name)} list.`, 'Change', false))) return;
    queue({ kind: k });
    await flushSave();
    drawSheet(await db.get('doors', door.id));
  });
  $('#q-edit').onclick = async () => {
    await flushSave();
    go({ view: 'settings', focus: 's-qs', setKind: kindNow });
  };
  // All No action / All Action: set every question; tap the same one again to
  // put the answers back as they were, or tap the other to switch across.
  let beforeAll = null;
  const toggleAll = (answer) => {
    const qs = questionsFor(current, kq() || []).filter((q) => !isNaDefault(q.id));
    const cur = current.checks || {};
    const allAre = (a) => qs.length > 0 && qs.every((q) => cur[q.id]?.answer === a);
    let checks;
    if (allAre(answer)) {
      checks = beforeAll ? { ...beforeAll } : Object.fromEntries(Object.entries(cur).filter(([, c]) => c?.note).map(([k, c]) => [k, { text: c.text, note: c.note }]));
      beforeAll = null;
    } else {
      if (!beforeAll || !(allAre('pass') || allAre('fail'))) beforeAll = { ...cur };
      checks = { ...cur };
      for (const q of qs) checks[q.id] = { ...checks[q.id], text: q.text, answer };
    }
    restMemo.delete(door.id);
    queue(autoFail({ checks }));
    drawQuestions();
  };
  $('#q-all-pass').onclick = () => toggleAll('pass');
  $('#q-all-fail').onclick = () => toggleAll('fail');

  // Rest N/A: answer only the questions left unanswered (e.g. a door with no
  // glazing). Tap again to clear just those.
  const restStillSet = (memo) => memo.ids.length > 0 && memo.ids.every((id) => (current.checks || {})[id]?.answer === memo.answer);
  const toggleRest = (answer) => {
    const qs = questionsFor(current, kq() || []);
    const checks = { ...(current.checks || {}) };
    const memo = restMemo.get(door.id);
    if (memo && restStillSet(memo)) {
      if (memo.answer === answer) {
        for (const id of memo.ids) {
          // undo, keeping any note
          if (checks[id]?.note) checks[id] = { text: checks[id].text, note: checks[id].note };
          else delete checks[id];
        }
        restMemo.delete(door.id);
      } else {
        for (const id of memo.ids) checks[id] = { ...checks[id], answer }; // switch across
        memo.answer = answer;
      }
    } else {
      const ids = qs.filter((q) => !checks[q.id]?.answer).map((q) => q.id);
      if (!ids.length) return toast('Every question already has an answer.');
      for (const q of qs) if (ids.includes(q.id)) checks[q.id] = { ...checks[q.id], text: q.text, answer };
      restMemo.set(door.id, { answer, ids });
    }
    queue(autoFail({ checks }));
    drawQuestions();
  };
  $('#q-rest-na').onclick = () => toggleRest('na');
  $('#q-rest-pass').onclick = () => toggleRest('pass');
  $('#q-rest-fail').onclick = () => toggleRest('fail');

  // Arrange: show / hide each question and slide them into your order.
  // This changes the question list used for every door.
  const drawArrange = () => {
    const list = (kq() || []).filter((q) => q.text?.trim());
    $('#questions').innerHTML = `
      <p class="muted small arr-note">Drag ${icon('grip')} to move a question, or use the arrows. Tap ${icon('eye')} to hide a question you don't use. This sets the order for every door.</p>
      <div class="arr-list" id="arr-list">
        ${list.map((q, i) => `
          <div class="q-arr ${q.hidden ? 'is-hidden' : ''}" data-id="${esc(q.id)}">
            <button type="button" class="grip" aria-label="Drag to move">${icon('grip')}</button>
            <span class="q-arr-text">${esc(q.text)}</span>
            <span class="q-arr-btns">
              <button type="button" class="icon-btn sm arr-up" aria-label="Move up" ${i ? '' : 'disabled'}>${icon('up')}</button>
              <button type="button" class="icon-btn sm arr-down" aria-label="Move down" ${i < list.length - 1 ? '' : 'disabled'}>${icon('down')}</button>
              <button type="button" class="icon-btn sm arr-eye" aria-label="${q.hidden ? 'Show question' : 'Hide question'}" aria-pressed="${!q.hidden}">${icon(q.hidden ? 'eyeOff' : 'eye')}</button>
            </span>
          </div>`).join('')}
      </div>`;
    const saveOrder = async (ids) => {
      const byId = Object.fromEntries((kq() || []).map((q) => [q.id, q]));
      const rest = (kq() || []).filter((q) => !ids.includes(q.id));
      await saveKit({ questions: [...ids.map((id) => byId[id]).filter(Boolean), ...rest] });
      drawQuestions();
    };
    makeSortable($('#arr-list'), saveOrder);
    $$('.q-arr', el).forEach((row) => {
      const id = row.dataset.id;
      const ids = () => $$('.q-arr', el).map((r) => r.dataset.id);
      $('.arr-up', row).onclick = () => {
        const o = ids();
        const i = o.indexOf(id);
        if (i > 0) [o[i - 1], o[i]] = [o[i], o[i - 1]];
        saveOrder(o);
      };
      $('.arr-down', row).onclick = () => {
        const o = ids();
        const i = o.indexOf(id);
        if (i < o.length - 1) [o[i + 1], o[i]] = [o[i], o[i + 1]];
        saveOrder(o);
      };
      $('.arr-eye', row).onclick = async () => {
        await saveKit({ questions: kq().map((q) => (q.id === id ? { ...q, hidden: !q.hidden } : q)) });
        queue(autoFail({}));
        drawQuestions();
      };
    });
  };
  $('#q-arrange').onclick = () => {
    arranging = !arranging;
    drawQuestions();
  };

  // recommended actions (several per door)
  const drawActions = () => {
    const list = doorActions(current);
    $('#act-n').textContent = list.length ? `(${list.length})` : '';
    $('#actions').innerHTML = list.length
      ? `<div class="tag-list">${list.map((a, i) => `<span class="tag" data-i="${i}">${esc(a)}<button type="button" class="tag-x" aria-label="Remove ${esc(a)}">${icon('close')}</button></span>`).join('')}</div>`
      : '<p class="muted small">No actions added.</p>';
    $$('.tag', el).forEach((t) => ($('.tag-x', t).onclick = () => {
      const actions = doorActions(current).filter((_, j) => j !== Number(t.dataset.i));
      queue({ actions, action: '' });
      drawActions();
    }));
  };
  drawActions();
  $('#add-action').onclick = async () => {
    const picked = await pickActions(doorActions(current));
    if (!picked?.length) return;
    queue({ actions: [...doorActions(current), ...picked], action: '' });
    drawActions();
  };

  // fire safety signs: several types per door, each with a quantity
  const drawSigns = () => {
    const list = current.signs || [];
    const priced = (lists.materials || []).filter((m) => matCat(m) === 'Signs' && m.name?.trim());
    const types = [...new Set([...(priced.length ? priced.map((m) => m.name) : DEFAULT_SIGNS), ...list.map((x) => x.type)])];
    const need = signsNeeded(current).reduce((a, x) => a + (Number(x.qty) || 0), 0);
    $('#sign-n').textContent = list.length ? `${need} needed` : '';
    $('#sign-add').innerHTML = types.map((t) => `<button type="button" class="chip sign-chip ${list.some((x) => x.type === t) ? 'is-on' : ''}" data-t="${esc(t)}">${icon('plus')} ${esc(t)}</button>`).join('')
      + `<button type="button" class="chip sign-chip" data-t="">${icon('pencil')} Other…</button>`;
    $('#signs').innerHTML = list.length ? list.map((x, i) => `
      <div class="sign-row ${x.state === 'fitted' ? 'is-fitted' : ''}" data-i="${i}">
        <div class="sign-top"><b>${esc(x.type)}</b><button class="icon-btn sm sign-del" aria-label="Remove sign">${icon('close')}</button></div>
        <div class="sign-ctl">
          <span class="stepper"><button type="button" class="sign-minus" aria-label="One fewer">−</button><input class="sign-qty" type="number" inputmode="numeric" min="0" value="${esc(x.qty ?? 1)}" aria-label="Quantity"><button type="button" class="sign-plus" aria-label="One more">+</button></span>
          <select class="sign-face" aria-label="Which face">${['', ...SIGN_FACES].map((f) => `<option value="${esc(f)}" ${f === (x.face || '') ? 'selected' : ''}>${f || 'Face…'}</option>`).join('')}</select>
          <span class="seg sign-state" role="group"><button type="button" class="seg-btn ${x.state !== 'fitted' ? 'is-on' : ''}" data-s="needed">Needed</button><button type="button" class="seg-btn ${x.state === 'fitted' ? 'is-on' : ''}" data-s="fitted">Fitted</button></span>
        </div>
      </div>`).join('') : '<p class="muted small">No signs recorded. Tap a sign above to add it; tap again for another face.</p>';
    const set = (i, patch) => queue({ signs: current.signs.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
    $$('.sign-chip', el).forEach((c) => (c.onclick = async () => {
      let t = c.dataset.t;
      if (!t) {
        const r = await dialog({ title: 'Other sign', body: '<label class="field"><span>Sign wording</span><input name="t" required placeholder="e.g. Fire escape route"></label><label class="check-line"><input type="checkbox" name="keep" checked> Add to my price list (Signs)</label>', buttons: [{ label: 'Cancel', value: false }, { label: 'Add', value: true, kind: 'primary' }] });
        if (r.value !== true || !r.data.t.trim()) return;
        t = r.data.t.trim();
        if (r.data.keep && !(lists.materials || []).some((m) => m.name === t)) await saveLists({ materials: [...(lists.materials || []), { id: db.uid(), cat: 'Signs', name: t, unit: 'each', cost: 0 }] });
      }
      const pm = (lists.materials || []).find((m) => m.name === t && matCat(m) === 'Signs');
      queue({ signs: [...(current.signs || []), { type: t, qty: 1, face: '', state: 'needed', cost: Number(pm?.cost) || 0 }] });
      drawSigns();
    }));
    $$('.sign-row', el).forEach((row) => {
      const i = Number(row.dataset.i);
      const qty = $('.sign-qty', row);
      const setQty = (n) => { qty.value = Math.max(0, n); set(i, { qty: Number(qty.value) }); $('#sign-n').textContent = `${signsNeeded(current).reduce((a, x) => a + (Number(x.qty) || 0), 0)} needed`; };
      qty.oninput = () => setQty(Number(qty.value) || 0);
      $('.sign-minus', row).onclick = () => setQty((Number(qty.value) || 0) - 1);
      $('.sign-plus', row).onclick = () => setQty((Number(qty.value) || 0) + 1);
      $('.sign-face', row).onchange = (e) => set(i, { face: e.target.value });
      $$('.sign-state .seg-btn', row).forEach((b) => (b.onclick = () => { set(i, { state: b.dataset.s }); drawSigns(); }));
      $('.sign-del', row).onclick = () => { queue({ signs: current.signs.filter((_, j) => j !== i) }); drawSigns(); };
    });
  };
  drawSigns();

  // materials with costs
  const drawMaterials = () => {
    const list = current.materials || [];
    $('#materials').innerHTML = list.length
      ? list.map((m, i) => `
        <div class="mat" data-i="${i}">
          <div class="defect-top"><b>${esc(m.name)}${m.forKey ? `<small class="mat-for">for: ${esc(m.forKey.slice(2))}</small>` : ''}</b>
            <span class="row-btns"><button class="btn ghost sm mat-dup" title="Add another size or type of this material">${icon('plus')} size</button>
            <button class="icon-btn sm mat-del" aria-label="Remove material">${icon('close')}</button></span></div>
          <label class="field"><span>Size / type</span><input class="mat-spec" id="mat-spec-${i}" value="${esc(m.spec || '')}" placeholder="e.g. 15 × 4 mm, white, combined" autocomplete="off"></label>
          <div class="mat-fields">
            <label class="field"><span>Qty${m.unit ? ' (' + esc(m.unit) + ')' : ''}</span><input type="number" inputmode="decimal" min="0" step="any" class="mat-qty" id="mat-qty-${i}" value="${esc(m.qty ?? 1)}"></label>
            <label class="field money-f"><span>Material € ex VAT</span><input type="number" inputmode="decimal" min="0" step="0.01" class="mat-cost" id="mat-cost-${i}" value="${esc(m.cost ?? 0)}"></label>
            <label class="field money-f"><span>Labour € ex VAT</span><input type="number" inputmode="decimal" min="0" step="0.01" class="mat-lab" id="mat-lab-${i}" value="${esc(m.labour ?? 0)}"></label>
            <div class="mat-line"><span>Line</span><b class="mat-total">${euro((Number(m.qty) || 0) * ((Number(m.cost) || 0) + (Number(m.labour) || 0)))}</b></div>
          </div>
        </div>`).join('') + `<div class="mat-sum mat-sum3"><span>Materials <b id="mat-sum">${euro(materialsTotal(current))}</b></span><span>Labour <b id="lab-sum">${euro(labourTotal(current))}</b></span><span>Total <small class="muted">ex VAT, before margin</small> <b id="all-sum">${euro(materialsTotal(current) + labourTotal(current))}</b></span></div>`
      : '<p class="muted small">No materials added.</p>';
    $$('.mat', el).forEach((row) => {
      const i = Number(row.dataset.i);
      const upd = () => {
        const materials = current.materials.map((m, j) => (j === i ? { ...m, qty: Number($('.mat-qty', row).value) || 0, cost: Number($('.mat-cost', row).value) || 0, labour: Number($('.mat-lab', row).value) || 0 } : m));
        queue({ materials });
        const m = materials[i];
        $('.mat-total', row).textContent = euro(m.qty * (m.cost + m.labour));
        $('#mat-sum').textContent = euro(materialsTotal(current));
        $('#lab-sum').textContent = euro(labourTotal(current));
        $('#all-sum').textContent = euro(materialsTotal(current) + labourTotal(current));
      };
      $('.mat-qty', row).oninput = upd;
      $('.mat-cost', row).oninput = upd;
      $('.mat-lab', row).oninput = upd;
      $('.mat-spec', row).oninput = (e) => {
        queue({ materials: current.materials.map((m, j) => (j === i ? { ...m, spec: e.target.value } : m)) });
      };
      $('.mat-dup', row).onclick = () => {
        const m = current.materials[i];
        const materials = [...current.materials];
        materials.splice(i + 1, 0, { ...m, id: db.uid(), spec: '', qty: 1 });
        queue({ materials });
        drawMaterials();
        $(`#mat-spec-${i + 1}`)?.focus();
      };
      $('.mat-del', row).onclick = () => {
        queue({ materials: current.materials.filter((_, j) => j !== i) });
        drawMaterials();
      };
    });
  };
  drawMaterials();
  const showFill = () => {
    const u = uncostedFails(current, kq() || [], mlist());
    const b = $('#fill-mats');
    b.hidden = !u.count;
    b.innerHTML = `${icon('check')} Cost all fails (${u.count})`;
    const n = $('#cost-fails');
    n.hidden = !u.count;
    n.innerHTML = u.count ? `${icon('sheet')}<span>${[u.qs.length ? `${u.qs.length} failed check${u.qs.length > 1 ? 's have' : ' has'} no defect` : '', u.defs.length ? `${u.defs.length} defect${u.defs.length > 1 ? 's have' : ' has'} no product` : ''].filter(Boolean).join(' and ')}, so ${u.count > 1 ? "they're" : "it's"} not on the repairs or pricing yet. <button type="button" class="link-btn cost-fails-btn">Cost all fails</button></span>` : '';
    $('.cost-fails-btn', n)?.addEventListener('click', costFails);
  };
  const costFails = () => {
    const r = costAllFails(current, kq() || [], kd() || [], mlist(), db.uid);
    queue({ defects: r.defects, materials: r.materials });
    drawDefects();
    drawMaterials();
    showFill();
    toast([r.addedDefects ? `${r.addedDefects} defect${r.addedDefects > 1 ? 's' : ''}` : '', r.addedProducts ? `${r.addedProducts} product${r.addedProducts > 1 ? 's' : ''}` : ''].filter(Boolean).join(' and ') + ' added');
  };
  showFill();
  $('#fill-mats').onclick = costFails;
  $('#add-material').onclick = async () => {
    const picked = await pickMaterials();
    if (!picked?.length) return;
    queue({ materials: [...(current.materials || []), ...picked] });
    drawMaterials();
  };

  // photos
  const drawPhotos = async () => {
    const photos = (await db.doorPhotos(door.id)).filter((p) => photoInView(p, { ...current, _current: true }));
    if (!$('#photos')) return; // the door was closed while this loaded
    const nv = photos.filter(isVideo).length;
    $('#ph-n').textContent = photos.length ? `(${photos.length - nv} photo${photos.length - nv === 1 ? '' : 's'}${nv ? `, ${nv} video${nv === 1 ? '' : 's'}` : ''})` : '';
    $('#photos').innerHTML = photos.length
      ? photos.map((p) => isVideo(p)
        ? `<button class="photo is-video" data-id="${p.id}" aria-label="Play video"><img alt="" src="${objUrl(p.thumb)}"><span class="play">${icon('play')}</span><span class="dur">${esc(fmtDuration(p.duration))}</span>${p.link ? `<span class="has-link">${icon('link')}</span>` : ''}</button>`
        : `<button class="photo ${p.defectKey ? 'is-def' : ''}" data-id="${p.id}"><img alt="Door photo" src="${objUrl(p.thumb)}">${p.defectKey ? '<span class="ph-def-tag">Fail</span>' : ''}${p.stage ? `<span class="ph-stage-tag st-${esc(p.stage)}">${esc(stageLabel(p.stage))}</span>` : ''}</button>`).join('')
      : '<p class="muted small">No photos or videos yet.</p>';
    $$('.photo', el).forEach((b) => (b.onclick = () => openPhoto(photos.find((p) => p.id === b.dataset.id), drawPhotos, { stages: kitOf(kindNow).base === 'fstop' })));
  };
  drawPhotos();
  drawPhotosRef = () => { drawPhotos(); };
  $$('.ph-stage .chip', el).forEach((c) => (c.onclick = () => $$('.ph-stage .chip', el).forEach((x) => x.classList.toggle('is-on', x === c))));
  const addPhotos = async (files) => {
    if (!files.length) return;
    const bz = busy('Saving…');
    try {
      let bigVideo = false;
      for (const f of files) {
        if (f.type.startsWith('video/') || /\.(mov|mp4|m4v|webm|3gp)$/i.test(f.name)) {
          bz.update('Saving video…');
          const info = await videoInfo(f);
          await db.put('photos', {
            id: db.uid(), projectId: door.projectId, doorId: door.id, kind: 'video', inspection: current.inspectedOn || '',
            blob: f, mime: f.type || 'video/mp4', size: f.size, name: f.name, link: '', ...info,
          });
          if (f.size > 150 * 1048576) bigVideo = true;
        } else {
          bz.update('Saving photo…');
          const { blob, thumb, width, height } = await compressImage(f, 1600, 0.8);
          const gps = lists.gps !== false ? await getPosition({ timeout: 4000 }) : null;
          const stage = $('.ph-stage .chip.is-on', el)?.dataset.stage || '';
          await db.put('photos', { id: db.uid(), projectId: door.projectId, doorId: door.id, inspection: current.inspectedOn || '', blob, thumb, width, height, ...(gps ? { gps } : {}), ...(stage ? { stage } : {}) });
        }
      }
      bz.done();
      const nVid = files.filter((f) => f.type.startsWith('video/') || /\.(mov|mp4|m4v|webm|3gp)$/i.test(f.name)).length;
      const nPh = files.length - nVid;
      await flushSave();
      await logEvent(door.id, [nPh ? `Added ${nPh} photo${nPh > 1 ? 's' : ''}` : '', nVid ? `Added ${nVid} video${nVid > 1 ? 's' : ''}` : ''].filter(Boolean).join(', '));
      drawPhotos();
      drawHistory();
      if (bigVideo) toast('Large video saved. Short clips (under a minute) keep the phone from filling up.');
    } catch (e) {
      bz.done();
      toast('Could not save: ' + e.message, 'error');
    }
  };
  $('#ph-cam').onchange = (e) => { addPhotos([...e.target.files]); e.target.value = ''; };
  $('#ph-lib').onchange = (e) => { addPhotos([...e.target.files]); e.target.value = ''; };
  $('#ph-vid').onchange = (e) => { addPhotos([...e.target.files]); e.target.value = ''; };

  // history: earlier inspections and the change log
  let showAllLog = false;
  const drawHistory = async () => {
    const d = (await db.get('doors', door.id)) || current;
    const hist = current.history || [];
    const allPhotos = await db.doorPhotos(door.id);
    const pill = (st) => {
      const x = statusById[st || 'not_inspected'];
      return `<span class="status-pill" style="--c:${x.color}">${esc(x.short)}</span>`;
    };
    const log = [...(d.log || [])].reverse();
    const shown = showAllLog ? log : log.slice(0, 12);
    if (!$('#history')) return; // the door was closed while this loaded
    $('#history').innerHTML = `
      <div class="insp-list">
        <div class="insp is-current">
          <span class="insp-date"><b>${current.inspectedOn ? esc(fmtDate(current.inspectedOn)) : 'No date yet'}</b><small>Current inspection</small></span>
          ${pill(current.status)}
        </div>
        ${hist.map((h, i) => {
          const n = allPhotos.filter((p) => photoInView(p, { ...h, _current: false })).length;
          return `
          <div class="insp" data-i="${i}">
            <span class="insp-date"><b>${h.inspectedOn ? esc(fmtDate(h.inspectedOn)) : '(no date)'}</b>
              <small>${(h.defects || []).length} defect${(h.defects || []).length === 1 ? '' : 's'} · ${n} photo${n === 1 ? '' : 's'}${h.inspectedBy ? ' · ' + esc(h.inspectedBy) : ''}</small></span>
            ${pill(h.status)}
            <button class="btn sm insp-view">View</button>
          </div>`;
        }).join('')}
      </div>
      <h4 class="log-head">Change log</h4>
      ${shown.length ? `<ol class="log">${shown.map((e) => `
        <li><time>${esc(new Date(e.at).toLocaleString('en-IE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }))}${e.by ? ' · ' + esc(e.by) : ''}</time><span>${esc(e.text)}</span></li>`).join('')}</ol>`
        : '<p class="muted small">No changes recorded yet.</p>'}
      ${log.length > 12 ? `<button class="btn ghost sm" id="log-more">${showAllLog ? 'Show fewer' : `Show all ${log.length} changes`}</button>` : ''}`;
    $('#log-more')?.addEventListener('click', () => { showAllLog = !showAllLog; drawHistory(); });
    $$('.insp-view', el).forEach((b) => (b.onclick = () => {
      const i = Number(b.closest('.insp').dataset.i);
      viewInspection(current, hist[i], allPhotos, async () => {
        const h = hist[i];
        queue({ history: hist.filter((_, j) => j !== i) });
        await flushSave();
        for (const p of allPhotos.filter((p) => photoInView(p, { ...h, _current: false }))) await db.remove('photos', p.id);
        toast('Inspection record deleted');
        await redraw();
      });
    }));
  };
  drawHistory();
  afterSave = (id) => id === door.id && $('#history') && drawHistory();
  $('#new-insp').onclick = async () => {
    if (!(await confirmBox('Start a new inspection?', `A copy of the current inspection${current.inspectedOn ? ' (' + fmtDate(current.inspectedOn) + ')' : ''} is kept in this door's history with its photos. Everything carries forward to a new inspection dated today: status, checklist answers, defects, actions, materials and notes. Then change only what's different.`, 'Start new inspection', false))) return;
    // carry everything forward; only the date (and who is inspecting) changes
    await archive({ inspectedOn: today(), inspectedBy: lists.inspector || current.inspectedBy || '' }, `New inspection started ${fmtDate(today())}; previous details carried forward`);
  };

  // actions
  $('#sh-move')?.addEventListener('click', async () => {
    await flushSave();
    const id = door.id;
    back();
    setTimeout(() => setMode('move', id), 50);
  });
  $('#sh-show')?.addEventListener('click', async () => {
    await flushSave();
    go({ view: 'plan', projectId: door.projectId, planId: door.planId, focusDoor: door.id }, { replace: true });
  });
  $('#sh-place')?.addEventListener('click', async () => {
    await flushSave();
    placeDoor(door);
  });
  // zones: a number and name on a door join the site's list; a name changed on a door updates the list (owner, 3 Dec 2026)
  const saveZone = async (no, name) => {
    no = String(no || '').trim(); name = String(name || '').trim();
    if (!no) return;
    const p = await db.get('projects', door.projectId);
    const zones = [...(p.zones || [])];
    const i = zones.findIndex((z) => String(z.no) === no);
    if (i >= 0 && (zones[i].name || '') === name) return;
    if (i >= 0 && !name) return; // a blank name never wipes the list's name
    if (i >= 0) zones[i] = { ...zones[i], no, name };
    else zones.push({ no, name });
    zones.sort((x, y) => String(x.no).localeCompare(String(y.no), undefined, { numeric: true }));
    await db.put('projects', { ...p, zones });
    zoneMap.set(no, name);
  };
  const redrawZones = () => {
    const sel = $('#f-zone');
    if (sel) sel.innerHTML = zoneOpts([...zoneMap.entries()].sort((x, y) => x[0].localeCompare(y[0], undefined, { numeric: true })), current.zoneNo);
  };
  $('#f-zone')?.addEventListener('change', async (e) => {
    const sel = e.target;
    let no = sel.value;
    let name = '';
    if (no === '__new') {
      const r = await dialog({
        title: 'New fire alarm zone',
        body: `<label class="field"><span>Zone number</span><input name="no" inputmode="numeric" autocomplete="off" required></label>
          <label class="field"><span>Zone name</span><input name="name" autocomplete="off" placeholder="e.g. East wing ground floor"></label>`,
        buttons: [{ label: 'Cancel', value: false }, { label: 'Add zone', value: true, kind: 'primary' }],
      });
      no = r.value ? String(r.data.no || '').trim().replace(/^zone\s*/i, '') : '';
      if (!no) { sel.value = current.zoneNo || ''; return; }
      name = String(r.data.name || '').trim() || zoneMap.get(no) || '';
      await saveZone(no, name);
    } else {
      name = no ? zoneMap.get(no) || '' : '';
    }
    $('#f-zname').value = name;
    queue({ zoneNo: no, zoneName: name });
    current.zoneNo = no;
    redrawZones();
    Object.assign(lastZone, { planId: door.planId, no, name });
  });
  $('#f-zname')?.addEventListener('change', () => { saveZone(current.zoneNo || $('#f-zone')?.value, $('#f-zname').value).then(redrawZones); });
  $('#sh-dup').onclick = () => duplicateDoor(current);
  $('#sh-copyto').onclick = () => duplicateDoor(current, { other: true });
  $('#sh-form').onclick = async () => {
    await flushSave();
    const tpls = await formTpls();
    if (tpls.length === 1) { startForm(tpls[0], { projectId: current.projectId, planId: current.planId || '', doorId: current.id }); return; }
    const r = await dialog({ pickOnTap: 't', title: 'Fill in a form for this door', body: tpls.map((t, i) => `<label class="check-line"><input type="radio" name="t" value="${esc(t.id)}" ${i === 0 ? 'checked' : ''}> <span>${esc(t.name)}</span></label>`).join(''), buttons: [{ label: 'Cancel', value: false }, { label: 'Next', value: true, kind: 'primary' }] });
    if (r.value !== true) return;
    const t = tpls.find((x) => x.id === r.data.t); if (!t) return;
    startForm(t, { projectId: current.projectId, planId: current.planId || '', doorId: current.id });
  };
  $('#sh-logbook').onclick = async () => { await flushSave(); const pr = await db.get('projects', current.projectId); doorLogbook(pr || { id: current.projectId }, [await db.get('doors', current.id)], true); };
  // History › this door on other services (copies made for other months / drawings)
  doorFamily(current).then((fam) => {
    const box = $('#fam-list');
    const others = fam.filter((f) => f.door.id !== current.id);
    if (!box || !others.length) return;
    box.innerHTML = `<h4 class="fam-h">This door on other services (${others.length})</h4>${others.map((f, i) => `<button type="button" class="fam-row" data-i="${i}"><span>${esc(famLabel(f))}</span><b class="fam-st" style="color:${statusById[f.door.status || 'not_inspected']?.color || 'inherit'}">${esc(statusById[f.door.status || 'not_inspected']?.label || '')}</b></button>`).join('')}`;
    $$('.fam-row', box).forEach((b) => (b.onclick = async () => { await flushSave(); openFamDoor(others[+b.dataset.i]); }));
  });
  $('#f-iron')?.addEventListener('change', (e) => queue({ ironMaint: e.target.checked }));

  // Replacement: one drop-down; choosing a replacement opens its fields
  const openSecs = new Set();
  const closedSecs = new Set();
  const drawClear = () => {
    const box = $('#rep-clear');
    if (!box) return;
    const on = !!current.replacement && kitOf(kindNow).base === 'fd';
    box.hidden = !on;
    if (!on) return;
    const c = current.clearOp;
    box.innerHTML = `<div class="co-pin"><span><small>Clear opening at 90°</small><b class="${c ? (typeof c.req === 'number' && c.clear < c.req ? 'co-bad' : 'co-ok') : ''}">${c ? esc(coLine(c)) : 'Not worked out yet'}</b>${c ? `<small class="muted">${esc(fmtDate(c.at))}${c.why ? ' · ' + esc(c.why) : ''}</small>` : ''}</span><button type="button" class="btn sm" id="co-open">${icon('ruler')} ${c ? 'Change' : 'Work it out'}</button></div>`;
    $('#co-open').onclick = async () => {
      const w = Number(String(current.attrs?.w ?? '').replace(',', '.'));
      const init = current.clearOp?.params || { ...(lists.coLast || {}), ...(w > 0 ? { mode: 'wall', wall: w } : {}) };
      const res = await clearOpeningDialog(init, true);
      if (!res) return;
      queue({ clearOp: res });
      const { wall, between, leafW, ...keep } = res.params; saveLists({ coLast: keep });
      drawClear();
    };
  };
  const drawFsDoc = async () => {
    const box = $('#fs-doc');
    if (!box) return;
    const f = current.fsDocId ? (await db.get('files', current.fsDocId)) : null;
    box.innerHTML = `<div class="fs-doc"><span>${icon('file')} <b>Data sheet / certificate:</b> ${f && !f.deleted ? esc(f.name) : '<span class="muted">none linked</span>'}</span>
      <span class="row-btns">${f && !f.deleted ? '<button type="button" class="btn sm" id="fs-doc-open">Open</button>' : ''}<button type="button" class="btn sm" id="fs-doc-pick">${f ? 'Change' : 'Link a file'}</button></span></div>`;
    $('#fs-doc-open', box)?.addEventListener('click', () => openFile(f));
    $('#fs-doc-pick', box).onclick = async () => {
      const files = [...(await projectFiles(current.projectId)).map((x) => ({ ...x, _where: 'This site' })), ...(await projectFiles(LIB)).map((x) => ({ ...x, _where: 'My files' }))].filter((x) => !x.deleted && !x.appGuide);
      if (!files.length) return toast('No files yet: add the data sheet in My files › Technical guidance or the site\'s Files first.');
      const r = await dialog({
        title: 'Link a data sheet / certificate',
        body: `<p class="small">The product data sheet, test report, ETA or certificate for this seal. Its name goes on the register.</p>
          <input type="search" id="fsd-q" placeholder="Search files" autocomplete="off">
          <div class="fsd-list">${files.map((x) => `<label class="lab-opt" data-n="${esc((x.name + ' ' + (x.folder || '')).toLowerCase())}"><input type="radio" name="fid" value="${esc(x.id)}" ${x.id === current.fsDocId ? 'checked' : ''}> ${esc(x.name)} <small class="muted">${esc(x._where)}${x.folder ? ' › ' + esc(x.folder) : ''}</small></label>`).join('')}</div>`,
        buttons: [...(current.fsDocId ? [{ label: 'Remove link', value: 'clear' }] : []), { label: 'Cancel', value: false }, { label: 'Link', value: true, kind: 'primary' }],
        onOpen: (fm) => { $('#fsd-q', fm).oninput = (e) => { const t = e.target.value.toLowerCase(); $$('.fsd-list .lab-opt', fm).forEach((l) => (l.hidden = !l.dataset.n.includes(t))); }; },
      });
      if (r.value === 'clear') queue({ fsDocId: '' });
      else if (r.value === true && r.data.fid) queue({ fsDocId: r.data.fid });
      else return;
      drawFsDoc();
    };
  };
  const drawRep = () => {
    drawClear();
    drawFsDoc();
    const box = $('#rep-fields');
    if (!box) return;
    const secs = sectionsFor(lists.fieldSections || DEFAULT_FIELD_SECTIONS, current, kitOf(kindNow), kindNow);
    const sw = switchSectionsFor(lists.fieldSections || DEFAULT_FIELD_SECTIONS, kitOf(kindNow), kindNow);
    $('#rep-switches').innerHTML = sw.map((x) => `<label class="check-line rep-switch"><input type="checkbox" data-switch="${esc(x.id)}" ${current.switches?.[x.id] ? 'checked' : ''}> ${esc(x.switchLabel || x.name)}</label>`).join('');
    $$('[data-switch]', $('#rep-switches')).forEach((cb) => (cb.onchange = () => {
      queue({ switches: { ...(current.switches || {}), [cb.dataset.switch]: cb.checked } });
      drawRep();
    }));
    $('#rep-block').hidden = !kitOf(kindNow).base && !secs.length && !(lists.fieldSections || []).some((sc) => sc.when === 'replacement' && (!sc.base || kitOf(kindNow).base === sc.base || kindNow === sc.base));
    const a = current.attrs || {};
    const fieldHtml = (f) => {
      const v = a[f.id] ?? '';
      const id = `fa-${f.id}`;
      if (f.type === 'number') return `<label class="field"><span>${esc(f.label)}</span><span class="unit-in"><input id="${id}" data-attr="${f.id}" data-type="number" inputmode="decimal" value="${esc(v)}" autocomplete="off">${f.unit ? `<em>${esc(f.unit)}</em>` : ''}</span></label>`;
      if (f.type === 'yesno') return `<label class="field"><span>${esc(f.label)}</span><select id="${id}" data-attr="${f.id}"><option value=""></option><option value="yes" ${v === 'yes' ? 'selected' : ''}>Yes</option><option value="no" ${v === 'no' ? 'selected' : ''}>No</option></select></label>`;
      if (f.type === 'list') {
        const opts = [...(f.options || [])];
        const own = v !== '' && !opts.includes(v);
        return `<label class="field"><span>${esc(f.label)}</span><select id="${id}" data-attr="${f.id}" data-list="1"><option value="">Select…</option>${opts.map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}${own ? `<option selected>${esc(v)}</option>` : ''}${f.own ? '<option value="__own">Type your own…</option>' : ''}</select></label>`;
      }
      return f.long
        ? `<label class="field span2"><span>${esc(f.label)}</span><textarea id="${id}" data-attr="${f.id}" rows="2" placeholder="${esc(f.placeholder || '')}">${esc(v)}</textarea></label>`
        : `<label class="field"><span>${esc(f.label)}</span><input id="${id}" data-attr="${f.id}" value="${esc(v)}" placeholder="${esc(f.placeholder || '')}" autocomplete="off"></label>`;
    };
    const filled = (sc) => sc.fields.filter((f) => (a[f.id] ?? '') !== '').length;
    box.innerHTML = secs.map((sc) => sc.when !== 'replacement' ? `
      <details class="rep-sec rep-fold" data-sec="${esc(sc.id)}" ${filled(sc) || openSecs.has(sc.id) || (sc.open && !closedSecs.has(sc.id)) ? 'open' : ''}>
        <summary><span>${esc(sc.name)}</span><small>${filled(sc)} of ${sc.fields.length} filled</small></summary>
        <div class="grid2">${sc.fields.map(fieldHtml).join('')}</div>
      </details>` : `
      <div class="rep-sec">
        <h4>${esc(sc.name)}</h4>
        ${sc.when === 'replacement' ? `<p class="rep-auto"><span>Rating <b>${esc(ratingOf(current) || 'set the door type')}</b></span><span>Swing <b>${esc(swingOf(current) || 'set leaf / swing')}</b></span><span>Supply <b>${esc(SUPPLY[current.replacement] || '')}</b></span></p>` : ''}
        <div class="grid2">${sc.fields.map(fieldHtml).join('')}</div>
        ${sc.when === 'replacement' ? '<button type="button" class="btn sm" id="rep-copy">Copy sizes from another door…</button>' : ''}
      </div>`).join('');
    $$('.rep-fold', box).forEach((d) => d.addEventListener('toggle', () => { if (d.open) { openSecs.add(d.dataset.sec); closedSecs.delete(d.dataset.sec); } else { openSecs.delete(d.dataset.sec); closedSecs.add(d.dataset.sec); } }));
    $$('[data-attr]', box).forEach((inp) => {
      const ev = inp.tagName === 'SELECT' ? 'change' : 'input';
      inp.addEventListener(ev, async () => {
        let val = inp.value;
        if (val === '__own') {
          const r = await dialog({ title: 'Type your own', body: `<label class="field"><span>${esc(inp.closest('.field').querySelector('span').textContent)}</span><input name="v" required autocomplete="off"></label>`, buttons: [{ label: 'Cancel', value: false }, { label: 'Use this', value: true, kind: 'primary' }] });
          if (r.value !== true || !r.data.v.trim()) return drawRep();
          val = r.data.v.trim();
        }
        if (inp.dataset.type === 'number') val = val.trim() === '' ? '' : Number.isFinite(Number(val)) ? Number(val) : val;
        const attrs = { ...(current.attrs || {}) };
        if (val === '') delete attrs[inp.dataset.attr];
        else attrs[inp.dataset.attr] = val;
        queue({ attrs });
        if (inp.dataset.list || inp.value === '__own') drawRep();
      });
    });
    $('#rep-copy')?.addEventListener('click', async () => {
      await flushSave();
      const all = (await db.projectDoors(current.projectId)).filter((d) => d.id !== current.id && Object.keys(d.attrs || {}).length);
      if (!all.length) return toast('No other door in this project has replacement details yet.');
      const r = await dialog({
        title: 'Copy sizes from another door',
        body: `<p class="small">Copies every replacement field (sizes, undercut, finish, seals, glazing, lock…). Anything already typed here is replaced.</p>
          <label class="field"><span>Copy from</span><select name="src">${all.sort((x, y) => (x.pinNo || 0) - (y.pinNo || 0)).map((d) => `<option value="${d.id}">${esc([d.ref || `Pin ${d.pinNo}`, d.location, d.attrs?.h && d.attrs?.w ? `${d.attrs.h} × ${d.attrs.w}` : ''].filter(Boolean).join(' · '))}</option>`).join('')}</select></label>`,
        buttons: [{ label: 'Cancel', value: false }, { label: 'Copy', value: true, kind: 'primary' }],
      });
      if (r.value !== true) return;
      const src = all.find((d) => d.id === r.data.src);
      queue({ attrs: { ...(src.attrs || {}) }, replacement: current.replacement || src.replacement || 'df' });
      drawRep();
      toast(`Copied from ${src.ref || 'pin ' + src.pinNo}`);
    });
  };
  $('#f-repl').onchange = (e) => {
    queue({ replacement: e.target.value });
    drawRep();
    if (state.view === 'plan') refreshPins?.();
  };
  ['#f-type', '#f-leaf'].forEach((sel) => $(sel)?.addEventListener('change', () => setTimeout(drawRep, 0)));
  drawRep();
  $('#sh-copyfrom').onclick = async () => {
    await flushSave();
    const changed = await copyDetailsFrom(await db.get('doors', door.id));
    if (changed) {
      await drawSheet(changed);
      if (state.view === 'plan') refreshPins();
    }
  };
  $('#sh-del').onclick = async () => {
    if (await confirmBox('Delete door?', `Delete pin ${door.pinNo}${door.ref ? ' (' + door.ref + ')' : ''} and its photos?${state.view === 'plan' ? ' You can undo this from the drawing\'s Undo button until you leave the drawing.' : ' This cannot be undone.'}`)) {
      clearTimeout(saveTimer);
      pending = null;
      const keep = await db.get('doors', door.id);
      const keepPhotos = await db.doorPhotos(door.id);
      await db.deleteDoor(door.id);
      if (state.view === 'plan' && keep) {
        pushUndo(`Pin ${keep.pinNo} deleted`, async () => {
          await db.put('doors', keep);
          for (const ph of keepPhotos) await db.put('photos', ph);
        });
      }
      toast(state.view === 'plan' ? 'Door deleted (Undo at the top brings it back)' : 'Door deleted');
      back();
    }
  };

  if (state.isNew) setTimeout(() => $('#f-ref')?.focus(), 250);
}

// Copy a door with all its details (status, checklist, defects, products,
// actions, signs, notes) to a new pin beside it; only the name changes.
// Photos, repair ticks, history and GPS belong to the original and are not copied.
// Pin ref / ID is always a number: 001, 002 … the next after the highest on the site
function nextFreeRef(all) {
  const refs = all.map((d) => (d.ref || '').trim());
  const used = new Set(refs);
  let n = refs.reduce((m, r) => (/^\d+$/.test(r) ? Math.max(m, Number(r)) : m), 0) + 1;
  while (used.has(String(n).padStart(3, '0'))) n++;
  return String(n).padStart(3, '0');
}
async function duplicateDoor(src, { other = false } = {}) {
  await flushSave();
  const d0 = (await db.get('doors', src.id)) || src;
  const all = await db.projectDoors(d0.projectId);
  const suggest = nextFreeRef(all);
  const plans = (await db.projectPlans(d0.projectId)).filter((pl) => pl.id !== d0.planId).sort((a, b) => (a.collection || '').localeCompare(b.collection || '') || (a.order || 0) - (b.order || 0));
  if (other && !plans.length) return toast('There is no other drawing in this project to copy to. Upload one first.');
  const planOpts = plans.map((pl) => `<option value="${pl.id}">${esc([pl.collection, pl.name].filter(Boolean).join(' › '))}</option>`).join('');
  const item = kitOf(kindOfDoor(d0, await db.get('plans', d0.planId))).item.toLowerCase();
  const r = await dialog({
    title: other ? `Copy ${item} to another drawing` : `Duplicate ${item}`,
    body: `${other ? `<fieldset class="lab-set"><legend>What is the copy?</legend>
        <label class="lab-opt"><input type="radio" name="how" value="same" checked> <span><b>Same door, another service</b> (e.g. next month's drawing): keeps its pin number, ref and all its details; its door label opens the newest copy</span></label>
        <label class="lab-opt"><input type="radio" name="how" value="new"> <span><b>A different door like this one</b>: a new pin number and ref, same details</span></label>
      </fieldset>` : ''}
      <p class="small" id="dup-note">Makes a new pin ${other ? 'on the drawing you pick' : `next to pin ${d0.pinNo}`} with the same details as pin ${d0.pinNo}: status, checklist, defects and products, actions, signs and notes. Photos are not copied.</p>
      ${other ? `<label class="field"><span>Copy to drawing</span><select name="plan">${planOpts}</select><small class="muted">It lands in the same spot on that drawing; press and hold the pin to drag it into place.</small></label>` : ''}
      <div id="dup-new" ${other ? 'hidden' : ''}>
      <label class="field"><span>New pin ref / ID</span><input name="ref" value="${esc(suggest)}" ${other ? '' : 'required'} autocomplete="off"></label>
      <label class="field"><span>Location / room</span><input name="location" value="${esc(d0.location || '')}" autocomplete="off"></label>
      </div>`,
    buttons: [{ label: 'Cancel', value: false }, { label: other ? 'Copy' : 'Duplicate', value: true, kind: 'primary' }],
    onOpen: (f) => $$('input[name=how]', f).forEach((x) => (x.onchange = () => { const nw = $('input[name=how]:checked', f).value === 'new'; $('#dup-new', f).hidden = !nw; $('input[name=ref]', f).required = nw; })),
  });
  if (r.value !== true) return;
  const toPlan = other ? plans.find((pl) => pl.id === r.data.plan) || null : null;
  if (other && toPlan && r.data.how !== 'new') {
    const there = (await doorFamily(d0)).find((f) => f.door.planId === toPlan.id);
    if (there && !(await confirmBox('Already on that drawing', `This door is already on ${toPlan.name} (pin ${there.door.ref || padNo(there.door.pinNo)}). Copy it again anyway?`, 'Copy again', false))) return;
    const copy = await copySameDoor(d0, toPlan);
    toast(`Pin ${copy.ref || padNo(copy.pinNo)} copied to ${toPlan.name} as the same door`);
    go({ view: 'plan', projectId: d0.projectId, planId: toPlan.id, doorId: copy.id });
    return;
  }
  const moved = !!toPlan;
  const pinNo = await db.nextPinNo(d0.projectId);
  const clone = JSON.parse(JSON.stringify({ ...d0, blob: undefined }));
  for (const k of ['id', 'log', 'history', 'remedials', 'gps', 'createdAt', 'updatedAt', 'dirty']) delete clone[k];
  const shift = (v, by) => (v == null ? v : Math.min(0.98, Math.max(0.02, v + by)));
  const copy = await saveDoor({
    ...clone,
    id: db.uid(),
    pinNo,
    ref: r.data.ref.trim(),
    location: r.data.location.trim(),
    ...(moved ? { planId: toPlan.id } : {}),
    x: moved ? d0.x : shift(d0.x, 0.03),
    y: moved ? d0.y : shift(d0.y, 0.03),
    materials: (clone.materials || []).map((m) => ({ ...m, id: db.uid() })),
  }, [`Copied from pin ${d0.pinNo}${d0.ref ? ' (' + d0.ref + ')' : ''}`]);
  if (state.view === 'plan' && !moved) pushUndo(`Pin ${pinNo} added`, () => db.deleteDoor(copy.id));
  toast(`Pin ${pinNo} ${copy.ref ? '(' + copy.ref + ') ' : ''}created${moved ? ` on ${toPlan.name}` : ''}. Drag it into place if needed`);
  if (moved) go({ view: 'plan', projectId: d0.projectId, planId: toPlan.id, doorId: copy.id });
  else go({ ...state, doorId: copy.id }, { replace: true });
}

// Copy the details of another door (any drawing in the project) onto this one.
// Keeps this pin's number, ref, place on the drawing and its photos.
async function copyDetailsFrom(target) {
  const all = (await db.projectDoors(target.projectId)).filter((d) => d.id !== target.id);
  if (!all.length) return toast('There are no other pins in this project to copy from.'), null;
  const plans = Object.fromEntries((await db.projectPlans(target.projectId)).map((pl) => [pl.id, pl]));
  const byPlan = new Map();
  for (const d of all.sort((a, b) => (a.pinNo || 0) - (b.pinNo || 0))) {
    const k = d.planId || '';
    if (!byPlan.has(k)) byPlan.set(k, []);
    byPlan.get(k).push(d);
  }
  const groups = [...byPlan.entries()].sort(([a], [b]) => (a === target.planId ? -1 : b === target.planId ? 1 : 0));
  const opt = (d) => `<option value="${d.id}">${esc([d.ref || `Pin ${d.pinNo}`, d.location, d.doorType].filter(Boolean).join(' · '))}</option>`;
  const has = (target.status && target.status !== 'not_inspected') || Object.keys(target.checks || {}).length || (target.defects || []).length;
  const r = await dialog({
    title: 'Copy details from another pin',
    body: `<p>Copies the door type, leaf / swing, status, checklist answers and notes, defects, products, actions, signs and notes onto pin ${target.pinNo}. This pin keeps its own ref, place on the drawing and photos.</p>
      <label class="field"><span>Copy from</span><select name="src">${groups.map(([pid, ds]) => `<optgroup label="${esc(plans[pid] ? [plans[pid].collection, plans[pid].name].filter(Boolean).join(' › ') + (pid === target.planId ? ' (this drawing)' : '') : 'No drawing')}">${ds.map(opt).join('')}</optgroup>`).join('')}</select></label>
      <label class="check-line"><input type="checkbox" name="loc" ${target.location ? '' : 'checked'}> Copy the location / room too</label>
      ${has ? '<p class="muted small">This pin already has answers; they will be replaced. You can undo from the door history.</p>' : ''}`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Copy details', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return null;
  const src = all.find((d) => d.id === r.data.src);
  if (!src) return null;
  const keep = ['id', 'projectId', 'planId', 'pinNo', 'ref', 'x', 'y', 'log', 'history', 'remedials', 'gps', 'createdAt', 'updatedAt', 'dirty', 'location'];
  const clone = JSON.parse(JSON.stringify(src));
  for (const k of keep) delete clone[k];
  const next = {
    ...target,
    ...clone,
    location: r.data.loc ? src.location || '' : target.location,
    materials: (clone.materials || []).map((m) => ({ ...m, id: db.uid() })),
  };
  const saved = await saveDoor(next, [`Details copied from pin ${src.pinNo}${src.ref ? ' (' + src.ref + ')' : ''}`]);
  toast(`Details copied from ${src.ref || 'pin ' + src.pinNo}`);
  return saved || (await db.get('doors', target.id));
}

// Whole project: give every defect that has no products its usual product
async function fillProjectMaterials(doors) {
  let added = 0;
  let nDoors = 0;
  for (const d0 of doors) {
    const d = await db.get('doors', d0.id);
    if (!d) continue;
    const K = kitOf(kindOfDoor(d, await db.get('plans', d.planId)));
    const dPlan = await db.get('plans', d.planId);
    const r = costAllFails(d, K.questions, K.defects, siteMaterials(await db.get('projects', d.projectId), doorColl(d, dPlan)), db.uid);
    if (!r.addedDefects && !r.addedProducts) continue;
    await saveDoor({ ...d, defects: r.defects, materials: r.materials }, [`Fails costed: ${r.addedDefects} defect(s), ${r.addedProducts} product(s) added`]);
    added += r.addedDefects + r.addedProducts;
    nDoors++;
  }
  return { added, nDoors };
}

async function flushSave() {
  clearTimeout(saveTimer);
  if (!pending) return;
  const rec = pending;
  pending = null;
  await saveDoor(rec);
  const s = $('#saved');
  if (s) s.textContent = 'Saved';
  afterSave?.(rec.id);
}

async function pickDefects(existing) {
  const have = new Set(existing.map((d) => d.label));
  const r = await dialog({
    title: 'Add defects',
    body: `
      <label class="field"><span>Other defect (type your own)</span><input name="custom" id="def-custom" placeholder="Describe the defect"></label>
      <label class="check-line"><input type="checkbox" name="keep" id="def-keep" checked> Add it to the defect list, so it can be costed and picked next time</label>
      <div class="pick-list">
        ${(kd() || []).map((d, i) => `
          <label class="pick ${have.has(d.label) ? 'is-had' : ''}">
            <input type="checkbox" name="d${i}" value="${i}" ${have.has(d.label) ? 'disabled' : ''}>
            <span class="hc"><b>${esc(d.label)}</b><small>${esc(d.remedial)}</small></span>
          </label>`).join('')}
      </div>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Add selected', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return null;
  const picked = Object.entries(r.data).filter(([k]) => k.startsWith('d')).map(([, v]) => kd()[Number(v)]);
  const custom = (r.data.custom || '').trim();
  if (custom) {
    picked.unshift({ label: custom, remedial: '' });
    if (r.data.keep) { const n = await addToDefectList([{ label: custom, remedial: '' }]); if (n) toast(`"${custom}" added to the defect list: set its cost in Settings › Defect list`); }
  }
  return picked;
}

async function pickActions(existing) {
  const have = new Set(existing);
  const r = await dialog({
    title: 'Add actions',
    body: `
      <label class="field"><span>Other action (type your own)</span><input name="custom" id="act-custom" placeholder="e.g. Replace vision panel"></label>
      <label class="check-line"><input type="checkbox" name="keep" id="act-keep" checked> Add my own action to the list for next time</label>
      <div class="pick-list">
        ${(lists.actions || []).map((a, i) => `
          <label class="pick ${have.has(a) ? 'is-had' : ''}">
            <input type="checkbox" name="a${i}" value="${i}" ${have.has(a) ? 'disabled' : ''}>
            <span><b>${esc(a)}</b></span>
          </label>`).join('')}
      </div>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Add selected', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return null;
  const picked = Object.entries(r.data).filter(([k]) => /^a\d+$/.test(k)).map(([, v]) => lists.actions[Number(v)]);
  const custom = (r.data.custom || '').trim();
  if (custom && !have.has(custom)) {
    picked.push(custom);
    if (r.data.keep && !(lists.actions || []).includes(custom)) await saveLists({ actions: [...(lists.actions || []), custom] });
  }
  return picked;
}

async function pickMaterials() {
  const r = await dialog({
    title: 'Add materials',
    body: `
      <div class="pick-list">
        ${mlist().map((m, i) => ({ m, i })).sort((a, b) => MAT_CATEGORIES.indexOf(matCat(a.m)) - MAT_CATEGORIES.indexOf(matCat(b.m))).map(({ m, i }, k, arr) => !m.name?.trim() ? "" : `
          ${k === 0 || matCat(arr[k - 1].m) !== matCat(m) ? `<h4 class="pick-cat">${esc(matCat(m))}</h4>` : ''}
          <label class="pick">
            <input type="checkbox" name="m${i}" value="${i}">
            <span><b>${esc(m.name)}</b><small>${!priced() ? 'per ' + esc(m.unit || 'item') : m.cost ? euro(m.cost) + ' ex VAT per ' + esc(m.unit || 'item') : 'No price set · per ' + esc(m.unit || 'item')}</small></span>
          </label>`).join('')}
      </div>
      <fieldset class="custom-mat">
        <legend>Other material</legend>
        <label class="field"><span>Name</span><input name="cname" id="mat-cname" placeholder="e.g. Fire-rated letter plate"></label>
        <div class="grid3">
          <label class="field"><span>Unit</span><input name="cunit" id="mat-cunit" placeholder="each"></label>
          <label class="field"><span>Qty</span><input name="cqty" id="mat-cqty" type="number" inputmode="decimal" min="0" step="any" value="1"></label>
          <label class="field"><span>Unit cost € ex VAT</span><input name="ccost" id="mat-ccost" type="number" inputmode="decimal" min="0" step="0.01" placeholder="0.00"></label>
        </div>
        <label class="check-line"><input type="checkbox" name="keep" id="mat-keep" checked> Add to my materials list for next time</label>
      </fieldset>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Add selected', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return null;
  const picked = Object.entries(r.data).filter(([k]) => /^m\d+$/.test(k)).map(([, v]) => {
    const m = mlist()[Number(v)];
    return { id: db.uid(), name: m.name, unit: m.unit || '', qty: 1, cost: Number(m.cost) || 0, labour: Number(m.labour) || 0, cat: matCat(m) };
  });
  const name = (r.data.cname || '').trim();
  if (name) {
    const m = { name, unit: (r.data.cunit || '').trim() || 'each', cost: Number(r.data.ccost) || 0 };
    picked.push({ id: db.uid(), ...m, qty: Number(r.data.cqty) || 1 });
    if (r.data.keep && !(lists.materials || []).some((x) => x.name === name)) {
      await saveLists({ materials: [...(lists.materials || []), { id: db.uid(), ...m }] });
    }
  }
  return picked;
}

// Create or edit a custom status scheme
async function editScheme(existing) {
  const base = existing || {
    name: '',
    labels: { pass: 'Compliant', fail: 'Non-compliant', na: 'Not applicable', no_access: 'No access', repaired: 'Remedied' },
    include: { na: true, no_access: true, repaired: false },
    answers: { pass: 'Yes', fail: 'No', na: 'N/A' },
  };
  const row = (k, label, colour, optional) => `
    <div class="sc-status">
      <span class="sc-dot" style="background:var(--st-${colour})"></span>
      <label class="field"><span>${label}</span><input name="l_${k}" id="sc-l-${k}" value="${esc(base.labels?.[k] || '')}" required></label>
      ${optional ? `<label class="check-line sc-inc"><input type="checkbox" name="i_${k}" id="sc-i-${k}" ${base.include?.[k] !== false ? 'checked' : ''}> Use</label>` : '<span></span>'}
    </div>`;
  const r = await dialog({
    title: existing ? 'Edit status scheme' : 'New status scheme',
    body: `
      <label class="field"><span>Scheme name</span><input name="name" id="sc-name" required value="${esc(base.name)}" placeholder="e.g. Compliance survey"></label>
      <div class="sc-group"><span class="rf-label">Door statuses</span>
        ${row('pass', 'Good result (green)', 'pass', false)}
        ${row('fail', 'Problem found (red)', 'fail', false)}
        ${row('na', 'Not applicable (grey)', 'na', true)}
        ${row('no_access', 'Could not access (orange)', 'noaccess', true)}
        ${row('repaired', 'Fixed / remedied (blue)', 'repaired', true)}
        <small class="muted">"Not inspected" is always there for doors still to do (hollow pin).</small>
      </div>
      <div class="sc-group"><span class="rf-label">Checklist answer buttons</span>
        <div class="grid3">
          <label class="field"><span>Good</span><input name="a_pass" id="sc-a-pass" value="${esc(base.answers?.pass || '')}" required></label>
          <label class="field"><span>Problem</span><input name="a_fail" id="sc-a-fail" value="${esc(base.answers?.fail || '')}" required></label>
          <label class="field"><span>Not applicable</span><input name="a_na" id="sc-a-na" value="${esc(base.answers?.na || '')}" required></label>
        </div>
      </div>`,
    buttons: [{ label: 'Cancel', value: false }, { label: 'Save scheme', value: true, kind: 'primary' }],
  });
  if (r.value !== true) return null;
  const d = r.data;
  return {
    id: existing?.id || 'cs-' + db.uid(),
    name: d.name.trim(),
    labels: Object.fromEntries(['pass', 'fail', ...OPTIONAL_STATUSES].map((k) => [k, (d['l_' + k] || '').trim()])),
    include: Object.fromEntries(OPTIONAL_STATUSES.map((k) => [k, !!d['i_' + k]])),
    answers: { pass: d.a_pass.trim(), fail: d.a_fail.trim(), na: d.a_na.trim() },
  };
}

// Read-only view of an earlier inspection
async function viewInspection(door, h, allPhotos, onDelete) {
  const st = statusById[h.status || 'not_inspected'];
  const photos = allPhotos.filter((p) => photoInView(p, { ...h, _current: false }));
  const fails = Object.values(h.checks || {}).filter((c) => c?.answer === 'fail');
  const answered = Object.values(h.checks || {}).filter((c) => c?.answer);
  const urlsHere = [];
  const thumb = (p) => {
    const u = URL.createObjectURL(p.thumb || p.blob);
    urlsHere.push(u);
    return `<img alt="" src="${u}">`;
  };
  const r = await dialog({
    title: `Inspection – ${h.inspectedOn ? fmtDate(h.inspectedOn) : 'no date'}`,
    body: `
      <div class="insp-detail">
        <p><span class="status-pill" style="--c:${st.color}">${esc(st.label)}</span>
          ${h.inspectedBy ? `<span class="muted"> · by ${esc(h.inspectedBy)}</span>` : ''}</p>
        <dl>
          ${h.ref ? `<dt>Pin ref</dt><dd>${esc(h.ref)}</dd>` : ''}
          ${h.location ? `<dt>Location</dt><dd>${esc(h.location)}</dd>` : ''}
          ${h.doorType ? `<dt>Door type</dt><dd>${esc(h.doorType)}</dd>` : ''}
          <dt>Checklist</dt><dd>${answered.length ? `${answered.length} answered${fails.length ? `, failed: ${fails.map((c) => esc(c.text)).join('; ')}` : ', none failed'}` : 'Not answered'}</dd>
          <dt>Defects</dt><dd class="hc">${(h.defects || []).length ? h.defects.map((x) => `<b>${esc(x.label)}</b>${x.remedial ? ' – ' + esc(x.remedial) : ''}`).join('<br>') : 'None'}</dd>
          <dt>Actions</dt><dd>${(h.actions || []).length ? h.actions.map(esc).join('<br>') : 'None'}</dd>
          ${h.notes ? `<dt>Notes</dt><dd>${esc(h.notes)}</dd>` : ''}
        </dl>
        ${photos.length ? `<div class="photo-strip">${photos.map((p) => `<span class="photo">${thumb(p)}</span>`).join('')}</div>` : ''}
      </div>`,
    buttons: [{ label: 'Delete record', value: 'delete', kind: 'ghost danger-text' }, { label: 'Close', value: true, kind: 'primary' }],
  });
  urlsHere.forEach((u) => URL.revokeObjectURL(u));
  if (r.value === 'delete' && (await confirmBox('Delete this inspection record?', `The inspection of ${h.inspectedOn ? fmtDate(h.inspectedOn) : '(no date)'} and its ${photos.length} photo(s) will be removed. This cannot be undone.`))) onDelete();
}

function openPhoto(photo, onChange, opts = {}) {
  const video = isVideo(photo);
  const wrap = document.createElement('div');
  wrap.className = 'lightbox' + (video ? ' is-video' : '');
  let u = URL.createObjectURL(video ? photo.blob : photo.marked || photo.blob);
  wrap.innerHTML = `
    ${video
      ? `<video src="${u}" controls playsinline preload="metadata"></video>
         <div class="lb-link">
           <label class="field"><span>Link for the PDF report (optional)</span>
             <input id="lb-url" type="url" inputmode="url" placeholder="Paste a Google Drive / OneDrive / YouTube link" value="${esc(photo.link || '')}">
           </label>
           <small>${esc([fmtDuration(photo.duration), fmtSize(photo.size)].filter(Boolean).join(' · '))}. With a link, the video's thumbnail in the PDF can be tapped to play it. Once cloud sync is set up, links will be filled in automatically.</small>
         </div>`
      : `<img alt="Door photo" src="${u}">`}
    ${opts.stages && !video ? `<div class="lb-stage">${PHOTO_STAGES.map(([v, l]) => `<button type="button" class="chip ${photo.stage === v ? 'is-on' : ''}" data-stage="${v}">${l}</button>`).join('')}</div>` : ''}
    <div class="lb-bar">
      <button class="btn ghost danger-text" id="lb-del">${icon('trash')} Delete</button>
      ${video ? '' : `<button class="btn" id="lb-mark">${icon('pencil')} ${photo.marks?.length ? 'Edit markup' : 'Mark up'}</button>`}
      <button class="btn" id="lb-close">Close</button>
    </div>`;
  document.body.append(wrap);
  const close = () => {
    $('video', wrap)?.pause();
    URL.revokeObjectURL(u);
    wrap.remove();
  };
  $('#lb-close', wrap).onclick = async () => {
    if (video) {
      const raw = $('#lb-url', wrap).value;
      const link = cleanLink(raw);
      if (raw.trim() && !link) return toast('That link doesn\'t look right. Paste the full web address.', 'error');
      if (link !== (photo.link || '')) {
        await db.put('photos', { ...photo, link });
        toast(link ? 'Link saved' : 'Link removed');
        onChange();
      }
    }
    close();
  };
  $('img', wrap)?.addEventListener('click', close);
  $$('.lb-stage .chip', wrap).forEach((c) => (c.onclick = async () => {
    const stage = photo.stage === c.dataset.stage ? '' : c.dataset.stage;
    Object.assign(photo, await db.put('photos', { ...photo, stage }));
    $$('.lb-stage .chip', wrap).forEach((x) => x.classList.toggle('is-on', x.dataset.stage === stage));
    onChange();
  }));
  $('#lb-mark', wrap)?.addEventListener('click', async () => {
    const r = await markupPhoto(photo);
    if (!r) return;
    const next = r.marks.length
      ? { ...photo, marks: r.marks, marked: r.marked, thumb: r.thumb }
      : { ...photo, marks: [], marked: null, thumb: await plainThumb(photo) };
    Object.assign(photo, await db.put('photos', next));
    URL.revokeObjectURL(u);
    u = URL.createObjectURL(photo.marked || photo.blob);
    $('img', wrap).src = u;
    $('#lb-mark', wrap).innerHTML = `${icon('pencil')} ${photo.marks?.length ? 'Edit markup' : 'Mark up'}`;
    toast(r.marks.length ? 'Markup saved' : 'Markup removed');
    onChange();
  });
  $('#lb-del', wrap).onclick = async () => {
    const what = video ? 'video' : 'photo';
    if (await confirmBox(`Delete ${what}?`, `This ${what} will be removed from the door record.`)) {
      await db.remove('photos', photo.id);
      await flushSave();
      await logEvent(photo.doorId, `Deleted ${what}`);
      close();
      onChange();
    }
  };
}

// Logos are kept as small PNG images (with transparency) inside the settings
async function logoFromFile(file, maxSide) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w0 = img.naturalWidth || 600;
    const h0 = img.naturalHeight || 600;
    const k = Math.min(1, maxSide / Math.max(w0, h0));
    const c = document.createElement('canvas');
    c.width = Math.round(w0 * k);
    c.height = Math.round(h0 * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return { data: c.toDataURL('image/png'), w: c.width, h: c.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ---------- Settings ----------
const openFolds = new Set(['qs']);
// Which product categories belong to each inspection type (Labour and Other show for all)
const KIND_CATS = {
  fd: ['Seals', 'Closers', 'Hinges', 'Ironmongery', 'Hold-open', 'Signs', 'Glazing', 'Fire stopping', 'Timber & repairs'],
  dampers: ['Dampers', 'Fire stopping'],
  alarm: ['Fire alarm'],
  emlight: ['Emergency lighting'],
  ext: ['Extinguishers', 'Signs'],
  fstop: ['Fire stopping'],
};
async function renderSettings() {
  kindNow = state.setKind || 'fd';
  const est = await db.storageEstimate();
  const projects = await db.all('projects');
  app.innerHTML = `
    <header class="bar">
      <button class="icon-btn" id="back" aria-label="Back">${icon('back')}</button>
      <div class="bar-title"><b>Settings</b><small>Lists and backups</small></div>
      <span></span>
    </header>
    <main class="page">
      <div class="set-group"><h2>Inspection checks</h2><p class="muted small">Pick a type, then edit its questions, item types, defects and prices. Tap a heading to open or close it.</p></div>
      <section class="panel kind-panel">
        <label class="field kind-select"><span>Inspection type</span>
          <select id="s-kind">${kindIds().map((k) => `<option value="${k}" ${k === kindNow ? 'selected' : ''}>${esc(kitOf(k).name)}</option>`).join('')}</select></label>
        <p class="muted small">The questions, ${esc(kitOf(kindNow).item.toLowerCase())} types, defects and products below are for <b>${esc(kitOf(kindNow).name.toLowerCase())}</b> only. Each drawing's type is set from its label on the Plans tab.</p>
        <div class="row-btns"><button type="button" class="btn sm" id="s-kit-new">${icon('plus')} New checklist from this one</button>
          <label class="btn sm">${icon('upload')} Import checklist<input type="file" id="s-kit-import" accept=".pdf,.xlsx,.xls,.csv,.txt,.json,application/pdf" hidden></label>
          <button type="button" class="btn ghost sm" id="s-kit-dl">${icon('download')} Download this checklist</button>
          ${templateOf(kindNow) ? `<button type="button" class="btn ghost sm danger-text" id="s-kit-del">${icon('trash')} Remove this checklist</button>` : ''}</div>
        ${templateOf(kindNow) ? `<label class="field"><span>Checklist name</span><input id="s-kname" value="${esc(kitOf(kindNow).name)}"></label>` : ''}
        ${kindNow !== 'fd' ? `<div class="grid2"><label class="field"><span>Name of each item</span><input id="s-kitem" value="${esc(kitOf(kindNow).item)}"></label><label class="field"><span>Report title</span><input id="s-kreport" value="${esc(kitOf(kindNow).report)}"></label></div>` : ''}
      </section>
      <section class="panel fold" data-fold="qs">
        <div class="block-head"><h2 class="h2">Inspection questions · ${esc(kitOf(kindNow).name)}</h2><button class="btn sm" id="s-add-q">${icon('plus')} Add</button></div>
        <p class="muted small">Asked of every ${esc(kitOf(kindNow).item.toLowerCase())} on a ${esc(kitOf(kindNow).name.toLowerCase())} drawing, answered Pass / Fail / N/A. Answers already given are kept if you edit or remove a question.</p>
        <div id="s-qs"></div>
      </section>
      <section class="panel fold" data-fold="types">
        <h2 class="h2">${esc(kitOf(kindNow).item)} types · ${esc(kitOf(kindNow).name)}</h2>
        <label class="field"><span>One per line</span><textarea id="s-types" rows="8">${esc(kt().join('\n'))}</textarea></label>
      </section>
      <section class="panel fold" data-fold="defs">
        <div class="block-head"><h2 class="h2">Defect list · ${esc(kitOf(kindNow).name)}</h2><button class="btn sm" id="s-add-def">${icon('plus')} Add</button></div>
        <p class="muted small">Each defect has the remedial work it suggests. Editing here does not change doors already recorded.</p>
        <div id="s-defs"></div>
        <button class="btn ghost sm" id="s-reset">Reset to default list</button>
      </section>
      <section class="panel fold" data-fold="mats" ${priced() ? '' : 'hidden'}>
        <div class="block-head"><h2 class="h2">Products &amp; prices · ${esc(kitOf(kindNow).name)}</h2><button class="btn sm" id="s-add-m">${icon('plus')} Add</button></div>
        <p class="muted small">Your unit prices (€ ex VAT). They pre-fill doors when you add a material; changing a price here does not change doors already recorded.</p>
        <p class="muted small">${state.allMats ? 'Showing every product.' : `Showing products for ${esc(kitOf(kindNow).name.toLowerCase())}, plus labour and other.`} <button type="button" class="link-btn" id="s-allmats">${state.allMats ? 'Show only this type' : 'Show all products'}</button></p>
        <div id="s-mats"></div>
      </section>
      <div class="set-group"><h2>You and your company</h2></div>
      <section class="panel">
        <label class="field"><span>Inspector name (fills "Inspected by")</span><input id="s-insp" value="${esc(lists.inspector || '')}" placeholder="e.g. Mark Crosby"></label>
      </section>
      <section class="panel fold" data-fold="logo">
        <h2 class="h2">Company logo</h2>
        <p class="muted small">Shown on every PDF report. The round logo is also used at the top of the app. Use PNG files; a round logo looks best with transparent corners.</p>
        <div class="logo-grid">
          ${[['banner', 'Banner logo (wide)', 'Across the top of report covers'], ['round', 'Round logo', 'Cover corner and every page header']].map(([k, label, hint]) => {
            const lg = lists[k === 'banner' ? 'logoBanner' : 'logoRound'];
            return `<div class="logo-slot ${k}">
              <div class="logo-prev">${lg ? `<img alt="${label}" src="${lg.data}">` : `<span class="muted small">No ${k} logo</span>`}</div>
              <b>${label}</b><small class="muted">${hint}</small>
              <div class="row-btns">
                <label class="btn sm">${icon('upload')} ${lg ? 'Replace' : 'Upload'}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" id="logo-${k}" hidden></label>
                ${lg ? `<button class="btn ghost sm danger-text" id="logo-del-${k}">Remove</button>` : ''}
              </div>
            </div>`;
          }).join('')}
        </div>
      </section>
      <section class="panel fold" data-fold="sign">
        <h2 class="h2">My signature</h2>
        <p class="muted small">Save your signature once and use it when signing reports.</p>
        ${lists.signature ? `<div class="sig-show"><img alt="Your saved signature" src="${lists.signature.data}"></div>` : ''}
        <div class="row-btns"><button class="btn sm" id="s-sign">${icon('pencil')} ${lists.signature ? 'Replace' : 'Add'} my signature</button>
          ${lists.signature ? '<button class="btn ghost sm danger-text" id="s-sign-del">Remove</button>' : ''}</div>
      </section>
      <section class="panel">
        <h2 class="h2">${icon('shield')} Owner PIN</h2>
        <p class="muted small">${lists.libPin
          ? 'Prices, costs, totals, your time on the job and My files are hidden until this PIN is entered. They lock again when the app is closed.'
          : 'Set a PIN so anyone else using this app or phone cannot see your prices, costs, time on the job or My files.'}</p>
        <div class="row-btns"><button class="btn sm" id="s-owner-pin">${lists.libPin ? 'Change or remove PIN' : 'Set an owner PIN'}</button>
        ${lists.libPin ? `<button class="btn ghost sm" id="s-owner-toggle">${priced() ? 'Lock now' : 'Unlock'}</button>` : ''}</div>
      </section>
      <section class="panel">
        <label class="check-line"><input type="checkbox" id="s-gps" ${lists.gps !== false ? 'checked' : ''}> Record my location (GPS) when I inspect a door or take a photo</label>
        <p class="muted small">Shows you were on site and when. Indoors, phones are usually accurate to about 10–50 m, so it confirms the building, not the room. Your phone will ask for permission the first time.</p>
      </section>
      <section class="panel">
        <label class="check-line"><input type="checkbox" id="s-autores" ${lists.autoResult !== false ? 'checked' : ''}> Set each door's pass / fail result from its checklist and defects</label>
        <p class="muted small">When on, the door record shows only Not inspected, Not applicable and No access (and Repaired) as buttons; the pass / fail result is worked out for you. Turn off to choose it by hand.</p>
      </section>
      <div class="set-group"><h2>Lists used on every project</h2></div>
      <section class="panel fold" data-fold="work">
        <h2 class="h2">Types of work</h2>
        <label class="field"><span>One per line. Each project picks one; used to group and filter projects and as the report title.</span><textarea id="s-wtypes" rows="7">${esc((lists.workTypes || DEFAULT_WORK_TYPES).join('\n'))}</textarea></label>
      </section>
      <section class="panel fold" data-fold="close">
        <h2 class="h2">End of service questions</h2>
        <label class="field"><span>One per line. All must be answered (Yes / No / N/A) before a service can be closed.</span><textarea id="s-closeq" rows="10">${esc(closeQuestions(lists).join('\n'))}</textarea></label>
      </section>
      <section class="panel fold" data-fold="rem">
        <h2 class="h2">Remedial instructions (default)</h2>
        <label class="field"><span>The starting wording for the repairer's instructions on new projects. Each project can change its own in the Repairs tab.</span>
          <textarea id="s-rem" rows="8">${esc(lists.remedialText ?? DEFAULT_REMEDIAL_TEXT)}</textarea></label>
      </section>
      <section class="panel fold" data-fold="cats">
        <h2 class="h2">Door categories</h2>
        <label class="field"><span>One per line. Used to group and filter doors on drawings, the door list and reports.</span><textarea id="s-cats" rows="7">${esc((lists.categories || DEFAULT_CATEGORIES).join('\n'))}</textarea></label>
      </section>
      <section class="panel fold" data-fold="risk">
        <h2 class="h2">Risk ratings</h2>
        <label class="field"><span>One per line. Doors start with "${esc(NO_RISK)}" until a rating is picked.</span><textarea id="s-risks" rows="4">${esc((lists.risks || DEFAULT_RISKS).join('\n'))}</textarea></label>
      </section>
      <section class="panel fold" data-fold="acts">
        <h2 class="h2">Recommended actions</h2>
        <label class="field"><span>One per line (each door can have several)</span><textarea id="s-actions" rows="8">${esc((lists.actions || []).join('\n'))}</textarea></label>
      </section>
      <section class="panel fold" data-fold="schemes">
        <div class="block-head"><h2 class="h2">Status schemes</h2><button class="btn sm" id="s-add-scheme">${icon('plus')} New scheme</button></div>
        <p class="muted small">The wording for door statuses and checklist answers. Each project picks one (in the project's details).</p>
        <div id="s-schemes"></div>
      </section>
      <div class="set-group"><h2>Drawing reader</h2></div>
      <section class="panel">
        <p class="muted small">Finds the fire doors on scanned drawings and photos of drawings, using Claude (Anthropic's AI). Add your own Anthropic API key: make one at console.anthropic.com › API keys, and add some credit there. The key stays on this phone and is sent only to Anthropic.${priced() ? ' Roughly US$0.30–0.80 per drawing.' : ' Each drawing read is charged to the account.'}</p>
        ${lists.aiKey ? `<p class="small"><b>Key saved</b> (ending …${esc(lists.aiKey.slice(-4))})</p>` : ''}
        <label class="field"><span>${lists.aiKey ? 'Replace key' : 'Anthropic API key'}</span><input id="s-aikey" type="password" autocomplete="off" placeholder="sk-ant-…"></label>
        <div class="row-btns">
          <button class="btn" id="s-aikey-save">Save key</button>
          ${lists.aiKey ? '<button class="btn ghost danger-text" id="s-aikey-del">Remove key</button>' : ''}
        </div>
      </section>
      <div class="set-group"><h2>Fields</h2></div>
      <section class="panel" id="s-fields"></section>
      <div class="set-group"><h2>Online sync</h2></div>
      <section class="panel" id="s-sync"><p class="muted small">Loading…</p></section>
      <div class="set-group"><h2>App guide</h2></div>
      <section class="panel"><p class="small">What each button does, screen by screen (rev ${esc(GUIDE_REV)}). It grows as the app grows.</p><div class="row-btns"><button class="btn primary" id="s-guide">${icon('report')} App guide (PDF)</button></div>
        <p class="small muted">Short guides for each person, also kept in My files › App guides:</p>
        <div class="row-btns">${Object.entries(AUDIENCES).map(([k, a]) => `<button class="btn sm" data-guide="${k}">${icon('report')} ${esc(a.file)}</button>`).join('')}</div></section>
      <div class="set-group"><h2>Backup</h2></div>
      <section class="panel">
        <h2 class="h2">Backup &amp; restore</h2>
        <p class="muted small">${projects.length} project(s) on this phone${est ? ` · using ${(est.usage / 1048576).toFixed(1)} MB` : ''}</p>
        <div class="row-btns">
          <button class="btn primary" id="s-backup-drive">${icon('cloud')} Back up everything to Google Drive</button>
          <button class="btn" id="s-backup">Save backup file</button>
          <label class="btn">Restore from file(s)<input type="file" accept="application/json,.json" id="s-restore" multiple hidden></label>
        </div>
        <label class="check-line"><input type="checkbox" id="s-autobk" ${lists.autoBackup ? 'checked' : ''}> Back up to Google Drive automatically, once a day</label>
        <p class="muted small">Runs whenever the app is open on this device (it can't run while the app is closed). Turns on after your first Google Drive backup on this device.${lists.autoBackupIssue ? ` <b class="warn-text">Last automatic backup didn't run: ${esc(DRIVE_REASONS[lists.autoBackupIssue] || DRIVE_REASONS.error)}</b>` : ''}</p>
        <p class="muted small">Google Drive backups go in the <b>16 FSCF IRELAND APP BACKUPS</b> folder: every site, drawing, pin, photo, file, quote and your settings. Big backups are split into parts; to restore, pick all the parts together. Videos over 50 MB stay on the phone. Last upload to Google Drive: <b>${(lists.lastDriveAt || (lists.driveBackupFolder && lists.lastBackupAt)) ? esc(new Date(lists.lastDriveAt || lists.lastBackupAt).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' })) : 'never from this device'}</b>.${lists.lastFileAt ? ` Last backup file saved on this phone: ${esc(new Date(lists.lastFileAt).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' }))}.` : ''}${lists.autoBackupIssue ? ` Why Drive didn't work: ${esc(DRIVE_REASONS[lists.autoBackupIssue] || DRIVE_REASONS.error)}` : ''}</p>
      </section>
      <p class="muted small pad">FSCF Ireland Ltd app · data stays on this device until cloud sync is set up.</p>
    </main>`;
  $('#back').onclick = back;
  drawSyncPanel().catch((err) => console.error(err));
  $('#s-gps').onchange = (e) => saveLists({ gps: e.target.checked });
  $('#s-aikey-save').onclick = async () => {
    const k = $('#s-aikey').value.trim();
    if (!k) return toast('Paste the key first', 'error');
    const b = busy('Checking the key…');
    try {
      await testKey(k);
      b.done();
      await saveLists({ aiKey: k });
      toast('Drawing reader is ready');
      refresh();
    } catch (err) {
      b.done();
      toast(err.status === 401 ? 'That key was not accepted. Check it and try again.' : 'Could not check the key: ' + err.message, 'error');
    }
  };
  $('#s-aikey-del')?.addEventListener('click', async () => {
    if (!(await confirmBox('Remove key?', 'The drawing reader stops working on this phone until a key is added again.'))) return;
    await saveLists({ aiKey: '' });
    refresh();
  });
  $('#s-sign').onclick = async () => {
    const sig = await signaturePad({ title: 'My signature', name: lists.inspector || '', askName: false });
    if (sig) {
      await saveLists({ signature: { data: sig.data, w: sig.w, h: sig.h } });
      toast('Signature saved');
      refresh();
    }
  };
  $('#s-sign-del')?.addEventListener('click', async () => {
    await saveLists({ signature: null });
    refresh();
  });
  $('#s-autores').onchange = (e) => saveLists({ autoResult: e.target.checked });
  for (const k of ['banner', 'round']) {
    const key = k === 'banner' ? 'logoBanner' : 'logoRound';
    $(`#logo-${k}`).onchange = async (e) => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        await saveLists({ [key]: await logoFromFile(f, k === 'banner' ? 1400 : 500) });
        toast('Logo saved');
        refresh();
      } catch (err) {
        toast('Could not read that image: ' + err.message, 'error');
      }
    };
    $(`#logo-del-${k}`)?.addEventListener('click', async () => {
      await saveLists({ [key]: null });
      refresh();
    });
  }
  $('#s-insp').onchange = (e) => saveLists({ inspector: e.target.value });
  $('#s-types').onchange = (e) => saveKit({ doorTypes: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) });
  $('#s-kind').onchange = (e) => { state.setKind = e.target.value; refresh(); };
  $('#s-kname')?.addEventListener('change', (e) => saveKit({ name: e.target.value.trim() || kitOf(kindNow).name }));
  $('#s-kit-new').onclick = async () => {
    const src = kitOf(kindNow);
    const r = await dialog({
      title: 'New checklist',
      body: `<p>Starts as a copy of <b>${esc(src.name)}</b>: same questions, ${esc(src.item.toLowerCase())} types and defects, which you can then change.</p>
        <label class="field"><span>Name</span><input name="name" required placeholder="e.g. Fire doors – 29 point check"></label>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Create', value: true, kind: 'primary' }],
    });
    if (r.value !== true || !r.data.name.trim()) return;
    const id = 'c-' + db.uid().slice(0, 8);
    await saveLists({
      customKits: [...(lists.customKits || []), { id, base: src.base || 'fd', name: r.data.name.trim() }],
      kits: { ...(lists.kits || {}), [id]: { name: r.data.name.trim(), item: src.item, report: src.report, questions: src.questions.map((q, i) => ({ ...q, id: `${id}-${i + 1}`, defect: q.defect || QUESTION_DEFECT[q.id] || undefined })), defects: src.defects, doorTypes: src.doorTypes } },
    });
    state.setKind = id;
    toast('Checklist created');
    refresh();
  };
  $('#s-kit-dl').onclick = () => {
    const k = kitOf(kindNow);
    downloadChecklist({ ...k, questions: k.questions.map((q) => ({ ...q, defect: q.defect || QUESTION_DEFECT[q.id] || '' })), baseName: kitOf(k.base || 'fd').name }).catch((e) => toast(e.message, 'error'));
  };
  $('#s-kit-import').onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const b = busy('Reading the checklist…');
    let got;
    try { got = await readChecklistFile(file); } catch (err) { b.done(); return toast('Could not read that file: ' + err.message, 'error'); }
    b.done();
    if (!got.questions?.length) return toast("No checklist questions found in that file. Try an Excel or text file with one question per line.", 'error');
    const r = await dialog({
      title: 'Import checklist',
      body: `<p>Found <b>${got.questions.length}</b> question${got.questions.length === 1 ? '' : 's'} in ${esc(file.name)}. Untick any you don't want.</p>
        <label class="field"><span>Checklist name</span><input name="name" required value="${esc(got.name || '')}" placeholder="e.g. Fire doors – 29 point check"></label>
        <label class="field"><span>Inspection type it belongs to</span><select name="base">${KIND_IDS.map((k) => `<option value="${k}" ${k === (got.base || kitOf(kindNow).base || 'fd') ? 'selected' : ''}>${esc(kitOf(k).name)}</option>`).join('')}</select>
          <small class="muted">It uses that type's ${'item'} types, defects and prices.</small></label>
        <div class="pick-list imp-qs">${got.questions.map((q, i) => `<label class="pick"><input type="checkbox" name="q${i}" checked><span><b>${i + 1}. ${esc(q.text)}</b></span></label>`).join('')}</div>`,
      buttons: [{ label: 'Cancel', value: false }, { label: 'Create checklist', value: true, kind: 'primary' }],
    });
    if (r.value !== true) return;
    const base = r.data.base || 'fd';
    const bk = kitOf(base);
    const id = 'c-' + db.uid().slice(0, 8);
    const qs = got.questions.filter((_, i) => r.data['q' + i]).map((q, i) => ({ id: `${id}-${i + 1}`, text: q.text, defect: q.defect || guessDefect(q.text, got.defects || bk.defects) || undefined }));
    const name = r.data.name.trim() || got.name || 'Imported checklist';
    await saveLists({
      customKits: [...(lists.customKits || []), { id, base, name }],
      kits: { ...(lists.kits || {}), [id]: { name, item: got.item || bk.item, report: got.report || `${name} Report`, questions: qs, ...(got.defects ? { defects: got.defects } : {}), ...(got.doorTypes ? { doorTypes: got.doorTypes } : {}) } },
    });
    state.setKind = id;
    openFolds.add('qs');
    toast(`"${name}" created with ${qs.length} questions`);
    refresh();
  };
  $('#s-kit-del')?.addEventListener('click', async () => {
    if (!(await confirmBox('Remove this checklist?', `"${kitOf(kindNow).name}" will no longer be offered for new drawings and pins. Pins already done with it keep their answers.`, 'Remove'))) return;
    await saveLists({ hiddenKits: [...new Set([...(lists.hiddenKits || []), kindNow])] });
    state.setKind = kitOf(kindNow).base || 'fd';
    refresh();
  });
  $('#s-allmats')?.addEventListener('click', () => { state.allMats = !state.allMats; refresh(); });
  // fold / unfold sections; remembered while the app is open
  for (const sec of $$('.panel.fold')) {
    const key = sec.dataset.fold;
    sec.classList.toggle('is-closed', !openFolds.has(key));
    const h = $('h2', sec);
    h.classList.add('fold-head');
    h.setAttribute('role', 'button');
    h.tabIndex = 0;
    const toggle = () => {
      const closed = sec.classList.toggle('is-closed');
      if (closed) openFolds.delete(key); else openFolds.add(key);
    };
    h.onclick = toggle;
    h.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };
  }
  $('#s-kitem')?.addEventListener('change', (e) => saveKit({ item: e.target.value.trim() || kitOf(kindNow).item }));
  $('#s-kreport')?.addEventListener('change', (e) => saveKit({ report: e.target.value.trim() || kitOf(kindNow).report }));
  // status schemes
  const drawSchemes = async () => {
    const projects = await db.all('projects');
    const used = (id) => projects.filter((p) => (p.scheme || DEFAULT_SCHEME) === id).length;
    $('#s-schemes').innerHTML = allSchemes().map((sc) => `
      <div class="scheme-row" data-id="${esc(sc.id)}">
        <span><b>${esc(sc.name)}</b>
          <span class="scheme-sw">${sc.order.slice(1).map((k) => `<span class="status-pill" style="--c:var(--st-${{ pass: 'pass', fail: 'fail', na: 'na', no_access: 'noaccess', repaired: 'repaired' }[k]})">${esc(sc.labels[k])}</span>`).join('')}</span>
          <small class="muted">Checklist: ${esc([sc.answers.pass, sc.answers.fail, sc.answers.na].join(' / '))} · ${used(sc.id)} project(s)</small></span>
        ${sc.custom ? `<span class="row-btns"><button class="btn sm sc-edit">Edit</button><button class="icon-btn sm sc-del" aria-label="Delete scheme">${icon('trash')}</button></span>` : '<span class="muted small">Built in</span>'}
      </div>`).join('');
    $$('.scheme-row').forEach((row) => {
      const c = (lists.customSchemes || []).find((x) => x.id === row.dataset.id);
      if (!c) return;
      $('.sc-edit', row).onclick = async () => {
        const next = await editScheme(c);
        if (!next) return;
        await saveLists({ customSchemes: lists.customSchemes.map((x) => (x.id === c.id ? next : x)) });
        drawSchemes();
      };
      $('.sc-del', row).onclick = async () => {
        const n = used(c.id);
        if (!(await confirmBox('Delete scheme?', `Delete "${c.name}"?${n ? ` ${n} project(s) use it and will switch to Pass / Fail wording. Their records are kept.` : ''}`))) return;
        await saveLists({ customSchemes: lists.customSchemes.filter((x) => x.id !== c.id) });
        drawSchemes();
      };
    });
  };
  drawSchemes();
  $('#s-add-scheme').onclick = async () => {
    const next = await editScheme(null);
    if (!next) return;
    await saveLists({ customSchemes: [...(lists.customSchemes || []), next] });
    drawSchemes();
    toast('Scheme saved. Choose it in a project\'s details.');
  };

  $('#s-rem').onchange = (e) => saveLists({ remedialText: e.target.value });
  $('#s-wtypes').onchange = (e) => saveLists({ workTypes: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) });
  $('#s-closeq').onchange = (e) => saveLists({ closeQuestions: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean) });
  $('#s-cats').onchange = (e) => saveLists({ categories: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) });
  $('#s-risks').onchange = (e) => saveLists({ risks: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) });
  $('#s-actions').onchange = (e) => saveLists({ actions: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) });

  const drawQs = () => {
    $('#s-qs').innerHTML = (kq() || []).map((q, i) => `
      <div class="q-edit ${q.hidden ? 'is-hidden' : ''}" data-i="${i}" data-id="${esc(q.id)}">
        <button type="button" class="grip" aria-label="Drag to move">${icon('grip')}</button>
        <textarea class="qe-text" id="qe-text-${i}" rows="2" aria-label="Question ${i + 1}">${esc(q.text)}</textarea>
        <span class="q-edit-btns">
          <button class="icon-btn sm qe-eye" aria-label="${q.hidden ? 'Show question' : 'Hide question'}">${icon(q.hidden ? 'eyeOff' : 'eye')}</button>
          <button class="icon-btn sm qe-up" aria-label="Move up" ${i ? '' : 'disabled'}>${icon('up')}</button>
          <button class="icon-btn sm qe-del" aria-label="Remove">${icon('trash')}</button>
        </span>
      </div>`).join('') || '<p class="muted small">No questions.</p>';
    makeSortable($('#s-qs'), async (ids) => {
      const byId = Object.fromEntries(kq().map((q) => [q.id, q]));
      await saveKit({ questions: ids.map((id) => byId[id]).filter(Boolean) });
      drawQs();
    });
    $$('.q-edit').forEach((row) => {
      const i = Number(row.dataset.i);
      $('.qe-text', row).onchange = (e) => saveKit({ questions: kq().map((q, j) => (j === i ? { ...q, text: e.target.value } : q)) });
      $('.qe-del', row).onclick = async () => { await saveKit({ questions: kq().filter((_, j) => j !== i) }); drawQs(); };
      $('.qe-eye', row).onclick = async () => { await saveKit({ questions: kq().map((q, j) => (j === i ? { ...q, hidden: !q.hidden } : q)) }); drawQs(); };
      $('.qe-up', row).onclick = async () => {
        const qs = [...kq()];
        [qs[i - 1], qs[i]] = [qs[i], qs[i - 1]];
        await saveKit({ questions: qs });
        drawQs();
      };
    });
  };
  drawQs();
  if (state.focus === 's-defs') setTimeout(() => $('#s-defs')?.closest('.panel')?.scrollIntoView({ block: 'start' }), 80);
  if (state.focus === 's-qs') setTimeout(() => $('#s-qs')?.closest('.panel')?.scrollIntoView({ block: 'start' }), 50);
  if (state.focus === 's-cats') setTimeout(() => { $('#s-cats')?.closest('.panel')?.scrollIntoView({ block: 'start' }); $('#s-cats')?.focus(); }, 50);
  $('#s-add-q').onclick = async () => {
    await saveKit({ questions: [...(kq() || []), { id: db.uid(), text: '' }] });
    drawQs();
    $$('.qe-text').at(-1)?.focus();
  };

  const drawMats = () => {
    const show = state.allMats ? null : new Set([...(KIND_CATS[kitOf(kindNow).base] || []), 'Labour', 'Other']);
    const all = (lists.materials || []).map((m, i) => ({ m, i })).filter(({ m }) => !show || show.has(matCat(m)) || (show.has('Other') && !MAT_CATEGORIES.includes(matCat(m))));
    const cats = [...new Set([...(show ? KIND_CATS[kitOf(kindNow).base] || [] : []), ...MAT_CATEGORIES, ...all.map(({ m }) => matCat(m))])];
    $('#s-mats').innerHTML = cats.map((c) => {
      const rows = all.filter(({ m }) => matCat(m) === c);
      if (!rows.length) return '';
      return `<h3 class="mat-cat">${esc(c)} <span class="muted">${rows.length}</span></h3>` + rows.map(({ m, i }) => `
      <div class="m-edit" data-i="${i}">
        <input class="me-name" id="me-name-${i}" value="${esc(m.name)}" aria-label="Material" placeholder="Material">
        <label class="me-cap"><small>Unit</small><input class="me-unit" id="me-unit-${i}" value="${esc(m.unit)}" aria-label="Unit" placeholder="unit"></label>
        <label class="me-cap me-cost"><small>Material € ex VAT</small><input id="me-cost-${i}" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(m.cost || '')}" placeholder="0.00" aria-label="Material cost in euro"></label>
        <label class="me-cap me-cost me-lab"><small>Labour € ex VAT</small><input id="me-lab-${i}" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(m.labour || '')}" placeholder="0.00" aria-label="Labour in euro"></label>
        <select class="me-cat" aria-label="Category">${cats.map((x) => `<option ${x === matCat(m) ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
        <button class="icon-btn sm me-del" aria-label="Remove">${icon('trash')}</button>
      </div>`).join('');
    }).join('') || '<p class="muted small">No materials.</p>';
    $$('.m-edit').forEach((row) => {
      const i = Number(row.dataset.i);
      const upd = () => saveLists({
        materials: lists.materials.map((m, j) => (j === i ? { ...m, name: $('.me-name', row).value, unit: $('.me-unit', row).value, cost: Number($(`#me-cost-${i}`, row).value) || 0, labour: Number($(`#me-lab-${i}`, row).value) || 0, cat: $('.me-cat', row).value } : m)),
      });
      $$('input', row).forEach((inp) => (inp.onchange = upd));
      $('.me-cat', row).onchange = async () => { await upd(); drawMats(); };
      $('.me-del', row).onclick = async () => { await saveLists({ materials: lists.materials.filter((_, j) => j !== i) }); drawMats(); };
    });
  };
  if (priced()) drawMats();
  $('#s-owner-pin').onclick = async () => {
    if (lists.libPin && !priced() && !(await unlockOwner())) return;
    await libPinMenu(true);
    refresh();
  };
  $('#s-owner-toggle')?.addEventListener('click', () => {
    if (priced()) { libUnlocked = false; toast('Locked'); refresh(); } else unlockOwner();
  });
  $('#s-add-m').onclick = async () => {
    await saveLists({ materials: [...(lists.materials || []), { id: db.uid(), cat: state.allMats ? 'Other' : (KIND_CATS[kitOf(kindNow).base] || ['Other'])[0], name: '', unit: 'each', cost: 0 }] });
    openFolds.add('mats');
    drawMats();
    $$('.me-name').at(-1)?.focus();
  };

  // Each fail item: its products (with quantities) and labour, set by the owner.
  // When that item fails on a door, these go onto the door and into its quote.
  const costText = (d) => {
    const c = defectCostSummary(d, mlist());
    const parts = c.lines.map((m) => m.labourLine ? `labour ${euro(m.labour)}` : `${m.qty} × ${m.name}`);
    return { c, html: c.lines.length
      ? `<b>${c.own ? 'Cost when it fails' : 'Guessed from the wording (not set by you)'}:</b> ${esc(parts.join(' · '))} · <b>${euro(c.total)}</b> ex VAT${c.labour ? '' : ' · <span class="ps-warn">no labour set</span>'}`
      : `<span class="ps-warn"><b>No cost set</b>: this fail item adds nothing to a quote yet.</span>` };
  };
  // Cost of one fail item: products from the price list (tick, set quantity,
  // and change their material / labour price here), new products typed in on
  // the spot (they join the price list), and the labour for the repair itself.
  const setDefectCost = async (i) => {
    const d = kd()[i];
    const all = (lists.materials || []).filter((m) => m.name?.trim());
    const sum0 = defectCostSummary(d, all);
    const cur = sum0.lines.filter((m) => !m.labourLine);
    const curLab = sum0.lines.find((m) => m.labourLine)?.labour ?? (d.labour || '');
    const mine = defectCat(d);
    const cats = [...new Set(all.map((m) => matCat(m)))].sort((a, b) => (b === mine) - (a === mine));
    const UNITS = ['each', 'length', 'pair', 'set', 'm', 'm²', 'tube', 'hour', 'job'];
    const newRow = (k) => `<div class="np-row" data-k="${k}">
        <label class="field np-name"><span>Product name</span><input name="nn${k}" placeholder="e.g. 100 mm stainless hinge, grade 13"></label>
        <label class="field"><span>Material € ex VAT</span><input name="nc${k}" type="number" inputmode="decimal" min="0" step="any" placeholder="0.00"></label>
        <label class="field"><span>Labour € ex VAT</span><input name="nl${k}" type="number" inputmode="decimal" min="0" step="any" placeholder="0.00"></label>
        <label class="field"><span>Qty</span><input name="nq${k}" type="number" inputmode="decimal" min="0" step="any" value="1"></label>
        <label class="field"><span>Per</span><select name="nu${k}">${UNITS.map((u) => `<option>${u}</option>`).join('')}</select></label>
        <label class="field"><span>Category</span><select name="nk${k}">${MAT_CATEGORIES.map((c) => `<option ${c === (mine || 'Other') ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
      </div>`;
    let newCount = 1;
    const r = await dialog({
      title: `Cost: ${d.label}`,
      body: `<p class="small muted">What this fail item needs and what it costs you (before margin). Whenever it fails on a door these are added to the door and priced into quotes with your margin. Customers never see these costs.</p>
        <label class="field"><span>Labour € ex VAT for this repair</span><input name="lab" type="number" inputmode="decimal" min="0" step="any" value="${esc(curLab || '')}" placeholder="0.00"></label>
        <div class="ps-costs dc-total"><div><span>Materials</span><b id="dc-mat"></b></div><div><span>Labour</span><b id="dc-lab"></b></div><div class="ps-tot"><span>Cost when it fails</span><b id="dc-all"></b></div></div>
        <h3 class="pp-h">Add a new product</h3>
        <div id="np-rows">${newRow(0)}</div>
        <button type="button" class="btn ghost sm" id="np-more">${icon('plus')} Another new product</button>
        <h3 class="pp-h">From your price list</h3>
        <label class="field"><span>Find a product</span><input type="search" class="pp-find" placeholder="Type to filter, e.g. hinge"></label>
        ${cats.map((g) => `<h3 class="pp-h pp-cat" data-g="${esc(g)}">${esc(g)}</h3><div class="pp-list" data-g="${esc(g)}">
          ${all.map((o, j) => [o, j]).filter(([o]) => matCat(o) === g).map(([o, j]) => { const have = cur.find((m) => m.name.trim().toLowerCase() === o.name.trim().toLowerCase());
            return `<div class="pp-row dc-row" data-n="${esc(o.name.toLowerCase())}"><label class="dc-tick"><input type="checkbox" name="c${j}" ${have ? 'checked' : ''}><span><b>${esc(o.name)}</b><small>${esc(o.unit && o.unit !== 'each' ? 'per ' + o.unit : 'each')}</small></span></label>
              <span class="stepper pp-step"><button type="button" class="pp-minus" aria-label="One fewer">−</button><input class="pp-qty" type="number" inputmode="decimal" min="0" step="any" name="q${j}" value="${esc(have ? have.qty : 1)}" aria-label="Quantity"><button type="button" class="pp-plus" aria-label="One more">+</button></span>
              <span class="dc-prices"><label>Material € ex VAT<input type="number" inputmode="decimal" min="0" step="any" name="mc${j}" value="${o.cost ? esc(o.cost) : ''}" placeholder="0.00"></label><label>Labour € ex VAT<input type="number" inputmode="decimal" min="0" step="any" name="ml${j}" value="${o.labour ? esc(o.labour) : ''}" placeholder="0.00"></label></span></div>`; }).join('')}</div>`).join('')}
        <p class="small muted">Changing a product's price here changes it in your price list (Settings › Products &amp; prices) for every door from now on. Doors already priced keep their prices.</p>`,
      buttons: [{ label: 'Cancel', value: false }, ...(d.costSet ? [{ label: 'Clear', value: 'clear' }] : []), { label: 'Save cost', value: true, kind: 'primary' }],
      onOpen: (form) => {
        const total = () => {
          const fd = new FormData(form);
          let mat = 0; let lab = Number(fd.get('lab')) || 0;
          all.forEach((o, j) => { if (fd.get('c' + j)) { const q = Number(fd.get('q' + j)) || 0; mat += q * (Number(fd.get('mc' + j)) || 0); lab += q * (Number(fd.get('ml' + j)) || 0); } });
          for (let k = 0; k < newCount; k++) if ((fd.get('nn' + k) || '').trim()) { const q = Number(fd.get('nq' + k)) || 0; mat += q * (Number(fd.get('nc' + k)) || 0); lab += q * (Number(fd.get('nl' + k)) || 0); }
          $('#dc-mat', form).textContent = euro(mat); $('#dc-lab', form).textContent = euro(lab); $('#dc-all', form).textContent = euro(mat + lab);
        };
        form.addEventListener('input', total);
        form.addEventListener('change', total);
        $$('.pp-qty', form).forEach((q) => q.addEventListener('input', () => { q.closest('.pp-row').querySelector('input[type=checkbox]').checked = Number(q.value) > 0; }));
        // typing a price ticks the product
        $$('.dc-prices input', form).forEach((x) => x.addEventListener('input', () => { x.closest('.pp-row').querySelector('input[type=checkbox]').checked = true; }));
        $$('.pp-minus, .pp-plus', form).forEach((b) => b.addEventListener('click', (e) => {
          e.preventDefault();
          const row = b.closest('.pp-row'); const q = row.querySelector('.pp-qty'); const box = row.querySelector('input[type=checkbox]');
          const was = Number(q.value) || 0;
          const next = b.classList.contains('pp-plus') ? (box.checked ? was + 1 : Math.max(1, was)) : Math.max(0, was - 1);
          q.value = next; box.checked = next > 0; total();
        }));
        $('.pp-find', form).addEventListener('input', (e) => {
          const t = e.target.value.trim().toLowerCase();
          $$('.pp-row', form).forEach((row) => { row.hidden = !!t && !row.dataset.n.includes(t) && !row.querySelector('input[type=checkbox]').checked; });
          $$('.pp-list', form).forEach((l) => { const any = $$('.pp-row', l).some((x) => !x.hidden); l.hidden = !any; const h = $(`.pp-cat[data-g="${CSS.escape(l.dataset.g)}"]`, form); if (h) h.hidden = !any; });
        });
        $('#np-more', form).addEventListener('click', () => { $('#np-rows', form).insertAdjacentHTML('beforeend', newRow(newCount++)); });
        total();
      },
    });
    if (r.value === false || r.value == null) return;
    const list = [...kd()];
    if (r.value === 'clear') list[i] = { ...d, costSet: false, products: [], labour: 0 };
    else {
      // 1. price changes on price-list products
      let mats = [...(lists.materials || [])];
      let changed = 0;
      all.forEach((o, j) => {
        const c = r.data['mc' + j] === '' ? 0 : Number(r.data['mc' + j]);
        const l = r.data['ml' + j] === '' ? 0 : Number(r.data['ml' + j]);
        if ((Number(o.cost) || 0) !== (c || 0) || (Number(o.labour) || 0) !== (l || 0)) {
          mats = mats.map((m) => (m.id === o.id ? { ...m, cost: c || 0, labour: l || 0 } : m));
          changed++;
        }
      });
      // 2. new products join the price list
      const linked = all.map((o, j) => [o, j]).filter(([, j]) => r.data['c' + j] && Number(r.data['q' + j]) > 0).map(([o, j]) => ({ mid: o.id, name: o.name, qty: Number(r.data['q' + j]) }));
      let added = 0;
      for (let k = 0; k < newCount; k++) {
        const name = (r.data['nn' + k] || '').trim();
        if (!name) continue;
        const same = mats.find((m) => (m.name || '').trim().toLowerCase() === name.toLowerCase());
        const item = same || { id: db.uid(), cat: r.data['nk' + k] || mine || 'Other', name, unit: r.data['nu' + k] || 'each', cost: Number(r.data['nc' + k]) || 0, labour: Number(r.data['nl' + k]) || 0 };
        if (!same) { mats.push(item); added++; }
        linked.push({ mid: item.id, name: item.name, qty: Number(r.data['nq' + k]) || 1 });
      }
      if (changed || added) await saveLists({ materials: mats });
      list[i] = { ...d, costSet: true, products: linked, labour: Math.max(0, Number(r.data.lab) || 0) };
    }
    await saveKit({ defects: list });
    drawDefs();
    drawMats?.();
    toast(r.value === 'clear' ? 'Cost cleared' : `Cost saved for "${d.label}"`);
  };
  const drawDefs = () => {
    const defs = kd() || [];
    const sums = priced() ? defs.map((d) => costText(d)) : [];
    const none = sums.filter((x) => !x.c.lines.length).length;
    const guess = sums.filter((x) => x.c.lines.length && !x.c.own).length;
    $('#s-defs').innerHTML = (priced() ? `<p class="small def-cost-sum">${defs.length - none - guess} of ${defs.length} fail items have your own cost.${guess ? ` ${guess} use a guess from their wording.` : ''}${none ? ` <span class="ps-warn">${none} have no cost at all.</span>` : ''}</p>` : '<p class="small muted">Unlock with your owner PIN to see and set what each fail item costs.</p>') + defs.map((d, i) => `
      <div class="def-edit" data-i="${i}">
        <input class="de-label" id="de-label-${i}" value="${esc(d.label)}" aria-label="Defect">
        <textarea class="de-rem" id="de-rem-${i}" rows="2" aria-label="Remedial work">${esc(d.remedial)}</textarea>
        <button class="icon-btn sm de-del" aria-label="Remove">${icon('trash')}</button>
        ${priced() ? `<div class="de-cost"><span>${sums[i].html}</span><button type="button" class="btn sm de-setcost">${icon('list')} Set cost</button></div>` : ''}
      </div>`).join('');
    $$('.def-edit').forEach((row) => {
      const i = Number(row.dataset.i);
      const upd = () => {
        const defects = kd().map((d, j) => (j === i ? { ...d, label: $('.de-label', row).value, remedial: $('.de-rem', row).value } : d));
        saveKit({ defects });
      };
      $('.de-label', row).onchange = upd;
      $('.de-rem', row).onchange = upd;
      $('.de-setcost', row)?.addEventListener('click', () => setDefectCost(i));
      $('.de-del', row).onclick = async () => {
        await saveKit({ defects: kd().filter((_, j) => j !== i) });
        drawDefs();
      };
    });
  };
  drawDefs();
  $('#s-add-def').onclick = async () => {
    await saveKit({ defects: [{ label: 'New defect', remedial: '' }, ...kd()] });
    drawDefs();
    $('.de-label')?.select();
  };
  $('#s-reset').onclick = async () => {
    if (await confirmBox('Reset defect list?', 'Your edited defect list will be replaced with the default list.', 'Reset')) {
      await saveKit({ defects: kindNow === 'fd' ? DEFAULT_DEFECTS : DEFAULT_KITS[kindNow]?.defects || null });
      drawDefs();
    }
  };
  $$('[data-guide]').forEach((b) => (b.onclick = async () => {
    const aud = b.dataset.guide;
    const bz = busy('Making the guide…');
    try { const blob = await guidePdf(aud); bz.done(); await saveFile(`FSCF Ireland Ltd app guide - ${AUDIENCES[aud].file} - rev ${GUIDE_REV}.pdf`, blob); } catch (err) { bz.done(); toast(err.message, 'error'); }
  }));
  $('#s-guide')?.addEventListener('click', async () => {
    const bz = busy('Making the guide…');
    try { const blob = await guidePdf(); bz.done(); await saveFile(`FSCF Ireland Ltd app guide rev ${GUIDE_REV}.pdf`, blob); } catch (err) { bz.done(); toast(err.message, 'error'); }
  });
  $('#s-backup-drive').onclick = () => backupEverythingToDrive(projects);
  $('#s-autobk').onchange = async (e) => {
    await saveLists({ autoBackup: e.target.checked });
    if (e.target.checked && !lists.driveBackupFolder) toast('Tap "Back up everything to Google Drive" once to connect it; after that it backs up by itself each day.');
    else toast(e.target.checked ? 'Automatic backup on' : 'Automatic backup off');
  };
  drawFieldsEditor($('#s-fields'));
  $('#s-backup').onclick = async () => {
    const b = busy('Preparing backup…');
    try {
      const { result, videosLeftOut } = await backupProjects(projects, { library: true });
      b.done();
      if (result === 'saved') saveLists({ lastFileAt: new Date().toISOString() }), toast(videosLeftOut ? `Backup file saved on this phone (${videosLeftOut} video(s)/large file(s) left out – too large)` : 'Backup file saved on this phone');
    } catch (e) {
      b.done();
      toast(e.message, 'error');
    }
  };
  $('#s-restore').onchange = async (e) => {
    const fs = [...e.target.files];
    e.target.value = '';
    if (!fs.length) return;
    const b = busy('Restoring…');
    try {
      let n = 0;
      for (const f of fs) n += await restoreBackup(f);
      await loadLists();
      b.done();
      toast(`Backup merged: ${n} site(s) added or updated. Anything newer on this device was kept, and customers and their archives were joined.`);
      refresh();
    } catch (err) {
      b.done();
      toast(err.message, 'error');
    }
  };
}

// BM TRADA ART picker for a defect: the suggested ART first, then every ART
function artSelectHtml(d) {
  const sug = suggestArt(d);
  const list = [...ARTS.filter((a) => a.no === sug), ...ARTS.filter((a) => a.no !== sug)];
  return `<option value="">Not chosen (keep the remedial as written)</option>` + list.map((a) => `<optgroup label="${a.no === sug ? 'Suggested: ' : ''}ART ${a.no} ${esc(a.title)} (rev ${a.rev})">${a.options.map(([id, text]) => {
    const v = `${a.no}|${id}`;
    return `<option value="${esc(v)}" ${d.art === v ? 'selected' : ''}>ART ${a.no}${id ? ` option ${id}` : ''}: ${esc(text)}</option>`;
  }).join('')}</optgroup>`).join('');
}

// ---------- Settings › Fields ----------
// Sections of your own fields (like Fieldwire attributes). The Replacement
// details section shows on a door once it is marked for replacement.
const fieldSecs = () => JSON.parse(JSON.stringify(lists.fieldSections || DEFAULT_FIELD_SECTIONS));
function drawFieldsEditor(el) {
  if (!el) return;
  const secs = fieldSecs();
  const typeName = Object.fromEntries(FIELD_TYPES);
  el.innerHTML = `
    <p class="muted small">Extra details you record on a door: a number (with a unit), a list you write, text, or yes/no. Fields in a <b>replacement</b> section show when a door's Replacement box is set; the others always show.</p>
    ${secs.map((sc, si) => `
      <div class="fs-sec">
        <div class="fs-head"><span><b>${esc(sc.name)}</b><small>${sc.when === 'replacement' ? 'Shows when a door is marked for replacement' : sc.when === 'switch' ? 'Shows when ticked on the door' : 'Always shows'} · ${sc.base === 'fd' ? 'fire door and final exit checklists' : sc.base ? esc(kitOf(sc.base).name) : 'every inspection type'}</small></span>
          <button class="btn sm ghost" data-sec-edit="${si}">Edit</button></div>
        ${sc.fields.map((f, fi) => `
          <div class="fs-row"><span><b>${esc(f.label)}</b><small>${esc(typeName[f.type] || f.type)}${f.unit ? ` · ${esc(f.unit)}` : ''}${f.type === 'list' ? ` · ${esc((f.options || []).join(', '))}` : ''}</small></span>
            <span class="fs-btns">
              <button class="icon-btn sm" data-up="${si}:${fi}" aria-label="Move up" ${fi ? '' : 'disabled'}>${icon('up')}</button>
              <button class="icon-btn sm" data-edit="${si}:${fi}" aria-label="Edit ${esc(f.label)}">${icon('pencil')}</button>
            </span></div>`).join('')}
        <button class="btn sm" data-add="${si}">${icon('plus')} Add a field</button>
      </div>`).join('')}
    <div class="row-btns"><button class="btn" id="fs-add-sec">${icon('plus')} Add a section</button>
      <button class="btn ghost" id="fs-reset">Reset to FSCF replacement fields</button></div>`;
  const save = async (next) => { await saveLists({ fieldSections: next }); drawFieldsEditor(el); };
  $$('[data-up]', el).forEach((b) => (b.onclick = () => {
    const [si, fi] = b.dataset.up.split(':').map(Number);
    const f = secs[si].fields;
    [f[fi - 1], f[fi]] = [f[fi], f[fi - 1]];
    save(secs);
  }));
  $$('[data-edit]', el).forEach((b) => (b.onclick = async () => {
    const [si, fi] = b.dataset.edit.split(':').map(Number);
    const r = await editField(secs[si].fields[fi]);
    if (r === 'delete') secs[si].fields.splice(fi, 1);
    else if (r) secs[si].fields[fi] = r;
    else return;
    save(secs);
  }));
  $$('[data-add]', el).forEach((b) => (b.onclick = async () => {
    const r = await editField(null);
    if (!r || r === 'delete') return;
    secs[+b.dataset.add].fields.push(r);
    save(secs);
  }));
  $$('[data-sec-edit]', el).forEach((b) => (b.onclick = async () => {
    const si = +b.dataset.secEdit;
    const r = await editSection(secs[si]);
    if (r === 'delete') secs.splice(si, 1);
    else if (r) secs[si] = r;
    else return;
    save(secs);
  }));
  $('#fs-add-sec').onclick = async () => {
    const r = await editSection(null);
    if (r && r !== 'delete') save([...secs, r]);
  };
  $('#fs-reset').onclick = async () => {
    if (!(await confirmBox('Reset fields?', 'Puts back the FSCF replacement fields as they came. Sections you added are removed. Values already typed on doors are kept.', 'Reset', true))) return;
    save(JSON.parse(JSON.stringify(DEFAULT_FIELD_SECTIONS)));
  };
}

async function editField(f) {
  const cur = f || { type: 'text' };
  const r = await dialog({
    title: f ? `Edit "${f.label}"` : 'Add a field',
    body: `
      <label class="field"><span>Name</span><input name="label" required value="${esc(cur.label || '')}" placeholder="e.g. Frame depth" autocomplete="off"></label>
      <label class="field"><span>Type</span><select name="type" id="fe-type">${FIELD_TYPES.map(([v, l]) => `<option value="${v}" ${v === cur.type ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="field" id="fe-unit"><span>Unit (optional)</span><input name="unit" value="${esc(cur.unit || '')}" placeholder="e.g. mm"></label>
      <label class="field" id="fe-opts"><span>Choices, one per line</span><textarea name="options" rows="5">${esc((cur.options || []).join('\n'))}</textarea></label>
      <label class="check-line" id="fe-own"><input type="checkbox" name="own" ${cur.own ? 'checked' : ''}> Allow "Type your own" as well as the choices</label>
      <label class="check-line"><input type="checkbox" name="need" ${cur.need ? 'checked' : ''}> Needed before the door can go to the joinery (listed as an open query when empty)</label>`,
    buttons: [...(f ? [{ label: 'Delete field', value: 'delete', kind: 'danger-text' }] : []), { label: 'Cancel', value: false }, { label: f ? 'Save' : 'Add', value: true, kind: 'primary' }],
    onOpen: (form) => {
      const sync = () => {
        const t = form.querySelector('#fe-type').value;
        form.querySelector('#fe-unit').hidden = t !== 'number';
        form.querySelector('#fe-opts').hidden = t !== 'list';
        form.querySelector('#fe-own').hidden = t !== 'list';
      };
      form.querySelector('#fe-type').onchange = sync;
      sync();
    },
  });
  if (r.value === 'delete') return (await confirmBox('Delete field?', `"${f.label}" is removed from every door's form. Values already typed stay in backups.`, 'Delete', true)) ? 'delete' : null;
  if (r.value !== true || !r.data.label.trim()) return null;
  const type = r.data.type;
  return {
    ...cur,
    id: cur.id || 'f' + Date.now().toString(36),
    label: r.data.label.trim(),
    type,
    unit: type === 'number' ? (r.data.unit || '').trim() : '',
    options: type === 'list' ? (r.data.options || '').split('\n').map((x) => x.trim()).filter(Boolean) : [],
    own: type === 'list' && !!r.data.own,
    need: !!r.data.need,
  };
}

async function editSection(sc) {
  const cur = sc || { name: '', when: 'always', base: 'fd', fields: [] };
  const r = await dialog({
    title: sc ? `Edit "${sc.name}"` : 'Add a section',
    body: `
      <label class="field"><span>Section name</span><input name="name" required value="${esc(cur.name)}" placeholder="e.g. Door survey" autocomplete="off"></label>
      <label class="field"><span>When it shows</span><select name="when"><option value="always" ${!['replacement', 'switch'].includes(cur.when) ? 'selected' : ''}>Always</option><option value="replacement" ${cur.when === 'replacement' ? 'selected' : ''}>When the door is marked for replacement</option><option value="switch" ${cur.when === 'switch' ? 'selected' : ''}>When switched on for the door (tick box)</option></select></label>
      <label class="field"><span>Which inspections</span><select name="base">
        <option value="fd" ${cur.base === 'fd' ? 'selected' : ''}>Fire door and final exit checklists</option>
        <option value="" ${!cur.base ? 'selected' : ''}>Every inspection type</option>
        ${kindIds().filter((k) => !kitOf(k).base || k === 'fd').filter((k) => k !== 'fd').map((k) => `<option value="${k}" ${cur.base === k ? 'selected' : ''}>${esc(kitOf(k).name)}</option>`).join('')}
      </select></label>`,
    buttons: [...(sc ? [{ label: 'Delete section', value: 'delete', kind: 'danger-text' }] : []), { label: 'Cancel', value: false }, { label: sc ? 'Save' : 'Add', value: true, kind: 'primary' }],
  });
  if (r.value === 'delete') return (await confirmBox('Delete section?', `"${sc.name}" and its ${sc.fields.length} field(s) are removed from the door form. Values already typed stay in backups.`, 'Delete', true)) ? 'delete' : null;
  if (r.value !== true || !r.data.name.trim()) return null;
  return { ...cur, id: cur.id || 's' + Date.now().toString(36), name: r.data.name.trim(), when: r.data.when, base: r.data.base };
}

// New project: start blank, from a drawing (file or a photo taken now), or
// from a Fieldwire report.
async function newProjectMenu() {
  let picked = null;
  await dialog({
    title: 'New project',
    body: `<div class="np-list">
      <button type="button" class="np-opt" data-np="blank">${icon('plus')}<span><b>Blank project</b><small>Type the site details, then upload drawings, or add doors as a list with no drawing</small></span></button>
      <label class="np-opt">${icon('pin')}<span><b>Drawing only – I'll pin it myself</b><small>Upload a PDF, picture or photo with no automatic pins. Free</small></span><input type="file" data-np="manual" accept="application/pdf,.pdf,image/*" hidden></label>
      <label class="np-opt">${icon('plan')}<span><b>From a drawing, auto-pinned</b><small>PDF or picture from your files, Drive or downloads. Pins are placed at the door symbols automatically. Scanned drawings and photos use the drawing reader: cost will be charged to your account</small></span><input type="file" data-np="drawing" accept="application/pdf,.pdf,image/*" hidden></label>
      <label class="np-opt">${icon('camera')}<span><b>From a photo of a drawing, auto-pinned</b><small>Take a photo of a paper drawing now. Auto-pinning a photo uses the drawing reader: cost will be charged to your account</small></span><input type="file" data-np="photo" accept="image/*" capture="environment" hidden></label>
      <label class="np-opt">${icon('upload')}<span><b>From an inspection report (PDF)</b><small>A PDF report with numbered tasks: doors, rooms, ratings, zones and recommendations come across</small></span><input type="file" data-np="fieldwire" accept="application/pdf,.pdf" hidden></label>
      <label class="np-opt">${icon('download')}<span><b>From a saved site file (.json)</b><small>A site sent to you or saved from this app (FSCF_backup_….json): drawings, pins and details come in. Nothing on this device is overwritten</small></span><input type="file" data-np="sitefile" hidden></label>
    </div>`,
    buttons: [{ label: 'Cancel', value: false }],
    onOpen: (form) => {
      const shut = () => form.querySelector('.modal-actions button')?.click();
      form.querySelector('[data-np=blank]').onclick = () => { picked = { kind: 'blank' }; shut(); };
      form.querySelectorAll('input[type=file]').forEach((inp) => (inp.onchange = () => {
        const f = inp.files[0];
        if (!f) return;
        picked = { kind: inp.dataset.np, file: f };
        shut();
      }));
    },
  });
  if (!picked) return;
  if (picked.kind === 'blank') return editProject();
  if (picked.kind === 'fieldwire') return importFieldwire(picked.file);
  if (picked.kind === 'manual') return importFromDrawing(picked.file, { manual: true });
  if (picked.kind === 'sitefile') return importSiteFile(picked.file);
  return importFromDrawing(picked.file);
}

// New site from a saved site / backup file (owner, 3 Dec 2026): the same merge as Settings › Restore from file, then
// opens the site that came in. No accept filter: Android greys out .json files under some file pickers.
async function importSiteFile(file) {
  const b = busy('Loading the site…');
  try {
    let first = null;
    try { first = JSON.parse(await file.text())?.projects?.find((x) => !x.deleted)?.id || null; } catch { throw new Error('That file is not an FSCF Ireland Ltd site or backup file (.json). Pick the file again.'); }
    const n = await restoreBackup(file);
    await loadLists();
    b.done();
    toast(n ? `${n} site(s) added. Anything newer on this device was kept.` : 'This device already has that site (same or newer copy).');
    if (first && (await db.get('projects', first))) return go({ view: 'project', projectId: first });
    refresh();
  } catch (err) {
    b.done();
    toast(err.message, 'error');
  }
}

// On the web address (outside Claude) the app can't upload to Drive itself: make the backup file, then hand it to the
// phone's share sheet (Android: pick Drive › folder) with a fresh tap, as the share needs one. Also saves it on the phone.
async function sendBackupToDrive(projects) {
  const b = busy('Preparing backup…');
  let made;
  try { made = await backupFile(projects, { library: true }); } catch (e) { b.done(); toast(e.message || 'Backup failed', 'error'); return true; }
  b.done();
  const { file } = made;
  const share = canShareFile(file);
  const mb = (file.size / 1048576).toFixed(1);
  const r = await dialog({
    title: 'Backup ready',
    body: `<p>${esc(file.name)} · ${mb} MB</p><p class="small">${share ? 'Tap <b>Send to Google Drive</b>, pick <b>Drive</b>, then the folder <b>16 FSCF IRELAND APP BACKUPS</b> and Save.' : 'This browser cannot hand files to Drive. Save it, then upload it in the Drive app to 16 FSCF IRELAND APP BACKUPS.'} A copy is also saved on this device.</p>`,
    buttons: [{ label: 'Save on this device', value: 'save' }, ...(share ? [{ label: 'Send to Google Drive', value: 'share', kind: 'primary' }] : [])],
  });
  if (r.value === 'share') {
    try {
      await navigator.share({ files: [file], title: file.name });
      await saveFile(file.name, file).catch(() => {});
      await saveLists({ lastDriveAt: new Date().toISOString(), lastBackupAt: new Date().toISOString(), lastFileAt: new Date().toISOString(), autoBackupIssue: '' });
      toast('Sent. Check Drive › 16 FSCF IRELAND APP BACKUPS');
    } catch (e) {
      if (e?.name !== 'AbortError') { toast('Could not open the share sheet: saving on this device instead', 'error'); await saveFile(file.name, file); await saveLists({ lastFileAt: new Date().toISOString() }); }
    }
  } else if (r.value === 'save') {
    await saveFile(file.name, file);
    await saveLists({ lastFileAt: new Date().toISOString() });
    toast('Backup file saved on this device (not in Drive).');
  }
  refresh();
  return true;
}

// Back up every site and file to Google Drive. Returns false when Drive
// isn't reachable from here (the caller then saves a file instead).
let backingUp = false;
async function backupEverythingToDrive(projects, { quiet = false } = {}) {
  if (backingUp) return true;
  backingUp = true;
  const b = quiet ? { update() {}, done() {} } : busy('Preparing backup…');
  if (quiet) toast('Backing up to Google Drive…');
  try {
    const r = await backupToDrive(projects, { library: true, folderId: lists.driveBackupFolder || '', onProgress: b.update });
    b.done();
    if (r?.unavailable) {
      await saveLists({ autoBackupIssue: r.unavailable });
      if (quiet) return true;
      if (r.unavailable === 'outside') return sendBackupToDrive(projects);
      const ask = await dialog({
        title: 'Not uploaded to Google Drive',
        body: `<p><b>Nothing has gone to Google Drive.</b> ${esc(DRIVE_REASONS[r.unavailable] || DRIVE_REASONS.error)}</p><p class="small">Instead, save a backup file. When your phone asks where to save it, choose <b>Drive › 16 FSCF IRELAND APP BACKUPS</b>. If it goes to Downloads, it is only on this phone.</p>`,
        buttons: [{ label: 'Not now', value: false }, { label: 'Save a backup file', value: true, kind: 'primary' }],
      });
      if (ask.value === true) {
        const b2 = busy('Preparing backup…');
        const { result } = await backupProjects(projects, { library: true });
        b2.done();
        if (result === 'saved') { await saveLists({ lastFileAt: new Date().toISOString() }); toast('Backup file saved on this phone (not uploaded). Put it in Drive › 16 FSCF IRELAND APP BACKUPS if it isn\'t there.'); refresh(); }
      }
      return true;
    }
    const first = !lists.driveBackupFolder;
    await saveLists({ lastBackupAt: new Date().toISOString(), lastDriveAt: new Date().toISOString(), driveBackupFolder: r.folderId, autoBackupIssue: '' });
    toast(`Backed up to Google Drive › 16 FSCF IRELAND APP BACKUPS${r.parts > 1 ? ` (${r.parts} parts)` : ''}${r.videosLeftOut ? ` · ${r.videosLeftOut} large video(s) left on the device` : ''}`);
    if (!quiet && first && lists.autoBackup === undefined) {
      const ok = await confirmBox('Back up automatically?', 'Back up to the same Google Drive folder once a day whenever the app is open on this device. You can turn this off in Settings › Backup.', 'Yes, every day', false);
      await saveLists({ autoBackup: !!ok });
    }
    refresh();
    return true;
  } catch (e) {
    b.done();
    console.error(e);
    if (quiet) await saveLists({ autoBackupIssue: 'error' });
    else toast(driveError(e), 'error');
    return true;
  } finally {
    backingUp = false;
  }
}

// Automatic backup: once a day while the app is open and Drive can be reached
async function autoBackupTick() {
  if (!lists.autoBackup || !lists.driveBackupFolder || backingUp) return;
  if (document.visibilityState !== 'visible' || $('.modal-wrap') || $('.busy') || document.body.classList.contains('sheet-open')) return;
  const last = lists.lastBackupAt ? Date.parse(lists.lastBackupAt) : 0;
  if (Date.now() - last < 22 * 3600e3) return;
  const projects = await db.all('projects');
  if (!projects.length && !(lists.customers || []).length) return; // nothing of the owner's here yet
  await flushSave();
  await backupEverythingToDrive(projects, { quiet: true });
}

// ---------- start ----------
async function start() {
  try {
    await loadLists();
  } catch (e) {
    app.innerHTML = `<main class="page"><section class="empty"><h1 class="h1">Storage unavailable</h1><p>This browser is blocking on-device storage (private browsing?). Open the app in a normal browser window.</p></section></main>`;
    return;
  }
  registerHeadTexts();
  startCaps(document.body);
  render();
  // a door label scanned with the phone's own camera opens the app at <web address>#door=<id>
  { const id = doorIdFrom(location.hash); if (id) { history.replaceState(history.state, '', location.pathname + location.search); pendingPortalDoor = id; setTimeout(() => { if (myRole !== 'customer') { pendingPortalDoor = ''; openDoorById(id); } }, 1200); } }
  window.addEventListener('fscf-toast', (e) => toast(e.detail));
  startVoice(); // voice notes, where Claude offers dictation
  startAutoSync();
  sync.status().then((st) => { if (st.role !== myRole) { myRole = st.role; render(); } greet(st).catch(() => {}); }).catch(() => greet(null).catch(() => {}));
  setTimeout(() => autoTimesheets().catch((err) => console.error(err)).then(() => setTimeout(() => tsMailDue().catch((err) => console.error(err)), 4000)), 6000);
  setTimeout(() => { if (!document.querySelector('.modal-wrap')) tsSaturday().catch((err) => console.error(err)); }, 9000);
  setTimeout(() => autoGuides().catch((err) => console.error(err)), 12000);
  refreshDocs().catch(() => {});
  docSweepSoon(8000);
  // Inside the Claude app a published update can't announce itself while the app is open,
  // so tell the owner once, the first time the app opens on a new version.
  try {
    if (lists.seenVersion && lists.seenVersion !== VERSION_TAG) {
      const bar = document.createElement('div');
      bar.id = 'update-bar';
      bar.className = 'update-bar';
      bar.innerHTML = `<span>${icon('check')} Updated to ${esc(VERSION_TAG)}: ${esc(WHATS_NEW)}</span><button class="btn sm primary" type="button">OK</button>`;
      bar.querySelector('button').onclick = () => bar.remove();
      document.body.append(bar);
      setTimeout(() => bar.remove(), 15000);
    }
    if (lists.seenVersion !== VERSION_TAG) saveLists({ seenVersion: VERSION_TAG });
  } catch { /* a notice only */ }
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude) {
    // When a new version has been published, offer a one-tap refresh
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || $('#update-bar')) return;
      const bar = document.createElement('div');
      bar.id = 'update-bar';
      bar.className = 'update-bar';
      bar.innerHTML = `<span>${icon('check')} A new version of the app is ready</span><button class="btn sm primary" type="button">Update now</button>`;
      bar.querySelector('button').onclick = async () => { await flushSave(); location.reload(); };
      document.body.append(bar);
    });
    navigator.serviceWorker.register('sw.js').then((reg) => {
      // check for a newer version whenever the app is brought back to the front
      document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && reg.update().catch(() => {}));
    }).catch(() => {});
  }
}
setTimeout(() => autoBackupTick().catch(() => {}), 20000);
setInterval(() => autoBackupTick().catch(() => {}), 15 * 60000);
window.addEventListener('pagehide', flushSave);
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flushSave());
start();
