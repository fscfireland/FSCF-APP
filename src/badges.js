// Staff ID badges (owner, 27 Dec 2026: "a card for ID badge creation similar to this, a photo, a revision number and
// ascending badge number"). Layout copied from the owner's own badge FSCFI-0001 (photo sent 27 Dec 2026): charcoal card,
// FSCF banner top left, photo with a copper frame on the right, ID / name / valid until, white strip with phone | email,
// badge number and a QR code. Card = CR80, 85.6 x 54 mm (ISO/IEC 7810 ID-1, the standard bank / ID card size).
// Card design FSCF-ID-01 (doccontrol.js); each badge also carries its issue number (a replacement card = next issue).
// The QR opens <web address>#badge=FSCFI-nnnn: the app shows that badge's holder and whether it is still valid.
import { loadJsPdf } from './report.js';
import { drawQr } from './labels.js';

export const CARD_W = 85.6, CARD_H = 54;
const CHAR = [35, 40, 45], COP = [194, 103, 44], INK = [30, 30, 30], GREY = [95, 95, 95];
export const badgeNo = (n) => 'FSCFI-' + String(Number(n) || 0).padStart(4, '0');
export const badgeLink = (base, n) => `${String(base || '').replace(/#.*$/, '').replace(/\/?$/, '/')}#badge=${badgeNo(n)}`;
export function badgeFrom(text) { const m = String(text || '').match(/#badge=FSCFI-(\d{1,6})/i); return m ? Number(m[1]) : 0; }
export const BADGE_STATUS = { active: 'Active', withdrawn: 'Withdrawn (returned)', lost: 'Lost / stolen' };
export function badgeState(b, now = new Date()) {
  if (b.status && b.status !== 'active') return { ok: false, label: BADGE_STATUS[b.status] || b.status };
  const y = Number(String(b.valid || '').slice(0, 4));
  if (y && now.getFullYear() > y) return { ok: false, label: `Expired (valid until ${y})` };
  return { ok: true, label: 'Valid' };
}
const up = (s) => String(s ?? '').toUpperCase();
const t = (s) => String(s ?? '').replace(/[^\u0000-ÿ€‘’“”–—•…×]/g, '?');

function fitText(doc, s, maxW, size, min = 4) {
  let z = size; doc.setFontSize(z);
  while (z > min && doc.getTextWidth(s) > maxW) { z -= 0.25; doc.setFontSize(z); }
  return z;
}

// front of one card at (x, y)
function front(doc, b, x, y, o) {
  doc.setFillColor(...CHAR); doc.rect(x, y, CARD_W, CARD_H, 'F');
  if (o.banner) { try { doc.addImage(o.banner, 'PNG', x + 2.5, y + 3, 52, 52 * 238 / 924); } catch { /* no logo */ } }
  // photo 3:4 with copper frame
  const px = x + 61, py = y + 4, pw = 21, ph = 28;
  doc.setFillColor(...COP); doc.rect(px - 0.7, py - 0.7, pw + 1.4, ph + 1.4, 'F');
  doc.setFillColor(70, 75, 80); doc.rect(px, py, pw, ph, 'F');
  if (b.photo) { try { doc.addImage(b.photo, 'JPEG', px, py, pw, ph); } catch { /* bad photo */ } }
  else { doc.setTextColor(200, 200, 200); doc.setFontSize(5); doc.text('PHOTO', px + pw / 2, py + ph / 2, { align: 'center' }); }
  // details: labels right-aligned, values after
  const rows = [['EMPLOYEE ID:', String(Number(b.no) || 0).padStart(4, '0')], ['NAME:', up(b.name)], ['ROLE:', up(b.role)], ['VALID UNTIL:', up(b.valid)]].filter((r) => r[1]);
  const lx = x + 28, vx = lx + 1.2, maxV = x + CARD_W - 3 - vx;
  let ry = y + 35.5;
  for (const [l, v] of rows) {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(5.6); doc.setTextColor(255, 255, 255); doc.text(l, lx, ry, { align: 'right' });
    doc.setFont('helvetica', 'normal'); fitText(doc, t(v), maxV, 6.6); doc.text(t(v), vx, ry);
    ry += 2.75;
  }
  // white strip
  const sy = y + 45.4;
  doc.setFillColor(255, 255, 255); doc.rect(x, sy, CARD_W, CARD_H - (sy - y), 'F');
  doc.setDrawColor(...COP); doc.setLineWidth(0.35); doc.line(x, sy, x + CARD_W, sy);
  const qs = 7.8, qx = x + CARD_W - qs - 1.4, qy = sy + 0.4;
  if (o.base) drawQr(doc, badgeLink(o.base, b.no), qx, qy, qs);
  doc.setTextColor(...INK); doc.setFont('helvetica', 'bold'); fitText(doc, badgeNo(b.no), 20, 6.8); doc.text(badgeNo(b.no), qx - 1.2, sy + 3.6, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(4.3); doc.setTextColor(...GREY);
  doc.text(t([o.phone, o.email].filter(Boolean).join('  |  ')), x + 2.5, sy + 3.6);
  doc.setFontSize(3.4);
  doc.text(t(`${o.ctl || 'FSCF-ID-01'} · ISSUE ${b.issue || 1} · ISSUED ${o.fmt ? up(o.fmt(b.issuedAt)) : ''}`), x + 2.5, sy + 6.9);
}

// back of one card at (x, y)
function back(doc, b, x, y, o) {
  doc.setFillColor(255, 255, 255); doc.rect(x, y, CARD_W, CARD_H, 'F');
  doc.setFillColor(...CHAR); doc.rect(x, y, CARD_W, 9, 'F');
  doc.setFillColor(...COP); doc.rect(x, y + 9, CARD_W, 0.6, 'F');
  if (o.banner) { try { doc.addImage(o.banner, 'PNG', x + 2, y + 0.9, 28, 28 * 238 / 924); } catch { /* no logo */ } }
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(6); doc.text(badgeNo(b.no), x + CARD_W - 3, y + 5.6, { align: 'right' });
  doc.setTextColor(...INK); doc.setFontSize(6.4);
  doc.text('THIS CARD IS THE PROPERTY OF FSCF IRELAND LTD', x + CARD_W / 2, y + 15, { align: 'center' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(5.2);
  const lines = [
    'SHOW IT ON REQUEST ON SITE. HAND IT BACK WHEN YOU LEAVE THE COMPANY.',
    'IF FOUND, PLEASE RETURN TO:',
    'FSCF IRELAND LTD',
    ...(o.address ? [up(o.address)] : []),
    [o.phone, o.email].filter(Boolean).join('  |  '),
  ];
  let ly = y + 20;
  for (const l of lines) { const w = doc.splitTextToSize(t(l), CARD_W - 27); doc.text(w, x + 3, ly); ly += w.length * 2.3 + 0.6; }
  if (o.base) drawQr(doc, badgeLink(o.base, b.no), x + CARD_W - 21, y + 19, 18);
  doc.setFontSize(3.4); doc.setTextColor(...GREY);
  doc.text(['SCAN TO CHECK', 'THIS CARD IS VALID'], x + CARD_W - 12, y + 39, { align: 'center' });
  doc.setFillColor(...CHAR); doc.rect(x, y + CARD_H - 4, CARD_W, 4, 'F');
  doc.setTextColor(255, 255, 255); doc.setFontSize(3.6);
  doc.text(t(`${o.ctl || 'FSCF-ID-01'} · ISSUE ${b.issue || 1}`), x + CARD_W / 2, y + CARD_H - 1.5, { align: 'center' });
}

// kind 'card' = one card per page at the real size (front, then back): the file a card printing company asks for.
// kind 'a4' = fronts and backs side by side on A4 at 100 % with cut marks, to print, cut, fold and laminate.
export async function badgePdf(badges, o = {}) {
  const jsPDF = await loadJsPdf();
  if (o.kind === 'a4') {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const gx = 14, gy = 18, gap = 6;
    badges.forEach((b, i) => {
      const r = i % 4; if (i && !r) doc.addPage();
      if (!r) { doc.setFontSize(7); doc.setTextColor(...GREY); doc.text('FSCF IRELAND LTD · STAFF ID BADGES · PRINT AT 100 % (ACTUAL SIZE), NOT "FIT TO PAGE" · FRONT AND BACK: CUT, FOLD ON THE MIDDLE LINE, LAMINATE', 105, 10, { align: 'center', maxWidth: 190 }); }
      const y = gy + r * (CARD_H + 12);
      front(doc, b, gx, y, o); back(doc, b, gx + CARD_W + gap, y, o);
      doc.setDrawColor(150, 150, 150); doc.setLineWidth(0.15);
      doc.setLineDashPattern([1, 1], 0); doc.rect(gx, y, CARD_W * 2 + gap, CARD_H); doc.line(gx + CARD_W + gap / 2, y - 3, gx + CARD_W + gap / 2, y + CARD_H + 3); doc.setLineDashPattern([], 0);
    });
    return doc;
  }
  const doc = new jsPDF({ unit: 'mm', format: [CARD_W, CARD_H], orientation: 'landscape' });
  badges.forEach((b, i) => {
    if (i) doc.addPage([CARD_W, CARD_H], 'landscape');
    front(doc, b, 0, 0, o);
    if (o.back !== false) { doc.addPage([CARD_W, CARD_H], 'landscape'); back(doc, b, 0, 0, o); }
  });
  return doc;
}

// a photo cut to the badge's 3:4 portrait shape (centre crop, a little above centre for faces), as a JPEG blob
export async function badgePhoto(file) {
  const bmp = await createImageBitmap(file);
  const want = 3 / 4; let sw = bmp.width, sh = bmp.height;
  if (sw / sh > want) sw = sh * want; else sh = sw / want;
  const sx = (bmp.width - sw) / 2, sy = Math.max(0, (bmp.height - sh) * 0.35);
  const c = document.createElement('canvas'); c.width = 600; c.height = 800;
  c.getContext('2d').drawImage(bmp, sx, sy, sw, sh, 0, 0, 600, 800);
  bmp.close?.();
  return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.88));
}

// companies that print plastic ID cards from your own design (found 27 Dec 2026; check prices, delivery and the file
// they want before ordering). Shown on the ID badges page.
export const BADGE_PRINTERS = [
  ['ID Cards & Accessories (UK, delivers to Ireland)', 'https://www.idcardsandaccessories.co.uk/product/staff-photo-id-cards/', 'Staff photo ID cards; you can upload your own finished design.'],
  ['Pixartprinting', 'https://www.pixartprinting.co.uk/digital-litho-printing/swing-tags/id-cards', 'PVC ID cards 85 x 54 mm, landscape or portrait.'],
  ['123ink.ie (Ireland)', 'https://www.123ink.ie/Printers/Card-printers-p7456951.html', 'Card printers and blank PVC cards, if you want to print badges yourself.'],
];
