// Time-based one-time codes (RFC 6238, 30 s, 6 digits, SHA-1), the same codes Google / Microsoft Authenticator show.
// Used only to finish setting up the emergency recovery sheet's key on this device (owner, 27 Dec 2026).
function b32(s) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = ''; for (const c of String(s).toUpperCase().replace(/[^A-Z2-7]/g, '')) bits += A.indexOf(c).toString(2).padStart(5, '0');
  const out = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < out.length; i++) out[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  return out;
}
export async function totp(secret, at = Date.now()) {
  const key = await crypto.subtle.importKey('raw', b32(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const ctr = new ArrayBuffer(8); const v = new DataView(ctr);
  const n = Math.floor(at / 1000 / 30); v.setUint32(0, Math.floor(n / 2 ** 32)); v.setUint32(4, n >>> 0);
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', key, ctr));
  const o = h[h.length - 1] & 15;
  const num = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(num % 1e6).padStart(6, '0');
}
