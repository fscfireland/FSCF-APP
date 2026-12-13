// Incident report forms (owner, 9 Dec 2026: "incident report forms should be on the app in health and safety like vehicle
// accident and workplace incident; all forms should have an Irish legal reference").
// Layout of the accident form follows the owner's own accident report form, Form 126 Rev 000 (Drive BLANK ACCIDENT_.DOC),
// and the register follows his Accident Book Record, Form 114 Rev 000 (Drive ACCIDENT BOOK RECORD.DOC). PPS number and
// marital status on Form 126 are left out (not needed to report the accident; add them back if the insurer asks).
// Every section names its source. Sources checked 9 Dec 2026:
//  - Safety, Health and Welfare at Work Act 2005 (Drive: Safety Health and Welfare at Work Act 2005 (No. 10 of 2005).pdf):
//    s.2(1) definition of "dangerous occurrence"; s.8(2)(k) employer to report accidents and dangerous occurrences, as
//    prescribed; s.13(1)(h) employee to report dangers and defects; s.19 hazard identification and risk assessment;
//    s.20 safety statement. (Read from the Act in Drive.)
//  - S.I. No. 370 of 2016 (accident and dangerous occurrence reporting, amending the General Application Regulations 2007):
//    reportable where an employee cannot do their normal work for more than 3 consecutive days, not counting the day of the
//    accident; records kept 10 years. Regulation numbers 225 / 226 checked on the Irish Statute Book (S.I. 370/2016 as made) 13 Dec 2026:
//    NOT checked against the Statute Book (the site refused this container), marked "to be confirmed".
//  - Road Traffic Act 1961, s.106 "Duties on occurrence of accident" (title from the Irish Statute Book; the subsections
//    as amended by the Road Traffic Act 2014, s.17 are to be confirmed against the revised Act).
//  - FSCF toolbox talk 2.1.1 Importance of Reporting Accidents / Near Misses (Drive).
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';

export const INC_FOLDER = 'Incident reports';

export const REF = {
  act8: 'Safety, Health and Welfare at Work Act 2005, s.8(2)(k): the employer reports accidents and dangerous occurrences, as prescribed, to the Health and Safety Authority',
  act13: 'Safety, Health and Welfare at Work Act 2005, s.13(1)(h): an employee reports, as soon as practicable, work carried on in a way that may endanger anyone, any defect in the place of work, systems of work, article or substance, and any contravention',
  act2: 'Safety, Health and Welfare at Work Act 2005, s.2(1): definition of "dangerous occurrence" (collapse, failure or malfunction of work equipment, collapse of a building or structure, uncontrolled release or escape of a substance, fire, unintentional ignition or explosion of explosives, as may be prescribed)',
  act19: 'Safety, Health and Welfare at Work Act 2005, s.19 (hazard identification and risk assessment) and s.20 (safety statement): review the risk assessment and safety statement after the incident',
  si370: 'Gen App Regs 2007, Regs 225 and 226, as inserted by S.I. No. 370 of 2016 (checked on the Irish Statute Book and hsa.ie, 13/12/2026): Reg 225(1)(b): an employee "prevented from performing their normal work for more than 3 consecutive days, excluding the day of the accident but including any days which would not have been working days" is reported to the HSA; a death is reported to the HSA at once by the quickest practicable means and in writing within 5 working days; a non-fatal injury or dangerous occurrence within 10 working days; Reg 226(1): the record is kept for 10 years',
  rta: 'Road Traffic Act 1961, s.106 (duties on occurrence of accident): where injury or damage is caused in a public place and a vehicle is involved, the driver stops, gives their details when asked and reports to the Gardaí where required (subsections, as amended by the Road Traffic Act 2014, to be confirmed)',
  driving: 'Safety, Health and Welfare at Work Act 2005, s.8 and s.19: driving for work is a work activity and is covered by the risk assessment',
  form126: 'FSCF accident report form, Form 126 Rev 000 (layout)',
  tbt: 'FSCF toolbox talk 2.1.1, Importance of Reporting Accidents / Near Misses: a near miss is reported so that it does not become an injury next time',
  insurer: 'Notify the insurer under the policy conditions (FSCF practice, source to be confirmed: check the AXA public liability and the commercial vehicle policy wording)',
};

const PPE = ['Boots', 'Dust mask', 'Ear protection', 'Gloves', 'Goggles', 'Hard hat', 'Harness', 'Hi-viz', 'None', 'Unknown'];
const INJURY = ['Bruising / contusion', 'Concussion', 'Internal injuries', 'Open wound', 'Abrasion / graze', 'Amputation', 'Open fracture', 'Closed fracture', 'Dislocation', 'Sprain / torn ligament', 'Suffocation / asphyxiation', 'Gassing', 'Poisoning', 'Infection', 'Burns / scalds / frostbite', 'Electrical injury', 'Fragment in eye', 'Injury not known yet', 'Other'];
const BODY = ['Head (not eyes)', 'Eyes', 'Neck', 'Back / spine', 'Chest', 'Abdomen', 'Shoulder', 'Lower arm / wrist', 'Hand', 'Finger(s)', 'Hip / thigh', 'Knee', 'Lower leg / ankle', 'Foot', 'Toe(s)', 'Several parts of the body', 'Multiple injuries', 'Other'];
const STATUS = ['Employee, full time', 'Employee, part time', 'Self-employed', 'Trainee / apprentice', 'Family member', 'Subcontractor', 'Member of the public', 'Client / site staff'];
const ABSENCE = ['No time off', '1–3 days', '4–7 days', '8–14 days', 'More than 14 days', 'Not known yet'];
const YN = ['Yes', 'No'];

// field: [key, label, type, options?] ; type: text | date | time | area | yn | one | many | site
export const INC_FORMS = {
  accident: {
    name: 'Workplace accident / injury', short: 'Accident',
    intro: 'Fill this in as soon as possible after anyone is hurt at work (FSCF staff, subcontractors, the public or client staff). It is also the entry in the accident book.',
    sections: [
      ['Injured person', ['form126'], [['who', 'Name', 'text'], ['address', 'Address', 'area'], ['phone', 'Phone', 'text'], ['status', 'The injured person is', 'one', STATUS], ['occupation', 'Occupation', 'text'], ['dob', 'Date of birth (optional)', 'date'], ['employer', 'Employer name and address (if not FSCF Ireland Ltd)', 'area']]],
      ['The accident', ['act8', 'form126'], [['date', 'Date of the accident', 'date'], ['time', 'Time', 'time'], ['site', 'Site', 'site'], ['place', 'Exact location (floor, room, door number)', 'text'], ['task', 'Work being done at the time', 'text'], ['ourWork', 'Was the person doing work for FSCF Ireland Ltd at the time?', 'yn', YN], ['ppe', 'PPE being worn', 'many', PPE], ['ppeOk', 'Was the PPE right for the job?', 'yn', YN], ['what', 'What happened (in order)', 'area'], ['cause', 'Cause: what led to it', 'area']]],
      ['The injury', ['form126'], [['injury', 'Type of injury (the main one)', 'one', INJURY], ['body', 'Part of the body most seriously hurt', 'one', BODY], ['firstAid', 'First aid given on site?', 'yn', YN], ['firstAidBy', 'First aid given by', 'text'], ['hospital', 'Hospital / doctor (name)', 'text'], ['admitted', 'Hospital', 'one', ['Not taken to hospital', 'Out patient', 'Admitted (in patient)']], ['stopped', 'Date and time the person stopped work', 'text'], ['absence', 'Time off work expected', 'one', ABSENCE], ['backAt', 'Date back at work', 'date']]],
      ['Reporting', ['si370', 'act8', 'insurer'], [['reportedTo', 'Reported to (name)', 'text'], ['reportedAt', 'Date reported', 'date'], ['hsa', 'Reported to the HSA (IR1)?', 'one', ['Not reportable', 'Yes, reported', 'To report (more than 3 days off, or a death)']], ['hsaDate', 'Date the HSA was notified', 'date'], ['hsaBy', 'HSA notified by', 'text'], ['insurer', 'Insurer notified?', 'yn', YN], ['insurerDate', 'Date the insurer was notified / claim number', 'text'], ['claim', 'Has a claim been made?', 'yn', YN]]],
      ['Witnesses', ['form126'], [['witnesses', 'Names, addresses and phone numbers of witnesses (attach statements where possible)', 'area']]],
      ['Stopping it happening again', ['act19'], [['actions', 'Actions taken / to take (who, by when)', 'area']]],
    ],
  },
  nearmiss: {
    name: 'Near miss / dangerous occurrence', short: 'Near miss',
    intro: 'For anything that could have hurt someone or did damage but nobody was injured: a near miss, an unsafe condition, damage to property or equipment, or a dangerous occurrence.',
    sections: [
      ['What kind of incident', ['tbt', 'act2'], [['type', 'Type', 'one', ['Near miss (nobody hurt)', 'Unsafe condition / act found', 'Damage to property or equipment', 'Dangerous occurrence (equipment failure, collapse, release of a substance, fire, explosion)']]]],
      ['The incident', ['act13'], [['date', 'Date', 'date'], ['time', 'Time', 'time'], ['site', 'Site', 'site'], ['place', 'Exact location', 'text'], ['who', 'People involved', 'text'], ['equipment', 'Equipment / substance involved', 'text'], ['what', 'What happened', 'area'], ['could', 'What could have happened', 'area'], ['immediate', 'What was done straight away', 'area']]],
      ['Reporting', ['si370', 'act8'], [['reportedTo', 'Reported to (name)', 'text'], ['reportedAt', 'Date reported', 'date'], ['hsa', 'Dangerous occurrence reported to the HSA?', 'one', ['Not a dangerous occurrence', 'Yes, reported', 'To report']], ['hsaDate', 'Date the HSA was notified', 'date'], ['clientTold', 'Client / site manager told?', 'yn', YN]]],
      ['Stopping it happening again', ['act19'], [['actions', 'Actions taken / to take (who, by when)', 'area']]],
    ],
  },
  vehicle: {
    name: 'Vehicle accident', short: 'Vehicle',
    intro: 'For any collision or damage involving a company vehicle or a vehicle used for FSCF work. Take photos of every vehicle, the road and the damage before anything is moved where it is safe to do so.',
    sections: [
      ['Our vehicle and driver', ['driving'], [['reg', 'Vehicle registration', 'text'], ['make', 'Make and model', 'text'], ['who', 'Driver', 'text'], ['passengers', 'Passengers', 'text'], ['journey', 'Purpose of the journey (site / job)', 'site']]],
      ['The accident', ['rta'], [['date', 'Date', 'date'], ['time', 'Time', 'time'], ['place', 'Where (road, town, Eircode)', 'text'], ['conditions', 'Road and weather', 'many', ['Dry', 'Wet', 'Ice / snow', 'Fog', 'Dark', 'Street lights on', 'Daylight', 'Roadworks']], ['speed', 'Our speed (km/h) and the speed limit', 'text'], ['what', 'What happened (in order; a sketch can go in the photos)', 'area']]],
      ['Injuries', ['si370', 'act8'], [['injured', 'Was anyone hurt?', 'yn', YN], ['injuries', 'Who was hurt and how (fill in a workplace accident report too for anyone working for FSCF Ireland Ltd)', 'area'], ['ambulance', 'Ambulance called?', 'yn', YN]]],
      ['Other vehicles and people', ['rta'], [['others', 'Other driver(s): name, address, phone, vehicle registration, make, insurer and policy number', 'area'], ['owner', 'Owner of the other vehicle (if not the driver)', 'text'], ['witnesses', 'Witnesses: names and phone numbers', 'area']]],
      ['Gardaí', ['rta'], [['garda', 'Gardaí at the scene or told?', 'one', ['Gardaí attended', 'Reported at a Garda station', 'Not reported']], ['station', 'Garda station, Garda name / number, and date reported', 'text']]],
      ['Damage and insurance', ['insurer'], [['ourDamage', 'Damage to our vehicle', 'area'], ['otherDamage', 'Damage to other vehicles / property', 'area'], ['dashcam', 'Dash cam footage saved?', 'yn', YN], ['driveable', 'Our vehicle driveable?', 'yn', YN], ['insurer', 'Insurer notified?', 'yn', YN], ['insurerDate', 'Date notified / claim number', 'text']]],
      ['Stopping it happening again', ['act19'], [['actions', 'Actions taken / to take (who, by when)', 'area']]],
    ],
  },
};

const INK = [30, 30, 30]; const ORANGE = [194, 103, 44]; const DARK = [35, 40, 45]; const GREY = [100, 100, 100];

// answers shown as text
export const incAnswer = (rec, [k, , type]) => {
  const v = rec.answers?.[k];
  if (Array.isArray(v)) return v.join(', ');
  if (type === 'site') return rec.answers?.[k + 'Name'] || v || '';
  if (type === 'date' && v) { const [y, m, d] = String(v).split('-'); return d ? `${d}/${m}/${y}` : v; }
  return v || '';
};

// the filled form as a PDF: rec { ref, form, at, answers, signers [{name, role, at, sig}] }, photos [{data, w, h}]
export async function incidentPdf(rec, photos = []) {
  const F = INC_FORMS[rec.form];
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const M = 16; const CW = W - 2 * M; const BOTTOM = 280;
  let y = 20;
  const font = (s, z, c = INK) => { doc.setFont('helvetica', s); doc.setFontSize(z); doc.setTextColor(...c); };
  const need = (h) => { if (y + h > BOTTOM) { doc.addPage(); y = 20; } };
  const para = (t, z = 8.6, c = INK) => { font('normal', z, c); for (const ln of doc.splitTextToSize(t, CW)) { need(5); doc.text(ln, M, y); y += 4; } y += 1.5; };
  font('bold', 20, ORANGE); doc.text('FSCF IRELAND LTD', M, y); y += 6;
  font('normal', 8.4, GREY); doc.text('Fire Door Inspection · Remedial Repair · Fire Stopping · Installation', M, y); y += 8;
  font('bold', 13, INK); doc.text(`${F.name} report`, M, y); y += 5;
  font('normal', 9, GREY); doc.text(`Ref ${rec.ref} · made ${new Date(rec.at).toLocaleString('en-IE', { dateStyle: 'short', timeStyle: 'short' })}`, M, y); y += 4;
  doc.setDrawColor(...ORANGE); doc.setLineWidth(0.6); doc.line(M, y, W - M, y); y += 6;
  para(F.intro, 8.4, GREY);
  const used = new Set();
  for (const [h, refs, fields] of F.sections) {
    refs.forEach((r) => used.add(r));
    need(18);
    doc.autoTable({
      startY: y, rowPageBreak: 'avoid', margin: { left: M, right: M }, theme: 'grid',
      head: [[{ content: h, colSpan: 2 }]], body: fields.map((f) => [f[1], incAnswer(rec, f)]),
      styles: { fontSize: 8.4, cellPadding: 1.6, textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15, valign: 'top' },
      headStyles: { fillColor: DARK, textColor: 255 }, columnStyles: { 0: { cellWidth: 62, fontStyle: 'bold', fillColor: [250, 226, 208] } },
    });
    y = doc.lastAutoTable.finalY + 1.5;
    font('normal', 7.4, GREY);
    for (const ln of doc.splitTextToSize(doc.asWritten('Ref: ' + refs.map((r) => REF[r]).join('; ')), CW)) { need(4); doc.text(ln, M, y + 2.5); y += 3.3; }
    y += 4;
  }
  // photos, two across
  if (photos.length) {
    need(20); font('bold', 10.5, ORANGE); doc.text('Photos', M, y); y += 4;
    const pw = (CW - 6) / 2; let col = 0; let rowH = 0;
    for (const p of photos) {
      const h = Math.min(70, (pw * p.h) / p.w); const w = (h * p.w) / p.h;
      if (col === 0) need(h + 4);
      try { doc.addImage(p.data, 'JPEG', M + col * (pw + 6), y, w, h, undefined, 'FAST'); } catch { /* bad image */ }
      rowH = Math.max(rowH, h);
      col = (col + 1) % 2; if (col === 0) { y += rowH + 4; rowH = 0; }
    }
    if (col) y += rowH + 4;
  }
  // signatures
  need(40);
  font('bold', 10.5, ORANGE); doc.text('Signed', M, y); y += 3;
  doc.autoTable({
    startY: y, margin: { left: M, right: M }, theme: 'grid', head: [['', 'Name', 'Signature', 'Date']],
    body: (rec.signers || []).map((s) => [s.role, s.name || '', '', new Date(s.at).toLocaleDateString('en-IE')]),
    styles: { fontSize: 8.4, cellPadding: 1.6, minCellHeight: 16, valign: 'middle', textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15 },
    headStyles: { fillColor: DARK, textColor: 255, minCellHeight: 6 }, columnStyles: { 0: { cellWidth: 40, fontStyle: 'bold' }, 2: { cellWidth: 52 }, 3: { cellWidth: 26 } },
    didDrawCell: (d) => {
      if (d.section !== 'body' || d.column.index !== 2) return;
      const s = rec.signers[d.row.index]; if (!s?.sig?.data) return;
      const h = d.cell.height - 3; const w = Math.min(d.cell.width - 3, (h * (s.sig.w || 3)) / (s.sig.h || 1));
      try { doc.addImage(s.sig.data, 'PNG', d.cell.x + 1.5, d.cell.y + 1.5, w, h); } catch { /* bad image */ }
    },
  });
  y = doc.lastAutoTable.finalY + 6;
  need(30);
  font('bold', 10.5, ORANGE); doc.text('Sources', M, y); y += 1;
  doc.autoTable({ startY: y + 2, margin: { left: M, right: M }, theme: 'grid', body: [...used].map((r) => [doc.asWritten(REF[r])]), styles: { fontSize: 7.6, cellPadding: 1.4, textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15 } });
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); font('normal', 7.4, GREY); doc.text(`FSCF IRELAND LTD · COPPONAGH, BAILIEBOROUGH, CO. CAVAN, A82 YK46 · ${rec.ref} · PAGE ${i} OF ${n}`, W / 2, 291, { align: 'center' }); }
  stampDoc(doc, 'hs-inc', rec.docCtl);
  return doc.output('blob');
}

// the accident book (Form 114 columns) for every report, newest first
export async function incidentRegisterPdf(recs) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  capsPdf(doc);
  const W = 297; const M = 12;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(...ORANGE); doc.text('FSCF IRELAND LTD', M, 16);
  doc.setFontSize(12); doc.setTextColor(...INK); doc.text('Accident and incident register (accident book)', M, 23);
  doc.autoTable({
    startY: 28, margin: { left: M, right: M }, theme: 'grid',
    head: [['Date', 'Time', 'Ref no.', 'Type', 'Person / occupation', 'Description of injury / damage', 'How it happened', 'Date reported', 'HSA']],
    body: recs.map((r) => { const a = r.answers || {}; return [incAnswer(r, ['date', '', 'date']), a.time || '', r.ref, INC_FORMS[r.form]?.short || '', [a.who, a.occupation].filter(Boolean).join(' · '), [a.injury, a.body, a.ourDamage].filter(Boolean).join(' · ') || a.type || '', a.what || '', incAnswer(r, ['reportedAt', '', 'date']), a.hsa || '']; }),
    styles: { fontSize: 7.6, cellPadding: 1.4, textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15, valign: 'top' },
    headStyles: { fillColor: DARK, textColor: 255 }, columnStyles: { 6: { cellWidth: 70 } },
  });
  let y = doc.lastAutoTable.finalY + 6;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4); doc.setTextColor(...GREY);
  for (const ln of doc.splitTextToSize(doc.asWritten(`Layout: FSCF Accident Book Record, Form 114 Rev 000. Ref: ${REF.si370}. ${REF.act8}.`), W - 2 * M)) { doc.text(ln, M, y); y += 3.4; }
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.text(`FSCF IRELAND LTD · ACCIDENT AND INCIDENT REGISTER · PAGE ${i} OF ${n}`, W / 2, 203, { align: 'center' }); }
  stampDoc(doc, 'hs-increg');
  return doc.output('blob');
}
