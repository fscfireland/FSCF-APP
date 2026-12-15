// Toolbox talks (owner, 15 Dec 2026: "Aspergillus awareness" on the Health & safety page = the sign-off sheet + the training).
// FSCF-TBT-AS-01 Aspergillus and Dust Control: wording copied from the owner's own toolbox talk in Google Drive
// (FSCF_Toolbox_Talk_Aspergillus_and_Dust_Control.pdf, trainer copy 1TEVGnMydbtZVbjxWnvnOcc5l09y6xHjN; contractor copy
// FSCF_Toolbox_Talk_Aspergillus_Contractor_Copy.pdf 1vuoY7fNx54ad8eP4fgfO4RKvKQA8jSvF; both 09/12/2026), which summarises
// the HPSC National Guidelines for the Prevention of Nosocomial Aspergillosis (January 2018).
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { stampDoc } from './doccontrol.js';

export const TBT_ASP = {
  no: 'FSCF-TBT-AS-01',
  title: 'Aspergillus and Dust Control',
  long: 'Aspergillus and Dust Control in Healthcare Settings',
  sub: 'Protecting vulnerable patients during fire door, remedial and fire-stopping works in hospitals and care settings',
  source: 'HSE Health Protection Surveillance Centre (HPSC): National Guidelines for the Prevention of Nosocomial Aspergillosis, January 2018 (ISBN 978-0-9565622-6-5)',
  ref: 'HSE Health Protection Surveillance Centre, National Guidelines for the Prevention of Nosocomial Aspergillosis, January 2018 (sections 1.2, 2.2, 3.2 to 3.5.6 and Tables 3 to 6). Air filters referred to in the guideline are classified to EN 1822 (HEPA). This toolbox talk summarises the guideline for site teams. The hospital IPCT and the signed permit always take priority on site.',
  duration: 'Approx. 25 to 30 minutes, plus 10 minutes for the questionnaire',
  who: 'All operatives, supervisors and subcontractors working in or near clinical areas on HSE, hospital, nursing home and care-facility sites',
  drive: { trainer: '1TEVGnMydbtZVbjxWnvnOcc5l09y6xHjN', contractor: '1vuoY7fNx54ad8eP4fgfO4RKvKQA8jSvF' },
  pass: 12,
  why: 'Many of the people we work around in hospitals and care facilities have weakened immune systems. A mould called Aspergillus lives in dust, soil, ceiling voids and old insulation. When we cut, plane, sand, drill, open ceilings or disturb old materials, we can throw millions of spores into the air. Healthy people breathe these spores in every day without harm. For a patient with a weakened immune system, the same spores can cause invasive aspergillosis, a lung infection that is hard to diagnose and hard to treat. Prevention is the priority, and it starts with how we do our work.',
  // [heading, [[label, text] | text]]
  sections: [
    ['1. Key facts from the national guidelines', [
      ['What it is', 'Aspergillus is a common fungus found in soil, water, organically enriched debris and decaying vegetation. Aspergillus fumigatus is the main species that causes human disease.'],
      ['How it spreads', 'Airborne transmission is the principal route in the hospital environment. Spores are released passively during construction and renovation and can be carried long distances by convection currents and wind.'],
      ['Spore size', 'Spores are about 2.5 to 3.5 micrometres, small enough to reach the air sacs (alveoli) deep in the lungs, where they can germinate.'],
      ['The evidence', 'A review of 53 hospital outbreaks (1966 to 2005, 458 patients) found the most common probable source (49%) was construction or renovation work in or around the hospital. Patients with blood cancers made up 65% of cases and had the highest case fatality rate (57.6%).'],
      ['Safe level', 'The minimum number of spores needed to cause disease is not known. Airborne mould spores at any concentration may be a threat to severely immunosuppressed patients.'],
      ['Other sources', 'Dust-raising tasks such as maintaining ventilation systems, cleaning, vacuuming and dry mopping can also make Aspergillus airborne. Poorly maintained ventilation has been linked to outbreaks.'],
      ['Work activities the guideline links to outbreaks', 'General construction and renovation work; disturbing soil (earthworks and site development); removing suspended ceiling tiles; removing fibrous insulation material; opening up service distribution shafts.'],
    ]],
    ['2. Who is at risk? The four patient risk groups', [
      'The hospital Infection Prevention and Control Team (IPCT) decides the patient risk group for each area. We do not decide it, but we must know what it means for how we work.',
      ['Group 1 – No evidence of risk', 'Staff, service providers and contractors, and all patients not listed in Groups 2 to 4.'],
      ['Group 2 – Increased risk', 'Prolonged high-dose steroids or TNF-alpha antagonists, severely immunosuppressed AIDS patients, patients on mechanical ventilation, non-neutropenic chemotherapy patients, dialysis patients.'],
      ['Group 3 – High risk', 'Neutropenia under 14 days after chemotherapy, solid organ transplant, chronic granulomatous disorder, neonates in intensive care, severe COPD (GOLD III and IV) in ICU or high dependency, extensive burns.'],
      ['Group 4 – Very high risk', 'Allogeneic or autologous stem cell transplant (neutropenic period, graft-versus-host disease), non-myeloablative transplant, severe combined immunodeficiency in children, neutropenia over 14 days, aplastic anaemia.'],
      'Cystic fibrosis patients are also considered and are assigned to one of the four groups depending on the stage of their illness. If more than one group is present in an area, the higher risk group applies.',
      ['A note for our own team', 'Contractors fall into Group 1 (no evidence of risk), but staff should be told about pending construction projects. Anyone on our team who is concerned about their own immune system should tell their supervisor and speak to Occupational Health before working in clinical areas.'],
    ]],
    ['3. What kind of work are we doing? Activity types A1 to D', [
      'Every job is given an activity type. The type, combined with the patient risk group, decides the Class of precautions (0, I, II or III) we must follow.',
      ['A1 – Minor internal, containable, no or minimal dust', 'Inspection and non-invasive work. Ceiling tile lifted for visual inspection only (limited to 1 tile per 5 m2). Painting with no sanding. FSCF examples: door inspection, hinge and ironmongery checks, tightening screws, adjusting a closer, replacing a seal with no cutting.'],
      ['A2 – Minor internal small-scale works', 'Some dust that can be contained using dust barriers and a HEPA-filtered vacuum. Cutting walls, woodwork or ceilings where dust migration can be controlled. FSCF examples: hinge repair, small packers and infills, planing a leaf edge, small fire-stopping repair with dust controlled at source.'],
      ['B – Major internal, containable', 'Moderate dust, demolition or removal of fixed building components, sanding, ceiling tile or stud work removal, any activity that cannot be finished in a single work shift. FSCF examples: frame replacement, multi-day door set replacement, larger fire-stopping or compartmentation works, work above ceilings.'],
      ['C – Minor external, non-containable', 'Moderate dust or minor excavation. FSCF examples: external door and frame works with moderate dust, minor groundworks near entrances.'],
      ['D – Major external, non-containable', 'Large levels of dust, major excavation or demolition. Not normally FSCF work. Raise with the project team before starting.'],
      ['Always check the type with the IPCT', 'The FSCF examples are our own working guide, not part of the HPSC guideline. The IPCT and the hospital project team assign the activity type and the Class. If we are unsure, we stop and ask before we start.'],
    ]],
    ['4. The matrix: activity type + patient group = class of precautions', [
      ['Group 1: no evidence of risk', 'A1: 0 · A2: I · B: I · C: III · D: III'],
      ['Group 2: increased risk', 'A1: 0 · A2: I · B: II · C: III · D: III'],
      ['Group 3: high risk', 'A1: I · A2: I · B: II · C: III · D: III'],
      ['Group 4: very high risk', 'A1: I · A2: I · B: II · C: III · D: III'],
      'Engagement with the IPCT is required whatever the activity type. The matrix is a guide: if a specific risk is identified, an individual risk assessment may be needed.',
    ]],
    ['5. What each class means on site (summary of HPSC Table 4)', [
      ['Class 0', 'Replace any displaced ceiling tile straight away. Wet mop and vacuum when finished and as needed. Wipe horizontal and vertical surfaces with hot soapy water. IPCT approval needed. Keep Group 2 patients\' exposure to the area to a minimum.'],
      ['Class I', 'Everything in Class 0, plus: work by methods that minimise dust, with active means to stop dust migrating. IPCT approval and a permit are required. The construction zone stays sealed. At-risk patients (Groups 2 to 4) are moved away, or an impermeable dust barrier is put round the zone.'],
      ['Class II', 'Impermeable dust barrier from floor to slab. Windows and doors sealed. Separate entrance for workers away from patient traffic. Protective clothing worn and removed on leaving the zone. Barrier stays up until the project is complete. Negative pressure with a portable extract fan, exhausted outside or through at least an F9 filter. Debris in covered containers or under an impermeable or moistened sheet, removed at the end of each working day. HEPA-filtered vacuum daily or more often. Designated traffic routes that avoid patient areas.'],
      ['Class III', 'External works. Work methods that minimise dust, with soil dampened in dry weather. Debris covered before transport. No increase in dust inside the hospital, with extra cleaning if needed. Designated routes for workers and rubble away from patient traffic. Windows, doors and air intakes sealed in areas holding at-risk patients where contaminated air could enter.'],
    ]],
    ['6. Our golden rules on site', [
      ['Do', 'Get the IPCT approval, permit and approved method statement before any work starts. Confirm the Class of precautions with the supervisor each day. Keep dust at source: use extraction, HEPA-filtered vacuums and tool-mounted collection. Replace lifted ceiling tiles immediately; limit lifting to 1 tile per 5 m2 for inspection only. Wet clean: wet mop, HEPA vacuum, wipe surfaces with hot soapy water. Cover debris with a lidded container or a moistened or impermeable sheet before it moves. Take debris out at the end of the working day by the agreed route. Use the designated entrance and keep to the agreed traffic route. Remove protective clothing before leaving the work zone. Keep barriers, doors and windows closed and sealed. Report any breach straight away to the designated person for the project.'],
      ['Don\'t', 'Don\'t start work without a signed permit and an approved method statement. Don\'t dry sweep, dry dust, use compressed air or use a standard household vacuum. Don\'t leave debris, offcuts or dust sacks uncovered or overnight. Don\'t prop open, lift, cut or move a dust barrier, even for a minute. Don\'t walk through patient areas in dusty clothing or boots. Don\'t use the patient or visitor entrance to bring in materials. Don\'t open up a ceiling void, shaft or old insulation without approval. Don\'t work outside the agreed zone or beyond the scope of the permit. Don\'t take instructions from anyone other than your FSCF supervisor on method changes. Don\'t carry on if barriers fail: stop, make safe and report.'],
    ]],
    ['7. Permits, roles and what happens if things go wrong', [
      ['Risk assessment', 'Each project has a multidisciplinary team that includes facility management, the project team, technical services or the site foreman, the IPCT and clinical staff. They carry out an Invasive Aspergillosis Risk Assessment (IARA) and agree the measures.'],
      ['Method statement', 'The measures agreed form the basis of the contractor\'s method statement. The contractor is not permitted to work on the site until the method statement is available.'],
      ['Construction permit', 'Contractors must agree to, and sign, a Construction Permit and comply with the local infection prevention and control policy.'],
      ['Monitoring', 'Compliance is monitored by technical services, the IPCT and cleaning staff, using a compliance checklist. Dust ingress into clinical areas is monitored, and air sampling may be used for the highest-risk patients.'],
      ['Breaches', 'Any breach of the agreed measures is notified immediately to the designated person for the project, who notifies the IPCT and others. If there is significant risk to patients, an emergency team meeting may stop the works until corrective action is taken.'],
      ['Who instructs us', 'On public works contracts, instructions to the contractor are issued by the Employer\'s Representative (by the architect under the RIAI contract). Our supervisor takes the instruction, not individual operatives.'],
    ]],
    ['8. Finishing off: cleaning and handover', [
      'Refurbishment releases spores from ceiling voids, ductwork and other hidden places. When we finish, the area is not simply handed back. The guideline sets out a snagging checklist (HPSC Table 6) that the project team, technical services and the IPCT work through. Our work must be clean enough to pass it.',
      ['Ceiling voids', 'Inspected and cleaned as required.'],
      ['Pipework', 'Redundant pipework removed, or capped off with a robust seal.'],
      ['Ventilation units', 'Filters and housings clean and intact, new air supplies working to specification.'],
      ['Electrical cupboards', 'Opened and inspected for cleanliness and incomplete seals around cables and ductwork.'],
      ['Radiators', 'Radiators and the area behind them visibly clean.'],
      ['General', 'No raw wood visible (paint or varnish it). Gaps around pipework, ductwork and cables, floor and skirting, window ledges and windows are sealed.'],
      'After the final clean the area stays sealed. No further dust-generating work is allowed. The IPCT commissions the area using air sampling and settle plates, and if results are unsatisfactory the area is re-cleaned. Typical targets in the guideline include less than 1 CFU/m3 of Aspergillus in HEPA-filtered air. Hoarding only comes down once commissioning tests have passed.',
    ]],
    ['9. Discussion: what would you do?', [
      ['1', 'You are asked to adjust three door closers on a corridor outside a ward. A ceiling tile above one door looks loose and you need to look behind it. Nobody has said whether a permit is needed.'],
      ['2', 'Halfway through planing a door leaf in a corridor, you notice a gap in the plastic dust barrier and a trolley being wheeled past it with a patient mask on.'],
      ['3', 'A nurse offers to let you carry your offcuts out through the ward \'just this once\' because the back route is blocked.'],
      ['4', 'The job needs a second shift to finish. The permit only mentions a single-shift job.'],
    ]],
  ],
  // trainer copy only
  model: [
    'Stop and check first. Lifting a tile for visual inspection is Type A1 only (1 tile per 5 m2) and the tile goes straight back. Anything more, or any sign of dust, insulation or a disturbed void, needs the permit, IPCT approval and the correct Class confirmed before we continue.',
    'Stop work, make the area safe and report the breach immediately to the designated person. Do not repair the barrier on our own initiative if it affects the agreed containment. The patient was wearing a mask, which shows the area is a live risk.',
    'Politely refuse. Debris must be covered and removed by the agreed route. Tell the supervisor so the route problem can be fixed with the project team. Never carry debris through patient areas.',
    'Stop. The permit and method statement must match the actual scope. A job that cannot be finished within one shift is Type B and may need a higher Class. Get the permit and method statement revised and approved before the second shift.',
  ],
  // [question, [options], correct index, why (trainer key)]
  quiz: [
    ['What is Aspergillus?', ['A bacteria found only in hospital water', 'A common fungus (mould) found in soil, dust and decaying material', 'A virus carried by patients', 'A chemical in old insulation'], 1, 'Section 1.2: Aspergillus species are ubiquitous fungi in soil, water, organically enriched debris and decaying vegetation.'],
    ['Why can Aspergillus spores reach deep into the lungs?', ['They are very heavy', 'They are only found in ceiling voids', 'They are very small (about 2.5 to 3.5 micrometres)', 'They are released by hot work only'], 2, 'Section 1.2: spore diameter c. 2.5 to 3.5 µm lets them reach the pulmonary alveolar spaces.'],
    ['What is the principal route of Aspergillus transmission in hospitals?', ['Contaminated tools', 'Airborne', 'Handshakes', 'Drinking water'], 1, 'Section 1.2: airborne transmission is the principal route within the hospital environment.'],
    ['In the review of 53 hospital outbreaks, what was the most common probable source?', ['Visitors\' clothing', 'Food preparation', 'Construction or renovation work', 'Patient bedding'], 2, 'Section 1.2: in 49% of outbreaks the most probable or possible source was construction or renovation work.'],
    ['Which patient group is classed as \'very high risk\' (Group 4)?', ['Staff and contractors', 'Dialysis patients', 'Allogeneic stem cell transplant patients in the neutropenic period', 'Patients on short courses of antibiotics'], 2, 'Section 2.2: Group 4 includes allogeneic HSCT during the neutropenic period.'],
    ['For an A1 inspection, how many ceiling tiles may be lifted for a visual check?', ['As many as needed', '1 tile per 5 m2', '1 tile per 50 m2', 'None, ever'], 1, 'Table 3, Type A1: ceiling tile removal for preliminary visual inspection is limited to 1 tile per 5 m2.'],
    ['Which of these makes a job a Type B (major internal) activity?', ['Tightening a hinge screw', 'Work that cannot be completed within a single work shift', 'Painting with no sanding', 'Replacing one ceiling tile that was lifted for inspection'], 1, 'Table 3, Type B: includes any activity that cannot be completed within a single work shift.'],
    ['A Type B job is planned next to Group 3 (high risk) patients. What Class of precautions applies?', ['Class 0', 'Class I', 'Class II', 'Class III'], 2, 'Table 5: Group 3 with Type B gives Class II.'],
    ['Which cleaning method is correct for finishing Class 0, I or II work?', ['Dry sweep with a brush', 'Compressed air to blow dust out', 'Wet mop and vacuum, and wipe surfaces with hot soapy water', 'Dry dusting with a cloth'], 2, 'Table 4: wet mop and vacuum, and wipe surfaces with hot soapy water. The guideline notes that dry mopping and vacuuming can make Aspergillus airborne.'],
    ['How must debris be handled under Class II?', ['Left in the corridor until the project ends', 'In covered containers or under a moistened or impermeable sheet, removed at the end of each working day', 'Carried through the ward in open bags', 'Swept into one corner and removed weekly'], 1, 'Table 4, Class II: debris in covered containers or covered with an impermeable or moistened sheet, removed at end of the work day.'],
    ['You notice the plastic dust barrier has come away from the wall. What do you do?', ['Press it back and say nothing', 'Carry on, it is only a small gap', 'Stop work, make safe and report it immediately to the designated person for the project', 'Wait until the end of the shift to mention it'], 2, 'Section 3.3: breaches are notified immediately to the designated person, who notifies the IPCT. Works may be stopped. Our rule: stop, make safe, report.'],
    ['Under Class II, what must workers do with protective clothing?', ['Wear it into patient areas', 'Remove it when leaving the construction site', 'Wear it home', 'Leave it on the dust barrier'], 1, 'Table 4, Class II: protective clothing is worn by workers and removed when leaving the construction site.'],
    ['True or False: Contractors may start work before the method statement is available, as long as the permit is signed.', ['True', 'False'], 1, 'Section 3.3: the contractor should not be permitted to work on the site until the method statement is available. A signed construction permit is also required.'],
    ['True or False: Staff who are worried about their own immune system should speak to Occupational Health before working near a construction project.', ['True', 'False'], 0, 'Section 2.2 footnote 2: staff should be informed of pending construction and those concerned about immunocompromise referred to Occupational Health.'],
    ['Who commissions a refurbished clinical area with air sampling and settle plates before it is brought back into use?', ['The delivery driver', 'The Infection Prevention and Control Team (IPCT)', 'The painter', 'The door supplier'], 1, 'Section 3.5.6: commissioning by the IPCT with air sampling and settle plates (section 4.3).'],
  ],
  declaration: 'By signing below I confirm that I attended this toolbox talk, that the content was explained to me and I understood it, that I completed the questionnaire myself, and that I will follow the controls described when working in clinical areas.',
  presenterDecl: 'I delivered this toolbox talk to the attendees listed and marked their questionnaires. Anyone who did not reach the 80% pass mark has been re-briefed.',
};
export const TALKS = { asp: TBT_ASP };
export const LETTERS = 'abcd';
// answers = [index per question] → score out of the number of questions
export const quizScore = (talk, answers = []) => talk.quiz.reduce((n, q, i) => n + (answers[i] === q[2] ? 1 : 0), 0);

const INK = [30, 30, 30]; const ORANGE = [194, 103, 44]; const DARK = [35, 40, 45]; const GREY = [100, 100, 100]; const RED = [180, 30, 30];

// The attendance and sign-off sheet (page layout of the owner's talk, page 8) + each attendee's marked questionnaire.
// s: { talk, ref, site, date, start, finish, presenter, attendees:[{name, company, answers, score, pass, at, sig}], presenterSig, docCtl }
export async function tbtPdf(s) {
  const t = TALKS[s.talk] || TBT_ASP;
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const M = 14; const CW = W - 2 * M; const BOTTOM = 280;
  let y = 18;
  const font = (st, z, c = INK) => { doc.setFont('helvetica', st); doc.setFontSize(z); doc.setTextColor(...c); };
  const need = (h) => { if (y + h > BOTTOM) { doc.addPage(); y = 18; } };
  const para = (txt, z = 8.6, c = INK) => { font('normal', z, c); for (const ln of doc.splitTextToSize(txt, CW)) { need(5); doc.text(ln, M, y); y += 4.1; } y += 1.5; };
  const grid = { margin: { left: M, right: M }, theme: 'grid', styles: { fontSize: 8.2, cellPadding: 1.5, textColor: INK, lineColor: [60, 60, 60], lineWidth: 0.15, valign: 'middle' }, headStyles: { fillColor: DARK, textColor: 255, fontStyle: 'bold' } };
  font('bold', 18, ORANGE); doc.text('FSCF IRELAND LTD', M, y); y += 6;
  font('normal', 8.2, GREY); doc.text(`TOOLBOX TALK · ${t.title} · ${t.no}`, M, y); y += 8;
  font('bold', 13, INK); doc.text('Attendance and sign-off sheet', M, y); y += 7;
  doc.autoTable({ ...grid, startY: y, body: [
    ['Toolbox talk', `${t.no}: ${t.long}`], ['Site / project', s.site || ''], ['Date', s.date || ''], ['Start / finish time', [s.start, s.finish].filter(Boolean).join(' – ')],
    ['Presenter', s.presenter || ''], ['Source document', doc.asWritten(t.source)],
  ], columnStyles: { 0: { cellWidth: 40, fontStyle: 'bold', fillColor: [250, 226, 208] } } });
  y = doc.lastAutoTable.finalY + 4;
  para(t.declaration, 8.4);
  const att = s.attendees || [];
  need(20);
  doc.autoTable({ ...grid, startY: y, head: [['No.', 'Name', 'Company / trade', 'Signature', 'Date', 'Quiz /' + t.quiz.length, 'Result']],
    body: att.map((a, i) => [i + 1, a.name || '', a.company || '', '', a.at ? new Date(a.at).toLocaleDateString('en-IE') : '', a.score ?? '', a.pass ? 'Pass' : 'Re-brief']),
    styles: { ...grid.styles, minCellHeight: 13 }, headStyles: { ...grid.headStyles, minCellHeight: 6 },
    columnStyles: { 0: { cellWidth: 9 }, 3: { cellWidth: 40 }, 4: { cellWidth: 20 }, 5: { cellWidth: 15, halign: 'center' }, 6: { cellWidth: 18 } },
    didParseCell: (d) => { if (d.section === 'body' && d.column.index === 6 && !att[d.row.index]?.pass) d.cell.styles.textColor = RED; },
    didDrawCell: (d) => {
      if (d.section !== 'body' || d.column.index !== 3) return;
      const sg = att[d.row.index]?.sig; if (!sg?.data) return;
      const h = d.cell.height - 3; const w = Math.min(d.cell.width - 3, (h * (sg.w || 3)) / (sg.h || 1));
      try { doc.addImage(sg.data, 'PNG', d.cell.x + 1.5, d.cell.y + 1.5, w, h); } catch { /* bad image */ }
    } });
  y = doc.lastAutoTable.finalY + 6;
  need(40);
  font('bold', 10, ORANGE); doc.text('Presenter declaration', M, y); y += 5;
  para(t.presenterDecl, 8.4);
  doc.autoTable({ ...grid, startY: y, body: [[s.presenter || '', '', s.date || '']], head: [['Presenter', 'Signature', 'Date']], styles: { ...grid.styles, minCellHeight: 15 }, headStyles: { ...grid.headStyles, minCellHeight: 6 },
    columnStyles: { 1: { cellWidth: 60 }, 2: { cellWidth: 28 } },
    didDrawCell: (d) => {
      if (d.section !== 'body' || d.column.index !== 1 || !s.presenterSig?.data) return;
      const sg = s.presenterSig; const h = d.cell.height - 3; const w = Math.min(d.cell.width - 3, (h * (sg.w || 3)) / (sg.h || 1));
      try { doc.addImage(sg.data, 'PNG', d.cell.x + 1.5, d.cell.y + 1.5, w, h); } catch { /* bad image */ }
    } });
  y = doc.lastAutoTable.finalY + 6;
  // each attendee's answers, marked against the trainer key
  if (att.some((a) => a.answers?.length)) {
    doc.addPage(); y = 18;
    font('bold', 12, INK); doc.text('Questionnaire answers (marked)', M, y); y += 5;
    para(`Pass mark ${t.pass} out of ${t.quiz.length} (80%). Anyone scoring below the pass mark is re-briefed and re-tested before working in a clinical area. A wrong answer is shown in red with the correct answer after it.`, 8.2, GREY);
    const qn = t.quiz.map((_, i) => String(i + 1));
    doc.autoTable({ ...grid, startY: y, head: [['Name', ...qn, 'Score']],
      body: att.map((a) => [a.name || '', ...t.quiz.map((q, i) => { const v = a.answers?.[i]; return v == null ? '–' : v === q[2] ? LETTERS[v] : `${LETTERS[v]}>${LETTERS[q[2]]}`; }), `${a.score ?? ''}/${t.quiz.length}`]),
      styles: { ...grid.styles, fontSize: 7.4, halign: 'center', cellPadding: 1 }, columnStyles: { 0: { halign: 'left', cellWidth: 38 } },
      didParseCell: (d) => { if (d.section === 'body' && d.column.index > 0 && d.column.index <= t.quiz.length && String(d.cell.raw).includes('>')) d.cell.styles.textColor = RED; } });
    y = doc.lastAutoTable.finalY + 5;
    doc.autoTable({ ...grid, startY: y, head: [['Q', 'Question', 'Correct answer']], body: t.quiz.map((q, i) => [i + 1, q[0], `${LETTERS[q[2]]}) ${q[1][q[2]]}`]),
      styles: { ...grid.styles, fontSize: 7.6, valign: 'top' }, columnStyles: { 0: { cellWidth: 8 }, 2: { cellWidth: 62 } } });
    y = doc.lastAutoTable.finalY + 5;
  }
  need(16);
  para(doc.asWritten(`Reference: ${t.ref}`), 7.6, GREY);
  para('Keep the completed sheet and questionnaires on the project file.', 7.6, GREY);
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); font('normal', 7.2, GREY); doc.text(`FSCF IRELAND LTD · ${t.no} · TOOLBOX TALK: ${t.title.toUpperCase()} · ${s.ref || ''} · PAGE ${i} OF ${n}`, W / 2, 291, { align: 'center' }); }
  stampDoc(doc, 'hs-tbt-' + (s.talk || 'asp'), s.docCtl);
  return doc.output('blob');
}
