// Put quotes and invoices made in the app into the owner's INVOICES AND QUOTES
// workbook, without disturbing anything else in it.
//
// The workbook is edited as the .xlsx package it is (a zip of XML parts), not
// re-written by a spreadsheet library, so its formatting, logos, formulas,
// tables, named ranges and every other tab stay exactly as they are. For each
// document:
//  - its tab is a copy of the owner's latest tab of the same kind (quote or
//    invoice; inspection or works) that has no shared or array formulas, so it
//    keeps his layout, styles and logo; the header boxes, customer and delivery
//    blocks, lines, notes, Pre Lims, fuel and VAT rate are filled in (cells found
//    by their labels), with live formulas as on his tabs and their values stored;
//  - a row is added to the SUMMARY register (table "DocumentRegister"), copied
//    from its last row, with the date / subtotal / total formulas pointing at
//    the new tab, and the table range extended;
//  - Excel is told to recalculate everything when the file is next opened.
// The result is saved as the next revision; the owner's file is never changed.

import { loadScript } from './files.js';
import { tabName, totals, isInspection, RCT_TEXT } from './quotes.js';

const NOF = { createFolders: false }; // no folder entries in the package
const JSZIP = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
async function loadZip() { await loadScript(JSZIP); return window.JSZip; }

const xmlEsc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = (s) => String(s ?? '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const colNum = (c) => [...c].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0);
const serial = (iso) => Math.round(Date.parse(iso + 'T00:00:00Z') / 864e5) + 25569;
const attr = (tag, name) => (new RegExp(`\\s${name}="([^"]*)"`).exec(tag) || [])[1];
const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

// ---------- one worksheet's cells, edited in place ----------
class Sheet {
  constructor(xml, shared) {
    this.shared = shared;
    const m = /<sheetData\s*\/>|<sheetData>([\s\S]*?)<\/sheetData>/.exec(xml);
    this.head = xml.slice(0, m.index);
    this.tail = xml.slice(m.index + m[0].length);
    this.rows = new Map();
    for (const rm of (m[1] || '').matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
      const r = +attr(rm[0], 'r');
      const cells = new Map();
      for (const cm of (rm[2] || '').matchAll(/<c\b[^>]*?(?:\/>|>[\s\S]*?<\/c>)/g)) cells.set(/r="([A-Z]+)\d+"/.exec(cm[0])[1], cm[0]);
      this.rows.set(r, { attrs: rm[1].replace(/\sr="\d+"/, '').replace(/\sspans="[^"]*"/, ''), cells });
    }
  }
  text(ref) {
    const [, col, r] = /([A-Z]+)(\d+)/.exec(ref);
    const c = this.rows.get(+r)?.cells.get(col);
    if (!c) return '';
    const t = attr(c, 't');
    if (t === 's') return unesc((this.shared[+(/<v>(\d+)<\/v>/.exec(c) || [])[1]] || ''));
    if (t === 'inlineStr') return unesc([...c.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]).join(''));
    return unesc((/<v>([\s\S]*?)<\/v>/.exec(c) || [])[1] || '');
  }
  formula(ref) { const [, col, r] = /([A-Z]+)(\d+)/.exec(ref); return unesc((/<f[^>]*>([\s\S]*?)<\/f>/.exec(this.rows.get(+r)?.cells.get(col) || '') || [])[1] || ''); }
  // the row whose column `col` reads `re`
  find(col, re, from = 1, to = 400) {
    for (const [r] of [...this.rows].sort((a, b) => a[0] - b[0])) if (r >= from && r <= to && re.test(this.text(col + r).trim())) return r;
    return 0;
  }
  style(ref) { const [, col, r] = /([A-Z]+)(\d+)/.exec(ref); return attr(this.rows.get(+r)?.cells.get(col) || '', 's'); }
  put(ref, { v = null, f = null, s } = {}) {
    const [, col, rs] = /([A-Z]+)(\d+)/.exec(ref);
    const r = +rs;
    if (!this.rows.has(r)) this.rows.set(r, { attrs: '', cells: new Map() });
    const row = this.rows.get(r);
    const st = s ?? attr(row.cells.get(col) || '', 's');
    const sA = st ? ` s="${st}"` : '';
    let x;
    if (f != null) {
      const isStr = typeof v === 'string';
      x = `<c r="${ref}"${sA}${isStr ? ' t="str"' : ''}><f>${xmlEsc(f)}</f>${v == null ? '' : `<v>${xmlEsc(v)}</v>`}</c>`;
    } else if (v == null || v === '') x = `<c r="${ref}"${sA}/>`;
    else if (typeof v === 'number') x = `<c r="${ref}"${sA}><v>${v}</v></c>`;
    else x = `<c r="${ref}"${sA} t="inlineStr"><is><t xml:space="preserve">${xmlEsc(v)}</t></is></c>`;
    row.cells.set(col, x);
  }
  clear(ref) { this.put(ref, {}); }
  lastRow() { return Math.max(0, ...this.rows.keys()); }
  xml() {
    const rows = [...this.rows].sort((a, b) => a[0] - b[0]).map(([r, row]) => {
      const cells = [...row.cells].sort((a, b) => colNum(a[0]) - colNum(b[0])).map(([, c]) => c).join('');
      return cells ? `<row r="${r}"${row.attrs}>${cells}</row>` : `<row r="${r}"${row.attrs}/>`;
    }).join('');
    return `${this.head}<sheetData>${rows}</sheetData>${this.tail}`;
  }
}


// ---------- the pricing document (PD) tab, in the owner's own PD layout ----------
// Owner, 22 Dec 2026: "I also need that pricing doc to be put into my Pricing Hub 2027 doc in Excel". Built from his latest
// "<CUST> SERV PD-nnn" tab with no shared / array formulas (styles, row heights, column widths, dark blue tab #2C3A65 as
// WORKBOOK RULES 57): a block per door (ID label, Tag header, tag rows with live INDEX/MATCH rate look-ups, Door spec,
// Recommendations, Notes, TOTALS EX VAT), DOOR PRICING SUMMARY, GRAND TOTAL, ITEM QUANTITIES & RATES with its totals, and
// the cost / customer / margin / profit lines. Values are stored with every formula, and Excel recalculates on opening.
function rowStyle(sh, r) {
  if (!r) return null;
  const row = sh.rows.get(r);
  if (!row) return null;
  const s = {};
  for (const c of 'ABCDEFG') s[c] = sh.style(c + r);
  return { attrs: row.attrs, s };
}
export function buildPdSheet(tplXml, shared, doc, pd, title) {
  const t = new Sheet(tplXml, shared);
  const findA = (re, from = 1) => t.find('A', re, from, 100000);
  const rMult = findA(/^margin multiplier$/i);
  const rDoor = findA(/^ID:/i);
  const rHead = findA(/^tag$/i);
  const rTag = rHead ? rHead + 1 : 0;
  const rSpec = findA(/^door spec$/i);
  const rRec = findA(/^recommendation\s*\d/i);
  const rNote = findA(/^note\s*\d/i);
  const rTot = t.find('C', /^totals ex vat$/i, 1, 100000);
  const rSumH = findA(/^door pricing summary$/i);
  const rGrand = findA(/^grand total ex vat$/i);
  const rRateH = findA(/^item quantities & rates$/i);
  const rRateTot = rRateH ? t.find('A', /^totals ex vat$/i, rRateH, 100000) : 0;
  if (!rDoor || !rHead || !rTot || !rSumH || !rGrand || !rRateH) throw new Error('The pricing doc tab to copy does not have the usual PD rows (ID, Tag, TOTALS EX VAT, DOOR PRICING SUMMARY, ITEM QUANTITIES & RATES).');
  const st = {
    title: rowStyle(t, 1), mult: rowStyle(t, rMult), gap: rowStyle(t, rDoor - 1), door: rowStyle(t, rDoor), head: rowStyle(t, rHead), tag: rowStyle(t, rTag),
    spec: rowStyle(t, rSpec) || rowStyle(t, rTag), rec: rowStyle(t, rRec) || rowStyle(t, rTag), note: rowStyle(t, rNote) || rowStyle(t, rRec) || rowStyle(t, rTag),
    tot: rowStyle(t, rTot), sumH: rowStyle(t, rSumH), sumHead: rowStyle(t, rSumH + 1), sum: rowStyle(t, rSumH + 2), grand: rowStyle(t, rGrand),
    rateH: rowStyle(t, rRateH), rateHead: rowStyle(t, rRateH + 1), rate: rowStyle(t, rRateH + 2), rateTot: rowStyle(t, rRateTot),
  };
  const extra = ['Total cost of works to FSCF', 'Cost to Customer', 'Percentage profit margin', 'Profit', 'Actual Profit after 40% tax']
    .map((lab) => { const r = rRateTot ? t.find('A', new RegExp('^' + lab.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i'), rRateTot, 100000) : 0; return r ? { lab: t.text('A' + r), st: rowStyle(t, r) } : null; });

  const sh = new Sheet(tplXml, shared);
  sh.rows = new Map();
  const merges = [];
  const row = (r, style) => { sh.rows.set(r, { attrs: style?.attrs || '', cells: new Map() }); for (const c of 'ABCDEFG') if (style?.s[c]) sh.put(c + r, { s: style.s[c] }); };
  const put = (ref, o, style) => { const c = ref.replace(/\d+/, ''); sh.put(ref, { ...o, s: style?.s[c] }); };
  const mult = Math.round((Number(pd.mult) || 1.4) * 10000) / 10000;
  const multTxt = `${mult.toFixed(2)}x`;

  let r = 1;
  row(r, st.title); put('A1', { v: title }, st.title);
  r = rMult || 2; row(r, st.mult); put('A' + r, { v: 'Margin multiplier' }, st.mult); put('B' + r, { v: multTxt }, st.mult);
  put('D' + r, { v: 'Tag rates come from the ITEM QUANTITIES & RATES table below' }, st.mult); merges.push(`D${r}:G${r}`);
  const multRef = `$B$${r}`;
  const multF = `VALUE(SUBSTITUTE(${multRef},"x",""))`;
  r++;
  // door blocks: rate look-ups point at the rates table, whose rows are known once the doors are laid out
  const nDoorRows = pd.doors.reduce((a, d) => a + 4 + d.rows.length + d.recs.length + d.notes.length + 1, 0);
  const sumStart = r + nDoorRows + 1;
  const grandRow = sumStart + 1 + pd.doors.length + 1;
  const rateFirst = grandRow + 5;
  const rateLast = Math.max(rateFirst, rateFirst + pd.items.length - 1);
  const rateBy = new Map(pd.items.map((it) => [it.key, it]));
  const blocks = [];
  const firstDoorRow = r + 1;
  for (const d of pd.doors) {
    row(r, st.gap); r++;
    const labelRow = r; row(r, st.door); put('A' + r, { v: d.label }, st.door); r++;
    row(r, st.head); ['Tag', 'QUANTITY', 'INFO', 'PRICE', 'LABOUR', 'EX MARGIN', 'WITH MARGIN'].forEach((h, i) => put('ABCDEFG'[i] + r, { v: h }, st.head)); r++;
    const first = r;
    let sums = { d: 0, e: 0, f: 0, g: 0 };
    for (const x of d.rows) {
      const it = rateBy.get(x.key) || { cost: x.cost, labour: x.labour };
      const q = Number(x.qty) || 0; const ex = r2(q * (it.cost + it.labour)); const wm = r2(ex * (x.m || mult));
      sums = { d: sums.d + q * it.cost, e: sums.e + q * it.labour, f: sums.f + ex, g: sums.g + wm };
      row(r, st.tag);
      put('A' + r, { v: x.tag }, st.tag); put('B' + r, { v: q }, st.tag); put('C' + r, { v: x.key }, st.tag);
      put('D' + r, { f: `IFERROR(INDEX($B$${rateFirst}:$B$${rateLast},MATCH(C${r},$A$${rateFirst}:$A$${rateLast},0)),0)`, v: it.cost }, st.tag);
      put('E' + r, { f: `IFERROR(INDEX($C$${rateFirst}:$C$${rateLast},MATCH(C${r},$A$${rateFirst}:$A$${rateLast},0)),0)`, v: it.labour }, st.tag);
      put('F' + r, { f: `B${r}*(D${r}+E${r})`, v: ex }, st.tag);
      put('G' + r, { f: x.m ? `F${r}*${x.m}` : `F${r}*${multF}`, v: wm }, st.tag);
      r++;
    }
    const last = Math.max(first, r - 1);
    row(r, st.spec); put('A' + r, { v: 'Door spec' }, st.spec); put('B' + r, { v: d.rating ? `Door Rating: ${d.rating}` : 'Door Rating:' }, st.spec); merges.push(`B${r}:G${r}`); r++;
    d.recs.forEach((txt, i) => { row(r, st.rec); put('A' + r, { v: `Recommendation ${i + 1}` }, st.rec); put('B' + r, { v: txt }, st.rec); put('F' + r, { v: 0 }, st.rec); put('G' + r, { v: 0 }, st.rec); merges.push(`B${r}:C${r}`); r++; });
    d.notes.forEach((txt, i) => { row(r, st.note); put('A' + r, { v: `Note ${i + 1}` }, st.note); put('B' + r, { v: txt }, st.note); merges.push(`B${r}:G${r}`); r++; });
    row(r, st.tot);
    put('A' + r, { v: ' ' }, st.tot); put('B' + r, { v: ' ' }, st.tot); put('C' + r, { v: 'TOTALS EX VAT' }, st.tot);
    put('D' + r, { f: `SUMPRODUCT(B${first}:B${last},D${first}:D${last})`, v: r2(sums.d) }, st.tot);
    put('E' + r, { f: `SUMPRODUCT(B${first}:B${last},E${first}:E${last})`, v: r2(sums.e) }, st.tot);
    put('F' + r, { f: `SUM(F${first}:F${last})`, v: r2(sums.f) }, st.tot);
    put('G' + r, { f: `SUM(G${first}:G${last})`, v: r2(sums.g) }, st.tot);
    blocks.push({ d, labelRow, totRow: r, price: r2(sums.g) });
    r++;
  }
  const lastDoorRow = r;
  row(r, st.gap); r++;
  // DOOR PRICING SUMMARY
  row(r, st.sumH); put('A' + r, { v: 'DOOR PRICING SUMMARY' }, st.sumH); r++;
  row(r, st.sumHead); put('A' + r, { v: 'Door' }, st.sumHead); put('B' + r, { v: 'Customer Price Ex VAT' }, st.sumHead); merges.push(`B${r}:C${r}`); r++;
  const sumRows = new Map();
  const firstSum = r;
  for (const b of blocks) {
    row(r, st.sum); put('A' + r, { f: `A${b.labelRow}`, v: b.d.label }, st.sum); put('B' + r, { f: `G${b.totRow}`, v: b.price }, st.sum); merges.push(`B${r}:C${r}`);
    sumRows.set(b.d.doorId, { row: r, value: b.price }); r++;
  }
  const grand = r2(blocks.reduce((a, b) => a + b.price, 0));
  const gRow = r;
  row(r, st.grand); put('A' + r, { v: 'GRAND TOTAL EX VAT' }, st.grand); put('B' + r, { f: blocks.length ? `SUM(B${firstSum}:B${r - 1})` : '0', v: grand }, st.grand); merges.push(`B${r}:C${r}`); r++;
  row(r, st.gap); r++; row(r, st.gap); r++;
  // ITEM QUANTITIES & RATES (rows fixed above)
  r = rateFirst - 2;
  row(r, st.rateH); put('A' + r, { v: 'ITEM QUANTITIES & RATES' }, st.rateH); r++;
  row(r, st.rateHead); ['Item', 'Price', 'Labour', 'Total Quantity', 'Status', 'Source / note'].forEach((h, i) => put('ABCDEF'[i] + r, { v: h }, st.rateHead)); r++;
  const qtyOf = (key) => pd.doors.reduce((a, d) => a + d.rows.filter((x) => x.key === key).reduce((s, x) => s + (Number(x.qty) || 0), 0), 0);
  let tm = 0; let tl = 0; let tq = 0;
  for (const it of pd.items) {
    const q = qtyOf(it.key); tm += q * it.cost; tl += q * it.labour; tq += q;
    row(r, st.rate);
    put('A' + r, { v: it.key }, st.rate); put('B' + r, { v: it.cost }, st.rate); put('C' + r, { v: it.labour }, st.rate);
    put('D' + r, { f: `SUMIF($C$${firstDoorRow}:$C$${lastDoorRow},A${r},$B$${firstDoorRow}:$B$${lastDoorRow})`, v: q }, st.rate);
    put('E' + r, { v: it.status }, st.rate); put('F' + r, { v: it.source }, st.rate);
    r++;
  }
  if (!pd.items.length) { row(r, st.rate); r++; }
  const rtRow = r;
  row(r, st.rateTot || st.tot);
  put('A' + r, { v: 'TOTALS EX VAT' }, st.rateTot || st.tot);
  put('B' + r, { f: `SUMPRODUCT(B${rateFirst}:B${rateLast},D${rateFirst}:D${rateLast})`, v: r2(tm) }, st.rateTot || st.tot);
  put('C' + r, { f: `SUMPRODUCT(C${rateFirst}:C${rateLast},D${rateFirst}:D${rateLast})`, v: r2(tl) }, st.rateTot || st.tot);
  put('D' + r, { f: `SUM(D${rateFirst}:D${rateLast})`, v: tq }, st.rateTot || st.tot);
  r++;
  // cost / customer / margin / profit, as on his PD (only the lines his tab has)
  if (extra.some(Boolean)) {
    row(r, st.gap); r++;
    const cost = r2(tm + tl); const profit = r2(grand - cost);
    const lines = [
      [`B${rtRow}+C${rtRow}`, cost], [`B${gRow}`, grand], [`IFERROR(B${r + 3}/B${r + 1},0)`, grand ? Math.round((profit / grand) * 1e6) / 1e6 : 0], [`B${r + 1}-B${r}`, profit], [`B${r + 3}*60%`, r2(profit * 0.6)],
    ];
    extra.forEach((x, i) => { if (!x) return; row(r, x.st); put('A' + r, { v: x.lab }, x.st); put('B' + r, { f: lines[i][0], v: lines[i][1] }, x.st); r++; });
  }
  let xml = sh.xml();
  xml = xml.replace(/<dimension ref="[^"]*"\/>/, `<dimension ref="A1:G${r - 1}"/>`);
  // nothing tied to the template's rows or parts: merges are ours; conditional formats, validations, drawings, links go
  xml = xml.replace(/<mergeCells\b[\s\S]*?<\/mergeCells>/, '').replace(/<conditionalFormatting\b[\s\S]*?<\/conditionalFormatting>/g, '')
    .replace(/<dataValidations\b[\s\S]*?<\/dataValidations>/, '').replace(/<hyperlinks\b[\s\S]*?<\/hyperlinks>/, '')
    .replace(/<(drawing|legacyDrawing|legacyDrawingHF|picture|tableParts)\b[^>]*\/>/g, '').replace(/<tableParts\b[\s\S]*?<\/tableParts>/, '')
    .replace(/<rowBreaks\b[\s\S]*?<\/rowBreaks>/, '').replace(/<colBreaks\b[\s\S]*?<\/colBreaks>/, '')
    .replace(/<sheetView\b([^>]*?)\stabSelected="1"/, '<sheetView$1');
  if (merges.length) xml = xml.replace('</sheetData>', `</sheetData><mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>`);
  // dark blue tab (WORKBOOK RULES 57)
  if (/<sheetPr\b/.test(xml)) {
    xml = /<tabColor\b[^>]*\/>/.test(xml) ? xml.replace(/<tabColor\b[^>]*\/>/, '<tabColor rgb="FF2C3A65"/>') : xml.replace(/<sheetPr\b([^>]*)\/>/, '<sheetPr$1><tabColor rgb="FF2C3A65"/></sheetPr>').replace(/<sheetPr\b([^>]*)>(?!<tabColor)/, '<sheetPr$1><tabColor rgb="FF2C3A65"/>');
  } else xml = xml.replace(/<dimension\b/, '<sheetPr><tabColor rgb="FF2C3A65"/></sheetPr><dimension');
  return { xml, sumRows, grand };
}

// ---------- the package ----------
function relsMap(xml) {
  const out = [];
  for (const m of xml.matchAll(/<Relationship\b[^>]*\/?>/g)) out.push({ tag: m[0], id: attr(m[0], 'Id'), type: attr(m[0], 'Type'), target: attr(m[0], 'Target') });
  return out;
}
const join = (base, target) => {
  if (target.startsWith('/')) return target.slice(1);
  const parts = base.split('/'); parts.pop();
  for (const t of target.split('/')) { if (t === '..') parts.pop(); else if (t !== '.') parts.push(t); }
  return parts.join('/');
};
const relsOf = (part) => part.replace(/([^/]+)$/, '_rels/$1.rels');

export async function writeIntoWorkbook(file, docs, book, onProgress = () => {}, pds = {}) {
  const JSZip = await loadZip();
  onProgress('Opening the workbook…');
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const read = (p) => zip.file(p)?.async('string');
  let wb = await read('xl/workbook.xml');
  let wbRels = await read('xl/_rels/workbook.xml.rels');
  let ct = await read('[Content_Types].xml');
  const sstXml = (await read('xl/sharedStrings.xml')) || '';
  const shared = [...sstXml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => [...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]).join(''));
  if (!wb || !wbRels || !ct) throw new Error('This file is not an Excel workbook.');

  const sheetsOf = () => [...wb.matchAll(/<sheet\b[^>]*\/>/g)].map((m) => ({ tag: m[0], name: unesc(attr(m[0], 'name')), id: +attr(m[0], 'sheetId'), rid: attr(m[0], 'r:id') }));
  const partOf = (rid) => join('xl/workbook.xml', relsMap(wbRels).find((r) => r.id === rid).target);
  const docTab = (name) => /^\((\d+)\)/.exec(name);
  let sheets = sheetsOf();
  const names = new Set(sheets.map((s) => s.name));

  // SUMMARY register: its sheet, table and last row
  const summary = sheets.find((s) => s.name === 'SUMMARY');
  if (!summary) throw new Error('No SUMMARY tab in this workbook.');
  const sumPart = partOf(summary.rid);
  const sumRels = relsMap((await read(relsOf(sumPart))) || '');
  const tablePart = sumRels.filter((r) => /table$/.test(r.type)).map((r) => join(sumPart, r.target))[0];
  let tableXml = tablePart && (await read(tablePart));
  const sum = new Sheet(await read(sumPart), shared);
  const tableEnd = tableXml ? +(/ref="A1:[A-Z]+(\d+)"/.exec(tableXml) || [])[1] : sum.find('B', /\S/, 2, 100000) && Math.max(...[...sum.rows.keys()].filter((r) => sum.text('B' + r)));
  let sumRow = tableEnd;

  // templates: the latest same-kind tab with no shared / array formulas
  const tplCache = new Map();
  const pickTemplate = async (doc) => {
    const want = (n) => (doc.kind === 'INV' ? /INV-\d+/.test(n) : / Q$/.test(n));
    const insp = isInspection(doc);
    const reg = new Map((book?.register || []).map((r) => [r.sheet, r]));
    const cands = sheets.filter((s) => docTab(s.name) && want(s.name)).sort((a, b) => +docTab(b.name)[1] - +docTab(a.name)[1]);
    const sameType = cands.filter((s) => !reg.get(s.name)?.workType || (reg.get(s.name).workType === 'FDINSP') === insp);
    for (const s of [...sameType, ...cands].slice(0, 40)) {
      const key = s.name;
      if (!tplCache.has(key)) {
        const p = partOf(s.rid);
        const x = await read(p);
        tplCache.set(key, x && !/t="shared"|t="array"/.test(x) ? { sheet: s, part: p, xml: x } : null);
      }
      const t = tplCache.get(key);
      if (t) return t;
    }
    throw new Error(`No ${doc.kind === 'INV' ? 'invoice' : 'quote'} tab in the workbook can be copied safely.`);
  };

  let nextSheetId = Math.max(...sheets.map((s) => s.id)) + 1;
  let nextRid = Math.max(...relsMap(wbRels).map((r) => +(r.id.replace(/\D/g, '')) || 0)) + 1;
  const used = new Set(Object.keys(zip.files));
  const freshName = (pattern) => { let i = 1; while (used.has(pattern.replace('#', i))) i++; const n = pattern.replace('#', i); used.add(n); return n; };
  const added = [];

  // a sheet part added to the package and the workbook at tab position `pos`
  const addSheet = (name, xml, pos) => {
    const part = freshName('xl/worksheets/sheet#.xml');
    zip.file(part, xml, NOF);
    ct = ct.replace('</Types>', `<Override PartName="/${part}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
    const rid = `rId${nextRid++}`;
    wbRels = wbRels.replace('</Relationships>', `<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="${part.replace(/^xl\//, '')}"/></Relationships>`);
    sheets = sheetsOf();
    const newTag = `<sheet name="${xmlEsc(name)}" sheetId="${nextSheetId++}" r:id="${rid}"/>`;
    wb = pos < sheets.length ? wb.replace(sheets[pos].tag, newTag + sheets[pos].tag) : wb.replace(sheets[sheets.length - 1].tag, sheets[sheets.length - 1].tag + newTag);
    wb = wb.replace(/localSheetId="(\d+)"/g, (all, n) => (+n >= pos ? `localSheetId="${+n + 1}"` : all));
    wb = wb.replace(/(activeTab|firstSheet)="(\d+)"/g, (all, k, n) => (+n >= pos ? `${k}="${+n + 1}"` : all));
    names.add(name);
    sheets = sheetsOf();
  };
  const pdNo = (n) => +(/PD[- ]?(\d+)/i.exec(n) || [])[1] || 0;

  for (const doc of docs) {
    const name = tabName(doc).slice(0, 31);
    if (names.has(name)) { added.push({ doc, name, skipped: 'already in the workbook' }); continue; }
    onProgress(`Adding ${name}…`);
    // its pricing doc first (owner, 22 Dec 2026): own PD tab in his layout, placed straight after the PD with the number before it
    let pdLink = null;
    const pd = doc.kind !== 'INV' && doc.pd ? pds[doc.id] : null;
    if (pd?.doors?.length) {
      const pdTab = `${doc.cust.id} SERV ${doc.pd}`.slice(0, 31);
      if (names.has(pdTab)) added.push({ doc, name: pdTab, skipped: 'pricing doc already in the workbook (quote lines not linked to it)' });
      else {
        const cands = sheets.filter((s) => / SERV PD[- ]?\d+$/i.test(s.name)).sort((a, b) => pdNo(b.name) - pdNo(a.name));
        let tplPd = null;
        for (const s of cands.slice(0, 30)) { const x = await read(partOf(s.rid)); if (x && !/t="shared"|t="array"/.test(x)) { tplPd = x; break; } }
        if (!tplPd) throw new Error('No pricing doc (SERV PD) tab in the workbook can be copied safely.');
        onProgress(`Adding ${pdTab}…`);
        const site = (doc.site?.lines || []).slice(0, 2).join(' ').toUpperCase();
        const built = buildPdSheet(tplPd, shared, doc, pd, `${pdTab} - ${site || doc.cust.id}`);
        const n = pdNo(pdTab);
        let pos = 0;
        sheets.forEach((s, i) => { const k = pdNo(s.name); if (k && / PD[- ]?\d+/i.test(s.name) && k <= n) pos = i + 1; });
        if (!pos) pos = Math.max(0, sheets.findIndex((s) => s.name === 'SUMMARY'));
        addSheet(pdTab, built.xml, pos);
        pdLink = { tab: pdTab, rows: built.sumRows };
        added.push({ doc, name: pdTab, pd: true });
      }
    }
    const tpl = await pickTemplate(doc);
    const sh = new Sheet(tpl.xml, shared);
    const isInv = doc.kind === 'INV';
    const t = totals(doc);

    // header boxes: label in column C, value in column D
    const box = (re) => sh.find('C', re, 1, 12);
    const rDate = box(/^date:?$/i);
    const rQuote = box(/^quote( no:?| #)$/i);
    const rCust = box(/^customer i\.?d\.?$/i);
    const rDue = box(/^(due date:?|valid until)$/i);
    const rPo = box(/^po(\/wo)? no:?$/i);
    const rInv = box(/^invoice no:?$/i);
    if (!rDate || !rQuote || !rCust) throw new Error(`The template tab ${tpl.sheet.name} does not have the usual header boxes.`);
    const [y, m, d] = doc.date.split('-').map(Number);
    sh.put('D' + rDate, { f: `DATE(${y},${m},${d})`, v: serial(doc.date) });
    sh.put('D' + rQuote, { v: doc.quote });
    sh.put('D' + rCust, { v: doc.cust.id });
    if (rDue) sh.put('D' + rDue, { f: `D${rDate}+${doc.days || 30}`, v: serial(doc.date) + (doc.days || 30) });
    if (rPo) sh.put('D' + rPo, { v: doc.po || '' });
    if (rInv) sh.put('D' + rInv, { v: doc.inv || '' });

    // customer and delivery blocks
    const rC = sh.find('A', /^customer$/i, 8, 20);
    const rDesc = sh.find('A', /^description$/i, rC + 1, 40);
    if (!rC || !rDesc) throw new Error(`The template tab ${tpl.sheet.name} does not have the usual CUSTOMER / DESCRIPTION rows.`);
    for (let r = rC + 1; r < rDesc; r++) { sh.clear('A' + r); sh.clear('C' + r); }
    (doc.cust.lines || []).slice(0, rDesc - rC - 1).forEach((l, i) => sh.put('A' + (rC + 1 + i), { v: l }));
    (doc.site?.lines || []).slice(0, rDesc - rC - 1).forEach((l, i) => sh.put('C' + (rC + 1 + i), { v: l }));

    // lines: the item band runs from DESCRIPTION to the row the Subtotal sums up to
    const rSub = sh.find('C', /^subtotal$/i, rDesc + 1, 120);
    const band = /SUM\(D(\d+):D(\d+)\)/i.exec(sh.formula('D' + rSub)) || [];
    const first = +band[1] || rDesc + 1;
    const last = +band[2] || rSub - 3;
    const lines = [...(doc.items || []).map((it) => ({ it })), ...(doc.notes || []).filter((n) => n.trim()).map((n) => ({ note: n })), ...(doc.vatMode === 'rct' ? [{ note: RCT_TEXT }] : [])];
    if (lines.length > last - first + 1) throw new Error(`${name} has ${lines.length} lines and notes; the tab has room for ${last - first + 1}. Shorten it, or add it to the workbook by hand.`);
    const sA = sh.style('A' + first); const sB = sh.style('B' + first); const sC = sh.style('C' + first); const sD = sh.style('D' + first);
    for (let r = first; r <= last; r++) for (const c of 'ABCD') sh.clear(c + r);
    lines.forEach((ln, i) => {
      const r = first + i;
      if (ln.it) {
        const q = Number(ln.it.qty) || 0; const u = Number(ln.it.unit) || 0;
        const link0 = pdLink && ln.it.doorId ? pdLink.rows.get(ln.it.doorId) : null;
        const link = link0 && Math.abs(link0.value - u) < 0.01 ? link0 : null; // a price changed by hand on the quote stays as typed
        sh.put('A' + r, { v: ln.it.desc, s: sA }); sh.put('B' + r, { v: q, s: sB });
        // a door line reads its price live from the pricing doc's summary, as on his quotes: =ROUND('<PD>'!B83,2)
        sh.put('C' + r, link ? { f: `ROUND('${pdLink.tab.replace(/'/g, "''")}'!B${link.row},2)`, v: u, s: sC } : { v: u, s: sC });
        sh.put('D' + r, { f: `B${r}*C${r}`, v: r2(q * u), s: sD });
      } else sh.put('A' + r, { v: ln.note, s: sA });
    });

    // summary block, found by its labels
    const lab = (re) => sh.find('C', re, rSub, rSub + 10);
    const rPre = lab(/^pre ?lims$/i); const rFuel = lab(/^(fuel|other)/i); const rRate = lab(/^vat (rate|treatment)$/i); const rVat = lab(/^vat due$/i); const rTot = lab(/^total$/i);
    sh.put('D' + rSub, { f: `SUM(D${first}:D${last})`, v: t.subtotal });
    if (rPre) sh.put('D' + rPre, { v: t.preLims });
    if (rFuel) sh.put('D' + rFuel, { v: t.fuel });
    if (rRate) sh.put('D' + rRate, { v: t.vatRate });
    if (rVat) sh.put('D' + rVat, { f: doc.vatMode === 'rct' ? '0' : `SUM(D${rSub}:D${rFuel || rSub})*D${rRate}`, v: t.vatDue });
    if (rTot) sh.put('D' + rTot, { f: `SUM(D${rSub}:D${rFuel || rSub})+D${rVat}`, v: t.total });
    // terms text under TERMS AND CONDITIONS
    // first-page terms: the document's own, else the app's standard wording (as on its PDF), never the copied tab's
    const p1 = doc.p1Terms || (isInv ? 'Payment is due by the date shown above. The terms and conditions on page 2 remain applicable to the quoted and invoiced scope.' : 'Please read the terms and conditions on page 2 carefully before accepting this quotation. Acceptance of this quote or issue of a purchase order confirms agreement to these terms.');
    { const rT = sh.find('A', /^terms and conditions$/i, rSub - 2, rSub + 2); if (rT) sh.put('A' + (rT + 1), { v: p1 }); }
    // the reference line keeps its formula; store its value too
    const rRef = sh.find('A', /^(invoice|quote) reference:/i, rSub, 400);
    if (rRef && sh.formula('A' + rRef)) sh.put('A' + rRef, { f: sh.formula('A' + rRef), v: isInv ? `Invoice reference: ${doc.inv}   |   Quote: ${doc.quote}   |   Customer: ${doc.cust.id}${/Site:/.test(sh.text('A' + rRef)) ? `   |   Site: ${(doc.site?.lines || [])[0] || ''}` : ''}` : `Quote reference: ${doc.quote}   |   Customer: ${doc.cust.id}   |   Site: ${(doc.site?.lines || [])[0] || ''}` });

    // new parts: the sheet, its drawing (logo) and any other related parts
    const newPart = freshName('xl/worksheets/sheet#.xml');
    let sheetXml = sh.xml().replace(/<sheetView\b([^>]*?)\stabSelected="1"/, '<sheetView$1');
    const tRelsXml = await read(relsOf(tpl.part));
    if (tRelsXml) {
      let newRels = tRelsXml;
      for (const r of relsMap(tRelsXml)) {
        if (/hyperlink/.test(r.type) || /TargetMode="External"/.test(r.tag)) continue;
        const src = join(tpl.part, r.target);
        const ext = src.split('.').pop();
        const dir = src.slice(0, src.lastIndexOf('/') + 1);
        const base = src.slice(src.lastIndexOf('/') + 1).replace(/\d*\.\w+$/, '');
        const dst = freshName(`${dir}${base}#.${ext}`);
        zip.file(dst, await zip.file(src).async('uint8array'), NOF);
        const srcRels = relsOf(src);
        if (zip.file(srcRels)) zip.file(relsOf(dst), await zip.file(srcRels).async('string'), NOF);
        const ctOver = new RegExp(`<Override PartName="/${src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}" ContentType="([^"]+)"/>`).exec(ct);
        if (ctOver) ct = ct.replace('</Types>', `<Override PartName="/${dst}" ContentType="${ctOver[1]}"/></Types>`);
        newRels = newRels.replace(r.tag, r.tag.replace(`Target="${r.target}"`, `Target="${r.target.replace(/[^/]+$/, dst.split('/').pop())}"`));
      }
      zip.file(relsOf(newPart), newRels, NOF);
    }
    zip.file(newPart, sheetXml, NOF);
    ct = ct.replace('</Types>', `<Override PartName="/${newPart}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
    const rid = `rId${nextRid++}`;
    wbRels = wbRels.replace('</Relationships>', `<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="${newPart.replace(/^xl\//, '')}"/></Relationships>`);

    // place the tab after the last document tab with a lower number
    sheets = sheetsOf();
    const no = doc.tab;
    let pos = 0;
    sheets.forEach((s, i) => { const m2 = docTab(s.name); if (m2 && +m2[1] < no) pos = i + 1; });
    if (!pos) pos = sheets.length;
    const newTag = `<sheet name="${xmlEsc(name)}" sheetId="${nextSheetId++}" r:id="${rid}"/>`;
    wb = pos < sheets.length ? wb.replace(sheets[pos].tag, newTag + sheets[pos].tag) : wb.replace(sheets[sheets.length - 1].tag, sheets[sheets.length - 1].tag + newTag);
    // named ranges and window settings that count tabs by position move up by one
    wb = wb.replace(/localSheetId="(\d+)"/g, (all, n) => (+n >= pos ? `localSheetId="${+n + 1}"` : all));
    wb = wb.replace(/(activeTab|firstSheet)="(\d+)"/g, (all, k, n) => (+n >= pos ? `${k}="${+n + 1}"` : all));
    // print area as on the template tab
    const tIdx = sheetsOf().findIndex((s) => s.name === tpl.sheet.name);
    const pa = new RegExp(`<definedName name="_xlnm.Print_Area" localSheetId="${tIdx}">[^<]*!([^<]+)</definedName>`).exec(wb);
    if (pa) wb = wb.replace('</definedNames>', `<definedName name="_xlnm.Print_Area" localSheetId="${pos}">'${xmlEsc(name.replace(/'/g, "''"))}'!${pa[1]}</definedName></definedNames>`);
    names.add(name);

    // SUMMARY register row, copied from the last row of the table
    sumRow += 1;
    const tmplRow = sumRow - 1;
    const st = (c) => sum.style(c + tmplRow);
    const q = `'${name.replace(/'/g, "''")}'!`;
    sum.put('A' + sumRow, { v: doc.tab, s: st('A') });
    sum.put('B' + sumRow, { v: name, s: st('B') });
    sum.put('C' + sumRow, { v: isInv ? 'Invoice' : 'Quote', s: st('C') });
    sum.put('D' + sumRow, { v: doc.cust.id, s: st('D') });
    sum.put('E' + sumRow, { v: doc.quote, s: st('E') });
    sum.put('F' + sumRow, { v: ((doc.site?.lines || [])[0] || '').toUpperCase(), s: st('F') });
    sum.put('G' + sumRow, { v: doc.workType || '', s: st('G') });
    sum.put('H' + sumRow, { v: doc.inv || '', s: st('H') });
    sum.put('I' + sumRow, { v: doc.status || '', s: st('I') });
    sum.put('J' + sumRow, { f: `${q}D${rDate}`, v: serial(doc.date), s: st('J') });
    sum.put('K' + sumRow, { f: `${q}D${rSub}`, v: t.subtotal, s: st('K') });
    sum.put('L' + sumRow, { f: `${q}D${rTot}`, v: t.total, s: st('L') });
    sum.put('M' + sumRow, doc.paidOn ? { v: serial(doc.paidOn), s: st('M') } : { s: st('M') });
    added.push({ doc, name, row: sumRow });
  }

  if (added.some((a) => a.row)) {
    // grow the register table and the sheet's used range to the new last row
    let sumXml = sum.xml();
    sumXml = sumXml.replace(/<dimension ref="([A-Z]+\d+):([A-Z]+)(\d+)"\/>/, (all, a, c, r) => `<dimension ref="${a}:${c}${Math.max(+r, sumRow)}"/>`);
    zip.file(sumPart, sumXml, NOF);
    if (tableXml) {
      tableXml = tableXml.replace(/(<table\b[^>]*\sref="A1:[A-Z]+)\d+"/, `$1${sumRow}"`).replace(/(<autoFilter\s+ref="A1:[A-Z]+)\d+"/, `$1${sumRow}"`);
      zip.file(tablePart, tableXml, NOF);
    }
    // Excel rebuilds the calculation chain and recalculates on opening
    if (zip.file('xl/calcChain.xml')) {
      zip.remove('xl/calcChain.xml');
      ct = ct.replace(/<Override PartName="\/xl\/calcChain\.xml"[^>]*\/>/, '');
      wbRels = wbRels.replace(/<Relationship\b[^>]*calcChain[^>]*\/>/, '');
    }
    wb = /<calcPr\b[^>]*fullCalcOnLoad/.test(wb) ? wb : wb.replace(/<calcPr\b/, '<calcPr fullCalcOnLoad="1"');
    zip.file('xl/workbook.xml', wb, NOF);
    zip.file('xl/_rels/workbook.xml.rels', wbRels, NOF);
    zip.file('[Content_Types].xml', ct, NOF);
  }
  onProgress('Saving the new revision…');
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 }, mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  return { blob, added, name: nextRevName(file.name) };
}

// "INVOICES AND QUOTES REV 30 (34) (1).xlsx" → "INVOICES AND QUOTES REV 30 (35).xlsx"
export function nextRevName(fileName) {
  const stem = String(fileName || 'INVOICES AND QUOTES.xlsx').replace(/\.xlsx?m?$/i, '');
  // "FSCF PRICING HUB 2027 REV 2.xlsx" / "… REV 2 (1).xlsx" → "FSCF PRICING HUB 2027 REV 3.xlsx"
  const rev = /^(.*\bREV\s*)(\d+)(?:\s*\(\d+\))*\s*$/i.exec(stem);
  if (rev && !/INVOICES AND QUOTES/i.test(stem)) return `${rev[1]}${+rev[2] + 1}.xlsx`;
  const nums = [...stem.matchAll(/\((\d+)\)/g)].map((m) => +m[1]);
  const base = stem.replace(/(\s*\(\d+\))+\s*$/, '').trim();
  return `${base} (${(nums.length ? Math.max(...nums) : 0) + 1}).xlsx`;
}
