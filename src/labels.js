// Door labels with a QR code, and scanning them (owner approved the mock-up 9 Dec 2026: mockups/door-labels.html).
// A label = round logo, QR (the door's link on the app's web address, #door=<id>), DOOR nnn, place, site · drawing,
// FD INSPECTION (no fire rating, owner 27 Dec 2026), "SCAN TO OPEN · FSCF IRELAND LTD". Kinds: 36 mm tape and 24 mm tape (label printer, e.g. Brother PT-P910BT /
// PT-P710BT, black only, one label per PDF page) and an A4 sheet of 21 labels 63.5 × 38.1 mm (3 × 7) in colour.
// Scanning: live camera where the browser allows it (BarcodeDetector, else jsQR on video frames), otherwise a photo of
// the label taken with the phone camera (file input), decoded with jsQR. The QR holds only the door's link: no codes,
// prices or customer details (door access codes are never printed).
import qrcode from 'qrcode-generator';
import jsQR from 'jsqr';
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';

export const LABEL_KINDS = [
  ['t36', 'Label printer · 36 mm tape'],
  ['t24', 'Label printer · 24 mm tape'],
  ['a4', 'A4 sticker sheet · 21 per sheet (63.5 × 38.1 mm)'],
  ['q45', 'Square 45 × 45 mm · logo in the centre, soft-cornered code'],
  ['q45d', 'Square 45 × 45 mm · logo in the centre, round-dot code'],
];
const COPPER = [194, 103, 44];

export const doorLink = (base, id) => `${String(base || '').replace(/#.*$/, '').replace(/\/?$/, '/')}#door=${encodeURIComponent(id)}`;
// the door id from a scanned text (a door link, or anything carrying door=<id>)
// numbered labels (owner, 22 Dec 2026): a run of labels numbered in sequence (000001, 000002…, never reused), printed blank
// and fitted to any door on site; the QR holds <web address>#tag=<number>, and the app links the number to the door it was fitted to.
export const tagNo = (n) => String(n).padStart(6, '0');
export const tagLink = (base, no) => `${String(base || '').replace(/#.*$/, '').replace(/\/?$/, '/')}#tag=${tagNo(no)}`;
export function tagFrom(text) {
  const m = /[#?&]tag=(\d{1,9})\b/.exec(String(text || ''));
  return m ? tagNo(Number(m[1])) : '';
}
export function doorIdFrom(text) {
  const m = /[#?&]door=([^&#\s]+)/.exec(String(text || ''));
  return m ? decodeURIComponent(m[1]) : '';
}

function qrModules(text, ec = 'M') {
  const q = qrcode(0, ec);
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  const rows = [];
  for (let r = 0; r < n; r++) { const row = []; for (let c = 0; c < n; c++) row.push(q.isDark(r, c)); rows.push(row); }
  return rows;
}
// a QR as SVG text for the screen (two-step sign-in set-up, v0.144.0)
export function qrSvg(text, px = 200) {
  const m = qrModules(text); const n = m.length + 4;
  let d = '';
  m.forEach((row, r) => row.forEach((on, c) => { if (on) d += `M${c + 2} ${r + 2}h1v1h-1z`; }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${px}" height="${px}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
// draw a QR in the PDF (black runs per row, white quiet zone of 2 modules)
// opts.logo (data URL): the round logo in the centre on a white circle; the QR then uses error correction H (about 30 % can be
// covered and it still reads), and the logo covers at most about 7 % of the code (owner, 27 Dec 2026)
// style: 'square' (plain blocks), 'soft' (soft corners) or 'dots' (round dots, rounded corner squares).
// With a logo (owner, 27 Dec 2026): error correction H, the code stops in a smooth circle with a white gap, a black ring, then the logo.
export function drawQr(doc, text, x, y, size, { logo = '', style = 'square' } = {}) {
  const m = qrModules(text, logo ? 'H' : 'M');
  const N = m.length, n = N + 4;
  const u = size / n;
  doc.setFillColor(255, 255, 255); doc.rect(x, y, size, size, 'F');
  doc.setFillColor(0, 0, 0); doc.setDrawColor(0, 0, 0);
  const finder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= N - 7) || (r >= N - 7 && c < 7);
  const px = (c) => x + (c + 2) * u, py = (r) => y + (r + 2) * u;
  if (style === 'square') {
    m.forEach((row, r) => {
      let c = 0;
      while (c < row.length) {
        if (!row[c]) { c++; continue; }
        let e = c; while (e < row.length && row[e]) e++;
        doc.rect(px(c), py(r), (e - c) * u + 0.01, u + 0.01, 'F');
        c = e;
      }
    });
  } else {
    const dots = style === 'dots', inset = dots ? u * 0.06 : 0, w = u - 2 * inset, rr = dots ? u * 0.3 : u * 0.25;
    m.forEach((row, r) => row.forEach((on, c) => { if (on && !finder(r, c)) doc.roundedRect(px(c) + inset, py(r) + inset, w, w, rr, rr, 'F'); }));
    const ko = dots ? 1.6 : 1.0, ki = dots ? 0.9 : 0.6;
    doc.setLineWidth(u);
    for (const [r, c] of [[0, 0], [0, N - 7], [N - 7, 0]]) {
      doc.roundedRect(px(c) + u / 2, py(r) + u / 2, u * 6, u * 6, u * ko, u * ko, 'S');
      doc.roundedRect(px(c) + u * 2, py(r) + u * 2, u * 3, u * 3, u * ki, u * ki, 'F');
    }
  }
  if (logo) {
    const cx = x + size / 2, cy = y + size / 2, lr = N * u * 0.115, ring = u * 1.1, gap = u;
    doc.setFillColor(255, 255, 255); doc.circle(cx, cy, lr + ring + gap, 'F');
    doc.setFillColor(0, 0, 0); doc.circle(cx, cy, lr + ring, 'F');
    doc.addImage(logo, 'PNG', cx - lr, cy - lr, lr * 2, lr * 2);
  }
}

// the logo in black and white for a label printer (it prints black only)
export async function monoLogo(dataUrl) {
  if (!dataUrl) return '';
  const img = new Image();
  img.src = dataUrl;
  await img.decode().catch(() => {});
  if (!img.naturalWidth) return '';
  const s = 320;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, s, s);
  const k = Math.min(s / img.naturalWidth, s / img.naturalHeight);
  g.drawImage(img, (s - img.naturalWidth * k) / 2, (s - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
  const d = g.getImageData(0, 0, s, s);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = 0.299 * d.data[i] + 0.587 * d.data[i + 1] + 0.114 * d.data[i + 2] > 110 ? 255 : 0;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  return c.toDataURL('image/png');
}

const FOOT = 'SCAN TO OPEN · FSCF IRELAND LTD';
// owner, 27 Dec 2026: no fire rating on a label (it reads as if FSCF states the rating; it shows when scanned): a plain line instead
export const TAG_LINE = 'FIRE DOOR INSPECTION TAG';
// items: [{ id, no, place, where, rating }]; opts: { kind, base, logo (colour data URL), mono (b/w data URL) }
export async function labelsPdf(items, { kind = 't36', base, logo, mono } = {}) {
  const JsPDF = await loadJsPdf();
  items = items.map((it) => ({ ...it, rating: TAG_LINE }));
  if (kind === 'a4') return a4Sheet(JsPDF, items, { base, logo });
  if (kind === 'q45' || kind === 'q45d') return squareLabels(JsPDF, items, { base, logo, style: kind === 'q45d' ? 'dots' : 'soft' });
  const H = kind === 't24' ? 24 : 36;
  const probe = new JsPDF({ unit: 'mm', format: 'a4' }); capsPdf(probe);
  const L = H === 36
    ? { logo: 26, qr: 28, tx: 62, no: 17, place: 8.6, where: 7.2, rate: 8.6, foot: 6 }
    : { logo: 18, qr: 20, tx: 44, no: 13, place: 7, where: 0, rate: 7, foot: 0 };
  // label length: long enough for the longest line (up to 90 mm of text, longer lines wrap)
  const w = (t, size, bold) => { probe.setFont('helvetica', bold ? 'bold' : 'normal'); probe.setFontSize(size); return probe.getTextWidth(String(t || '').toUpperCase()); };
  let textW = 30;
  for (const it of items) textW = Math.max(textW, w(it.title || 'ASSET ' + it.no, L.no, true), w(it.place, L.place, true), L.where ? w(it.where, L.where) : 0, w(it.rating, L.rate, true) + 3, L.foot ? w(FOOT, L.foot) : 0);
  textW = Math.min(textW, 90);
  const len = Math.ceil(L.tx + textW + 4);
  const doc = new JsPDF({ unit: 'mm', format: [H, len], orientation: 'landscape' });
  capsPdf(doc);
  items.forEach((it, i) => {
    if (i) doc.addPage([H, len], 'landscape');
    const pad = (H - L.logo) / 2;
    if (mono) doc.addImage(mono, 'PNG', 3, pad, L.logo, L.logo);
    drawQr(doc, it.link || doorLink(base, it.id), L.logo + 5, (H - L.qr) / 2, L.qr);
    doc.setTextColor(0, 0, 0);
    // stack the lines, then centre the block on the tape
    const lines = [];
    const add = (t, size, bold) => { if (!t) return; doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); for (const s of doc.splitTextToSize(String(t).toUpperCase(), textW + 1.5)) lines.push({ s, size, bold }); };
    add(it.title || 'ASSET ' + it.no, L.no, true);
    add(it.place, L.place, true);
    if (L.where) add(it.where, L.where, false);
    const lh = (size) => size * 0.3528 * 1.18;
    const rateH = it.rating ? lh(L.rate) + 1.6 : 0;
    const footH = L.foot ? lh(L.foot) + 0.6 : 0;
    const total = lines.reduce((a, l) => a + lh(l.size), 0) + rateH + footH;
    let y = Math.max(1.5, (H - total) / 2);
    for (const l of lines) { doc.setFont('helvetica', l.bold ? 'bold' : 'normal'); doc.setFontSize(l.size); y += lh(l.size); doc.text(l.s, L.tx, y - 0.8, { maxWidth: textW + 2 }); }
    if (it.rating) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(L.rate);
      y += 0.6 + lh(L.rate);
      doc.text(it.rating, L.tx, y - 0.6, { maxWidth: textW + 2 });
      y += 1;
    }
    if (L.foot) { doc.setFont('helvetica', 'normal'); doc.setFontSize(L.foot); y += lh(L.foot); doc.text(FOOT, L.tx, y - 0.4, { maxWidth: textW + 2 }); }
  });
  return doc.output('blob');
}

// 45 × 45 mm square label: QR 34 mm with the logo in its centre; under it ASSET nnn, FD INSPECTION, then FSCF IRELAND LTD
function squareLabels(JsPDF, items, { base, logo, style }) {
  const S = 45, Q = 34;
  const doc = new JsPDF({ unit: 'mm', format: [S, S] });
  capsPdf(doc);
  items.forEach((it, i) => {
    if (i) doc.addPage([S, S]);
    drawQr(doc, it.link || doorLink(base, it.id), (S - Q) / 2, 0.6, Q, { logo, style });
    const t = it.title || 'ASSET ' + it.no;
    doc.setTextColor(0, 0, 0); doc.setFont('helvetica', 'bold');
    let fs = 9; doc.setFontSize(fs);
    while (fs > 5.5 && doc.getTextWidth(String(t).toUpperCase()) > S - 3) { fs -= 0.5; doc.setFontSize(fs); }
    doc.text(t, S / 2, Q + 4, { align: 'center' });
    let ts = 6.6; doc.setFontSize(ts); doc.setTextColor(70, 70, 70);
    while (ts > 4.5 && doc.getTextWidth(TAG_LINE) > S - 3) { ts -= 0.2; doc.setFontSize(ts); }
    doc.text(TAG_LINE, S / 2, Q + 6.9, { align: 'center' });
    doc.setFontSize(6.6); doc.setTextColor(...COPPER);
    doc.text('FSCF IRELAND LTD', S / 2, Q + 9.7, { align: 'center' });
  });
  return doc.output('blob');
}

// A4, 21 labels of 63.5 × 38.1 mm (3 across, 7 down; 7.2 mm side and 15.2 mm top margins, 2.5 mm gap between columns)
function a4Sheet(JsPDF, items, { base, logo }) {
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 63.5, H = 38.1, X0 = 7.2, Y0 = 15.2, GAP = 2.5;
  items.forEach((it, i) => {
    const k = i % 21;
    if (i && !k) doc.addPage();
    const x = X0 + (k % 3) * (W + GAP), y = Y0 + Math.floor(k / 3) * H;
    if (logo) doc.addImage(logo, 'PNG', x + 2, y + 2.4, 11, 11);
    drawQr(doc, it.link || doorLink(base, it.id), x + 2, y + 15, 20);
    const tx = x + 24, tw = W - 26;
    let ty = y + 7;
    doc.setTextColor(0, 0, 0); doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
    doc.text(it.title || 'ASSET ' + it.no, tx, ty); ty += 4.6;
    doc.setFontSize(7.4);
    for (const s of doc.splitTextToSize(String(it.place || '').toUpperCase(), tw).slice(0, 3)) { doc.text(s, tx, ty); ty += 3.1; }
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6.2);
    for (const s of doc.splitTextToSize(String(it.where || '').toUpperCase(), tw).slice(0, 3)) { doc.text(s, tx, ty); ty += 2.7; }
    if (it.rating) {
      ty += 1; doc.setFont('helvetica', 'bold'); let rs = 8; doc.setFontSize(rs); doc.setTextColor(...COPPER);
      while (rs > 5 && doc.getTextWidth(it.rating) > tw) { rs -= 0.2; doc.setFontSize(rs); }
      doc.text(it.rating, tx, ty); ty += 3.4;
    }
    doc.setTextColor(90, 90, 90); doc.setFont('helvetica', 'normal'); doc.setFontSize(5.4);
    doc.text(FOOT, tx, y + H - 2.6);
  });
  return doc.output('blob');
}

// ---- scanning ----
async function decodeImageData(data) {
  const r = jsQR(data.data, data.width, data.height, { inversionAttempts: 'dontInvert' });
  return r?.data || '';
}
function frameData(src, w, h) {
  const k = Math.min(1, 1000 / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, 0, 0, c.width, c.height);
  return g.getImageData(0, 0, c.width, c.height);
}
let detector;
async function detect(src, w, h) {
  try {
    if (detector === undefined) detector = 'BarcodeDetector' in window && (await window.BarcodeDetector.getSupportedFormats?.())?.includes('qr_code') ? new window.BarcodeDetector({ formats: ['qr_code'] }) : null;
    if (detector) { const r = await detector.detect(src); if (r[0]?.rawValue) return r[0].rawValue; }
  } catch { detector = null; }
  return decodeImageData(frameData(src, w, h));
}
// a photo of a label (from the camera or the gallery)
export async function decodePhoto(file) {
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) return '';
  const t = await detect(bmp, bmp.width, bmp.height);
  bmp.close?.();
  return t;
}
// live camera into a <video>; calls onText once with the first QR found. Returns stop(). Throws when no camera.
export async function startCamera(video, onText) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('no camera');
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
  video.srcObject = stream;
  video.setAttribute('playsinline', '');
  video.muted = true;
  await video.play();
  let on = true;
  const stop = () => { on = false; stream.getTracks().forEach((t) => t.stop()); video.srcObject = null; };
  const tick = async () => {
    if (!on) return;
    if (video.readyState >= 2 && video.videoWidth) {
      const t = await detect(video, video.videoWidth, video.videoHeight).catch(() => '');
      if (t && on) { stop(); onText(t); return; }
    }
    setTimeout(tick, 250);
  };
  tick();
  return stop;
}

// ---------- NFC door tags (owner roadmap, 1 Dec 2026, DOOR TAGS part 2) ----------
// Web NFC (NDEFReader): Chrome on Android, on the app's own web address only. It does not work inside the Claude app
// (an embedded page) or on iPhones. The tag holds the same door link as the QR code, so a phone with the app closed
// opens the door from the tag as well. NTAG213 / 215 / 216 stickers hold a link this long (FSCF practice).
export const nfcSupported = () => typeof window !== 'undefined' && 'NDEFReader' in window && window.top === window.self;
export const NFC_HELP = 'NFC works in Chrome on an Android phone, at the app\'s web address (not inside the Claude app, and not on iPhones). Turn NFC on in the phone\'s settings.';
export async function nfcWrite(url, { timeoutMs = 30000 } = {}) {
  const ndef = new window.NDEFReader();
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), timeoutMs);
  try { await ndef.write({ records: [{ recordType: 'url', data: url }] }, { signal: ac.signal, overwrite: true }); }
  finally { clearTimeout(t); }
}
// keeps reading until stop() is called; onText gets each tag's link / text
export async function nfcRead(onText, onError) {
  const ndef = new window.NDEFReader();
  const ac = new AbortController();
  ndef.onreading = (ev) => {
    for (const rec of ev.message?.records || []) {
      try {
        if (rec.recordType === 'url' || rec.recordType === 'text' || rec.recordType === 'absolute-url') {
          const txt = new TextDecoder(rec.encoding || 'utf-8').decode(rec.data);
          if (txt) { onText(txt); return; }
        }
      } catch { /* not a text record */ }
    }
    onError?.('That tag has no FSCF door link on it.');
  };
  ndef.onreadingerror = () => onError?.('The tag could not be read. Hold the phone still on the tag.');
  await ndef.scan({ signal: ac.signal });
  return () => ac.abort();
}
