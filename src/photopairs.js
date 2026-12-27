// Before / after photo pairs (owner, 27 Dec 2026).
// A door photo is "before" or "after" by its tag: inspection photos use
// photo.stage ('before' / 'after', the same field fire stopping photos use);
// repair photos (stage 'repair') count as "after" unless photo.ba says otherwise.
// When no photo is tagged "before", the door's fail item photos stand in for it.

export const baOf = (p) => {
  if (!p || p.kind === 'video') return '';
  if (p.stage === 'repair') return p.ba || 'after';
  return p.stage === 'before' || p.stage === 'after' ? p.stage : '';
};

// photos: every photo of one door (any order). Returns [{ before, after }] in time
// order, or [] when the door has no before or no after photo.
export function photoPairs(photos) {
  const byTime = (a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
  const list = (photos || []).filter((p) => p && p.kind !== 'video').sort(byTime);
  let before = list.filter((p) => baOf(p) === 'before');
  if (!before.length) before = list.filter((p) => p.defectKey && p.stage !== 'repair');
  const after = list.filter((p) => baOf(p) === 'after');
  if (!before.length || !after.length) return [];
  const n = Math.max(before.length, after.length);
  return Array.from({ length: n }, (_, i) => ({ before: before[i] || null, after: after[i] || null }));
}
