# FSCF Ireland app – notes for Claude

Read this first in every session. It holds the owner's standing rules. The owner
is Mark Crosby, director of FSCF Ireland (fire door inspection, remedial repairs,
replacements, fire stopping). He is not a coder: reply in plain language and
give working results.

## The app
- Field app for fire door inspections, remedials and replacements. It replaces Fieldwire.
- Vanilla JS (ES modules) in `src/`, bundled by esbuild (`npm run build`) into `dist/`.
  `dist/artifact.html` is a single-file copy that is published as the owner's app.
- **The owner's app link:** https://claude.ai/artifact/HLzc3tFevBuKKzBXUWeSZg.
  Always republish to this URL (Artifact tool, `url` set to it). Never create a new artifact for the app.
  A stale duplicate exists at https://claude.ai/artifact/6UdMHH6yDVSH2t37tsnEbw. Don't update it.
- Data is stored on each device (IndexedDB `fscf-doors`). The Supabase online version is not live yet,
  so each device and each person keeps their own copy.
- Bump `VERSION` in `public/sw.js` on every release.
- Develop on branch `claude/fscf-fire-door-app-cirxvt`. Commit and push after every change.
- The owner uses a **Samsung (Android) phone and tablet**. Test at Samsung sizes
  (Playwright devices `Galaxy S9+`, `Galaxy Tab S4`).
- See `docs/ARCHITECTURE.md` for the code map.

## Standing rules (do not break these)

### 1. Everything must be cited or referenced
Every check, question, defect, remedial, rule, default value, threshold and piece of
guidance in the app, and everything in its reports, must point to a source document:
a standard, regulation, technical guidance document, manufacturer's certificate or
data sheet, or an FSCF document. The aim is that every line the app produces can be
traced back to a reference. Nothing should be the app's own opinion.
- Cite in the text, e.g. `(BS 8214:2026, 13.1)`, `(Gen App Regs 2007, Reg 12(f))`,
  `(TGD B 2024)`, `(I.S. EN 1634-1)`, `(EN 1935)`, `(DHF guide to BS EN 1125/179)`,
  `(Fire Safety for Building Owners manual)`.
- When adding anything new, find and state its source. If no source can be found, say so
  to the owner and mark it `(FSCF practice, source to be confirmed)` rather than inventing one.
- Never make up a clause number. Check it against the document (Drive or the owner's
  uploads) or say it is unconfirmed.
- Sources already used and saved in the owner's Drive:
  - HSA guide to the General Application Regulations 2007 (Regs 11–12)
  - Safety, Health and Welfare at Work Act 2005
  - BS 8214:2016 and BS 8214:2026
  - TGD M, TGD B, the DHF best-practice guide, and the Fire Safety for Building Owners manual
  - BM TRADA Q-Mark Fire Door Maintenance: SUIN 058 (Iss 1, 05/01/2026) with DCS 058 condition survey (Iss 2),
    and the Accepted Repair Techniques (ART index Iss 10, every ART issued 01/01/2026) – `src/arts.js`
  - GAI Specifier's Guide, Ironmongery for Fire and Escape Doors (section 8, maintenance)

### 2. Capitals house style
Everything on screen, and in every PDF and Excel file, is in CAPITALS (`src/caps.js`),
with two exceptions:
- Fire ratings keep the small "a" the standards use: E30Sa, E60Sa4, EW30Sa.
- Checklist questions, defects and repair items: only the heading before the colon is in
  capitals, and the rest stays as written ("DOOR LEAF: free from damage…").

- Regulations (owner, 27 Nov 2026: "if it's a reg then the caps rule does not apply"): regulation quotations and
  references are kept exactly as written, e.g. "Gen App Regs 2007, Reg 30(b)(iii): deterioration detected and remedied in
  good time". On screen give the element the `keep-case` class; in PDFs pass the text through `doc.asWritten()` (caps.js).
  Clause letters after a number always stay small, even inside capitals: REG 119(1)(b)(i).

Long lines in PDFs wrap; they are never shrunk or cut off.

### 3. Doors and pins
- Pin refs / IDs are always numeric: 001, 002, 003… Never letters.
- Door types (owner, 22 Dec 2026): the European classification on its own, `E30Sa`, `E60Sa4` (no FD in brackets). The British
  FD ratings (FD30, FD30S, FD60, FD60S, FD90, FD120) are SEPARATE door types (FD60S is not the same as E60Sa / E60Sa4).
  Final exits are not fire doors and have their own checklists (EN 1125 panic / EN 179 emergency).
- Leaf / swing options (owner, 3 Dec 2026): SASD RH, SASD LH, DASD, DADD, DADD EP, DADD UP, SADD BLRH, SADD BLLH, SADD EP
  (EP = equal pair, UP = unequal pair). Single / double leaf, leaf and a half and the fanlight options were removed.

### 4. Money
- Margins and FSCF cost prices never appear to the customer.
- Costs are hidden unless the owner unlocks them with the owner PIN (`priced()`).
- Drawing reader (Claude vision) costs are shown only as a warning, "Cost will be
  charged to your account", with no amounts unless prices are unlocked.

### 5. Repairs, replacements, inspections
- Repairs are kept separate from inspections, with their own photos, sheet and plan tab.
- Remedials come from the checklist and defects.
- Replacements use the Replacement drop-down and its fields (`src/fields.js`,
  Settings › Fields). They feed the production list export for the joinery.

### 6. Backups
- Google Drive backups go to the Drive folder **16 FSCF IRELAND APP BACKUPS**
  (id `1NOIIZ0iNsIFQB8zUYQeGTtOCWubN2w7H`), with an automatic daily backup while the app is open.
- The owner's Drive top-level folders are numbered (01 COMPANY & ADMIN … 16). New top-level
  folders take the next number.

## Several devices (owner, 27 Nov 2026) – must hold for the Supabase online version
- The owner will use the app on his **laptop, tablet and phone**. Everything must **merge across devices, never
  overwrite**: per record the newer `updatedAt` wins (db.js stamps every record; deletes are tombstones, read with
  `db.getRaw`); customers merge by code with their archive (`history`) joined (`mergeCustomers` in customers.js);
  settings merge key by key (`mergeSetting` in backup.js: maps like bizMarks/bizNames joined, lists joined). Use the same
  rules for Supabase sync. Until then, Settings › Restore from file merges a backup into the device the same way
  (a device with no sites of its own takes the backup's settings). Backup works even with no sites (customers only).

## Working style
- **Screen check (owner, 21 Dec 2026: "why not just screen check the area you have altered … save time and tokens")**: before a
  publish run `tests/screen-check.cjs` ONLY on the screens / dialogs the change touches (`VIEWS=a,b`, `SCHEMES=light` where colours
  are untouched; Galaxy S9+ and Tab S4), fix what it prints and look at those screenshots. Run the FULL check only when a change
  touches every screen (shared CSS, ui.js, caps.js, the top bar / tab bar, the theme) or the owner asks. Never tell the owner
  "checked" for screens it didn't cover (owner, 26 Nov 2026).
- Show a clickable mock-up first when a change is large or visual and the owner asks to see it.
- Test every change (Playwright, plus openpyxl or pdftotext for exports) before publishing.
- Keep existing behaviour unless the owner asks to change it. Add, don't rework.

## Handover (end of the first long session, 26 Nov 2026)
- All work is committed on branch `claude/fscf-fire-door-app-cirxvt`. A new session that is given
  a different branch name should start from this branch (`git fetch origin claude/fscf-fire-door-app-cirxvt`
  and branch from / merge it) so nothing is lost, then publish to the owner's app link above.
- The owner's invoices and quotes workbook ("INVOICES AND QUOTES REV …" xlsx) is modelled by the app's
  Quotes & invoices section (`src/quotes.js`). The owner has uploaded it to the app's **Pricing Hub**
  (owner-only page, added by a parallel session) – copies are also in Google Drive. Check the latest
  revision before changing quotes.
- Done recently: Replacement fields + production list; BM TRADA Q-Mark DCS 058 checklist (`qmark`),
  ART picker with revisions (`src/arts.js`), door grade level, architrave survey (MFSS 058, tick per door);
  ironmongery maintenance (on by default); capitals house style in app, PDFs and Excel; Drive backups.
- Business page (owner-only, home screen and Pricing Hub, `src/business.js`): overdue / unpaid / paid invoices,
  year totals by month, customers and their sites, type of work, materials / labour / margin from the SERV PD
  pricing tabs, quote win rate, Excel summary. Built from the imported workbook + app documents; "Mark paid" on
  workbook invoices is stored in settings `bizMarks` (the Excel file is not changed). Each workbook import
  archives the one it replaces (settings records `kind: 'bookArchive'`, register/customers/PD totals only), warns
  if the new file looks older, and shows what changed; Business › Workbook imports lists, views and compares them.
  Business figures take Date / Subtotal / Total from the SUMMARY register first. Customer names can be set by the owner
  (settings `bizNames`). Invoices with status WIP/PROC are "not sent yet": listed, but not counted as invoiced or owed
  (the owner's SUMMARY keeps WIP separate). Customer panel lists each invoice with its work-type code (FDREM, CALLO…).
- Reminders (`src/agenda.js`, Business page): chase payment / send WIP invoice / inspection due (door nextDue, 90 days).
  Out to Google Calendar (connector `Google Calendar`, tool `create_event`; fields read at run time with describeTool),
  a .ics calendar file (no connector needed), and Gmail drafts (connector `Gmail`, `create_draft`; never sends).
  Already-added items kept in settings `calSync`. Artifact manifest: Google Drive create_file, Google Calendar
  create_event, Gmail create_draft, downloads. Google Tasks: no connector exists yet; the agenda list has stable ids
  ready for it (TASKS in agenda.js).
- Old 8-point fire door check deleted (owner: source unknown). `DEFAULT_QUESTIONS = []`; removed once from saved
  `lists.questions` (flag `q8Removed`); old door answers still show as removed questions.
- Fail item costs: each defect (any checklist) can carry `costSet`, `products [{mid, name, qty}]` and `labour` €
  (Settings › Defect list › Set cost, owner PIN). `setDefectCosts` / `defaultProductsFor` put those products plus a
  `labourLine` row on the door when the item fails; flows into door totals, reports, pricing sheet and quotes.
  Items without an owner cost fall back to the old wording guess and are counted in Settings. The Set cost screen also
  edits price-list product prices (material/labour) and adds new products to the price list; shortcut 'Fail item costs'
  on the Business tab and in the Pricing Hub (opens Settings › Defect list). Every fail item created joins its
  checklist's defect list (`addToDefectList`): typed on a door (box ticked by default), from a failed question, and a
  one-off sweep of doors and question links (flag `defSweep1`).
- Business page jump bar (Money, Overdue, Customers, Sites, Work, Costs, Quotes, Reminders, Imports).
- Pin jump bar (`wireSheetJump`, under the map image, sticky under the sheet title): Info, Replacement, Inspection,
  Photos, Defects, Recommendations, Signs, Materials, Notes & dates, History; hidden sections hide their button;
  counts copied from the section headings (MutationObserver ignores the bar's own changes, to avoid a loop).
- End of service questions start on their fail answer (`failAnswer`, closeout.js; pass is Yes except 'doors wedged /
  held open' where pass is No); All pass / All fail buttons; options coloured by pass/fail.
- Voice notes (`src/voice.js`): floating mic on the note box with the cursor; Claude `dictation` capability (Chrome on
  Android / desktop; not in the Claude mobile apps). Manifest includes `dictation: {}`.
- Statement of account (`src/statement.js`, Business › customer › Statement): layout of the owner's SOA tabs; every
  unpaid sent invoice + invoices dated in the period; PDF or Gmail draft with the PDF attached (file argument).
- Workbook writer (`src/bookwriter.js`, Business › Workbook imports and Quotes & invoices › Add to the workbook): edits
  the owner's .xlsx package directly with JSZip (never rewrites it with SheetJS: that would lose his formatting). Each
  app doc = copy of his latest same-kind tab without shared/array formulas (keeps styles + logo drawing), cells found by
  label, live formulas with cached values; SUMMARY (table DocumentRegister) gets a row with J/K/L formulas to the new
  tab and the table ref grows; calcChain removed + fullCalcOnLoad. Saved as next REV; docs get wbAddedAt/wbFile.
  Tested on REV 30 (34): LibreOffice recalculation matches the stored values.
- Bottom tabs (owner approved mock-up, 26 Nov 2026): Home · Schedule · Repairs · Business · Defects (Settings is the cog on Home; the Defects tab opens Settings › Defect list) (`updateTabBar`,
  TAB_OF); shown on top-level views only, hidden on a site, a drawing and when a pin is open. Schedule badge = overdue
  groups. Home shortcuts: Last site (settings `lastSite`), New site, Overdue, Quote from report; Pricing Hub / Business /
  Quotes cards moved to the Business tab (`bizhub`, PIN). Schedule (`renderSchedule`, `scheduleGroups`): door nextDue
  grouped by site + drawing into overdue / next 30 days / upcoming. Repairs (`renderRepairsAll`) → site Repairs tab.
- One-thumb pass (26 Nov 2026): pin has a sticky Prev / Done / Next bar (`#sheet-nav`, doors on the same drawing by pin
  number, go(..., {replace:true})); smaller map preview on phones; Duplicate / Copy buttons moved down by Delete; leaf
  key folded; on phones the drawing toolbar is icon-only (Add always fits) and Start service sits at the bottom.
- Design pass (26 Nov 2026, v0.53.0, modelled on SafetyCulture / Fieldwire): softer white cards; Home backup warning
  short (button under the words on narrow phones); Ask Claude + My files as two tiles; site tabs keep counts beside the
  name and scroll sideways; repeat-service tip moved onto the Copy to new collection button; door list Import from Excel +
  Template on one line; pin title "002 · ROOM" with type / drawing / Saved on one line; Duplicate / Copy to / Copy from and
  Photo / Video / Gallery as icon tiles on phones; no-questions panel is one line with Set up; extra field sections
  (DCS 058 grade level) fold away and open when filled; shorter ironmongery wording (refs kept). Fixed pages that were
  wider than the Galaxy S9+ (320 px): home site search, defect cards (long ART names).
- FSCF colours (v0.53.1): app and reports use the logo's charcoal #23282d and copper #c2672c (CSS --brand for primary
  buttons, --accent copper for highlights; dark mode uses copper buttons). Red is kept only for Fail. Phone top bar
  (theme-color / manifest) and app icon are charcoal. PDF title bar charcoal with a copper rule (report.js C.accent/C.copper).
  Home: the work-type filter chips under the site search were removed (owner); the search matches site, client, area and type.
- Update notice (v0.53.2): inside the Claude app a republish can't tell an open page, so on the first open of a new
  version the app shows "Updated to app vX: <WHATS_NEW>" once (settings `seenVersion`). **Change WHATS_NEW in main.js
  with every release** (one short line). Home footer shows the version and "close and reopen the app to get the latest"; REV chip beside FSCF IRELAND at the top of Home (v0.53.3). theme-color meta is also in the artifact build (scripts/build.mjs).
- Business page tidy (v0.53.4): long buttons wrap (page was wider than the S9+); overdue, customers and top sites show the
  first 5 then "Show all" (`foldList`, per WIP / owed / paid group); customer rows one line (contacts in the opened panel);
  Draft email + Mark paid side by side; shorter Business tab card wording.
- Customer portal mock-up (26 Nov 2026, owner asked to see it first): `mockups/customer-portal.html`, published separately
  at https://claude.ai/artifact/U56NaRn8HZGxCxJA9M8zuo (not the app). Customer: email sign-in link, only their sites,
  pass/fail tiles, reports to open, doors with defects + references, no prices. Owner: overview, activity log (sign-ins,
  sites/doors viewed, downloads; customer drop-down), customers & access (invite, sites per customer, access on/off).
  Owner approved the mock-up ("that would be perfect"). Needs the Supabase online version: owner to create the account.
- v0.54.0 (27 Nov 2026): Home shortcuts are Continue (last pin opened, settings `lastSite.doorId`, set in drawSheet) ·
  New site · Quote from report; Last site and Overdue removed (owner). Today strip = three counts only (overdue, due in 7
  days, repair items open), taps to Schedule (go with `schedF`) / Repairs. Backup warning is one line; daily backup turns on
  after the first Drive backup. Customer list (`src/customers.js`, view `customers`, Business tab card, not behind the PIN):
  app customers in settings `lists.customers` + every workbook customer (lines split into name / role / company / address);
  new customer code = company abbreviation like the workbook (CHES, STMAR, HSEMW, SIF…) + next free -NNN; editable. Site
  details: Customer drop-down (+ New customer…) and "share on the customer portal" tick (`customerCode`, `portalShare`);
  line at the top of the site's Plans tab. Business tab: Customer portal card opens the mock-up (not live). Files / My files:
  folders are open/close sections like collections, New folder, Add inside a folder; My files has a Technical guidance folder.
- Backups (v0.54.1): only a real Drive upload sets `lastDriveAt` (Home "backed up"); a saved backup file sets `lastFileAt` and
  is called "saved on this phone (not uploaded)". As of 27 Nov 2026 the direct Drive upload had never worked from the owner's
  phone (Drive folder held only files he saved by hand); reason still to find (pop-up / Settings shows it).
- Customers filled from the workbook (v0.54.2–3): address, phone and email from the customer box of every quote and
  invoice (`contactBits`; FSCF's own number / email skipped; contact name noted when it differs). Only ~8 customers have a
  phone and 2 an email in the workbook; offered to search Gmail for the rest (owner not answered yet). Customer dialog:
  "Update details" archives the details as they were in `history [{at, changed, before}]` (Previous details, Use these
  again); "Nothing changed" when nothing changed. Bug fixed: updating an existing customer was refused as a duplicate code.
- Customer emails from the owner's sent Gmail (v0.54.4, owner asked): searched `in:sent "<CODE>"` per customer
  (suppliers such as Exitex, Proline, Inniskeen / MCD Joinery and the consultant fiona@ksa.ie left out). Kept in
  `private/customer-emails.json` (gitignored, NOT in the repo; container copy is temporary) and built in via esbuild
  `define __GMAIL_CONTACTS__`; on first open the app copies them to settings `lists.gmailContacts` so they stay on the
  device even when later builds don't have the file. Merged into each customer's email (several per customer, comma
  separated; app copies with an email of their own are left alone). Each email in the customer dialog is a link that
  opens a new Gmail message (`gmailCompose`, mail.google.com ?view=cm), plus "Email all". Phone (landline) and Mobile are
  separate boxes (`splitPhones`: 08x / +353 8 = mobile); older combined phones are split when shown. Each number is a tel:
  link (`telHref`, 00353 → +353) that also copies the number, as tel: links may not open from inside the Claude app.
- Health & safety, Tools, Stock (27 Nov 2026, mock-up only, awaiting owner's go-ahead): `mockups/safety-tools-stock.html`,
  published at https://claude.ai/artifact/JbTieRFr4NN9kmsQDpFW5r. Home gets one small row of 3 tiles (H&S, Tools, Stock);
  nothing else moves. RAMS: 3 generic templates made from the owner's own RAMS — Inspection = FSCF-RAMS-21 Dunboyne
  (Drive 1XqBwylRrogKMAOFRStbT0qXDkgZlvnpN), Install = CVL-001-REM-001 Rev 2 Lombard St (Drive 1Z0uhSqBJI279dIOus2oXUKRFGDtpzjwO),
  Remedial = FSCF-RAMS-14 Rev 1 Dromore Unit, St Mary's Castleblayney (owner's sent Gmail 23/10/2026, attachment
  FSCF_RAMS_StMarys_Castleblayney_Dromore_Remedials.docx: occupied care unit, one door at a time, planing outside, hinge
  packing, handles, signage) + FSCF-RAMS-04 Rev 2 Hawthorns Stillorgan (Drive 1tHomlxulsK6UQbmccZffdJI_clob1iAd: closers,
  drop seals, entrance doors, signage fixings, waste via Oxigen); the owner said to use his emails for RAMS too;
  same structure (scope, legislation, roles, 5×5 risk register, method, PPE, training, plant, emergency, sign-off).
  Generated per site › collection › section › drawing with customer and site filled in, plus site-specific and
  project notes; signed; PDF to the site's Files › RAMS. Offered when a service starts. Ladder checks = FSCF Form 129 /
  HSA GA3, SHWW Gen App Regs 2007 Reg 119 (Drive 1tGTZN7nkOa6Gbyh6WpysYfY6vhbjKqNU), weekly re-inspection, 5-year
  record. Tools list (check type, next check) and stock list (from the price list, minimum levels).
- RAMS for every visit (v0.55.0, owner approved 27 Nov 2026): `src/rams.js` = templates (trade × work: fd from the owner's
  own RAMS; dampers / alarm / emergency lighting / extinguishers from the standards in his format, marked "FSCF practice,
  review before first issue"), the check type's steps (6-point text from FSCF-RAMS-21; other kits list their questions),
  `buildRams`, `ramsHtml` preview (coloured matrix + ratings) and `ramsPdf` in the owner's layout (copper title, peach
  label column, dark table heads, coloured 5×5 matrix, green/amber/red Pre/Res cells, numbered method, running header,
  address footer; style copied from FSCF-RAMS-21 PDF). Start service → `startVisit`: what work (Inspection / Remedial /
  Replacement-install), drawings of the same trade, ref (settings `ramsNext`, default 22 after FSCF-RAMS-21), persons, A&E,
  site notes (kept on the project), visit notes, read + tick + signature → `project.rams[id]` and each service gets
  `ramsId`, `work`, `confirmedAt`; PDF to site Files › RAMS (`saveRamsPdf`). Recording on a pin is locked without a live
  visit of the right work (`applyVisitLock`, `.rec-locked`; repairs need a remedial/install visit); legacy visits without
  ramsId stay open; "Office edit (PIN)" unlocks until the app closes. RAMS ✓ n chip on the service → open PDF / Sign on
  (`signOnRams`). "Still on this visit?" after 7 days (`checkOldVisits`). Health & safety page (view `hs`, Home tile):
  templates by trade (fold-outs, owner liked these), next RAMS number, all signed RAMS. Part 2 next: ladder checks
  (Form 129), tools list, stock list. Kells praise: Sandra Mahon, HSE DNE Facilities, 15/10/2026 ("nicest RAMS").
- v0.55.1 (27 Nov 2026): door Access chips on the pin Info (None / Code / Swipe; `door.access`, `door.accessCode`, code box
  only for Code; small tag on the Doors list). Codes are NOT put in reports or exports (security). Building type per drawing
  (`plan.building`: acute_res / nonacute_res / nonacute_nonres, BUILDINGS in main.js) asked when adding drawings (pickKind
  opts.building), on New project from a drawing, and in the drawing's menu; project.building keeps the last one as default.
  Acute + non-acute residential = CLINICAL: while a visit is live on such a drawing, `handCheck` (every minute) shows
  "Have you cleaned your hands?" every 2 hours (settings `handAt`), and once when the visit's RAMS is signed. Refs: WHO hand
  hygiene 2009 + DoH NCG No. 30 IPC 2023; the categories and the 2-hour interval are (FSCF practice, source to be confirmed).
- v0.55.2: Health & safety RAMS inspection samples have a Check type drop-down (every kit of that trade with questions; default 6 point). On a site the RAMS uses the check type of the first drawing picked for the visit.
- Ladder checks (v0.56.0, owner said proceed 27 Nov 2026): `src/ladders.js` = FSCF Form 129 items 1–12 (text from the owner's
  ladder check PDF, Drive 1tGTZN7nkOa6Gbyh6WpysYfY6vhbjKqNU), GA3 / Reg 119 notes, `ladderStatus` (ok / due / overdue / out /
  retired / new), `ladderPdf` in his form's layout (sections 1–8 + notes, footer "Based on GA3 and FSCF Form 129… Not an
  approved statutory form"). Records are settings rows so they merge per record across devices: `ladder-<uid>` (kind
  'ladder': ref, type, make, material, duty, kept, interval default 7 days = FSCF practice from his form, retired) and
  `lcheck-<uid>` (kind 'ladderCheck', answers + signature + fileId). Health & safety page: Ladder checks section on top (pill
  per ladder), Add ladder → straight into the check; check dialog: all items must be answered, All pass, timber/stepladder-only
  items start N/A; any Fail or fit ≠ Yes = failed → "TAKE THE LADDER OUT OF SERVICE NOW", not repairable → retired.
  Can't delete a ladder with checks (5-year record, Reg 119(4)). PDF to My files › Ladder checks. Home H&S tile shows
  "n ladder checks due / out of service". Next: tools list, stock list.
- v0.56.1: the owner's two ladders + past checks seeded once per device (`src/ladder-seed.js`, `seedLadders`, flag
  `ladderSeed1`; fixed ids `ladder-waku4`, `ladder-wk2207b3j`, `lcheck-<key>-<date>` so devices never duplicate; a ladder he
  already added with the same number is reused). Waku 4-step: 36 weekly checks 02/03–02/11/2026 from Drive
  Ladder_Checks_2026.zip; WK2207B-3J: 17/11/2026 (Drive 1tGTZN7nkOa6Gbyh6WpysYfY6vhbjKqNU). Read from his PDFs: all Pass,
  item 6 N/A, Home (pre-work check), Visual. Imported checks have `imported` (file name) and `dateOnly`; their PDF says
  "Signed on the original: <file>". Fixed: handCheck timer was started on every Home render (now once, `handTimer`).
- v0.56.2 (owner, 27 Nov 2026): HSE 6-point check Q1 (`fd6-1`, fire register faults addressed) is N/A by default on
  every door once it is looked at (any answer or a result other than Not inspected), whatever the result; changed by hand
  only where known. `NA_DEFAULT` / `naDefaultsFor` in main.js, applied by `db.beforePut('doors', …)` (new hook in db.js)
  so every save path gets it, and in the sheet's `queue`; All pass / All fail skip it; small note under the question;
  one-off sweep of existing doors (flag `naSweep1`) only fills it where unanswered (answers already given are kept).
- v0.56.3 (owner: ladder checks must be cited): every ladder item has a reference (ITEMS[i][3], shown under the item in
  the check dialog and as "Ref:" in the PDF), every PDF section has a Ref line, notes quote the regs exactly, and a Sources
  table names each document with its Drive name: S.I. No. 299 of 2007 Gen App Regs (Regs 30, 114, 118, 119, Sch 5; Drive
  GENERAL_APPLICATION_REGULATIONS_2007_SI_2007_UNOFFICIAL_COPY.PDF), FSCF Form 129 rev 000 (INSPECTION LADDER.DOC), HSA GA3
  (GA3 FORMS.PDF), Ladders TBT 2.3.1, Peninsula TBT v2.1. Item 12 handrail = FSCF practice, source to be confirmed.
  Corrected: Reg 119(2)–(3) 24-hour report applies only to construction working platforms ≥ 2 m (Reg 119(1)(c)).
  caps.js: third exception, clause letters stay small after a number: Reg 30(b)(iii), Reg 119(1)(b)(i).
- v0.57.0 (owner: install RAMS must be a detailed step-by-step guide to fitting a fire door): `T['fd:inst'].stages` in
  rams.js = 9 stages, 55 steps (documents and checks; delivery, handling and lifting; removal; preparing the frame; fixing the
  frame incl. packers, 5.5 mm pilot + counter-bore, 70 mm / 5 mm fixings, 120–200 mm from corners, 450 mm centres, pellets;
  hanging; lock / latch fitting with intumescent kit and keep; closer, frame-to-wall sealing, architraves, signage; testing
  and handover). Every step cites its source: BS 8214:2026 cl. 8, 10.2–10.5, 12, 13.1–13.5, 14 (Drive BS 8214-2026-…PDF);
  BWF-Certifire Fire Door Installation Best Practice Guide pages (Drive FIRE DOOR INSTALLATION CERTIFIRE-INSTALLATION.PDF);
  owner's FSCF-RAMS-STJ-02 Rev 1 Trim steps (Drive 1qcRNFjJDBqCopGbQODvc9-wqnFeO6fN_); CVL-001-REM-001; Gen App Regs Reg 69.
  `tpl.refs` → "Sources for the method statement" section in the PDF/preview (kept as written). buildRams uses `stages`
  when a template has them. BS 8214 title corrected to the 2026 title everywhere in rams.js.
- v0.57.1: small date + time beside the settings cog on Home (`#bar-clock`, `clockText`, refreshed every 20 s).
- v0.57.2: compact Home header (owner): title one line, Rev chip + tagline on one small line trimmed with …, 30 px logo (`.brand-txt`).
- v0.58.0 Tool log (owner, 28 Nov 2026: photos of his tools): Home tile Tools (view `tools`, `renderTools`, `editTool`)
  next to Health & safety (Home tiles now 2×2). Each tool = settings row `tool-<uid>` (kind 'tool': name, ident, make, cat,
  kept, check None/PAT/Calibration/Visual/Service, every months, lastCheck, bought, notes, retired, photos[] = file ids).
  Photos: Take photo (camera) or Gallery, compressed 1600 px, saved to My files › Tool photos (`tool: true`); photos taken in a
  cancelled dialog are deleted. Status overdue / due within 30 days / ok; Home tile shows overdue count. No default
  intervals (set from the manufacturer); Ref Gen App Regs 2007, Reg 30. Stock list still to do.
- v0.58.1 (owner, 28 Nov 2026): site › Doors tab "Add door (no drawing)" (planId null, like a task; next pin number,
  kind from the site's work type). My files has a Training folder (owner keeps his training modules as PDFs there; My files
  is behind the owner PIN). "Fieldwire" must not appear anywhere on screen (owner): import option is "From an inspection
  report (PDF)", door notes say "Source plan:", one-off sweep of old notes (flag `fwWord1`); code comments may keep it.
- v0.60.0 (roadmap 1, 30 Nov 2026): a photo per fail item. Each defect card on a pin has Photo (camera) / Gallery; the photo
  is a normal door photo with `defectKey: 'd:<label>'` (`fillDefectPhotos`), tagged "Fail" in the door's photo strip. PDF
  report: door photos numbered (red number for fail item photos) and the defects table gets a Photo column with the numbers.
- v0.61.0 (roadmap 2): Stock list (view `stock`, Tools page › Stock list): settings rows `stock-<uid>` (kind 'stock': matId →
  price list item, or own name/cost; qty, min, kept, notes). Add from price list (tick per category) or own item; −/+ per
  row; Low when qty ≤ min (min set by the owner, none by default); Tools tile on Home shows low count; costs and stock value
  only with prices unlocked (priced()).
- v0.62.0 (roadmap 3): operatives. `myRole` (from sync.status) → `isOperative()`: priced() always false, unlockOwner refuses,
  My files locked, business / pricing / quotes / customers views show "For the owner only". Owner's Settings › Online sync ›
  People: list (GET app_users), Add an operative by email (rpc `set_person(email, role, name)`; the person must Create account
  first), Remove (role 'none'). Database side: `supabase/operatives.sql` (= schema.sql section 7): set_person, quotes owner
  only, settings rows quoteBook / bizMarks / bizNames / calSync / kind bookArchive owner only, My files (project_id
  'library') owner only. OWNER MUST RUN supabase/operatives.sql in the SQL Editor. Known limit: lists (price list costs)
  still syncs to operatives' devices (hidden on screen, not in the database) — split prices into an owner-only record later.
- v0.63.0 (roadmap 4) TIMESHEETS built (`src/timesheet.js`): Home time bar (Signed in/out · Sign in/out · Timesheet).
  Sign in/out = settings rows `time-<uid>` (kind 'time': who = signed-in email or Settings inspector, role, ev in/out, at,
  gps, projectId, site, dist). Operatives: refused unless within lists.tsRadius (200 m default) + accuracy (≤100 m) of a
  site's `project.loc`; a site with no location takes the operative's first sign-in as its location. Owner: anywhere,
  picks Admin/office or a site (nearest first), can save his position as the site location. Service time = each service's
  own work sessions (startService now records startedBy = whoAmINow()); admin = signed-in minus service. View `time`:
  person picker (owner), week before/after, totals, per-day spans and services, PDF. `autoTimesheets` (owner devices,
  6 s after opening): last week's PDF per person to My files › Timesheets, tracked per person in `lists.tsDoneBy`.
  Defaults (TS_NOTE, FSCF practice, to be confirmed): week starts Monday (lists.tsWeekStart), 200 m, breaks not deducted.
  OPEN QUESTIONS FOR THE OWNER: week start day, allowed distance, breaks, who receives the timesheets.
- v0.64.0 (roadmap 5) CUSTOMER PORTAL live in the app: a signed-in user with role 'customer' only ever sees `renderPortal`
  (render() short-circuits, tab bar hidden; Settings still reachable to sign out): their shared sites (rpc `portal_data`:
  sites with customerCode = their app_users.customer_code AND portalShare true; doors with ref, location, type, status,
  dates, defects label/remedial/art; files in Reports / Certificates / RAMS; NEVER materials or costs), site page with
  pass/fail counts, reports to download (storage policy "customers read shared files"), doors with defects. Logs 'sign in',
  'site viewed', 'download' to portal_activity. Owner: Business tab › Customer portal (view `portalAdmin`): customers with
  access, Give a customer access (customer from the app's customer list + their email → set_person(email,'customer',name,
  code)), Remove, activity log. Database: `supabase/portal.sql` (set_person with p_code, my_code, portal_data, storage
  policy). OWNER MUST RUN supabase/operatives.sql THEN supabase/portal.sql. Customers don't sync. isOperative() is true for
  customers too (no prices). Mock-up artifact U56NaRn8HZGxCxJA9M8zuo no longer linked from the app.
- ROADMAP STATUS 30 Nov 2026: items 1–5 (fail item photos, stock, operatives, timesheets, portal) all built and published.
- 30 Nov 2026: owner ran supabase/operatives.sql and supabase/portal.sql: "working". Still open: timesheet questions (week
  start, distance, breaks, recipients); move price-list costs to an owner-only record so they never reach operatives' phones;
  record the exact Netlify address (superseded 16 Dec 2026: official address = Cloudflare, see v0.102.6).
- ROADMAP (owner, 29 Nov 2026, not started): TIMESHEETS with GPS.
  - Operatives: sign in and sign out only when physically on the site of the works (phone GPS checked against the site's
    location; site location from its Eircode / address or captured on the first visit; allowed distance to be agreed
    with the owner and marked FSCF practice). Each sign in / out stores time, GPS and accuracy. Needs each operative on
    their own login, so it depends on the Supabase online version.
  - Owner (Mark): signs in and out from anywhere (no site check), as he works from anywhere.
  - Starting / ending a service (visit) on a drawing logs that time against the site and visit automatically; time
    outside services is logged as admin time.
  - A PDF timesheet per person per week, made automatically (first open of the app after the week ends, as the app can't
    run in the background), with descriptions of the work (site, visit, work type, notes), saved to My files ›
    Timesheets. Questions for the owner when built: week start day, allowed distance, break handling, who receives it.
- SUPABASE (owner created the project 29 Nov 2026): Project URL https://zjvgssnjkosqgsixnisn.supabase.co (West EU,
  Ireland); publishable key sb_publishable_Xvbw70HMRjPQzZswxUlsEg_f1Rln6DL (public by design, fine in the app). Never ask
  for the service_role / secret key or the DB password. `supabase/schema.sql` (replaces the never-run first-session draft):
  app_users (owner / operative / customer, `claim_owner()` makes the first signed-in caller the owner), one table per app
  store (projects, plans, doors, photos, files, quotes, settings) as {id, project_id, data jsonb, deleted, updated_at,
  updated_by} with RLS staff-only and a `keep_newer` trigger (older updated_at never overwrites), portal_activity,
  timesheet_events, private storage bucket `media`. Owner ran it in the SQL Editor 29 Nov 2026: "FSCF database ready" (done). No Netlify account yet. This cloud container's network blocks supabase.co (proxy 403), so test sync from the browser / a session whose environment allows the host. Next: sync code in the
  app + sign-in (email link), hosting on its own web address (Netlify) because the Claude artifact can most likely not
  reach Supabase; customer portal views (no prices) after that. Operatives can read settings (incl. price lists): revisit
  before giving operatives logins.
- v0.59.0 Online sync (owner: "carry on with the Supabase sync", 29 Nov 2026): `src/sync.js` (no supabase-js; plain fetch
  to Auth, PostgREST and Storage). Settings › Online sync: email + password sign-in / Create account (Supabase sends a
  confirmation link) / Sync now / Sign out; first signed-in person becomes owner (rpc claim_owner); no role = no sync.
  Sync = PULL then PUSH (so a record changed on both devices is merged before sending). Push: every dirty record
  (db.allRaw) upserted to its table {id, project_id, data, deleted, updated_at}; Blobs in a record → Storage
  `media/<store>/<id>/<key>`, data keeps {__blob, type, size}; `_up` remembers uploaded sizes. Pull: rows with
  updated_at > per-store mark; newer wins; settings changed on both sides → mergeSetting, which now merges `lists`
  setting by setting using `_keyAt` (saveLists stamps when each key changed); a device's FIRST sync takes the online
  settings whole (its own are defaults). aiKey never leaves the device. Per-device record `sync-device` (session, marks,
  lastSync, role) written with putRaw, never synced. Auto-sync 4 s after opening, every 5 min and when the app comes
  back to the front; re-renders unless a pin or dialog is open. Tested against a stand-in Supabase (Playwright route,
  $SCRATCH/t/sync.cjs): two devices, photo blob, edits on both, settings merge, tombstone delete, first-sync settings.
  NOT yet tested against the real project (this container's network blocks supabase.co). Inside the Claude artifact
  fetch to supabase.co is most likely blocked → clear message; the real use is the app's own web address (Netlify, next).
- Netlify (owner has an account, 29 Nov 2026): `netlify.toml` builds with `npm run build`, publishes `dist/` (index.html =
  full PWA). Owner to import the GitHub repo fscfireland/fscf-app, branch claude/fscf-fire-door-app-cirxvt, site name
  e.g. fscf-ireland → https://fscf-ireland.netlify.app (confirm the real address with him). Then Supabase › Authentication ›
  URL Configuration: Site URL = that address. Inside the Claude artifact the sign-in said "can't reach the online database"
  (confirmed 29 Nov 2026), so syncing only works from the web address. Moving his data: Claude-link app › Settings › Save
  backup file → web-address app › Restore from file → sign in → sync.
- 29 Nov 2026: the owner signed in on his phone and his laptop from the Netlify web address (live Supabase sign-in works;
  the laptop first failed because it was not on the web address). Exact Netlify address not yet recorded: ask him.
- 29 Nov 2026: first real sync failed "permission denied for table projects": the project does not grant new tables to
  the API roles. schema.sql section 6 adds the GRANTs for `authenticated` (owner to run the short block). Sync now also
  skips a record the database refuses (retries one by one) and names it; strips \u0000 from text (jsonb refuses it).
- 29 Nov 2026: owner ran the GRANT block; LIVE SYNC CONFIRMED WORKING on his phone and laptop (web address).
  Next candidates: customer portal (mock-up approved), operatives' logins (hide price lists from operatives first),
  timesheets, photo per fail item, stock list.
- Still to do from the owner's yes-list: reference audit + headings of the remaining older defects/actions, gap and
  threshold readings in mm, no-access reason and photo on fail, customer list, mark invoice sent in the app, read
  all PD sheet layouts, on-site speed, home grouping. Next step the owner wants:
  customer portal / website login per customer (needs the Supabase online version).
- Left for later (owner's choice): the rest of the BM TRADA paperwork – Scheme Procedures Acceptance (SPA 058,
  prescribed wording, client signature), Record of Maintenance Activities (RMA 058) and the RMA pack PDF,
  RMA register (LMR/CMR 058), photo tags before/during/after, maintenance label fitted, operative initials,
  ARTs completed with revisions, annual ART expiry warning. Also: reference audit of the older default
  questions/defects (rule 1), headings on questions/defects that have none ("DOOR CLOSER: …"),
  ironmongery maintenance as a priced item in customer quotes, Supabase online version / own web address.
- v0.64.1 (30 Nov 2026): home-screen icon = the owner's round logo (BRAND_ROUND from src/brandlogo.js → public/fscf-icon-192/512,
  fscf-maskable-192/512 on charcoal, apple-touch-icon, favicon; old generic icon-192/512 removed; he must remove and re-add the
  home-screen shortcut). Customer portal page: the app's web address as a link + Copy link / Email invite (Gmail compose with the
  link and sign-up steps) / Share, and Invite per customer (`appWebAddress`, remembered in lists.webAddress). My files: Training
  modules fold-out (`src/training.js`: 22 Google Docs MODULE 21.0–21.21 in Drive 10 FSCF IRELAND DOCUMENT HUB › TRAINING MODULES +
  the Business plan and training manual V55; links only, the documents stay in his Drive, open + PDF export). Owner says there are
  more modules (business plan rev 135+): add them. Drive backup on the web address: no Claude connector there, so 'outside' →
  `sendBackupToDrive`: backup File + phone share sheet (pick Drive) + a copy saved on the device.
  Netlify "powered by" badge / toolbar: Netlify site setting, not app code (see reply).
- v0.65.0 (30 Nov 2026): Training modules = the owner's uploaded FSCF_Ireland_Fire_Door_Element_Training_Manual.pdf (Drive
  1eTAOYeudxPFlWpwj0cfEx43cTPbuszv3, 37 modules 21.0–21.36 with pages, MANUAL_CONTENTS in training.js) + Business Plan rev 142
  (Google Doc 1KOkm8i3q6XEcMiCWaJm3enXhk6Po5aHoko6DlMcdM74) + the 22 single-module Docs. Health & safety: **Make a RAMS**
  (`makeRams`: any site or a job not in the app, trade / work / check type / drawings, signed, PDF to the site's Files › RAMS or
  My files › RAMS; no visit started; rec.standalone with its own trade/kitId/dates; jobs not in the app = settings kind
  'ramsDoc'). **Aspergillus sign-off sheet** (`src/aspergillus.js`, `aspSheet`): wording from Business Plan 25.7 + 4.15 (HPSC
  National Guidelines for the Prevention of Nosocomial Aspergillosis 2018): job details, steps 1–3 (activity type, risk group,
  class), 14 checks Yes/No/N/A, FSCF signature + optional IPCT/Estates countersign; settings kind 'aspSheet'; with a RAMS
  (tick in Make a RAMS and Start visit, ticked by default on clinical drawings; ref <RAMS>-ASP) or stand-alone from H&S.
- v0.65.1 (30 Nov 2026, owner: "each module should be separate in my training records"): the manual was split by its contents
  pages into 37 PDFs (one per module, pages shared where a module starts mid-page) and uploaded to Drive › 10 FSCF IRELAND
  DOCUMENT HUB › TRAINING MODULES › MODULE PDFS (ONE PER MODULE) (folder 1Q-XjFuQSLtw1JaJwCRvV-Aw_Kj14KdSy); MODULE_PDFS in
  training.js maps module → file id; My files › "Training records" (open by default) lists each module with Open / PDF.
  Netlify credits: owner on the free plan used half a month's credits; push to claude/fscf-fire-door-app-cirxvt once per
  finished release only (each push = a Netlify build), commit freely on the working branch.
  Owner ideas for later: wider layout on laptops (dead space), customer portal home with pie / bar charts.
- v0.66.0 (30 Nov 2026, done at 9:01 as the owner asked): training modules rebuilt clean. Each of the 37 module PDFs holds only
  its own module: cut at the module heading (scratchpad build2.py with PyMuPDF: text outside the module removed by redaction,
  not just hidden; text flows onto pages, cut only between lines; checked that all 58,941 words of the manual appear exactly
  once across the 37 files). Every page has the running title "MODULE 21.x - <SUBJECT> - REV 142" (copper rule) and footer
  "Training module 21.x - Rev 142 | Page n of m". Uploaded to Drive › TRAINING MODULES › TRAINING MODULES - REV 142 (ONE PDF
  PER MODULE) (folder 1VV2Et6DiN51NLZQD8sh8pjZmFgerYkoV); the earlier overlapping set (folder 1Q-Xj…) moved to the Drive bin.
  training.js = MODULES [module, SUBJECT, Drive id], TRAINING_REV '142'. App: the modules are listed INSIDE My files › Training
  (folder open by default; ctx.folderExtra / afterRender in renderFilesTab); no page numbers; the business plan / full manual
  are no longer listed; the old "Training records" box is gone. "Update training modules" button (src/trainsplit.js): owner
  picks the new manual PDF + types the revision → pdf.js finds headings "21.x MODULE — …" (or a known module's plain title,
  e.g. 21.0) → pdf-lib makes one PDF per module (crop box at headings on shared pages, title stamped at the top margin) →
  saved in My files › Training (files with trainingModule / trainingRev / trainingTitle); they replace the Drive list on
  screen; older uploads marked superseded and listed under "Earlier revisions". New revision from the owner = he uses that
  button, or a session rebuilds the Drive set with build2.py and updates TRAINING_REV + ids.
- v0.66.1 (30 Nov 2026, owner: "set up a check with no drawing … can't select a check"): a door with no drawing took its type
  from the site's work type and usually fell back to the plain 'fd' kit, which has no questions since the 8-point check was
  removed (so only "Set up" showed). Now "Add door (no drawing)" asks which check (pickKind with opts.noDrawing; last choice
  remembered in lists.lastNoDrawKind) and the door's Inspection section shows "Check: <name>" + Change check (door.kind,
  re-draws the sheet). Doors on drawings are unchanged (their check comes from the drawing). confirmBox's 4th argument is
  `danger` (boolean), not a cancel label: fixed three calls.
- v0.66.2: per-pin check already existed (pin header chip #sh-kind changes that pin only; drawing chip / menu sets new pins and
  offers "change all / keep"; the add-mode bar chip picks the type for the pins being placed). pickKind now says "this pin
  only" when opened from a pin on a drawing (opts.pin).
- NETLIFY HOLD (owner, 30 Nov 2026: "yes"): Netlify free-plan credits at 75%; at 100% the site is paused for everyone until the
  monthly renewal. Until the owner says otherwise, publish updates to the Claude artifact link only. Every commit pushed to
  claude/fscf-fire-door-app-cirxvt MUST have "[skip netlify]" in its message (Netlify then skips the build, so no credits are
  used, and the code is still saved). Only when the owner asks to update the web address: push one commit WITHOUT it.
- v0.67.0 (30 Nov 2026) TIMESHEET ANSWERS from the owner: week starts Monday; on site = within 100 m (TS_DEFAULTS.radius);
  breaks come off 15 min and 30 min: breakMs() takes 15 min off a day signed in over 4½ h and 45 min (15 + 30) over 6 h
  (thresholds = Organisation of Working Time Act 1997 s.12, marked "source to be confirmed"); days and PDF show Signed, Breaks,
  Paid, On site work, Admin (admin = paid − services). Weekly PDFs are saved in My files › Timesheets AND in Google Drive ›
  01 COMPANY & ADMIN › TIMESHEETS (FROM THE APP) (folder 18a7qUmf4Bf99KHGBEqI9gjI9NdCSDtIM, TS_DRIVE_FOLDER): `fileToDrive`
  (backup.js) inside the Claude app; files not yet sent (no driveId) go the next time the app opens inside Claude. On the
  web address there is no Drive connector: the Timesheet page's "Save to Drive" button uses the phone's share sheet.
  Drive upload not testable here (no connector in this container); it uses the same create_file call as the backups.
  Who receives the timesheets: owner said "saved on app and in my drive" (no emailing).
- v0.68.0 (30 Nov 2026, owner: timesheets should show the jobs and separate admin, office, travel, annual leave, vehicle
  maintenance, meetings "and any others you think"): TS_CATS in timesheet.js = job (a site), admin, office, travel, meeting,
  vehicle, quote (quoting / site survey for quote), materials (collecting materials / supplier), training (training / CPD),
  annual, sick, bank (public holiday), other. Sign in asks "What are you doing?" (other time or a job); time event rows carry
  `cat`. Time bar shows "Since hh:mm · <activity>" with Switch (a new 'in' while signed in ends the previous span there,
  same day) and Sign out. Timesheet › "Add time or leave": rows {kind 'time', ev 'entry', who, cat, date, mins, note}; leave
  types (TS_LEAVE) count as Leave, not work; other entries count as signed time. Day + PDF show each span's activity; totals
  Signed / Breaks / Paid / Leave / On site work; "Time by activity" table on screen and in the PDF. Operatives still sign in
  on site only (jobs); owner signs in to anything from anywhere.
- v0.69.0 (1 Dec 2026, owner: a note-taking / voice note button "like Plaud", dictated, tidied into a legible PDF, editable
  later): Home shortcut "Voice notes" → view `notes` (list) / `note` (editor). Notes are settings rows kind 'note' (sync per
  record): title, raw (dictation/typing), projectId + where (optional site), tidy {title, summary, sections[{heading,
  points}], actions[{text, who, when}]}, tidyStale (added to since the tidy-up), versions [{at, raw, tidy}] (one per hour
  of editing, last 30), fileId. Autosave while typing. "Tidy up" = tidyNote() in drawingai.js (reader.js, owner's API key,
  NOTE_SCHEMA, effort low; system prompt: re-arrange only, never add facts / standards / clause numbers) with the "Cost
  will be charged to your account" note (amount only when priced()). PDF = notes.js notePdf (FSCF heading, summary,
  sections, actions table, "As dictated" text, "Tidied by Claude… check it" line) → site's Files › Notes or My files › Notes,
  replaced on each new PDF. Dictation: voice.js now falls back to Chrome's speech recognition (en-IE, keeps listening
  through pauses) when Claude's dictation is not there, so the mic also works on the web address.
- GMAIL IN THE APP: owner said "wait for gmail 30 min job" (1 Dec 2026): not started. Plan offered: per customer / site their
  recent emails (Gmail connector search inside the Claude app), Save to site (email / attachments), Reply as draft (never
  sends). On the web address it needs a Google sign-in (OAuth client) the owner sets up (~30 min).
- v0.70.0 (1 Dec 2026, owner): (1) more space between rows of buttons and the boxes above them everywhere (CSS block "more
  breathing room" at the end of styles.css: .field margin-bottom 12px, .row-btns / page buttons 14px top and bottom,
  cost notes, headings). (2) APP GUIDE: `src/guide.js` = GUIDE tree [button, what it does, [buttons below]] for every main
  screen (Home and its shortcuts / tiles, a site and its tabs, a pin, Schedule, Repairs, Business, Defects, Settings) →
  `guidePdf()` (tiers indented with • › - ·), Settings › App guide (PDF). RULE: every new feature adds its entry to GUIDE
  and GUIDE_REV goes up by one. (3) Voice notes have a "Date of the note" (note.date, filled with the day it was taken,
  changeable), shown in the PDF. (4) Google Maps: map-pin button at the top of a site (`mapsDirections`: saved location,
  else the address + Ireland) opens Google Maps directions. A full map of all sites inside the app = roadmap (needs a
  Google Maps API key, billed by Google; modest job).
- v0.70.1 (1 Dec 2026, owner could not find the map button): each site card on Home has a "Directions" pill (.pc-map, when
  the site has an address or saved location; opens Google Maps); the map pin at the top of a site now always shows (with no
  address it tells him to add one in the site details). GUIDE_REV 2. Roadmap (owner: "brilliant"): a map inside the app
  with all sites as pins (needs a Google Maps API key).
- ROADMAP (owner, 1 Dec 2026, "when I have more usage"): (a) TECHNICAL LIBRARY in My files: pull as many technical references
  from his Drive as possible (07 TECHNICAL REFERENCE 1uFXlubwDzyj3TAQjaB6tmxRMT9LAgjQZ first, then data-sheet folders, then
  job folders), sorted by trade (fire doors, fire stopping, dampers, fire alarm, emergency lighting, regs & TGDs, safety data
  sheets), duplicates once, search, Open / PDF, Refresh from Drive. (b) SAVE STRAIGHT INTO THE APP from the web: Android
  share target (manifest share_target + service worker) so a downloaded / opened PDF can be shared to "FSCF Ireland" and
  filed into the Technical library (installed web-address app only, not the Claude link). Today: download, then My files ›
  Add files. (c) Map of all sites inside the app. (d) Gmail in the app (30 min Google sign-in set-up).
- ROADMAP (owner, 1 Dec 2026): DOOR TAGS. (1) QR labels: "Print door labels" per drawing / site → PDF (A4 sticker sheets or
  Brother-type label printer): FSCF logo, door number, site · location, rating, QR = web-address link to the door; in-app
  Scan button (camera, BarcodeDetector on Android Chrome) opens the door; customers scanning go via the portal sign-in (shared
  sites only, no prices). Label position: not over the door certification label (FSCF practice, source to be confirmed).
  (2) NFC stickers (optional): app writes the door link with Web NFC (Android Chrome); tap to open. (3) UHF RFID: needs a
  separate reader (phones only read NFC / HF); possible later via a reader in keyboard mode typing the tag ID into the app.
  Other ideas offered (not yet agreed): fire stopping penetration register, parts + certificates per door, door logbook PDF,
  customer fault reporting and quote approval on the portal, inspection-due reminders.
- ROADMAP (owner, 1 Dec 2026, agreed): (1) FIRE STOPPING PENETRATION REGISTER: penetrations pinned on drawings like doors,
  each with before / after photos, service type and size, wall / floor rating, product + tested system used with its
  certificate / data sheet (from the Technical library), label number, pass / fail on inspection, register PDF / Excel for
  the customer; every item referenced (rule 1). (2) DOOR LOGBOOK: one page per door with its whole history (inspections,
  repairs, replacements, photos, certificates, dates), PDF per door or per site; also on the customer portal.
- ROADMAP (owner, 1 Dec 2026, agreed): (8) CUSTOMER FAULT REPORTING on the portal: "Report a fault" on a door (or the site)
  with words + photo → arrives in the app as a job on that door / site (notify the owner; portal shows its status). (9) QUOTE
  APPROVAL on the portal: the customer opens a quote (customer price only, never costs / margins), accepts or declines with a
  signature, name and date; the quote is marked accepted in the app (and the workbook when added).
- ROADMAP (owner, 1 Dec 2026, agreed): (10) INSPECTION-DUE REMINDERS FOR THE CLIENT: from each site / door nextDue, a
  reminder to the customer before the inspection falls due (e.g. 30 days ahead; timing to agree with the owner): Gmail
  draft for the owner to check and send (never sends by itself), plus a "Next inspection due" notice on the customer portal.
- v0.70.2 (1 Dec 2026, owner: timesheet day had numbers off to the right, "2:.." with "break" under it): every day on the
  Timesheet page and in the PDF is now one block with everything under the day heading: each stretch of time (time ·
  activity · hours) and each on-site work session in time order, added time / leave, Break - h:mm, then a Day total line
  (signed · breaks · paid · leave · on site work). The right-hand number column on screen is gone; the PDF is a Time /
  Activity / Hours table with a heading row per day, then Week total and Time by activity tables. GUIDE_REV 3.
- v0.70.3 (1 Dec 2026, owner): Home time bar buttons in a 2-column grid (.tb-btns): Switch | Sign out, and Timesheet under
  them as wide as both (same .btn sm shape, no longer ghost); signed out: Sign in and Timesheet both full width.
- v0.71.0 (1 Dec 2026, owner: "stock list should have preferred supplier and other supplier with address and main contact
  and phone number"): Suppliers = settings rows `supplier-<uid>` (kind 'supplier': name, contact, phone, address, email,
  notes; merge per record). Stock item dialog: Preferred supplier + Other supplier drop-downs (None / suppliers / "+ New
  supplier…" which opens editSupplier after Save), each showing the supplier card (contact, address, phone as tel links that
  also copy, email → Gmail compose); stock rows store supplierId / supplier2Id; the row shows "Supplier: name · phone" on its
  own full-width line. Stock page › Suppliers fold (bottom): list with counts, Add supplier, tap to edit / Delete (clears it
  from stock items). Search also matches supplier names. GUIDE_REV 4.
- v0.72.0 (2 Dec 2026, owner: "am I able to change the times and locations on my timesheet manually?" → "only me for now"):
  `editSpan` in main.js, owner only (!isOperative()). Timesheet: Edit on every time line (start, end, what it was for: other
  time or a site; Delete) and "+ Add sign in and out" per day (a missed pair, refused if it overlaps). Nothing is lost:
  changed events keep `edits [{at, by, before {ev, at, cat, projectId, site}}]`, deleted ones `void: true` (skipped by
  spans() and lastTimeEvent), added ones `added`, `addedBy`. Deleting a stretch that the previous activity switched into turns
  its sign-in into a sign-out (so the previous one doesn't run on). A new end on a switched stretch moves the next one's start.
  Order is kept (start not before the previous event, end not after the next). Spans carry `endEv` and `orig`; screen + PDF
  show "Edited (was 07:45–08:30, Travel)" / "Added by hand"; PDF footnote explains. GUIDE_REV 5.
  ROADMAP (owner, 2 Dec 2026): let OPERATIVES edit their own timesheet times too (same marks, owner sees every change; also
  needs the database rule for settings rows kind 'time' to allow them to update their own rows).
- ROADMAP (owner, 2 Dec 2026, "I don't want it yet"): GOOGLE CALENDAR + GOOGLE TASKS. Today: Business › Reminders adds events
  to Google Calendar (connector, inside the Claude app only) or a .ics file. Possible next: (1) Calendar both ways inside the
  Claude app: the Google Calendar connector also has list_events / search_events / delete_event, so the Schedule could show his
  calendar and booked visits could be added / moved. (2) Google Tasks: no Claude connector exists (checked the registry 2 Dec
  2026); possible only through a Google sign-in on the web address (Google Tasks API + Calendar API, same ~30 min OAuth set-up
  as Gmail in the app). agenda.js TASKS ids are ready for it.
- 3 Dec 2026 (owner: test run): Dunboyne Health Centre site rebuilt from the 03/12/2026 inspection report as a restorable
  backup file (private/FSCF_backup_DUNBOYNE_TEST_RUN_2026-12-03.json, gitignored; script in the session scratchpad): clean
  markup drawing, 18 pins at the report's pin positions (read from the PDF's vector pins), names as in the report, kind fd6
  on every pin incl. final exits, ratings / leaf / zones (3 LIBRARY SECTION, 5 REHAB CARE RESOURCE CENTRE), no answers.
- v0.72.1 (3 Dec 2026, owner: "no option when I want to add a site to upload that kind of document"): New site menu has
  "From a saved site file (.json)" (data-np sitefile, no accept filter so Android doesn't grey out .json) → `importSiteFile`
  = restoreBackup merge (nothing newer overwritten) then opens the site. GUIDE_REV 6.
- 3 Dec 2026: owner said "do 1 update to netlify": one commit pushed WITHOUT [skip netlify] (web address gets v0.72.1).
  NETLIFY HOLD still applies to every later commit.
- 3 Dec 2026 (owner, after the one Netlify update): "OK PAUSE UPDATES UNTIL I SAY AGAIN" → NO more web-address (Netlify)
  updates: every pushed commit keeps "[skip netlify]" until the owner says to update the web address again.
- v0.73.0 (3 Dec 2026, owner: measuring box too big, can't see what you measure against; wants a point you move to another
  point, then the real length, "like Fieldwire"): measure lines/labels/ticks are a fixed small size on screen at any zoom
  (renderSvg opts.k = 1/viewer.s, viewer.onView redraws on zoom; PDFs unchanged); label sits beside the line; draggable end
  points (`.mk-end`, ring + cross hair) on every measure line while Measure is on (or the selected one in Select) and on the
  line just drawn; dragging moves the point from where it was grabbed; magnifier (`showLoupe`, 3× zoom, above the finger)
  while drawing or dragging; markup panel smaller and slides away while a finger is down (`mkBusy`); Start service pill
  hidden and pins faded (.mk-on) while marking up; the scale pop-up replaced by a slim top bar (`scaleBar`: Real length,
  mm/m, Set, ✕; line panned into the top half above the keyboard; end points still movable while it is open, mk.asking
  blocks new lines). Guide keeps `realM`; moving the guide's ends keeps its real length and updates plan.scale; Reset /
  Change scale use the bar. GUIDE_REV 7.
- ROADMAP (owner, 3 Dec 2026): LINE THICKNESS for markups (line, arrow, pen, box / area outline, measure): a thickness
  choice in the markup panel (e.g. thin / medium / thick) beside the colours, stored per markup, used on screen and in PDFs.
- ROADMAP (owner, 3 Dec 2026): (1) MEASURE AROUND WALLS: once the scale is set, a "walk" measure (polyline): tap each
  corner along the walls, running total shown as you go, each leg and the total length labelled, end points draggable like
  straight measure lines; Finish like the Area tool. (2) SYMBOLS / ICONS on drawings (markup stamps): 30 min and 60 min
  fire-resistance circles, fire extinguisher, smoke detector, heat detector, fire damper, emergency light (strip / bulkhead
  and circular / downlight); tap to place, drag to move, colour + size, shown on screen and in PDFs, with a count per symbol
  (legend / schedule). Symbol shapes to follow a published standard (e.g. BS 1635 fire safety drawing symbols, I.S. 3218 /
  I.S. 3217 for alarm and emergency lighting) — source to be confirmed with the owner (rule 1).
- ROADMAP (owner, 3 Dec 2026): AREAS once the scale is set. Already in the app: Markup › Area (tap corners, Finish) and Box
  show m² from the scale. To add: draggable corner points and the magnifier on Area / Box (like measure lines), small
  fixed-size m² label, perimeter (m) shown with the area, optional name per area (e.g. "Corridor ceiling"), areas listed with
  their m² in the report.
- ROADMAP (owner, 3 Dec 2026): USEFUL LINKS page for the owner and operatives: website links sorted by group (trade bodies
  e.g. BWF / BWF-Certifire, ASDMA; certification schemes; product / manufacturer sites and data sheets; guidance and regs:
  HSA, TGDs, NSAI, BM TRADA), each with a name, short note and group; owner adds / edits / removes (operatives see and open
  only); search; opens in the browser. Stored as settings rows so they sync to every device and operative. PLACE (owner):
  a small tile or button on the Home screen. Links can also be attached to a check question or defect as its reference.
- ROADMAP (owner, 3 Dec 2026): FORMS (like Fieldwire's forms section; never say "Fieldwire" on screen). Owner builds form
  templates (Settings or a Forms page): sections and items of type Yes / No / N/A, Pass / Fail, text, number (with unit),
  date, drop-down, tick list, photo, signature; each item with its reference (rule 1). Examples: end of service form,
  post-install checklist, handover, permit / site induction. A form is added to a site (or a drawing / a door / a visit),
  filled on the phone, signed, saved as a PDF in the site's Files › Forms, can be offered at Start / End service, and syncs
  per record. Builds on what exists: the end-of-service questions (closeout.js) could become the first form template, and
  check types (kits) stay for per-door inspections.
- v0.74.0 / v0.75.0 (3 Dec 2026, owner): (1) IMPORTANT SITES: fire icon on every Home site card (`.pc-fire`, project
  `important`); important sites are listed first under "Important" whatever their group / client, and first in the site
  drop-down. (2) Pin sheet: the result buttons (Not inspected / Pass / Fail…), Category and Risk rating moved down into
  "Result, category and risk" (`#sj-result`) just above History (jump bar button Result). (3) Fire door status drop-down in
  the Replacement section (`door.fdStatus`: Nominal / Notional / Evidenced / Certificated, FD_STATUSES in defaults.js;
  nominal / notional = BS 8214:2026 cl. 15; evidenced / certificated = FDIS inspection sheet "FD Status", Drive
  FDIS INSPECTION SHEET 2020524 REV 3.XLSX 1k_-xNrsQGacjBRbmxGZ-sMfOlHkjB1tA; wording FSCF practice, to be confirmed); on the
  PDF report as a row with its note. (4) "What do these mean?" (leaf letters) and the Sa4 note are off the pin screen; the
  PDF report prints, under each door's details, the door type note (incl. Sa4), the fire door status note and the leaf key
  (LEAF_KEY). (5) EN 179 / EN 1125: the fdemerg (24 checks) and fdpanic (26 checks) checklists exist (Gen App Regs 2007
  Regs 11–12, DHF guide); a door typed Final exit on a check with NO questions (e.g. plain Fire doors since the 8-point
  check was removed) now uses its exit checklist (`kindOfDoor` + `exitKindOf`); a saved empty question list never hides a
  shipped checklist's questions. Doors on the HSE 6-point check keep it (tap the check name to change).
- FORMS examples found in Drive (3 Dec 2026, owner asked): FDIS check list = FDIS SCHEME CHECKS.DOCX
  (1Zx0dm2tU9DKyrXPoq-hsp9lqOihvoPPj; 25 sections, 86 checks: frame, door, glazing, glazing installation, lockset, panic set,
  closer, floor spring, hold-back, hinges, fire seals, smoke seals, bottom seals, letterplate, handle, push plate, kick plate,
  bolt, hardware intumescent, ATG, astragal, edge protector, door function, other detail, wall interface) and the FDIS report
  sheet with the same criteria (1NifBIijRM1RYu1GPGoLt_pracaBj8SYz); FDIS survey sheet REV 3 (above: primary / secondary
  survey, components, R.N. 1–23 repair numbers). No post-install checklist found in Drive; nearest = FSCF Fire Door Handover
  Booklet - Template (Google Doc 1HLHak9CgDl-6WxFhi-XEqFk7URd7M7MRgEbcWrBDiVI: project details, declaration, door schedule,
  product documents, photo record before/during/after, RAMS used, aftercare) and the Corlurgan install declaration
  (1DxK8czJoa-RxM_mf4RNN-RFoQelKX-1CrXG2u1PEQKU). Asked the owner where the post-install sheet is.
- v0.75.1 (3 Dec 2026, owner): a door on the EN 179 / EN 1125 check always has a location starting "Final exit (emergency) – "
  / "Final exit (panic) – " (EXIT_PREFIX, `withExitPrefix` in main.js): put on in db.beforePut('doors') (every save path,
  uses kindOfDoor so a Final exit door type counts too), shown at once on the pin and put back if deleted while typing; an
  older "Final exit – …" start is replaced, not doubled. The operative types the place after it.
- ROADMAP (owner, 3 Dec 2026): FDIS 86-CHECK INSPECTION as a check type (or the first Forms template): the 25 sections /
  86 checks of FDIS SCHEME CHECKS.DOCX (Drive 1Zx0dm2tU9DKyrXPoq-hsp9lqOihvoPPj), cited "(FDIS inspection criteria, n.n)",
  with the FD status and R.N. 1–23 repair numbers from FDIS INSPECTION SHEET 2020524 REV 3.XLSX.
- ONBOARDING (owner asked 3 Dec 2026): Drive has "MASTERFIRE - FIRE DOOR INSPECTOR ONBOARDING PROGRAMME" (docx
  1gx2DR1-3Umx9axP0GIAzlDAp3CvMUbzB; written BY THE OWNER for Masterfire, so his own work and usable as the model for an FSCF version: week 1 day by day, weeks 2–13 site shadowing + FDIS diploma
  module reviews, months 3–6 independence and 6-month review; Day 4 lists "Post Install Sheets" and "Sign Off Criteria").
  Also FSCF's own 3.2 H&S INDUCTION.DOCX (1skam_N8ZkIbDyho8KsdV_StXDvaYpKMJ) and 4.1 INFORMATION AND TRAINING INDUCTION ON
  SITE.DOC (11xdQU4GF-KZSxNTRAW6ji2_lgiopebGs). Not built into the app yet; asked the owner what he wants from it.
- v0.75.2 (3 Dec 2026, owner: less scrolling on a pin): Info fields in `.info-grid` (4 columns): Pin ref | Zone no. |
  Leaf / swing (2 cols) on one row; Location, door type and fire alarm zone name full width (long text stays big). The
  Replacement block (with Fire door status) moved below Photos & videos; jump bar order Info, Inspection, Photos,
  Replacement, … GUIDE_REV 10.
- v0.75.3 (3 Dec 2026, owner): leaf / swing list = SASD RH, SASD LH, DASD, DADD, DADD EP, DADD UP, SADD BLRH, SADD BLLH,
  SADD EP (EP = equal pair, UP = unequal pair; LEAF_KEY on the report says so). "SADD Equal pair" on saved doors renamed
  SADD EP once (OLD_LEAF, flag leafEp1); removed options (single / double leaf, leaf and a half, with fanlight) stay on doors
  that already have them, shown as an extra option on that pin only. Plain DADD kept (owner did not ask to remove it).
- v0.75.4 (3 Dec 2026, owner): pin inspection questions show the number in front of the text ("1: …", coloured by the
  answer, `.q-no-in`) instead of the round number column; Pass / Fail / N/A span the full width (thirds) on phones.
- v0.75.5 (3 Dec 2026, owner: zone number "didn't drop anything", zone name wouldn't follow): Zone no. on a pin is a real
  <select id="f-zone"> (`zoneOpts`): the site's zones as "4 · NAME" (the chosen one shows just its number so it fits),
  "–" and "+ New zone…" (dialog: number + name, saved to project.zones). Picking a zone always fills its name (blank if
  none). Editing the zone name updates the site's zone list for that number (`saveZone`; a blank name never wipes it).
  The old datalist (no drop-down on Android) is gone.
- ROADMAP (owner, 5 Dec 2026): the owner PIN lock / unlock on Home (`#owner-lock`, "Locked / Unlocked") should become a
  much smaller toggle switch (on / off slider style, which he likes) so it takes up less room in the top bar.
- ROADMAP (owner, 5 Dec 2026): (1) OPEN A PIN AT INSPECTION: once a pin has had its first inspection (inspectedOn / any
  answer / history), opening it on later services scrolls straight to the Inspection section; Info stays one tap away on
  the jump bar. (2) Owner says the FA zone is "not currently drop down": the drop-down is in v0.75.5 on the Claude link;
  the web address (Netlify, paused) still has the old box. Check which one he is using and that he has reopened the app.
- ROADMAP (owner, 5 Dec 2026): STOCK. (1) Low stock warning: already exists (Low tag when qty ≤ the owner's minimum; Home
  Tools tile shows the low count) — to add: a clearer warning (e.g. banner on Home / Stock page, optional reorder list or
  Gmail draft to the preferred supplier). (2) STOCK USED ON A PROJECT: on a site / visit / door, record materials used:
  pick from the app's stock list (takes the quantity off stock, logs site, door, date, who) OR add an item not in stock
  (bought in / supplier direct; name, qty, optional cost, supplier) that does not touch stock. Usage list per site (and on
  the remedial / pricing sheet where relevant), costs only with prices unlocked (rule 4); merges per record across devices.
- ROADMAP (owner, 5 Dec 2026): STOCK ITEM PHOTO. Each stock item can have a photo (Take photo / Gallery, compressed like
  tool photos, saved to My files › Stock photos), shown as a small thumbnail on the stock row and larger in the item dialog;
  tap to view full size. Syncs per record like tool photos (photos[] = file ids). Could also show in the "stock used on a
  job" picker so operatives pick the right item.
- ROADMAP (owner, 5 Dec 2026): CHANGE SUPPLIER INFO. Today suppliers are edited at Stock page › Suppliers (tap a supplier).
  To add: an Edit button on the supplier card inside a stock item's dialog (change contact / phone / address / email there),
  and keep the old details when changed ("Previous details", like customers' history [{at, changed, before}]).
- ROADMAP (owner, 5 Dec 2026): CLEAR OPENING CALCULATOR. Owner says an earlier project (not this repo; grep found nothing
  here) had a clear opening calculator: FOUND = the owner's artifact "Clear Opening Calculator" https://claude.ai/artifact/4wDSpeg4ZARfBURQ4pr4Ce (28 Oct 2026; read it with Artifact action read and reuse its method). Add it to the app (Tools page or
  a pin), and on any door marked for Replacement use its sizes (Replacement fields: frame / leaf width, stop, hinge side,
  door thickness, ironmongery projection) to work out the CLEAR OPENING WIDTH AT 90° automatically, shown on the pin and in
  the production list / report, with a warning when below the required minimum. Definition and minimums from TGD M
  (effective clear width, measured with the door open at 90°) — clause / table numbers to be checked against TGD M in
  Drive before use (rule 1); any allowance the app assumes (e.g. handle projection) marked FSCF practice until sourced.
- ROADMAP (owner, 5 Dec 2026): STOCK + TOOLS. (1) UNIT COST per stock item: editable on every item (today only own items
  carry a cost; price-list items use the price list's material cost), with qty × unit cost = line value and the stock total;
  owner PIN only (priced(), rule 4), never on operatives' phones. (2) CODE per stock item: an item / product code (FSCF code
  and / or the supplier's product code), shown on the row, searchable, used on reorder lists and PDFs. (3) PRINTABLE PDFs:
  Stock list PDF (code, item, category, qty, minimum, Low flag, preferred supplier; unit cost + value only when prices are
  unlocked, so an operative / customer copy never shows money) and Tools list PDF (name, ID / serial, make, category, where
  kept, check type, last check, next due, status, retired); FSCF heading and date, Ref line for checks (Gen App Regs 2007,
  Reg 30), saved to My files › Stock / Tools and openable / shareable.
- ROADMAP (owner, 5 Dec 2026): TOOL VALUES. Each tool gets two owner-entered figures: "Replacement cost (new)" (what it
  would cost to buy new today) and "Second-hand value (estimate)", plus the date they were last updated. Tools page shows
  totals (all tools new / second-hand, retired tools left out); both on the Tools list PDF. Owner PIN only (priced(),
  rule 4), never shown to operatives. Figures are the owner's own estimates (no source needed beyond "owner's estimate,
  <date>"); useful for insurance / theft claims.
- ROADMAP (owner, 6 Dec 2026): rename the Home tile "Tools" to "Tools & stock" (it already opens Tools with the Stock list
  inside and shows the low-stock count); keep the tile the same size (shorter wording if it wraps on the Galaxy S9+), and
  update the GUIDE entry.
- ROADMAP (owner, 6 Dec 2026): THREE "HOW TO USE THE APP" PDFs in My files (folder e.g. App guides): a very simple tiered
  guide for (1) the OWNER, (2) an OPERATIVE user, (3) the CLIENT (customer portal). Each lists only what that person can
  see / do (operatives: no prices, business, My files; client: portal only). Rebuilt and replaced automatically every time a
  feature is added or removed (with GUIDE_REV, from the GUIDE tree in src/guide.js, tagged by audience).
- ROADMAP (owner, 6 Dec 2026): the "Not in Google Drive" backup warning at the top of Home is too big. Replace it with a
  very small backup tile / icon (tap = back up now), coloured by the last Drive backup: GREEN = backed up (within 1 day),
  ORANGE = 2 days, RED = 3 days or more / never.
- v0.76.0 (6 Dec 2026, BATCH 1 done; owner: "leave the stock I have unchanged but add the other features"): Home lock =
  small slider switch (`.lock-sw`, 24×14 with a bigger invisible tap area; owner: half size, it hit the date). A pin that
  has been inspected opens scrolled to Inspection (`wasInspected`, once per opening, `openedAt`). Home tile "Tools & stock".
  Tools: replacement-new / second-hand values + valuesAt (priced() only), totals line, Tools PDF (`src/listpdf.js` toolsPdf,
  My files › Tools). Stock: item code, unit cost on every item (priced()), photos[] (My files › Stock photos), red low banner
  with Reorder list (low items by preferred supplier, Gmail compose draft per supplier, never sends), Stock PDF (stockPdf,
  My files › Stock; money only when priced()), Used on jobs fold: settings rows kind 'stockUse' {projectId, site, date, at,
  who, qty, stockId?, name, code, unit, cost (priced only), supplier, fromStock}; from stock takes qty off, bought in does
  not; Undo puts it back. Supplier: Edit supplier on the card inside the stock item; changes kept in history [{at, changed,
  before}] shown as Previous details (SUP_FIELDS). GUIDE_REV 11.
  Fire exit signage (owner): EN 1125 / EN 179 checklists: OPERATING SIGN ("Push bar / Push pad to open", TGD B 2024 (2026
  reprint) para 1.9.12 quoted by the owner: signage per Annex A of I.S. EN 1125 and I.S. EN ISO 7010; EN 179: "Push pad /
  Turn right / Turn left to open", I.S. EN 179 clause to be confirmed), FIRE EXIT SIGN (Reg 12(g); I.S. EN ISO 7010), KEEP
  CLEAR SIGN (I.S. EN ISO 7010; source to be confirmed), each with its own defect + remedial; I.S. 3217 (emergency lighting)
  removed from the exit sign remedial; saved copies of these checklists updated once (flag exitSign1).
- ROADMAP (owner, 6 Dec 2026): USED ON JOBS by JOB NUMBER: job drop-down A-040 to A-150, then B-001 to B-200, grouped in
  fold-outs of 25 (e.g. B-001 – B-024) to cut scrolling; inside each job a tick box, a stock item drop-down and a quantity
  drop-down. (Ask how job numbers relate to sites / quotes before building.)
- ROADMAP (owner, 6 Dec 2026): My files › Technical guidance: one section per Technical Guidance Document (TGD A, B, C, D…).
- ROADMAP (owner, 6 Dec 2026): MOVE FILES between sections / folders of Files (site Files and My files).
- 6 Dec 2026: batch 1 (v0.76.0) published to the Claude link and ONE Netlify update pushed (owner asked for one at the end
  of batch 1). NETLIFY HOLD applies again: every later pushed commit keeps "[skip netlify]" until the owner says otherwise.
- v0.76.1 (6 Dec 2026, owner): JOB NUMBERS = the owner's quote numbers in his invoices & quotes workbook: A-001… in 2026,
  B-001… in 2027 (letter = year − 2026 + A, `jobLetter`). Tools: Kept at = drop-down (LOC_TYPES Shed / Van / Office / Site /
  Other; `locField`, `locWire`, `locRead`): Site = job letter + number 001–200 drop-downs + site name free text; stored kept
  ("Site A-045 · NAME"), keptType, keptJob, keptSite; old free-text kept values map to Shed/Van/Office or Other; every change
  of place logged in keptLog [{at, from}] (shown as "Moved: …"). Stock: two codes, `code` = FSCF Ireland Ltd item code and
  `supCode` = supplier code (row, search, Stock PDF columns). Reorder list: table per preferred supplier (FSCF code, supplier
  code, item, Order qty box starting at min − qty, at least 1); the Gmail draft body is a text table with both codes and the
  quantity to order. GUIDE_REV 12. The roadmap "Used on jobs by job number" should use the same A-/B- job numbers.
- v0.76.2 (6 Dec 2026, owner tested the portal with his private email and saw his home screen): render() now never shows
  the app to a signed-in account without a staff role: role 'customer' → portal; no role → `renderGate` "Your account is not
  set up yet" (Check again / Sign out). On the web address a device with no sites of its own and nobody signed in opens on a
  sign-in page (`needsGate`; Sign in / Create account; "FSCF staff: open the app without signing in" = `staffSkip` for that
  visit; never inside Claude; localhost only with ?gate=1). Signing in from Settings as a customer / no-role account leaves
  Settings at once. Local data on a shared device is hidden, not deleted. Portal admin: each customer's email is a Gmail link.
  The fix only reaches the web address with a Netlify update (owner to say).
- 7 Dec 2026: owner said "Yes" to one Netlify update for the v0.76.2 portal / no-access fix (web address). NETLIFY HOLD applies
  again to every later commit: keep "[skip netlify]" until the owner says otherwise.
- ROADMAP (owner, 7 Dec 2026, FSCF IRELAND BECOMES A LIMITED COMPANY FROM JAN 2027): (1) WEEKLY TIMESHEETS AUTO-EMAILED to
  the owner AND his accountant (accountant's email to ask). The app itself never sends email (Gmail drafts only) and can't
  run in the background, so options: (a) Gmail draft with the PDF made automatically, owner taps Send; (b) real automatic
  sending, e.g. a scheduled task / server job using the Gmail connector's send_message — owner must confirm he wants mail
  sent without checking it first. Which week the PDF covers = Monday–Sunday (TS week start). (2) SATURDAY REMINDER every
  week if the timesheet is not filled in (e.g. days with no sign-in / time / leave): in-app notice when the app is opened on
  Saturday (always possible) and, for a reminder while the app is closed, a phone notification (web push on the installed
  web-address app, or a scheduled email / calendar reminder). Agree with the owner what counts as "not filled in".
- v0.77.0 (7 Dec 2026, owner: "do 1 2 and 3 and line thickness"): (1) the big Home backup warning is gone; a small cloud
  light in the top bar (`.bk-dot`, id home-backup, tap = back up now): green = Drive backup today / yesterday, orange = 2 days,
  red = 3+ days or never. (2) Technical guidance folder (any Files / My files folder named Technical guidance) shows one fold-out
  per TGD A–M (no I) + Not sorted yet (TGD_PARTS, `tgdSections`); file field `tgd` ('' = not sorted), else guessed from the name
  ("TGD B", "Part M", `tgdGuess`); file dialog has a Technical Guidance Document drop-down when in that folder. (3) File dialog
  "Move to another folder (or site)" → `moveFilePicker`: every folder (and each TGD section) as a radio list, plus Another site
  (sendToProject). (4) Markup line thickness: LINE_W in markup.js (S 0.55 / M 1 / L 2 × stroke; arrow head scales), `mk.lw`
  stored per markup (`lw`), Thin / Medium / Thick button (#mk-lw) beside the colours cycles it (changes the selected markup too);
  screen and PDF. On the S9+ the colour dots scroll sideways so Done stays on screen. GUIDE_REV 14.
- v0.77.1 (7 Dec 2026, owner: top bar too crowded): the price lock (`#owner-lock`, now a `.quick-btn.qk-lock` tile with the
  slide switch inside, "Locked · prices hidden" / "Unlocked · prices shown", only when a PIN is set) and the backup light
  (`#home-backup`, `.quick-btn.qk-bk`, coloured cloud + "today / yesterday / n days ago / not yet") are Home tiles beside
  Voice notes (second row of the 3-column shortcuts). Top bar = logo, name, Rev + tagline, date / time, cog. GUIDE_REV 15.
- v0.78.0 (8 Dec 2026, owner: "take any relevant documentation from the GGF, DHF, ASDMA guidance or technical guidance documents
  and put them into the app"; TGDs already in the app "haven't been put into part B"): `src/techlib.js` LIB_DOCS [section, title,
  note, Drive id] = 41 documents found in his Drive (one copy each; titles / editions as on the covers): TGD A, B (Vol 1 2024 /
  2026 edition, Vol 2, Part B review RIA 2024), C, F, G, H, J, L (+ dwellings), Part M Amendment Regs 2010; DHF (Code of Practice
  Hardware for Fire and Escape Doors Issue 4 2012, EN 1125/179 best practice guide, CE marked doorsets, security hardware, TS 012);
  GGF (20.1 fire-resistant glazing guide Issue 4 2018, Standard 21.1, 40.3, 40.1, FRGG 2011, presentation); ASDMA (BPG 2nd ed,
  risk assessment, opening/closing forces Rev C, assessments, specifier guides, bulletins, acoustics); GAI specifier's guides.
  Owner (same day): "the documents will be filed within the app, and they should come down from my drive". So each section of
  My files › Technical guidance (TGD A–M + DHF, GGF, ASDMA, GAI; OTHER_SECS, SEC_KEYS) lists the Drive documents not yet in the
  app with Save to app, plus "Get all n from Google Drive" (`saveLibDocs`): Google Drive connector download_file_content
  (`driveDownload` in backup.js: bytes come as a base64 resource block; added to the artifact manifest) → addBlob into
  Technical guidance with `tgd` = section and `libDocId` = Drive id (so it is not offered again). Files Drive can't send (very
  big, e.g. ASDMA BPG 28 MB) are listed with Open in Drive. Only inside the Claude app (connector). NOT in Drive: TGD D, E, K; the TGD M files in Drive are empty 92-byte uploads (ask the owner
  to download TGD M from gov.ie). Sorting fix: tgdGuess now treats - _ . as spaces (gov.ie names like
  "technical-guidance-document-b-2024-…" were left in Not sorted), knows DHF / GGF / FRGG / ASDMA / GAI and the TGD subject
  words (fire safety = B); a blank stored `tgd` is guessed again (tgdOf = x.tgd || guess); folder names "Technical guidance
  documents" / "TGD" also count. GUIDE_REV 16.
- v0.78.0 USEFUL LINKS (owner, 8 Dec 2026: "a list of useful websites … British Woodworking Federation, ASDMA, Nullifire,
  Chiprock"): Home tile Useful links (full-width slim tile under the 2×2 tiles, `#my-links`) → view `links` (`renderLinks`,
  `editLink`): settings rows `link-<uid>` (kind 'link': group, name, url, note; merge per record); groups LINK_GROUPS (trade
  bodies, certification & testing, manufacturers & products, regulations & guidance) + new groups; search; owner adds / edits
  (pencil) / deletes; operatives open only. Starting list seeded once per device with fixed ids `link-seed-<key>` (flag
  linkSeed1): BWF, ASDMA, DHF, GGF, GAI, ASFP, BM TRADA, Warringtonfire, NSAI, Nullifire, Halspan, Gyproc Ireland, gov.ie TGDs,
  HSA, Irish Statute Book. ("Chiprock" in the voice message = Gyproc, owner confirmed 8 Dec 2026; already in the list.)
- ROADMAP (owner, 8 Dec 2026: "mock up first and add to roadmap"): SKETCH A PLAN. A blank sketch drawing on a site, beside
  its uploaded drawings: the owner draws a rough room with a finger and the app tidies it (wobbly lines → straight walls, right
  angles; a nearly-square box → exact square; L-shapes kept with right angles); each new room snaps to existing walls and
  corners (shared walls, no gaps / overlaps); tap a wall to type its real length (rooms beyond it move along; the first length
  on a blank sketch sets the scale); drag corners (snap to other rooms' walls); tap a room to name it (area in m²); undo.
  Pins, markups, measure, services and PDF reports then work on it like any drawing. All on the phone (no Claude cost, no
  signal). Later: doors drawn with their swing, stairs, fire-safety symbols. Mock-up: `mockups/sketch-plan.html`, published
  separately at https://claude.ai/artifact/RWbB86uMBZXv789oFzh71Y (not the app). Owner (8 Dec 2026): "great", "definitely
  want it on the roadmap", plus: ROOMS MUST NEVER OVERLAP (a new room is cut back to the free space: cell carve; a corner drag
  or wall length that would overlap is undone), PINCH TO ZOOM (two fingers zoom / move, mouse wheel on a laptop, Fit to screen),
  DOOR SYMBOLS: single LH, single RH, double, placed by tapping a wall (opens towards the side tapped; tap a door to flip side,
  change hand, width, delete). All three are in mock-up v2. LH / RH (owner, 8 Dec 2026): stand on the side the door opens AWAY
  from you; hinges on your left = LH, on your right = RH (use this in the app); door widths are drawing sizes, not a standard.
- v0.78.1 (9 Dec 2026, owner: "6 buttons on top of home screen … half in thickness, keep the icons but not all the text, as thick
  as the overdue row"): Home quick buttons are 44 px high (Today strip 54 px): icon + one short word side by side (Continue,
  New site, Quote, Notes, Locked / Unlocked, Backup); the small second lines (last pin, prices shown / hidden, backup age) are
  hidden on screen and kept in each button's title / aria-label; backup state still shown by the cloud colour. CSS block
  "v0.78.1" at the end of styles.css. GUIDE_REV 17. Owner's aim now: features that cut scrolling and ticking; suggested next =
  door QR labels + Scan (roadmap DOOR TAGS), runner-up Used on jobs by job number; awaiting his answer.
- 9 Dec 2026 DOOR LABELS MOCK-UP (owner: "a mock up with my logo on it" + a portable thermal printer that prints without a
  laptop): `mockups/door-labels.html`, published separately at https://claude.ai/artifact/YQC6TbML48s6NZyNBxNVRZ (not the app).
  Label = round logo (black and white for tape), QR (sample link fscf-ireland.netlify.app/#door=…, real web address still to
  confirm), DOOR nnn, place, site · floor, rating box, "SCAN TO OPEN · FSCF IRELAND"; 36 mm tape, 24 mm tape (no site line),
  A4 sheet 21 × 63.5 × 38.1 mm in colour. App flow shown: drawing › Print door labels (all / no label yet / pick; label kind)
  → PDF → Share › Brother iPrint; Scan button on Home → camera → door opens at Inspection, "Label fitted" chip per door.
  Printer suggested: Brother PT-P910BT (Bluetooth, battery, TZe laminated tape up to 36 mm; Brother iPrint prints shared
  PDFs / images); smaller: PT-P710BT (24 mm). Cheap direct-thermal sticker printers not suggested (fade). Awaiting verdict.
- v0.79.0 (9 Dec 2026, owner: "looks brilliant, build it with that design and logo"): DOOR QR LABELS + SCAN. `src/labels.js`:
  LABEL_KINDS (36 mm tape, 24 mm tape, A4 21-up 63.5 × 38.1 mm), `labelsPdf` (tape = one label per PDF page, length fits the
  longest line up to 90 mm of text; black-and-white logo via `monoLogo`; A4 in colour), QR via qrcode-generator (`drawQr`),
  link `doorLink(appWebAddress(), id)` = `<web address>/#door=<id>`; `decodePhoto` (BarcodeDetector or jsQR), `startCamera`
  (live camera, polls 250 ms). main.js: `printLabels(project, doors, planName)` (all / no label yet / pick; label kind kept in
  lists.labelKind; PDF to the site's Files › Labels; Print = phone share sheet → Brother iPrint, or Save PDF), buttons: Doors tab
  "Door labels" and the drawing menu "Door labels…" (that drawing's doors). Home top bar copper Scan button → `scanDoor()`:
  live camera where allowed (web address); inside the Claude app the live camera is not available, so "Take a photo of the
  label" (file input with capture) is decoded instead. Opens the door (`openDoorById`) at Inspection; a door not on the phone
  → "not on this phone" message. A #door= link opening the app (phone camera scanning a label) opens that door on start.
  Pin Info: "Door label fitted" tick (`door.labelAt`, date) and a Label tag in the Doors list. Label placement note = FSCF
  practice, source to be confirmed. WEB ADDRESS NOT CONFIRMED: QR uses lists.webAddress or fscf-ireland.netlify.app; scanning
  with the phone's own camera only works once the real address is set (the in-app Scan works whatever the address). Web address
  gets this only with a Netlify update (hold still on). GUIDE_REV 18.
- v0.79.1 (9 Dec 2026, owner: copying a pin to another drawing for a monthly service made the label open the first copy; wants
  copy with all info to another service month, and "scan asking which month would be good for a client"): DOOR FAMILY. Every
  copy for another service keeps `sourceDoorId` (collection copies already did); `doorFamily(d)` follows the chain to its root
  and returns every live pin of that door, newest (createdAt) first. `openDoorById` (scan / #door= link) opens the NEWEST copy
  and says where the earlier ones are. Pin Copy to… asks "Same door, another service" (default: `copySameDoor`, keeps pin no.,
  ref, all details incl. status/answers, inspectedOn cleared, warns if already on that drawing) or "A different door like this
  one" (old duplicate). Drawing menu "Copy pins to…" (`copyPinsDialog`): all / pick, optional "Start each copy as Not
  inspected", skips doors already on the target. Pin History › "This door on other services" lists the others (`#fam-list`).
  CLIENT SIDE NOT BUILT: customers scanning should get "which month?" — needs portal_data to return sourceDoorId + plan /
  collection names (SQL the owner runs) and a portal door page, and reaches customers only with a Netlify update. GUIDE_REV 19.
- v0.79.2 (9 Dec 2026, owner: "someone just found the app link and opened it … stop this asap"): the Claude link is private
  (Artifact read: owned by owner, private), so it was the WEB ADDRESS. needsGate() is now true for every visit on the web
  address (not only devices with no sites); the "FSCF staff: open the app without signing in" button (staffSkip) is removed;
  Settings is gated too. Only a signed-in owner / operative sees the app; customers see the portal; any other account sees
  "not set up yet". Pushed WITHOUT [skip netlify] (owner's urgent request = web address update). NETLIFY HOLD applies again after.
- 9 Dec 2026: the owner's app is ALSO hosted at https://fscf-ireland.f-s-c-f-ireland.workers.dev/ (Cloudflare Workers; set up
  outside this repo: no wrangler config here; this container cannot reach it). Which branch / version it serves and whether it
  redeploys on pushes is unknown. Owner checked 9 Dec 2026: in incognito it shows the sign-in page with NO skip button, so it
  serves v0.79.2+ (likely builds from the GitHub branch on every push, [skip netlify] does not stop it). Netlify address still unconfirmed.
- v0.79.3 (9 Dec 2026, owner: Home too long, top bar crowded): customer site groups on Home start FOLDED (state.grpOpen remembers
  groups opened / closed this session); Important stays open, a group with a live service opens by itself, a search opens all.
  Top bar = logo, FSCF IRELAND + tagline, date / time, cog only. Rev chip moved to the bottom of Home (app-ver line). Scan = round
  copper floating button bottom right above the tab bar (`.scan-fab`, id scan-door, Home only, hidden when a pin is open). GUIDE_REV 20.
- v0.79.4 (9 Dec 2026, owner): top-bar day and date in the same colour as the time (`.bar-clock` color var(--ink)). Owner: top bar "perfect" with this; Scan floating button fine for now.
- v0.80.0 (9 Dec 2026, owner: "1 and 2 … pull them from google drive"): COMPANY DOCUMENTS + CONTRACTOR PACK. `src/compdocs.js`:
  CDOC_SEED = documents found in the owner's Drive 9 Dec 2026 (AXA public liability 05/28/151435038 19/05/2026–18/05/2027, €6.5m,
  EMPLOYERS LIABILITY NOT INSURED; Hiscox PI HU PI6 8689549 to 19/03/2027 (jpg); Revenue eTax clearance access no. 877839, no expiry
  printed; Safe Pass exp Sep 2028 and Manual handling exp 16/08/2027 (from file names); FDIS DipFD 25/11/2015; CPD FDIS 27/03/2026,
  ABLOY EN 13637 19/11/2026; Safety statement Form 002 Rev 2.0 PDF (newer docx 30/09/2026 in Drive); flyer V9). Q-Mark membership
  certificate NOT found in Drive. Settings rows `cdoc-<id>` kind 'companyDoc' (seeded once, ids cdoc-seed-<key>, flag cdocSeed1;
  history [{at, before}] on renewal; retired = archived). View `cdocs` (Business tab card, owner only via isOperative guard):
  status green / amber (≤30 days, CDOC_WARN_DAYS) / red; Get / Get all from Google Drive (driveDownload → My files › Company
  documents, file.cdocId; Claude app only); once-a-day Home toast (`cdocNotice`, lists.cdocNoticeDay). Contractor pack
  (`contractorPackPdf`): jsPDF cover (company details COMPANY, contents table) + pdf-lib copies each PDF's pages / places photos
  on A4, running stamp + page numbers → My files › Contractor packs, Share / Save PDF. GUIDE_REV 21.
- v0.81.0 (9 Dec 2026, owner): (1) APP GUIDE PICTURES: every GUIDE entry has a picture of the button / screen it describes
  (copper outline round the button), drawn in a right-hand column of the App guide PDF. `tests/guide-shots.cjs` makes them
  (demo site only, Galaxy S9+, never the owner's data) into `src/guideshots.js` (SHOTS path → [jpeg, w, h]; ~2.3 MB, built
  into the app). RULE (owner: "each time you update this page it should be updated"): every release that changes GUIDE adds
  a SPEC line for each new entry in tests/guide-shots.cjs, runs it (it lists entries with NO PICTURE), then rebuilds.
  (2) INCIDENT REPORTS (`src/incidents.js`, Health & safety page top): Workplace accident / injury (layout = owner's Form
  126 Rev 000, Drive BLANK ACCIDENT_.DOC; PPS no. and marital status left out), Near miss / dangerous occurrence, Vehicle
  accident; settings rows kind 'incident' (ref INC-YYYY-NNN), photos + signature, PDF in the site's Files › Incident reports
  (or My files), register = accident book (Form 114 columns) + Register PDF. Every section cites its source (REF): SHWW Act
  2005 s.2(1), s.8(2)(k), s.13(1)(h), s.19/s.20 (checked in the Act in Drive); S.I. No. 370 of 2016 reporting (>3 consecutive
  days excl. the day of the accident, records 10 years; Regs 225/226 NOT checked against the Statute Book: it refused this
  container — confirm); Road Traffic Act 1961 s.106 (subsections to confirm); insurer notice = FSCF practice. "To report"
  answer pops a reminder to report to the HSA. (3) LAW SECTIONS in My files › Technical guidance: 'LAW' Irish fire safety law
  & guidance (23 Drive docs: Fire Safety Guide for Building Owners Aug 2023, CoP fire safety assessment 2022, CoP remediation
  of fire safety defects, community dwellings CoP 2017 + advice note, places of assembly CoPs, guides for nursing homes /
  flats / guest / traveller accommodation / hostels / pre-schools, Task Force report, Fire Doors and the Law, the owner's flow
  chart and "what is your responsibility" docs, Guide to Fire Safety Signs…) and 'HSW' Health & safety law (2005 Act, Gen App
  Regs 2007 as made, HSA guide). tgdGuess knows them. GUIDE_REV 22.
- DOOR TYPES SHEET (9 Dec 2026, owner asked to see it on a drawing): mock-up `mockups/door-types.html`, published separately at
  https://claude.ai/artifact/428gsZGRU6XtFC1EAJ6Fdi (not the app). 8 types in plan + elevation, E30 / E60 switch, sample plan
  with hexagon tags, schedule table. Numbers: owner's DOOR TYPES - CODES 230216.XLSX (Drive 13LCvPF_Fx0Wx2u_V39WW1CnuDjMDnIvs:
  E30TYPE1P… Type 1 single, 2 double c/w glass, 3 double c/w glass & fanlight, 4 single c/w fanlight, 5 door & half c/w
  fanlight, 6 double, 7 single c/w glass & fanlight, 8 single c/w glass, 9 double; P/V/F = primed / veneer lacquer / formica;
  NF = door only). Sheet uses Type 1 LH/RH, Type 6, and PROPOSED new 10 (unequal pair LH/RH), 11 (DASD), 12 (DADD EP),
  13 (DADD UP). The "large PD" (CLONSKEAGH_LARGE_PD_PRICING) has no door type numbers. Awaiting the owner's verdict.
  ROADMAP (owner, 13 Dec 2026: "KEEP DOOR TYPES ON THE ROADMAP"): build the door types sheet into the app later (not started,
  wait for the owner's go-ahead; proposed types 10–13 still need his OK).
- v0.81.1 (10 Dec 2026, owner: "it's state claims agency docs"; Training folder "always open"): My files › Technical guidance
  has two more sections (OTHER_SECS in techlib.js): 'SCA' State Claims Agency (Fire Register Guidance and Templates V1 2014,
  Fire Risk Assessment Guidance and Templates) and 'INS' Insurers' fire guidance (RISCAuthority / FPA BDM01–BDM30, Approved
  Document B Vols 1–2 incorporating insurers' requirements, IFE "Fire Safety & Insurance Implications" 2016, SCSI/RICS risk and
  insurance guide 2014). The owner saved the BDM files to the top of My Drive on 10 Dec 2026. Five of that day's uploads are
  only a link in a tiny text file (SCA Fire risk assessment guidance, SCA Emergency plan guidance, AXA Fire risk management
  guide, CFPA-E Guideline 4:2022, IFE talk duplicate): LIB_LINKS lists them with a Website button (download, then Add files).
  tgdGuess: "state claims" → SCA; BDM / RISCAuthority / insurer(s) / insurance / CFPA / LPC → INS. All Files / My files folders
  now start closed (openFileFolders starts empty; Training used to open by default). GUIDE_REV 23 (text only).
- v0.82.0 (10 Dec 2026, owner: "next item on the list"): STOCK USED BY JOB NUMBER. Stock list › Used on jobs › By job number:
  JOB_RANGES A-040–A-150 and B-001–B-200 (his quote numbers) in fold-outs of 25 (JOB_FOLD; one fold open at a time,
  state.jobGrp; job rows built only when their fold opens); tap a job → recorded items (ticked, Undo) + a line with tick box,
  stock item drop-down and quantity drop-down (USE_QTYS 1–100); ticking records it (`saveStockUse`, comes off stock).
  "Other item, site or date…" opens Record stock used with the job filled in; that dialog also has a Job number drop-down
  (optgroups of 25). stockUse rows carry `job`; job numbers outside the ranges show under "Other job numbers". Not yet linked
  to sites / workbook quotes. guide-shots now opens closed <details> round a selector. GUIDE_REV 24.
- v0.83.0 (10 Dec 2026, owner: "how much I've spent with a supplier or a subcontractor … less RCT … look at the actual invoices
  … anything you don't know I'll fill in"): SUPPLIERS & SUBCONTRACTORS (view `spend`, Business tab card `#bh-spend`, Business
  page jump chip Spend; owner only via priced()). readWorkbook now reads the FSCF tab (his bank ledger: A date, B description,
  C category, D debit, E credit, G ref, I notes, J expense sub-category) into book.ledgerRows. `src/spend.js`: PAYEE_SEED (18
  payees found in REV 46 with match words; TR Carpentry rct 20), ROW_SEED (TR Carpentry invoices 301–303, 306, 307 checked
  against Drive "THOMAS REILLY CARPENTRY - INV 301-303-306-307 (SEPT-OCT).pdf": 306 €475 + 307 €600 paid €380 + €480 = 20 %
  RCT; 301–303 paid in full; the FSCF tab's "TRC INV 402" is invoice 302), buildSpend: spend = sub-category SUBCONTRACTORS or
  MATERIALS & SUPPLIES or a payee word match; invoice value = entered invoice amount, else paid ÷ (1 − RCT rate) for a
  subcontractor (marked to check), else paid; Revenue "RCT PAYMENT" rows shown as RCT paid to Revenue. Settings rows kind
  'payee' (name, type, rct, words, notes; seeded ids payee-seed-<k>, flag spendSeed1) and 'spendRow' (id spendrow-<rowKey>:
  payeeId | 'none', inv, gross, checked, note, src). Anthony Ashfield = Inniskeen Joinery (charges VAT, no RCT). Unknown in REV
  46 (owner to name): CORTUB, MAI, AON (fencing), CRE, INPVC, MOBI INV159/263/396/399 + A-051, INV3036 / INV3076, MARCELLO MMC,
  ARIEL, PS SUPPLIES, Kingscourt Fil… RCT section number unconfirmed (RCT_REF). The owner must re-import his workbook in the app
  for the FSCF tab to be read. GUIDE_REV 25.
- v0.84.0 (10 Dec 2026, owner: "next roadmap item"): DOOR LOGBOOK (`src/logbook.js`, `logbookPdf`; main.js `doorLogbook`).
  Site › Doors tab › Door logbook (all or picked doors) and pin › History › Door logbook (PDF) (one door). PDF: cover (site,
  client, door list), then per door: details (no access code: "Code (not shown)"), Inspections table (current + every
  `history` snapshot, newest first), each inspection's answered checks, fail items + remedials, actions, notes; Repairs
  (remedialItems with done by / at and checked by / at); signs; products (names and qty only, never prices); photos (4 per
  row from thumbs, tagged Repair / Fail item / inspection date); This door on other services (doorFamily); Change log (door
  `log`). Saved in the site's Files › Logbooks; Save PDF / Share. "Kept as the door's inspection and maintenance record" is
  marked (FSCF practice, source to be confirmed). Customer portal logbook: not built (needs portal_data + Netlify). GUIDE_REV 26.
- v0.85.0 (10 Dec 2026, owner: "next roadmap"): INSPECTION-DUE REMINDERS FOR THE CLIENT (roadmap 10, Gmail part). Schedule page
  top panel "Remind your clients" (`#cr-panel`, `drawClientReminders`, `clientReminderSites`, `clientEmail`, `clientReminder` in
  main.js): each site with doors whose nextDue is within lists.crDays (14 / 30 / 60 / 90, default 30 = FSCF practice, source to be
  confirmed) or overdue; customer from project.customerCode + customerList (email via emailList). Email client → dialog (To,
  Subject, Email; wording: due / overdue dates, door counts per drawing, the site's inspection frequency, "taken from the next
  inspection date recorded for each door") → Make Gmail draft (connector, Claude app) or Open in Gmail (gmailCompose; anywhere).
  Never sends. lists.crSent[projectId] = {at, due, to}; the row shows "Reminder made <date>" (button Again) until the first due
  date changes. Portal "Next inspection due" notice: NOT built (needs portal_data SQL + Netlify). GUIDE_REV 27.
- v0.86.0 (10 Dec 2026, owner: "next roadmap item"): THREE APP GUIDES by audience (roadmap 6 Dec 2026). guide.js: AUDIENCES
  (owner / operative / client), OWNER_ONLY = paths an operative never sees (Locked/Unlocked, Home › Quote, My files tile, Remind
  your clients, Business tab, Settings › Inspection checks / You and your company / Lists / Drawing reader / Fields; everything
  under them dropped), CLIENT_GUIDE = the customer portal (sign in / create account / not set up yet, your sites, a site: counts,
  reports & certificates, doors with defects, sign out, no prices), `guideFor(aud)`, `guidePdf(aud)` (title + intro; client has no
  pictures). main.js `autoGuides()` (owner devices, 12 s after opening): when lists.appGuidesRev ≠ GUIDE_REV, makes the three
  PDFs in My files › App guides (files with appGuide / guideRev) and removes the older ones. Settings › App guide has Owner /
  Operative / Client buttons. RULE: a new owner-only GUIDE entry must be added to OWNER_ONLY; a portal change updates
  CLIENT_GUIDE. GUIDE_REV 28.
- v0.87.0 (10 Dec 2026, owner: "next roadmap item"): MEASURE AROUND WALLS + AREA PERIMETER (roadmap 3 Dec 2026). markup.js: tool
  'walk' (label Walls) = polyline markup {type 'walk', pts}; shapes(): a line per leg, small X at each corner, each leg's length
  beside it (screen-fixed size like measure lines, k), "Total n m" under the last corner; measureText(walk) = total. Areas and
  boxes: "x m² · perimeter y m". main.js: corners added on lift like Area; needs plan.scale (else toast "Set the scale first");
  tap the last corner again or Finish (#mk-walk-done, panel shows corners + running total); Undo removes the last corner. Drag
  handles now on every measure / walk / area / box of the tool in use, or the one selected (DRAG in drawMarkups). Markup tool row
  scrolls sideways (one row, full names) and the chosen tool scrolls into view. Still to do from the AREAS roadmap: optional
  name per area, areas listed with m² in the report. GUIDE_REV 29.
- v0.88.0 (10 Dec 2026, owner: "next roadmap item"): AREAS finished (roadmap 3 Dec 2026). Markups area / rect / walk / measure can
  carry `name` (askMkName in main.js: asked when an area or wall run is finished, Skip leaves it blank; Select › Name / Rename).
  Labels show "NAME: size" (markup.js `named`). markup.js `measureRows(plan)` (name, kind, area, length / perimeter, m2; only with
  plan.scale) → report.js prints "Areas and measurements: <drawing>" table under each drawing page's legend, with Total area when
  more than one area, and the line "Measured from the drawing, using the scale set from its guide line". GUIDE_REV 30 (text only).
- v0.89.0 (10 Dec 2026, owner asleep: "do the next 2 items"): FDIS 86 POINT INSPECTION check type (`src/fdis.js`, template
  `fdis` in DEFAULT_TEMPLATES, base fd). 25 sections / 86 checks word for word from FDIS SCHEME CHECKS.DOCX (Drive
  1Zx0dm2tU9DKyrXPoq-hsp9lqOihvoPPj), text "SECTION: check (FDIS inspection criteria, n.n)"; 45 fail items "FDIS: …" whose
  remedials quote the R.N. 1–23 "Repairs allowable" of FDIS INSPECTION SHEET 2020524 REV 3.XLSX (Drive 1k_-xNrsQGacjBRbmxGZ-
  sMfOlHkjB1tA; the sheet's "CompR.N.ment" / "pR.N.ly" are a find-replace slip of ART → R.N.: R.N. = repair number) or the
  FDIS criterion. Template flag `sections: true` → the pin shows a heading per section (text before the colon) with a
  "Section N/A" toggle (`.q-sec`, `.q-sec-na`; only for kits with sections, others unchanged). GUIDE_REV 31.
- v0.90.0 (10 Dec 2026, owner asleep, 2nd item): CLEAR OPENING AT 90° (roadmap 5 Dec 2026). `src/clearop.js` = the method of
  the owner's Clear Opening Calculator artifact (4wDSpeg4ZARfBURQ4pr4Ce): computeClear (width between stops from wall opening
  − 2 packing − 2 frame, or stops, or leaf − 2(stop overlap − gap); minus open leaf face inside the hinge-side stop line and the
  largest projection), ruleMin (TGD M 2022 Table 3 / Table 5 rules as in that calculator), coForm / coWire / coLine.
  The TGD M minimums are NOT yet checked against TGD M itself (Drive copies empty): shown as "to be confirmed" (CO_REF); the
  starting sizes are the calculator's typical values (FSCF practice). Tools & stock page › Clear opening (standalone dialog,
  last settings in lists.coLast). Pin › Replacement block (doors marked for replacement, fd checks): "Work it out" with
  attrs.w filled in as the wall opening → door.clearOp {params, clear, req, why, at}; shown on the pin, PDF report door
  details, door logbook and the production list (two columns). Verified: calculator defaults give 819.5 mm (same as his
  artifact). GUIDE_REV 32.
- 11 Dec 2026: owner asked for ALL FOUR of: Saturday timesheet reminder, fire stopping penetration register, Forms, Sketch a
  plan; doing them in that order, one release each.
- v0.90.1 (11 Dec 2026): SATURDAY TIMESHEET REMINDER (roadmap 7 Dec 2026, part 2; in-app only). `tsSaturday(force)` in main.js,
  9 s after opening (skipped if a dialog is open): on a Saturday, once that day (lists.tsRemindDay), lists this week's Mon–Fri
  days up to today with nothing recorded (no signed time, leave or service, from sheetFor / weekSheet) → dialog Later / Open
  timesheet. "Not filled in" = FSCF practice, source to be confirmed. Phone notification while the app is closed: NOT built
  (needs web push on the web address). __qa.tsSat for tests. GUIDE_REV 33.
- v0.91.0 (11 Dec 2026, owner "do all four", item 2): FIRE STOPPING PENETRATION REGISTER. `src/fstop.js`: base kit `fstop`
  (DEFAULT_KITS.fstop, KIND_IDS, kindForWork /fire stop|penetration|compartment/, rams TRADES + OTHER.fstop marked review,
  remedial NON_DOOR, KIND_CATS 'Fire stopping'). Item = Penetration; item types = service types (owner's old 2019 register
  had Void / Beam / Other, FR 30/60, width, height). 9 checks each linked to a fail item; refs: Building Regulations 1997
  Second Schedule Part B, B3(2)(b) and B3(3) (text checked on irishstatutebook.ie, as made), I.S. EN 1366-3 / 1366-4 (named in
  his test evidence: Warringtonfire WF 349127 Fire Mate Fireseal 300, Nullifire FS702 ETA), I.S. EN 13501-2, Reg (EU) 305/2011
  DoP; TGD B 2024 fire-stopping clause NOT checked ("clause to be confirmed"); labels / condition / new services / no access =
  FSCF practice. FSTOP_SECTION (field section id 'fs', base fstop, open by default; forced in by loadLists flag qmSecAdded 4):
  wall/floor, construction, required rating, size, services, product, tested system / ETA, classification, label no., work
  done. Pin: Replacement select hidden, jump chip "Penetration", data sheet / certificate link (door.fsDocId → a file in the
  site's Files or My files). Photos on fstop pins: Before / During / After chips (photo.stage), tag on the thumbnail, change in
  the lightbox. Site › Doors tab › Fire stopping register (only when fstop pins exist) → `fstopRegister`: PDF (landscape table +
  photo record, stage tags, refs footer) or Excel → site Files › Reports. Report + logbook detail row "Penetration"
  (fstopLine). GUIDE_REV 34.
- v0.92.0 (11 Dec 2026, item 3 of "all four"): FORMS. `src/forms.js` (ITEM_TYPES yesno / passfail / text / long / number /
  date / select / checks / photo / signature; BUILTIN_FORMS: End of service (closeout questions, mostly FSCF practice),
  Post-installation checklist (BWF-Certifire guide pp.33–34 items, BS 8214:2026 10.5 and 14, as cited in rams.js fd:inst),
  Installation handover (owner's FSCF Fire Door Handover Booklet - Template, Google Doc 1HLHak9C…); formPdf with headCaps labels
  + "Ref:" per item, photos, signature items, signers). main.js: views `forms` (renderForms; filter by state.projectId),
  `form` (renderFormFill; autosave, All pass per section, photos = files in Files › Forms with formId, signature items,
  Sign and make the PDF, Change and sign again, Delete), `formTpl` (renderFormTpl builder, owner only; blank refs saved as
  "FSCF practice, source to be confirmed"). Settings rows kind 'formTpl' (own templates) and 'form' (ref FORM-YYYY-NNN, tpl
  snapshot, answers, photos, sigs, status draft/signed, fileId). lists.hiddenForms hides built-ins. Entry: Home tile Forms
  (beside Useful links, both half width now), site Doors tab › Forms, pin History › Fill in a form. offerForms('start'|'end')
  after startVisit and after End service for templates with offer / offerWork (built-in post-install + handover: end, install).
  GUIDE_REV 35 (Form templates in OWNER_ONLY).
- v0.93.0 (11 Dec 2026, item 4 of "all four"): SKETCH A PLAN (mock-up mockups/sketch-plan.html approved 8 Dec 2026).
  `src/sketch.js`: geometry from the mock-up (tidy: stroke → straight walls / right angles, near-square → square, L kept;
  snapPoly to existing walls; carve = a new room cut back to the free space, rooms never overlap; corner drag / wall length
  that would overlap is undone), `openSketchEditor` (full-screen overlay .sk-wrap: Draw room, Move corner, Door (single LH /
  RH, double; LH / RH = owner's definition), Undo, Fit, How to; pinch / wheel zoom; tap a wall = real length, the first sets
  the scale; tap a room = name; pins shown as dots and moved with the walls when a length is typed), `renderSketch` → PNG
  image + frame {x0, y0, ppm} (world metres → image px). Plan record: plan.sketch {rooms, doors, scale, frame}, blob/thumb/
  width/height from the render, plan.scale = 1/ppm once the scale is set (so Measure / Areas / reports use it). main.js:
  Plans tab card "Sketch a plan" (#plan-sketch → newSketchPlan: check type, name, editor, plan in the current collection);
  drawing menu "Edit sketch…" (editSketch: pins and markups converted to metres and back, so they keep their place when the
  sketch grows). The app's error box now ignores the browser's "ResizeObserver loop" notice. GUIDE_REV 36.
  Not built yet (mock-up "later"): stairs, fire-safety symbols on sketches.
- v0.94.0 (11 Dec 2026, owner: "all my signage in health and safety … stop signs, direction arrow signs, the one with my details
  and sorry for inconvenience, all with my logo and a revision number"): SITE SIGNS (`src/signs.js`, Health & safety page › Site
  signs fold). SIGNS = 10 signs FSCF-SIGN-01…10, each with `revs [[rev, date, change]]` (all REV 0, 11/12/2026): 01 STOP emergency
  access only (red octagon), 02 Please follow diversion (arrow), 03 {works} in progress please follow diversions, 04 Caution
  restricted access (yellow warning triangle), 05 Please use this door only… we apologise for the inconvenience, 06 Sorry for the
  inconvenience, 07 Direction arrow (+ optional words), 08 Follow diversion to a place (X-ray), 09 Contractor details (contact,
  phone, optional email, site, dates), 10 Own wording (symbol choice). Wording from the owner's own 2018–2019 Drive signs (STOP.DOCX
  had a MASTERFIRE logo: never reuse it). FSCF round logo, copper rules, footer "FSCF-SIGN-nn · REV n · date" + site. Words are
  sized to fill the space, wrap only at word breaks. Colours: Gen App Regs 2007 Sch 9 Part A para 3 / Part B 3.2 (checked on the
  Irish Statute Book 11 Dec 2026); diversion / info signs in charcoal, not green (FSCF practice, so not taken for escape signs).
  Dialog: works / arrow / place / words / contact / site / A4–A3 / portrait–landscape, live preview (pdfThumb); "All signs in one
  PDF". PDFs to the site's Files › Signs or My files › Signs (file.sign = numbers + revs). lists.signLast / signContact remembered.
  Changing a sign = add a line to its `revs` (the new REV prints on every later copy). GUIDE_REV 37.
- ROADMAP (owner, 11 Dec 2026, ISO): DOCUMENT CONTROL / REVISIONS. Every document template in the app (RAMS templates, forms,
  signs, checklists / check types, reports, incident forms, ladder form, app guides, timesheets…) gets a document number and a
  revision number (with date and what changed, kept as a history). Every document produced from it prints the revision of the
  template it was made from (always the latest). A RAMS gets a new RAMS number per job (FSCF-RAMS-nn), but its template revision
  stays the same until the template itself changes. A register of all controlled documents with their current revision (ISO
  9001-style document control; clause to be confirmed). Signs (v0.94.0) already work this way.
- v0.94.1 (11 Dec 2026, owner: "my info is not right, I have something for it in my business plan for all these signs"): signs
  rebuilt to Business Plan rev 142, 15.5 Site Signage During Works (standard set: Apologies for Inconvenience, Stop / No Access,
  Directional Arrows; plus the FSCF Ireland information sign at the main entrance: WORKS IN PROGRESS / We apologise for any
  inconvenience caused / email / Office: 083 100 7192 / Site Foreman: ____ blank to fill by hand, A4 / A5 laminated). Every sign
  header = BRAND_BANNER (same banner as the plan, "Fire Safety Compliance & Facilities"); the plan's icons (info, no-entry, arrow,
  mail, phone; charcoal circle + copper) in src/signicons.js. 01 = STOP / No access (words: NO ACCESS / NO ACCESS – WORKS IN
  PROGRESS / EMERGENCY ACCESS ONLY), 06 = Apologies for inconvenience (info icon), 07 = Directional arrow, 09 = FSCF information
  sign (foreman, email kept as written, office phone; the old contractor / Mark Crosby rows are gone; layout shrinks to fit any
  size). A5 added. Every sign went to REV 1 (11/12/2026) with the change in its revs; BP signs tagged "Business Plan 15.5".
- v0.95.0 (11 Dec 2026, owner: "a delivery docket number and / or despatch note number on stock items, which records all past
  delivery notes for that product regardless of supplier, and 3 suppliers per item"): stock items have supplierId (preferred),
  supplier2Id, supplier3Id (SUP_KEYS; deleting a supplier clears all three; search matches all three). DELIVERIES = settings rows
  kind 'stockDel' {stockId, itemName, date, docket, despatch (at least one required), supplierId, supplierName, qty, added (put
  into stock, ticked by default), note, photos (My files › Delivery notes), at, who} — one row per delivery so devices merge.
  `bookDelivery(item?)` (Stock list button #st-del, or inside an item's Deliveries fold #st-delbook: the item's quantity box goes
  up too), `delList`, `delRowsHtml`, `undoDelivery` (bin: removes it and takes the quantity back off). Stock page fold
  "Deliveries" (all items, newest first); an item's dialog lists all its own deliveries whatever the supplier; stock search finds
  docket / despatch numbers. Supplier list counts "n preferred · n other". GUIDE_REV 39.
- v0.96.0 (11 Dec 2026, owner: "document control would be the next thing"): DOCUMENT CONTROL (roadmap ISO 11 Dec 2026).
  `src/doccontrol.js`: STATIC_DOCS (reports FSCF-REP-01 inspection / 02 remedial-price / 03 logbook / 04 fire stopping register;
  RAMS templates FSCF-RAMS-T01–T13 = trade × work, key `ramsKey`; FSCF-FORM-126 incident, -114 register, -129 ladder (owner's
  own form numbers), FSCF-HS-01 Aspergillus; built-in forms FSCF-FRM-01–03; FSCF-TS-01 timesheet, LST-01/02 stock / tools,
  NOTE-01, DC-01 register), all REV 0 dated 11/12/2026 "First controlled issue". main.js `setDocExtra` adds checklists
  (FSCF-CHK-nn from CHK_NOS; own check types get kit.docNo FSCF-CHK-101+), own form templates (formTpl.docNo FSCF-FRM-101+),
  signs (their revs) and app guides (FSCF-GD-01/02/03, rev = GUIDE_REV, no manual revs). Revision number = position in date
  order of code revs + settings rows kind 'docRev' (manual: owner "Issue a new revision"; auto: the app, when a checklist's
  questions or an own form's items change — fingerprint fnv, ids from the content so devices agree, `snap` keeps the wording
  for "What changed"; base rows = starting point, not a revision). `docSweep` (start + 8 s, after saveLists of questions / kits,
  after a form template is saved) waits for a signed-in device's first sync. caps.js capsPdf: `doc.setControl(text)` prints
  "FSCF-REP-01 · REV 0 · 11/12/2026" at 6 pt, h − 2.4 mm, on every page when output; `stampDoc(doc, key, snap, extra)` used in
  every PDF module (report adds the checklists' numbers + revs). Records keep `docCtl` = docSnap(key) when made (RAMS rec,
  form rec, incident, ladder check, aspSheet), so their PDFs keep the revision they were made on; RAMS PDF has a "Made from
  template" row. signs.js setSignControl hook (owner revs on signs). View `docreg` (Health & safety › Document control card):
  folds per group, search, history dialog (owner: Issue a new revision), Register PDF (listpdf docRegisterPdf, My files ›
  Document control). Ref ISO 9001:2015 7.5 / 7.5.2 / 7.5.3 (clause numbers to be confirmed); numbering FSCF practice.
  RULE: when a code template changes (RAMS template, report layout, built-in form…), add a line to its `revs` in doccontrol.js.
  Not stamped: quotes, statements, labels, contractor pack, sign PDFs (signs already print their own control line).
- v0.97.0 (12 Dec 2026, owner: "do 1 … 3 … 5 … nfc … 6"): (1) TIMESHEET EMAILS: Timesheet › Email timesheets (owner) =
  lists.tsMail {to, freq week / fortnight / month, anchor, lastKey, lastAt}; `tsMailPeriod` (calendar-day maths; fortnight
  counted from anchor; month = the Monday weeks of the previous month), `tsMailDue` (after autoTimesheets) → `tsMailSend`
  dialog: Gmail draft with the PDFs attached (agenda.js gmailDraft `files`), Share or Save PDFs. Never sends. (2) OPERATIVES
  EDIT THEIR OWN TIMES (editSpan allows who === me; marks "Edited by X on <date>"); optional DB rule supabase/timesheets.sql
  (policy time_own). (3) MAP OF SITES: `src/sitemap.js` (own slippy map, OpenStreetMap tiles + attribution, pinch / wheel,
  fallback note when tiles can't load, e.g. inside Claude / this container), view 'sitemap' (Home › Projects › Map): red pin =
  doors overdue; Open site / Directions / Move pin; Place on map / Use where I am → project.loc. (4) GMAIL IN THE APP (owner,
  Claude app only): openMailbox / openMailThread (search_threads, get_thread), Save to site (.txt in Files › Emails), Reply
  (draft with replyToMessageId); site Plans tab "Emails for this site", customer dialog "Recent emails". Full artifact
  capability set kept in scripts/artifact-capabilities.json: pass it as `capabilities` on publish when it changes. (5) NFC:
  labels.js nfcWrite / nfcRead (Web NFC = Chrome on Android, top-level page = web address only); pin Info Write NFC tag
  (door.nfcAt), Scan dialog Tap an NFC tag. (6) SYMBOLS on drawings: markup tool 'symbol' (SYMBOLS fr30 fr60 ext smoke heat damper
  elstrip elround, size S/M/L), counts in the panel, Symbols table in the PDF report; SYMBOL_REF = FSCF practice, source to be
  confirmed (BS 1635 / I.S. 3218 / I.S. 3217). (7) CUSTOMER PORTAL EXTRAS: supabase/portal2.sql (OWNER MUST RUN IT):
  table portal_requests + rpc portal_request (fault / quote answer, checks the site is shared), storage for portal photos,
  portal_data v2 (sourceDoorId, createdAt, plan, collection; Logbooks + Quotes folders). Portal: next inspection due, Report a
  fault (site or door, photo), Quotes (Open, Accept or decline with signature), logbooks, door families (latest copy, Choose
  service; a scanned #door= link asks which service), Your messages. Owner: quote › Customer portal (`shareQuoteOnPortal`: quote
  PDF to the site's Files › Quotes with quoteId / quoteRef / quoteTotal), Business › Customer portal › From customers (photo,
  signature, Add to the door, Record on the quote = quote.portalAnswer, decline → NP, Reply / status). Tested with a stand-in
  Supabase ($S/pt.cjs). NETLIFY: owner said update Netlify although its monthly limit is reached; pushed with [skip netlify]
  (Netlify can't build at the limit); the Cloudflare address seems to rebuild on every push anyway. GUIDE_REV 41.
- v0.97.1 (12 Dec 2026, owner: "tools kept drop down should be the same for stock but change shed to stores"): stock item
  dialog uses locField(x, STOCK_LOC_TYPES) = Stores / Van / Office / Site (job letter + number + site name) / Other, saved with
  locRead (kept, keptType, keptJob, keptSite, keptLog). An old stock "Shed" reads as Stores. Tools keep Shed. GUIDE_REV 42 (text only).
- v0.97.2 (12 Dec 2026, owner: "anything marked shed also on tools list should now be marked stores"): LOC_TYPES = Stores / Van /
  Office / Site / Other for tools AND stock (STOCK_LOC_TYPES = LOC_TYPES); one-off sweep (flag shedStores1) rewrites kept /
  keptType "Shed" → "Stores" on every tool and stock row (move log left as it was); any old "Shed" still reads as Stores. GUIDE_REV 43.
- v0.97.3 (12 Dec 2026, owner: "check spacing between all buttons, make sure all alignments are good and app clicks are as few as
  possible"): `tests/spacing.cjs` = button spacing check, run by tests/screen-check.cjs on every page / dialog (light pass; lines start
  SPACING): TOUCH (side by side < 6 px), STACK (stacked < 6 px), ALIGN (boxed buttons on one row with different tops / heights),
  FIELD (button < 8 px under a box), SMALL (< 32 × 32). Skips hidden / clipped / covered buttons, segmented controls (tabs, Today
  strip), floating bars vs page, plain icon buttons side by side. screen-check also takes VIEWS=a,b and SCHEMES=light for quick
  re-checks. Fixed: Settings › Fields move / edit buttons, Home Projects heading vs search and group heading vs first card, pin
  block-head buttons (photos / materials), drawing card Live · timer · Pause same height, library Save to app / Open. Fewer taps:
  ui.js dialog({pickOnTap: name}) = tapping a radio in that group chooses at once (pickKind without building field, Move file,
  Place on this drawing, Fill in a form); a door with one form template starts it straight away; `toastAction(msg, label, fn)` =
  note with one button (7 s) replaces the "Open the PDF?" pop-ups after incident report, form, Aspergillus sheet and RAMS PDFs.

- v0.97.4 (12 Dec 2026, owner: "every mention of FSCF Ireland changed to FSCF Ireland Ltd everywhere across the app and
  documents"): RULE: the company name is **FSCF Ireland Ltd** (FSCF IRELAND LTD in capitals). caps.js `ltd()` adds "Ltd"
  wherever FSCF Ireland appears without it, inside caps() / smartCaps() / capsPdf (asWritten text too) and the screen
  text walker (keep-case text too), so every screen, PDF and Excel cell, and names saved in older records, show it. Kept as
  they are (LTD_KEEP): Drive names "16 FSCF IRELAND APP BACKUPS", "10 FSCF IRELAND DOCUMENT HUB", "FSCF Ireland Business
  Plan", "FSCF IRELAND RAMS ST JOSEPH…", file names with "_", the "FSCF Ireland Door Type" import column. All source
  wording, email drafts, file names, page title and manifest changed. Ladder check "Location: FSCF Ireland" on old checks
  still counts (regex). Workbook footer / company lines matched with or without Ltd (quotes.js, statement.js). Tape door
  labels are long enough for "SCAN TO OPEN · FSCF IRELAND LTD". Every STATIC_DOCS template got a revision line
  "Company name changed to FSCF Ireland Ltd" (doccontrol.js). The logo images (round logo, banner) still read "FSCF
  Ireland": they are pictures; the owner would need to send new logo files. GUIDE_REV 44 (text only).
- v0.98.0 (12 Dec 2026, owner approved theme mock-up LCBtGB8u8wnYxsa2ruVnwi Version 10): FSCF THEME. `src/themebg.js` THEME_BG =
  the flyer's top background (words removed, orange lines on the left removed, building = the logo building without shield /
  tick; source image built in the session scratchpad). main.js sets CSS `--theme-bg`; header class `bar themed` on Home, a site,
  Business, the sign-in gate and the customer portal (charcoal + picture, copper bottom rule, white / copper text); `.gate-page`
  full-screen background. report.js `themeFill` draws it inside the charcoal title band of `reportBanner` (every report / PDF
  using it); doccontrol FSCF-REP-* got a revs line. Pins, checklists, forms and door labels stay plain (owner agreed).
  GUIDE_REV 45 (no new entries). Logos still read "FSCF Ireland" (pictures).
- ROADMAP (owner, 12 Dec 2026): LADDER CHECK SHEETS: remove the Peninsula toolbox talk (Peninsula TBT v2.1) and the Drive toolbox
  talk (Ladders TBT 2.3.1) from the ladder check sheets (ladders.js Sources table, item / section Ref lines and the PDF). Any item
  whose only source was one of these needs another source (Gen App Regs 2007, HSA GA3, FSCF Form 129) or is marked
  "(FSCF practice, source to be confirmed)" (rule 1). Add a doccontrol revs line for FSCF-FORM-129.
  DONE v0.98.1 (13 Dec 2026): both TBT rows gone from SOURCES and every item Ref; INTERVAL_REF no longer quotes the TBT;
  item 12 (platform / top step / handrail) = FSCF practice, source to be confirmed; FSCF-FORM-129 REV 1 (13/12/2026).
- v0.98.2 (13 Dec 2026, owner): (1) BRAND_BANNER remade from the existing banner with "FSCF Ireland Ltd" (old words covered,
  Liberation Sans Bold white, same tagline / copper rule); OLD_BANNER_TAIL + one-off flag bannerLtd1 swaps a device's saved
  lists.logoBanner only when it is the old built-in picture (own uploads kept). Round logo has no words (unchanged).
  (2) Incident reports: si370 ref CONFIRMED on irishstatutebook.ie (S.I. 370/2016 as made) + hsa.ie: Gen App Regs 2007 Regs 225 /
  226 (more than 3 consecutive days excl. the day of the accident incl. non-working days; death at once + written within 5 working
  days; non-fatal / dangerous occurrence within 10 working days; records 10 years); FSCF-FORM-126 REV 1. (3) Ladder item 12
  referenced to the HSA "Using Ladders Safely" information sheet (hsa.ie ladders_info_sheet.pdf: "defective or missing fittings";
  top two steps of a stepladder only with a handrail); added to SOURCES; FSCF-FORM-129 REV 2. (4) Drawing symbols (owner: "it will
  be I.S."): SYMBOL_REF = detectors I.S. 3218, emergency lights I.S. 3217 (clause numbers to be confirmed); FR circles /
  extinguisher / damper still FSCF practice. hsa.ie and irishstatutebook.ie are reachable from this container now.
- v0.99.0 (14 Dec 2026, owner, done at 4:01 as asked): (1) HOME: the Continue / New site / Quote row (`.quick-row.qk-under`) and
  the Today strip (Overdue / Due this week / Repairs open) moved under the site search (below Projects, above the site groups);
  the Notes / Locked / Backup row stays at the top. (2) DOOR TYPES SHEET built (roadmap 9 / 13 Dec 2026): `src/doortypes.js`
  `doorTypesPdf` = A3 landscape CAD-style sheet, FSCF banner + round logo in a CAD title block (FSCF-DT-01, NTS, A3, date, site),
  border, notes. DOOR_STYLES (7): SASD no vision, SASD vision, SADD EP no vision, SADD EP vision, SADD BLRH leaf and a half
  (vision in the big leaf), DASD vision, DADD EP vision; elevation (frame, leaves, vision panels, hinges / pivots, lever /
  push plates) + plan (walls, jambs, leaf at 90°, dashed swing arcs; double acting both sides). Type numbers: 30 min E30Sa
  (FD30S) = 1–7, same styles at 60 min E60Sa (FD60S) = 8–14 (owner's example: type 1 = 30 min SASD no vision, type 8 = same at
  60 min). This REPLACES the earlier proposal (old DOOR TYPES - CODES 230216 numbering 1–9 + proposed 10–13): owner to confirm.
  Notes cite I.S. EN 13501-2 / I.S. EN 1634-3 (E, Sa), BS 476-22 (FD), BS 8214:2026; handing + numbering = FSCF practice.
  Site › Doors tab › "Door types (A3)" → site Files › Door types. doccontrol STATIC_DOCS 'oth-dtypes' FSCF-DT-01 REV 0
  (pushed after the Ltd revs loop so it starts at REV 0). __qa.doorTypes for tests. GUIDE_REV 46.
- v0.99.1 (14 Dec 2026, owner: "glazing types as you have them … Part M compliance in your notes … variants primed, veneered (type to
  be noted), formica with exposed and unexposed lippings"): doortypes.js vision panels drawn 500–1500 mm above floor; DT_NOTES Part M note
  (zone of visibility 500–1500 mm, TGD M 2022 Table 3 / Table 5 clear widths, clause / table numbers to be confirmed against TGD M);
  DOOR_FINISHES key box on the sheet: P primed, V veneered (veneer type noted, e.g. 2-V (OAK)), F/EL Formica exposed lippings, F/UL
  Formica unexposed lippings (P / V / F from the owner's DOOR TYPES - CODES 230216.XLSX; lipping split FSCF practice). Order code =
  type + finish (1-P, 9-F/UL). FSCF-DT-01 REV 1. GUIDE_REV 47 (text only).
- v0.99.2 (14 Dec 2026, owner: "I'm starting fresh so will work with a new ISO system. The door type can be the variance in style
  not the rating, rating will be in notes … I also need doors with over panels and some with side panels"): doortypes.js type number
  = STYLE ONLY (DOOR_TYPES no = index + 1; no rating rows). Row 1 types 1–7: SASD, SASD vision, SADD EP, SADD EP vision, SADD BLRH
  vision, DASD vision, DADD EP vision. Row 2 types 8–14 (over / side panels, drawn glazed with mullion / transom; solid = noted on
  the schedule): SASD + over, SASD vision + over, SASD vision + side, SASD vision + side + over, SADD EP vision + over, SADD BLRH
  vision + over, SADD EP vision + side panels both sides + over. Fire rating = note 1 ("given per door on the schedule / order, e.g.
  TYPE 2 · E30Sa (FD30S) · V (OAK)"). Vision panels unchanged (owner: "the smaller vision doors you had were fine"). Old DOOR TYPES -
  CODES 230216 numbering is superseded (owner's new ISO system). FSCF-DT-01 REV 2. GUIDE_REV 48 (text only).
- v0.99.3 (14 Dec 2026, owner: "350 is fine but you still don't have the smaller vision panels from earlier, if you need 2 A3 pages
  that's fine"): side panels stay 350 mm. Door types PDF = 2 A3 sheets (PAGES in doortypes.js; title block "A3 · n OF 2"). Sheet 2 =
  types 15–25: every vision style (2, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14) with a SMALL vision panel (st.small; 200 × 400 mm at
  1100–1500 mm, sizes TBC per door, FSCF practice; note: does not cover the whole Part M zone 500–1500 mm, check Part M before use).
  FSCF-DT-01 REV 3. GUIDE_REV 49 (text only).
- v0.99.4 (14 Dec 2026, owner: "your vision panels are not like the first one you sent, make the smaller vision panels as you had
  them"): types 15–25 (st.small) use the FIRST sheet's panel: 150 mm wide (≤ 22 % of the leaf), 1000 mm high, 900–1900 mm above floor;
  types 2, 4… keep the Part M panel 500–1500 mm. FSCF-DT-01 REV 4.
- 14 Dec 2026 (owner sent a photo of a fire alarm zone plan; asked for "a proper plan, not an image"): made by hand in the
  session as a site file (scratchpad plan/rooms.js → __qa.sketchImage + __qa.backupFile, settings stripped): 64 sketch rooms
  with refs / names, zones 29–36, scale not set (≈ until he types one wall length). Opened with New site › From a saved site file.
- ROADMAP (owner, 14 Dec 2026): PHOTO OF A PLAN → SKETCH PLAN in the app. New site / drawing option "From a photo of a plan,
  redrawn": the drawing reader (Claude vision, owner's API key, "Cost will be charged to your account", amounts only when
  priced()) returns rooms (corners, ref, name), corridors and fire alarm zone labels → validated → tidied with the sketch.js
  engine (straight walls, right angles, snap, no overlaps) → opened in the sketch editor to check, set the scale with one wall
  length → saved as a sketch drawing (plan.sketch). Zones found are added to project.zones. Needs signal. GUIDE entry +
  guide-shots + doccontrol when built.
- v0.99.5 (14 Dec 2026, owner: "fill out the second sheet so it's full … note the Part M glazing panel size requirements"): sheet 2 =
  14 types: row 3 types 15–21, row 4 types 22–28. New 26 DASD + over panel, 27 DADD EP + over panel (both Part M vision; cross-corridor
  dual swing with overhead panel, as in the owner's Cavan hospital scope), 28 DADD UP (double acting unequal pair, Part M vision).
  Captions say "Part M vision" / "Small vision". Note 4 = Part M vision panels: glass within 500–1500 mm above floor, may be interrupted
  800–1150 mm, a panel on every leaf over 450 mm wide across an access / circulation route, may be left out for privacy / security
  (toilets) — figures of UK Approved Document M as used by suppliers; TGD M 2022 paragraph / diagram numbers TO BE CONFIRMED (TGD M is
  not readable from here: Drive copies empty, gov.ie / council hosts blocked). FSCF-DT-01 REV 5. GUIDE_REV 50 (text only).
- v0.99.6 (14 Dec 2026, owner: "stock items need a price for each supplier and a PDF I can print with the value of my stock and what
  I have"): stock rows carry supPrices {supplierId: € each} (a Price € each box beside each of the 3 supplier drop-downs, priced() only;
  prices of suppliers taken off an item are kept). stockCost(x) = item unit cost, else preferred supplier price, else cheapest supplier
  price, else price list cost (Unit cost box placeholder shows the fallback). Stock PDF (listpdf stockPdf): priced = "STOCK LIST AND
  VALUE" with Supplier prices column, unit cost, value, total row, Value by category table; when locked with a PIN set it asks
  "Without prices / With prices and value" (unlockOwner). FSCF-LST-01 REV 2. GUIDE_REV 51 (text only).
- v0.99.7 (14 Dec 2026, owner: "would you get all the text in on the top row if you moved time and date on the same line as FSCF
  Ltd"): Home top bar: the clock (#bar-clock, now one line "MON 14 DEC 15:52", no comma) sits inside `.home-brand .brand-l1` on the
  same line as FSCF IRELAND LTD (pushed right); the tagline gets the full width up to the cog and shows in full on the Galaxy S9+
  (≤380 px: smaller logo / name / clock, cog 40 px, tighter bar gaps; CSS block "v0.99.7" at the end of styles.css). GUIDE_REV 52 (text only).
- v0.99.8 (14 Dec 2026, owner: on his phone LTD was cut off with "…"): FSCF IRELAND LTD never shrinks or gets cut (flex none,
  no ellipsis). `fitClock` in main.js (after each Home render, +400 ms / 1.5 s, every clock tick, on resize): if the name line
  overflows, the clock drops the weekday (class ck-t1), then the date (ck-t2), keeping the time; the tagline shrinks in 0.5 px
  steps (min 8 px) until it fits. clockText = spans .ck-wd / .ck-dt + <b>time</b>. Checked at 320 / 300 / 280 / 260 / 712 px.
- v0.99.9 (14 Dec 2026, owner: "all pricing whether tools, repair costs or stock should mention ex VAT"): RULE: every cost / price /
  value the owner enters or sees says ex VAT. Labels: Material / Labour € ex VAT (pin materials, Set cost, price list, door products),
  Unit cost / Price € each ex VAT (stock + 3 supplier prices), tool Replacement cost / Second-hand value € ex VAT, quote item Unit € ex
  VAT, price-list cost; screen lines: stock row + stock value, tools totals, fail item cost, product picks. PDFs: stock (columns,
  total, value by category, footnote "All prices and values are ex VAT"), tools columns, inspection report Materials column + door
  material table, pricing schedule Rate / Total. Excel: Materials, unit rate / line total, unit cost columns. Door rows in a site's
  Doors list keep just the amount (the list header says ex VAT; longer text squeezed the name on the S9+). Customer invoices /
  quotes keep their own VAT lines; bank payments (Suppliers & subcontractors) unchanged. doccontrol revs: LST-01, LST-02, REP-01, REP-02.
- v0.100.0 (14 Dec 2026, owner: "there is a stock list and materials list in my Drive, use it to add tools to my tool list with
  their cost, some I might have already"): Drive "FSCF Ireland Stock List.xlsx" (1gJu30rAXTndLFEs3v25T6SJFdpwgrf1W; sheets Stock
  List, Code Key, Purchase History, Delivery Charges; all costs net, ex VAT). Tools = category "Tools & site consumables" TLS-009–014
  (bit set, DeWalt DCG405N angle grinder, Hilka 24" pro bar, mitre box, Titan bench grinder, Wurth HES412 rivet nut pliers);
  TLS-001–008 (gloves, drill bits, tape, dust sheets, rubble sacks) are consumables, left for stock. `src/tool-seed.js` SEED_TOOLS →
  `seedTools` in main.js (7 s after Home, once per device, flag toolSeed1, owner only, waits for a signed-in device's first sync):
  ids tool-seed-<key>; a tool already on the list whose name / make matches the words is filled in (make, bought, category, cost if
  blank, note) instead of doubled. Cost = newValue (Replacement cost (new) € ex VAT) = last price paid; note gives date, supplier,
  invoice, supplier code. The stock list's other 140 items (materials) are NOT yet loaded into the app's stock list (offer).
- ROADMAP (owner, 14 Dec 2026): GREETING when the app opens, to whoever opens it (owner, operative or client on the portal):
  "Good morning" until 12:00, "Good afternoon" 12:00–16:00, "Good evening" from 16:00, with the person's name (signed-in name /
  Settings inspector). Times are the owner's own choice (no source needed beyond "owner, 14 Dec 2026").
- v0.101.0 (14 Dec 2026, owner: "load the materials into the stock list but leave off lippings or timber or doors … all stock at
  zero for now"): `src/stock-seed.js` SEED_STOCK = 131 items from Drive "FSCF Ireland Stock List.xlsx" (all categories except TIM
  timber / lippings / beads / wedges and DOR doors / glazing; TLS-009–014 are on the tool list; TLS-001–008 consumables included;
  "Price ref" items included with the note "Bought per job"). `seedStock` (after seedTools, once per device, flag stockSeed1, owner
  only, waits for a signed-in device's first sync): qty 0, min 0, code = FSCF code, supCode, cat, unit, preferred supplier with
  its last price in supPrices (ex VAT), note = last bought date / supplier / invoice. Suppliers matched by name (first word, or the
  name in brackets) else added as supplier-seed-<word> (contact details blank). An item already in the app with the same FSCF code
  or supplier code is filled in (its quantity kept). Stock items now carry their own `cat` (stockCat = price list cat || x.cat).
  Stock list on screen: more than 12 items and no search → fold-outs by category (state.stCats remembers open ones, low count in
  the heading). Pictures from the web: not possible from this container (network allows only a few hosts); the owner can add a
  photo per item (Take photo / Gallery). GUIDE_REV 53.
- v0.101.1 (14 Dec 2026, owner: "fill in the supplier phone numbers and addresses from my emails and add the info from email
  anthony sent this evening so lippings wedges etc"): stock-seed.js SUP_DETAILS (contact / phone / address / email / notes copied
  from email signatures via get_thread: Proline, Exitex (account F649), Frazers, Wurth, Laydex (account M0019), IISL, Ariel,
  SafetySigns email only, Inniskeen email only); seedStock fills only BLANK supplier boxes once (flag supDetails1). Not in his
  emails: Screwfix, KCC (nothing), Exitex / Wurth address, Inniskeen phone / address. SEED_STOCK2 = TIM-001–010 from Anthony
  Ashfield's email "STOCK" 14/12/2026 (flag stockSeed2, qty 0; prices €10 / €11 / €9.45 / €45 box, VAT not stated; ash lippings
  for Enable Ireland have no price yet; A-210 order quantities in notes). TIM-011–015 (Frazers timber) still not loaded.
- v0.101.2 (14 Dec 2026, owner: "Nothing should have VAT on, prices exclude VAT" + "move some of my existing stock into their
  relevant drop-down locations"): RULE: every price in the app is ex VAT, including suppliers' quoted prices. One-off sweep
  (flag vatNote1) turns v0.101.1's "(VAT not stated)" stock notes into "ex VAT". STOCK_CATS + guessStockCat (stock-seed.js,
  CAT_WORDS regex per category, first match wins); one-off sweep (flag stockCatGuess1) gives every stock item with no `cat` a
  guessed category (no match = stays in Other). Stock item dialog has a Category drop-down (blank = Other); stockCat now prefers
  the item's own cat over the price list's. GUIDE_REV 54 (text only).
- v0.102.0 (15 Dec 2026, owner: "Aspergillus awareness can turn into the sign off sheet and the training in health and safety"):
  Health & safety › ASPERGILLUS AWARENESS section (after Incident reports): Give the toolbox talk, Aspergillus sign-off sheet
  (same aspSheet as before; its list is a fold here), Read the talk, Training records. `src/toolbox.js` TBT_ASP = the owner's
  toolbox talk FSCF-TBT-AS-01 "Aspergillus and Dust Control" (09/12/2026; Drive trainer copy with answer key
  1TEVGnMydbtZVbjxWnvnOcc5l09y6xHjN, contractor copy 1vuoY7fNx54ad8eP4fgfO4RKvKQA8jSvF; source HPSC National Guidelines for
  the Prevention of Nosocomial Aspergillosis 2018): 9 sections, 4 scenario model answers, 15-question quiz [q, options,
  correct, why], pass 12/15 (80%), declarations; `tbtPdf` = attendance and sign-off sheet (details, declaration, attendees
  with signature, score, Pass / RE-BRIEF, presenter declaration + signature) + page of marked answers and the key.
  main.js `tbtSession(talk, rec)`: site / date / start / presenter → add each person (name, company, test on the phone
  `tbtQuiz`: all must be answered, answers kept if one is missing, wrong answers shown with the correct one; below the pass
  mark: Take the test again or Record as re-brief) → signature → saved after each person (settings kind 'tbtSession',
  status draft; continue from Training records) → Finish: finish time, presenter signature → PDF in the site's Files ›
  Toolbox talks (or My files), status signed, fileId. Training records = sessions + people trained (latest per name).
  doccontrol STATIC_DOCS 'hs-tbt-asp' FSCF-TBT-AS-01 REV 0. __qa.talks() for tests. GUIDE_REV 55.
- v0.102.1 (15 Dec 2026, owner: "Paul Mooney is KCC and Screwfix is just their sales team"): SUP_DETAILS kcc = Paul Mooney,
  Internal Sales Representative, DDI +353 1 424 7853, Paul.Mooney@thekccgroup.com, KCC Door Hardware and Security Solutions Ltd
  T/A KCC Group, Unit 1 Westgate Business Park, Ballymount, Dublin 24 (from his email signature, get_thread 03/09/2026);
  screwfix = "Sales team (no named contact)". seedStock fills them on devices that already ran the first set (flag supDetails2,
  blank boxes only).
- v0.102.2 (16 Dec 2026, owner: "like the flame for important sites … the same flame for most ordered stock … stay top of list
  regardless of alphabetical order … a drop down like what's there"): stock items carry `hot` (true = most ordered). Each stock
  row has a flame button (`.st-fire`, on the row's bottom line `.st-foot` beside the supplier, so the name keeps its width on the
  S9+); tap toggles it. Grouped list: a "Most ordered" fold-out (`details.st-cat.st-hot`, data-c `__hot`, open the first time)
  above the category folds, holding the flamed items (they leave their category fold). Flat list / search: flamed items first.
  Syncs per record. Stock PDF order unchanged. GUIDE_REV 56 (text only).
- v0.102.3 (16 Dec 2026, owner: "the item should still stay in its original position, just duplicate in the important section"):
  flamed items stay in their own category fold AND show as a copy in Most ordered (both rows act on the one record); the
  Most ordered fold also shows on short lists (≤ 12 items); search / flat list keeps the normal order (no hot-first sort).
  GUIDE_REV 57 (text only).
- v0.102.4 (16 Dec 2026, owner: "very few items from Frazers … check my VAT returns"): every Frazers invoice in Drive was read
  (VAT RETURNS 2026 › <period> › FRAZERS folders + Andrea's monthly "Invoice(s) and/or Credit Note(s)" bundles: Apr, Jul, Aug,
  Sep, Oct, Nov 2026; about 25 invoices). 35 Frazers items were already in the stock list; SEED_STOCK3 (stock-seed.js,
  STOCK3_SRC, flag stockSeed3) adds the 11 missing work materials at qty 0 (FIX-016/017, FIL-009–012, BLD-013–016, HDL-008),
  price = line amount ÷ qty after discount, ex VAT. Left out: timber / skirting / door linings (WR32/42/62/92, WDP21, RDP4H1H,
  DPSS, DPSHS), tools already on the tool list (mitre box, bit set, Hilka bar), CP-60 (returned on credit note C00036044),
  household / heating items (radiator, copper pipe, plumbing fittings, worktop trims, frame, reviver oil, electrical tape /
  terminal block) and the KCM20 (personal account) invoices in the FRAZER LTD folder. No Frazers invoices found for Jan–Mar,
  May or June 2026.
- v0.102.5 (16 Dec 2026, owner: signs "pretty good" but): (1) the information sign (FSCF-SIGN-09) foreman row = hard hat icon
  (`hardHat` in signs.js, drawn like the plan's icons: charcoal circle, copper hat) + SITE FOREMAN: name, and phone icon +
  FOREMAN PHONE: number; each typed in the sign dialog (remembered in lists.signContact.foreman / foremanPhone) or left blank
  for a line to write on by hand; all four contact rows (email, office, foreman, foreman phone) share one icon column with the labels and values lined up (owner: "align the icons"). (2) Arrows on every arrow sign (02, 03, 05, 07, 08, 10) are
  softer and better proportioned: ARROW_SHAPE head 0.44 L, head half-width 0.40 L, shaft half 0.155 L (thicker), every corner
  rounded (`roundCorners`, sampled quadratic fillets). Signs 02/03/05/07/08/10 → REV 2 (R2A), 09 → REV 2. __qa.signs([[id, opts]])
  for tests. GUIDE_REV 58 (text only).
- 16 Dec 2026: owner ran supabase/portal2.sql in the SQL Editor ("CUSTOMER PORTAL EXTRAS READY"): portal fault reports,
  quote accept / decline, next inspection due, logbooks and door families are live in the database. Customers reach them
  on the web address (Netlify / Cloudflare), which needs the latest build.
- v0.102.6 (16 Dec 2026, owner: "YES CLOUDFLARE FOR NOW"): the app's OFFICIAL web address is
  https://fscf-ireland.f-s-c-f-ireland.workers.dev/ (`WEB_ADDRESS` in main.js; `appWebAddress()` always returns it, whichever
  address the app was opened on; the old auto-remember of lists.webAddress is gone). Used by QR door labels, NFC tags, portal
  invites / Copy link. LATER: the owner plans his own domain (e.g. app.fscfireland.ie, once FSCF Ireland Ltd is set up in Jan
  2027): change WEB_ADDRESS, keep the old address forwarding to the new one (printed labels), add the new address to Supabase
  Site URL and the Google sign-in. Google sign-in (OAuth, ~30 min, for Gmail / Drive / Calendar / Tasks on the web address)
  not started: to be set up for the official address.
- 16 Dec 2026: owner set Supabase Site URL + Redirect URL to the Cloudflare address. HOW TO MOVE TO HIS OWN DOMAIN LATER:
  docs/CHANGE-WEB-ADDRESS.md (step by step: domain, Cloudflare custom domain, WEB_ADDRESS, Supabase, Google sign-in,
  forward the old address, sync every device, re-invite customers).
- v0.103.0 (16 Dec 2026, owner: "do a few app overviews … anything you would change, correct or make easier"): (1) GREETING
  (roadmap 14 Dec 2026): `greet(st)` in main.js after the first sync.status: a charcoal / copper bar (`.greet-bar`, 3.5 s) "Good
  morning" (< 12:00) / "Good afternoon" (12:00–16:00) / "Good evening" (≥ 16:00) + first name: owner or nobody signed in =
  Settings inspector; operative / customer = user_metadata name or the first part of their sign-in email (Settings carries the
  owner's name). Not on the sign-in page or the "not set up yet" page. (2) Site › Doors tab: the 7 tool buttons in a grid
  (`.door-tools`: Add door (no drawing) full width, then Labels · Logbook · Door types · Forms · Import Excel · Template;
  Fire stopping register full width when present) instead of a tall stack; GUIDE names + guide-shots keys renamed. (3) Home time
  bar signed out: Sign in | Timesheet side by side (one row less). (4) Search boxes: "Search sites…" / "Search doors…" (the full
  wording in the title) so they are not cut off on the S9+. GUIDE_REV 59. NOTE: screen-check opens every <details> on purpose,
  so its full-page pictures (e.g. Health & safety, 23,000 px) are much longer than the real page.
  CAUTION for later sessions: python slice edits must anchor on a UNIQUE start string (a first-occurrence slice deleted 4,200
  lines of main.js once; caught by the build size drop + a page error, restored with git checkout before anything was saved).
- v0.103.1 (16 Dec 2026, owner: "look at my last email and add the details as a third intumescent seals supplier"): Roundtower
  Hardware (RT_SUPPLIER in stock-seed.js: Harry Good-Stephenson, +353 21 477 6677, info@roundtowerhardware.com, The Forge,
  Innishannon, Cork T12 W72X; from his email thread "Mann and McGowan seals" + quote SQ-00007183). `seedRoundtower` (after
  seedStock, flag roundtower1, owner only) sets supplier3Id on RT_ITEMS (SEA-001–025 except SEA-014 batwing) where the third
  slot is empty, and RT_PRICES (Mann McGowan Pyrostrip / Interdens prices, ex VAT) on the same size / type items, with a note
  naming the quoted product. No 38mm in stock at Roundtower (25mm largest).
- v0.103.2 (16 Dec 2026, owner: "add the Mann McGowan seals as their own stock items, noted as sodium silicate seals on the
  main info and notes"): RT_STOCK in stock-seed.js = SEA-026 10x4 SS, SEA-027 15x4 fire only, SEA-028 20x4 SS brush pile
  (names + notes say SODIUM SILICATE, owner's instruction; the Roundtower quote's own wording, which says "graphite", is kept
  in the notes with "check the type and CF number on the data sheet"), SEA-029 Interdens 1mm square hinge pad (not marked
  sodium silicate: owner said "seals"); `seedMannMcGowan` (flag roundtower2), Roundtower preferred, qty 0, quote prices.
  Owner: "the greeting never came up" → greet now waits until the page is visible, shows 1.5 s after start for 6 s (tap to
  close), and again when the app comes back to the front after 2 h or more away (`showGreet`, visibilitychange).
- v0.103.3 (16 Dec 2026, owner): Mann McGowan seals ARE GRAPHITE (owner: "I was wrong … they are graphite, sodium silicate note
  can be removed"): RT_STOCK names say graphite; flag mmGraphite1 sweeps devices that got v0.103.2 (name → graphite, the
  sodium silicate note line removed). HOME TOP ROW = round buttons (`.round-row` / `.rnd-btn`, evenly spaced, 62 px, word inside
  like the old Scan): Notes (copper), Scan (copper, #scan-door; the floating .scan-fab is gone), Lock (#owner-lock, padlock,
  charcoal Locked / green Unlocked, only with a PIN), Backup (#home-backup, cloud, green / orange / red by last Drive backup).
  Time bar: no "Signed out" text (class tb-out, Sign in | Timesheet fill the row); signed in still shows "Since hh:mm · activity".
  The "Saved on this device — works with no signal" line only shows when the device has no sites (left as is, owner).
  GUIDE_REV 60.
- ROADMAP (owner, 16 Dec 2026): PURCHASE ORDER (PO) SYSTEM for every order of materials. Each order gets a PO number
  (e.g. FSCF-PO-0001, numbering FSCF practice), supplier (from the stock suppliers), job number (A- / B- job numbers) and / or
  site, items (from the stock list or own items: codes, qty, € each ex VAT, priced() only), delivery address / date, notes;
  PO PDF with the FSCF banner + document control line, sent as a Gmail draft to the supplier (never sends); status draft /
  sent / part delivered / delivered / invoiced; deliveries booked against the PO (stockDel rows carry poId) put the stock in;
  supplier invoice matched to the PO (links to Suppliers & subcontractors spend); Reorder list → "Make a PO". Settings rows kind
  'po' (sync per record). Ask the owner before building: PO number format, who may raise POs (operatives?), approval needed?
  ALSO (owner, same day: "and for subcontractor approved quotes"): a PO for every subcontractor quote he approves: payee
  (Suppliers & subcontractors payees, RCT rate), job / site, scope, quoted amount ex VAT, the subcontractor's quote attached
  (PDF / photo), approved by + date; PO PDF / Gmail draft; their invoices matched against it (amount invoiced vs PO, RCT
  deducted) in the spend page.
  OWNER'S ANSWERS (16 Dec 2026): PO numbers FSCF-PO-0001, FSCF-PO-0002… (one series for materials and subcontractor POs);
  only the owner raises POs (operatives never: owner only, like priced()); every PO needs his approval (status draft →
  approved, approved by + date, before the PDF / Gmail draft can be made). Not built yet (roadmap).
- v0.103.4 (17 Dec 2026, owner: "greeting still didn't work, nothing came up today"): the floating pop-up (needsGate / visibility
  checks) never showed in the Claude app. Now `maybeGreet` draws a `.greet-line` INSIDE the page (prepended to main.page) when Home
  (.round-row) or the customer portal (#pt-main) is drawn: first time after opening, then again after 2 h; 8 s, tap to close; put
  back if Home re-renders while it is up (greetUntil). Triggered by a MutationObserver on #app + visibilitychange. Tested with
  visibilityState forced to 'hidden'. Name = Settings inspector (owner) / sign-in name (operative, customer).
- v0.104.0 (17 Dec 2026, owner: "link a fail item on a service visit to a coded stock item … I'm not necessarily going with the
  codes you have created so far but I will need that association"; answers: taking off stock = roadmap; operatives see the
  materials (codes + qty, no prices); pricing stays a one-line price per doorset, not from the codes): FAIL ITEM → STOCK
  MATERIALS. Kit defects carry `stock: [{sid, qty}]` (sid = stock RECORD id, so re-coding keeps the link; the current code is
  always shown). Settings › Defect list: each row has Materials (`pickStockList`: search by code / name, grouped by category,
  tick + qty) and a summary line (not behind the PIN). Pin › each fail item card: "Materials (stock codes)" list + Change materials
  (door.stockNeed {'d:<label>': [{sid, qty}]} = this door only; `doorStockFor` falls back to the kit's list). Site › Doors tab ›
  Materials needed (`failMaterials`, `siteMaterialRows`: newest copy per door family, totals per stock item + by door) → PDF
  (listpdf `materialsPdf`, FSCF-LST-03 REV 0, no prices) in the site's Files › Reports. GUIDE_REV 61.
  ROADMAP (owner, 17 Dec 2026): TAKE MATERIALS OFF STOCK when the repair is done (from the door's materials list, logged like
  Used on jobs).
- v0.104.1 (18 Dec 2026, owner review: Home, Schedule, Repairs, My files, Useful links, signs, ladder checks, Business "no
  issues"; drawing service tabs "very good", he may condense them later): pin header check chip shortened (`shortKind`:
  "Fire doors – 6 point check" → "FD – 6 point check", full name in the title); stock list "Most ordered" fold starts closed
  like the others. FINISH-OUT ROADMAP PDF for the owner to print and tick: docs/FSCF-APP-FINISH-ROADMAP.pdf (generator kept in
  the session scratchpad rm/roadmap.py; rebuild by hand when the list changes): A = owner's jobs (Google sign-in with
  step-by-step Google Cloud instructions on page 3, Client ID only, accountant's email, TGD M, Q-Mark certificate, optional
  timesheets.sql, unknown payees, ash lippings price, materials per fail item, own domain Jan 2027, references to confirm);
  B = NEXT BIG ITEM (owner): question Pass / Fail / Action / No action → its materials (stock codes) → quote generated after
  the visit (one-line doorset prices) → take off stock; C = POs, owner-only price list costs, mark invoice sent; D = photo of
  plan → sketch, condense service tabs, stairs / symbols on sketches, mm readings + no-access, reference audit, BM TRADA
  paperwork; E = Gmail / Drive / Calendar / Tasks on the web address, Saturday push, technical library + share target,
  onboarding, portal charts, laptop layout.
- v0.104.2 (18 Dec 2026, owner: check name under the pin name "looks clunky"): the check type chip (#sh-kind, shortKind name +
  down arrow, same pickKind for this pin only) is now the first chip of the pin's sticky jump bar (.chip.sj-kind, copper
  outline); wireSheetJump only handles .chip[data-to]. GUIDE_REV 62.
- v0.104.3 (18 Dec 2026, owner): the jump-bar chip reads "Check type" (works for any check; current name in its title / the
  picker); the pin header's Saved word is hidden (CSS; #saved kept for the save code); .sheet-head title 16 px, small line 12 px.
  GUIDE_REV 63.
- ROADMAP (owner, 18 Dec 2026, ON HOLD: "before you do anything I need to confirm the door types … it will affect pricing as
  well. Just put it on the roadmap"): DOOR TYPE PER PIN → AUTO N/A ON GLAZING QUESTIONS. Pin Info gets a Door type drop-down
  (the FSCF-DT-01 types with small pictures, plus "Not on the sheet"); picking a type also fills Leaf / swing where the type
  makes it clear (owner: yes). Glazing questions are tagged per checklist (FDIS Glazing / Glazing installation sections; others
  by "GLAZING:" / vision panel wording, owner confirms in Settings). Flush type → N/A on glazing questions, only where
  unanswered (same way as naDefaultsFor); a glazed type leaves them Pass / Fail; changing to a glazed type clears only the N/As
  the app filled; note "N/A – Type n has no glazing" (ref FSCF-DT-01, FSCF practice). Side / over panels count as GLAZED unless
  the "Panels solid" option is ticked (owner: normally glazed, give the option). Single-leaf N/As (astragal, selector, flush
  bolts, floor springs): owner undecided, ask again. Do not start until the owner confirms the door types sheet.
- v0.105.0 (18 Dec 2026, owner after a call-out at Meadhill National School: "no option of a callout … I didn't need the question
  list … a tick box option that I could add the tick boxes to … the note section I would leave in"; camera "always opened facing
  me"; "take multiple photographs at a time"; video "great"): (1) CALL-OUT check: DEFAULT_TEMPLATES.callout (base fd, name
  'Call-out', item 'Item', callout: true, no questions) — so it appears in the site's Type of work drop-down (template names are
  work types), Add door (no drawing) / pickKind and the pin's Check type. On a callout pin: section #sj-tasks "Work done"
  (jump chip Work done n/m) = door.tasks [{id, text, done, at, doneAt, doneBy}] typed on the day (Add, Enter), tick = done
  (stamps date/time + Settings inspector; first tick fills Inspected on / by), cross takes it off (confirm); typed items
  remembered in lists.taskSugg (datalist, last 40); every change logged. Inspection, Replacement, Defects, Recommendations, Signs,
  Materials hidden; Photos, Notes (call-out placeholder), Result, History stay. kindOfDoor never swaps a callout door to the exit
  checklists. PDF report: "Work done / Done / When / by" table per door; door logbook: Work done (call-out) table. The items are
  the operative's own record (no reference needed). (2) CAMERA: src/camera.js `wireCamera(input, onFiles)` on the pin Photo,
  fail item Photo and repair sheet Photo: on a top-level page (web address) the app's own camera (getUserMedia facingMode
  environment = BACK camera), shutter as often as wanted, thumbnails, Done saves all, Cancel keeps none; inside the Claude app
  (embedded page, no live camera) the phone's camera app opens (capture="environment", which some Samsung camera apps ignore and
  open the last-used lens) and after each photo a "Take another" toast button reopens it. GUIDE_REV 64.
- v0.106.0 (18 Dec 2026, owner sent the Google OAuth CLIENT ID 454708283851-pjlhji3an6qe0tbo02o2go6sglu0h2tf.apps.googleusercontent.com,
  made with the roadmap PDF page 3 steps; public, no secret): GOOGLE SIGN-IN ON THE WEB ADDRESS. `src/google.js`: OAuth 2.0 token flow
  in a pop-up (accounts.google.com/o/oauth2/v2/auth, response_type token, redirect_uri = location.origin + '/', state fscfg…; the
  pop-up loads the app, `catchReturn` at module load posts the token to the opener and closes; with no opener it saves the token
  and the app's window picks it up via the storage event). Scopes: openid email, gmail.compose, gmail.readonly, drive,
  calendar.events. Token in localStorage 'fscf-google' (this device only, never synced), ~1 hour, no refresh: expired → error code
  'google_signin' "Settings › Google › Sign in with Google". `googleMcp()` = a stand-in for Claude's mcp namespace (listTools,
  describeTool, callTool) answering the calls the app already makes: Google Drive create_file (multipart upload / folder) and
  download_file_content (returns {blob}); Gmail create_draft (MIME with attachments, reply threading via In-Reply-To),
  search_threads, get_thread; Google Calendar create_event. `googleHere()` = top-level page (web address / localhost), so inside
  Claude the connectors are still used. agenda.js connectorStatus and backup.js driveStatus use googleRoute() on the web address
  (reason / status 'google' when not signed in; CONNECT_HELP.google, DRIVE_REASONS.google); driveDownload accepts r.blob.
  Settings › Google panel (#s-google, owner only, web address only): Sign in with Google / Sign in again / Sign out of Google.
  Tested with Playwright against stand-in Google endpoints ($S/gg.cjs); the real Google can't be reached from this container.
  Google Tasks not built yet (the Tasks API scope is not requested). GUIDE_REV 65. The web address gets it only with the next
  build there (Cloudflare seems to rebuild on every push; Netlify hold still on).
- v0.106.1 (18 Dec 2026, owner: "will my save to Google Drive now work as it has not been working"): google.js create_file uses
  Google's resumable upload for files over 4 MB (backup parts are up to 12 MB; the multipart upload is for 5 MB or less).
  On the web address, once signed in with Google, Back up goes straight to Drive › 16 FSCF IRELAND APP BACKUPS (driveStatus
  → googleMcp); not signed in → "Sign in with Google first". Inside the Claude app it still uses the Drive connector, which
  has never uploaded from the owner's phone (reason unknown), so the web address is the way to back up to Drive.
- v0.106.2 (18 Dec 2026, owner: "have I to create an account as I don't have a password set up" → then "I got signed in"): sign-in
  page (renderGate) has "Forgot password? Set a new one" (#gt-forgot → sync.recoverPassword: Supabase /auth/v1/recover with
  redirect_to = location.origin + '/'). The emailed link opens the app with #access_token…&type=recovery: start() takes it
  BEFORE the first render (sync.authLinkFrom / takeAuthLink; Google links with state= are left to google.js; error links → toast),
  then `newPassword()` dialog → PUT /auth/v1/user {password} → whoAmI, sync, render. Tested with a stand-in Supabase ($S/pw.cjs).
  Client guide entry added. GUIDE_REV 66.
- ROADMAP (owner, 18 Dec 2026: "I'll want to create a website very like this app and connected to it"): FSCF IRELAND LTD WEBSITE
  in the app's look (charcoal / copper theme, logo, banner) and connected to it: public pages (services: inspection, remedials,
  replacements, fire stopping; about / accreditations from Company documents; contact / request a quote → arrives in the app),
  customer login = the existing customer portal, same Supabase. Needs his own domain (planned Jan 2027, docs/CHANGE-WEB-ADDRESS.md;
  e.g. fscfireland.ie for the website and app.fscfireland.ie for the app). Not started: ask what pages / content he wants first,
  mock-up before building.
- ROADMAP (owner, 18 Dec 2026: "photos and videos will be huge with me"): ONLINE SPACE USED. Supabase free plan = about 1 GB
  file storage (bucket `media`: photos, videos, files) and 500 MB database; paid plan about $25 / month (check Supabase's
  pricing page when built). Add a "Space used online" line in Settings › Online sync (total of uploaded sizes, `_up` / storage
  list, split photos / videos / files, warning near the limit). Ideas to offer then: keep videos on the device / Google Drive
  instead of syncing them, smaller photo size option, move old finished sites' media to Drive. Owner confirmed Supabase stays
  (Cloudflare = the address, Supabase = sign-in, sync, portal); Netlify no longer needed (keep only if labels printed before
  16 Dec 2026 point to it).
- v0.106.3 (18 Dec 2026, owner: "backup saved on phone not in drive … on laptop it says phone"): backup messages say "this
  device" (not phone). "Not uploaded to Google Drive" dialog shows a Reason code; on the web address with no Google sign-in
  (reason 'google') it has one button "Sign in with Google and back up" (googleSignIn from the tap, then backs up); elsewhere
  "Send to Google Drive" (share sheet) or Save a backup file. On the Google route a 404 / 403 on the backup folder (signed in
  with an account that can't see 16 FSCF IRELAND APP BACKUPS, owned by f.s.c.f.ireland@gmail.com) now stops with "pick
  f.s.c.f.ireland@gmail.com" instead of making a new folder in the wrong Drive; the success toast names the Google account.
  gfetch errors carry `status`. Claude-app reason still unknown until the owner reads the reason code.
- 18 Dec 2026: owner confirmed Drive backups now WORK on both the web address and the Claude app (after v0.106.3).
- v0.106.4 (18 Dec 2026, owner: wording should not say it backs up daily by itself, "you choose the wording"): Settings › Backup
  tick "Try to back up to Google Drive once a day by itself" + note: only while the app is open and Drive can be reached; on the
  web address only while signed in to Google (about an hour), so most days tap Backup on Home; watch the button colour. Same in
  the "Back up automatically?" question and the GUIDE Backup button entry. GUIDE_REV 67 (text only).
- TIMESHEETS DIFFER between the Claude app and the web address (owner asked 18 Dec 2026): (1) the Claude app can't reach
  Supabase, so its sign-ins stay on that phone; (2) whoAmINow() = signed-in email on the web address but Settings inspector name
  in the Claude app, so the same person shows as two people. Offered: treat the owner's inspector name and sign-in email as one.
  Owner (18 Dec 2026): "no", don't build the name merge; he will Save backup file in the Claude app and Restore from file on the
  web address.
- v0.106.5 (18 Dec 2026, owner: "same issue as google drive back up when tapping save back up file"): Settings › Save backup file
  now shows a "Backup file saved" box: file name + size, it is in this device's Downloads (phone: My Files › Downloads), this
  button does not go to Google Drive, and how to open it (Settings › Restore from file(s), pick it from Downloads).
- v0.106.6 (18 Dec 2026, owner: "get rid of the additional back up save button if not needed"): Settings › Backup has no "Save
  backup file" button any more (Back up everything to Google Drive + Restore from file(s) only). A backup file can still be saved
  from the "Not uploaded to Google Drive" box when Drive fails. Advice given: do timesheets on the web address (added to the phone's
  Home screen) so they sync; the Claude app never syncs. GUIDE_REV 68 (text only).
- v0.106.7 (18 Dec 2026, owner: backed up and restored but timesheets "did not show", no Person drop-down on the web address):
  a backup split into parts carried the settings rows (timesheet times, stock, lists…) and quotes in PART 1 ONLY, so restoring a
  later part alone brought no times. splitBackup now puts settings + quotes in every part (merge makes repeats harmless).
  Restore toast says how many timesheet times were added (restoreBackup.times) and to pick the name in the Person box.
  Tested: restore on a second device adds the rows. Exact cause on the owner's devices not confirmed (asked which file he picked).
- v0.106.8 (18 Dec 2026, owner: top band "blurred" on the laptop): the theme picture (756 px) was stretched by cover on wide
  screens. At 700 px and wider `.bar.themed` draws it at 504 px wide at the right, faded into the charcoal by a gradient (styles.css
  block v0.106.8). Phones unchanged.
- v0.107.0 (18 Dec 2026, owner: "a PO … stand alone … or connected to an order of materials, always sequential and always
  recorded in Drive … supplier, value, free text, quote association … traced back to a product, supplier or job number"):
  PURCHASE ORDERS. `src/po.js` (PO_STATUS draft / approved / sent / part / delivered / invoiced / closed / cancelled; PO_TYPES
  materials / subcon / hire / service / other; poRef FSCF-PO-0001; nextPoNo = max(lists.poStart, highest + 1); poPdf FSCF-PUR-01;
  poRegisterPdf FSCF-PUR-02). Settings rows kind 'po' (sync per record). main.js views `pos` (list, search over poWords, filter
  chips, clash banner + "Give it the next number", "not in Drive yet" + Send to Drive, Register PDF, Numbering with lists.poStart
  editable only before the first number) and `po` (draft: supplier = stock supplier / payee (subcontractor) / typed, type, job
  number, site, our quote / invoice ref, supplier's quote, required by, deliver to, description, item lines from the stock list
  (codes + supplier price) or typed, agreed value, notes, attached files; Approve and number → number given at approval (no gaps),
  PDF in My files › Purchase orders + Drive folder PURCHASE ORDERS › PURCHASE ORDERS FROM THE APP (FSCF-PO) 16B_1VLETqYDXiz2n4cC9xq1lfunMAbje;
  approved: Open PDF, Email to supplier (Gmail draft with PDF), Book in a delivery (stockDel rows with poId / poRef, stock goes
  up), Supplier invoice (amount ex VAT, attach; invoiced when it reaches the value), Status, Copy to a new draft, Cancel (never
  deleted; CANCELLED copy to Drive), history log). Approved POs not in Drive are retried 15 s after opening (posToDrive). Entry:
  Business tab card #bh-pos, Stock list button #st-pos, stock item dialog fold "Purchase orders" (New PO for this item), supplier
  dialog fold (New PO to this supplier), Reorder list "Make a PO" per supplier (laterPo waits 400 ms so the page behind redraws
  first). Owner only (isOperative guard, priced()). The owner's old Drive sheet FSCF PURCHASE ORDER LOG (Sent POs reached #30,
  mixed formats) is not changed. Owner (18 Dec 2026): "start afresh for 2027" = numbering starts at FSCF-PO-0001 (default, lists.poStart unset). Owner: keep the old log sheet separate (app POs are NOT added to it). GUIDE_REV 69.
- v0.107.1 (19 Dec 2026, owner picked "link POs to Suppliers & subcontractors"): spend page (renderSpend) — an opened payee lists
  its approved, not-cancelled POs for the chosen year (po.payeeId = payee id, or the first word of the supplier name matches the
  payee name's first word, ignoring ltd / limited / the / and): count, ordered € ex VAT, invoiced on the POs € ex VAT, still to
  invoice / over by; tap a PO to open it (poMiniList / wirePoMini). GUIDE_REV 70 (text only).
- ROADMAP (owner, 19 Dec 2026): TAKE MATERIALS OFF STOCK when a repair is done — owner wants it but "what's reported isn't always
  what's physically needed": so never automatic; on ticking the repair done, show the materials with their quantities ticked and
  editable (change qty, untick, add another item) and a Skip button, then take off only what is confirmed (logged like Used on jobs, Undo).
- v0.107.2 (20 Dec 2026, owner: sign logo "rounder on the corners like all the tabs and blocks"): signs.js `roundLogo` clips the
  banner logo to rounded corners (radius 16 % of its height, canvas, cached) before it goes on every sign PDF; every sign got a
  revs line (20/12/2026).
- v0.107.3 (20 Dec 2026, owner: "the product must be first … details first then manufacturer second and CF number last"):
  stock item names reordered as "<details> – <maker / product line> – <CF number>" (e.g. "Intumescent 20x4 fire & smoke, brown,
  2.1m – Pyroplex", "… – Exitex – CF5607"). stock-seed.js seed names changed + NAME_ORDER [code, old, new] (96 items); main.js
  `stockNameOrder` (after seedRoundtower, once per device, flag nameOrder1, owner only) renames an item only while its name is
  still the old seeded one. RULE for new stock items: same order. Delivery docket photo (bookDelivery #dl-cam) now uses
  wireCamera (back camera, several pages, Done).
- v0.107.4 (21 Dec 2026, owner): DOOR CATEGORIES in capitals: db.beforePut('doors') uppercases d.category (catUp); one-off
  sweep (flag catCaps1) uppercases / de-duplicates lists.categories, re-saves doors and adds categories used on doors to the
  list; Settings › Door categories = chips (.cat-list / .cat-row, cross removes) + New category box + Add category (Enter
  adds, duplicates refused); a category made on a pin ("New category") is saved in capitals and joins the list. Settings ›
  Company logo: banner preview has rounded corners (CSS; sign PDFs already round it, roundLogo in signs.js; report PDFs not).
  GUIDE_REV 71 (text only). __qa.kindIds added.
  SERVICE QUESTIONS EXCEL for the owner to fill in: docs/FSCF SERVICE QUESTIONS AND MATERIALS.xlsx (305 questions over 14
  checklists, 380 fail items, 156 materials from the stock seeds). Sheets: HOW TO FILL IN, QUESTIONS (checklist, Q no., question
  id (grey, for matching back), question, linked fail item, remedial, MATERIALS WHEN THE ANSWER IS drop-down FAIL / ACTION
  REQUIRED / FAIL OR ACTION REQUIRED / PASS / NO ACTION / NEVER, Material 1–4 drop-down "CODE – item" from MATERIALS (warning
  only, so new items can be typed) + Qty, OPERATIVE CAN CHANGE, NOTES), FAIL ITEMS (one block per different defect list),
  GENERAL NOTES, MATERIALS (owner can add rows; pick name fills by formula). Rebuild: docs/tools/questions-dump.cjs (needs
  ?qa=1 server) → kits.json, questions-mats.mjs → mats.json, questions-xlsx.py <dir> <out>. When the owner returns it: map rows
  by QUESTION ID / fail item label, store materials on the kit questions (like kit defects `stock: [{sid, qty}]`, sid = stock
  record id found by FSCF code) and the trigger answer; work through his notes (roadmap section B).
  ROADMAP PDF regenerated: docs/FSCF-APP-FINISH-ROADMAP.pdf (generator docs/tools/roadmap.py; Google how-to page dropped, done).
  Defect list: owner unsure how to use it; explained in chat (may later be filled from the Excel).
- v0.107.5 (21 Dec 2026, owner: "download all technical docs, add to app and Drive folders where needed"): gov.ie (assets.gov.ie /
  www.gov.ie) now allowed in this environment; it needs a browser User-Agent with curl (CloudFront 403 otherwise). Downloaded the
  current TGDs missing from Drive and uploaded them to Drive › 07 TECHNICAL REFERENCE › TECHNICAL GUIDANCE DOCUMENTS (GOV.IE,
  CURRENT EDITIONS) (folder 1RAZS7Lheq5zCxH8lnr8zKZIoyef8KNBP): TGD M 2022 + flowchart, D 2013, E 2014, K 2014 + stairs
  supplement, C 2023 amendments, B Vol 2 supplementary guidance 2017. LIB_DOCS (techlib.js) lists them (sections B, C, D, E, K, M);
  TGD M 2010 (real file 1hjj_…, in PART M folder) marked previous edition; the 92-byte TGD M placeholders are not used. The owner
  pulls them in with My files › Technical guidance › Get all from Google Drive. TGD M 2022 can now be used to confirm the Part M
  numbers (door types sheet note 4, clear opening CO_REF): not done yet.
  OLDER EDITIONS (owner: "upload past documents too … older versions … relevant folders"): 42 superseded TGDs (A 1991/1997, B 1991/
  1997/2006/2006 reprint, C 1991/1997 ×2, D 1991/1997/2000, E 1991/1997, F 1991/1997/2002/2009, G 1991/1997/2008 ×2, H 1991/1997/2010,
  J 1991/1997, K 1991/1997, L 1991–2021 (11), M 1991/1997) in Drive › … › TGD OLDER EDITIONS (SUPERSEDED) (19NO1bhMKRJu1TZv8Gl2OrJRoAsnF59WT)
  › TGD x – OLDER EDITIONS. techlib.js LIB_OLD lists them; each TGD section has an "Older editions" fold (Save to app one at a time;
  never in Get all). NOT uploaded: Part M 2010 Building Control Officer workshop notes (8.7 MB, over the Drive connector's limit).
  Skipped as already in Drive / current: TGD M 2010, H 2016, Part L acceptable construction details and heating guides.
- v0.107.6 (21 Dec 2026, owner: "check the Part M numbers against TGD M 2022"): read TGD M 2022 (gov.ie). CONFIRMED as printed: Table 3
  (800 straight on / right angles to a route ≥ 1500 mm, 825 for ≥ 1200 mm, 1000 external + entrance lobby doors of buildings used by the
  general public, 1000 changing places), 2.2.4 / 2.3.3.2 existing buildings ≥ 750, 3.2.2 dwelling entrance 800, Table 5 (775 with 1050
  corridor or 900 head on; 800 with 900), 3.3.2.1 rooms reached only by steps 750; effective clear width per Diagram 10 / 35. clearop.js
  CO_REF and why-texts now cite these (no "to be confirmed"); export.js production list says "(TGD M 2022)". Vision panels (1.2.4, 1.3.3.2,
  Diagram 10): leaves AND side panels wider than 450 mm, towards the leading edge, zone 500–1500 mm, opaque parts ≤ 350 mm of height
  (Diagram 10 example 800–1150), glass at top and bottom of the zone; "where possible, unless security or privacy". Corrected the door types
  note (old note said "across an access route" and quoted UK ADM). Small panels 900–1900 leave 400 mm (500–900) unglazed → do not meet the
  guidance (note says so). FSCF-DT-01 REV 6. Note: TGD M Diagram 36 (dwelling WC) refers to "Table 4" for the door width; Table 4 is the
  auditorium table, so it seems to mean Table 5 (the app uses Table 5).

- v0.108.0 (21 Dec 2026, owner: "onboarding programme built for FSCF into the business section behind the lock"): ONBOARDING.
  `src/onboard.js` = ONB_STAGES (Week 1 Day 1–5, Safety induction (3.2 items (a)–(v)), Weeks 2–13, Month 3, Months 4–5,
  Month 6) built from the owner's own Fire Door Inspector Onboarding Programme (Drive 1gx2DR1-3Umx9axP0GIAzlDAp3CvMUbzB,
  written by him for his former employer: company and its systems replaced with FSCF Ireland Ltd and this app; the other
  firm is never named), 3.2 H&S INDUCTION.DOCX (1skam_N8ZkIbDyho8KsdV_StXDvaYpKMJ) and 4.1 INFORMATION AND TRAINING
  INDUCTION ON SITE.DOC (11xdQU4GF-KZSxNTRAW6ji2_lgiopebGs). Every item has its ref ("FSCF onboarding programme, Week 1,
  Day 2" etc.); law refs checked on the Irish Statute Book 21 Dec 2026: SHWW Act 2005 s.9 / s.10 / s.20, Gen App Regs 2007
  Part 2 Ch 3 Regs 62–67 (PPE). BS 8214:2016 in his programme updated to the 2026 edition (noted on the item). Due dates from
  the start date (Week 1 = working days, weekend skipped; weeks 2–13 = +7 days each; Month 3 = +90, Months 4–5 = +120,
  Month 6 = +182). Settings rows kind 'onboard' (id onb-<uid>: name, role, start, trainer, phone, email, status active /
  done / left, ticks {itemId: {d done|na, at, by, note}}, ind {safePass, safePassExp, cscs, mh, aw, nok, nokPhone, medTold
  (yes/no only: no medical details kept), decl}, stageNotes, kpi, fb, idp, sigs {ind, w1, m3, m6: {starter, trainer}},
  fileId, docCtl). Views `onboard` (list, New starter, Blank programme PDF) and `onboarder` (one person: progress bar,
  folds per stage, tick box = done today by the trainer, tap words = date / N/A / note, All done, Notes, Cards &
  declarations, Review feedback & IDP, Sign off = starter + trainer signatures → record PDF; signing Month 6 = completed).
  Business tab card #bh-onboard inside the priced() block (behind the PIN); both views show a Locked panel without the PIN
  and "For the owner only" to operatives. onbPdf → My files › Onboarding (replaced on each new PDF). doccontrol FSCF-HR-01
  REV 0. Only one programme (fire door inspector); the owner's programme mentions a "Fire Door Maintenance Carpenter
  Onboarding" that was not found in Drive (ask him for it to add a carpenter / installer programme). GUIDE_REV 72.
- v0.108.1 (21 Dec 2026, owner: "use what I have for now and I'll look into getting copies" of I.S. 3217:2023 / I.S. 3218:2024,
  both paid NSAI standards): fire alarm (`alarm`) and emergency lighting (`emlight`) kit questions and fail-item remedials cite
  clauses of the 2013 editions in his Drive (I.S.3217-2013.PDF 1kqpiRNr0cYpiLM7hM4YHSV3hjGigenr4, I.S.3218-2013.PDF
  1boArnlP3_Ax4BdhcnnYhECkWszUzrGdv; both copies are licensed to his former employer, only clause numbers are used): EM 16.2.2–16.2.5
  inspection / testing, 9.3 test facility, 8.5 siting, 8.6 exit signs, 8.7, 8.9, 12.1 rated duration, 14 logbook, Annex D; FA 9.2.2.3
  daily, 9.2.2.5.1 servicing / testing, 9.1.1.5 obstruction, 9.1.2.2 logbook, 6.12.8 zone indication / zone chart, 9.2.4, 9.2.5. EM
  "Full-duration test passed (3 hours)" now "for the rated duration, 1 h or 3 h". kit.standard = 'I.S. 3217:2013' / 'I.S. 3218:2013'.
  Saved kit copies updated once (flag isRefs1, only where the text is still the old built-in one). RAMS fire alarm / emergency
  lighting templates and SYMBOL_REF give the 2013 editions; doccontrol revs on FSCF-RAMS-T08–T11. TO DO when the owner gets
  I.S. 3217:2023 / I.S. 3218:2024: re-check every clause and change the editions. tests/screen-check.cjs: PINKIND=<kit> puts the demo
  pin on that check and saves an extra "-insp" picture of its question list.
- v0.108.2 (21 Dec 2026, owner pasted an Exitex technical note: "create this technical note into a PDF for my technical folder"):
  FSCF-TN-01 "Exitex products: certification and use limits" (Kiwa PAR/24778/01, Certifire CF 5785 / CF5607, CFR1707121; the
  owner's own wording) made as a PDF (generator docs/tools/technote-tn01.py, reportlab, banner + control line FSCF-TN-01 · REV 0)
  and uploaded to Drive › 07 TECHNICAL REFERENCE › FSCF TECHNICAL NOTES (folder 1QOmRW2L9RmfGd-Ug6gBnzt2j2b7pUlk4, file
  1xvWmQ-_bI9BK4j8qXmkZsUQj2NkQlJPQ). techlib.js OTHER_SECS 'TN' FSCF technical notes (products and certification) + LIB_DOCS entry;
  tgdGuess "FSCF TN n" / "technical note" → TN; doccontrol 'tn-01' FSCF-TN-01 REV 0. Later notes: FSCF-TN-02… same way.
- v0.108.3 (21 Dec 2026, owner: tool / stock photos taken on the phone earlier did not show on the web address, today's did):
  SYNC BUG FIXED. Pull only asked for rows with updated_at > this device's mark, and a record keeps its own change time, so a
  record pushed late (made before another device's last sync) was never pulled there. sync.js `catchUp` (every sync, after pull):
  lists id + updated_at of every row per store (Range 1000 a page, no data), fetches (id=in., 40 at a time) the ones this device
  lacks or holds older, and applies them with `applyRow` (the pull's old per-row logic). Tested with a stand-in Supabase
  ($S/cu.cjs: old file + tool row below the mark arrive with the photo blob). __qa.sync added.
- 21 Dec 2026 SERVICE QUESTIONS EXCEL REV 2 (owner uploaded rev 1 with BS 8214:2016 + 4 BS 8214:2026 rows filled: "extrapolate
  from similar questions … just doors"): docs/FSCF SERVICE QUESTIONS AND MATERIALS rev 2.xlsx (script docs/tools/questions-fill-rev2.py
  <rev1> <out>). His 29 rows unchanged; 233 door rows filled by topic: COPPER = copied from his row (note names it, e.g. bs16-7),
  BLUE = Claude's suggestion with no row of his behind it (panic / EN 179 devices, electrical items, kick plates, bolts, floor springs,
  hold-open, architrave, astragal / edge protector, rust, rating mismatch, sliding / power doors, manifestation) – owner to check.
  Non-door checklists not filled. His rules for the app (when built): materials are CATEGORY drop-downs with quantities (seals incl.
  batwing / twin flipper + "routing required" with qty; drop seals face fix / routed + length + fir tree; closers all types + wrap
  sheet for concealed; hinges qty + manufacturer + routing; lock wrap graphite / sodium silicate; hinges / handles / locks / closers
  each own drop-down; glazing beads / tape / pins / hardwood liners > 640 kg/m³ with m² + rating 30/0 30/30 60/0 60/60 and a
  1100 mm-above-floor note to check insulation guidance; all timber hardwood > 640 kg/m³); closer row with nothing picked → report
  says "closer adjustment, confirmed when repairs are carried out"; "flag for discussion with client" (wedged, letter plate, ATG,
  evidence) and "straight to replacement" (matching pair, no identification) are outcomes, not materials; opening force → "door
  adjust, check with force gauge"; signage = signage drop-down only. openpyxl drops the x14 materials drop-down: the script re-adds it.
  REV 3 (same day, owner: "is the HSE 6 point check on there … make my text legible … most logical material codes and the wording in
  brackets … how it would look on the app"): docs/FSCF SERVICE QUESTIONS AND MATERIALS rev 3.xlsx (script docs/tools/questions-fill-rev3.py,
  replaces rev 2). His rows GREEN (wording tidied), copied rows COPPER, suggestions BLUE; material cells = "CODE – stock item (his wording)"
  (e.g. SEA-013 hinge pads ×3, TIM-003 wedges, TIM-008 3 mm hardwood strip as packers, FIX-003 fixings, DRP-004 drop seal, SEA-001 seals ×3,
  SEA-014 batwing, SEA-015 flipper, CLS-001 closer, SEA-011 intumescent sheet as lock wrap / closer wrap (no lock wraps in stock), HNG-004
  hinges ×3, HDL-004, LCK-003, FST-002 mastic, BLD-006 mineral wool, SGN- signs, PAN- panic); outcomes (flag / replacement / force gauge)
  in words; column R = preview of the app's fail view in capitals. fd6-1 (fire register) = NEVER.
  REV 5 (21 Dec 2026, from his rev 4 GENERAL NOTES; replaces rev 3; script docs/tools/questions-fill-rev5.py <rev4> <out>):
  GENERAL NOTES column D = his note tidied + what was done. New codes (BLUE on MATERIALS, supplier "To choose"): GLAZ30/0, 30/30,
  60/0, 60/60 (fire glass per m²), SEA-030/031 glazing tape, SEA-032/033 lock kit graphite / sodium silicate, TIM-016 bead, -017
  liner, -018 dowel, -019 architrave, FIX-018 pins, drop seals renumbered (owner, 21 Dec 2026): DRPFF-001 generic face fixed, DRPR-002 generic routed, then the number = size slot (003 = 330, 004 = 430 / 426 routed … 013 = 1330, 014 = 1430 routed only): face fixed Concealex Facefix 1.50.0010 DRPFF330-003 … DRPFF1330-013; routed in three families with the same numbers: DRPR12 (A8100 12x20, 1.50.0031), DRPRS (A8100 Superior 14x22, 1.50.0005, like the Lorient seal), DRPR15 (Concealex 15x28, 1.50.0060), e.g. DRPR15-926-009 (Exitex catalogue FIA-2607-R1 pp.18–20; no 935mm), DRPFT-008 fir tree, HDL-009 flush bolt, HDL-010 astragal, PLT-008 edge protector, PAN-005 push pad, SGN-011 fire exit sign,
  SGN-012 manifestation, TLS-015 water-based degreaser, TLS-016 paper towels. Stock drop seals re-coded (AMBER): DRP-002 → DRPFF430-004, DRP-003 → DRPFF530-005, DRP-004 → DRPFF830-008, DRP-005 → DRPFF930-009, Norseal DRP-007 → DRPFFN900-009, DRP-008 → DRPFFN800-008 (owner to confirm). EN 179 hardware rows: push pad +
  thumbturn with size choice (LCK-007 70 / LCK-009 80 / LCK-012 45/45T). EN 1125 rows: SGN-004 push bar to open + SGN-003 fire
  exit keep clear, qty each. Owner: fire door MAINTENANCE (clean hinges, oil keeper) = €8.50 per doorset, double doors the same,
  consumables TLS-015 + TLS-016 → to go on IRON_MAINT in the app when the materials are built (not done yet). Not in the app yet.
  DROP SEALS IN THE APP (owner, 21 Dec 2026, codes approved): when the materials are added to the app stock, every Exitex drop seal (DRPFF-001, DRPR-002, DRPFF330-003…1330-013, DRPR12 / DRPRS / DRPR15 -<len>-003…014) gets supplierId = Exitex Ltd (supplier 1) and supplier2Id = Proline Architectural Hardware (supplier 2: Norseal is the other option, owner); DRPRS rows carry the note 'Lorient-type superior seal: Exitex supplier 1; the other option is Norseal from Proline (supplier 2)'. Stock DRP-002…005 / 007 / 008 re-coded as on the Excel (keep the record ids so links hold). All codes in the materials drop-down (Excel list MATERIALS!A2:A600; app: the drop seal category lists every code).
- v0.109.0 (21 Dec 2026, owner: "create it in the app and I'll have a play around"): MATERIALS PER QUESTION from the service
  questions Excel rev 5. `src/qmats.js` is BUILT by docs/tools/qmats-build.py <xlsx> src/qmats.js (do not hand-edit): QM_Q
  {question id: [[code | null, wording, qty (0 = to set)]]} (only rows with "FAIL"; null code = outcome, e.g. Flag for
  discussion with client / Straight to replacement / Routing required), QM_STOCK = the BLUE new codes [code, item, cat, unit,
  sup1, sup2, note], QM_RECODE = AMBER drop seals old → new. `seedQMats` (after stockNameOrder, flag qmats1, owner only, waits for
  a signed-in device's first sync): re-codes stock records in place (note "Code changed from …"), adds new codes at qty 0
  (ids stock-seed-<code>, "/" → "s"), Exitex drop seals supplier 1 Exitex Ltd, supplier 2 Proline (Lorient note on DRPRS).
  Pin: a question answered Fail with materials shows `.q-mats` under it (fillQMats in drawSheet): each line = drop-down of every
  stock item in the same category (all 55 drop seals etc.) + qty box + ×, the Excel wording under it, outcomes as "→ …", glazing
  lines add the 1100 mm note (FSCF practice, source to be confirmed), "+ Add a material…" (whole stock list by category),
  Standard list (puts the Excel list back). Saved per door in door.stockNeed['q:<question id>'] = [{sid, code, qty, w}].
  siteMaterialRows / Materials needed (Doors tab) add failed questions' materials; qty 0 shows "Qty to confirm"; a code not in the
  stock list yet shows "<code> (not in the stock list yet)". Not yet: owner editing a question's standard list in Settings (change
  the Excel and rebuild qmats.js), taking materials off stock, €8.50 maintenance on IRON_MAINT. GUIDE_REV 73.
- v0.109.1 (21 Dec 2026, owner: "reduce the check to FD on all door checks … not 2 places to add materials … a failed or action
  required answer should bring up its materials automatically with quantities … defects and materials very text heavy"):
  (1) `kindName(k)` = shortKind(kitOf(k).name) on every shown check name (plan card chip, add-mode chip, pickKind lists, check
  selects, site card work type, Type of work drop-down, toasts); stored names / workType matching unchanged. (2) Pin › "Fail items
  & materials" (#sj-defs, jump chip Fail items) = the ONE place for materials: each defect card shows "Q n" + label, then the
  materials box (`.q-mats` data-key: 'q:<fromQ>' when the question has Excel materials, else 'd:<label>' from the defect list),
  Photo / Gallery, and a closed fold "Remedial work, ART (& prices)" holding remedial, ART, qty and the price-list products
  (products hidden unless priced()). A failed question with materials but no linked defect gets its own small card
  (.defect-q). The question list no longer shows materials; drawQuestions redraws the fail items when the failed set changes
  (qfSig). fillQMats works on any data-key; the per-line Excel wording is now only the row's title (tooltip). The old Materials
  section (#sj-mats, price-list items) is "Priced products (owner)", hidden unless priced(). Materials needed no longer counts
  a defect's 'd:' list when its question's 'q:' list is used. GUIDE_REV 74 ('Defects' entry → 'Fail items & materials').
- v0.109.2 (21 Dec 2026, owner: "multiple drawings from a service … 5 floors … only need 1 end of service report and 1 pic of
  the declaration … but several services in a building or January 5 floors then again February and April, each needing its own
  report and declaration"): End service (`closeService`) lists the site's other LIVE drawings of the same visit
  (`visitSiblings`: same collection = service month, same trade (tradeOf), same RAMS when both have one), all ticked
  (`.co-group`, untick to end one separately later). One set of questions, one declaration photo, one PDF + Excel for the ticked
  drawings (doors of all of them, dates from all their sessions); every key gets a closeout with the same reportFileId and
  `group: [keys]`; drafts removed and sessions ended for all. Reopen on any drawing of a group reopens the whole group. Another
  collection (February…) or trade is never pulled in. Tested ($S/qmt/co.cjs). FSCF-REP-01 revs line. GUIDE_REV 75.
- v0.110.0 (22 Dec 2026, owner after trials 1–4 of mock-up "Fail to materials", artifacts GyVzHbyTha4agqWMCSjP9D / PCDz73vzHbS8nGRsxf3y7X /
  XXroCLwRLYecB8pg9uaGnN / Pcm7My6yKkbiTatXG6ybav (separate, not the app): "run with this across all check types, doors only for now;
  all other inspections will follow the same style"): door checks (kit base 'fd', not call-out; `qmInline`) show the materials box
  (`.q-mats.q-mats-in`, key 'q:<qid>') right UNDER a question answered Fail / Action required (same 'fail' value); the Fail items
  section keeps label / photo / remedial / ART but no materials on door checks (other trades unchanged, still there). fillQMats:
  fold head (MATERIALS n; folded set window.__qmShut per door+key); stock line = drop-down of the same group + wording + standard
  (`src/matstd.js` matStandard / matStdText: EN 1935 (BS 8214:2026 10.3), EN 1154 (10.5), EN 12209 (10.4), EN 179 / 1125 (DHF guide),
  seals tested to I.S. EN 1634-1/-3 + CF no., glass I.S. EN 13501-2; ok:false = FSCF practice, source to be confirmed for EN 1303
  cylinders, EN 1906 levers, EN 12051 bolts, I.S. EN ISO 7010 signs, drop seals EN 1634-3, 640 kg/m³ hardwood — owner: NO "source to
  be confirmed" and no "BM TRADA" text in the materials list, so the flag is kept in code only) + − / + quantity (empty QTY box = not
  counted, no "?" anywhere); Add a material = group drop-down (question's own groups first, "Other groups"; a signs-only question
  offers Signage only) then item drop-down; "+ Item with no stock code" ({free, qty}); Routing required = {out, route:true, qty}
  labour ("rate to set" until pricing is done); qmDefault never adds FIX- (screws) codes. `#door-mats` "Materials for this door"
  under the questions (`drawDoorMats`, a hoisted function; `doorMatRows`): counted items added up, no-code items, routing, and
  IRONMONGERY maintenance on every door (tick #f-iron moved here from Fail items; IRON_PRICE €8.50 ex VAT per doorset, double
  doors the same, owner 21 Dec 2026; incl. TLS-015 / TLS-016), prices + total only with priced(). Site Materials needed counts only
  lines with a quantity and adds no-code items, routing (labour) and MAINT per door with answers. The pin's "Edit questions" button
  is gone (Settings has it); it shows only as "Set up" when a check has no questions. Copies (duplicate / copy to drawing / copy
  pins) already clone checks + stockNeed + ironMaint. NOT yet in quotes / door totals (pricing session to come: routing rate,
  maintenance line on quotes). GUIDE_REV 76 (new entry Materials for this door).
- v0.110.1 (22 Dec 2026, owner: "reduce the amount of scrolling and duplicating … photos don't have to be specific to the fail
  item … the ART I need to keep"): door checks (qmInline) show an ART drop-down (`.q-art-sel`, BM TRADA repair, artSelectHtml of
  the question's defect) under a failed question, above its materials; picking it sets defect.art + remedial (same as before).
  The Fail items section on door pins is now "Other defects" (heading + jump chip): it lists only defects NOT from a failed
  question (typed with Add defect), no per-defect Photo / Gallery there (photos go in Photos & videos). Defect records are still
  made from failed questions (syncChecks) so reports, repairs, quotes, logbook and portal are unchanged. Other trades unchanged.
  GUIDE_REV 77 (text only).
- v0.110.2 (22 Dec 2026, owner: "a drop-down … pick a few … keep the 2026 codes … remove the BM TRADA name for now, until I can
  see what the story is" — he is not on the scheme): (1) REPAIR TECHNIQUES = one list per door (`#door-arts`, `drawDoorArts`) under
  the questions on door checks: picked ART options in door.arts ['no|option'], cross takes one off, "+ Add a repair technique…"
  select (ARTs suggested by the failed questions first, suggestArt). The per-question ART drop-down of v0.110.1 is gone. door.arts
  feeds remedialItems (key 'r:<no|opt>', repair sheet / pricing), the PDF report ("Repair technique / Work" table under the
  defects) and the door logbook. arts.js artName(k). Other defects keep their own folded ART select ("Repair technique (ART)").
  (2) NO "BM TRADA" ON SCREEN / IN PDFs / EXCEL: caps.js noBm() inside ltd() strips the name everywhere text passes (incl. saved
  data); "BM TRADA (Q-Mark)" → "Q-Mark". ART / DCS 058 numbers and "Q-Mark" wording stay (owner: keep the 2026 codes). Source
  comments and Drive file names unchanged. To undo: remove noBm from ltd. GUIDE_REV 78 (new entry Repair techniques).
- v0.110.3 (22 Dec 2026, roadmap 19 Dec 2026, owner: "keep going with all other roadmap jobs"): MATERIALS OFF STOCK WHEN A
  REPAIR IS DONE, never automatic. `offerStockOff(doorId, {force})` + `doorStockRows` in main.js: the door's counted stock
  materials (doorMatRows sids + defect 'd:' lists via doorStockFor) listed ticked with qty boxes, "Add another item", Skip /
  Take off stock. Asked on the FIRST repair tick of a door (repair sheet .rs-tick and Repairs tab .rep-tick) while door.stockOff
  is unset; Skip stores stockOff {skipped}; taking stores stockOff {at, by, uses: [stockUse ids]}. Repair sheet button
  #rs-stock "Materials off stock" (✓ once done) re-opens it any time. Rows = settings kind 'stockUse' with doorId, door (pin
  number 001), note 'Repair done', fromStock (Undo in Used on jobs puts the quantity back); quantity floors at 0. GUIDE_REV 79 (text).
- v0.110.4 (22 Dec 2026, roadmap 18 Dec 2026): SPACE USED ONLINE. Settings › Online sync (signed-in owner) `#sy-space` /
  `drawSpace` / `onlineSpace` in main.js: adds up every Blob in this device's synced records (photos split photos / videos by
  isVideo, files, plans = drawings, other) against ONLINE_LIMIT 1 GB (Supabase free plan file storage, their pricing page),
  bar + split + "nearly full" advice at 80 %. An estimate from the device after syncing (blobs of deleted records are not
  counted). __qa.space() for tests. GUIDE_REV 80 (text).
- v0.110.5 (22 Dec 2026, owner's yes-list "mark invoice sent in the app"): Business › Not sent yet (WIP) rows have Mark sent
  (`setSent` in main.js): workbook invoices → settings bizMarks[sheet] {status 'UP', sentOn, wasStatus} (Excel not changed);
  app invoices → quote status 'UP', sentOn, wasStatus. Then counted as invoiced / owed; the unpaid row shows "sent <date>" and
  a Not sent button (undo: workbook mark removed, app doc back to wasStatus). business.js ledger carries sentOn. GUIDE_REV 81.
- v0.111.0 (22 Dec 2026, owner: "Door types are ok" = FSCF-DT-01 sheet confirmed → roadmap 18 Dec 2026 DOOR TYPE PER PIN built):
  doortypes.js typeByNo / typeCaption / typePanels / typeGlazed(t, panelsSolid) / typeLeaf(t, cur) / typeSvg(t, h) (small elevation
  picture, CSS .dt-svg). Pin Info "Door style (type no., FSCF-DT-01)" button #f-dtype (door checks only: kit base fd, not exit kits
  fdexit / fdpanic / fdemerg, not call-out; typeKit) → pickDoorType dialog (tiles with pictures, types 1–28, Not on the sheet 'x',
  Not set ''; pickOnTap) → door.dtype; tick #f-dsolid "Side / over panels are solid" (door.panelsSolid, only for types with panels).
  Leaf / swing filled where the type makes it clear (DASD, DADD EP, DADD UP, SADD EP); handed types (SASD, SADD BL) keep a matching
  hand, else blank it + toast "Pick the hand". GLAZING N/A: glazeNa in naDefaultsFor (so beforePut + the sheet's queue): glazing
  questions = isGlazQ (text has glaz / glass / vision panel, not break-glass); flush type → unanswered ones 'na' with autoNa 'dtype'
  and the note "N/A – Type n has no glazing (FSCF-DT-01)"; glazed / no type → only autoNa 'dtype' N/As cleared; tapping an app N/A
  off stores autoNa 'off' (not refilled); a hand answer drops the mark; All pass / All fail skip app N/As. Report + logbook row
  "Door style (FSCF-DT-01)". Single-leaf N/As (astragal, flush bolts…) NOT done: owner undecided. Pricing per type: later.
  GUIDE_REV 82.
- v0.111.1 (22 Dec 2026, owner: astragal / flush bolts / selector "shouldn't be included on a single door"): glazeNa also answers
  pair-only questions N/A on single-leaf types (t.leaves.length 1): isPairQ = astragal | selector | flush bolt | "BOLT:" (FDIS 18)
  | double doors | pairs | matching pair (bs16-6, bs26-7, fd29-11, fdis-62–64, fdis-71–73); note "N/A – Type n is a single leaf
  (FSCF-DT-01)". Floor springs NOT included (single double-acting doors use them). GUIDE_REV 83 (text).
- v0.111.2 (22 Dec 2026, owner: "Anthony's ash lipping price at €15 per lipping"): TIM-001 / TIM-002 ash lippings = €15 each ex VAT
  (Inniskeen Joinery) in SEED_STOCK2; `ashPrice` (after seedQMats, flag ashPrice1, owner only) sets supPrices[preferred supplier]
  = 15 where blank on devices already seeded and swaps the "Price not given yet" note. Owner (22 Dec 2026): pricing session NOT
  yet (busy); keep the API key item on the roadmap (photo of a plan → sketch) for later. POs already built (v0.107).
- v0.111.3 (22 Dec 2026, owner: "Saturday timesheet reminder" = roadmap 7 Dec 2026 part 2, phone reminder while the app is closed):
  Timesheet › Saturday reminder (#ts-satrem, everyone) → time (lists.tsSatTime, default 09:00) → .ics file (agenda.js saturdayIcs:
  one repeating event RRULE FREQ=WEEKLY;BYDAY=SA from the next Saturday, alarm at the start, UID fscf-timesheet-saturday so adding
  it again replaces it) → the phone's calendar alarms it. No server / web push needed. In-app Saturday check (v0.90.1) unchanged.
  GUIDE_REV 84.
  SAME RELEASE v0.111.3: SYMBOLS + STAIRS ON SKETCH PLANS (owner: "icons can be done"; roadmap 8 Dec 2026 "later"). sketch.js:
  tools SYMBOL (#sk-sym, bar #sk-symbar = markup.js SYMBOLS, tap to place / tap again to remove) and STAIRS (#sk-stair, drag a
  box bottom step → top; dir 'x+|x-|y+|y-' = way UP; tap = turn round / run the other way / delete). Stored plan.sketch.syms
  [{x, y, sym}] and .stairs [{x0, y0, x1, y1, dir}]; moved with walls (shiftAll); drawn in renderSketch (symCanvas, treads every
  STAIR_TREAD 0.25 m = drawing only, arrow + UP) and the editor (symSvg). markup.js symbolRows also counts plan.sketch.syms (report
  Symbols table). __qa.sketchEdit / sketchPng for tests ($S/qmt/sk.cjs).
- v0.112.0 (22 Dec 2026, owner: "QR label button yes and continue with 5 as that's just mm and 7 pull Q-Mark from Drive and have its own
  folder"): (1) NUMBERED QR LABELS: Tools & stock › Numbered QR labels (`numberedLabels`, #go-tags; also Doors tab › Labels ›
  Numbered labels): runs of blank labels NO. 000001… (labels.js tagNo / tagLink <web address>#tag=nnnnnn / tagFrom; labelsPdf items
  take `title` + `link`), settings rows kind 'labelRun' {from, to, label, at, by} (next = highest run end or door.tagNo + 1, read
  again just before printing; two offline devices printing at once could clash: told on screen), PDF in My files › Labels. Scan /
  #tag= link → `openTag`: a fitted label opens its door (newest copy); not fitted → pick site + door → door.tagNo + labelAt on every
  copy of the door (doorFamily) + log. Pin Info shows "No. nnnnnn" by Door label fitted. Customers scanning a numbered label: not
  handled on the portal yet. (2) GAP READINGS + NO ACCESS (`src/gaps.js`): door checks (base fd, not call-out) have a fold
  #door-gaps under the questions: hinge / head / closing side / meeting edges (pairs: isPair) / under door in mm, door.gaps
  {..., seal}; flags: edges outside 2–4 mm (BS 8214:2016 9.5.2 NOTE, checked in his Drive copy), under door > 10 mm (FSBO 29 point,
  as in fd29), smoke door (isSmokeDoor: S / Sa) with no seal > 3 mm (BS 8214:2016 12.3, checked); BS 8214:2026 13.5.2 / 13.5.3 has
  no figures (supporting evidence first: said in GAP_NOTE). Never answers questions. Result No access → #na-box: door.naReason
  (NA_REASONS, FSCF practice), door.naNote, Photo (opens #ph-cam). Report + logbook rows "Gap readings" (gapLine) and "No access"
  (naLine). (3) Q-MARK SECTION 'QM' in My files › Technical guidance (OTHER_SECS): LIB_DOCS from his Drive: SUIN 058, ART index
  combined Iss 5, ART for fire doors (2 PDFs), TRCO 058, PAP 058 Iss 6, pre-audit plan + bulletins combined, CB 058-001, CB 058-005;
  LIB_OLD PAP 058 Iss 3; LIB_LINKS ARTs 2024 (planning portal link from his Drive note). tgdGuess → QM for Q-Mark / 058 / ART names.
  The 2026 issues (SUIN Iss 1 2026, DCS 058 Iss 2, ART index Iss 10) were not found in Drive. GUIDE_REV 85.
- v0.112.1 (22 Dec 2026, owner: condense the materials on the inspection section): on door checks (inline `.q-mats-in`) each
  material line shows only the item drop-down and quantity: the Excel wording (m.w, e.g. hardwood > 640 kg/m³) and the orange
  standard text (matStdText) are gone from the screen (kept as the drop-down's title) and print on the Materials needed PDF
  (totals: item + standard; by door: item + "(wording)"; siteMaterialRows carries `w`). Other trades' fail-item boxes unchanged.
  "Lines with no quantity are not counted" note removed. "Item with no stock code" is the last option of the Add a material
  group drop-down (value __free), no separate button. GUIDE_REV 86 (text only).
- v0.112.2 (22 Dec 2026, owner: "materials should be on the report in some form but not with costs"): inspection report (PDF,
  report.js) prints a "Code / Material needed / Qty / Note / standard" table per door from opts.doorMats (main.js `reportMats`:
  doorMatRows of failed questions with a quantity + items with no stock code + routing (LABOUR) + MAINT ironmongery maintenance
  on door checks; note = Excel wording + matStdText). Never prices. Passed on the site report and the end-of-service report.
  doorMatRows rows carry `ws` (wording). FSCF-REP-01 REV 2, FSCF-LST-03 REV 2.
- v0.113.0 (22 Dec 2026, owner after mock-up XjzP4FrQTyEKVYL9XwVLRg, mockups/pin-info-compact.html): (1) PIN DETAILS CARD:
  `#info-sum` (drawInfoSum in drawSheet) = ref pill + location + Edit, tags: fire rating (copper, E / FD only), door style
  "Type n · <leaf or family> · vision…" (SASD shown once), FA zone, access, label no., NFC. The boxes are in `#info-form`
  (hidden when infoHas(door): location / door type / style / zone set; a new pin opens on them); info-grid order: ref | zone |
  location (half) ; door type (half) | FA zone name (half) ; door style (half) | Hand / Leaf (half); access, label, NFC under.
  `leafChoices`: style picked → SASD / SADD BL ask only the hand (RH / LH, stored as SASD RH etc.), other styles hide it; no
  style = full LEAF_CONFIGS. Type note under door type hidden on screen (still on the report). (2) Arrange button hidden on the
  pin (Settings › Inspection checks has drag / arrows / hide). (3) Drawing preview on the pin has no caption (owner: the name is
  above). (4) DOOR TYPES: DEFAULT_DOOR_TYPES = E30, E30Sa, E30Sa4, E60, E60Sa, E60Sa4, E90, E120, then FD30, FD30S, FD60, FD60S,
  FD90, FD120 (separate), …; DOOR_TYPES_VERSION 6 renames "E30Sa (FD30S)" → "E30Sa" etc. on lists, kits and doors (OLD_DOOR_TYPES);
  groups "Fire rated (European, I.S. EN 13501-2)" / "Fire rated (British, BS 476-22)"; fieldwire ratingToType keeps FD ratings
  as FD; door types sheet note + FSCF-DT-01 REV 7. guide-shots clicks .is-edit before shooting a box. GUIDE_REV 87.
- v0.113.1 (22 Dec 2026, owner): pin details card no longer repeats the pin ref / location (they are in the sticky pin title);
  card = tags + Edit on the first row; Access tag only for Code / Swipe ("Code needed" / "Swipe needed", never the code itself);
  card redraws on any change inside #info-form (tested: Code → Swipe → None). GUIDE_REV 88 (text only).
- v0.113.2 (22 Dec 2026, owner): pin card always shows the access for the inspector: "Access: N/A" / "Access: Swipe" / "Access: 1234"
  (the code itself, keep-case; "Code (not entered)" if blank). Updates while the code is typed. Codes still never in reports / exports.
- v0.113.3 (22 Dec 2026, owner: room 303 pin card different on phone and laptop, both on the web address): SYNC FIX. (1) The
  v0.113.0 door type rename used db.put, which stamps updatedAt = now, so a device opening the new version renamed its OLD copy
  of every door and made it "newest", beating edits made on the other device (newer wins). Now `fixOldDoorTypes` renames with
  db.putRaw keeping the door's own updatedAt / dirty, at start (typesVersion 6) and after every sync (rows from a device on an
  older version). RULE: any one-off sweep / migration of synced records must keep updatedAt (putRaw), never db.put.
  (2) runSync: if the open pin's door changed in the sync and nothing is being typed (no focused input, no dialog), the page
  redraws so the pin shows the new details (before: only a toast "they show when you close this"). Tested with a stand-in
  Supabase ($S/cu2.cjs).
- v0.113.4 (22 Dec 2026, owner: "accountant no longer needs my timesheets but a copy should be kept in Drive"): Timesheet page
  has no Email timesheets button and the automatic email prompt (tsMailDue) is no longer called (code kept). Line #ts-driveline
  (tsDriveLine): weekly PDFs kept in My files › Timesheets and Drive › 01 COMPANY & ADMIN › TIMESHEETS (FROM THE APP), "n not
  in Drive yet" + Send now (#ts-drivenow; signs in to Google first on the web address). timesheetsToDrive also runs after any
  successful Drive backup. Owner no longer has a Q-Mark certificate (dropped from his jobs list). Onboarding built = fire door
  INSPECTOR only; a carpenter / installer programme needs his document. Roadmap PDF rebuilt. GUIDE_REV 90.
- PRICING RESEARCH (22 Dec 2026, owner: "look at how I price report findings from the PD-0?? docs"): read INVOICES AND QUOTES
  REV 73 (Drive 13_1-O0nh3ewKJFXWM5Hq0lBrNHU5zgs1, 484 tabs, 54 PD tabs). His method (every SERV / INSP PD since PD-005):
  a block per door "ID: <pin> - <location>" with rows Tag (e.g. 3no_fr_hinges_square) | QUANTITY | INFO (tag without qty) |
  PRICE (material €) | LABOUR (€) | EX MARGIN = qty × (price + labour) | WITH MARGIN = ex margin × multiplier (B2: 1.4 on
  nearly all; 1.5 PEG PD-008; 1.3 FPI PD-036/037); then Door spec (FA zone), Recommendation 1…n (report wording, €0), Note n,
  TOTALS EX VAT. Separate blocks for site-wide items (e.g. signage replacement). DOOR PRICING SUMMARY (door → customer price
  ex VAT) + GRAND TOTAL; ITEM QUANTITIES & RATES table per PD (item, price, labour, total qty, status Confirmed / Check,
  source SERV PD MASTER). The QUOTE tab (e.g. (385) BCH-001 B-013 Q) has ONE LINE PER DOOR "<LOCATION> - FIRE DOOR REMEDIAL
  REPAIRS …", qty 1, unit = ROUND(PD summary cell, 2), plus his own extra lines (e.g. screwing glazing beads €320), Pre Lims,
  Fuel, VAT. SERV PD MASTER: 864 items (29 doorset models priced, 181 tags of which 161 priced, 547 recommendations of which 60
  priced, 95 replacement components and 12 subcontract labour unpriced); its header says 40 % margin (÷ 0.6) but the PDs use
  ×1.4 (40 % markup). Typical rates (material + labour €): fr_hinges 5+15, hpad 0.7+5, 10mm combined seal 7+7, 20mm 8+7,
  fs702 5+18, wedges 2+10, ironmongery maintenance 1+5 (×1.4 = 8.40), oak lipping 45mm 15+110, frame repair 25+25, door closer
  power 3 45+25, drop seal 45+15, signage 5+5. SUBCON PDs = pricing requests to subcontractors (TRC) per door / works line with
  a yellow unit rate column. The app's quotes.js priceDoors already reads this layout (Fieldwire tags + price-list products);
  NOT yet mapped: the new per-question stock materials (door.stockNeed q:), door.arts, routing, MAINT → PD tags / rates.
- v0.114.0 (22 Dec 2026, owner: "keep the same format and style; the fail item generates a material FSCF code like the old
  Fieldwire tag, but also the fail item text, e.g. question 21, in the pricing doc with the same margin working; may never be
  costed; possibly removed if I'm happy with the materials"): Quote from report's PD (quotes.js pdSheet, layout unchanged) gets
  rows from `pdExtra(doors)` in main.js (via `pricedDoors` wrapper at every priceDoors call): per failed question (questionsFor
  order) a row "Q<n> fail item" | 1 | "FAIL Q<n>: <defect label or question text>" (rate row Not costed, €0, owner can price or
  delete), then its materials from qmFor (qty > 0) as "<qty>no_<FSCF CODE>" | qty | CODE; items with no code "NO CODE: name";
  routing summed as ROUTING (labour to set); MAINT on fd checks (not call-out). Rate table rows: material = stockCost ex VAT
  (else the linked tag's price), labour = linked SERV PD MASTER tag via PD_LINKS / pdLink (quotes.js, code / name regex →
  tag: hinges fr_hinges, SEA-013 hpad, seals by size, drop seals, closers, locks, thumbturns, levers, panic, wedges, dowel,
  lippings, fs702, mastic, signs, MAINT ironmongery_maintenance), status "Check"; no link = "Labour to set" / MISSING.
  Fieldwire tags + priced products still added after. Quote = one line per door (unchanged). Tested with the real SERV PD
  MASTER rates ($S/qmt/pd.cjs). __qa.priced / __qa.pdAoa. GUIDE_REV 91 (text only).
- v0.115.0 (22 Dec 2026, owner: "when I inspect I create a list of works and materials and that automatically creates a quote; I
  also need that pricing doc put into my PRICING HUB 2027 doc in Excel on my Drive"): Quotes & invoices › Add to the workbook
  (bookwriter.js writeIntoWorkbook(file, docs, book, onProgress, pds)) now also writes each report quote's PD as a tab
  "<CUST> SERV PD-nnn" (buildPdSheet: rows / styles copied from his latest SERV PD tab with no shared formulas; door blocks with
  live INDEX/MATCH look-ups into the ITEM QUANTITIES & RATES table, Door spec, Recommendations, TOTALS EX VAT, DOOR PRICING SUMMARY,
  GRAND TOTAL, rates table + totals, cost / customer / margin / profit / after-tax lines; tab colour #2C3A65, WORKBOOK RULES 57),
  placed after the PD with the next lower number. The quote tab's door lines = ROUND('<PD tab>'!B<summary row>,2) (only while the
  quote price equals the PD price; a hand-changed price stays typed). pds built in main.js addToWorkbook with pricedDoors for the
  quote's project, limited to the quote's doors. nextRevName: "… REV 2.xlsx" → "… REV 3.xlsx" (INVOICES AND QUOTES keeps its (n)
  numbering). Done dialog ticks: Save a copy in Google Drive (fileToDrive → HUB_DRIVE_FOLDER 1FvmV4_5bQru4O_1QsCPd_YCLDow3tgM8, the
  Pricing Hub folder; connector in Claude, Google sign-in on the web address) + Import into the app. Tested on FSCF PRICING HUB 2027
  REV 2 ($S/qmt/wb.cjs + LibreOffice recalc: 0 formula differences). Drive upload itself not testable here. __qa.wbWrite.
  GUIDE_REV 92 (text only).
- v0.116.0 (22 Dec 2026, owner: "I need to cost all the items and codes created, that's the next big move"): COSTING page (view
  `costing`, renderCosting in main.js; Business tab card #bh-costing and Pricing Hub › Prices #ph-costing; owner only, priced()).
  Per FSCF code (every stock row): Material € = stock `cost` (placeholder = supplier price / price list fallback, stockCost) and
  Labour € = new stock field `labour` (€ ex VAT per unit); costed = labour set and stockCost > 0 (progress bar, To cost / All,
  search, folds by category, rows show the matching SERV PD MASTER tag via pdLink + "= € to the customer" with pricingRule()).
  Settings row id 'costing' {route {cost, labour}, maint {...}, fail {questionId: {...}}} for Routing, Ironmongery maintenance and
  optional fail item prices (folds per door checklist). "Fill n blank labour from PD master" (labour from the linked tag, material too
  where the code has no price; costFrom). Costing sheet (Excel: CODE, ITEM, CATEGORY, UNIT, MATERIAL, LABOUR, CUSTOMER PRICE formula,
  COSTED + HOW TO FILL IN) and Load filled sheet (matched by CODE; only real changes saved; ROUTING / MAINT rows). pdExtra rows carry
  `own`; quotes.js priceDoors: own labour / cost first → status "Confirmed", else stock cost + PD master tag as before; priced fail
  items "Confirmed" too. numOrNull keeps 4 decimals (supplier prices like 0.1547). Tested $S/qmt/cst.cjs (S9+). GUIDE_REV 93.
- v0.116.1 (22 Dec 2026, owner: "use the pricing we already have from suppliers and my pricing docs for labour … a start"):
  `src/cost-seed.js` PD_RATES = material + labour of the 31 SERV PD MASTER tags the FSCF codes link to (copied from his workbook;
  built in so it works with no workbook imported). `seedCosting` (after ashPrice, flag costSeed1, owner only, waits for first
  sync): every stock code with NO labour gets the linked tag's labour (imported book rates first, else PD_RATES via pdRateFor),
  material only where the code has no supplier / price list price; costFrom "Starting figure…". 143 of 223 codes filled; the
  other 80 (BLD, FIL, FIX, TLS consumables, kick plates, glazing per m², beads, architrave, mahogany strips…) have no PD item.
  More PD_LINKS: 10x4 seals, hinge screws, panel / glazing pins, glazing liner, EN 179 push pad. Owner: "I don't need the text
  from the PD master on each item, I'm moving away from it, it's just reference for you": Costing rows / ROUTING / MAINT no
  longer show "PD master tag: € + € labour"; a filled row says "starting figure, change it if needed". Spelling: his tag
  haedwood_dowel shown / matched as hardwood_dowel (quotes.js fixTypos / pdTagKey also fix intimescent, intumescemt,
  maintainence in his tags; his workbook itself is not changed). Whole-app spelling check (codespell + pyspellchecker over all
  strings in src): only "Pirostrip" (Roundtower note) fixed → Pyrostrip; "Relavant / Seperate" kept on purpose (old import
  column names they must match); British spellings kept.
- v0.117.0 (22 Dec 2026, owner: "do 2 and 3 … build it so that it can [without an API key yet] … on 1 yes, note costs may vary"):
  (1) PRICES FOR THE OWNER ONLY (sync.js): MONEY_KEYS cost, labour, supPrices, newValue, usedValue are taken out of doors,
  settings `lists` and stock / tool / stockUse rows before they are sent (splitMoney: path list, array items found by
  id / mid / label / name); the owner's device (dev.role 'owner') also sends `$m:<store>:<id>` settings rows (kind
  'ownerMoney', {store, rid, money}, same updated_at). Pull: an owner device puts money back (joinMoney; moneyFor = its own
  copy if dirty, else its ownerMoney row, else its copy's money); applyMoney replaces the money of a clean record (a price
  cleared elsewhere stays cleared) or fills gaps on a dirty one. Operative devices ignore ownerMoney rows and owner-only kinds
  (po, payee, spendRow, costing, bookArchive, quoteBook…). One-off moneyResend on the owner's device (device flag moneySplit1)
  re-sends every money record stripped. OWNER RAN supabase/prices.sql 22 Dec 2026: "Prices are now owner only" (settings policy: ownerMoney / $m: rows, po, payee,
  spendRow, costing owner only). Tested with a stand-in Supabase ($S/qmt/money-sync.cjs: owner, operative, second owner device).
  (2) PHOTO OF A PLAN → SKETCH: Sketch a plan dialog has "From a photo of a plan" → sketchFromPhoto (no key: explains Settings ›
  Drawing reader) → drawingai.js readPlanPhoto (one call, PLANROOMS_SCHEMA rooms {ref, name, zone, corners 0–1000}, zones,
  widthM, effort high, cost note) → sketch.js roomsFromReader (tidy, snapPoly, carve, biggest first; name "REF NAME (Zn)",
  scale false) → "Plan read" dialog (rooms, zones, left out) → sketch editor → saved; zones join project.zones. Tested with a
  stand-in Claude reply from the 14 Dec zone plan: 53 of 64 rooms (overlapping test rooms left out). __qa.planPhoto.
  (3) END SERVICE → MAKE THE QUOTE: offerVisitQuote after closeService (owner only, doors that failed / have actions) →
  quoteFromReport(project, {doors, visit}): "Before the quote" lists items with no price / labour (MISSING, Labour to set), the
  €0 fail item lines, and "prices may change as you finish setting up your costing"; Open costing / Make the quote; customer
  preselected from project.customerCode (pickCustomer preferId). Pricing step hint now "Business › Costing", fail item lines no
  longer counted as "no labour". ui.js gained the missing 'info' icon. GUIDE_REV 94 (text only).
- v0.118.0 (22 Dec 2026, owner: "a lot of dead space on the laptop … my header background could be an example"): LAPTOP LAYOUT,
  CSS only (block "v0.118.0" at the end of public/styles.css, ≥ 1000 px wide; phones and Tab S4 portrait unchanged, Tab S4
  landscape 1138 px gets it too): body::after = the theme picture (--theme-bg) fixed behind everything, dimmed + slightly
  blurred (the 756 px picture would look soft anyway); .page = a card (max 1180 px, 1280 px from 1400 px wide, copper top
  rule, shadow) except while a pin or the sketch editor is open; site tabs / Business jump bar match the card width; Home site
  cards 2 columns (3 from 1400 px); bottom tab bar 760 px centred. Drawing viewer unaffected. Phone background unchanged (owner:
  "existing background on the phone is fine").
  ROADMAP CLOSED (owner, 22 Dec 2026): Saturday timesheet push while closed (done with the .ics reminder, v0.111.3), BM TRADA /
  Q-Mark paperwork (not on the scheme), condense service tabs (done). Do not offer them again.
- v0.118.1 (22 Dec 2026, owner: bottom row not the same size as the area above; sites only in a section on the left): laptop
  .project-list = repeat(auto-fit, minmax(340px, 1fr)) (one site fills the width, 2–3 share it); bottom tab bar as wide as the
  page card (1180 / 1280 px); the card reaches the bottom of the screen (min-height 100vh − 140 px).
- WEBSITE MOCK-UP (owner, 22 Dec 2026: "yes make the website mock up"): `mockups/website.src.html` → `node mockups/build-website.mjs`
  → mockups/website.html (round logo + theme picture built in), published separately (NOT the app). One page: header (logo,
  Services, How we work, About, Contact, Customer login), hero with a drawn fire door + phone, 4 services (inspections: HSE 6 point,
  BS 8214:2026, FDIS 86, EN 1125 / 179; remedials; replacement doorsets; fire stopping), 4 steps + example report rows, About
  (credentials only from Company documents: DipFD 2015, PL + PI insurance, tax clearance, Safe Pass / manual handling, RAMS),
  customer portal band, quote request form (mock: sends nothing), #login = portal sign-in mock. Copper-marked text = owner to
  check / fill in (experience lines, email address, insurance wording, company no., privacy notice). No testimonials invented.
- v0.119.0 (22 Dec 2026, owner: "build it like ladder checks … 261-CN-877 Nissan Primastar … daily and built from industry guidance"):
  VEHICLE CHECKS. `src/vehicles.js`: ITEMS 1–17 = HSA / RSA / An Garda Síochána "Van / LGV Driver Walk-Around Check Sheet" (hsa.ie ›
  Vehicles at Work › Driving for Work › Vehicle Safety Pre-Checks, van-driver-walk-around-check-sheet_.pdf, read 22 Dec 2026), 1.6 mm
  tread from the "Van Daily Vehicle Pre Checks Information Sheet" (March 2012) p.3; FSCF additions 18 roof rack / ladders secured (info
  sheet p.3) and 19 first aid kit + fire extinguisher (FSCF practice, source to be confirmed). Daily = info sheet p.2 (first journey each
  day, second driver checks again); defects reported, safety critical fixed before use (p.2). Settings rows kind 'vehicle' {reg, make,
  driver, cvrt, tax, insurance, service, notes, retired} and 'vehicleCheck' {vehicleId, at, driver, mileage, items, defects, result
  pass / defect (safe, reported) / fail (do not drive), reportedTo, action, sig, docCtl, fileId}. vehicleStatus: ok / defect (today) /
  due (not checked today, local day) / out / new / retired; vehicleDates warns 30 days before CVRT / NCT, tax, insurance, service (FSCF
  practice). Health & safety page › Vehicle checks (above Ladder checks): Add vehicle, panel, Check now (All OK, signed), PDF
  (vehiclePdf, FSCF-HS-02 REV 0) in My files › Vehicle checks; "DO NOT DRIVE THIS VAN" on a safety critical defect. Home H&S tile says
  van check due / not safe / dates due. The owner's van seeded once (seedVehicles, id vehicle-261cn877, flag vehSeed1; dates blank for
  him to fill in). GUIDE_REV 95.
- v0.119.1 (22 Dec 2026, owner: van dates "should be in my Drive or calendar"): `vanDates` in main.js (flag vehDates1, owner only,
  blank boxes only) fills van 261-CN-877: CVRT 12/03/2027 (CRW due date on Drive "MOTOR TAX RENEWAL FORM - NISSAN PRIMASTAR
  261CN877…pdf") and motor tax 31/08/2027 (Motor Tax Online confirmation email 15/08/2026, period 01-09-2026 – 31-08-2027); notes
  say where each came from. NOT found: insurance renewal (QuoteDevil commercial vehicle policy 3/57/183137496 paid 18/03/2026; the
  policy PDFs are password-locked) and next service (nothing in Drive, Gmail or Calendar): owner to type them in.
- v0.119.2 (22 Dec 2026, owner: "insurance due to be paid 17/3/2027"): VAN_DATES.insurance = 2027-03-17; flag now vehDates2 so
  devices that ran v0.119.1 fill the insurance box too (blank boxes only, notes added only for boxes filled).
- v0.119.3 (23 Dec 2026, owner: "go online and find a guideline replacement cost, average will do, and save it in my tools"):
  `src/tool-prices.js` TOOL_PRICES [tool id, € ex VAT, how found] for 78 of his tools (ids from his Drive backup 21/12/2026):
  34 = average of current Irish / EU shop prices found online 23/12/2026 (inc-VAT ÷ 1.23; shops named in each note), 44 plain
  hand tools = "estimate, typical shop price (not looked up)". `toolPrices` (after seedCosting, flag toolPrice1, owner only,
  waits for first sync) sets newValue + valuesAt + a note only where Replacement cost (new) is blank (the 6 stock-list tools
  keep the price he paid). Not priced (no new price found): Hoffmann X-Line 20 (used ~€1,650 Nov 2024), Tregarne wood welder,
  DeWalt DE7024 stand.
- v0.119.4 (23 Dec 2026, owner: "research the Hoffmann and Tregarne"): TOOL_PRICES2 (flag toolPrice2, same toolPrices
  function, blank boxes only): Hoffmann X-Line 20 €1,730 ex VAT (J. Jackson Tools IE €1,883 ex, Lionpic UK £1,310–1,626 ex,
  1a Tools DE €1,928 inc); Tregarne Woodwelder €6,100 ex VAT (UK RRP £4,850 + VAT, US dealers $6,995–8,000; used UK
  £2,300–3,240). DeWalt DE7024 stand still unpriced.
- v0.119.5 (23 Dec 2026, owner: "find the DeWalt DE7024 stand price too"): TOOL_PRICES3 (flag toolPrice3): DE7024-XJ = work
  support stop for the DE7023 / DE7033 mitre saw leg stand (not a whole stand), €64 ex VAT (UK £41–47 ex VAT, Klium €70–73,
  RS Ireland €87). Every tool in the 21/12/2026 backup now has a replacement cost.
- v0.119.6 (23 Dec 2026, owner: "add the mitre saw leg stand and price it"): TOOL_ADDS in tool-prices.js (flag toolAdd1, fixed id
  tool-seed-de7023 so devices never double it): DeWalt DE7023 universal leg stand (model assumed: his DE7024 arm is made for it),
  €182 ex VAT (Walsh Plant, Toolfix, Tool Depot, McMahons, Everyday Welding, Caulfield).
- v0.119.7 (23 Dec 2026, owner: "add second-hand values for all my tools too, can you add a jobox with a pic"): `toolUsedValues`
  (after toolPrices; flags toolJobox1, toolUsed1; owner only, blank boxes only). (1) JOBOX (tool-prices.js): fixed id
  tool-seed-jobox, Jobox site chest, €825 ex VAT (Jobox 2-652990 36" chest, Caulfield Industrial €1,014.75 inc VAT; size not
  given); photo = a drawing made by the app on a canvas (`joboxPicture`, file id file-seed-jobox in My files › Tool photos,
  "Drawing only: replace with your own photo"; no web photo copied). (2) SECOND-HAND VALUES on every tool with a replacement
  cost: USED_SEEN = used prices found online for the Kango €140, Tormek €380, DCN660 €240, Hoffmann €1,650, Tregarne €3,200;
  the rest a rule of thumb (USED_PCT): power tool / plant / measuring 50 %, everything else 30 % of the new figure, whole euro
  from €10. Each note says which.
- v0.119.8 (23 Dec 2026, owner: "a button to PDF a list of tools and their value like the stock"): Tools & stock button is now
  "Tools list & value PDF"; a locked owner device asks Without values / With values (PIN), like the stock PDF; listpdf toolsPdf
  priced = "TOOLS LIST AND VALUE": totals in the subtitle, bold total row, Value by category table (tools, replace new,
  second-hand), footnote says values are guidelines (how each was found is in the tool's notes). FSCF-LST-02 REV 3. GUIDE_REV 96.
- v0.119.9 (23 Dec 2026, owner: "the defects list looks terrible in settings"): Settings › Defect list (drawDefs) = one
  <details class="def-row"> per fail item: full name (wraps, never cut), cost tag (€ own / € guess / No cost, priced() only),
  materials count; tap to open: Fail item + Remedial work textareas sized to the text, cost line, materials line, Set cost /
  Materials / Remove (Remove now asks first). Search box when more than 8 items (drawDefs.q); open items remembered while the
  page is up (drawDefs.open, by label); Add opens the new item. 31-item list on the S9+: about 10,600 px → 2,400 px. CSS block
  "v0.119.9" at the end of styles.css. GUIDE_REV 97 (text only).
- v0.119.10 (23 Dec 2026, owner: "Documents control card text is off"): Health & safety › Document control card (.dc-card):
  on wider screens the bold heading and the small wording ran together on one line (inline-flex <b> + inline <small>). Now
  .q-main is a column (heading, wording under it) with an arrow on the right (.dc-go). CSS block "v0.119.10" in styles.css.
- v0.120.0 (23 Dec 2026, owner: "when a ladder check or vehicle check is overdue can a card come up under the sign in and timesheets
  which can tap to open, also the vehicle service when I add the date"): Home `#hs-alert` (.hs-alert, filled by hsTile) under the
  time bar: one line per van that failed (do not drive), has its daily check due / not done yet, or a defect reported; each van date
  (CVRT / NCT, tax, insurance, next service) overdue or within 30 days (vehicleDates, so a service date typed in shows by itself);
  each ladder overdue / due / out of service / not checked yet. Red first, first 3 shown + "Show n more" (hsTile.all); tap a line =
  vehiclePanel / ladderPanel, then the card refreshes; "Health & safety" link. Hidden when nothing is due. GUIDE_REV 98 (text only).
- v0.120.1 (23 Dec 2026, owner: "glazing per m² doesn't give me an option to go less than 1 m², panes are small; question 14 on 29 point
  should only be beads and tape and pins, no glass, same with 15"): (1) materials qty box (fillQMats qtyBox / unitOf): items whose
  stock unit is m² / m step by 0.1 on − / + (others by 1), placeholder shows the unit; typed decimals were already kept (2 places).
  (2) QM_Q fd29-14 / fd29-15 = TIM-016 beads, SEA-030 tape, FIX-018 pins (no glass, no liner); docs/tools/qmats-build.py applies
  the same override after reading the Excel so a rebuild keeps it. qmDefault no longer drops FIX-018 (pins are a material; other
  FIX- screws still left off). Doors whose Q14 / Q15 list was changed by hand keep their own list (Standard list button resets).
- v0.121.0 (23 Dec 2026, owner: "long press on a pin and an option to copy or duplicate or delete to come up"): viewer.js `onPinHold`
  = pin held ~0.45 s and let go without moving (hold + drag still moves it); main.js `pinHoldMenu(id)` (not in move mode / markup):
  Duplicate here / Copy to another drawing (duplicateDoor, same visit lock as the pin buttons: live visit with RAMS or Office edit)
  / Delete (confirm, Undo on the drawing). Drawing tip text updated. GUIDE_REV 99 (text only).
- v0.121.1 (23 Dec 2026, owner: "on a drawing the paused / resume / RAMS card is very big; you cannot start a service without RAMS so
  it's not needed; pause / resume could be 1 button on the add door row"): renderPlan drawSvc: while a service is live / paused the
  floating #plan-svc holds only a small End service button; #svc-tgl (.svc-tgl) on the plan toolbar before Add = Pause (green
  dot + pause icon) / Resume (orange, play icon), via bindSvc data-act. Not started = Start service pill, closed = Closed / Report
  pill (svcControls, unchanged). Timer and RAMS chip stay on the site's Plans tab drawing cards. ui.js icon 'pause'. Phones ≤ 380 px:
  tighter toolbar, Add button says just "Add" (.tb-item hidden). GUIDE_REV 100 (text only).
- v0.121.2 (23 Dec 2026, owner: "symbols are great but about twice the size they need to be and they should be moveable"): markup.js
  symbol radius big × 0.0065 (was 0.013; S / M / L multipliers kept); markupHandler.down: with the Symbols or Select tool, pressing on a
  symbol starts mk.drag {sym: true} (no ring handle, no magnifier); up: moved > 4 px → saved "Symbol moved", else the symbol is selected
  (a tap on a symbol no longer drops a second one on top). Sketch plans: SYM_R 0.11 m (was 0.22), on-screen 5–12 px; in Symbol or Move
  corner mode press a symbol and drag (symDrag, undo-able; a tap in Symbol mode still removes it). GUIDE_REV 101 (text only).
- v0.121.3 (23 Dec 2026, owner: symbols "good size, couldn't move them"): the half-size symbols were too small a target for a finger
  (the press had to land on the SVG shape). markupHandler.down now picks the nearest symbol within 28 px on screen (Symbols or Select
  tool); Symbols panel line says "tap to place, press one and drag to move". Tested with CDP touch events (finger 15 px off the symbol).
- v0.121.4 (23 Dec 2026, owner: "condense the all action / rest action buttons at the top of a service questions list but still make it
  clear what they do"): pin Inspection: the 5 buttons in the block head are now one panel `#q-bulk` (.q-bulk grid, 84 px label column):
  "All questions" Pass / Fail, "Unanswered only" Pass / Fail / N/A, note "Tap a lit button again to undo". Same ids (q-all-pass,
  q-all-fail, q-rest-pass / fail / na) and toggle logic; the whole panel hides with no questions or while arranging. GUIDE_REV 102 (text).
- v0.121.5 (23 Dec 2026, owner: "there are also action / no action buttons, will these fit"): the #q-bulk panel takes its words from
  ANSWERS (scheme 'action' = No action / Action / N/A). On phones (≤ 520 px) each label sits on its own line above three full-width
  columns (same widths as the answer buttons below); buttons may wrap to two lines. Checked Pass / Fail and No action / Action on the S9+.
- v0.121.6 (23 Dec 2026, owner after mock-up 2Ep21BqnmYvX1Kum3uNuAz (mockups/compact-answers.html): "note should be on the far right
  and just be the pencil, go with smaller size"): #q-bulk back to labels beside the buttons on phones (as v0.121.4; ≤ 400 px 76 px label
  column, 11 px button text, no mid-word breaks). Each question: text full width, then .q-ans = Pass / Fail / N/A at 36 px (same as the
  panel) + .q-note-btn pencil only (40 px, far right; title / aria-label "Add a note" / "Edit note"). Tablet: question text left, 270 px
  answer column. About 16 % less scrolling (mock-up measure). GUIDE_REV 103 (text only).
- v0.121.7 (23 Dec 2026, owner: "do the same compact buttons on the end of service questions"): closeService dialog: All pass / All fail
  → `.q-bulk.co-bulk` "All questions" Pass / Fail (same ids co-all-pass / co-all-fail); each question = plain row (no card), Yes / No /
  N/A at 36 px + pencil (.co-note-btn) far right; the note box (input n<i>) is hidden until the pencil is tapped or it has text. Saved
  answers / notes unchanged.
- v0.121.8 (23 Dec 2026, owner: "do the same compact buttons on the forms"): renderFormFill: Yes / No / N/A and Pass / Fail / N/A items
  (.fi-ansrow, .fi-q) use 36 px uppercase buttons; section All pass = compact .q-all.q-all-pass.fm-allpass; tablet (≥ 560 px) label left,
  240 px answer column. Forms have no per-item notes, so no pencil.
- v0.122.0 (23 Dec 2026, owner approved mock-up W9p6HRMVjFkESYGaDRrpuQ (mockups/pick-materials.html) "with the item not listed
  link"): door checks' materials box under a Fail / Action question (`pickBox` in main.js, used by fillQMats for .q-mats-in) has
  three steps, window.__qmMode per door+key: PICK = tick list of the question's standard items (USUAL tag) + the rest of their
  stock groups behind "Show all n" (window.__qmAll), outcome / Routing rows, "+ Item not listed" (dialog: type an item with no
  stock code, or pickStockList from the whole stock list), Standard list when changed; nothing pre-ticked except standard items
  with a quantity and outcome notes; QTY = ticked items with − / + (m² / m by 0.1); DONE = chips "CODE × qty" + Change. A door
  with its own list opens on DONE. The old per-line group drop-down and "Add a material" group drop-down are gone on door checks;
  other trades' fail item boxes unchanged. Saved as before in door.stockNeed['q:<qid>']. GUIDE_REV 104.
- v0.122.1 (23 Dec 2026, owner: "do the same materials picker on the other trades too but when I pick items for quantities it jumps
  away down the screen"): pickBox is used for every .q-mats box (other trades' fail item cards too; their USUAL items = the fail
  item's materials from Settings › Defect list). Jump fix: `still(sel, run, head)` in pickBox keeps the tapped line where it was
  while the box redraws (scroller = #sheet), and on a change of step (Next / Done / Change / Back) scrolls the box head to just
  under the sticky pin title (was left ~2,000 px above the screen after Next when the long Show all list was open); box
  overflow-anchor none. .qp-head / .qp-go CSS now on all .q-mats. GUIDE_REV 105 (text only).
- v0.123.0 (23 Dec 2026, owner approved mock-up EaHh7d8sKe8cmDWbf1eLve, mockups/door-materials.html): door checks show only a
  `.qm-btn` "Materials n · Change ›" under a failed question (outcome notes in small text); tapping opens `openMatPop` = a bottom
  sheet (`.qm-pop` on document.body, removed when a pin is drawn) holding the pickBox (pick → quantities → Done closes it).
  `#door-mats` "Materials for this door" (drawDoorMats) is the ONE editable list: each failed question's list (keyList: own
  stockNeed['q:<id>'] or the standard items with a quantity) tagged Qn, + materials added on the door = stockNeed['x:door']
  (`doorAdded`, tag Added; "+ Add more materials" = pickStockList, "+ Item with no stock code" = typed); − / + (0.1 for m² / m),
  cross takes a line off, prices only priced(); MAINT tick at the bottom. x:door items count in doorMatRows (report, stock off),
  siteMaterialRows (Materials needed) and pdExtra (pricing doc). Report: heading "Materials needed to return the door to its
  original installed condition", columns Code / Material / Qty / For (Q numbers or Added) / Note; FSCF-REP-01 REV 3. Other
  trades unchanged (picker on the fail item card). GUIDE_REV 106 (text only).
- v0.124.0 (23 Dec 2026, owner: "do 4 … and do 6" + "on the repairs tab the option to remove materials from stock should be at the end
  when completing the door so it's only 1 action"): (1) TECHNICAL LIBRARY BY TRADE: techlib.js OTHER_SECS FDC fire door certificates,
  FDH seals & ironmongery, FDG fire door guidance, FST fire stopping, BRD boards & drylining, GLZ fire-rated glass, DMP dampers, REG
  registers & checklists; 120 LIB_DOCS rows from Drive › 07 TECHNICAL REFERENCE and its subfolders (titles tidied from the file names).
  Left out (54): job compartment drawings, an estimate, FSCF's own customer certificates / job packs (CERT-001 Lakeland, IBTS grant,
  Corlurgan pack), Formica marketing / privacy / warranty, marine IMO certs, German-only GEZE duplicates, hash-named files and
  "(NEEDS REVIEW)" files, Knowledge Academy course outline, duplicates of docs already listed. tgdGuess knows the trade words. Technical
  guidance folder: search box (.lib-find, rows + section names, opens matching sections) and "Get these n from Google Drive" per
  section (.lib-getsec). (2) SHARE INTO THE APP: manifest share_target POST ./share-target (files: PDF, images, Word, Excel); sw.js
  keeps the files in cache 'fscf-share' (__share/<stamp>/<i> + info) and redirects to ./?share=<stamp>; main.js takeShared: dialog
  name + where (owner: My files › Technical guidance + section guessed by tgdGuess / another My files folder; anyone: a site's Files
  folder) → addBlob, cache cleared. Installed web-address app only (Chrome on Android). (3) PORTAL: ptBar = stacked bar by result
  (latest service per door, status colours var(--st-*), names + counts beside, % on the big one), on the portal home (All your doors
  + per site) and the site page; ptDefects = most common defects (top 6, neutral bars + counts). A customer scanning a numbered label
  (#tag=) goes to that door (pendingPortalTag) — needs supabase/portal3.sql (portal_data v3 adds tagNo): OWNER MUST RUN IT.
  (4) Repairs: offerStockOff now only when the door's LAST repair is ticked (remedialProgress complete), repair sheet + Repairs tab;
  "Materials off stock" button on the repair sheet still opens it any time. GUIDE_REV 107.
- 23 Dec 2026: owner ran supabase/portal3.sql ("Success. No rows returned"): numbered label scans on the customer portal are live in the database.
- v0.124.1 (23 Dec 2026, owner: "cortub is cortubber civil, aon is aon fencing … show me the invoices of the other ones"): spend.js
  PAYEE_SEED2 (flag spendSeed2, ids payee-seed-<key>): Cortubber Building & Civil Works Ltd (RCT 20), AON Fencing & Gates, Flamewise
  (RCT 20), Mooney Architectural Ironmongery (MAI), Marcello Antolovi Professional Decorator Ltd (MAPD), Inniskeen PVC, P.S. Supplies
  (IRL) Ltd, Ariel Door Gears. Their CONTACT DETAILS are personal data: kept in private/payee-details.json (gitignored), built in as
  __PAYEE_DETAILS__ (scripts/build.mjs) and copied into blank boxes once (flag payeeDet1); a build without the file has no details.
  ROW_SEED2 links checked bank lines (Cortubber 1076 €8,586 ex VAT paid 80 %; AON11242 balance €2,500 of €2,950; Flamewise 3076
  €3,227 paid 80 %; MAPD 159 €450; MCD 263 €1,910 paid 80 %; MCD269 / 270; MAI 23049; PS 4112). "*MOBI" in the FSCF tab = AIB mobile
  banking, not a payee. Payees carry contact / phone / email / address / vat / cro / web (PAYEE_FIELDS; payeeCard on the opened
  payee; editPayee boxes). Still unknown (asked the owner): CRE INV007 BYR-001 €3,200, *MOBI INV3036 A-052 €4,960.24 (probably
  Flamewise), INV396 A-046 €632, INV399 A-065 €508.80, *MOBI A-051 €216, Kingscourt Fil (fuel?) ×3, small shops. GUIDE_REV 108.
- v0.124.2 (23 Dec 2026, owner: "1 is Roan Byrne I think, 2 is Flamewise, 3 is Thomas Reilly double check, 6 is the diesel fills"):
  spend.js PAYEE_SEED3 (payee-seed-cre "CRE (Roan Byrne, to confirm)", no invoice found) + ROW_SEED3 (flag spendSeed3). Thomas
  Reilly's handwritten invoices 396–399 (Drive, his email "Copy of invoices up to date" 15/07/2026), each paid at 80 % (20 % RCT):
  396 €790 HSEDS A-046 → *MOBI INV396 €632; 397 €270 Dunavon Rathdrum → *MOBI A-051 €216; 398 €120 Kilpeddar closers → *MOBI
  A-069 TRC €96; 399 €636 Beaufort House Navan → *MOBI INV399 €508.80 (so the owner's "not sure" 4 and 5 are TR Carpentry).
  INV3036 €4,960.24 → Flamewise (invoice amount not checked; €6,200.30 at 20 % RCT). Kingscourt Fil ×3 (€100.01, €50, €15.99) =
  diesel → payeeId 'none' (were filed under MATERIALS & SUPPLIES in his FSCF tab; the tab itself not changed).
- ROADMAP (owner, 23 Dec 2026: Google Tasks "just on the Schedule tab as a task that I can tick … which is fine"): a TASKS tick
  list on the Schedule tab (add / tick / due date / site), syncs per record; Google Tasks link optional later (web address only).
- v0.125.0 (23 Dec 2026, owner: "build the calendar and tasks in the Schedule now and make them interact with each other, so if I
  tick on my app it completes in Google Tasks"): Schedule tab = three tabs (.sch-tabs: Calendar · Tasks · Inspections; last one
  remembered in lastSchedTab; Home Today strip opens Inspections; the old page = renderScheduleInsp). TASKS (`src/tasks.js`):
  settings rows kind 'task' {title, notes, due, done, doneAt, doneBy, projectId, site, gid, glist, glistName, gUpd, gDirty, gone}
  (sync per record). syncGoogleTasks(gTasksApi): every list of his Google Tasks (showCompleted / Hidden / Deleted), new Google tasks
  come in, a task changed on one side only goes to the other, both changed = newer wins, made in the app = POST into its list or the
  first (default) list, deleted in the app = `gone` until Google's copy is deleted. google.js: scope https://www.googleapis.com/auth/
  tasks added (the owner signs in with Google again once and allows Tasks; the GOOGLE TASKS API MUST BE ENABLED in his Cloud project
  "FSCF Ireland App": the error message says how), gTasksApi, gCalEvents, googleHasScope. Google Tasks only on the web address
  (Claude has no Tasks connector): ticks made in the Claude app reach Google next time the web address is opened signed in. Sync on
  opening Calendar / Tasks (once a minute at most), after every tick / add / edit, and Sync now. CALENDAR (renderCalendar): month
  grid Monday first, dots blue = Google Calendar, black = task, copper = inspection due; day panel: events (time, Open), overdue tasks
  (today), tasks (tickable), inspections due (Inspect), + Task (due that day). Events: web address = Calendar API (Google sign-in);
  Claude app = Google Calendar connector list_events (startTime / endTime local, no Z; added to scripts/artifact-capabilities.json,
  set with the declare_capabilities tool after the publish, as publish_files keeps the old set). His Google tasks already appear in his Google Calendar as focus-time events with taskId /
  "tasks.google.com/task/<id>" in the description: skipped on the calendar when Google Tasks is linked (shown as tasks), else shown
  as "(Google task)" with Open. Tab-bar badge = overdue inspections + overdue tasks. Tested with stand-in Google ($S/tk/t.cjs:
  pull, tick → PATCH completed, add → POST, Google edit → pulled, delete → DELETE). GUIDE_REV 109 (Calendar, Tasks, Inspections).
- v0.125.1 (23 Dec 2026, owner: "can it pull through my existing calendar and task info"): Calendar shows a panel #cal-warn when
  Google Calendar did not come through (consent not given on load, not connected, not signed in) with a button "Show my Google
  Calendar" / "Sign in with Google" that retries from the tap (the connector's Allow needs a tap). Tasks tab, when Google Tasks is
  not linked here (Claude app or not signed in): "Your Google tasks" (#tk-gcal, drawGoogleTasksFromCalendar) = his Google tasks with
  a date read from his Google Calendar (focus-time events with taskId, last 60 days + next 4 months), read only, Open in Google Tasks.
  Tasks with no date can only come in on the web address (Google Tasks sign-in). Tested in a frame with a stand-in Claude ($S/tk/c.cjs).
- v0.126.0 (23 Dec 2026, live version 1798026007-08dd, owner: "DO 6, 7 AND 9" + Schedule spill + "my tasks seem to be duplicated"): (1) BOOK A VISIT
  (roadmap 6): Schedule › Inspections rows and calendar days have Book a visit / Change booking (`bookVisit` in main.js):
  date, start (08:30), how long (2 h), title "Inspection – SITE · DRAWING (n doors)", place = project.address, notes = doors
  due; settings rows kind 'booking' {projectId, planId, date, start, mins, allDay, title, place, notes, doors, eventId, link,
  via}. Event into Google Calendar: web address = Calendar API (google.js gCalInsert / gCalPatch / gCalDelete, Europe/Dublin),
  Claude app = connector create_event / update_event / delete_event (capabilities updated). No guests. No Google = kept in the
  app + .ics (agenda.js bookingIcs, alarms 1 day and 1 h before). Calendar: green dot + "Booked visits"; its Google event is not
  shown twice. (2) REFERENCE AUDIT (roadmap 7, rule 1): every built-in checklist question has a HEADING: and a source;
  fd2016 / fd2026 clauses name the edition "(BS 8214:2016, 9.5.2)"; fd29 = FSBO guide 2023 (Fire Safety Guide for Building Owners
  and Operators, Aug 2023, Drive 1uJjeR5xpsoZhsUnpdZ9NONOLO2Dya3Y7), Section 8 Table 2, Fire Doors pp. 70–71 (word for word);
  extinguishers = FSBO 6.7 + Table 2 (I.S. 291 cl. 9 as quoted there); dampers drop test / reset = I.S. EN 15650 8.3 + Annex D as
  quoted in FSBO Table 2; fire stopping round dampers = Building Regs 1997 B3(2)(b); fdexit law refs from the Gen App Regs ones
  already used on the EN 1125 / 179 lists; HSE 6 point = "HSE 6 point fire door check, source document to be confirmed" (not
  found in Drive); the rest "(FSCF practice, source to be confirmed)". Fail item remedials got sources the same way (labels NOT
  changed: they are keys); "Fire door signage missing" no longer cites I.S. 3217 (emergency lighting). `src/refaudit.js`
  AUDIT_Q / AUDIT_R = old → new (made by comparing the lists before / after); one-off flag refAudit1 updates saved checklist
  copies only where the text is still the old built-in wording. Checklist revisions are raised automatically (doccontrol
  fingerprints). (3) ON-SITE SPEED (roadmap 9): measured a 400-door site at phone speed (CPU × 6): a pin opens / Next in about
  0.3–0.5 s, no clear gain from caching. Real fix: tapping Next fast could close the pin by itself (an older drawSheet throwing
  after it was replaced): openSheet now ignores a replaced draw (sheetKey guards) and drawSheet's $ / $$ look only inside its
  own sheet. (4) Schedule: long site / drawing / task names wrap inside the cards (were spilling off the page on the S9+);
  screen-check views schedule-tasks / schedule-insp with long names. (5) GOOGLE TASKS DUPLICATES: each device made its own record
  for the same Google task (random ids). Now a task from Google gets id 'task-g-<google id>' (same on every device, so sync
  merges them) and `dedupeTasks` (tasks.js, on every list read and sync) keeps the newest record per Google id and deletes the
  rest; an app-made task already in Google with the same title + date is linked instead of sent again. GUIDE_REV 110.
- v0.126.1 (23 Dec 2026, owner: "HSE 6 point is from the HSE's own fire register book"): fd6 questions cite "(HSE Fire Register,
  fire door checks)" (no edition / page given; ask the owner for the book's title page to add them); saved copies swept once
  (flag hseReg1). Owner also: BS 8214 checks must never be retrospective (a door is checked against the edition it was made /
  installed to): fd2016 and fd2026 are already separate check types; he wants checks for the OLDER editions too (BS 8214:2008,
  BS 8214:1990). NOT built: neither edition is in his Drive (only 2016 + 2026), and rule 1 forbids made-up clauses; asked him
  for copies.
- v0.126.2 (23 Dec 2026, owner): (1) SYNC ON HOME: round button #home-sync (two arrows) in the top row between Lock and Backup;
  tap = runSync(true) (spins while syncing); not signed in → toast + Settings › Online sync (Claude app: "syncing works on the
  web address"). Colour by `syncDot()` (also after every background sync): green = synced in the last 15 min, amber = older /
  last error, grey = not signed in. Round buttons now 58 px (≤ 400 px wide: 52 px / 50 px, space-between) so five fit on the
  S9+. (2) LONG MATERIAL LISTS (owner: "drop seals and seals should be their own drop-downs or searches"): pickBox pick step,
  when a question's groups hold more than 10 items, shows a Type drop-down (`subOf`: drop seals by code family = SUB_NAMES
  Face fixed / Face fixed (Norseal) / Routed (generic) / Routed 12 x 20 / Routed Superior 14 x 22 / Routed 15 x 28 / Fir tree;
  seals by name = size "20 x 4 mm" or batwing / flipper / hinge pad / glazing tape / lock / sheet / brush) and a search box
  (code, supplier code, name; "20 x 4" = "20x4"); all items rendered, filtered in place (window.__qmFind per box), ticked
  items always shown. pickStockList (whole stock list) has a Group drop-down beside its search. GUIDE_REV 111.
  Live version 1798028930-921a (use as the next base_version).
- v0.126.3 (23 Dec 2026, owner: "I think I have a check in my Drive outlining the damper check"): found in his training module
  21.12 FIRE & SMOKE DAMPERS Rev 142 (Drive 1o58n9bkRFixNWhPcl4mHm3AXazMcIldg), section 5 "Damper Inspection Checklist" (12
  aspects with references). DEFAULT_KITS.dampers questions now follow it in order with explicit ids (old dmp-1 … dmp-9 keep
  their meaning; new dmp-10 blades / curtain, dmp-11 ductwork connection, dmp-12 environment, dmp-13 test record, dmp-14 not
  held open (module section 6)); each cites "(FSCF training module 21.12, Rev 142, damper inspection checklist; <refs> , as
  cited there)" (BS 9999:2017, ASFP Grey Book, BESA VH001 are NOT in his Drive, so they are cited through the module; DW/145
  is in Drive). 5 new fail items + QUESTION_DEFECT links. One-off flag dmpMod1: a saved damper check copy takes the new
  questions, keeping his own questions / hand-changed wording and adding the new fail items. Other sources found: Cookstown
  Court damper survey quote A-216 (survey scope only), DOC PD.021 fire damper information (BS 9999:2017 annual testing, HTM
  03-01 1.31 / 4.13). Live version 1798029523-dafe (next base_version).
- v0.126.4 (23 Dec 2026, owner: "do the materials under the question for dampers"): the damper check (kit base 'dampers') uses
  the door-check materials flow: qmInline is true for dampers too (Materials button under a failed question → bottom-sheet picker;
  `#door-mats` titled "Materials for this damper", no ironmongery maintenance tick; Fail items section = "Other defects"; no ART /
  gaps). Usual lists per question in `src/qmats-dmp.js` DMP_Q (merged into QM_Q at import; qmats.js stays Excel-built), taken from
  the damper fail items / remedials (training module 21.12): dmp-9 DMP-005 label ×1, dmp-1 DMP-003 access panel, dmp-3 / dmp-4
  DMP-001 fusible link + DMP-002 actuator, dmp-2 / dmp-5 DMP-004 replacement damper, dmp-6 FST-002 FS702 ×1 + FST-001 batt,
  dmp-10 / dmp-12 TLS-015 / TLS-016 cleaning, dmp-13 DMP-006 test tag ×1, outcomes in words for dmp-2, -7, -8, -10, -11, -12, -14.
  DMP_STOCK codes DMP-001…006 (category Fire dampers) added at 0 by `seedDmpStock` (flag dmpStock1, owner only, ids
  stock-seed-dmp001…; supplier and price to set). matstd: DMP fire damper = I.S. EN 15650. Report heading uses the item word
  ("…return the damper to…", reportMats rows.item). Other trades (alarm, emergency lighting, extinguishers, fire stopping) still
  use materials on the fail item card. GUIDE_REV 112 (text only). Live version 1798033449-f6c4 (next base_version).
- v0.126.5 (23 Dec 2026, owner: "do the same for fire alarm and emergency lighting"): QM_TRADES = ['dampers', 'alarm', 'emlight']
  (main.js) get the door-check materials flow (qmInline, #door-mats "Materials for this device / luminaire", "Other defects").
  qmats-dmp.js FAEM_Q (fa-1…8, em-1…8, from the checks' own fail items / remedials, I.S. 3218:2013 / I.S. 3217:2013) and FAEM_STOCK:
  FA-001 optical smoke, -002 heat, -003 multi-sensor, -004 call point, -005 call point glass / element, -006 sounder / beacon,
  -007 standby battery, -008 zone chart, -009 logbook, -010 door release / interface; EML-001 battery pack, -002 lamp / LED module,
  -003 luminaire, -004 exit sign luminaire, -005 test key switch, -006 logbook, -007 exit sign legend. Only em-7 key switch and
  em-8 logbook start ticked (×1); everything else is offered (the right part depends on the device). Seeded at 0 by seedDmpStock
  (flag faemStock1). Extinguishers and fire stopping still use the fail item card. GUIDE_REV 113 (text only). Live version 1798033978-50c8 (next base_version).
- v0.126.6 (23 Dec 2026, owner: "do the same for extinguishers and fire stopping"): QM_TRADES adds 'ext' and 'fstop' (materials
  button under a failed question, bottom-sheet picker, "Materials for this extinguisher / penetration", "Other defects").
  qmats-dmp.js EXFS_Q (ex-1…9, fs-1…9, from the checks' own fail items / remedials) + EXFS_STOCK: EXT-001…012 (6 kg ABC powder,
  2 / 5 kg CO2, 6 L foam, 9 L water, fire blanket, wall bracket, stand, pin + tamper seal, hose / horn, ID sign, service label;
  cat Fire extinguishers) and FST-006 cavity barrier, FST-007 numbered fire stopping label; fire stopping otherwise reuses
  FST-001…005 + BLD-006. Starts ticked: ex-4 pin / seal, ex-6 service label, ex-8 ID sign, fs-8 label (×1). Seeded at 0 by
  seedDmpStock (flag exfsStock1). GUIDE_REV 114 (text only).
  SAME RELEASE, LAPTOP PIN LAYOUT (owner: "on the laptop when I open a pin it's all pushed to one side … the drawing should be
  the size the questions are now and the questions larger"): ≥ 900 px the pin panel (.sheet) is clamp(460px, 62vw, 100vw − 320px)
  and body.sheet-open .plan-screen gets the same `right`, so the drawing, its top bar and floating buttons sit in the narrow part
  on the left; `sheetClass(on)` in main.js toggles body.sheet-open and re-fits the drawing (viewer.fit) when it changes on wide
  screens; the drawing toolbar shows icons only there (.tb-txt / .tb-item hidden). Phones / Tab S4 portrait unchanged. Live version 1798036132-5412 (next base_version).
- v0.127.0 (23 Dec 2026, owner: "YES START THE ISO PIECES"): QUALITY (ISO 9001) part 1. `src/quality.js`: QREF (ISO 9001:2015 4.3,
  5.2, 6.2, 8.4, 8.7, 9.1.2, 10.2, 7.5.3, every one "clause number to be confirmed against the standard": no ISO 9001 copy in his Drive,
  searched 23 Dec 2026), QMS_DRAFT (scope, policy, 5 objectives written by the app from FSCF's services: a draft for the owner to change
  and approve, FSCF practice), NCR_TYPES (complaint, internal, repair, supplier, subcon, audit, other), NCR_STATUS (open / action /
  verify / closed), nextNcrRef NCR-YYYY-NNN, ncrStats + objAuto (objectives 2–4 measured from the register), qmsPdf (FSCF-QMS-01),
  ncrPdf (FSCF-QMS-02), ncrRegisterPdf (FSCF-QMS-03). main.js: Business tab card #bh-quality (priced() block, PIN) → view `quality`
  (renderQuality: policy card with approval state, this year's figures, + Nonconformity / + Complaint, Register PDF, Open / Closed
  folds) and `qpolicy` (renderQPolicy: scope, not included, policy, objectives with measure / target / who / by when / status / result;
  Save; Approve and sign = signaturePad → qms.approved {name, at, sig, snap} → PDF). Settings row id 'qms' (kind 'qms'); NCRs = settings
  rows kind 'ncr' (editNcr dialog: 5 folds what happened (type, date, customer + acknowledged on for complaints, site, door, supplier,
  description, requirement, severity, photos in My files › Quality), put it right now, why (root cause, elsewhere?), stop it happening
  again (action, who, by when, done, documents to change, risks), check it worked (date, by, Yes / No, how); Status; closing without
  "worked = Yes" asks first; closing or PDF makes the record PDF). Document control: group 'qms' "Quality system (ISO 9001)";
  FSCF-QMS-01 comes from setDocExtra with fp of the APPROVED wording only (each re-approval of changed wording = new REV); QMS-02 / 03 in
  STATIC_DOCS. Operatives / customers never see it. GUIDE_REV 115. NEXT ISO PIECES (offered): customer satisfaction feedback, approved
  supplier / subcontractor list with yearly review, training matrix, risks and opportunities register, internal audit, management review.
  Live version 1798037355-e5a7 (next base_version).
- v0.128.0 (23 Dec 2026, owner: "do the customer feedback and approved supplier list next"): quality.js FB_* (7 questions 1–5 + would
  recommend; settings kind 'feedback' FB-YYYY-NNN; any score ≤ 2 offers a complaint NCR prefilled, ncrId kept), fbEmail = Gmail compose
  to the customer (never sends), feedbackPdf FSCF-QMS-04; APV_* approved suppliers & subcontractors (settings kind 'approval' id
  'apv-<supplier / payee id>' or apv-own-<uid>; list = payees + stock suppliers + own, joined by name; checks per type, status pending /
  approved / conditional / removed, yearly review with 1–4 scores → reviews[], NCR count from the last 12 months), approvedListPdf
  FSCF-QMS-05. Views qfeedback, qsuppliers (Quality page cards #q-fb, #q-apv). GUIDE_REV 116.
- v0.129.0 (23 Dec 2026, owner: "DO EVERYTHING ON ISO LIST"): the rest of the quality system, all on the Quality page (owner, PIN):
  TRAINING MATRIX (view qtrain; settings kind 'trainRec' {person, skill TRAIN_SKILLS, own, date, expiry, cert, note}; toolbox talks
  passed + onboarding done added automatically; orange within 60 days / red expired; trainingPdf FSCF-QMS-06 landscape grid);
  RISKS & OPPORTUNITIES (qrisk; kind 'qrisk' RO-nnn, likelihood × impact 1–5, 15+ high, 8–14 medium; "Add a starting list" =
  RISK_STARTERS 8 rows for the owner to review; Reviewed today; riskPdf FSCF-QMS-07); INTERNAL AUDIT (qaudit; kind 'qaudit'
  IA-YYYY-nn, 13 AUDIT_ITEMS with ISO clause numbers, results Conforms / Observation / Minor / Major / N/A; minor / major raise
  NCRs (type audit) on save; Sign and PDF auditPdf FSCF-QMS-08; note on auditor impartiality for a sole director, to be
  confirmed); MANAGEMENT REVIEW (qmr; kind 'qmr' MR-YYYY-nn; mrAuto fills "from the records" per MR_INPUTS from feedback, NCRs,
  objectives, last audit, suppliers, training, risks, last review's actions; outputs + actions "what ; who ; date ; done date";
  Sign and PDF reviewPdf FSCF-QMS-09). All clause numbers "to be confirmed against the standard" (no ISO 9001 copy); wording FSCF
  practice. GUIDE_REV 117.
  Live version 1798038187-4980 (next base_version).
- v0.129.1 (23 Dec 2026, owner uploaded Proline's combined 2026 invoices, 31 pages, PL67358–PL82767 + credit notes PL1276 / PL1516):
  every Proline product on them was already on the stock list at its latest price except two, added by SEED_STOCK4 (stock-seed.js,
  flag stockSeed4): DRPFFN1000-010 Norseal NOR820 1000mm retro-fit drop seal (€35.78, returned on PL1516) and HDL-011 Proline E-0
  blank escutcheon (€4.13 / pair). The invoice PDF was split per VAT period into each period's PROLINE folder in Drive. Owner confirmed
  (23 Dec 2026) he paid Proline €904.65 twice (02/10 and 29/10/2026): noted for Fiona as a credit with the supplier.
  YEAR-END VAT (23 Dec 2026): Drive › 04 FINANCE › 2026 ALL VAT RETURN FOLDERS (1quzpz1ryKwWL98UoB1fJyKDechHgcf-L) with 0 READ FIRST
  (issues for Fiona, invoices + changes PDF, receipts checklist PDF + xlsx, Proline / Inniskeen missing invoices, to-do list, tidy
  script), 1 JAN-FEB, 7 SALES INVOICES (one PDF per period), 8 AIB BANK STATEMENTS (month folders), 9 PERSONAL. The owner runs
  docs/tools/drive-tidy-2026.gs (Apps Script, preview then tidy) to move the period folders in. Google Calendar reminder 30/12/2026 09:00. Live version 1798045288-ad8b (next base_version).

- ROADMAP (owner, 23 Dec 2026: "can this all be folded into the business app … a VAT returns section"): VAT RETURNS section
  (Business tab, owner / PIN). Per 2-month period: load the AIB statement (CSV), match every bank line to supplier /
  subcontractor invoices in the app (POs, stockDel, spend rows), Gmail invoice emails and the period's Drive folder (the
  manual matching done 23 Dec 2026); payee aliases (bank names): "VDP-BAMBI BINS" = Oxigen skip hire, "CHADWICKS GROUP
  LIMITED" = Proline (Chadwicks owns Proline; the 29/10/2026 €904.65 is the Proline double payment), "*MOBI" = AIB mobile
  banking, "Kingscourt Fil" = diesel, "D/D PREMIUM CREDIT" = van insurance. Status per line: have / payment receipt only /
  missing / no VAT needed (insurance, motor tax, transfers); Take photo or Find in email per missing line; auto short missing
  list; sales VAT from app + workbook invoices; period summary marked as an estimate (accountant files the return); Send to
  the accountant = Drive period folder + summary + notes PDF + Gmail draft (never sends). Mock-up first (owner asked to see
  big changes first). 2026 year-end work: Drive › 04 FINANCE › 2026 ALL VAT RETURN FOLDERS, short list "STILL MISSING -
  2026 RECEIPTS (SHORT LIST).pdf" in 0 READ FIRST (generator in the session scratchpad, not kept).
- v0.130.0 (23 Dec 2026, owner: "adding pics of receipts would be great to add to the app and a bi-monthly VAT section, start
  the work"): VAT RETURNS (Business tab card #bh-vat, priced() block; views `vat` + `vatPeriod`, owner guard list). `src/vat.js`:
  periods 'YYYY-p' (p 1–6 = Jan–Feb … Nov–Dec), periodDue = 23rd of the next month (to confirm with the accountant); AIB CSV
  parser (bankLinesFromCsv: header row with Date + Debit / Credit or Amount; Description1–3 joined); lineId from content (fnv) so a
  statement loaded twice / on two devices never doubles; VAT_ALIASES (Bambi Bins = Oxigen, Chadwicks = Proline, Kingscourt Fil =
  diesel, Payzone, Radius; insurance / Premium Credit / motor tax / Revenue / First Citizen van finance / bank charges = 'novat'; *MOBI
  note) + own aliases lists.vatAliases [{w, name, status}] ("Remember" tick on a line); matchLines: receipt with lineId, else same
  amount ±1c within 10 days, else a file in the period's Drive folder whose NAME carries the amount (nameFacts; within 45 days), else
  alias status or missing; hand status (line.hand) kept. salesIn = Business ledger invoices dated in the period (WIP / PROC left out).
  Settings rows kind 'vatLine' {date, desc, out, in, src, file, period, payee, status, hand, note, driveFile} and 'vatRcpt' {date,
  supplier, invNo, total, vat, rtype invoice / receipt / payment / other, fileIds (My files › Receipts), lineId, note, readBy}; both in
  sync.js OWNER_KINDS; supabase/vat.sql adds them to the owner-only settings policy (owner ran it 23 Dec 2026: "VAT records are now owner only").
  Receipt photo = wireCamera (several photos → one receipt with pages or separate), Gallery (images / PDF), editReceipt (photos,
  Read it with Claude = drawingai.js readReceipt (own system prompt, RECEIPT_SCHEMA, effort low; cost note; amount only priced()),
  supplier, date, inv no., total, VAT, type, bank payment it goes with). Period page: tiles (VAT on sales, VAT on receipts read, estimate,
  still missing), filters, line dialog (receipt photo / gallery for that payment, Find in email = openMailbox with words + amount,
  paid to, status, note, Remember), Check the Drive folder (search_files "parentId = '<id>'" + one level of sub-folders; Drive
  connector inside Claude, google.js search_files on the web address; 2026 folders VAT_FOLDERS_2026, later years made under 04 FINANCE
  (lists.vatDrive) on first use; matches stored as line.driveFile), Missing list PDF (FSCF-FIN-02), Send to the accountant (pack PDF
  FSCF-FIN-01 → My files › Receipts + the Drive period folder + Gmail draft with receipts attached up to 18 MB; lists.vatTo, vatNotes;
  never sends). Artifact capabilities: Google Drive search_files added (scripts/artifact-capabilities.json). VAT_REF: VAT Consolidation
  Act 2010 s.76 / Schedule 1 (to be confirmed); matching rules FSCF practice. GUIDE_REV 118. Live version 1798054268-b636 (next base_version).
- v0.130.1 (23 Dec 2026, owner: "the VAT returns should have the year 2026 and on to 2027 with all the months divided into correct
  sections" + "a principal contractor VAT paid and what I owe type of thing"): VAT page year chips always 2026 → next year; each period
  card "Period n · Jan–Feb 2026" with its status chip and a line per month (payments, €, missing); current period outlined copper;
  period page lists bank lines under month headings. Business ledger entries carry rc (app doc vatMode 'rct', workbook register
  vatRate 0) and rcRate (doc vatRate, else 0.135); salesIn gives vat 0 + pcVat = net × rcRate for rc invoices; periodSums rcNet /
  pcVat / rcCount / owe (= VAT charged − receipt VAT). Tiles: VAT you charged · Principal contractor pays · VAT on receipts read ·
  What you owe (estimate) · Still missing; pack PDF rows the same, RC marked. RC_NOTE cites Revenue VAT on construction services / RCT,
  VATCA 2010 s.16 (to be confirmed). NOT done: FSCF as principal contractor (subcontractor invoices to FSCF under reverse charge: FSCF
  self-accounts VAT and claims it back, normally net nil) – offered to the owner. GUIDE_REV 119. Live version 1798054702-6f47.
- v0.130.2 (23 Dec 2026, owner: "I should be able to add multiple photos at one time for receipts"): Gallery button reads "Gallery
  (pick several)"; several photos → "Each a different receipt" (default) / "Pages of one receipt"; then `fillReceipts`: Later / One by
  one (editReceipt for each in turn) / Read all with Claude (aiKey only; readReceipt per receipt, fills blanks, cost note, then offers
  to check each). GUIDE_REV 120. Live version 1798054889-c344 (next base_version).
- v0.130.3 (23 Dec 2026, owner: "I prefer the layout the way it was, it's all bunched to the left now"): VAT period cards back to the
  v0.130.0 layout (title "Jan–Feb 2026", status chip on the RIGHT), month lines kept but short ("Jan 3 payments · € · 1 missing"). Live version 1798054981-2ff8 (next base_version).
- v0.130.4 (23 Dec 2026, owner: "the arrows at the top go nowhere"): VAT period ‹ / › buttons did nothing because viewKey has no vatP
  (same key → render() does not redraw). They now set state.vatP and call renderVatPeriod directly. RULE: moving between two pages of
  the SAME view with a key that viewKey doesn't include needs a direct re-render (or add the key to viewKey).
  Live version 1798055131-2245 (next base_version).
- v0.131.0 (23 Dec 2026, owner: "does the vat section update when I upload my invoices and excel … the FSCF tab should fill in a lot
  of the bank lines … a physical copy of the invoices"): (1) vatData adds the FSCF tab of the imported workbook (book.ledgerRows) as
  bank lines (id 'vatwb-…', src 'wb', never stored, so each re-import updates them; `tab` = sub-category · ref · note shown on the
  row). A stored CSV line with the same amount within 3 days wins (shown once); a workbook line the owner edits is stored under its
  id. Sales side already came from the ledger (updates on import). (2) Sales invoices: tap a row → salesRowDialog: PDF copy
  (salesPdf: app invoice = quotePdf of the doc; workbook invoice = rebuilt from its register entry, note "Copy made by the app from
  your workbook tab …", warns when the register total differs), Add your own copy / Photo of it (My files › Sales invoices,
  file.salesRef, used first), Open your copy. "All sales invoices (one PDF)" (vat.js mergePdfs, pdf-lib) and Send to the accountant
  tick adds it to Drive + the email. readWorkbook register now keeps preLims / fuel (next import). GUIDE_REV 121. Live version 1798058233-2598 (next base_version).
- v0.131.1 (23 Dec 2026, owner: "wages or drawings should not appear in VAT returns … Payzone showing as missing … go through every VAT return in Drive"):
  vatData splits off `draws` (isDrawing: FSCF tab cat EQUITY / CAPITAL/DRAWINGS, or WAGES / DRAWINGS / capital words on the line;
  a line put back by the owner has vatKeep) → view `drawings` (renderDrawings: by month, totals, "Put back in VAT"), card #vat-draws
  on the VAT page; FSCF rows dated before 2000 dropped. vatDriveFiles walks sub-folders 3 deep, every page, each file keeps `path`
  (folder names). vat.js matchLines: after amount match, FOLDER_RULES (bank words → supplier files / folders, from the 23 Dec 2026
  check of all 2026 Drive VAT folders) and COUNT_RULES (fuel, parking, tolls, food: one unnumbered receipt in that folder per
  payment); food / hotel with no receipt = status 'noclaim' (NOCLAIM_REF: VATCA 2010 s.60(2)(a)(i), to be confirmed with the
  accountant), counted with "no receipt needed". Matches saved with byFolder / byCount when Check the Drive folder runs (owner must
  tap it per period). GUIDE_REV 122. Report for the owner in Drive › 0 READ FIRST "WHAT IS REALLY MISSING - 2026 (CHECKED 23-12-2026)".
  Live version 1798059220-2711 (next base_version).
- v0.131.2 (23 Dec 2026, owner: Payzone / Radius / Cortubber still missing in Sep–Oct, "you are not looking hard enough"): the matching
  only ran after tapping Check the Drive folder. Now `vatCheckDrive(key)` runs by itself the first time a period with missing payments
  is opened (state.vatAuto, once per session) and saves the matches; VAT page "Check all <year> Drive folders" (#vat-chkall).
  search_files pageSize 100. Tested with the REAL Sep–Oct Drive tree + real FSCF tab rows through a stand-in connector
  ($S/vt/t10.cjs): 108 payments → 90 matched, 7 missing (Exitex 07/09, Microsoft ×2, Amazon, Wesco ×2, Kingscourt Fil).
  GUIDE_REV 123 (text). Live version 1798059493-db39 (next base_version).
- v0.131.3 (23 Dec 2026, owner: "check the folder and update it, it's still the same"): VAT_DRIVE_2026 (src/vat-drive-2026.js; the data,
  586 file titles + folder paths of the 2026 VAT Drive folders read 23 Dec 2026, is in private/vat-drive-2026.json, gitignored, built in
  via the __VAT_DRIVE__ define; a build without it has no list) so matching works with no Drive connection. periodDrive: live read if
  done, else built-in, plus the previous / next period's files marked `away` (used for amount, number and word matches only). matchLines
  also matches a 5+ digit number from the FSCF tab line, or every 4+ letter word of the bank line, in a file name. vatDriveFiles reads
  even when driveStatus says 'nofiles'. Missing on real data: Jan–Feb 3, Mar–Apr 13, May–Jun 7, Jul–Aug 20, Sep–Oct 5, Nov–Dec 17.
  Live version 1798059817-07ff (next base_version).
- v0.131.4 (23 Dec 2026, owner: "flag shed on 11 Aug for the accountant … KSA payments flagged too … glass SUN001 should be the
  Glass Centre"): FOR THE ACCOUNTANT flag. vat.js VAT_STATUS.acct, ACCT_RULES (KSA = accountant's fees, no receipts; SHED = paid
  from the business account by mistake), acctNote(l) (line.acct + acctNote = owner's own flag from the payment dialog tick, note box
  = reason). matchLines sets x.acctNote on every flagged payment; a missing / receipt-only one becomes st 'acct' (not counted missing).
  Period page: copper row + flag line (.vat-acct, .vat-acct-n), tile and filter "For the accountant", listed first on the missing list
  PDF and the pack PDF, named in the email draft. Alias GLASS SUN → Glass Centre (invoice 342639, emailed 21/08/2026, filed in the
  Sept–Oct folder). Five Google Play €22 invoices (16 Aug–16 Dec 2026) uploaded by the owner, filed in the period Drive folders and
  added to private/vat-drive-2026.json. ui.js icon 'flag'. GUIDE_REV 124. Live version 1798060854-3897 (next base_version).
- v0.131.5 (23 Dec 2026): owner uploaded Microsoft 365 invoices 15/10, 15/11, 15/12/2026 (€22 each): filed in the Sept–Oct / Nov–Dec
  Drive VAT folders and added to private/vat-drive-2026.json. Still needed from Microsoft: 16/09/2026 €22 and 17/08/2026 €15 (store),
  Microsoft Excel €10 on 07/04, 05/05, 03/06. Live version 1798061025-4cec (next base_version).
- v0.131.6 (23 Dec 2026): Microsoft 365 invoices 15/08 (€15) and 15/09/2026 (€22) uploaded by the owner, filed (Jul–Aug, Sept–Oct
  folders) and added to private/vat-drive-2026.json. Microsoft still needed: Excel €10 on 07/04, 05/05, 03/06/2026.
  Live version 1798061311-094d (next base_version).
- v0.131.7 (23 Dec 2026, owner: "yes"): Thomas Reilly invoices 396 (03/07, €790), 397 (02/07, €270), 398 (02/07, €120), 399 (14/07,
  €636) from his email 15/07/2026 (photos → PDF) and Marcello Antolovi (MAPD) invoice 159 (13/07, €450, emailed 13/07 as .docx →
  PDF) filed in Drive › VAT JULY AUG; all paid 15/07/2026 (TR at 80 %, 20 % RCT; file names carry invoice and paid amounts so the
  app matches them). Added to private/vat-drive-2026.json. Jul–Aug missing now 13. Live version 1798061454-0073 (next base_version).
- v0.131.8 (23 Dec 2026): more 2026 receipts from the owner's emails / uploads filed in the Drive VAT folders and added to
  private/vat-drive-2026.json (details there, not in the repo). vat.js matchLines: a Drive file naming several amounts (one order
  paid in parts) covers one payment per amount. Live version 1798062208-b8bf (next base_version).
- v0.131.9 (23 Dec 2026): another sweep of email and Drive; more 2026 receipts filed in the Drive VAT folders and added to
  private/vat-drive-2026.json (details there, not in the repo). Live version 1798062815-e6a5 (next base_version).
- v0.132.0 (23 Dec 2026, owner: "anything from my personal funds should be kept to one side on the app for now but the receipts
  should still go into the proper VAT returns folder"): quotes.js readWorkbook reads the OWNER-FUNDED table under his FSCF tab
  ledger (header "Ledger Row | Date | Description | Funding Source | … | Owner-Funded Amount", EQUITY rows skipped) into
  book.ownFunded [{row, source, amount, desc}]. vatData marks workbook lines whose ledger row is in it (l.own = funding source)
  and returns them as `own`, out of the periods. View `ownpaid` (renderOwnPaid, VAT page card #vat-own "Paid from your own
  money"): by month, matched to receipts with matchLines per period (Receipt found / No receipt yet), tap = editVatLine. Needs a
  re-import of the workbook. More 2026 receipts filed in the Drive VAT folders (private/vat-drive-2026.json). GUIDE_REV 125.
  Live version 1798063781-27cf (next base_version).
- v0.132.1 (23 Dec 2026): more 2026 receipts filed in the Drive VAT folders and added to private/vat-drive-2026.json.
  Live version 1798063987-a921 (next base_version).
- v0.133.0 (24 Dec 2026, owner: "every[thing] done on the roadmap today … left without my input"): (1) sign 11 'wetpaint'
  CAUTION WET PAINT / PLEASE DO NOT TOUCH (warning triangle, yellow tone; refs colours, warn, reg160; FSCF-SIGN-11 REV 0).
  (2) Manifest "shortcuts" (press and hold the installed web-address app icon): ?go=newsite | scan | time, handled at start
  (skipped on the gate page / portal). (3) Site › Materials needed › Make a PO (owner): matsToPo groups coded stock items by
  preferred supplier, order = need − qty in stock, pick a supplier → draft PO (newPo with items + projectId). (4) VAT period:
  subcontractors paid under RCT (spendData rows, payee kind subcontractor or sub-category SUBCONTRACTORS) → tile + fold
  "Subcontractors (reverse charge)": invoice value × 13.5 % (SUB_RC_RATE), due and claimed back = net nil, SUB_RC_NOTE (to
  confirm with the accountant); periodSums(ms, sales, subs) → subCount / subNet / subVat, also on the accountant's pack PDF.
  __qa.matsToPo for tests. GUIDE_REV 126. Every roadmap item that needs no input from the owner is now done; what is left
  needs him (see docs/FSCF-APP-FINISH-ROADMAP.pdf). Live version 1798098258-e14a (next base_version).
- v0.133.1 (24 Dec 2026, owner: Checks due card "in white"): --card was never defined, so every `var(--card, #fff)` box (Checks
  due on Home, forms, delivery rows, categories…) stayed white in dark mode with light writing. --card now set in the light and
  both dark :root blocks (= --surface). Live version 1798098555-23bc (next base_version).
- v0.133.2 (24 Dec 2026, owner: "yes load Frazers"): SEED_STOCK5 (stock-seed.js) = TIM-011 rigid angle, TIM-012 cloaking profile,
  TIM-013 shaker skirting, TIM-014 / 015 white deal 3x2 / 6x2, from Drive "FSCF Ireland Stock List.xlsx", Frazers preferred, qty 0,
  last price ex VAT; 012–015 marked bought per job; flag stockSeed5. Nothing left on the roadmap that can be done without the
  owner. Live version 1798098876-c73c (next base_version).
- v0.133.3 (24 Dec 2026): more 2026 receipts from the owner's uploads filed in the Drive VAT folders (named copies so the app can
  match them) and added to private/vat-drive-2026.json. Live version 1798099570-f065 (next base_version).
- v0.133.4 (24 Dec 2026, owner: "CRE is Christy Reilly Electrics"): payee-seed-cre renamed (flag creName1, only if it still says
  Roan Byrne); VAT alias CRE → Christy Reilly Electrics (CRE). Two more email receipts filed in the Drive VAT folders and added to
  private/vat-drive-2026.json. The Jul–Aug pack emailed to the accountant (05/09/2026) was checked: the receipts still missing for
  that period were not in it. Mar–Apr and May–Jun packs are over the 12 MB download limit. Live version 1798100123-3dc8 (next base_version).
- v0.133.5 (24 Dec 2026): a subcontractor invoice from the owner's photo filed in Drive and linked to its payment (spend.js
  ROW_SEED4, flag spendSeed4); another receipt whose ledger date differs from the receipt date filed under the ledger date.
  The Mar–Apr pack the owner unzipped into Drive was searched: nothing new for the items still missing. Details only in
  private/vat-drive-2026.json. Live version 1798100479-81fc (next base_version).
- v0.133.6 (24 Dec 2026): one more email receipt filed (details in private/vat-drive-2026.json); vat.js ACCT_RULES flags the van
  ply lining payment as "owner chasing the invoice". LESSON: never put a second amount (e.g. a foreign-currency price) in a
  receipt's Drive file name: the app matches amounts in names, so it ticked off unrelated payments of that amount.
  Owner's Sept–Oct pack (zip upload) checked: every receipt in it was already in Drive. Live version 1798100821-4200 (next base_version).
- v0.133.7 (24 Dec 2026, owner): Photo-Me payment flagged for the accountant (ID badge photo, no receipt; vat.js ACCT_RULES).
  Live version 1798100954-4f8d (next base_version).
- v0.133.8 (24 Dec 2026, owner: receipts "counted as missing on the website"): the web address build has no private built-in Drive
  list, so every payment showed missing there. A live Drive read now saves the folder list as a synced settings row
  (id vatdrv-<period>, kind 'vatDrive', owner-only kind in sync.js; supabase/vat2.sql adds it to the owner-only policy: OWNER
  MUST RUN IT); builtinDrive falls back to it. VAT page on the web address: "Sign in with Google and read Drive" banner when a
  year's lists are missing or over 12 h old; signed in → every folder of the year read once per session. Tested with a
  web-like build ($S/vt/t27.cjs): 38–87 missing per period before, 1–5 after. One more email invoice filed in Drive.
  Live version 1798101428-6216 (next base_version).
- v0.133.9 (24 Dec 2026, owner: "one last thorough sweep of my mails"): every item still missing was searched in Gmail (names,
  amounts, suppliers, both July–Aug packs sent to the accountant incl. the REV 1 resend) and Drive; one email invoice and one
  receipt on a combined scan filed as named copies (details in private/vat-drive-2026.json). What is left is not in his email
  or Drive (paper shop receipts, a subcontractor invoice he holds, one online receipt sent to another mailbox).
  Live version 1798101750-3525 (next base_version).
- v0.133.10 (24 Dec 2026): one more online receipt from the owner's upload filed (details in private/vat-drive-2026.json).
  Live version 1798102067-2ba7 (next base_version).
- v0.133.11 (24 Dec 2026, owner: "do all returns match my bank statements"): every line of the AIB business statements in
  Drive (pp 1–44, 11 Mar – 3 Dec 2026, totals agree with the closing balance) was matched to the FSCF tab: all in. Fixed
  vatData: an owner-funded table entry now applies only to a ledger line with the same amount (its row number can be out);
  otherwise the nearest line with that amount and a shared word. Live version 1798102356-8b6d (next base_version).
- v0.134.0 (24 Dec 2026, owner: "can a report be generated from that VAT returns page … a copy of all invoices too … and a report of
  my bank statements or FSCF tab"): VAT page button "<year> year report (PDF)" → dialog with ticks: vat.js vatYearPdf (FSCF-FIN-03,
  landscape: six periods side by side + year column, kept-out totals (drawings, own money), bank check line, flagged, missing,
  sales list), vatBankPdf (FSCF-FIN-04: every FSCF tab line of the year incl. drawings / own money, status per line, month subtotals,
  status totals), all sales invoices (salesAllPdf) and supplier invoices / receipts per period (receipt photos in the app + matched
  Drive files via driveDownload, merged; Drive not reachable → said once). Files in My files › Receipts; done dialog lists them.
  GUIDE_REV 127. Live version 1798103064-52c1 (next base_version).
- v0.134.2 (24 Dec 2026, owner: notes for the accountant, numbered bank lines with the missing ones highlighted and listed, wages &
  drawings, "a full end of year report … if it was ever audited", "a link to download all the receipts … by VAT return period"):
  year report dialog: Notes for the accountant (lists.vatYearNotes[y], printed at the top of both reports), tick "Save the whole file
  in Google Drive" (each period's receipts PDF → its period folder via vatDriveFolder, the rest → the year root folder; fileToDrive).
  vatYearPdf page 1 = contents of the audit file with Open in Drive links + per-period links (Drive folder, receipts in one PDF,
  year folder; autoTable didDrawCell doc.link); then figures (+ Wages & drawings row per period), lists with bank line numbers;
  last page "How this report was made (for an audit)" + references. vatBankPdf: No. column (date order, same numbers in the year
  report), missing red / flagged orange / wages blue rows + legend, end lists (missing, flagged, wages & drawings by month + lines).
  The accountant only opens the links once the owner shares the year folder with him in Drive. GUIDE_REV 129.
  Live version 1798103561-ea82 (next base_version).
- v0.134.3 (24 Dec 2026, owner uploaded his personal credit card statements): business lines found on them are kept in
  private/card-paid-2026.json (gitignored, built in as __CARD_PAID__, copied once into the synced owner-only settings row
  vatdrv-card kind 'vatDrive' so the web address has it). vatData ties each to its FSCF tab line (amount ± 3 days): counted as
  own money, row shows "card statement line on file". Per-period extracts (business lines only, cut from the statements; personal
  spending left out) are in the Jan–Feb, Mar–Apr and May–Jun Drive VAT folders and listed with Open in Drive on the year report
  contents. A card line is proof of payment only, not a VAT invoice. Live version 1798104547-6c14 (next base_version).
- v0.134.4 (24 Dec 2026, owner: some payments the owner-funded table calls "Tesco credit card" were paid from the business
  account): private/card-paid-2026.json carries the business AIB statement lines (bizLines, date + amount, rev 2); vatData drops
  the own-money mark from any FSCF tab line found on the business statement (± 3 days), unless it is a confirmed card line. The
  synced row vatdrv-card is re-copied when the built-in rev is newer. Three supplier invoices from his email filed in the May–Jun
  Drive VAT folder (details in private/vat-drive-2026.json). Live version 1798105118-58c4 (next base_version).
- v0.134.5 (24 Dec 2026, owner: "remove the Sunbeam 0 invoices, I never sent them"): business.js leaves out every workbook
  invoice tab with no value whose status is not P / UP (never sent), everywhere (Business, VAT sales, reports). readWorkbook
  reads the FSCF tab capital table beside the owner-funded one (J–O) into book.capitalIn. The VAT year report has a table
  "Your money in and out of the business": own-money costs, each capital line, total put in, each "monies returned" ledger
  line, still owed (estimate), wages & drawings. INVOICES AND QUOTES REV 76 (made in the session from REV 75 for the owner to
  upload): own-money table corrected (business-account lines out, missing card lines in). __qa.importBook for tests.
  Live version 1798106163-4f46 (next base_version).
- v0.134.6 (24 Dec 2026, owner: "the HERE INV-001 created in the app is a test, remove it"): `removeTestInvoice` in main.js
  (at start and after every sync, owner devices) deletes (tombstone, syncs to every device) app invoices numbered INV-001
  whose customer / site text has the word HERE. Nothing else is touched. Live version 1798107168-37c7 (next base_version).
- v0.134.7 (24 Dec 2026, owner: a receipt's real date was in March, not June): receipt moved to the Mar–Apr Drive VAT folder
  and the built-in Drive list (private/vat-drive-2026.json) updated; INVOICES AND QUOTES REV 77 made in the session (FSCF tab
  ledger date corrected) for the owner to upload and import. Live version 1798107883-046a (next base_version).
- v0.134.8 (24 Dec 2026, owner: "name the receipts properly … in caps"): 142 receipt files in the 2026 Drive VAT folders given
  capital names (supplier - invoice no. - date - amount (what)); the built-in Drive list (private/vat-drive-2026.json) uses the
  new names. Files the owner uploaded can't be renamed through the connector, so the renames are done by an Apps Script the owner
  runs (kept in the session scratchpad, not in the repo: it holds file names). Matching checked: same result as before.
  Live version 1798108831-e5a1 (next base_version).
- v0.134.9 (24 Dec 2026, owner: "paid from my own money only has the one number … should also have a capital returned card"; "no receipt
  needed is deceptive"): VAT page has cards "Capital you put in" and "Capital returned to you" (FSCF tab capital table / MONIES RETURNED
  lines) beside Paid from your own money; that page gets a "Your money in and out" panel (costs paid, capital in, total put in, capital
  returned, still owed = put in − returned, estimate) with folds listing each capital / returned line. Status 'novat' renamed "No VAT
  charged" (insurance, tax, loans, bank charges: the policy / statement is the proof) everywhere incl. the year report and pack PDF.
  Live version 1798110037-931e (next base_version).
- 24 Dec 2026: owner ran supabase/vat2.sql ("sorted"): VAT records and the synced Drive folder lists (kind 'vatDrive') are owner only.
- v0.135.0 (24 Dec 2026, owner: snap receipt button + Google sign-in button on Home, "3 across the top and 3 under, same size"):
  Home round buttons in a grid (`fitRoundRow`, CSS --rnd-cols = ceil(n / 2), at least 3): Notes · Scan · Receipt (· Google) /
  Lock · Sync · Backup (7 buttons = 4 + 3). Receipt (#qk-rcpt, owner only, PIN if locked) → `snapReceipt`: camera (wireCamera),
  addReceipts / fillReceipts (details or Read with Claude) → My files › Receipts, then `receiptToDrive` files each photo in the
  VAT period's Drive folder (vatDriveFolder) named `receiptDriveName` = SUPPLIER - INV NO - DD-MM-YYYY - TOTAL (P2 for pages);
  rc.driveIds / driveAt kept so it goes once; undated receipts wait for a date; `receiptsToDrive` retries after a Drive backup
  (receipts from 24 Dec 2026 on). Google (#home-google, web address only, owner): grey = sign in from the tap; green = dialog
  (account, Sign out, Sign in again). GUIDE_REV 130 (Receipt, Google entries, OWNER_ONLY, guide-shots SPEC). __qa.rcptDrive / rcptName.
  Live version 1798113019-2cc6 (next base_version).
- v0.135.1 (24 Dec 2026, owner: the round buttons "look bad … not aesthetic"; picked option B of mock-up
  https://claude.ai/artifact/5pGuqCzCo93hjiMShjZhhr, mockups/home-buttons.html): Home shortcuts = ONE charcoal bar (.round-row grid,
  one column per button via --rnd-n set by fitRoundRow, copper bottom edge, thin dividers), copper icons, white words; states as a
  small dot (::after): Lock grey / green unlocked, Google grey / green, Sync grey / green / orange, Backup green / orange / red.
  Same ids and taps as before. CSS block "v0.135.1" at the end of styles.css. GUIDE_REV 131 (text only).
  Live version 1798113888-4cbd (next base_version).
- v0.135.2 (24 Dec 2026, owner: on the laptop the bar's "sizes … all skewed", "lose the wee circular idols", phone app "crashed
  twice"): Home bar buttons fill their columns (justify-items stretch, width 100%) so the dividers sit evenly; on ≥ 700 px icons
  24 px, words 11 px; status dots gone (::after display none; the classes stay, backup age still in the button's title).
  GUIDE_REV 132 (text only). Crash: not reproduced here (Home idle 12 s on the S9+: no redraw loop, heap steady ~21 MB, no
  errors); asked the owner where (Claude app or web address) and what he was doing.
  Live version 1798114855-f099 (next base_version).
- v0.135.3 (24 Dec 2026, owner: the web address on his phone went white with "Aw, Snap" twice = Chrome ran out of memory): not
  reproduced; Home idle and the automatic App guide PDFs measured fine (heap peak ~30 MB). Memory fixes in camera.js: each shot's
  full-size canvas freed at once, thumbnails' object URLs revoked and the stream detached on Done / Cancel; wireCamera on an input
  with no <label> sets input._live, so Home › Receipt and the VAT Receipt photo open the app's own camera on the web address
  (before, they opened the phone's camera app, and Android can close Chrome's page in the background while it is open → reload
  / Aw, Snap). Asked the owner which screen he was on when it happened.
  Live version 1798115054-6f11 (next base_version).
- v0.135.4 (24 Dec 2026, owner: "Aw, Snap" on the web address "sitting idle"): CAUSE = the once-a-day automatic Drive backup
  (autoBackupTick every 15 min, runs once signed in to Google, i.e. after the new Home Google button) built the WHOLE backup in
  memory (every photo / receipt / library PDF as base64, then JSON copies) → the phone ran out of memory; it retried 15 min later.
  backup.js backupToDrive now streams: records read and serialised one at a time (async generator), each part (≤ 12 MB, with
  settings + quotes as before) sent and dropped before the next; parts named _part1, _part2… (a single part has no suffix);
  `parts` count only known at the end. Test ($S/vt/bk.cjs): 80 MB of files → 10 parts, heap peak ~41 MB. backupFile / Save a
  file (manual, failure box only) still builds in memory. __qa.bkDrive.
  Live version 1798115207-bf8a (next base_version).
- v0.136.0 (24 Dec 2026, owner: Samsung watch → "notifications yes"): PHONE NOTIFICATIONS, no server. `src/notify.js`: buildPlan
  (next 30 days: daily van check 07:30 for 14 days, van dates 30 / 7 / 0 days before 09:00, ladder checks 07:30, tasks 08:00,
  inspections due per site 08:30, owner: backup 3 days after the last Drive backup; times FSCF practice), kept in Cache Storage
  'fscf-notif' (./__notif/plan, ./__notif/seen = keys shown once, kept by sw activate). main.js notifTick (25 s after start,
  every minute, also in the background) rebuilds the plan (notifPlanData) and fireDue → reg.showNotification. sw.js periodicsync
  'fscf-notif' (registerPeriodic minInterval 6 h; installed web-address app on Chrome Android only; Chrome decides timing) runs the
  same fireDue; notificationclick focuses / opens ./?go=hs|tasks|sched|home (notifGo; postMessage when a window is open).
  Settings › Notifications (#s-notif, drawNotifPanel): Turn on, kinds (lists.notifKinds, backup owner only), Send a test, watch
  note (Galaxy Wearable must allow Chrome). Not inside the Claude app. Tested ($S/vt/nt.cjs, permission stubbed): van, 2 ladders,
  task, backup shown; second run shows none. GUIDE_REV 133. LAPTOP PIN (owner: "massive drawing on the right … green ring"):
  ≥ 900 px with a pin open, the pin panel's own drawing picture (.door-map) is hidden, the open pin has a green ring
  (.pin.is-selected .pin-head box-shadow) and the drawing is no longer greyed (backdrop transparent). Phone unchanged.
- ROADMAP (owner, 24 Dec 2026): (1) SAMSUNG WATCH APP (Wear OS, Play Store; Google Play developer fee about $25 once; company
  account needs a free D-U-N-S number): sign in / out of the timesheet, next visit, van check, quick voice note. (2) OWN APP:
  the FSCF app as a real Android app (Play Store, $25 once; iPhone App Store $99 / year if ever needed) and on his own domain.
  Running cost estimate given to the owner 24 Dec 2026 (prices to check when built): Supabase Pro about $25 / month (100 GB file
  storage, 250 GB download included; extra about $0.021 / GB / month stored, $0.09 / GB downloaded), Cloudflare free, domain
  about €20 / year. Photos ~0.4 MB each after the app's compression; a busy operative ~10,000 photos a year ≈ 4–5 GB / year,
  so 5 users ≈ 25 GB / year, inside 100 GB for about 4 years. (3) OPERATIVE RECEIPTS for the owner's review (asked 24 Dec 2026).
  (4) SERVICE TIMER follows sign in / out on all floors of a visit (asked 24 Dec 2026).
  v0.136.0 live version 1798116205-5d53 (next base_version).
- v0.136.1 (24 Dec 2026, owner: "only time logged against a service should show on its clock … logging out to do another task
  would pause the timer and logging back in would continue it on all floors"): signInOut → `svcFollowsSignIn(siteId)`: sign out
  or switch to other time / another site pauses every running live service of the other sites (all floors); sign in / switch to
  a site resumes every paused, not-ended service of that site; toast says how many floors. Manual Pause / Resume unchanged.
  __qa.svcFollow; tested ($S/vt/svc.cjs). GUIDE_REV 134 (text only).
  Live version 1798116271-2b0c (next base_version).
- v0.137.0 (24 Dec 2026, owner: operatives' receipts for review; "I won't be getting an API key for some time"): TEAM RECEIPTS.
  Operatives: Home Receipt button (now shown to everyone) → view `claims` "My receipts": Snap a receipt / Gallery → newClaim
  (photos = files projectId 'expenses' folder Receipts, byUid) → editClaim: shop, date, paid with (own card / cash / other), total
  (required), VAT, what for, site → settings row kind 'expense' {by, byUid, byName, status sent / back / ok / paid, backNote, okAt,
  rcptId, paidAt, paidHow, log}. Only their own shown (claimList). Owner: Business tab card #bh-claims "Team receipts" (n to check)
  → same view (priced guard): To check / Sent back / Approved: to pay back (totals per person) / Paid back; reviewClaim: photo +
  figures, Read it with Claude, Send back (reason), Save, Approve (photos copied into My files › Receipts, new vatRcpt with claimId,
  note "Paid by X · … · to pay back", receiptToDrive), Mark paid back (date, how). supabase/claims.sql (restrictive policies:
  operatives only read / write their own 'expense' rows and 'expenses' files): OWNER MUST RUN IT before operatives use it.
  READ WITH CLAUDE WITH NO API KEY: receiptReader() = 'key' (lists.aiKey) or 'plan' (inside the Claude app: artifact capability
  sample {images: true}, declared 24 Dec 2026, in scripts/artifact-capabilities.json) → readReceiptAny (sample.json + RECEIPT_PROMPT);
  used by the owner's own receipts too (editReceipt, fillReceipts). Not on the web address without a key (team receipts sync only
  there, so the owner reads them by typing there, or opens the Claude app after they reach that device — the Claude app can't sync).
  GUIDE_REV 135. Tested ($S/vt/cl.cjs, stand-in Claude). Live version 1798118020-a0ca (next base_version).
- 24 Dec 2026: owner ran supabase/claims.sql ("that's done and fine"): team receipts are private per operative in the database.
- 24 Dec 2026 (owner: "a script to tidy my Drive and a step by step guide"): one combined Apps Script = docs/tools/drive-tidy-2026.gs moves
  (not yet run: period folders were still in the old VAT RETURNS 2026 folder) + the 142 receipt renames, functions preview / tidyAll,
  steps written at the top. Kept in private/FSCF-DRIVE-TIDY-2026.gs (gitignored: holds file names) and uploaded to Drive › 0 READ
  FIRST as "FSCF DRIVE TIDY SCRIPT 2026 (COPY INTO SCRIPT.GOOGLE.COM).txt" (1lmIzS8UNkCXrA8gzbo3VCYDSF0rly_S5). Moves keep file ids, so
  the app's VAT matching is unaffected.
- 24 Dec 2026 (owner: "create a tab called FSCF APP PRICING … using the large PD … new door types … side panels need extra framing
  and fixings … 30 and 60 min"): INVOICES AND QUOTES REV 78 made from REV 77 (package edit, his styles and tabs untouched; new tab after
  LARGE PD, 504 formulas checked with a LibreOffice recalc). Price list: types 1–28 (FSCF-DT-01) × E30Sa4 / E60Sa4; doorset materials
  linked live to the matching LARGE PD model row (DX), labour input, margin input, acute / non-acute residential multipliers as LARGE PD
  columns H / I. Extra-over build-ups (LARGE PD item columns + row 3 unit prices; quantities FSCF estimate, yellow): side panel, over
  panel single / wide / extra wide, small vision per leaf, leaf and a half. Generator: session scratchpad dp/build.py (not kept). Copies
  in private/ (gitignored). Workbook too big for the Drive connector (10 MB): owner to upload it; review PDF is in the Pricing Hub folder.
  Not yet in the app (ask before linking door type prices into quotes).
- 24 Dec 2026 (owner: "PDF breakdown is good but I need it in Excel very much like my LARGE PD so I can check you have all elements"):
  INVOICES AND QUOTES REV 79 (made from REV 77, replaces REV 78): FSCF APP PRICING tab rebuilt in the LARGE PD layout (same
  columns, styles and widths): rows 1–6 = LARGE PD headers, row 3 unit prices linked to 'LARGE PD'!J3:DV3; rows 7–34 E30Sa4
  types 1–28, rows 35–62 E60Sa4; every quantity = ='LARGE PD'!<col><model row> (white) or + n × extra-over row (peach);
  DX SUMPRODUCT, DY = 600 + extra-over labour, EH, EI, EJ ×1.3, F / G / H ×1.2 / I ×1.15. Rows 65–76 = extra-over build-ups
  EO-SP / OPS / OPW / OPX / SV / BL per rating (yellow quantity + labour inputs). Notes 78–86. 3,035 formulas, LibreOffice recalc
  0 differences; prices equal REV 78. Generator: session scratchpad dp/build2.py (reuses build.py's tables). Copy in private/.
- 24 Dec 2026 (owner: "I want it separate" → own Excel file): FSCF APP PRICING REV 1.xlsx (390 KB) = two tabs, FSCF APP PRICING (the
  REV 79 tab) + a copy of LARGE PD (from REV 77); made by session scratchpad dp/sep.py (keeps only those two sheets, styles, shared
  strings, theme). LibreOffice recalc: 3,035 + 418 formulas, 0 differences. Drive › Pricing Hub folder (file 1oIKlxPn5F8KQWf9DM80TZ9fFbH-6La7j);
  copy in private/. INVOICES AND QUOTES stays at REV 77 (REV 78 / 79 with the tab inside are not needed). Its LARGE PD is now a copy:
  unit price changes go in this file's LARGE PD tab.
- 24 Dec 2026 (owner: "side or over panels included in each type … DADD should include a single or double floor spring … extra labour
  180 euro per spring"): FSCF APP PRICING REV 2.xlsx (Drive Pricing Hub, file 1_9vGUJoFaOOl-vfXBTD9XQP0WCbGJy2R; copy in private/).
  The separate extra-over rows are gone: each type row is complete, peach cells = ='LARGE PD'!<cell>+<panel amount> written in,
  column D names what is included. DY = 600 + 180 × AP (floor springs, as the LARGE PD: DASD 1, DADD 2 at €900 each in AP)
  + panel labour (side €200, over €100 / €150 / €200). Only double acting types changed (+€234 per spring with ×1.3). Generator:
  scratchpad dp/build3.py (made by mk3.py from build2.py) + sep.py. LibreOffice recalc 0 differences.
- v0.138.0 (24 Dec 2026, owner: "go with these prices, add to the app and to the REV 79 Excel and the FSCF PRICING HUB 2027"):
  REPLACEMENT DOORSET PRICES. `src/dtprices.js` DT_PRICES ['type-30|60', material, labour] = the 56 rows of FSCF APP PRICING REV 2
  (DX, EH; full precision), DT_MARGIN 1.3, DT_BUILDING acute_res ×1.2 / nonacute_res ×1.15 (LARGE PD H / I), dtMinutes(doorType)
  (E / EW / EI / FD 30 or 60; FD rows priced as E30Sa4 / E60Sa4, to confirm), doorsetPrice(dtype, doorType, plan.building,
  costing.dt). Pin › Replacement `#rep-dset` (drawDset): priced() + replacement 'df' + fd kit → price, materials + labour × m.
  pdExtra: such a door gets ONE row "DOORSET TYPE n E30Sa4 [ACUTE RESIDENTIAL]" (from 'doorset', own cost / labour, m = margin on
  the row) and its repair materials / routing / MAINT are not priced (fail item rows stay at €0). priceDoors / pdSheet / bookwriter:
  a row with `m` uses F × m instead of the PD multiplier; the quote set-up "Doors at selling price" too. Costing page: "Replacement
  doorsets" folds (30 / 60 min), material / labour overrides in costing.dt {key: {mat, lab}}. GUIDE_REV 136 (Costing › Replacement
  doorsets; A pin › Replacement › Doorset price in OWNER_ONLY). Tested $S/dtp/t.cjs (Type 7 acute €7,299.24; Type 1 FD60S
  €2,207.53). WORKBOOKS: INVOICES AND QUOTES REV 80 (REV 77 + FSCF APP PRICING tab after LARGE PD; 8.7 MB, too big for the Drive
  connector: owner uploads it) and FSCF PRICING HUB 2027 REV 3 (REV 2 + the tab after its LARGE PD, identical to REV 77's; Drive
  Pricing Hub 1lab_XUbNxl_hQCqbz9CDOxj8aIGiO6TG); both by scratchpad dp/build3.py, LibreOffice recalc 0 differences, prices = REV 2.
  Live version 1798127604-3913 (next base_version).
- v0.138.1 (24 Dec 2026, owner: "the JOHN quote A-001 on the app should be removed and deleted"): removeTestInvoice also deletes
  (tombstone, syncs) app quotes numbered A-001 whose customer / site / title has the word JOHN. Workbook quotes not touched.
  Live version 1798128162-6b1d (next base_version).
- v0.138.2 (24 Dec 2026, owner: "only €50 difference between 30 and 60 … 30 min leaf €200, 60 min leaf €290, update everything"):
  his LARGE PD had FD30 M.T.O (AI3) and FD60 M.T.O (AJ3) both at €310. Set to €200 / €290 (owner) in LARGE PD row 3 by scratchpad
  dp/leaf.py (package edit, fullCalcOnLoad), then build3.py / sep.py again: FSCF APP PRICING REV 3 (Drive Pricing Hub
  1WVbmlRASxAIKorymALj9X5BrUYmcRZ8H), FSCF PRICING HUB 2027 REV 4 (10vf-WObDmZtAaSFsh0FH6-1u6OCO2ZBP), INVOICES AND QUOTES REV 81
  (8.7 MB: owner uploads it); copies in private/. LibreOffice recalc 0 differences (2,987 formulas each). Seals: 60 min rows in his
  LARGE PD have their own seals (owner: "60 doesn't keep the same seals"), kept as they are. Flush leaf columns AG / AH ignored (owner).
  src/dtprices.js regenerated from REV 3 (scratchpad dp/dtgen.py). Type 1 E30Sa €1,955.40, E60Sa €2,181.53.
  Live version 1798128749-2c83 (next base_version).
- VOICE COMMANDS MOCK-UP (24 Dec 2026, owner: "build the free mock up"): free-speech voice commands (Claude works out what was
  said, shows the steps, asks "Do it" before any change, Undo). Canvas https://claude.ai/artifact/B9ri2RmdtENAnk9WLB2VFx (not the
  app), source mockups/voice-commands/. Inside the Claude app = sample capability (no API key); web address = API key. Awaiting verdict.
- v0.139.0 (24 Dec 2026, owner: "THATS WHAT I WANTED THE FREE ONE": voice commands with no cost, on the web address): VOICE COMMANDS.
  `src/voicecmd.js` parseCommand(text) = set phrases matched on the device (no Claude, no key): pages (PAGES: home, schedule,
  calendar, tasks, inspections, repairs, business, settings, health and safety, tools, stock, timesheet, forms, notes, receipts,
  VAT, costing…), pin sections (SECTIONS → jump bar ids), "open <site>" / "drawing <name>" (bestMatch, word starts), "pin 14" /
  "pin one four", next / previous / done / back, "question 3 fail|pass|n a" (No action / Action words too), "all pass", "the
  rest pass", "add a note …", "note on question 3 …", "door passed / no access" (result), sign in / out, start / end service,
  pause / resume, new site, add pin, scan, sync, back up, receipt, photo, help. voice.js listenCommand / stopCommand share the
  dictation object (Claude dictation, else Chrome SpeechRecognition; Chromium has unprefixed SpeechRecognition, so a test must
  stub BOTH names). main.js initVoiceCommands (after startVoice): round "Say" button #vc-btn bottom left (z 45, above the pin
  sheet; placed above the tab bar / #sheet-nav / drawing toolbar by vcPlace; hidden on portal, gate, dialogs, markup, camera),
  panel .vc-panel shows what was heard. runVoice: navigation at once; answers / all / rest / notes / result / sign in-out ask
  "Do this?" (vcConfirm) and toastAction Undo; never deletes; photo / receipt show a tap button (camera needs a tap). Wording =
  FSCF practice (the app's own buttons). Tested $S/vc/t.cjs (S9+, stubbed speech). GUIDE_REV 137. Live version 1798143514-958d (next base_version).
- v0.140.0 (25 Dec 2026, owner picked suggestions 2, 9, 10, 14, 20, 22, 23): VOICE PART 2. main.js voice block: vcSpeak (the phone's
  speechSynthesis, en-IE / en-GB voice, references in brackets left out; lists.vcSpeak false = off, reading questions always speaks),
  vcShow speaks its bold line, vcListen (reusable listener). vcConfirm now ALSO fixed a v0.139.0 bug: dialog() resolves {value}, so
  Cancel used to count as yes; it now returns value === true, and after asking out loud it listens for yes / no (voicecmd isYes / isNo,
  two tries). READ QUESTIONS: "read the next question" / "read question 5" → vcReadQ reads it (choices from the row's buttons), listens;
  "pass / fail / N/A" (parseCommand answer with q null) answers it without asking (Undo toast + spoken), then the next unanswered one
  (vcLoop.read remembers ones read this round); "skip", "repeat", "stop", "add a note …" on that question; anything else ends the loop and
  runs as a command. .q-row.vc-reading outline. PHOTO / RECEIPT: vcBigButton = big bar above Say (camera still needs the tap). TASKS:
  "add a task <title> [today | tomorrow | (next) Monday… | next week]" (voicecmd dueFrom) → saveTask with the open site, syncTasksNow,
  Undo = deleteTask. GLOVES: lists.gloves → body.gloves (bigger #questions answer buttons, q-bulk, sheet-nav), Settings toggle or
  "big buttons on / off". WATCH: Settings › Voice commands and gloves (#s-voice, drawVoicePanel) "Watch button" = lists.vcWatch →
  vcWatchNotice (requireInteraction notification tag fscf-voice, action Speak, data.go 'voice'; re-shown 4 s after start and after use);
  sw.js notificationclick action 'voice' → ?go=voice / postMessage → notifGo('voice') → vcFromNotice (listens, or big Tap to speak).
  Not tested on a real watch (owner to try). Tested $S/vc/t2.cjs (stubbed speech). GUIDE_REV 138. Live version 1798208783-f90d (next base_version).
- v0.140.1 (25 Dec 2026, owner: "move them like that"): Clear opening calculator = Business tab card #bh-clearop (outside the PIN block; the pin › Replacement one stays); blank numbered QR labels = button #scan-tags "Print blank numbered labels" in the Scan dialog (also Doors tab › Labels › Numbered labels); both buttons removed from Tools & stock. GUIDE_REV 139. Also made (Word, in private/company-docs, gitignored): company letterhead (footer per Companies Act 2014 s.151, checked on irishstatutebook.ie: directors' names, name + legal form, place of registration + number, registered office; CRO no., registered office, company VAT still to fill in) and a privacy notice draft 0.1 (GDPR Arts 13 / 14). Generator in the session scratchpad (lh/make.cjs). Domain guide: docs/FSCF-DOMAIN-GUIDE.pdf (docs/tools/domain-guide.py). Live version 1798215785-ea54 (next base_version).
- v0.140.2 (25 Dec 2026, owner: "use the new logo on the app and reports too"): BRAND_BANNER (src/brandlogo.js) = the banner with the
  shield and writing given the same dark margin all round (924 x 238, square corners; the app rounds them). logo.js roundLogo adds no
  extra inset for the built-in banner. Flag bannerPad1 swaps a device's saved lists.logoBanner only when it is an old built-in one
  (LTD_BANNER_TAIL / OLD_BANNER_TAIL); own uploads kept. Door types sheet keeps the banner's shape. FSCF-REP-* revs line. __qa.pdf now
  uses pdfLists (logos), __qa.pdfLists added. Letterhead + privacy notice Word files (same logo) in Drive › 01 COMPANY & ADMIN ›
  LETTERHEAD AND PRIVACY NOTICE (FSCF IRELAND LIMITED). Live version 1798216847-dffe (next base_version).
- 25 Dec 2026 (owner: "use the new logo on the website mock-up too"): mockups/website.src.html header + customer login card use
  BRAND_BANNER (__BANNER__ in build-website.mjs; __ROUND__ now takes BRAND_ROUND.data, it had been an object). Website mock-up artifact
  https://claude.ai/artifact/GFkaxLxUCdrgy6wbKAto5d updated (version 1798218562-8532).
- v0.141.0 (25 Dec 2026, owner: "add terms and conditions to my quotes … I have some in my Excel"): `src/terms.js` = his three sets from
  the INVOICES AND QUOTES workbook (FIRE DOOR WORKS 21, FIRE DOOR INSPECTION 21, FIRE RISK ASSESSMENT 21 with clause 18 made general)
  + clause 22 LATE PAYMENT (S.I. No. 580 of 2012, Regs 4, 5, 9 + Schedule, checked on irishstatutebook.ie; ' ‖ ' splits the reg
  reference, printed as written via doc.asWritten). termsFor(doc, book): doc.terms ('works' | 'insp' | 'fra' | 'none') else by
  workType (FDINSP → insp, FRA → fra, else works); an imported workbook's FD WORKS / FD INSP sample clauses win, late payment
  added if missing. quotePdf + quoteXlsx use it (so quotes have terms even with no workbook imported); acceptance box moves to a
  new page if it would not fit. WORK_TYPES gains FRA. Quote screen: "Terms and conditions (page 2)" drop-down + Read the terms.
  Fixed: quote lines (.qi) were wider than the 320 px S9+ and pushed the page sideways. __qa.quotePdf. GUIDE_REV 140.
  SAFETY STATEMENT V2.0 (Word + PDF, draft for signing) made from his FSCF_Ireland_Safety_Statement.docx v1.0 (10/07/2026): company
  FSCF Ireland Limited (CRO no. blank), Director, dated 1 Jan 2027, review 1 Jan 2028, new logo; legislation corrected (Gen App Regs
  Parts 2–5, S.I. 299/2007; reporting = Regs 225/226 as amended by S.I. 370/2016; Construction S.I. 291/2013; Asbestos S.I. 386/2006;
  Chemical Agents S.I. 619/2001; titles checked on irishstatutebook.ie); safety rep (s.25/26), new 2.5 New employees, insurance and
  records (s.20(3)/(4)), app records (9), employee acknowledgement + revision history. Drive › SAFETY STATEMENT folder
  (1r2bh6VlesIAJDG3FPU1EH2wAGk33yKn-): docx 10sFlke0eyMZvUo_Kbrin1jtpw6LFq_P0, pdf 1DKH3zO0P_T7g_S9gjWGqWkNxZW24pxka; copies in
  private/company-docs. Live version 1798219403-ee3b (next base_version).
- ROADMAP (owner, 25 Dec 2026: "I want all your suggestions on my roadmap"): docs/FSCF-APP-FINISH-ROADMAP.pdf rebuilt (docs/tools/roadmap.py,
  v0.141.0). A = owner's jobs (CRO no. + registered office, sign safety statement V2.0, company bank / VAT / RCT / tax clearance / employer
  registration, insurance in the company name with employers' liability, buy fscfireland.ie + email, upload INVOICES AND QUOTES REV 81,
  buy standards BS 8214:2008/1990, I.S. 3217:2023, I.S. 3218:2024, ISO 9001:2015, HSE Fire Register title page, approve quality policy,
  privacy notice retention periods, Drive tidy script + paper receipts, van service date). CLAUDE'S SUGGESTIONS (not started, ask one at a
  time): B1 company details everywhere (CRO, registered office, VAT no.), B2 letters on letterhead from the app (PDF + Gmail draft), B3 domain
  email in the app, B4 two-step sign-in (Supabase MFA), B5 emergency access (recovery sheet / second owner login), B6 payroll export from
  timesheets, B7 subcontractor compliance file (RCT, tax clearance, insurance expiry; warn before a PO); C1 profit per job number (quote vs
  POs + materials + timesheet hours), C2 quote follow-up after 14 days (task + Gmail draft), C3 overdue invoice chasing 7 / 30 / 60 days with
  late payment interest (terms clause 22), C4 supplier price rise by %, C5 online payment link (ask first, fees), C6 monthly figures PDF,
  C7 business mileage report from van check mileage; D1 draw on photos, D2 before / after photo pairs, D3 installation certificate per
  replacement door, D4 aftercare / warranty register with 12-month visit reminder, D5 feedback offered after End service, D6 fire register
  export in SCA layout, D7 older BS 8214 editions + new I.S. 3217 / 3218 (needs copies), D8 lone working check-in (source to be confirmed);
  E1 website on own domain, E2 Play Store app then watch app, E3 move finished sites' videos to Drive near the space limit, E4 backup
  restore test reminder every 3 months, E5 carpenter onboarding (needs his document); F on hold: floor spring N/A on single leaves, door
  type prices into quotes.
- ROADMAP G (owner, 25 Dec 2026: "anything else in terms of checks or compliance"): added to docs/FSCF-APP-FINISH-ROADMAP.pdf, not
  started. Customer checks: G1 fire risk assessment (CoP Fire Safety Assessment 2022, Drive), G2 building fire safety log on the portal
  (FSBO guide Section 8 Table 2), G3 compartmentation survey (TGD B), G4 fire safety signs survey (I.S. EN ISO 7010, Gen App Regs), G5
  door opening force reading in N (TGD M figure to confirm), G6 smoke vents / fire curtains / powered doors (standards to confirm), G7
  BCAR ancillary certificate (wording to confirm), G8 safety file pack per job (DoPs, certs, install records). On site: G9 asbestos
  register question at Start service (S.I. 386/2006), G10 inductions + permits to work forms, G11 Construction Regs 2013 PSDP / PSCS /
  safety file reminders (to confirm), G12 podium / mobile tower checks. Own H&S: G13 chemical + dust register with SDS (S.I. 619/2001),
  G14 PPE + face-fit records (Gen App Regs 62–67), G15 manual handling assessment for doorsets, G16 yearly review reminders. Company:
  G17 staff file (statement of terms, licence check, leave, working time records; law to confirm), G18 GDPR tools (retention clean-up,
  subject access export, breach log). Payroll itself: owner's accountant or payroll software (BrightPay etc.); app gives hours / leave.
- v0.142.0 (25 Dec 2026, owner: roadmap G "do everything but G9"; releases A + B): (A) FORMS in src/forms2.js MORE_FORMS (merged
  into BUILTIN_FORMS): Site induction record (FSCF-FRM-04), Permit to work (05), Construction project paperwork (06), Podium steps /
  mobile tower check (07), Manual handling assessment for doorsets (08), Ancillary certificate for Building Control (09); refs read
  on the Irish Statute Book 25 Dec 2026: Gen App Regs 2007 Regs 69 + Schedule 3, Regs 95–107, 119; Construction Regs 2013 Regs 3,
  6, 10, 24, 25, 26; S.I. 9/2014 Art 20F / Sixth Schedule (certificate wording FSCF practice until the Code of Practice for
  Inspecting and Certifying is read). Templates carry `group` (FORM_GROUPS site / hs / cust / own) and the Forms page lists them
  under group headings (.form-grp). (B) SURVEY CHECKS src/surveys.js SURVEY_TEMPLATES (Object.assign into DEFAULT_TEMPLATES):
  compart (base fstop, Compartmentation survey, CHK-16), signs (base ext, Fire safety signs survey, CHK-17), smokeco (base
  dampers, Smoke vents, curtains and powered doors, CHK-18); refs TGD B 2024 Vol 1 2026 edition (gov.ie, read 25 Dec 2026:
  0.4, 1.9.3.6, 1.9.12, 3.4.3, 3.5.7, 3.5.9, 3.5.15, 3.6.2 Table 16, 3.6.5, 3.7.5, 3.8.3.1, 7.6.1, B3.3, B6.1). Template flag
  `ownDefects: true` (kitOf) = only the template's own fail items, not the base type's. (G5) OPENING FORCE in the door gap fold
  ("Gap and force readings"): gaps.f30 / f60 in N, flagged over 30 / 22.5 N (TGD M 2022, 1.2.4.2 / 1.3.3.2, read in m22.txt);
  report + logbook row "Gap and force readings". GUIDE_REV 142. Live version 1798228860-5ce5 (next base_version).
- v0.143.0 (25 Dec 2026, roadmap G releases C + D, all of G done except G9 asbestos, which the owner left out): more forms in
  src/forms2.js (pushed onto MORE_FORMS): Fire safety assessment survey FSCF-FRM-10 (CoP for Fire Safety Assessment 2022, Drive
  1GLkjG6YFEmHwSHM8yod4Xsvox2ViZN_2: sections 4, 5.4–5.6, Appendix A; CoP 3.1 says the REPORT must be signed by a registered
  architect / building surveyor / chartered engineer, so the app only makes the survey for that person), Building fire safety log
  FRM-11 (I.S. 3218:2013 9.2.2.3 daily / 9.2.2.4 weekly / 9.2.2.5.1 servicing; I.S. 3217:2013 16.2.2–16.2.5; FSBO 6.7 + Table 2),
  Chemical and dust assessment FRM-12 (S.I. 619/2001 Regs 4–10, read 25 Dec 2026), PPE issue and face-fit FRM-13 (Gen App Regs
  62–67; face-fit = FSCF practice), Yearly reviews FRM-14 (Act 2005 s.19, s.20(3)(a), s.20(5)), Staff file checklist FRM-15,
  Data breach record FRM-16, Subject access request record FRM-17 (GDPR article numbers not read here: "to be confirmed").
  New form group 'office' (Office, staff and privacy), hidden from operatives. SAFETY FILE PACK (site › Doors tab, owner only,
  `safetyFilePack`): pick the site's PDFs / photos (Quotes, Emails, Labels, Signs, Toolbox talks, POs, Receipts unticked) → cover
  + contents (FSCF-SF-01) + documents merged (vat.js mergePdfs) → site Files › Safety file (file.safetyPack). PRIVACY (Settings ›
  Privacy, owner): `privacyExport` = every record on the device mentioning a name / email as one JSON (blobs listed by size,
  signatures and aiKey not exported); Privacy forms button. GUIDE_REV 144. Live version 1798229542-5b89 (next base_version).
  G2 on the customer portal (customers ticking their own log) is NOT built: needs a portal SQL change; ask the owner.
- v0.144.0 (26 Dec 2026, owner: "do 1 2 and 3" of the suggestions + "a stock value price in the Tools and stock tab"):
  (1) FULL SCREEN CHECK: tests/screen-check.cjs now also covers links, forms, form fill, form template, docreg, cdocs, spend,
  costing, claims, quality + q* pages, vat, vat-period, drawings, ownpaid, sitemap (254 screens / dialogs, S9+ and Tab S4, light
  and dark). Only fault: Map of sites wider than the screen with long site names (.smap-list wraps now). Home H&S alert rows are a
  divided list (spacing.cjs skips .hs-alert). START-UP: src/guideshots.js (App guide pictures, 5.2 MB) is no longer in app.js:
  build.mjs writes dist/guideshots.json (fetched by guide.js loadShots only when a guide PDF is made) and inlines it in
  artifact.html as window.__FSCF_SHOTS__ (ASCII-escaped: the page may be read without a charset, "›" broke). app.js 7.7 MB →
  2.6 MB; first open after an update on 4G (CPU ×4) 8.1 s → 3.4 s (less with Cloudflare compression); later opens ~0.3 s (service
  worker). (2) BACKUP RESTORE TEST: round trip test ($S/rt/rt.cjs) found team receipt photos (files projectId 'expenses') were never
  in a backup: backup.js looseRecords = every file / photo not tied to a live site (My files, expenses, anything else) in full
  backups. Videos still left out (as before). checkBackup(files) (no writes: every part opens, every picture decodes, part gaps,
  records on the device made before the backup but not in it) + latestDriveBackup (newest set in 16 FSCF IRELAND APP BACKUPS,
  all parts; Claude connector may refuse big parts → pick the files). Settings › Backup › Test a backup (#s-bktest-box: Test the
  latest Drive backup / Test backup file(s)); a good test sets lists.restoreTestAt; restoreTestNotice (11 s after start, owner,
  once a day, only once a Drive backup exists) reminds after RESTORE_TEST_DAYS 90 (FSCF practice). (3) TWO-STEP SIGN-IN (Supabase
  MFA TOTP, REST only): sync.js signIn throws MfaNeeded (code 'mfa') when the account has a verified factor and the token is aal1
  (session NOT kept until the code); mfaVerify / mfaCancel / mfaCheckSaved (emailed links) / mfaInfo / mfaEnrol / mfaConfirm /
  mfaRemove. main.js signInWith + askMfaCode (both sign-in buttons, password-reset link), Settings › Online sync #sy-mfa (drawMfa,
  mfaSetUp: QR via labels.js qrSvg from the otpauth uri, Open in the authenticator app link, setup key, code; Add another phone;
  Turn off needs aal2). supabase/mfa.sql = public.mfa_ok() + restrictive policy mfa_required on every app table and
  storage.objects (aal2 required only for accounts with a verified factor): OWNER MUST RUN IT for the database to enforce it.
  Lost phone = remove the factor in Supabase › Authentication › Users. Tested with a stand-in Supabase ($S/mfa/t.cjs). Not tested
  against the real Supabase (blocked here). (4) Tools & stock page: #ts-vals tiles (priced only): stock value (qty × stockCost, ex
  VAT), tools new / second-hand, stock + tools. GUIDE_REV 145. Live version 1798286816-1f9a (next base_version).
- v0.145.0 (26 Dec 2026, owner: "build it with 2 year links"): VIDEO LINKS IN PDFs. sync.js videoLink(id) = Supabase Storage signed URL
  (POST /storage/v1/object/sign/media/photos/<id>/blob, expiresIn VIDEO_LINK_YEARS 2 × 365 days; one per video per session; '' when
  not signed in / offline / inside Claude / not synced). report.js door photos: a video with no hand-pasted link gets it ("tap to
  play", copper play button, doc.link); repair photos (remedial PDF) and logbook.js photo grid too. Anyone holding the PDF can play
  the video (no sign-in) until the link ends; re-make the report for fresh links. Lightbox wording updated. Tested with a stand-in
  Supabase ($S/rt/vid.cjs). GUIDE_REV 146 (text only). Live version 1798287843-e7ca (next base_version).
- v0.145.1 (26 Dec 2026, owner: "a small note at the end of the report that vids last only 2 years"): report.js `videoNote()` = "Video links in this
  report work for 2 years from the date the report was made. After that, ask FSCF Ireland Ltd for a new copy of the report." (uses
  VIDEO_LINK_YEARS), printed small after a thin rule at the end of the inspection report, remedial PDFs and door logbook, only when
  the PDF has a video. doccontrol revs on FSCF-REP-01 / 02 / 03. Live version 1798289138-3e1d (next base_version).
- v0.145.2 (26 Dec 2026, owner: "need an update on tools value as I added more"): tool-prices.js TOOL_PRICES4 (flag toolPrice4) = the 24 tools
  added 21-26 Dec 2026 with no figure (read from his Drive backup 26/12/2026: DeWalt batteries / chargers, DCS520 track saw, DCS369, DCS334,
  DCS391, planer (typed DCP590, priced as DCP580N), DCF887, DC796 (as DCD796), DCW600 router (estimate, no Irish price), DW088 laser, 110V
  transformer, 110V 25m lead, Stanley trolley, TSTAK case, speed square); Irish shop prices 26/12/2026 ÷ 1.23. toolUsedValues runs again
  (flag toolUsed2, blank boxes only, same 50 % / 30 % rule). Added: €2,532 new / €1,122 second-hand. Two 5Ah batteries carry the same serial
  N552474 (owner, 26 Dec 2026: two real batteries, both labelled N552474; it is DeWalt's part / type number, not a unique serial: keep both). Live version 1798290379-4b6b (next base_version).
- v0.145.3 (26 Dec 2026, owner: "can the Ask Claude button be linked to this account from the web, possibly with a sign-in, so as not
  to use additional credits"): there is no sign-in that lets a website use a Claude plan (the API is billed separately), so on the web
  address Ask Claude still needs the API key. INSIDE THE CLAUDE APP with no key, askClaude → askClaudePlan: artifact capability sample
  (already declared) with the app's look-up / change tools (AI_TOOLS → {name, description, inputSchema, execute: makeRunner}), text-only
  history chat.plan (system prompt put in front of the first question), modelTier default, cache false; not_granted / rate_limited
  messages. Uses his Claude plan: no API credits. The Claude app can't sync, so it answers from the Claude app's own copy of the data.
  GUIDE_REV 147 (text only). Live version 1798290707-ad6c (next base_version).
- v0.145.4 (26 Dec 2026, owner: "can the voice notes tidy up use my plan too"): voice note Tidy up inside the Claude app with no API key →
  tidyNotePlan (sample.json, same rules as drawingai.js tidyNote, JSON shape title / summary / sections / actions, modelTier quick, cost 0);
  web address still needs the key. Cost note says which way it works. Live version 1798290881-64a4 (next base_version).
- v0.145.5 (26 Dec 2026, owner: "yes do the drawing reader and sketch too"): drawingai.js client(fn) → {plan}; ask → askPlan (sample.json with
  the tile JPEG as an image, SYSTEM + prompt + the JSON schema in words, modelTier complex, cost 0); aiDoors reads one part at a time on the
  plan and stops on not_granted / rate_limited. main.js aiCred() = lists.aiKey, else planSampler() when limits().images, else null; used by
  readPlan / findDoorsOnPlan / importFromDrawing / sketchFromPhoto; AI_COST_NOTE(cred) says which way; cost lines only when costUsd > 0.
  noKeyDialog + Settings › Drawing reader say that inside the Claude app no key is needed (a saved key is used first). GUIDE_REV 148. Live version 1798291039-9a88 (next base_version).
- v0.145.6 (26 Dec 2026, owner: back up in the Claude app, then bring it into the web address): Settings › Backup has
  "Restore the latest Drive backup" (#s-restore-drive): latestDriveBackup (all parts of the newest set in 16 FSCF IRELAND APP
  BACKUPS; Google sign-in on the web address, connector in Claude) → confirm (file count + time) → same merge as Restore from
  file(s) (doRestore). Then Sync. Videos are not in backups. GUIDE_REV 149 (text only). Tested with a stand-in Drive ($S/rd/t.cjs). Live version 1798292282-c8a1 (next base_version).
- INSTALL CERTIFICATE MOCK-UP (26 Dec 2026, owner: "mock up an install cert A4 nice border project name etc quantity of doors"):
  mockups/install-cert.src.html → node mockups/build-cert.mjs → mockups/install-cert.html, created as a separate page
  https://claude.ai/artifact/3DuM7pM3njYJqz5vodN1Fk (not the app). A4, double charcoal / copper border with corner marks, banner,
  cert no. FSCF-IC-2027-001, project grid (name, job no., address, PO, client, quote, floors, drawings, dates), door counts (total,
  by rating, leaves), checks with BS 8214:2026 / TGD M refs, declaration (wording to confirm), 3 signatures; page 2 door schedule +
  products + handover pack. Doc no. FSCF-IC-01 proposed. Sample data only. Rev 2 (owner): faint diagonal SAMPLE watermark "FOR CLIENT
  INFORMATION ONLY · NOT A VALID CERTIFICATE" on both pages (for a sample copy sent to clients; real certificates without it), signature
  lines left blank (no typed signatures), box "SIGNED FOR AND ON BEHALF OF FSCF IRELAND LTD" (name, position, signature, date), line
  "own certificate, not a third-party installer certification scheme". Owner asked whether it follows industry standard: no set
  Irish format; contents match what installer scheme certificates normally hold. Awaiting the go-ahead to build.
- v0.146.0 (26 Dec 2026, owner: "build it into the app but remove the checked by FSCF Ireland top right"): INSTALLATION CERTIFICATE.
  `src/installcert.js` installCertPdf (FSCF-IC-01 REV 0, doccontrol 'oth-icert'): A4, double charcoal / copper frame with corner
  marks, banner, page 1 = project grid, door count tiles (total, up to 3 ratings, leaves / pairs via gaps.js isPair), door types
  line (FSCF-DT-01), IC_CHECKS (8 checks with refs: BS 8214:2026 cl. 8, 10.2–10.5, 13, 12, 14 as in the install RAMS; TGD M 2022
  1.2.4.2; photos = FSCF practice), IC_DECL (wording to confirm), refs line, "own certificate, not a third-party scheme" line,
  signature boxes installer + client, "SIGNED FOR AND ON BEHALF OF FSCF IRELAND LTD" (Mark Crosby, Director); page 2+ = door
  schedule (pin, location, type, rating, leaf, size h × w, doorset cert = door.attrs.cert or the dialog's range, label tagNo),
  products from the doors' replacement details (no prices), handover pack; footer CRO / registered office blanks (lists.companyCro
  / companyOffice, not set yet) + round logo; SAMPLE watermark option. No corner seal (owner). main.js installCert(project, doors,
  plans): Site › Doors tab button #site-icert; doors marked for replacement ticked; number FSCF-IC-YYYY-NNN (lists.icNext per
  year, only raised for a real certificate with the suggested number); signatures on the device (signaturePad; FSCF uses the
  saved signature); PDF to the site's Files › Certificates. GUIDE_REV 150.
  CLEAR OPENING CALCULATOR (owner: "some of the sections are not in line with each other"): boxes in a row were at different
  heights and stretched (labels wrapping differently, hints under one box). CSS block "v0.146.0" at the end of styles.css: every
  .co-grid field = label (2 lines, bottom aligned) / 46 px box / hint; head-on tick on its own line under the corridor width;
  breakdown figures never split; "Which rules" options shortened (Table 3 / Table 5). Checked S9+ and Tab S4 (all boxes in a row
  same top and height). LESSON: measure box tops / heights per row, a screenshot glance missed it. Live version 1798295496-4b8e (next base_version).
- v0.147.0 (27 Dec 2026, owner: "draw on photos and before after pairs … a section for fuel … Radius and Circle K docs … add fuel fills
  … cross reference with Google Drive docs at a button touch … fuel efficiency"): (1) DRAW ON PHOTOS (markupPhoto already existed):
  after one photo is saved on a pin / repair sheet a toast offers "Draw on it"; the lightbox button reads Draw on it / Edit drawing.
  (2) BEFORE / AFTER: src/photopairs.js baOf / photoPairs (before = stage 'before', else the door's fail item photos; after = stage
  'after' or a repair photo (field ba, default after); zipped in time order). Pin photo strip chips "New photos are" Untagged / Before /
  After on every check (fire stopping keeps Before / During / After); lightbox chips change a photo's tag. report.js drawPairs = "BEFORE
  AND AFTER (n)" two columns under each door (inspection report) and first in the remedial completion report (repair photos used as
  After not repeated); logbook tags. FSCF-REP-01 REV 4, FSCF-REP-02 REV 1. exportRemedialPdf opts.returnBlob; __qa.remPdf.
  (3) FUEL (Business tab card #bh-fuel, view 'fuel', owner / priced()): src/fuel.js (parseInvoice for Radius and Circle K invoice
  lines, invoiceNo, receiptFacts from pump receipt names "STATION - DD-MM-YYYY - DIESEL nn.nnL", parseOdoLog = the owner's Odometer
  Log Google Sheet as CSV, cleanReadings drops a reading lower than the one before or +2,500 km within a day (his log has two such
  typos), fuelFigures = litres after the first fill ÷ km × 100 overall and per month, €/km, MPG). Settings rows kind 'fuel' (one per
  fill: date, time, station, litres, gross, net, vat, ppl, km, paid, src radius / circlek / receipt / odolog / manual, invNo, driveId,
  rcptIds, inLog), 'odo' (id odo-<vehicle>, readings [[iso, km]], from), 'fuelDocs' (id fueldocs, Drive files already read). Check
  Google Drive (fuelFromDrive): search_files for the fuel card invoices (one per invoice number), DIESEL receipts and the newest
  Odometer Log (highest vN, not SNAPSHOT / SUPERSEDED), driveDownload (now takes exportMimeType; google.js exports Google Sheets as CSV)
  → pdfLines → fills merged by sameFill (date ± 1 day, litres ± 0.6), never doubled; nothing in Drive is changed. Add a fill dialog
  (odometer placeholder = estimate from readings + van check mileage). OWNER_KINDS + supabase/fuel.sql (OWNER MUST RUN IT, after
  vat2.sql). Tested with copies of a Radius and a Circle K invoice and his Odometer Log v125 ($S/fu/t.cjs): 20 fills, 6.6 L/100 km,
  second check adds nothing. His kilometre log = Drive › 11 ODOMETER LOGS (odometer-log skill). (4) Door import from Excel: new
  "Drawing" column (importer.js FIELDS 'plan', template column) → door.sourcePlan, so Place on this drawing lists that drawing's doors
  first. GUIDE_REV 151. Live version 1798365319-aa54 (next base_version).
- v0.148.0 (27 Dec 2026, owner: "a section that stores all the photos from each site so that I don't have to go into each pin"):
  site tab Photos (between Repairs and Files; renderPhotosTab in main.js): every photo / video of the site's doors in the chosen
  collection, grouped by drawing (site's drawing order) then pin; filter chips All / Fail items (defectKey) / Before / After (baOf) /
  Repairs (stage repair) / Videos with counts (state.phF); thumbnails load as they scroll into view (IntersectionObserver, object URLs
  revoked on redraw); tap = openPhoto (tags + Draw on it); pin heading opens the pin (go plan + doorId); Save as a zip file (JSZip,
  folder per drawing, "001 LOCATION date tag.jpg", marked-up copy where drawn). Tested $S/fu/ph.cjs (S9+, Tab S4). GUIDE_REV 152. Live version 1798366296-d9f8 (next base_version).
- v0.148.1 (27 Dec 2026, owner: site page "cluttered and messy" since the Photos tab): site tabs (Plans · Doors · Repairs · Photos ·
  Files · Export) are six equal tabs, icon over a short word, count as a small badge on the icon (copper on the open tab), no
  sideways scrolling (.tab-ic). Doors tab: Add door (no drawing) full width, then the tools as equal tiles `.dt-tiles` / `.dt-tile`
  (icon over a short word, full name in the title; 3 across on phones, 5 on tablets): Labels, Logbook, Door types, Install cert,
  Forms, Materials, Safety file (owner), FS register (fire stopping sites), Import Excel, Template. Same ids. GUIDE_REV 153. Live version 1798367222-4abc (next base_version).
- v0.148.2 (27 Dec 2026, owner: "you have done 1 if not 2 site reviews and haven't picked up on faults … do a proper check"): NEW CHECK
  tests/layout.cjs (run by screen-check in the light pass, lines start LAYOUT): WRAP (button words on 2+ lines beside ones that fit),
  MIXED (button heights / widths differ in one group), GAP (a row of a button group ending well short), DOTS (text cut with … in a box
  under 60 % of the screen), TINY (< 10 px). screen-check now fills the demo site like a real one (long site / client / room names, 3
  drawings in 2 collections, 20 photos of every tag, 2 files), adds view site-photos and dialogs on the site (… menu, Doors tab tiles),
  and closes the photo viewer between pages. RULE: look at the pictures, not just the printed lines. Fixed on the site page: header
  back · name · map · … on ONE row (… used to drop under the back arrow), site name / client 2 lines; collection drop-down label above
  on phones (name was cut); door rows wrap room and type lines (2 lines) instead of …; collection heading "Copy collection" + … together;
  Repairs: Instructions for the repairer = fold (open until confirmed, red / green status line), buttons in equal grids (.btn-stack),
  "Repair sheet (PDF)"; Export: workbook sheet list folded, Export Excel / Production list equal, long drawing names in filter chips wrap,
  Backup wording updated; Photos: count readable on the chosen chip, pin heading "Open pin ›"; Files: names 2 lines, empty folder = one
  line; photo viewer Delete · Draw on it · Close on one row on phones; Home: site cards never wider than the phone, live service card
  lines wrap. Whole-app LAYOUT findings elsewhere (settings, defect list, H&S, document control, business, VAT…) NOT yet fixed.
  GUIDE_REV 154. Live version 1798369244-3b43 (next base_version).
- v0.148.3 (27 Dec 2026, owner: "do the rest of the app the same way"): whole-app layout pass. tests/layout.cjs improved: every line
  has @y=<page y> (crop the full-page picture there to look), MIXED heights only for buttons side by side (rows grouped by overlap),
  GAP only in wrapping rows / grids, WRAP ignored for full-width buttons, new CLIP (button words cut by its edge) and NARROW (a
  3-column .doc-row holding only 2 items, text in the narrow column). Fixes (CSS block "v0.148.3" onwards in styles.css): phones
  ≤ 400 px buttons 13.5 px (sm 13 px) and a button alone on a wrapped row fills it; Home tiles' small text 2 lines; site card date
  drops under a long name (no mid-word breaks); drawing top bar name 2 lines, icons 36 px; Settings checklist buttons "Copy as a
  new checklist" / "Import checklist" / "Download checklist" (same style); Fields rows "List (drop-down) · n options"; Defect list
  cost tag under the name on phones; H&S Make a RAMS / Aspergillus buttons equal; Business / Quotes rows hide the Q / INV badge on
  phones (name was 6 lines), fold summaries keep counts on one line, customer Statement / Customer name buttons level; stock rows
  name full width; timesheet totals 3 + 2 wide; form templates Copy / Hide always on the right; Quality "+ Nonconformity" no longer
  cut off; Company documents name column; every list row with text + one item gives the text the wide column (wages & drawings,
  VAT lines, ladders, vans, suppliers…); navigation cards / rows show › instead of ••• (••• kept only for real option menus).
  Accepted: drawing bar status line and Ask Claude subtitle end in …; 8–9 px words in the Home bar (approved design), pin numbers.
  GUIDE_REV 155 (pictures retaken). Live version 1798376180-a288 (next base_version).
- v0.148.4 (27 Dec 2026, owner: today's van check mileage should be 30190): no way to change a saved check, so tapping a check in
  the van's panel now opens vehCheckOpen: mileage box (Save mileage) + Open PDF; change kept in c.mileageEdits [{at, by, was}],
  PDF made again (old file removed). The owner types 30190 himself (his data is on his devices). GUIDE_REV 156 (text only). Live version 1798377086-af18 (next base_version).
- v0.148.5 (27 Dec 2026, owner sent photos of the van's Cabra Cars service sticker: 1st service 21/09/2026 at 21,126 km, next oil
  change 41,126 km): vehicles carry serviceKm / lastServiceKm / lastServiceDate (edit dialog). vehicles.js vehicleKm (highest van
  check mileage or Odometer Log reading) + vehicleKmDue (warn from SERVICE_KM_WARN 1,500 km before, FSCF practice); main.js vanWarns =
  dates + km, used on Home Checks due card, H&S van rows and the van panel; notify.js vkm = daily 9:00 notification while within
  1,500 km. vanService (flag vehSvc1) fills the sticker figures on 261-CN-877 (blank boxes only). Nissan's own interval for the new
  Primastar NOT found online (only older-model schedules); service DATE left for the owner (service book / Cabra Cars). GUIDE_REV 157. Live version 1798378344-2ae6 (next base_version).
- v0.149.0 (27 Dec 2026, owner sent a photo of his own badge FSCFI-0001: "a card for ID badge creation similar to this … photo …
  revision number and ascending badge number and perhaps a link to a company that makes them"): ID BADGES. `src/badges.js`:
  CR80 card 85.6 x 54 mm (ISO/IEC 7810 ID-1); front = his layout (charcoal, BRAND_BANNER, 3:4 photo with copper frame, EMPLOYEE
  ID / NAME / ROLE / VALID UNTIL, white strip: phone | email, FSCFI-nnnn bold + QR, "FSCF-ID-01 REV n · ISSUE n · ISSUED date");
  back = property / return-to text, address, QR "scan to check". badgePdf kind 'card' (one card per page, front then back, for a
  printing company) or 'a4' (front + back side by side, 4 per page, cut / fold marks, print at 100 %). badgePhoto = centre crop
  3:4 JPEG 600x800. QR = <web address>#badge=FSCFI-nnnn → showBadgeCheck (photo, name, VALID / Withdrawn / Lost / Expired).
  main.js: Business tab card #bh-badges (outside the PIN block, owner only: 'badges' in the operative guard list) → view 'badges'
  (renderBadges: list with photo thumbs, New badge (next number = highest + 1, editable only when new, duplicates refused),
  Print badges, Card printing companies BADGE_PRINTERS = idcardsandaccessories.co.uk (UK, delivers to Ireland, upload own
  design), Pixartprinting, 123ink.ie (Irish, card printers + blank cards); found 27 Dec 2026, prices not checked). editBadge:
  photo (Take photo capture=user / Gallery), number, valid until (year), name, role, status, Replacement card tick → issue + 1;
  log. Settings rows kind 'badge' (OWNER_KINDS in sync.js: operative devices ignore them), photo + PDFs in My files › ID badges.
  doccontrol 'hr-badge' FSCF-ID-01 REV 0. labels.js drawQr now exported. GUIDE_REV 158 (OWNER_ONLY + guide-shots SPEC).
  Not done: the owner's existing FSCFI-0001 is not pre-filled (he makes it himself with his photo, number 1). Live version 1798380157-32ee (next base_version).
- 27 Dec 2026: owner ran supabase/fuel.sql and supabase/mfa.sql ("both done"): fuel records are owner only online, and two-step
  sign-in is enforced by the database for accounts that have it turned on.
- v0.149.1 (27 Dec 2026, owner: "emergency access would now be needed that I have 2 step sign in"): EMERGENCY RECOVERY SHEET.
  Settings › Online sync › Two-step sign-in (needs a sign-in with the code, aal2): red box "No emergency recovery sheet yet" /
  "Emergency recovery sheet made" + button (`mfaRecovery` in main.js): enrols a second TOTP factor named "Recovery sheet <date>",
  confirms it with a code worked out on the device (src/totp.js, RFC 6238, checked against the RFC test vector), makes the PDF
  (listpdf.js mfaRecoveryPdf, FSCF-SEC-01 REV 0: QR + setup key, account, app address, steps for lost phone / forgotten password /
  last resort via Supabase › Authentication › Users) and offers Save the PDF; the key is never stored in the app; making a new sheet
  removes the older "Recovery sheet" factors. Sign-in code dialog points to the sheet. Tested with a stand-in Supabase
  ($S/rec/t.cjs: real TOTP checked server-side, second sheet replaces the first, secret not stored). GUIDE_REV 159 (text only). Live version 1798381573-aa11 (next base_version).
- v0.149.2 (27 Dec 2026, owner: "invalid TOTP code when trying to make the emergency recovery sheet"): the device worked out the
  code from its own clock. sync.js `mfaConfirmAuto(factorId, codeAt)`: tries the device time, then the database's time (challenge
  expires_at − 300 s, Supabase's default challenge life) and 30 s either side, a fresh challenge per try (up to 5); key read from the
  otpauth uri's secret= first. If all fail → `recTypeCode` "One more step": scan the QR / type the key into the authenticator app and
  type its code (the sheet is still made). Tested ($S/rec/t.cjs with SKEW=150000 and NOEXP=1). Owner also asked where the ID badge
  maker is: Business tab › ID badges (owner only). Live version 1798382320-f07e (next base_version).
- v0.150.0 (27 Dec 2026, owner: "5 and 6 definitely … rating, last inspected, next inspected, link to FSCF website and phone
  number"): (5) FIRE DOOR SCORE (`src/score.js`): score = doors pass / repaired out of doors pass + fail + repaired, latest copy of
  each door family (SCORE_NOTE, FSCF practice, source to be confirmed); trend = one point per service (collection, else drawing),
  last 12. scoreCard (ring 90+ green / 70+ copper / red, trend line, note) on the customer portal (site page; home when one site;
  "Score n" pill on each site row) and in the app on the site's Plans tab (#site-score fold "as the customer sees it",
  siteScoreHtml). (6) DOOR PASSPORT: site details tick `project.passport`. Staff devices after every sync (sendPassports →
  sync.pushPassports, only changed rows, deletes rows no longer wanted, device record `pp`) send rows {id = each copy's door id,
  tag (numbered label), ref, rating = doorType, last_inspected, next_due, company, phone 083 100 7192, web = lists.companyWeb} with
  the NEWEST copy's data on every copy of the family. Public read: rpc door_passport_get(p_key) (anon, one row by id or tag).
  On the web address, a #door= / #tag= link with nobody signed in → renderPassport (logo, DOOR nnn, rating, last inspected, next due
  (red overdue), inspected by, Call, Website (only https), "Staff or customer: sign in" → gate). Signed-in staff / customers still
  open the door in the app / portal. Website box: Business › Customer portal › Door passport (lists.companyWeb, https only).
  supabase/passport.sql (table door_passport, RLS staff + mfa_ok, function door_passport_get granted to anon): OWNER MUST RUN IT.
  Tested ($S/pp/t.cjs: anonymous scan, not shared, rows from a 2-service family, portal + app score). GUIDE_REV 160.
  ROADMAP (owner, 27 Dec 2026: "keep all of the above on the roadmap"): (1) "Same as last time" on repeat services; (2) swipe right
  = Pass / left = Fail on questions; (3) best walking route between pins; (4) PHOTO SPOTS THE FAULTS (owner "really interested"):
  photo of a door → Claude vision (plan inside the Claude app, API key on the web address) marks gaps / seals / closer / wedge /
  signs, ticks those questions Fail with their materials for the inspector to confirm; (7) inspection to invoice chain (portal
  quote accepted → POs, booked repair visit, invoice when repairs ticked).
  Live version 1798383248-f71a (next base_version).
- v0.150.1 (27 Dec 2026, owner: QR 40 or 45 mm, "my logo the shield in the centre", "FSCF Ireland underneath"): label kind 'q45'
  (LABEL_KINDS) = 45 × 45 mm page per label (labels.js squareLabels): QR 36 mm with the round shield logo on a white circle in the
  centre (drawQr opts.logo → error correction H, logo ≈ 26 % of the code's width ≈ 7 % of its area), "DOOR 014 · E30Sa" bold
  and FSCF IRELAND LTD in copper under it. Tested: both sample labels decode (OpenCV) at 300 and 120 dpi. __qa.labels.
  GUIDE_REV 161 (text only).
  Live version 1798383613-5471 (next base_version).
- 27 Dec 2026: owner ran supabase/passport.sql ("door passport SQL is done"): the door passport is live in the database.
  Owner asked whether QR labels should number up rather than per site: advised numbered labels (NO. 000001 up, one series for
  the company; the 45 mm shield label is offered for numbered labels too).
- v0.150.2 (27 Dec 2026, owner: "don't call it DOOR 14 as it confuses people, call it ASSET"): every QR label (tape, A4, 45 mm)
  reads ASSET <pin no.> (labels.js default title) and numbered labels ASSET 000123 with "LOCATION ____" (was NO. / DOOR ____);
  door passport heading ASSET <ref>; pin Info / Doors list label tag "Asset 000123". GUIDE_REV 162 (text only).
  Live version 1798385815-babe (next base_version).
- v0.150.3 (27 Dec 2026, owner after mock-ups: black ring round the logo, codes not touching it, rounded squares; "I prefer B and
  C"): labels.js drawQr(…, {logo, style}) style 'square' | 'soft' | 'dots'; with a logo the code stops in a smooth white circle
  (logo r = 0.115 × code width, black ring 1.1 modules, white gap 1 module) round a black ring and the logo. Soft = full-size
  modules rx 0.25u, finders rounded (outer 1.0u / inner 0.6u); dots = 0.88u modules rx 0.3u, finders 1.6u / 0.9u. Label kinds
  'q45' = soft corners (C), 'q45d' = round dots (B). Both read by jsQR (the app's scanner) at 300 and 110 dpi; OpenCV's strict
  classic detector reads neither (square blocks it reads), so the owner was told to test with his phone camera. GUIDE_REV 163.
  Live version 1798386299-039c (next base_version).
- v0.150.4 (27 Dec 2026, owner: "remove the rating … it looks as if I'm saying what the rating is … maybe write FD inspection"):
  labels.js TAG_LINE 'FD INSPECTION' replaces the fire rating on EVERY label kind (labelsPdf maps items' rating to it): tape = plain
  bold line (no box), A4 = copper line, 45 mm = QR 34 mm, then ASSET nnn / FD INSPECTION (grey) / FSCF IRELAND LTD (copper). The
  rating still shows on the passport / app when scanned. Tape title no longer wraps (split width textW + 1.5). GUIDE_REV 164 (text).
  Live version 1798387149-430c (next base_version).
- v0.150.5 (27 Dec 2026, owner: "change it to FIRE DOOR INSPECTION"): labels.js TAG_LINE = 'FIRE DOOR INSPECTION' (all label kinds).
  GUIDE_REV 165 (text). Live version 1798387443-9bfd (next base_version).
- v0.150.6 (27 Dec 2026, owner: "say fire door inspection tag"): labels.js TAG_LINE = 'FIRE DOOR INSPECTION TAG' (all label kinds;
  45 mm and A4 lines shrink to fit). GUIDE_REV 166 (text). Live version 1798389269-f2de (next base_version).
- v0.150.7 (27 Dec 2026, owner: "go with the soft corners one"): the round-dot label kind 'q45d' is removed (a saved choice reads as
  q45; labelsPdf draws q45d as soft too); 'q45' (45 mm, logo centre, soft-cornered code) is first in LABEL_KINDS and the default
  label kind (lists.labelKind unset → q45) for door labels and numbered labels. GUIDE_REV 167 (text).
  Live version 1798389416-33d9 (next base_version).
- ROADMAP H (owner, 28 Dec 2026: "put all on roadmap"): H1 remedial work not yet quoted (failed doors with no quote, value
  waiting, one-tap quote), H2 time per door per check type (from service sessions), H3 service contracts (yearly agreement →
  visits, reminders, invoices), H4 read the door certificate label (photo → cert no. + maker, Claude plan in the Claude app);
  H5 customer signs on the day = done as the service docket; H6 videos to Drive = done. docs/FSCF-APP-FINISH-ROADMAP.pdf rebuilt.
- v0.151.0 (28 Dec 2026, owner: "do 6 now … Ferdia Print made me a service docket duplicate book, add that to the app"):
  (1) SERVICE DOCKET: `src/docket.js` = his docket book (Ferdia Print proof "DOCKET BOOK.pdf", Gmail 1 Jul 2026): "Fire Door
  Inspection Service Certificate", his wording word for word (SD_*), company name FSCF Ireland Ltd (owner: "update it to Ltd"),
  location / date / description of work (+ extra line), declaration, on-site responsible person + service provider signature /
  name / date, retain note, address + VAT footer. Two copies in one PDF (COPY 1 · CLIENT, COPY 2 · FSCF IRELAND LTD).
  doccontrol 'oth-docket' FSCF-SD-01 REV 0 (owner: "it should get a revision"), printed top right + control line. main.js
  serviceDocket(project, {location, date, extra, forReport}): dialog → signaturePad on-site person, then FSCF (saved
  signature) → PDF to the site's Files › Certificates; settings rows kind 'docket' (no SD-YYYY-NNNN = highest + 1, year, n,
  projectId, location, date, names, fileId, imgId, docCtl). Entry: site Doors tab tile #site-docket "Docket"; End service
  dialog button #co-docket "Sign the docket here" → also saves a JPEG of the client copy (pdfPageJpeg) as a declaration file,
  so it prints on the end of service report as the client declaration. (2) VIDEOS TO DRIVE: videosToDrive (owner devices,
  40 s after opening + after every Drive backup; Settings › Backup "Videos in Google Drive" line + Copy videos now):
  each video (photos isVideo, blob, no driveId) → Drive › 17 FSCF IRELAND SITE VIDEOS (new top-level folder, made on first
  use) › one folder per site (lists.videoDrive {root, sites}); photo gets driveId / driveAt (synced); too-big refusals get
  driveErr and wait 7 days; stops at the first other failure. backup.js driveMakeFolder. Drive upload not testable here
  (no Google). __qa.docket / vids / vidsWaiting. GUIDE_REV 168. Live version 1798494807-0068 (next base_version).
- v0.151.1 (29 Dec 2026, owner: "carry over all door info not inspection info"): a new pin added on a drawing copies the door
  details of the last pin made on that drawing with the same check (PIN_CARRY in main.js: doorType, dtype, panelsSolid, leaf,
  zoneNo, zoneName, category, access, accessCode); never location, ref, inspection, answers, defects, notes, photos, label /
  tag / NFC, replacement. Toast "Door details copied from pin nnn". The Info boxes open on a new pin until a location is typed.
  Several pins at once was already there (drawing › Select › Edit). __qa.planTap for tests. GUIDE_REV 169 (text only).
  Live version 1798526924-df20 (next base_version).
- 29 Dec 2026 ROADMAP (owner: "all others for the roadmap"): docs/FSCF-APP-FINISH-ROADMAP.pdf H7 read a delivery docket, H8 finish
  the visit in one tap, H9 Monday list, H10 ready-made client emails, plus the 27 Dec ideas H11 same as last time, H12 swipe to
  answer, H13 best walking route, H14 photo spots the faults, H15 inspection to invoice. Not started.
- 29 Dec 2026 ROADMAP (owner: "keep all for roadmap"): H16 pass a door from the drawing (hold pin › All pass), H17 Fail opens
  the camera (photo tagged to the question), H18 next pin when every question is answered, H19 location suggestions (site rooms
  + next number), H20 common fail items as one-tap chips, H21 a drawing opens on the first pin not yet inspected during a visit.
- 29 Dec 2026 ROADMAP H22 (owner: "a nice to have … just an idea"): ANDROID AUTO. Web apps can't appear there; only a Play Store app
  in a category Google allows (needs E2). Nearest fit: today's sites as a list of places with directions (check Google's car app
  rules first). Meanwhile: booked visits go to Google Calendar with the address, Directions opens Google Maps.
- v0.152.0 (29 Dec 2026, owner: "record the weather at my location as I do my vehicle checks first thing in the morning"): van check
  (vehicleCheck in main.js) starts a phone location fix as the dialog opens (getPosition) → nearestSite (saved site loc / siteGps
  within 1 km, distM) → closeout.js weatherNow(lat, lng) = current hour of the Met Éireann forecast (same feed and WEATHER_CREDIT as the
  end of service reports). Line #vc-wx in the dialog; saved on the check as c.gps {lat, lng, acc}, c.near, c.weather {t, wind, gust,
  rain, sym, text, src, at} (waits up to 8 s after signing; saved without if none). Shown in vehCheckOpen and in the PDF section 1
  rows "Location at the check" / "Weather at the check" + Met Éireann credit. Inside the Claude app the Met Éireann fetch may be
  blocked (same as the reports' weather). FSCF-HS-02 REV 1. __qa.vehCheck / wxNow / vehPdf. GUIDE_REV 170 (text only).
  Live version 1798528223-a844 (next base_version).
- v0.152.1 (29 Dec 2026, owner: "mark all the Irish bank holidays in 2027 … as annual leave … automatically"): `seedBankHols` in
  main.js (first in the start-up seed chain, flag bankHol2027, owner only, waits for a signed-in device's first sync): BH_2027 = 10
  timesheet entries {kind 'time', ev 'entry', cat 'annual' (owner said annual leave, not the 'bank' type), mins 480, note "Public
  holiday: <name>"}, fixed ids time-bh-<date> (devices never double), who = whoAmINow() (email on the web address, inspector name in
  the Claude app). Dates checked on the Irish Statute Book: OWT Act 1997 Sched 2 para 1 + S.I. 50/2022 (St Brigid's Day, first
  Monday in Feb unless 1 Feb is a Friday); Easter Monday 29/03/2027. Christmas / St Stephen's 2027 are Sat / Sun → leave on Mon 27 and
  Tue 28 Dec (FSCF practice, days off in lieu). 8 h = the Add time default. __qa.bankHols.
  Live version 1798528962-6c3f (next base_version).
- v0.153.0 (29 Dec 2026, owner: "how many annual leave days and sick days I have … without bloating the home screen" + "check
  the statutory sick leave, I think it could be 7"): LEAVE BOX on the Timesheet page only (Home unchanged). timesheet.js leaveYear
  (per person + year from the week shown: allowance, annual taken (date ≤ today) / booked (future), left, sick days, public
  holidays + next one; days = leave minutes ÷ 480), leaveLine (printed on the weekly timesheet PDF with LEAVE_REF),
  LEAVE_DEFAULT_DAYS 20 (OWT Act 1997 s.19(1)(a), checked), SICK_STAT_DAYS 5 (Sick Leave Act 2022 s.5 + S.I. No. 10 of 2024,
  checked on the Irish Statute Book: the Act's revised list to 14 Dec 2026 shows no later order; NOT 7 — the planned rise to 7 / 10
  was paused). main.js leaveBox + #ts-allow "Set" (owner) → lists.leaveAllow[who][year]; sheetFor adds sh.leaveYear. The 2027 bank
  holidays moved from 'annual' to 'bank' (Public holiday, not counted against annual leave): seedBankHols now makes 'bank' entries
  and, every start, turns any time-bh-* 'annual' entry whose note starts "Public holiday: " into 'bank' with putRaw (updatedAt kept).
  FSCF-TS-01 REV 2. GUIDE_REV 171. Live version 1798529506-d114 (next base_version).
- v0.153.1 (29 Dec 2026, owner: "book that week off [Mon 19 Jul 2027] … added to my Google Calendar and taken off my leave days"):
  Timesheet › Add time or leave: for leave types (TS_LEAVE) a "Last day" box and a ticked "Put it in my Google Calendar" (shown only
  for leave). `addLeaveRange` in main.js: one entry per weekday from..to (weekends and dates with a public holiday / same-type entry
  skipped), then ONE all-day Google Calendar event across them ("Annual leave", calRoute: Google sign-in on the web address, connector
  in the Claude app; never guests); entries keep calId. Deleting an entry does not remove the calendar event. GUIDE_REV 172.
  __qa.leaveRange. Live version 1798529771-7eee (next base_version).
- v0.153.2 (29 Dec 2026, owner: "if you can put the public holidays on my timesheet, why not my annual leave"): leave the owner asks for
  in chat goes in OWNER_LEAVE (main.js) → seedOwnerLeave (called from seedBankHols at start, flag ownerLeave1, owner only, waits for
  first sync, fixed ids time-lv-<date>, skips dates already holding annual leave). First: annual leave Mon 19 – Fri 23 Jul 2027, 8 h
  each, calId = the Google Calendar event made from the chat (kkhr30c4m8pf4t4ucs1j95foek, all-day 19–23 Jul 2027, his FSCF calendar).
  NEXT TIME: add new rows to OWNER_LEAVE and bump the flag (ownerLeave2) so devices that already ran it add the new ones.
  Live version 1798529976-eb38 (next base_version).
- v0.154.0 (29 Dec 2026, owner: "subcontractor compliance file is the most important … everything else on the roadmap"):
  SUBCONTRACTOR COMPLIANCE. `src/subcomp.js`: SC_DOCS [key, title, what, ref, required (true | 'employs' | false), expiry]:
  rct (TCA 1997 Part 18 Ch 2, s.530 on, checked on the Statute Book; yearly re-check FSCF practice), tcc tax clearance, pl public
  liability, el employer's liability (if employs), safe Safe Pass, ss safety statement (SHWW Act 2005 s.20, checked; if employs),
  train, rams, agree (others FSCF practice / to be confirmed). Stored ON THE PAYEE RECORD (settings kind 'payee', owner-only kind,
  so no new SQL): payee.comp[key] = {seen, ref, expires, checked, note, fileIds}, compEmploys, compAt. scItem / scStatus (red =
  required missing or expired, amber = within SC_WARN_DAYS 30 or RCT checked > 365 days ago), scRegisterPdf / scCoverPdf
  (FSCF-SC-01, doccontrol 'oth-subcomp'). main.js: view 'subcomp' (renderSubcomp, Business tab card #bh-subcomp in the priced block,
  count of ones needing attention), editComp dialog (fold per item, Photo / File-PDF → My files › Subcontractor compliance with
  subcomp + compKey, removed again on Cancel; "Compliance file (PDF)" = cover + every copy via vat.js mergePdfs), scNotice once a
  day on Home (after cdocNotice), PO approve warns when the PO's subcontractor (payeeId or first name word, subconFor) is red.
  GUIDE_REV 173 (OWNER_ONLY + guide-shots SPEC). Roadmap PDF: B7 done; B8 leave requests, B9 company deadlines calendar, B10 staff
  file per employee, B11 director's loan statement, B12 before your first employee (not app work) added.
  Live version 1798531063-d26b (next base_version).
- v0.154.1 (29 Dec 2026, owner: hold open recommendation "like the maintenance bit … a permanent selectable feature on every door"):
  defaults.js STD_RECS [{key, label, text}] (first: 'holdopen' = his wording: hold open / free swing / door access device tested
  manually only and releasing as required; client to carry out a weekly fire alarm activation; ref "I.S. 3218:2024, clause to be
  confirmed; weekly test I.S. 3218:2013, 9.2.2.4" — no 2024 copy), stdRecTexts(d), doorRecs(d) = doorActions + ticked standard
  ones (report table + door page, Excel, logbook; NOT repair items). Pin › Recommended actions `#std-recs` (drawStdRecs): ticks on
  door checks (kit base fd, not call-out), unticked by default, door.stdRecs {key: bool}. More standard recommendations = add rows
  to STD_RECS. GUIDE_REV 174 (new entry Recommended actions).
  Live version 1798541875-8575 (next base_version).
- v0.155.0 (29 Dec 2026, owner sent 3 ROS screenshots: "recorded for my end of year and cross reference with my bank accounts"):
  REVENUE (ROS) RECORD. Figures (statement: returns / liabilities with due dates, payments lodged with receipt numbers,
  repayments; information correct as at 24/12/2026) in private/ros-2026.json (gitignored; the tax reg no. is NOT kept), built
  in as __ROS__ and copied once into a synced settings row id vatdrv-ros-<year>, kind 'vatDrive' + ros: true (already owner
  only in sync.js and the database: no new SQL); a newer `rev` in the file re-copies it, keeping the owner's own lines (`own`).
  `src/ros.js`: rosMatch (payment = bank debit same amount within 7 days of the date lodged; refund = bank credit same amount
  after the period ended; each bank line once; Revenue-looking descriptions preferred), rosNotes (paid twice + its refund, a
  repayment ROS lists twice, a credit balance left with Revenue, payments / refunds not found on the bank), rosLate (days after
  the ROS due date). VAT page card #vat-ros → view 'ros' (renderRos: tiles VAT / RCT paid and refunded, found on the bank n of m,
  For the accountant list, folds Returns / Payments / Refunds with bank match, "Add a line from ROS" for later periods, own
  lines removable). Year report (vatYearPdf `ros`): Revenue tables + points, bank line numbers. 2026 points: RCT Aug €198 paid
  twice (receipts 8595 / 8596, €198 refund on ROS); RCT Apr €2,150 collected against €0 (credit with Revenue); VAT Mar–Apr
  €7,042 repayment listed twice on ROS (tile counts it once unless both reach the bank). Matching = FSCF practice, source to be
  confirmed. GUIDE_REV 175. Live version 1798551427-990c (next base_version).
- v0.155.1 (29 Dec 2026, owner answered the ROS points: "3 came once, 1 I got paid back, 2 I'm not sure, note for accountant"):
  private/ros-2026.json rev 2: RCT Aug €198 refund `got` (received, owner confirmed); second VAT Mar–Apr €7,042 repayment `dup`
  (listed twice on ROS, received once: not matched, not counted, grey chip, "(not counted)" in the year report); RCT Apr €2,150
  credit `ownerNote` (owner not sure: shown on the line and in the accountant's points). ros.js / renderRos / vatYearPdf handle
  got / dup / ownerNote. Live version 1798552636-d94a (next base_version).
- v0.155.2 (29 Dec 2026, owner: "have you reviewed my bank statements to cross reference"): every ROS payment / refund checked
  against the AIB business statement lines (private/card-paid-2026.json bizLines, 11/03–03/12/2026; in that list a debit is
  positive). All found: RCT €198 ×2 + VAT €1,006 were ONE €1,402 debit on 25/09/2026; refunds €7,042 08/06, €198 30/09, €1,361
  27/11 (the €7,042 only once). RCT €3,212.40 dated 30/12/2026 is after the last statement. No €2,150 payment on the statements
  (April RCT credit, for the accountant). private/ros-2026.json rev 3: `stmt {date, note}` per line, `stmtNote` for the 30/12 one;
  ros.js rosMatch uses stmt (bank {stmt: true, desc 'AIB statement…'}) when no app bank line matches; vat.js year report shows it.
  Live version 1798553892-04a5 (next base_version).
- v0.156.0 (29 Dec 2026, owner: "one workbook per year … the tab with the contracts value and what they are for 2027 … into business
  … a way that I can add more contracts and their value"): A WORKBOOK PER YEAR. 2026 = settings 'quoteBook' (as before); other years
  = 'quoteBook-<year>' kind 'yearBook'. Import asks which year (quotes.js bookYearOf: year in the file name, else the quote letter
  most of its quotes carry; INVOICES AND QUOTES REV 87 → 2026 although it holds B-001…B-018) and replaces only that year's book
  (archive as before, archiveOf keeps year). main.js yearBooks() / quoteBook(year) / quoteBook() = mergeBooks (quotes.js): register
  deduped by kind|quote|inv|part, later year wins (keeps oldSheets so bizMarks on the old tab name still apply; business.js reads
  them), ledgerRows deduped, customers / past lines joined, rates / terms / company from the latest year, seq.quotes per letter,
  tabFrom = latest year's 1 Jan. parseTabName reads any letter (B-016), nextNumbers uses the highest letter in use (yearLetter) and
  the latest year's tab numbers (2027 hub → tab 43, B-019, INV-124). Business › Workbook imports lists each year + "Import another
  year's workbook". CONTRACTS: NO contracts tab was found in the owner's Drive workbooks (Pricing Hub 2027 REV 7, INVOICES AND QUOTES
  REV 87, checked every tab and string 29 Dec 2026; owner says the tab starts with F, not found: ask him to upload the file that has
  it). quotes.js CONTRACT_TAB (/CONTRACT|FRAMEWORK|FORECAST|PIPELINE/) + readContractTab read such a tab on import (header row with
  a value column and a name column) → book.contracts. View 'contracts' (Business tab card #bh-contracts, Business jump chip
  Contracts, owner only, PIN): year chips, tiles Agreed / Quoted, waiting / Invoiced so far (invoices with the contract's quote
  number) / Still to invoice; Add a contract, From a <year> quote (that year's letter, workbook + app quotes), tap to edit / delete;
  settings rows kind 'contract' {year, name, what, value ex VAT, status agreed / quoted / ended, start, end, quote, notes, fromSheet}.
  supabase/contracts.sql (OWNER MUST RUN IT, after fuel.sql): yearBook, contract and badge kinds + ids 'quoteBook-%' owner only;
  sync.js OWNER_KINDS + yearBook, contract. Tested with his real REV 87 + hub REV 7 ($S/yb/t.cjs). GUIDE_REV 176.
  Live version 1798570171-633b (next base_version).
- v0.156.1 (29 Dec 2026, owner: "the Beaufort and Joseph services are on it, the remedial repair values are on it"): the contracts
  tab is REC CON in INVOICES AND QUOTES REV 87 (not an F tab). quotes.js readRecCon: Customer | Month | Value | Year | Quote |
  Invoice | Customer Code rows → one contract per customer + year + quote ("Service: Jan–Dec (12 × €529.00)", Replacements for
  names with REPLACEMENT), the year from column D (not the book's year); "Remedial Repair Projections" table (customer (CODE) |
  year columns) → status 'projected'; "Customer Totals" and TOTAL rows skipped. Contract key sheet#row#year (mergeBooks dedupes).
  Contracts page: tiles Projected remedials + Total projected; 2027 matches his tab (72,754.07 + 160,527.33 = 233,281.40).
  Invoiced so far = invoices with the contract's quote number dated in its year, or listed in the Invoice column.
  Live version 1798570492-ca3f (next base_version).
- v0.156.2 (29 Dec 2026, owner: "change the Beaufort and Trim service values based on today's quotes on the FSCF Pricing Hub"):
  CONTRACT_FIX in main.js → seedContractFix (from seedBankHols, flag conFix1, owner only, waits for first sync): app contracts
  over REC CON rows 53 / 55 (fromSheet 'REC CON#53#2027' / '#55#2027'): Beaufort House €3,549.00 (B-016 GF 141 doors €1,480.50 +
  B-017 FF 28 doors €294.00 per visit × 2) and St Joseph Trim €4,347.00 (B-018, 207 doors, 2 × €2,173.50), all €10.50 per door,
  quotes dated 05/01/2027 in Pricing Hub 2027 REV 7. Agreed 2027 now €72,880.07, total €233,407.40. REC CON in the workbook not changed. Live version 1798571049-0d01 (next base_version).
- 29 Dec 2026: Supabase email "Your org fscf-app exceeded its usage quota" (file storage 1.22 GB, free limit ~1.1 GB, grace until
  29 Jan 2027). Owner: "it will keep growing, I'll pay" = upgrading to Supabase Pro (org fscf-app). Made INVOICES AND QUOTES REV 88
  (REC CON rows 53–56 = new Beaufort / St Joseph 2027 values; private/, sent to the owner, 8.8 MB, he saves it to Drive).
  TO DO once he confirms Pro: main.js ONLINE_LIMIT 1 GB → 100 GB (Settings › Online sync space bar).
- v0.156.3 (29 Dec 2026, owner: "VAT ROS still zero", in the Claude app too): figures were there on a test device (2026 VAT paid
  €1,283, refunded €8,403, RCT paid €7,927.66, refunded €198); the VAT page's ROS card showed no amount and the ROS page opened on
  the VAT page's year (2027 = empty). Now `rosSummary(y)` puts the totals on the card (that year, else the latest year with ROS
  figures, "no ROS figures for 2027 yet") and renderRos opens on the latest year with figures unless a year chip was tapped
  (state.rosPicked). Live version 1798573453-3e75 (next base_version).
- v0.156.4 (29 Dec 2026, owner: ROS still zero in the Claude app and the web address): rosRecs rewrites the built-in figures
  when the saved row is deleted or has no lines (a tombstoned row with rev 3 used to hide them for good); ROS page has a
  "Check:" line (app version, figures built in yes / no, rows saved on the device with line counts, year shown) so the owner can
  read out what his device has. Web address has no built-in figures (private file): needs Claude-link backup → web restore.
  Live version 1798573779-7c20 (next base_version).
- v0.156.5 (29 Dec 2026, owner's screenshot = web address: "figures built in: no, saved here: none"): the ROS figures file was
  uploaded to his Drive › 04 FINANCE › 2026 ALL VAT RETURN FOLDERS as "FSCF ROS RECORD 2026 (FOR THE APP).json"
  (15VRUqne5M0u79fteYIRFOdtrGlSVv04_, ROS_DRIVE in main.js). ROS page button #ros-load "Get ROS figures from Google Drive"
  (rosLoad: From Google Drive = Google sign-in on the web address / connector in Claude; or From a file) → rosApply writes the
  synced owner-only row vatdrv-ros-<year>, then syncs. Tested on a build without the private file. Live version 1798574935-af20 (next base_version).
- v0.157.0 (29 Dec 2026, owner: "a section for RCT payments made"): VAT page card #vat-rct → view 'rct' (renderRct, owner / PIN):
  per month of the year, every subcontractor payment from spendData (payee type subcontractor; invoice, RCT taken off, paid; "to check"
  where the invoice is worked out from the rate; "RCT rate not set"), against that month's ROS RCT return (liab, by `from` month) and
  payment to Revenue (ROS pays, else FSCF tab RCT remittances the next month); chip Matches / differs. Real 2026 data: May, June, July
  match; Aug ROS €198 more, Sept €220 more, Nov €1,776 more (payments missing / rates not set in the app). GUIDE_REV 177.
  Live version 1798575664-ce70 (next base_version).
- 30 Dec 2026: owner ran supabase/contracts.sql and supabase/timesheets.sql ("both done"): yearly workbooks, contracts and ID badges
  are owner only online; operatives can change only their own timesheet times. Every SQL file in supabase/ has now been run.
- v0.157.1 (30 Dec 2026, owner: upload Nov–Dec receipts "to the correct folder in Drive … per supplier"): fileReceiptsNow(rs) in main.js
  (the Home Receipt filing loop, now shared) runs after fillReceipts on every VAT page route too (VAT page / period Gallery, Receipt
  photo, a payment's own photo / gallery): each dated receipt goes at once into its VAT period's Drive folder named
  SUPPLIER - INV NO - DD-MM-YYYY - TOTAL (before: only after the next Drive backup). Tested with a stand-in Drive ($S/vt/g.cjs).
  Live version 1798616147-e8cb (next base_version).
- v0.157.2 (30 Dec 2026, owner: "can it PDF them when I take a pic"): receiptToDrive sends a receipt's photos to Drive as ONE A4 PDF
  (photosToPdf in main.js: jsPDF, a page per photo, upright / sideways page to match the photo, 10 mm margins, JPEG ≤ 2000 px);
  receipts that are already PDFs go as they are; the copy in My files › Receipts stays as the photo (Claude reads it). Drive name
  ends .pdf (no P1 / P2 for pages of one receipt). __qa.photosPdf. Live version 1798616420-e635 (next base_version).
- v0.157.3 (30 Dec 2026, owner: "it didn't auto read the info and fill in the details itself"): fillReceipts reads EVERY new receipt
  straight away when receiptReader() is available (Claude plan inside the Claude app, or lists.aiKey), no question asked; only blank
  boxes are filled; then each is shown in editReceipt to check; stops on "not allowed" / busy. With no reader (web address, no key):
  a note says where it reads by itself, Later / One by one as before. Tested with a stand-in Claude + Drive ($S/vt/g4.cjs).
  Live version 1798616754-1cf1 (next base_version).
- v0.157.4 (30 Dec 2026, owner: receipts still not read after the update): receiptReader no longer keeps a "no" for the session
  (claudeRdr cached only when 'plan'), waits up to 8 s for claude.use('sample'), keeps the reason in readerWhy (web address / sample
  not given to the page / pictures not allowed / not_granted). fillReceipts toasts the reason when it can't read; editReceipt shows
  "Claude can't read it here: <reason>" + Try Claude again (#rc-retry); photos with no file type are read too (anything not PDF).
  Cause on the owner's phone still unknown: asked him for the message. Live version 1798617034-6575 (next base_version).
- 30 Dec 2026: the Claude phone app does not give artifacts Claude (claude.use('sample') = null, no Permissions menu), so receipts are
  not read there. Owner now sends receipt photos in chat: they are turned upright, made PDFs named SUPPLIER - INV - DD-MM-YYYY - TOTAL,
  filed in the period's Drive VAT folder and added to private/vat-drive-2026.json (then rebuild + update). Frazers invoice numbers
  start "I0" (I01603954). Credit notes are named "… - CREDIT 80,40" (comma, so the app never matches the credit to a payment of that amount). Live version 1798617990-e1c8 (next base_version).
- 30 Dec 2026: vat.js ACCT_RULES take an optional 3rd item, a test on the line (date / amount); first use = the Kingscourt Fil €15.99
  line of 27–31/10/2026 is AdBlue (Daybreak receipt, owner), found after the Sept–Oct return: note for the accountant. Entry parking
  tickets with no amount are named "(ENTRY TICKET, NO AMOUNT)"; cash food receipts "(CASH)".
  Live version 1798618978-f568. Thomas Reilly was at 0 % RCT for invoices 301–303 (Sept–Oct 2026, paid in full), 20 % from 306 on (owner, 30/12/2026; spendSeed6 notes the rows). 30 Dec 2026: CR Electrical (Christopher Reilly = CRE) invoice 7, 06/11/2026, €4,000 RCT 20 % (spendSeed5 sets the spend row gross + payee rct where blank).
- 30 Dec 2026: the owner's MASTERCARD is his PERSONAL card (business card receipts so far are Visa). Anything paid on it = his own
  money; he will send the Mastercard statements (like the Tesco credit card ones) to cross-reference: add the business lines to
  private/card-paid-2026.json (or a second card source) and file business-lines-only extracts per period, as done for Tesco.
  First item: €0.80 card slip 22/12/2026 (Drive file renamed "… PAID FROM OWN MONEY (PERSONAL MASTERCARD)").
- v0.157.5 (30 Dec 2026, owner: "do you have a notes section in Nov Dec VAT returns"): VAT period page has a fold "Notes for the
  accountant" (#vp-notes, saved as typed to lists.vatNotes[period], the same notes the Send to the accountant pack prints and
  emails). vatNotesSeed1 (in payeeList) fills 2026-5 and 2026-6 notes from this chat where blank (CRE invoice 7, Würth credit,
  Hoeys two payments, Navan parking 21.5 %, personal Mastercard €0.80, Applegreen card 2855 to confirm, statements end 03/12;
  Sept–Oct: Thomas Reilly 0 % RCT, AdBlue). GUIDE_REV 178 (text only). Live version 1798620117-c594. McMullen kerosene €540 (05/11) = personal card, heats the office (vatNotesSeed2 adds it to Nov–Dec notes).
- v0.157.6 (30 Dec 2026, owner sent the AIB business statement 02/11–30/12/2026 as text: "cross reference all" + "update the FSCF tab
  also following its previous rules"): every line checked (closing balance €100,584.46 agrees); private/card-paid-2026.json bizLines
  now to 2026-12-30 (rev 4). The FSCF tab of REV 88 stopped at 13/12, so main.js BANK_DEC_2026 = the 14–30/12 lines, stored once as
  statement (csv) vatLines (flag bankDec2026). INVOICES AND QUOTES REV 89 (private/, made by package edit, scratchpad fscf89.py /
  fscf89b.py / fscf89c.py; LibreOffice recalc checked): 28 December rows added before DECEMBER SUBTOTAL in the tab's own layout
  (category / sub-category as earlier rows, notes "Added from AIB business statement 02/11/2026-30/12/2026"; 24/12 €6,809.40 written
  as MONIES RETURNED TO MARK CROSBY FROM MONIES INVESTED like the earlier ones); every ref below shifted (tables FSCFLedger,
  FSCFOwnerFunded, FSCFDirectCapital, CF, print area, SUMIFS ranges). Owner's personal credit card (Avant Money, statements 25/11 and
  25/12/2026): business lines = Wesco Navan €898.26 + Bellew Dundalk €30.00 (03/11) + Currys HP laptop €519.98 (19/11, receipt 668493);
  other Currys lines (€715.99, €175.99) personal. Added as November ledger rows 592–594 + Owner-Funded table rows (funding source Avant
  Money credit card). The tab's summary cut-off DATE(2026,11,6) moved to 31/12/2026 (owner: "already paid myself most of that 6k back"):
  put in €19,657.64, returned €18,209.40, still owed €1,448.24 (= the three card items). Statement extract (business lines only) in
  Drive Nov–Dec folder (18kawxwlDNOQl2Qyubqec_1PMCDJnwb2I). Inniskeen PVC 166 / 168 Drive files renamed with the 16/12 balances.
  isDrawing / capital returned regexes accept the bank's "MONIES RETUR". ownMiss1 stores the Wesco / Bellew lines as missing (hand) so
  they are not matched to other Wesco / €30 files. vatNotesSeed3 updates the Nov–Dec notes. Still missing: SP Strahan €51.67 (15/12),
  Gaffey Motor Factors €5.00 (21/12), A-213 BCH INV 312 €200 (14/12, which invoice?), Wesco / Bellew receipts.
  Live version 1798621473-4519.
- v0.157.7 (30 Dec 2026, owner): Thomas Reilly invoice 312 (€300) had a €50 discount: €250, paid €200 on 14/12 (20 % RCT €50)
  (spendSeed7: spend row gross 250 + Nov–Dec note; Drive file renamed). INVOICES AND QUOTES REV 90 = REV 89 with that note on the
  A-213 row (rebuild: scratchpad fscf89.py → fscf89b.py → fscf89c.py from REV 88). Filed in Nov–Dec Drive: Strahan Timber order 11417
  €51.67 (2 sapele dowels, = SP STRAHAN 15/12), Amazon DE6007YU2LVGTU €496.49 (Samsung Tab Active5) + IE6K94HQAEUD €25.12 (case)
  = the €521.61 Amazon payment pending on 30/12 (one payment reference). Still missing: Gaffey €5 (21/12), Wesco €898.26 / Bellew €30.
  Live version 1798621880-bfa0.
- v0.158.0 (30 Dec 2026, owner: "update the app to show what's missing and I'll try and get them sorted"): VAT page has a red fold
  "Still missing in <year>" (.vat-missall, renderVat missAll): every payment with no receipt in all six periods plus own-money lines,
  with notes; tap = editVatLine. Gaffey Motor Factors €5.00 21/12 = van bulb, no receipt (vat.js ACCT_RULES, for the accountant).
  Bellew €30 = busbar for an MCB, receipt lost (ownMiss2 note). vat.js matchLines amtKey: an amount named twice in one file name
  (deposit + balance of the same amount) now covers two payments (Inniskeen PVC 168 €1,000 + €1,000). GUIDE_REV 179.
  Live version 1798622270-528f.
- 30 Dec 2026: Parrot Embroidery €24.60 (04/03/2026) = balance on invoice 241323 (embroidery upgrade); the invoice email was made a PDF
  and filed in the Mar–Apr Drive VAT folder, added to private/vat-drive-2026.json. Live version 1798622913-d69e.
- 30 Dec 2026: Clarkes of Cavan €245.00 (bank 01/07/2026) = invoice 201585 dated 30/06/2026 (mobile tool trolley + hex keys); owner's
  photo filed in the Jul–Aug Drive VAT folder (ledger date) and added to private/vat-drive-2026.json. Live version 1798623187-dde5.
- v0.158.1 (30 Dec 2026, owner: "yes add the trolley to my tools"): toolPrices adds tool-seed-trolley-jeft03 "Mobile tool trolley with
  drawers" (HT-JEFTTROL03, Clarkes of Cavan inv 201585, bought 30/06/2026, new €178.46 ex VAT = price paid, second-hand €54 = 30 % rule),
  flag toolTrolley1, owner only. Live version 1798623258-d728.
- 30 Dec 2026: DT One Menswear Cavan €469.82 workwear (20/05/2026, own money, bank 21/05) photo filed in the May–Jun Drive VAT folder
  and added to private/vat-drive-2026.json. Live version 1798623383-9420.
- 30 Dec 2026: Fruugo €27.44 (30/03/2026, own money) = sticky floor protection mat, invoice from the owner's upload filed in the Mar–Apr
  Drive VAT folder and added to private/vat-drive-2026.json. Live version 1798623623-2ae9.
- v0.158.2 (30 Dec 2026, owner: van deposit "was 7000 and the van lining was 600"): Cabra Cars invoice 1352 deposit €7,600 = €7,000
  (FSCF tab: owner's savings as capital, paid 11/03 from the business account) + €600 VAN PLY LINE paid to Gilmores Kingscourt on his
  Tesco credit card 05/03 (vat.js ACCT_RULES note rewritten, no longer "chasing the invoice"); vatNotesSeed4 adds it to the Mar–Apr
  accountant notes. Live version 1798623876-b547.
- v0.158.3 (30 Dec 2026, owner: "missing receipt for Centz and phone credit"): vat.js ACCT_RULES flag Centz Stores €4.99 (23/03) and
  phone credit €20.00 (14/06, own money) as no receipt, for the accountant. Live version 1798623935-bfb1.
- 30 Dec 2026: Eurostar Discount Store Castleblayney €21.50 (22/08/2026, bank 24/08: lock + 6 LED bulbs) photo filed in the Jul–Aug
  Drive VAT folder, added to private/vat-drive-2026.json. Live version 1798624088-d265.
- v0.158.4 (30 Dec 2026, owner): SumUp *Smart €18.00 (31/08/2026) = food from a shop in Rathdrum, no receipt (vat.js ACCT_RULES, for the
  accountant). 2026 missing list now only Wesco €898.26 + Bellew €30 (personal card). Live version 1798624258-f0bd.
- 30 Dec 2026 (owner: "make sure everything is filed correctly in PDF in Drive"): 11 receipts in the 2026 VAT folders that were
  photos / emails / Word (made by the connector, so it could bin them) turned into PDFs with proper names in the same folders, originals
  binned, private/vat-drive-2026.json updated (TR 312, 314; Inniskeen 9840, 9882, 9883, 9919, 9922, 9974; Hoeys 30/10, 09/11;
  Flamewise 3046). About 20 older photos the owner uploaded himself (Sept–Nov, IMG_7099/7100, FSCF 98xx/99xx, TR 301/302/306/307
  jpeg, Woodies PNG, home heating oil) the connector may not bin: left as images (owner to convert / delete or a script). Zips, xlsx,
  xml, txt links left. Bellew €30 (03/11) is NOT on the AIB business statement: it is on the Avant Money card statement 25/11/2026;
  the only AIB Bellew line is €33.99 on 30/10 (inv BCS-SI00035230, filed). Live version 1798624451-6a28.
- 30 Dec 2026 (owner: "make PDF copies of the photos"): 18 owner-uploaded receipt photos in the 2026 VAT folders copied as PDFs with
  proper names in the same folders (TR 301/302/306/307, Inniskeen 9726/9766/9767/9768/9808/9809/9810/9853/9858/9918, Inniskeen PVC
  0166/0168, Woodies + N2 Hardware scan, McMullen kerosene 27/04 €510 office heating); private/vat-drive-2026.json points to the PDFs
  (9768 total corrected to 196.80, 0166 date to 16-11). Originals left for the owner to delete (connector can't bin them); ISS SEALS.jpg
  and Inniskeen 9684 JPG already had PDFs. Skechers order SKEC-IE110190916 €168.45 was already filed. Live version 1798624852-0eab
- 30 Dec 2026 (owner: "REV 91 with the notes and tick box for receipt / no receipt"; "Pricing Hub REV 8 with notes for 2027"; handover
  note to move the VAT work to another chat): INVOICES AND QUOTES REV 91 (private/, 8.8 MB, sent in chat) = REV 90 with FSCF tab column K
  "RECEIPT ✓ / ✗" filled on all 634 2026 lines from the app's matching (✓ YES / ✗ NO / N/A; drop-down now an inline list, the old
  FSCF_ReceiptOptions pointed at another workbook; green / red / grey colours) and 16 notes added to NOTES FOR ACCOUNTANT (scratchpad
  r91.py, inputs from __qa.vatRows(2026)). FSCF PRICING HUB 2027 REV 8 = REV 7 + tab "2027 NOTES" after WORKBOOK RULES (company Ltd,
  quote / invoice numbers, contracts, service rates, doorset prices, RCT rates, VAT on construction, POs); Drive Pricing Hub
  1NKyyhH1FIFzvnbfAhWYbPd7eEJqU59SB. Handover note: private/FSCF VAT AND BUSINESS HANDOVER 30-12-2026.md (gitignored).
- v0.158.5 (30 Dec 2026, owner: Skechers still missing on the web address after checking Drive): vat.js matchLines treated a
  saved match (line.driveFile, stored by Check the Drive folder on the web address) as using up the WHOLE file, so a file naming
  several amounts (one order paid in parts: SKECHERS … 168.45 PAID 83.45 AND 85.00) could cover only one part payment. Now a saved
  match on a multi-amount file uses up only its own amount (same key as amtKey). Live version 1798625867-212f.
- v0.158.6 (30 Dec 2026, owner: "the Amazon tablet is on my AIB bank account"): it showed as pending on the statement he sent
  that morning, so it was left out of BANK_DEC_2026. Flag bankAmz1 stores it as a statement line (30/12/2026, VDP-AMAZON (TABLET
  + CASE), €521.61), matched to the Amazon invoice file that names 521.61; Nov–Dec accountant note updated. Double-check of every
  receipt naming several payments (GoCar, Woodies, Skechers, Hoeys, Inniskeen PVC 166 / 168) with saved Drive matches as on the
  web address (__qa.vatStoreMatches): nothing turns missing. Live version 1798626103-e6cf.
- v0.158.7 (30 Dec 2026, owner: "so many small payments missing … multiple receipts on one PDF"): the 8 Jul–Aug scanned food
  sheets (26 receipts) and the May–Jun combined food scans (6 + Scotch Hall 6.40 / 21.10) were cut into one named PDF per
  receipt and filed in the period Drive folders (private/vat-drive-2026.json). vat.js: SPLIT_FILES = scans whose receipts now
  have their own files (+ the Circle K fuel-card pump slip), left out of matching; amount match picks the file naming the shop,
  then the nearest date, and leaves a file to a clearly nearer payment of the same amount (doneL); number / word matches never
  take a used file, a file naming another amount, or one dated over 45 days away; an amount written with a comma ("CASH 5,20")
  is never matched; Circle K fuel card debits → Circle K invoice download (FOLDER_RULES 4th item = may use the next period's
  folder). Result: wrong matches removed, now really missing: Wesco 950.94 (19/10) and 868.05 (29/10), Microsoft Excel €10 on
  05/05 and 03/06, plus Wesco 898.26 / Bellew 30. Live version 1798626969-b789.
- v0.158.8 (30 Dec 2026, owner: "I still want them recorded as that I have them and the accountant should decide … I definitely have
  those top 2 Wesco receipts"): food / subsistence payments with no receipt file are no longer "no VAT to claim": vat.js matchLines
  marks them x.food → status 'acct' with FOOD_NOTE (you have the receipt, paper copy; accountant decides if the VAT can be claimed,
  e.g. away from home / hotel). NOCLAIM_REF reworded (accountant decides). ACCT_RULES: Wesco €950.94 (19/10) and €868.05 (29/10) =
  owner holds the receipts (paper), photo to add. Neither Wesco invoice is in Drive or Gmail (the Nov receipts zip is over the 10 MB
  connector limit, not checked). Missing now: Microsoft Excel €10 ×2, Wesco €898.26, Bellew €30. Live version 1798627679-ac43.
- v0.158.9 (30 Dec 2026, owner sent photos / PDFs): filed in the Drive VAT folders and added to private/vat-drive-2026.json: Wesco
  WNV-SI00053878 28/10 €868.05 (Sept–Oct), Wesco WNV-SI00054489 03/11 €898.26 and Bellew BDLK-SI00040510 03/11 €30.01 (card
  statement €30.00; both personal credit card, Nov–Dec), Microsoft Excel (Google Play) invoices 9527670231962129-2 / -3 / -4
  (02/05, 02/06, 02/07, €10). Thomas Reilly invoice 314 (19/12, €587, St Marys A-224) paid €469.60 on 30/12 (20 % RCT €117.40):
  Drive file renamed with the payment, flag ownFound1 adds the bank line 'A-224 TRC INV 314', the spend row and Sept–Oct / Nov–Dec
  notes, and clears the two hand-missing own-money lines. Only Wesco €950.94 (19/10) is still a paper receipt to photograph.
  vat.js matching: a payment with a FOLDER_RULE only takes a file of that rule by amount unless the file names its shop (a Payzone
  €10 top-up no longer takes the €10 Microsoft invoice); a file is left to another payment of the same amount whose bank line names
  the shop when this one does not; files from the next / previous period (away) match by number / words only within 10 days.
  Live version 1798635761-fea5.
- v0.159.0 (30 Dec 2026, owner: "a kilometres log separate from the daily checks … beside timesheet, made smaller … auto record my location …
  collated with the daily checks … a log report"): Home time bar buttons are one row of equal smaller buttons (Switch · Sign out /
  Sign in · Timesheet · Km log; CSS block v0.159.0). Km log (#tb-km → kmLog in main.js): odometer reading typed (the phone can't read
  the van; placeholder = last reading), What for (KM_WHY, FSCF practice), note; time, phone location and nearest site within 1 km
  recorded by itself. Settings rows kind 'kmLog' {vehicleId, reg, at, km, why, note, gps, near, by}; warns if lower than the last
  reading or 2,500 km more. vehicleData adds them to odos (service-by-km warnings use them) and returns kms. Report (button in the km
  dialog and van panel › Km report → kmReport / kmReadings): any dates, km log + daily van check mileage (+ Odometer Log sheet,
  ticked by default, shown once when the app has the same reading that day) → listpdf kmLogPdf (FSCF-HS-03 REV 0, doccontrol
  'hs-kmlog'): date, time, odometer, km since last, source, location, notes, total → My files › Kilometres log. Tasks: titles typed in
  the app are saved in CAPITALS (the box showed capitals by CSS but saved what the keyboard typed, so tasks appeared in lower case);
  task titles no longer keep-case on screen. Receipts filed (Nov–Dec Drive VAT folder, private/vat-drive-2026.json): Wilton Hotel
  Bray food 03/11/2026 €18.00 (till 160149; the €18 bank line had been matched to the room receipt) and Subway Applegreen Cavan
  12/11/2026 cash €10.85. GUIDE_REV 180. Live version 1798655847-fdc4.
- v0.159.1 (30 Dec 2026, owner: Km log said "near HSE Kells" while he was at home): CAUSE = owner signing in to a job (site) on
  the timesheet silently saved where he was as that site's location when it had none (signInOut `|| !site.loc`); also nearestSite
  used siteGps (the phone's position whenever an end-of-service report was made, for its weather). Now: owner sign-in saves the
  site location only when "Save where I am now" is ticked; nearestSite / nearestSiteFull use only project.loc, skip fixes or saved
  locations rougher than 1 km; Km log and van check "Near X" have "Not right?" (wrongSiteLoc: says how the location was saved,
  clears project.loc + siteGps, and drops `near` from km log / van check rows within 1 km of the wrong spot). Set it again on Home ›
  Map of sites › Move pin on site. Tested $S/near.cjs. Live version 1798662377-f4a4.
- v0.159.2 (30 Dec 2026, owner: Amazon €227.20 on 23/11 "shouldn't have come out of my business account … what other mistakes have
  you made?"): VAT MATCHING WAS TOO LOOSE. The supplier-folder rule (FOLDER_RULES) gave a payment the FIRST file of that supplier
  whatever its amount (Amazon €227.20 got the €134.76 receipt; 4 Radius direct debits one €69.31 invoice; Vodafone bills, Frazers,
  Würth credit note, AON got a Flamewise file…), and counted receipts (COUNT_RULES food / fuel / parking) were handed out with no
  date or shop check. vat.js fileFitsLine(l, title, how): an amount in the name (x.xx or whole €n) must be the payment or the invoice
  less RCT (× 0.8 / 0.65); credit notes never fit; a file with no amount but a date must be within 10 days (a bundle: STATEMENT /
  INVOICES / zip / DATA_ may cover several payments); a counted receipt needs its date within 3 days or a shop word from the bank line.
  Stored matches (line.byFolder / byCount from Check the Drive folder) are re-checked (storedOk; dropped ones show "was matched to …,
  which does not fit"); x.checkFile "… in Drive, but none for this amount / date". ACCT_RULES: Amazon €227.20 (23/11) personal,
  paid from the business account by mistake; Chadwicks €904.65 (29/10) = Proline paid twice. Google Play rule no longer takes the
  Parrot embroidery file. Result on 2026 data: 457 → 424 "have"; 26 payments now honestly missing (list given to the owner), more food
  ones "for the accountant (paper receipt)". INVOICES AND QUOTES REV 91 / 92 column K ✓ YES is wrong for those: rebuild as REV 93 if
  the owner wants. Live version 1798664689-2429.
- v0.159.3 (30 Dec 2026, owner: "look for missing receipts"): read the unnamed scans in the 2026 Drive VAT folders and searched
  Gmail; 12 receipts found, filed as named PDF copies in the period folders (details in private/vat-drive-2026.json).
  vat.js PAY_FILES [bank words, amount, Drive file id, how] = payments checked by hand against a file whose name can't show
  it (owner's own uploads can't be renamed): matched before the other rules. 26 → 14 missing. Still missing need the owner:
  Radius fuel card monthly invoices (download from Radius Velocity: the "DCI Collection" emails carry no invoice), Vodafone
  direct-debit bills (My Vodafone), Google €10 (03/12), diesel €59.70 (01/05), Castle car park €16 (23/07).
  Live version 1798665302-b384.
- v0.159.4 (30 Dec 2026, owner: "find them"): the "D/D FUEL CARD SERV" debits are CIRCLE K (Fuel Card Services Ltd), not
  Radius: Circle K emails a weekly e-bill from invoices@ebillinvoice.com (subject "Circle K E-Bill", PDF 50173001_FCDS_wkN_Mon_YYYY.pdf,
  each says which date the SEPA debit collects). Invoices 10894002 (132.93, coll 06/07), 10980954 (97.89, 10/08), 11002475
  (240.41, 17/08), 11018343 (156.74, 24/08) filed in the Jul–Aug Drive VAT folder and added to private/vat-drive-2026.json.
  14 → 10 missing. Still missing: D/D VODAFONE IRELAND 140 / 40 / 39.68 / 40 / 40 (a separate Vodafone account set up 17/08/2026,
  not the mobile bill; no bills in Gmail: My Vodafone), Radius 59.39 (21/12) and 89.07 (30/12) (weekly invoices of Dec not yet
  downloaded from Radius Velocity), diesel 59.70 (01/05), Castle car park 16 (23/07), Google 10 (03/12): not in Gmail or Drive.
  Live version 1798674320-1ffc.
- v0.159.5 (31 Dec 2026, owner: "the statement is the receipt that it's paid"): bank line DIESEL €59.70 on 01/05/2026 = Circle K
  fuel card, no Circle K invoice found (no e-bill emailed before Week 2 May 2026): vat.js ACCT_RULES flags it for the accountant
  (bank statement = proof of payment, not a VAT invoice; copy can be asked from info@circlekcard.ie). Missing 10 → 9.
  Also seen: Drive "DIESEL CIRCLE K 10773451.PDF" (May–Jun FUEL) is Circle K invoice 10773451 11/05/2026 €58.81 collected 18/05.
  Live version 1798675283-2c9e.
- v0.159.6 (31 Dec 2026, owner: "check the others"): Radius December invoices were in Drive all along, in an unzipped folder
  (1dhXrTZnmjhdwtsWXESphImIuIHwrIkrr, invoice_106583299_13_12_2026 €59.39 coll 21/12, invoice_106612197_20_12_2026 €89.07 coll
  28/12): named copies filed in Nov–Dec. LESSON: search Drive by the payment amount / invoice number (fullText) before calling
  anything missing. Vodafone Ireland D/Ds (140/40/39.68/40/40, account set up 17/08), Google €10 03/12, Castle car park €16 23/07:
  no document in email or Drive → vat.js ACCT_RULES "bank statement shows the payment, accountant decides". 2026 missing = 0.
  Live version 1798675409-8889.
- v0.159.7 (31 Dec 2026, owner: McCormacks €170 08/04 "missing" on his screen; the Claude-link build shows it matched): the WEB
  ADDRESS build has no built-in Drive list (private file), so it only knows files from its last live Drive read; files filed
  after that read show missing. vatNeedsDrive(y, maxH): banner when not signed in to Google now after 1 h (was 12 h); signed in,
  every Drive VAT folder is read once per app session (maxH 0). RULE: after filing receipts, tell the owner the web address
  needs Google sign-in to see them (Claude link has them built in after an update).
  Live version 1798675479-038b.
- v0.159.8 (31 Dec 2026, owner: "if you have not got a receipt how is it not classed as missing"): RULE: a payment with no receipt
  is MISSING. Only the owner decides that a bank statement line stands in for a receipt (he did so for Circle K €59.70 01/05).
  vat.js keepMissing: an ACCT_RULES row with a 4th item true keeps the line missing and puts its note in x.note (Vodafone Ireland
  D/Ds, Google €10 03/12, Castle car park €16 23/07). 2026 missing = 7.
  Live version 1798675848-721b.
- v0.159.9 (31 Dec 2026): the "D/D VODAFONE IRELAND" debits = Vodafone 500Mb full fibre BROADBAND, account 1006370742 (owner
  uploaded the bills; the mobile is account 1006124773). Bills 5172074811 (€140, paid 17/08), 5176446580 (€40, 14/09), 5180604111
  (€39.68, 16/10), 5184953465 (€40, 16/11), 5189602007 (€40, 14/12) filed in the Drive VAT folders, private/vat-drive-2026.json;
  their ACCT_RULES row removed. 2026 missing = 2 (Castle car park €16 23/07, Google €10 03/12).
  Live version 1798715687-4cac.
- v0.159.10 (31 Dec 2026, owner: "castle car park I don't have a receipt for that"): Castle car park €16 (23/07) flagged for the
  accountant (no receipt, owner confirmed; bank statement only), no longer missing. 2026 missing = 1 (Google €10 03/12).
  Live version 1798717515-da12.
- v0.159.11 (31 Dec 2026, owner sent Google Play invoice 9527670231962129-9, 02/12/2026 €10 Microsoft Excel; "the address is wrong on
  these, just note that"; "make sure they all got put in Drive"): filed in Nov–Dec Drive VAT folder (1fZQscm2t6nEMw2eG4lGFCagWtN7F-qHJ).
  The €10 Google payments now match by date (vat.js PAY_FILES 5th item = payment date, null file id = still missing): 04/09 → Google Play
  receipt 2 Sept, 03/12 → this invoice; 05/10 and 03/11 are MISSING (Excel receipts of 2 Oct / 2 Nov go to the personal Gmail). They had
  been wrongly ticked off with Claude Pro / Parrot files; the Drive file "GOOGLE PLAY - PARROT EMBROIDERY ORDER 241323 (SEPT-OCT)" is a
  Parrot order page (SPLIT_FILES, never matched). vatNotesSeed5: Google Play invoices' "Bill to" address is wrong (accountant notes,
  periods 3–6). Checked 31/12/2026: every file in private/vat-drive-2026.json is in Drive, none trashed. 2026 missing = 2.
  Live version 1798717899-ef70.
- v0.159.12 (31 Dec 2026): owner sent Google Play invoices 9527670231962129-6 / -7 / -8 (Microsoft Excel €10, 02/09, 02/10, 02/11/2026):
  filed in Sept–Oct (18LfcAckSxHzUVplGCVLzp4siVCCNDjRd, 1-FyIuoizt4aLDRyWqlcIb7EKQ445s4lU) and Nov–Dec (1oLEb-RSNJCwjLbqLHrtMq6Uq-KM8zHYf)
  Drive VAT folders; PAY_FILES rows point to them. 2026 missing = 0.
  Live version 1798717976-2014.
- v0.159.13 (31 Dec 2026, owner: "are you fully sure everything is correct"): a fresh check found wrong matches. vat.js: nameFacts
  gives `paid` ("PAID 10-07" / "PAID ON 24-11", year from the file date); amount matching uses the paid date (within 5 days) or
  the file date (within 10 days unless the file names the shop or says "PAID <amount>", then 45); copies of one receipt (same
  title, "(COPY)") count once; ACCT_RULES 5th item true = to the accountant even with a receipt (Chadwicks €904.65 29/10 = Proline
  paid twice); phone credit rule only 14/06. PAY_FILES: Crafted €8.60 09/03 (till 247630), Laydex 531525 €47.85 07/09
  (1EU2wlOKWOymxjKOq7ejCk5Zv4vOg3-C4, id added to private/vat-drive-2026.json). Fixed: 6 Vodafone mobile bills were each matched
  to the next month's bill, Roadstone van weigh had covered a phone top-up, Daybreak diesel copy had covered Campus Spar €50,
  Screwfix WD40 copy had covered Applegreen €15.05, Laydex had matched an Adobe share note. 2026 missing = 2 (phone credit €20 on
  25/02 and 04/03, no receipt). Glass Centre 338783 (€1,322.25 = deposit 661.13 + balance 661.25) is addressed to "Mark Crosby
  (Masterfire)". Live version 1798719418-6271.
- v0.159.14 (31 Dec 2026, owner: "check properly i need certainty"): every 2026 receipt match checked by reading the documents.
  vat.js PAY_FILES (checked BEFORE a saved Drive match, which it replaces; null file = missing, `fixed` so the count rules don't
  refill it): Fieldwire upgrade 21.25 02/03, Certa 20 27/03, water 1.85 08/05, Vodafone SIM 9.99 16/06, Screwfix 16.05 18/06,
  KCM20 260.90 27/08 (owner's personal Frazers account), Certas 2 02/10, OLH 4 11/11 = no receipt; Frazers Apr 223.72 and Jul
  151.05 (invoice bundles), Exitex SI-587723 95.92, Proline card slip 1015.41, Woodies Navan 35.98, Woodies Dundalk + Lidl (one
  scan), Fire Glass Direct pro forma 880, TR 387 / 389 / 395, Hopkins 26.99 / 44.99, Aldi 9.98, Circle K 10773451 58.81 = named
  copies / checked files (new copies added to private/vat-drive-2026.json). vatNotesSeed6: Glass Centre 338783 addressed to
  "Mark Crosby (Masterfire)" (ask for a corrected invoice), FGD pro forma 0% VAT, KCM20, Fieldwire / Certa, Frazers bundles.
  2026 missing = 9. Live version 1798720549-66c7.
- v0.159.15 (31 Dec 2026): vatNotesSeed7 puts back the Avant Money card line (Wesco / Bellew / Currys laptop €519.98) in the Nov–Dec notes (ownFound1 had removed the whole line). Live version 1798720605-cd4c.
- v0.159.16 (31 Dec 2026, owner: "unless you see it I haven't got it … every record and file checked"): every 2026 receipt file was
  opened and checked against its payment. Status 'missing' is now labelled "No receipt available". Food with no file = missing
  (FOOD_NOTE: photograph the paper receipt), no longer "for the accountant". ACCT_RULES 4th item true (keepMissing) on KSA (no
  invoice), Wesco €950.94, Photo-Me, SumUp, Centz, phone credit 14/06, Circle K €59.70, Castle car park, Gaffey; a matched file
  clears such a note. PAY_FILES 6th item: 'acct' (for the accountant, note = how; pro formas KCC €270.60, MAI €1,829.11, Fire
  Glass Direct €880; Wesco €324.61 vs invoice €445.15; cut-off scans Spar East Wall €6.85, AdBlue €15.99; Payzone €20 19/03
  not on the bank = entered twice) or 'rcpt' (card slip only: Bridge Hotel €90, Roadstone €20). Payzone files never cover a payment
  before 18/03/2026 (statement starts then). Drive copies made (private/vat-drive-2026.json): Ariel 78194 with prices, Würth
  invoice 4140635539 + credit note 5139059350, KCC invoice INV-DU-0043169, eFlow M50 toll 18/03. vatNotesSeed8 = accountant
  notes per period. 2026: 426 with receipt, 45 no receipt available, 11 for the accountant, 2 card slip only.
  Live version 1798722859-98d5
- v0.159.17 (31 Dec 2026, owner: "no way on the small food ones and the barley hill one was definitely there"): KFC Cavan €10.60
  (bank 07/04) receipt was in an older Drive folder 04 FINANCE › … › RECEIPTS › FOOD (not in the built-in list): named copy filed
  in the Mar–Apr VAT folder (1NkPxwWucasWI99bsZ9vJdNW2nJpNVEd0), PAY_FILES row. Roadstone Barley Hill €20 (16/03) card slip now
  counts as have (no longer 'rcpt'). Every food scan sheet (Jul–Aug FOOD 001–007 + FOOD.PDF + CEETRS AND CENTRA, May–Jun FOOD
  RECEIPTS ×2, Mar–Apr FOOD RECEIPTS folder) re-read: every receipt on them is already matched; Gmail has no food e-receipts.
  LESSON: Drive also has older receipt trees outside the period folders (RECEIPTS 1sksvvPSev8DU8MK-2aMUfaP8NkiY7PM8, MARCH
  APRIL 2026 SCANNED RECEIPTS copies): search by shop name across all Drive before calling a receipt missing.
  2026: have 428, no receipt available 44, accountant 11, card slip only 1. Live version 1798723769-4643
- v0.159.18 (31 Dec 2026, owner uploaded the other chat's FSCF_RECEIPT_INDEX_2026_DRAFT, FSCF_LEDGER_2026_DRAFT and the
  accountant pack zip: "review these and cross reference"): all 571 payment lines matched to the app's (570 + Amazon €521.61
  30/12 not in their ledger). After opening the receipts, the APP WAS WRONG on 11 and they are fixed in vat.js PAY_FILES:
  Fieldwire €21.25 = receipt #201973713-002 USD 24.95; Port Tunnel €3.50 09/03 = receipt 21239; Certa €20 27/03 = 2096510068
  (25/03) and 26/03 = 2097510175 (the €10 unleaded 14/03 slip, card 2855, is NOT one of them); Park Rí Kells €59.70 01/05 =
  202001118726 (30/04, €60.01 less 0.31; the old "Circle K fuel card, no invoice" note removed); truck stop €79.19 = Park Rí
  13/05; Circle K Trim €4.75 (17/07) and €5.65 (15/07) on CIRCLE K AND DAY BREAK.PDF; TR Carpentry €196.80 = inv 388 €246
  Bailieborough HC, €344 = 393 €430 15 Abbey Manor, €280 = 394 €350 Tinakisha (app had them shifted); SIM €9.99 = King
  Communications inv 2962383 16/03 cash (FSCF tab dates it 16/06, typo). THEIR errors: Circle K Cavan / McCormacks €40 swapped,
  Eurospar / Centra Mell €8.50 swapped, Exitex €165.51 given a Frazers invoice, Microsoft €22 (16/11, 16/12) given Google Play /
  Amazon files, Woodies Dundalk €52.02 given Foys €1.10, Circle K e-bills as zip / Payzone statements a period out; 20 lines
  ticked YES with "no file / no document"; their missing list (pack file 05) names 17 payments whose receipts are in their own
  index (Spar East Wall ×9, Braeside ×2, Scotch Hall, Watters €26, Centra Mell, Sweet Life, Aldi, Lidl) and leaves out real
  ones. ROS answers their open RCT points: 25/06 €213.80 = RCT May; 17/07 €277 = VAT May–Jun (not RCT); 25/09 €1,402 = RCT Aug
  €198 ×2 + VAT Jul–Aug €1,006, €198 refunded 30/09; 30/12 €3,212.40 = RCT Nov return. 2026: have 435, missing 37.
  Live version 1798724530-4e3e
- v0.159.19 (31 Dec 2026, owner compared the other chat's 39 "no receipt" lines with the app's 37): KSA Shiels invoice 5683
  (24/02/2026, €153.75, registration with Revenue for income tax / VAT / RCT) is in Drive (110n0wF7WzhXIolbA75aaeNsUBFncsxGm,
  "KSA INVOICE 5683.PDF"): PAY_FILES row, added to private/vat-drive-2026.json. Aldi €9.98 (11/08) checked: the Aldi Brews Hill
  slip 10/08/26 €9.98 IS on WOODIES TOOL BOXES.PDF (the other chat had it as no receipt). 2026 missing = 36. Live version 1798726672-bdad
- v0.159.20 (31 Dec 2026, owner: KCM20 and the shed "drawings as they should not be paid for from this account"): main.js
  PRIVATE_DRAWS [regex, amount, date] → isDrawing: *MOBI KCM20 €260.90 (27/08) and *MOBI SHED €150 (11/08) are drawings (out of the
  VAT periods, on the Wages & drawings page; "Put back in VAT" still works). vatNotesSeed9 adds a Jul–Aug accountant note. 2026
  no receipt = 35 (the other chat's 39 less Aldi €9.98 (receipt found), van ply €600 (Cabra invoice, accountant), shed, KCM20).
  Live version 1798726870-3f49
- v0.159.21 (31 Dec 2026, owner: "yes"): Amazon €227.20 (23/11/2026, personal) added to PRIVATE_DRAWS = drawings like KCM20 and the
  shed; vatNotesSeed10 Nov–Dec accountant note. Computer count: 481 payments need a receipt, 443 have a document, 35 no receipt,
  3 flagged for the accountant with no receipt (van ply €600, Payzone €20 19/03 entered twice, Chadwicks €904.65 Proline paid twice).
  RULE: every total given to the owner is added by the computer, never by hand (owner was rightly upset at an adding mistake).
  Live version 1798727682-92b5
- v0.159.22 (31 Dec 2026, owner): FSCF tab row 54 "PAYZONE APP PARKING" €20 (19/03) was the same money as rows 68 / 69 (two Payzone
  €10 top-ups on the bank). main.js NOT_BANK / notBank leaves it out of VAT (also any ledger row with no amount); the PAY_FILES
  'acct' row and the accountant note removed (owner: Fiona has not seen the app, no flag needed; vatNotesSeed11 strips it).
  vat.js: a payment checked by hand (PAY_FILES) no longer shows "was matched to …, which does not fit" for an older automatic
  match (Fire Glass Direct €880 showed it against the quotation DDOP-001 A-044 FIRST GLASS DIRECT.PDF). INVOICES AND QUOTES REV 93
  (private/, from REV 92): row 54 amount 0, note, receipt N/A; LibreOffice recalc vs REV 92: only the €20 and what follows from it
  changes (March subtotal 9,829.86 → 9,809.86, expenses 168,335.75 → 168,315.75, TAX 2026 tab). Computer count: 480 need a receipt,
  35 none (€3,010.83). Live version 1798728461-aeb5
- v0.159.23 (31 Dec 2026, owner: Wesco invoice WNV-SI00053152 €445.15 vs card €324.61 on 22/10: "I think i got credit for items i
  left back"): vat.js PAY_FILES Wesco 324.61 row no longer 'acct' (counts as have) with that note; vatNotesSeed12 rewrites the
  Sept–Oct accountant line. Computer count: have 437, missing 35 (€3,010.83), acct 7. Live version 1798728880-6218
- v0.159.24 (01/01/2027, owner): (1) km log report: parseOdoLog keeps each sheet reading's Location and the rest of the row
  (Temperature, Destination + Eircode, litres filled, Source / notes) as readings [iso, km, loc, note]; kmReadings shows them and adds
  them to an app reading of the same km that day; a device's odo row gets them the next time Business › Fuel › Check Google Drive runs
  (the report dialog says so). FSCF-HS-03 REV 1. (2) VAT matching fixes: a hand-checked payment (PAY_FILES) keeps its 'acct' / 'rcpt'
  flag even when a saved Drive match names the same file (Spar 6.85, AdBlue 15.99, KCC 270.60, MAI 1,829.11 were showing "have");
  a PAY_FILES file wins over another copy with the same name (Bridge Hotel card slip); phone credit €20 14/06 = no receipt (had taken
  the Roadstone file); a saved workbook line whose ledger row was re-dated (Roadstone 16/06 → 16/03) is dropped only when no ledger line
  has that date, payee and amount (same-day Payzone repeats stay). KSA €750 deposits = accountant holds its own invoices (owner), not
  missing. Rebuilt private/vat-drive-2026.json from backup part113 (vatdrv rows) + files filed on 31/12. Result (computer): 32 no receipt
  €1,549.48, all ones the owner has said he doesn't have. Live version 1798813576-2a51
- v0.159.25 (01/01/2027, owner: "hide would be a good function"): HIDE SITES. project.archived = true keeps the site (nothing deleted,
  syncs) but leaves it off Home: renderProjects shows only !archived; button "Hide or show sites…" under the Home site list →
  hideSitesDialog (tick = shown, Tick all / Untick all); fold "Hidden sites" with Show per site; site Export tab "Hide this site from
  Home" / "Show this site on Home again" above Delete project. Home redraws with renderProjects() (render() does not redraw the same
  view). GUIDE_REV 181. Online sync + People are on Settings (scroll down; People only on the web address, signed in as owner).
  Live version 1798814024-b2b8
- v0.159.26 (01/01/2027, owner): call-out jobs in Repairs: remedialItems adds each door.tasks item as key 't:<task id>' (sub
  'Call-out job'); taskTickPatch keeps door.tasks and door.remedials the same when ticked on the repair sheet / Repairs tab, and the
  pin's Work done tick writes the remedial too; taskTicksFill (db.beforePut doors + one-off coTaskSweep, putRaw, flag coTasks1) gives
  older ticked jobs their repair tick. Repairs page (repairsAll) leaves out hidden sites (Home Today strip already did). First operative
  (Finnán) added 01/01/2027.
  OWNER ASKED NEXT (01/01/2027, not built yet): operatives must NOT see the owner's Schedule; they make their OWN work schedule that
  the owner can see; they see ONLY the sites the owner adds them to (needs a database rule: SQL for the owner to run); they don't need
  to see Defects (bottom tab), the other bottom buttons stay on their app.
  Also (same day): operatives must NOT see the owner's tools; they add their OWN tools (owner sees them); they CAN see the owner's
  stock, shown separately from their OWN stock list (which the owner also sees).
  Also: operatives have their OWN ladder checks and van checks (owner sees them; they never see the owner's ladders / vans); forms they
  fill sync to the owner; they do NOT see Document control; they CAN make RAMS themselves; they do NOT make quotes; they never see
  hidden sites.
  Live version 1798814585-02f5
- v0.160.0 (01/01/2027, owner: operative access rules above, "yes go with this"): OPERATIVES. project.crew = operative emails (site
  details › "Operatives on this site": ticks from lists.people (cached from Settings › Online sync › People) + other emails box); a site
  an operative makes gets them on its crew. PERSONAL_KINDS (tool, stock, stockUse, stockDel, ladder, ladderCheck, vehicle, vehicleCheck,
  task, booking, kmLog): rows an operative makes get byUid / byName (db.beforePut settings; never takes over an owner row). Operative
  phone keeps only: crew sites (not archived) + their plans / doors / photos / files; own personal rows; owner stock (view only:
  My stock / FSCF stock chips, FSCF rows read-only). sync.setRowFilter skips other rows on pull; opPurge (after every sync) hard-deletes
  them locally (db.purge, no tombstone); unsent personal rows without byUid are stamped theirs. Owner sees operatives' records with a name
  tag (byTag: tools, vans, ladders, stock, tasks; stock chips FSCF / Operatives' stock). Defects tab stays but says owner only;
  Document control card + docreg view hidden; Home Quote button hidden; materials off stock skipped for operatives. Database:
  supabase/operatives2.sql (my_sites(), restrictive policies on projects / plans / doors / photos / files and personal settings kinds):
  OWNER MUST RUN IT. Records Finnán made before this (no byUid) count as the owner's. GUIDE_REV 183.
  Live version 1798815444-e3e1
- v0.160.1 (01/01/2027, owner): timesheets private: an operative's phone keeps only settings kind 'time' rows whose who = their
  sign-in email (opKeeps + opPurge); supabase/timesheets2.sql (restrictive time_private) OWNER MUST RUN IT after operatives2.sql. Owner
  sees everyone's (Timesheet person picker). Site details: Inspection date + frequency boxes same height (.pf-dates), note under them.
  Live version 1798816264-ea20
- v0.160.2 (01/01/2027, owner: "leave all buttons the same on the operative app … put the buttons I don't want them to have access to
  behind the owner wall"): RULE: never hide a button from operatives; keep the layout identical and make owner-only buttons refuse with
  "<name>: for the owner only" (like Business / Defects). Home Quote button and H&S Document control card shown again (toast for
  operatives); FSCF stock view keeps its add buttons (they add to My stock).
  Live version 1798816522-16cb
- v0.161.0 (01/01/2027, owner: "do 1 and 2 and 3"): (1) GIVE A TASK TO AN OPERATIVE: task dialog "Who does it" (owner, from
  lists.people, which now keeps uid) → task byUid / byName / assignedBy (PERSONAL kind, so it reaches only that operative; never sent to
  the owner's Google Tasks: syncGoogleTasks skips byUid rows). (2) opNotices (operative phones, after every sync; seen list in
  localStorage per user): toast + phone notification for a site they were added to, a job given to them, a week queried.
  (3) TIMESHEET APPROVAL: settings rows kind 'tsApproval' id tsappr-<who>-<week> {who, week, status approved / query, note, at, by};
  Timesheet box Approve / Query / Reopen (owner), "Weeks to approve" (last 6 finished weeks with time, not approved); approved week
  locked for the operative (no edit / add); status line on the PDF. supabase/approvals.sql (only the owner writes approvals,
  operatives read their own): OWNER MUST RUN IT. Breaks: 45 min off a day signed in over 6 h (TS breakMs). GUIDE_REV 184.
  Live version 1798816934-4650
- v0.161.1 (01/01/2027, owner: 39-hour week rule): timesheet.js STD_DAY (8 h paid Mon–Thu = 8:00–16:45, 7 h Fri = 8:00–15:45,
  after the 45 min break), STD_TOL 5 min (FSCF practice), dayCheck / weekCheck: paid + leave per day; a day short / over is flagged
  (red line on the day, count on the approval box and in Weeks to approve, CHECK row in the PDF, week "Paid + leave" row); Approve
  with flagged days asks "Approve anyway". GUIDE_REV 185.
  Live version 1798817168-ae9b (next base_version)
- ROADMAP ON HOLD (owner, 01/01/2027: "keep these on roadmap but hold for now"): (1) ON-SITE SPEED PACK: pass a door from the drawing
  (hold pin › All pass), next pin when every question is answered, Fail opens the camera (photo tagged to the question), one-tap chips
  for common fail items, location suggestions, drawing opens on the first pin not inspected during a visit, swipe right Pass / left
  Fail; "Same as last time" only matters if "Start each copy as Not inspected" is ticked on Copy pins (owner copies pins with their
  answers), so low priority. (2) MONEY PACK: profit per job number, quote follow-up after 14 days, overdue invoice chasing 7 / 30 / 60
  days with late-payment interest, monthly figures PDF, mileage report. (3) CUSTOMER PACK: aftercare / warranty register with 12-month
  visit reminder, feedback offered after End service, remedial work not yet quoted. Do not start until the owner says.
