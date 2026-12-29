// Revenue (ROS) record: the owner's returns / liabilities, payments and repayments as shown on ROS
// (Revenue Record › statement, payments, repayments), kept so the end of year file can show them and
// each payment / repayment can be found on the bank account (owner, 29 Dec 2026).
// Matching rules are FSCF practice, source to be confirmed (the accountant checks the final figures).

export const ROS_REF = 'Figures as shown on ROS (Revenue Online Service), Revenue Record. The tax position itself is confirmed by Revenue and the accountant; the bank match is the app\'s check (FSCF practice, source to be confirmed).';

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const dayMs = 864e5;
const eu = (n) => '€' + Math.abs(r2(n)).toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const times = (n) => (n === 2 ? 'twice' : `${n} times`);
const days = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / dayMs);
export const rosPeriod = (x) => (x.from && x.to ? `${x.from.slice(8, 10)}/${x.from.slice(5, 7)}–${x.to.slice(8, 10)}/${x.to.slice(5, 7)}/${x.to.slice(0, 4)}` : '');

// lines = every bank line of the year ({id, date, desc, out, in, lineNo?}); each bank line used once
export function rosMatch(rec, lines, near = 7) {
  const used = new Set();
  const pick = (amt, dir, date, win) => {
    let best = null;
    for (const l of lines) {
      if (used.has(l.id)) continue;
      const v = r2(dir === 'out' ? l.out : l.in);
      if (!v || Math.abs(v - r2(amt)) > 0.01) continue;
      const d = date ? Math.abs(days(date, l.date)) : 0;
      if (date && d > win) continue;
      const score = d + (/REVENUE|ROS|RCT|VAT|COLLECTOR|TAX/i.test(l.desc || '') ? 0 : 5);
      if (!best || score < best.score) best = { l, score };
    }
    if (best) used.add(best.l.id);
    return best?.l || null;
  };
  // checked by hand against the AIB business statements (29 Dec 2026): used when no bank line of the app matches
  const st = (p) => (p.stmt ? { id: 'stmt', date: p.stmt.date, desc: 'AIB statement' + (p.stmt.note ? ': ' + p.stmt.note : ''), stmt: true } : null);
  const pays = (rec.pays || []).map((p) => ({ ...p, bank: pick(p.amount, 'out', p.date, near) || st(p) }));
  // repayments have no date on ROS: a bank credit of the same amount after the period ended
  const reps = (rec.reps || []).map((p) => {
    if (p.dup) return { ...p, bank: null }; // a line ROS shows twice that was only paid once (owner)
    const cand = lines.filter((l) => !used.has(l.id) && !(p.to && l.date < p.to) && Math.abs(r2(l.in) - r2(p.amount)) <= 0.01);
    const l = cand.sort((a, b) => (/REVENUE|ROS|COLLECTOR|TAX/i.test(b.desc || '') - /REVENUE|ROS|COLLECTOR|TAX/i.test(a.desc || '')) || a.date.localeCompare(b.date))[0] || null;
    if (l) used.add(l.id);
    return { ...p, bank: l || st(p) };
  });
  return { liab: rec.liab || [], pays, reps };
}

// points for the accountant, worked out from the record itself
export function rosNotes(m) {
  const out = [];
  const key = (x) => `${x.tax}|${x.from}|${x.to}|${r2(x.amount)}`;
  const seenP = {}; for (const p of m.pays) (seenP[key(p)] = seenP[key(p)] || []).push(p);
  for (const ps of Object.values(seenP)) if (ps.length > 1) {
    const back = m.reps.find((r) => r.tax === ps[0].tax && r.from === ps[0].from && Math.abs(r2(r.amount) - r2(ps[0].amount)) <= 0.01);
    out.push(`${ps[0].tax} ${rosPeriod(ps[0])}: paid ${times(ps.length)} (${ps.map((p) => 'receipt ' + p.rcpt).join(', ')}, ${eu(ps[0].amount)} each)${back ? `; Revenue shows a ${back.type.toLowerCase()} of ${eu(back.amount)}${back.bank ? ', found on the bank' : back.got ? ', received (owner confirmed)' : ', not found on the bank yet'}` : ''}.`);
  }
  const seenR = {}; for (const r of m.reps) (seenR[key(r)] = seenR[key(r)] || []).push(r);
  for (const rs of Object.values(seenR)) if (rs.length > 1) {
    const inBank = rs.filter((r) => r.bank).length;
    if (rs.some((r) => r.dup)) { out.push(`${rs[0].tax} ${rosPeriod(rs[0])}: ROS lists the ${eu(rs[0].amount)} ${rs[0].type.toLowerCase()} ${times(rs.length)}, but it was received once (owner confirmed${inBank ? '; found on the bank' : ''}). Counted once here; the accountant may want to check the ROS record.`); continue; }
    out.push(`${rs[0].tax} ${rosPeriod(rs[0])}: ROS lists the ${eu(rs[0].amount)} ${rs[0].type.toLowerCase()} ${times(rs.length)}; ${inBank} of them found on the bank. Ask the accountant whether Revenue paid it ${times(rs.length)} or it is only listed ${times(rs.length)}.`);
  }
  for (const l of m.liab) if (r2(l.bal) < 0) out.push(`${l.tax} ${rosPeriod(l)} (${l.type}): ${eu(l.coll)} collected against a liability of ${eu(l.liab)}, leaving a credit of ${eu(l.bal)} with Revenue.${l.ownerNote ? ' Owner is not sure what this is.' : ''} Ask the accountant whether it is offset or refunded.`);
  else if (Math.abs(r2(l.liab) - r2(l.coll)) > 0.01) out.push(`${l.tax} ${rosPeriod(l)}: balance of ${eu(l.bal)} still showing on ROS.`);
  for (const p of m.pays) if (!p.bank) out.push(`${p.tax} ${rosPeriod(p)}: payment ${eu(p.amount)} (receipt ${p.rcpt}, ${p.date.split('-').reverse().join('/')}) not found on the bank lines${p.stmtNote ? '. ' + p.stmtNote : ''}.`);
  const told = (r) => Object.values(seenP).some((ps) => ps.length > 1 && ps[0].tax === r.tax && ps[0].from === r.from);
  for (const r of m.reps) if (!r.bank && !r.got && !r.dup && seenR[key(r)].length === 1 && !told(r)) out.push(`${r.tax} ${rosPeriod(r)}: ${r.type.toLowerCase()} ${eu(r.amount)} not found as a credit on the bank lines.`);
  return [...new Set(out)];
}

// the liability line a payment belongs to, and how late it was against the ROS due date (information only)
export function rosLate(m, p) {
  const l = m.liab.find((x) => x.tax === p.tax && x.from === p.from && x.to === p.to);
  return l?.due && p.date > l.due ? days(l.due, p.date) : 0;
}
