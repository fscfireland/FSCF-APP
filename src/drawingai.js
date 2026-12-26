// The drawing reader: finds the fire doors on a scanned drawing with Claude.
// Built as its own file (reader.js) and loaded only when used.
//
// Read a compartment / fire cert drawing and find its fire doors.
//
// Two ways:
//  1. Free, on the phone: a PDF exported from CAD still holds its text, so the
//     door ratings (FD30S, E60Sa…) and room names can be read with their
//     positions.
//  2. Claude vision (needs the owner's Anthropic API key): for scanned or
//     flattened drawings. The drawing is cut into overlapping tiles so the
//     symbols are readable, each tile is read, and the results are joined.
//
// Both return doors as { x, y } fractions of the drawing (the same as pins),
// with the rating, room and any door ref found next to it.

import Anthropic from '@anthropic-ai/sdk';
import { readerGrid } from './drawingtext.js';

export const AI_MODEL = 'claude-opus-5-5';
const PRICE_IN = 4 / 1e6; // US$ per input token
const PRICE_OUT = 20 / 1e6; // US$ per output token

// ---------- 2. Claude vision ----------
const DOOR_SCHEMA = {
  type: 'object',
  properties: {
    doors: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          x: { type: 'number', description: 'Centre of the door opening, 0 (left edge of this image) to 1000 (right edge)' },
          y: { type: 'number', description: 'Centre of the door opening, 0 (top) to 1000 (bottom)' },
          rating: { type: 'string', description: 'Fire rating as shown or as the legend gives it, e.g. FD30S, FD60S, E30Sa. Empty if unknown.' },
          room: { type: 'string', description: 'Room name (and number if shown) the door opens into or serves, e.g. "G-21 CANTEEN". Empty if unknown.' },
          ref: { type: 'string', description: 'Door reference printed beside the door, if any. Empty if none.' },
          confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
        },
        required: ['x', 'y', 'rating', 'room', 'ref', 'confidence'],
        additionalProperties: false,
      },
    },
  },
  required: ['doors'],
  additionalProperties: false,
};

const LEGEND_SCHEMA = {
  type: 'object',
  properties: {
    site: { type: 'string', description: 'Building / site name from the title block. Empty if none.' },
    drawingTitle: { type: 'string', description: 'Drawing title and number, e.g. "FS-01 Ground Floor Plan". Empty if none.' },
    doorKey: { type: 'string', description: 'How fire doors are shown on this drawing and how each rating is marked (symbols, colours, labels), from the legend/key. Plain sentences.' },
    approxDoorCount: { type: 'integer', description: 'Rough number of fire doors on the whole drawing.' },
  },
  required: ['site', 'drawingTitle', 'doorKey', 'approxDoorCount'],
  additionalProperties: false,
};

const SYSTEM = `You read fire safety / compartment drawings (Irish fire safety certificate drawings, fire strategy and compartmentation plans) for a fire door inspection company. You are precise and conservative: you report only fire doors you can actually see on the drawing, never ordinary doors, windows, furniture, arrows or legend symbols. A fire door is usually shown by a door swing in a fire-rated wall line together with a rating label (FD30, FD30S, FD60S, E30Sa, 30/30…), a self-closer symbol (often a small half-filled circle), or the colour the legend gives fire doors. Double doors count as one door.`;

async function blobToB64(blob) {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(s);
}

async function crop(bitmap, sx, sy, sw, sh, maxSide) {
  const k = Math.min(1, maxSide / Math.max(sw, sh));
  const c = document.createElement('canvas');
  c.width = Math.round(sw * k);
  c.height = Math.round(sh * k);
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bitmap, sx, sy, sw, sh, 0, 0, c.width, c.height);
  const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.88));
  c.width = c.height = 0;
  return blobToB64(blob);
}

function client(apiKey) {
  // Inside the Claude app with no key the caller passes the page's `sample` function: the owner's Claude plan (26 Dec 2026).
  if (typeof apiKey === 'function') return { plan: apiKey };
  // The key is the owner's own, kept on this device and sent only to Anthropic.
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true, maxRetries: 3 });
}

async function askPlan(s, imageB64, text, schema) {
  const bin = atob(imageB64); const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const prompt = `${SYSTEM}\n\n${text}\n\nReply with only one JSON object that follows this JSON schema (every required key present):\n${JSON.stringify(schema)}`;
  try {
    return await s.json(prompt, { images: [new Blob([u8], { type: 'image/jpeg' })], modelTier: 'complex', cache: false });
  } catch (e) {
    const err = new Error(e?.code === 'not_granted' ? 'Claude was not allowed: allow it when the app asks'
      : e?.code === 'rate_limited' ? 'your Claude plan limit is reached for now, try again later' : (e?.message || String(e)));
    err.code = e?.code;
    throw err;
  }
}

async function ask(api, imageB64, text, schema, usage, effort = 'medium') {
  if (api.plan) return askPlan(api.plan, imageB64, text, schema);
  const res = await api.beta.messages.create({
    model: AI_MODEL,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: SYSTEM,
    output_config: { effort, format: { type: 'json_schema', schema } },
    messages: [{ role: 'user', content: [
      { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: imageB64 } },
      { type: 'text', text },
    ] }],
  });
  usage.in += res.usage?.input_tokens || 0;
  usage.out += res.usage?.output_tokens || 0;
  if (res.stop_reason === 'refusal') throw new Error('The drawing reader declined this image.');
  if (res.stop_reason === 'max_tokens') throw new Error('The answer was cut short.');
  const t = res.content.find((b) => b.type === 'text');
  return JSON.parse(t?.text || '{}');
}

// Check a key works (a tiny, near-free request)
export async function testKey(apiKey) {
  const api = client(apiKey);
  await api.models.retrieve(AI_MODEL);
  return true;
}

// Find the doors on one drawing image (a plan's stored JPEG).
// Returns { doors, site, drawingTitle, costUsd }
// `saved` holds work already paid for on this drawing (the legend and each
// finished section); `onSave` is called after every section so an interrupted
// run can carry on later without paying for those sections again.
export async function aiDoors(planBlob, apiKey, onProgress = () => {}, saved = null, onSave = async () => {}) {
  const api = client(apiKey);
  const usage = { in: 0, out: 0 };
  const bmp = await createImageBitmap(planBlob);
  const W = bmp.width;
  const H = bmp.height;

  const { cols, rows, sig } = readerGrid(W, H);
  const cache = saved && saved.sig === sig ? saved : { sig, legend: null, tiles: {} };
  if (!cache.legend) {
    onProgress('Reading the legend and title block…');
    const overview = await crop(bmp, 0, 0, W, H, 1568);
    cache.legend = await ask(api, overview,
      'This is a whole fire safety drawing. Read its title block and legend/key. Describe exactly how fire doors and their ratings are shown on it, so someone looking at a zoomed-in part of the drawing can recognise them.',
      LEGEND_SCHEMA, usage, 'medium');
    await onSave(cache);
  }
  const key = cache.legend;

  const tw = W / cols;
  const th = H / rows;
  const ox = tw * 0.15;
  const oy = th * 0.15;
  const tiles = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sx = Math.max(0, c * tw - ox);
      const sy = Math.max(0, r * th - oy);
      tiles.push({ sx, sy, sw: Math.min(W, (c + 1) * tw + ox) - sx, sh: Math.min(H, (r + 1) * th + oy) - sy });
    }
  }
  const found = [];
  let done = Object.keys(cache.tiles).length;
  const prompt = `This is one part of a larger fire safety drawing${key.drawingTitle ? ` (${key.drawingTitle})` : ''}.
How this drawing shows fire doors, from its legend: ${key.doorKey || 'not stated - use the usual conventions.'}
List every fire door you can see in this part. Give the centre of each door opening in this image's coordinates (0-1000 across, 0-1000 down). Skip the legend, title block, and doors cut off at the image edge that you cannot identify. If this part has no fire doors (for example it is the title block or blank), return an empty list.`;
  const run = async (t, i) => {
    if (!cache.tiles[i]) {
      const img = await crop(bmp, t.sx, t.sy, t.sw, t.sh, 1568);
      cache.tiles[i] = (await ask(api, img, prompt, DOOR_SCHEMA, usage, 'medium')).doors || [];
      done++;
      await onSave(cache);
      onProgress(`Looking for doors… ${done} of ${tiles.length} parts done`);
    }
  };
  const collect = (t, i) => {
    for (const d of cache.tiles[i] || []) {
      if (d.confidence === 'low') continue;
      found.push({ ...d, x: (t.sx + (d.x / 1000) * t.sw) / W, y: (t.sy + (d.y / 1000) * t.sh) / H, conf: d.confidence === 'high' ? 2 : 1 });
    }
  };
  onProgress(`Looking for doors… ${done} of ${tiles.length} parts done${done ? ' (carrying on from last time)' : ''}`);
  // three at a time; one failing doesn't throw away the others
  let failed = null;
  const step = api.plan ? 1 : 3; // the Claude plan: one part at a time
  for (let i = 0; i < tiles.length; i += step) {
    const rs = await Promise.allSettled(tiles.slice(i, i + step).map((t, j) => run(t, i + j)));
    failed ||= rs.find((x) => x.status === 'rejected')?.reason;
    if (failed && (failed.status === 401 || failed.code === 'not_granted' || failed.code === 'rate_limited')) break;
  }
  bmp.close?.();
  if (failed) {
    const left = tiles.length - Object.keys(cache.tiles).length;
    const why = failed.error?.error?.message || failed.message || String(failed);
    const e = new Error(`Stopped: ${why}. ${tiles.length - left} of ${tiles.length} parts are saved; run Find doors again to finish the other ${left}${api.plan ? '' : ' without paying again for those done'}.`);
    e.status = failed.status;
    throw e;
  }
  tiles.forEach(collect);

  // join doors seen twice where tiles overlap
  const minGap = 0.012;
  const doors = [];
  for (const d of found.sort((a, b) => b.conf - a.conf)) {
    const twin = doors.find((e) => Math.hypot(e.x - d.x, (e.y - d.y) * (H / W)) < minGap);
    if (twin) {
      twin.rating ||= d.rating;
      twin.room ||= d.room;
      twin.ref ||= d.ref;
    } else doors.push({ x: d.x, y: d.y, rating: d.rating, room: d.room, ref: d.ref });
  }
  // top-to-bottom, left-to-right, so numbering reads naturally
  doors.sort((a, b) => Math.round(a.y * 12) - Math.round(b.y * 12) || a.x - b.x);
  return { doors, site: key.site, drawingTitle: key.drawingTitle, costUsd: usage.in * PRICE_IN + usage.out * PRICE_OUT };
}

// One turn of the "Ask Claude" chat. The caller runs the tools and loops.
// The system prompt (with the tools before it) and the conversation so far are
// cached, so each follow-up only pays full price for what is new.
export async function chatTurn(apiKey, { system, tools, messages }) {
  const api = client(apiKey);
  const msgs = messages.map((m, i) => {
    if (i !== messages.length - 1) return m;
    const content = typeof m.content === 'string' ? [{ type: 'text', text: m.content }] : [...m.content];
    content[content.length - 1] = { ...content[content.length - 1], cache_control: { type: 'ephemeral' } };
    return { ...m, content };
  });
  return api.beta.messages.create({
    model: AI_MODEL,
    max_tokens: 8000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    tools,
    thinking: { type: 'adaptive' },
    output_config: { effort: 'medium' },
    messages: msgs,
  });
}

// ---------- Voice notes: tidy a dictated note (owner, 1 Dec 2026, "like Plaud") ----------
// Turns rough dictation into a clear note. Only re-arranges what was said: nothing is added that the speaker did not say.
const NOTE_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Short title for the note (max 8 words).' },
    summary: { type: 'string', description: 'Two or three plain sentences: what the note is about.' },
    sections: { type: 'array', items: { type: 'object', properties: { heading: { type: 'string' }, points: { type: 'array', items: { type: 'string' } } }, required: ['heading', 'points'], additionalProperties: false } },
    actions: { type: 'array', description: 'Things to do that were said, with who and when if said.', items: { type: 'object', properties: { text: { type: 'string' }, who: { type: 'string' }, when: { type: 'string' } }, required: ['text', 'who', 'when'], additionalProperties: false } },
  },
  required: ['title', 'summary', 'sections', 'actions'],
  additionalProperties: false,
};
export async function tidyNote(apiKey, raw, context = '') {
  const api = client(apiKey);
  const res = await api.beta.messages.create({
    model: AI_MODEL,
    max_tokens: 8000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: 'You tidy dictated work notes for FSCF Ireland Ltd (fire door inspection, remedial repairs, replacements and fire stopping in Ireland). Fix the speech-to-text mistakes, remove repeats and filler words, and arrange what was said under clear headings with short bullet points, plus a list of actions. Keep every fact, number, name, door reference, room, date and measurement exactly as said. Never add facts, advice, standards or clause numbers that were not said. Irish and British spelling.',
    output_config: { effort: 'low', format: { type: 'json_schema', schema: NOTE_SCHEMA } },
    messages: [{ role: 'user', content: `${context ? `Context: ${context}\n\n` : ''}Dictated note:\n${raw}` }],
  });
  if (res.stop_reason === 'refusal') throw new Error('Claude declined to tidy this note.');
  const t = res.content.find((b) => b.type === 'text');
  const out = JSON.parse(t?.text || '{}');
  const cost = (res.usage?.input_tokens || 0) * PRICE_IN + (res.usage?.output_tokens || 0) * PRICE_OUT;
  return { ...out, cost };
}

// ---------- photo of a plan → rooms for a sketch plan (roadmap 14 Dec 2026, built 22 Dec 2026) ----------
// One look at a photo / scan of a floor plan (e.g. a fire alarm zone plan): every room and corridor as an outline, with its
// ref, name and fire alarm zone. The app then tidies the outlines with the sketch engine (sketch.js roomsFromReader) and opens
// them in the sketch editor for the owner to check and set the scale. Needs the owner's API key; billed to his account.
const PLANROOMS_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Drawing title / floor from the title block, e.g. "Level 1 fire alarm zone plan". Empty if none.' },
    rooms: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          ref: { type: 'string', description: 'Room number / ref as printed, e.g. "L1/112". Empty if none.' },
          name: { type: 'string', description: 'Room name as printed, e.g. "STORE", "CORRIDOR". Empty if none.' },
          zone: { type: 'string', description: 'Fire alarm zone number the room is in, if the plan shows zones. Empty if none.' },
          corners: {
            type: 'array',
            description: 'Outline of the room along the inside of its walls, corners in order. Walls are horizontal or vertical: give right-angled corners only. 0,0 = top left of the image, 1000,1000 = bottom right.',
            items: { type: 'object', properties: { x: { type: 'number' }, y: { type: 'number' } }, required: ['x', 'y'], additionalProperties: false },
          },
        },
        required: ['ref', 'name', 'zone', 'corners'],
        additionalProperties: false,
      },
    },
    zones: {
      type: 'array',
      description: 'Fire alarm zones shown on the plan (key / legend or labels).',
      items: { type: 'object', properties: { no: { type: 'string' }, name: { type: 'string' } }, required: ['no', 'name'], additionalProperties: false },
    },
    widthM: { type: 'number', description: 'Rough real width of the whole building shown, in metres, from any dimension or scale bar on the plan; 0 if none can be read.' },
  },
  required: ['title', 'rooms', 'zones', 'widthM'],
  additionalProperties: false,
};
export async function readPlanPhoto(blob, apiKey, onProgress = () => {}) {
  onProgress('Preparing the photo…');
  const bm = await createImageBitmap(blob);
  const aspect = bm.height / bm.width;
  const img = await crop(bm, 0, 0, bm.width, bm.height, 2000);
  bm.close?.();
  const api = client(apiKey);
  const usage = { in: 0, out: 0 };
  onProgress('Claude is reading the plan (1–3 minutes)…');
  const out = await ask(api, img, `This is a photo or scan of a building floor plan (often a fire alarm zone plan or fire safety drawing). List EVERY room and corridor you can see as its outline, with the room ref, name and fire alarm zone printed in or beside it. Use only what is printed: never invent names, refs or zones. Rooms must not overlap; neighbouring rooms share wall lines. Corners use 0–1000 across the WHOLE image (the image is ${Math.round(1000 * aspect)} units tall for every 1000 across, but give y as 0–1000 of the height).`, PLANROOMS_SCHEMA, usage, 'high');
  const costUsd = usage.in * PRICE_IN + usage.out * PRICE_OUT;
  return { ...out, aspect, costUsd };
}

// ---------- Receipt reader (VAT section, owner 23 Dec 2026) ----------
// Reads a photo of a receipt / invoice: who, when, invoice number, total, VAT. Only what is printed: never guesses.
const RECEIPT_SCHEMA = {
  type: 'object',
  properties: {
    supplier: { type: 'string', description: 'Business that issued it, as printed (trading name). Empty if not readable.' },
    date: { type: 'string', description: 'Invoice / receipt date as YYYY-MM-DD. Empty if not printed.' },
    invNo: { type: 'string', description: 'Invoice or receipt number as printed. Empty if none.' },
    total: { type: 'number', description: 'Total paid, including VAT, in euro. 0 if not readable.' },
    vat: { type: 'number', description: 'Total VAT shown, in euro. 0 if no VAT amount is printed.' },
    vatNo: { type: 'string', description: "Supplier's VAT number as printed (e.g. IE1234567X). Empty if none." },
    kind: { type: 'string', enum: ['invoice', 'receipt', 'payment', 'other'], description: 'invoice = VAT invoice; receipt = till receipt; payment = only a payment confirmation (no items or VAT); other.' },
    items: { type: 'string', description: 'Short list of what was bought, as printed (one line).' },
  },
  required: ['supplier', 'date', 'invNo', 'total', 'vat', 'vatNo', 'kind', 'items'],
  additionalProperties: false,
};
export async function readReceipt(blob, apiKey) {
  const bm = await createImageBitmap(blob);
  const img = await crop(bm, 0, 0, bm.width, bm.height, 1800);
  bm.close?.();
  const api = client(apiKey);
  const res = await api.beta.messages.create({
    model: AI_MODEL,
    max_tokens: 2000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: 'You read photos of Irish business receipts and invoices for the bookkeeping of a small fire safety company. Copy only what is printed on the receipt. Never guess or work out a figure that is not printed: leave it empty or 0.',
    output_config: { effort: 'low', format: { type: 'json_schema', schema: RECEIPT_SCHEMA } },
    messages: [{ role: 'user', content: [
      { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: img } },
      { type: 'text', text: 'Read this receipt / invoice.' },
    ] }],
  });
  if (res.stop_reason === 'refusal') throw new Error('The receipt reader declined this photo.');
  const t = res.content.find((b) => b.type === 'text');
  const out = JSON.parse(t?.text || '{}');
  const costUsd = (res.usage?.input_tokens || 0) * PRICE_IN + (res.usage?.output_tokens || 0) * PRICE_OUT;
  return { ...out, costUsd };
}
