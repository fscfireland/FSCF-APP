/**
 * FSCF IRELAND – GOOGLE DRIVE TIDY FOR THE 2026 VAT / YEAR-END ACCOUNTS
 * Written 23/12/2026.
 *
 * WHAT IT DOES (it only MOVES and RENAMES – it never deletes anything):
 *  1. Moves the five VAT period folders (Mar–Apr … Nov–Dec) out of "VAT RETURNS 2026"
 *     into "04 FINANCE › 2026 ALL VAT RETURN FOLDERS" and numbers them 2–6.
 *  2. Moves personal / home bill folders (AIB personal, Avant credit card, pension,
 *     mortgage, heating, wifi, ESB) into "9 PERSONAL AND HOME BILLS - ASK FIONA".
 *  3. Puts receipts filed in the wrong period back in the right one.
 *  4. Moves old zip copies, old working copies and the "safe to delete" folder OUT of the
 *     year folder into "04 FINANCE › OLD VAT ZIPS AND WORKING COPIES - NOT FOR THE ACCOUNTANT".
 *  5. Moves loose files in the Sept–Oct folder into its "OTHER SUPPLIERS - TO CHECK".
 *  6. Files the loose Fieldwire invoices from the top of My Drive into the right period.
 *  7. Adds "(EMPTY)" to the name of any supplier folder that has nothing in it.
 *  8. Tidies the top of My Drive: technical documents to 07, link files and loose folders
 *     to 09 MISC - TO SORT, old workbooks to the Pricing Hub, photos / sales orders to
 *     "0 READ FIRST › LOOSE ITEMS TO CHECK".
 *     Also files the two Inniskeen PVC invoices and one Proline invoice in the right period.
 *  9. Writes a log (Google Sheet) of everything it did into "0 READ FIRST".
 *
 * HOW TO RUN IT (on the laptop, signed in as f.s.c.f.ireland@gmail.com):
 *  1. Go to script.google.com › New project. Delete what is there and paste this whole file.
 *  2. Pick "preview" in the function box at the top and press Run. Allow access when Google
 *     asks (Advanced › Go to project). Nothing is moved: it makes a PREVIEW log sheet in
 *     "0 READ FIRST" listing what it WOULD do. Have a look.
 *  3. Pick "tidy" and press Run. This does it, and makes a TIDY LOG sheet.
 *  4. Running it twice is safe: things already done are skipped.
 */

var ID = {
  TOP:      '1quzpz1ryKwWL98UoB1fJyKDechHgcf-L', // 04 FINANCE › 2026 ALL VAT RETURN FOLDERS
  READ:     '1YRuRFs6YEZlYY7_Kz-rFlPJhFcRTRqqc', // 0 READ FIRST - ISSUES AND CHECKLISTS
  PERSONAL: '1NA0Y9m0FPqf2HNzFt6IsiKAB346kN4v7', // 9 PERSONAL AND HOME BILLS - ASK FIONA
  FINANCE:  '1RYPp3oYfcQgeT_s8jjfSE8x-2rh-9XCo', // 04 FINANCE
  OLD_VAT:  '1oJLJOA6XPkv6XNODsBVHbExvdvs7QbLp', // the old "VAT RETURNS 2026" folder
  TECH:     '1uFXlubwDzyj3TAQjaB6tmxRMT9LAgjQZ', // 07 TECHNICAL REFERENCE
  MISC:     '1ym-OYnEEA2TZ35WWU6KDRzDC1-ruYLRG', // 09 MISC - TO SORT
  HUB:      '1FvmV4_5bQru4O_1QsCPd_YCLDow3tgM8'  // Pricing Hub (workbooks)
};

// The five VAT period folders and their new names.
var PERIODS = [
  ['10nYQcFBpoHgC1dZVVpTiN10VMna8ZyN0', '2 VAT MAR-APR 2026', '03', '04'],
  ['1a13po8bM0qt6UlBmirRN98SMxgUV0j0J', '3 VAT MAY-JUN 2026', '05', '06'],
  ['1mc2oG0fFdHDn_Zyr5-3iqtMCL1XO-ysL', '4 VAT JUL-AUG 2026', '07', '08'],
  ['1E-v9SG1UfCoJEUF13on3TcjDXf2N-8Lw', '5 VAT SEP-OCT 2026', '09', '10'],
  ['1kSp11AiadzkMQYMkw9S1LqOVsNjda1Al', '6 VAT NOV-DEC 2026', '11', '12']
];

// Each period's FIELDWIRE folder (for the loose Fieldwire invoices), by month.
var FIELDWIRE = {
  '03': '10CpP8yAgsIhRKhjtjS6Ds4xrlkoR7JYt', '04': '10CpP8yAgsIhRKhjtjS6Ds4xrlkoR7JYt',
  '05': '1mpd2HwRR5kVfh8gbuTqsz4HmhHvWgh-G', '06': '1mpd2HwRR5kVfh8gbuTqsz4HmhHvWgh-G',
  '07': '1KVUbCbQ6j1qk7nDU4CbzqcdKVHs8hbwp', '08': '1KVUbCbQ6j1qk7nDU4CbzqcdKVHs8hbwp',
  '09': '1r6-fnecMF76V64FLKD9wumXhJbzLY_bG', '10': '1r6-fnecMF76V64FLKD9wumXhJbzLY_bG',
  '11': '1p9lNBXAr60FjV8wV7DpRGTkP1BxCPdFv', '12': '1p9lNBXAr60FjV8wV7DpRGTkP1BxCPdFv'
};

// Personal / home bill folders: [folder id, new name] → 9 PERSONAL AND HOME BILLS - ASK FIONA
var PERSONAL = [
  ['1VEk60oW9T0FNJKo8cJCHxqIKklz_X07D', 'MAR-APR - AIB PERSONAL'],
  ['1ktQu_Vl1TqnJENuwl0atEtYMGzE2HyFm', 'MAR-APR - AVANT CC PERSONAL'],
  ['1nP5TJ0jcdJJe04X2iPUDTJhvIBiPaXHr', 'MAR-APR - PENSION'],
  ['1kfMgwdG3N2O_G1JruoRKJOll0K5BzrRy', 'MAR-APR - MORTGAGE'],
  ['18I4f7ZpG4Ddi2rmqJnBjkhdtqTHClh92', 'MAR-APR - HEATING'],
  ['1eOEjAYNNXN6_jXMZnYXdF4BShUCtxDG3', 'MAR-APR - WIFI'],
  ['17EZfMVnRpyvv7IGXcrSAidFqlqVqfCD9', 'MAR-APR - ESB'],
  ['1aFRYOjfmy0RQaQhynI9-TWn2x0_IFrLX', 'MAY-JUN - AVANT CC MAY'],
  ['1uWJ5jP6g_3loiTXDXuQXKzvFMXrzFwOW', 'MAY-JUN - ESB']
];

// Receipts filed in the wrong period: [folder id, destination id, new name]
var WRONG_PERIOD = [
  // Inside SEP-OCT › SCANNED RECEIPTS › FSCF_Receipts_and_Invoices_Nov2026 (Unzipped Files)
  ['1JJAZqreoSitLjMQBTZPH8t2NuWoqMxiZ', '1IuLdrNuHHzYxf7YLY66NT2Xat13jf0SQ', 'NOV-DEC RECEIPTS (WERE FILED IN SEP-OCT)'],
  ['1jYUG093DZe4uOJcoUUwTgNh5vwKbo-bz', '1mc2oG0fFdHDn_Zyr5-3iqtMCL1XO-ysL', 'JUL-AUG RECEIPTS (WERE FILED IN SEP-OCT)']
];

// Old copies taken out of the year folder (kept, not deleted).
var OLD_COPIES = [
  '1xEPQ7aqQJym33k47UqXfpq4GW9f5oPUX', // FSCF JULY AUGUST 2026 VAT RETURNS REV 1.ZIP
  '10x0qCTwSSYv04aDAmpemW_RJj-RbsjK8', // FSCF JULY AUGUST 2026 VAT RETURNS.ZIP (same size as REV 1)
  '14UKC0xLg0kj-ds0pDd3Nphvs79jxKACk', // FSCF MAY JUNE 2026 VAT RETURNS.ZIP
  '1stFkL0FVUsdUCjKeb_cK33ovfmwqG7T3', // FSCF IRELAND MARCH APRIL 2026 VAT RETURNS.ZIP
  '1r676R9N3S8i8RdYIcADz2SlZk68BNqVo', // OLD EMPTY DUPLICATES - SAFE TO DELETE
  '1I7oxe5YAe5SuyJfJG-JZVuQXEx77aB8l', // OLD WORKING COPY (SEPT 2026) - JULY AUG
  '16pNcJaUhxEUsP7fnf-hhbL60-WqcvXXX'  // shortcut "VAT RETURNS 2026" in 04 FINANCE (old place)
];
var OLD_COPIES_NAME = 'OLD VAT ZIPS AND WORKING COPIES - NOT FOR THE ACCOUNTANT';

// Loose files in the Sept–Oct folder → its OTHER SUPPLIERS - TO CHECK folder.
var SEPOCT_LOOSE = ['1DIQteozCEFZl5CON3nypxu3qpA_UjU3T', '1EW3oU0AAPQfkWBd8WrBx8uqbjw9b2U0U', '1aWESOJifexeXz7Dr2oNzDdqVIBm1wmMp'];
var SEPOCT_TOCHECK = '1zLFC3dXIJab2Ek_aFA8oLaElctAhZVRa';

// Single files in the wrong place: [file id, destination folder id, why]
var FILE_MOVES = [
  ['1At1gkJ_Ki2RbP8O8l-FiyjODjvof62N1', '1l21WxanaJW1McS54NtNEOxRgCeePHoon', 'Inniskeen PVC invoice 0166 (06/11/2026, €2,900) was loose at the top of My Drive'],
  ['1w04rWYrDDnc2qVCdjNZHB50dzlxtmkhK', '1l21WxanaJW1McS54NtNEOxRgCeePHoon', 'Inniskeen PVC invoice 0168 (16/11/2026, €2,000) was loose at the top of My Drive'],
  ['1fglaG3BPCXj_Vf7tiPPnN503rArhPP_u', '1OER6YmFXIP3yqn03-tATYOrreyHvLTka', 'Proline PL80533 is dated 04/11/2026: Nov–Dec, was filed in Sept–Oct']
];

// Top of My Drive: [test on the name, where to, sub-folder name or ''].
var ROOT_RULES = [
  [/^BDM\s?\d|approved.?document.?b|exitex|hinge\s*&\s*lock|certifire|PAR_?\d{3,}/i, 'TECH', ''],
  [/^https?:|firedoo|has shared a file|emergency-plan-guidance|firesafety-insuranceimplications|fire-risk-assessment-guidance|cfpa_e_guideline|fire-risk-management-guide/i, 'MISC', 'LINK FILES (WEB LINKS)'],
  [/^invoices and quotes rev\s*\d+/i, 'HUB', 'OLDER WORKBOOK REVISIONS'],
  [/^img_\d+|sales order/i, 'READ', 'LOOSE ITEMS TO CHECK (MAY BE RECEIPTS)'],
  [/ireland_bands/i, 'MISC', '']
];
var ROOT_FOLDERS_TO_MISC = ['LAPTOP DOCUMENTS AUG 2026', 'Email Attachments', 'DOCUMENTS'];

// ---------------------------------------------------------------------------

var DRY = true, LOG = [];

function preview() { run_(true); }
function tidy() { run_(false); }

function run_(dry) {
  DRY = dry; LOG = [];
  var top = DriveApp.getFolderById(ID.TOP);

  // 1. Period folders into the year folder, numbered.
  PERIODS.forEach(function (p) {
    var f = byId_(p[0], 'folder'); if (!f) return;
    moveTo_(f, top, 'VAT period folder');
    rename_(f, p[1]);
  });

  // 2. Personal / home bills.
  var pers = DriveApp.getFolderById(ID.PERSONAL);
  PERSONAL.forEach(function (p) {
    var f = byId_(p[0], 'folder'); if (!f) return;
    moveTo_(f, pers, 'Personal / home bills (Fiona to say what, if anything, is a business cost)');
    rename_(f, p[1]);
  });

  // 3. Wrong period.
  WRONG_PERIOD.forEach(function (p) {
    var f = byId_(p[0], 'folder'); if (!f) return;
    moveTo_(f, DriveApp.getFolderById(p[1]), 'Receipts were in the wrong VAT period');
    rename_(f, p[2]);
  });

  // 4. Old copies out of the year folder (kept in 04 FINANCE).
  var oldF = child_(DriveApp.getFolderById(ID.FINANCE), OLD_COPIES_NAME);
  OLD_COPIES.forEach(function (id) {
    var f = byId_(id); if (f) moveTo_(f, oldF, 'Old copy / duplicate, not needed in the year-end folder');
  });
  // Zip files that sit beside an "(Unzipped Files)" folder with the same contents.
  PERIODS.forEach(function (p) { zipBesideUnzipped_(DriveApp.getFolderById(p[0]), oldF); });

  // 5. Loose files in Sept–Oct.
  var toCheck = DriveApp.getFolderById(SEPOCT_TOCHECK);
  SEPOCT_LOOSE.forEach(function (id) {
    var f = byId_(id); if (f) moveTo_(f, toCheck, 'Loose file in the Sept–Oct folder');
  });

  FILE_MOVES.forEach(function (m) {
    var f = byId_(m[0]); if (f) moveTo_(f, DriveApp.getFolderById(m[1]), m[2]);
  });

  // 6 + 8. Top of My Drive.
  var root = DriveApp.getRootFolder(), it = root.getFiles();
  while (it.hasNext()) {
    var file = it.next(), name = file.getName();
    if (file.getMimeType() === MimeType.GOOGLE_APPS_SCRIPT) continue;
    if (/fieldwire/i.test(name)) {
      var m = monthOf_(name, file.getDateCreated());
      if (FIELDWIRE[m]) moveTo_(file, DriveApp.getFolderById(FIELDWIRE[m]), 'Fieldwire invoice (month ' + m + ')');
      else note_('LEFT', name, 'Fieldwire file outside Mar–Dec 2026: file it by hand');
      continue;
    }
    var done = false;
    for (var i = 0; i < ROOT_RULES.length && !done; i++) {
      if (ROOT_RULES[i][0].test(name)) {
        var dest = DriveApp.getFolderById(ID[ROOT_RULES[i][1]]);
        if (ROOT_RULES[i][2]) dest = child_(dest, ROOT_RULES[i][2]);
        moveTo_(file, dest, 'Loose file at the top of My Drive');
        done = true;
      }
    }
    if (!done) note_('LEFT', name, 'Top of My Drive: no rule for it, left where it is');
  }
  var rf = root.getFolders(), misc = DriveApp.getFolderById(ID.MISC);
  while (rf.hasNext()) {
    var fo = rf.next();
    if (ROOT_FOLDERS_TO_MISC.indexOf(fo.getName()) >= 0) moveTo_(fo, misc, 'Loose folder at the top of My Drive');
  }

  // 7. Mark empty supplier folders.
  PERIODS.forEach(function (p) { markEmpty_(DriveApp.getFolderById(p[0])); });

  // Anything still in the old VAT RETURNS 2026 folder → 0 READ FIRST; then label the old folder.
  var old = DriveApp.getFolderById(ID.OLD_VAT), read = DriveApp.getFolderById(ID.READ);
  var of = old.getFiles();
  while (of.hasNext()) { var x = of.next(); if (OLD_COPIES.indexOf(x.getId()) < 0) moveTo_(x, read, 'Was in the old VAT RETURNS 2026 folder'); }
  var od = old.getFolders();
  while (od.hasNext()) {
    var y = od.next();
    if (OLD_COPIES.indexOf(y.getId()) < 0 && !PERIODS.some(function (p) { return p[0] === y.getId(); }))
      moveTo_(y, top, 'Was in the old VAT RETURNS 2026 folder');
  }
  rename_(old, 'VAT RETURNS 2026 - EMPTY, MOVED TO 04 FINANCE › 2026 ALL VAT RETURN FOLDERS');

  writeLog_();
}

// --- helpers ---------------------------------------------------------------

function byId_(id, kind) {
  try { return kind === 'folder' ? DriveApp.getFolderById(id) : DriveApp.getFileById(id); }
  catch (e) {
    try { return DriveApp.getFolderById(id); } catch (e2) { note_('NOT FOUND', id, 'Already moved, deleted, or no access'); return null; }
  }
}

function inFolder_(item, folder) {
  var ps = item.getParents();
  while (ps.hasNext()) if (ps.next().getId() === folder.getId()) return true;
  return false;
}

function moveTo_(item, dest, why) {
  var name = item.getName();
  if (inFolder_(item, dest)) { note_('ALREADY THERE', name, dest.getName()); return; }
  if (DRY) { note_('WOULD MOVE', name, '→ ' + dest.getName() + ' (' + why + ')'); return; }
  try { item.moveTo(dest); note_('MOVED', name, '→ ' + dest.getName() + ' (' + why + ')'); }
  catch (e) { note_('FAILED', name, 'Move to ' + dest.getName() + ': ' + e.message); }
}

function rename_(item, newName) {
  var name = item.getName();
  if (name === newName) return;
  if (DRY) { note_('WOULD RENAME', name, '→ ' + newName); return; }
  try { item.setName(newName); note_('RENAMED', name, '→ ' + newName); }
  catch (e) { note_('FAILED', name, 'Rename: ' + e.message); }
}

// A sub-folder by name, made if missing (in preview it is only reported).
function child_(parent, name) {
  var it = parent.getFoldersByName(name);
  if (it.hasNext()) return it.next();
  if (DRY) { note_('WOULD CREATE FOLDER', name, 'in ' + parent.getName()); return parent; }
  note_('CREATED FOLDER', name, 'in ' + parent.getName());
  return parent.createFolder(name);
}

function zipBesideUnzipped_(folder, dest) {
  var names = {}, fs = folder.getFolders(), sub = [];
  while (fs.hasNext()) { var s = fs.next(); names[s.getName().toLowerCase()] = 1; sub.push(s); }
  var files = folder.getFiles();
  while (files.hasNext()) {
    var f = files.next(), n = f.getName();
    if (/\.zip$/i.test(n) && names[n.replace(/\.zip$/i, '').toLowerCase() + ' (unzipped files)'])
      moveTo_(f, dest, 'Zip already unzipped beside it in ' + folder.getName());
  }
  sub.forEach(function (s) { zipBesideUnzipped_(s, dest); });
}

function markEmpty_(folder) {
  var subs = folder.getFolders(), any = false;
  while (subs.hasNext()) {
    any = true; var s = subs.next();
    markEmpty_(s);
  }
  if (!any && !folder.getFiles().hasNext() && !/\(EMPTY\)$/.test(folder.getName()) &&
      !PERIODS.some(function (p) { return p[0] === folder.getId(); }))
    rename_(folder, folder.getName() + ' (EMPTY)');
}

function monthOf_(name, created) {
  var m = name.match(/2026[-_ .](\d{2})[-_ .]\d{2}/) || name.match(/\d{2}[-_.](\d{2})[-_.]2026/);
  if (m) return m[1];
  return Utilities.formatDate(created, 'Europe/Dublin', 'yyyy') === '2026' ? Utilities.formatDate(created, 'Europe/Dublin', 'MM') : '';
}

function note_(what, item, detail) { LOG.push([what, item, detail]); Logger.log(what + ' | ' + item + ' | ' + detail); }

function writeLog_() {
  var title = (DRY ? 'PREVIEW (NOTHING MOVED YET) ' : 'TIDY LOG ') +
    Utilities.formatDate(new Date(), 'Europe/Dublin', 'dd-MM-yyyy HH:mm');
  var ss = SpreadsheetApp.create(title), sh = ss.getSheets()[0];
  sh.appendRow(['WHAT', 'FILE / FOLDER', 'DETAIL']);
  if (LOG.length) sh.getRange(2, 1, LOG.length, 3).setValues(LOG);
  sh.setFrozenRows(1); sh.getRange(1, 1, 1, 3).setFontWeight('bold');
  sh.setColumnWidth(1, 160); sh.setColumnWidth(2, 380); sh.setColumnWidth(3, 520);
  DriveApp.getFileById(ss.getId()).moveTo(DriveApp.getFolderById(ID.READ));
  Logger.log('Log saved: ' + ss.getUrl());
}
