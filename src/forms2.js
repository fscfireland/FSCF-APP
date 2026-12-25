// More built-in forms (owner, 25 Dec 2026: roadmap G7, G10, G11, G12, G15). Each item cites its source (rule 1).
// Sources read on the Irish Statute Book 25 Dec 2026 ("as made"; later amendments not checked, so each ref says "as made"):
//  - S.I. No. 299 of 2007, Safety, Health and Welfare at Work (General Application) Regulations 2007:
//    Part 2 Chapter 4 manual handling, Regs 68–69 and Schedule 3 (risk factors); Part 4 work at height, Regs 95–107 and 119.
//  - S.I. No. 291 of 2013, Safety, Health and Welfare at Work (Construction) Regulations 2013: Regs 3, 6, 10, 24, 25, 26.
//  - S.I. No. 9 of 2014, Building Control (Amendment) Regulations 2014: Art 20F, Sixth Schedule (Certificate of Compliance on
//    Completion, with its Annex of ancillary certificates) and Art 20G (Code of Practice for Inspecting and Certifying Buildings
//    and Works; the Code itself was not read, so the certificate wording is FSCF practice, to be confirmed against it).
//  - Safety, Health and Welfare at Work Act 2005, s.19 (hazard identification and risk assessment).
const PRAC = 'FSCF practice, source to be confirmed';
const GAR = (r) => `Gen App Regs 2007 (S.I. No. 299 of 2007, as made), ${r}`;
const CR = (r) => `Construction Regs 2013 (S.I. No. 291 of 2013, as made), ${r}`;
const BC = 'Building Control (Amendment) Regulations 2014 (S.I. No. 9 of 2014), Art 20F and Sixth Schedule, Annex (ancillary certificates)';
const BCW = 'Wording FSCF practice, to be confirmed against the Code of Practice for Inspecting and Certifying Buildings and Works (S.I. No. 9 of 2014, Art 20G)';
const ACT19 = 'Safety, Health and Welfare at Work Act 2005, s.19';
let n = 100;
const it = (type, label, ref, extra = {}) => ({ id: `i${++n}`, type, label, ref, ...extra });

export const FORM_GROUPS = [['site', 'Site and visit'], ['hs', 'Health and safety'], ['cust', 'For the customer'], ['own', 'Your own templates']];

export const MORE_FORMS = [
  {
    id: 'ftpl-induct', builtin: true, group: 'site', name: 'Site induction record', offer: '', offerWork: '',
    intro: 'The client\'s or main contractor\'s site induction, given to FSCF Ireland Ltd people before work starts.',
    sections: [
      { title: 'Induction', items: [
        it('text', 'GIVEN BY: name and company', PRAC),
        it('text', 'FSCF PEOPLE INDUCTED: names', PRAC),
        it('yesno', 'SITE-SPECIFIC INDUCTION: each person received site-specific safety induction instruction', CR('Reg 25(1)(c)')),
        it('yesno', 'SAFE PASS: each person holds a valid safety awareness registration card and it was shown', CR('Reg 25(1)(a), 25(2)(a)')),
        it('yesno', 'CARDS CONFIRMED: written confirmation of the cards given to the project supervisor for the construction stage (where there is one)', CR('Reg 25(2)(b)')),
      ] },
      { title: 'What was covered', items: [
        it('checks', 'TOPICS', PRAC, { options: ['Fire alarm and evacuation', 'First aid', 'Welfare facilities', 'Sign in / sign out', 'Restricted areas', 'Permits to work', 'PPE required', 'Infection control', 'Out of hours / lone working', 'Site rules'] }),
        it('yesno', 'SITE RULES: rules in the safety and health plan that apply to FSCF people were brought to their attention', CR('Reg 24(1)(g)')),
        it('long', 'NOTES: site-specific points to remember', PRAC),
        it('photo', 'PHOTO: the client\'s induction sheet, if one was signed', PRAC),
      ] },
      { title: 'Sign off', items: [it('signature', 'INDUCTED PERSON', PRAC), it('signature', 'GIVEN BY', PRAC)] },
    ],
  },
  {
    id: 'ftpl-permit', builtin: true, group: 'site', name: 'Permit to work', offer: '', offerWork: '',
    intro: 'For work the client or main contractor controls by permit: hot works, isolations, restricted areas, work at height.',
    sections: [
      { title: 'The work', items: [
        it('select', 'PERMIT TYPE', PRAC, { options: ['Hot works', 'Isolation (fire alarm / electrical)', 'Restricted area', 'Work at height', 'Other'] }),
        it('text', 'PERMIT NO.: the client\'s number, if any', PRAC),
        it('text', 'LOCATION', PRAC),
        it('long', 'WORK TO BE DONE', PRAC),
        it('text', 'VALID FROM: date and time', PRAC), it('text', 'VALID TO: date and time', PRAC),
        it('text', 'ISSUED BY: name and company', PRAC),
      ] },
      { title: 'Hazards and precautions', items: [
        it('long', 'HAZARDS: identified for this work', ACT19),
        it('checks', 'PRECAUTIONS IN PLACE', ACT19, { options: ['Area barriered / signed', 'Fire extinguisher at the work', 'Combustibles removed or covered', 'Detectors isolated with the client\'s agreement', 'Fire watch after the work', 'Services isolated and locked off', 'Occupants told', 'Emergency plan known'] }),
        it('text', 'FIRE WATCH: how long after hot works finished', PRAC),
        it('yesno', 'ISOLATIONS: any fire alarm or detector isolation was reinstated and the client told', PRAC),
      ] },
      { title: 'Sign off', items: [
        it('signature', 'ISSUED BY', PRAC), it('signature', 'ACCEPTED BY (FSCF)', PRAC),
        it('text', 'CLOSED OUT: date and time, area left safe', PRAC), it('signature', 'CLOSED OUT BY', PRAC),
      ] },
    ],
  },
  {
    id: 'ftpl-constr', builtin: true, group: 'site', name: 'Construction project paperwork', offer: '', offerWork: '',
    intro: 'For jobs that are construction work: who the project supervisors are and what FSCF Ireland Ltd, as a contractor, must give them.',
    sections: [
      { title: 'Project supervisors', items: [
        it('text', 'PSDP: project supervisor for the design process (name, company)', CR('Reg 6(1)(a)')),
        it('text', 'PSCS: project supervisor for the construction stage (name, company, phone)', CR('Reg 6(1)(b)')),
        it('yesno', 'NOTIFIED: if the work lasts over 30 working days or 500 person days, the client has notified the Authority (ask the PSCS)', CR('Reg 10')),
      ] },
      { title: 'What FSCF must give the PSCS', items: [
        it('yesno', 'SAFETY STATEMENT: relevant extract and site-specific information given', CR('Reg 24(1)(c)')),
        it('yesno', 'RAMS: given to the PSCS for this job', PRAC),
        it('yesno', 'CARDS: written confirmation of each person\'s Safe Pass and any other cards', CR('Reg 25(2)(b)')),
        it('yesno', 'SAFETY AND HEALTH PLAN: its rules read and brought to FSCF people\'s attention', CR('Reg 24(1)(g), (h)')),
        it('yesno', 'ACCIDENTS: any accident or dangerous occurrence to be reported to the PSCS, with a copy of the report', CR('Reg 24(1)(d)')),
        it('yesno', 'SAFETY FILE: information for the safety file given in writing (product data, certificates, install records)', CR('Reg 24(1)(e)')),
        it('yesno', 'SAFETY OFFICER: needed only if FSCF has more than 20 people on the site or 30 in construction work', CR('Reg 26(1)')),
        it('yesno', 'RECORDS: records, reports and certificates kept on site while work goes on', CR('Reg 3(1)')),
      ] },
      { title: 'Sign off', items: [it('long', 'NOTES', PRAC), it('signature', 'FSCF', PRAC)] },
    ],
  },
  {
    id: 'ftpl-tower', builtin: true, group: 'hs', name: 'Podium steps / mobile tower check', offer: '', offerWork: '',
    intro: 'Before use, after it is put up or moved, and at least every 7 days on construction work where someone could fall 2 m or more.',
    sections: [
      { title: 'Equipment', items: [
        it('select', 'TYPE', PRAC, { options: ['Podium steps', 'Mobile tower (scaffold)', 'Trestles / staging', 'Other'] }),
        it('text', 'ID / MAKE / MODEL', PRAC),
        it('number', 'WORKING HEIGHT', PRAC, { unit: 'm' }),
        it('text', 'LOCATION', PRAC),
        it('select', 'REASON FOR CHECK', GAR('Reg 119(1)'), { options: ['Before first use here', 'After being put up / moved', '7-day check', 'After bad weather or damage'] }),
      ] },
      { title: 'Checks', items: [
        it('passfail', 'GROUND: stable, strong enough, level, no gaps or holes under the wheels / feet', GAR('Reg 101')),
        it('passfail', 'WHEELS: locked and cannot move while in use', GAR('Reg 102(b)')),
        it('passfail', 'STRUCTURE: complete, braces fitted, no damaged or missing parts, put up as the maker\'s instructions', GAR('Reg 102(a), 104(a)–(b)')),
        it('passfail', 'GUARD-RAILS: top rail at least 950 mm, gaps between rails no more than 470 mm, toe-boards fitted (construction work)', GAR('Reg 103(2)(d)')),
        it('passfail', 'PLATFORM: big enough for the work, no gaps, not slippery, trap door closed', GAR('Reg 105')),
        it('passfail', 'LOAD: not overloaded (people, tools and materials)', GAR('Reg 106')),
        it('passfail', 'NOT READY SIGN: a tower being put up or taken down is marked and kept out of use', GAR('Reg 107(f)')),
        it('passfail', 'PUT UP BY: a trained person, to the maker\'s assembly guide (kept with the tower)', GAR('Reg 107(c), (d), (g)')),
        it('passfail', 'WEATHER: safe for work at height (outside)', GAR('Reg 97')),
      ] },
      { title: 'Result', items: [
        it('select', 'RESULT', GAR('Reg 119'), { options: ['Safe to use', 'Not safe: taken out of use'] }),
        it('long', 'DEFECTS AND ACTION', GAR('Reg 119')),
        it('signature', 'CHECKED BY', GAR('Reg 119(4)(b): record kept 5 years')),
      ] },
    ],
  },
  {
    id: 'ftpl-mh', builtin: true, group: 'hs', name: 'Manual handling assessment (doorsets)', offer: '', offerWork: '',
    intro: 'For lifting and moving doors, frames and glazed leaves. Answer Yes where the risk is present.',
    sections: [
      { title: 'The load', items: [
        it('select', 'ITEM', PRAC, { options: ['Fire door leaf', 'Glazed leaf', 'Doorset (leaf in frame)', 'Frame / lining', 'Pair of leaves', 'Boards / materials', 'Other'] }),
        it('number', 'WEIGHT (from the data sheet or label)', GAR('Reg 69(d)(i)'), { unit: 'kg' }),
        it('text', 'SIZE: height × width × thickness', PRAC),
        it('yesno', 'AVOID: can a trolley, lifter or delivery to the door position avoid carrying it by hand?', GAR('Reg 69(a)')),
      ] },
      { title: 'Risk factors (Yes = present)', items: [
        it('yesno', 'LOAD: too heavy or large, hard to grip, unstable, or held away from the body', GAR('Schedule 3, para 1'), { passIs: 'no' }),
        it('yesno', 'EFFORT: too strenuous, needs twisting, or sudden movement of the load', GAR('Schedule 3, para 2'), { passIs: 'no' }),
        it('yesno', 'ROUTE: not enough room, uneven or slippery floor, stairs or changes of level, poor temperature', GAR('Schedule 3, para 3'), { passIs: 'no' }),
        it('yesno', 'ACTIVITY: frequent or long lifting, long carrying distances, no rest, or a pace that can\'t be changed', GAR('Schedule 3, para 4'), { passIs: 'no' }),
        it('yesno', 'PERSON: not suited to the task, wrong clothing / footwear, or not trained', GAR('Schedule 3, para 5'), { passIs: 'no' }),
      ] },
      { title: 'Controls', items: [
        it('checks', 'IN PLACE', GAR('Reg 69(b)'), { options: ['Two-person lift', 'Door trolley / dolly', 'Leaf lifter', 'Ironmongery taken off first', 'Route cleared and checked', 'Rest breaks', 'Gloves with grip', 'Safety footwear'] }),
        it('yesno', 'TRAINED: everyone lifting has manual handling training', GAR('Reg 69(b), Schedule 3, para 5')),
        it('yesno', 'WEIGHT TOLD: the people lifting were told the weight', GAR('Reg 69(d)')),
        it('long', 'NOTES', PRAC),
        it('signature', 'ASSESSED BY', GAR('Reg 69(c)(i)')),
      ] },
    ],
  },
  {
    id: 'ftpl-anc', builtin: true, group: 'cust', name: 'Ancillary certificate (Building Control)', offer: '', offerWork: '',
    intro: 'For new-build or fit-out jobs under Building Control: FSCF Ireland Ltd\'s certificate for the fire doors / fire stopping it installed, given to the builder and the assigned certifier.',
    sections: [
      { title: 'Project', items: [
        it('text', 'PROJECT: name and address', BC),
        it('text', 'COMMENCEMENT NOTICE / BCMS NO.', BC),
        it('text', 'BUILDER', BC),
        it('text', 'ASSIGNED CERTIFIER', BC),
      ] },
      { title: 'Works certified', items: [
        it('select', 'WORKS', BCW, { options: ['Fire doorsets', 'Fire stopping', 'Fire doorsets and fire stopping', 'Other'] }),
        it('long', 'EXTENT: areas, floors, door / penetration numbers', BCW),
        it('text', 'DATES: works carried out from / to', BCW),
        it('yesno', 'DECLARATION: the works described were carried out by FSCF Ireland Ltd in accordance with the design, the manufacturers\' certified installation instructions and Part B of the Second Schedule to the Building Regulations', `${BCW}; Building Regulations 1997, Second Schedule, Part B`),
        it('long', 'LIMITS: anything outside FSCF\'s works (e.g. the wall construction itself)', BCW),
      ] },
      { title: 'Attached', items: [
        it('checks', 'DOCUMENTS', BC, { options: ['Door / penetration schedule', 'Fire test certificates', 'Declarations of performance', 'Installation records', 'Photos', 'Labels / certification numbers'] }),
        it('photo', 'PHOTOS', PRAC),
      ] },
      { title: 'Signed', items: [it('text', 'NAME AND POSITION', BCW), it('signature', 'FOR FSCF IRELAND LTD', BCW)] },
    ],
  },
];

// Fire safety assessment survey (roadmap G1, owner 25 Dec 2026): Code of Practice for Fire Safety Assessment of Premises and
// Buildings, March 2022 (Dept of Housing; Drive 1GLkjG6YFEmHwSHM8yod4Xsvox2ViZN_2, read 25 Dec 2026). The report must be signed
// off by a registered architect, registered building surveyor or chartered engineer (CoP 3.1), so this is the SURVEY for that
// person: it collects what 4, 5.4, 5.5, 5.6 and Appendix A ask for.
const COP = (c) => `CoP Fire Safety Assessment 2022, ${c}`;
// Building fire safety log (roadmap G2): periodic checks with the frequencies named in the standards already cited in the app's
// checklists (I.S. 3218:2013 9.2.2.3–9.2.2.5; I.S. 3217:2013 16.2.2–16.2.5; FSBO guide 2023 Table 2 and 6.7).
const FA = (c) => `I.S. 3218:2013, ${c}`;
const EM = (c) => `I.S. 3217:2013, ${c}`;
const FSBO = (c) => `Fire Safety Guide for Building Owners and Operators 2023, ${c}`;
MORE_FORMS.push(
  {
    id: 'ftpl-fsa', builtin: true, group: 'cust', name: 'Fire safety assessment survey', offer: '', offerWork: '',
    intro: 'Survey notes for a fire safety assessment under the 2022 Code of Practice. The assessment report itself must be signed off by a registered architect, registered building surveyor or chartered engineer (CoP 3.1).',
    sections: [
      { title: 'Premises (Appendix A)', items: [
        it('text', 'NAME OF PREMISES: including any other name', COP('Appendix A')),
        it('text', 'ADDRESS AND EIRCODE', COP('Appendix A')),
        it('text', 'REPORT FOR: person having control, owner or occupier', COP('Appendix A; 5.1')),
        it('number', 'FLOOR AREA (approx.)', COP('Appendix A'), { unit: 'm²' }),
        it('long', 'BUILDING: storeys, height, form of construction, cladding', COP('Appendix A; 5.4.1')),
        it('long', 'USE(S): e.g. sleeping, assembly, residential, care', COP('Appendix A; 5.4.1')),
        it('number', 'NUMBER OF OCCUPANTS', COP('Appendix A; 5.5.1')),
        it('checks', 'INFORMATION SEEN', COP('4.5; 5.4.1'), { options: ['Fire safety certificate', 'Certificate of compliance on completion', 'Planning permission', 'Plans / construction drawings', 'Safety file', 'Fire safety register', 'Fire authority letters'] }),
        it('yesno', 'INSPECTION: the premises were surveyed / inspected', COP('4.4')),
        it('long', 'INVESTIGATION: any opening-up or invasive checks', COP('4.6')),
      ] },
      { title: 'Building and fire precautions (5.5)', items: [
        it('passfail', 'MEANS OF ESCAPE: horizontal and vertical escape routes adequate for all occupants', COP('5.5.1')),
        it('passfail', 'DETECTION AND WARNING: automatic detection and fire alarm', COP('5.5.1')),
        it('passfail', 'EMERGENCY LIGHTING', COP('5.5.1')),
        it('passfail', 'ESCAPE ROUTE FITTINGS: escape routes can be used safely at all times (doors, locks, signs)', COP('5.5.1')),
        it('passfail', 'FIREFIGHTING EQUIPMENT', COP('5.5.1')),
        it('passfail', 'POWER, LIGHTING, HEATING AND VENTILATION: defects and maintenance', COP('5.5.1')),
        it('passfail', 'LININGS AND CLADDING: flammability of materials', COP('5.5.1')),
        it('passfail', 'FURNITURE AND FURNISHINGS', COP('5.5.1')),
        it('passfail', 'STORED MATERIALS: flammable or explosive items', COP('5.5.1')),
        it('passfail', 'STRUCTURE: elements of structure, compartmentation, fire / smoke dampers, separation of escape routes', COP('5.5.1')),
        it('passfail', 'FIRE SPREAD: within the building and to others', COP('5.5.1')),
        it('passfail', 'FIRE SERVICE ACCESS AND FACILITIES', COP('5.5.1')),
        it('passfail', 'SPECIAL RISKS AND SERVICES: gas, LPG, oil, switch rooms, transformers', COP('5.5.1')),
      ] },
      { title: 'Fire safety management (5.6)', items: [
        it('yesno', 'RESPONSIBLE PERSON: appointed to run the fire safety programme', COP('5.6.1')),
        it('yesno', 'RECORDS: fire safety register and records kept', COP('5.6.1')),
        it('yesno', 'HOUSEKEEPING: fire prevention and housekeeping in place', COP('5.6.1')),
        it('yesno', 'TRAINING: staff trained for before, during and after a fire', COP('5.6.1')),
        it('yesno', 'FIRE NOTICES: fire procedure notices displayed', COP('5.6.1')),
        it('yesno', 'EVACUATION PLAN', COP('5.6.1')),
        it('yesno', 'PEEPS: personal emergency evacuation plans where needed', COP('5.6.1')),
        it('yesno', 'CONTROL OF WORK ON THE PREMISES', COP('5.6.1')),
        it('yesno', 'FIRE DRILLS', COP('5.6.1')),
        it('yesno', 'MAINTENANCE: escape routes and fire protection equipment inspected and maintained', COP('5.6.1')),
        it('yesno', 'MULTIPLE OCCUPIERS: liaison and shared arrangements (if more than one)', COP('5.6.2')),
      ] },
      { title: 'Findings for the assessor', items: [
        it('long', 'REMEDIAL WORKS SUGGESTED', COP('5.4.1; 6')),
        it('long', 'INTERIM MEASURES TO CONSIDER', COP('5.4.1; 7')),
        it('long', 'MANAGEMENT CONDITIONS TO CONSIDER', COP('5.4.1')),
        it('yesno', 'SERIOUS DANGER: should use be restricted until works are done? (for the assessor to decide)', COP('5.4.2; 6.3')),
        it('photo', 'PHOTOS', COP('5.4.1')),
        it('text', 'ASSESSOR WHO WILL SIGN THE REPORT: name and registration', COP('3.1; Appendix A')),
        it('signature', 'SURVEYED BY (FSCF)', PRAC),
      ] },
    ],
  },
  {
    id: 'ftpl-firelog', builtin: true, group: 'cust', name: 'Building fire safety log (periodic checks)', offer: '', offerWork: '',
    intro: 'The building\'s routine fire safety checks. Fill in the sections due today and leave the rest N/A.',
    sections: [
      { title: 'Daily', items: [
        it('passfail', 'FIRE ALARM PANEL: normal, or any fault recorded and reported', FA('9.2.2.3')),
        it('passfail', 'ESCAPE ROUTES: clear, exits unlocked and openable', `${FSBO('Table 2')}; ${PRAC}`),
      ] },
      { title: 'Weekly', items: [
        it('passfail', 'FIRE ALARM: weekly test of a call point / detector, a different one each week', FA('9.2.2.4')),
        it('passfail', 'EMERGENCY LIGHTING: weekly inspection (indicators, luminaires)', EM('16.2.2')),
      ] },
      { title: 'Monthly', items: [
        it('passfail', 'EMERGENCY LIGHTING (ATS systems only): monthly inspection and test', EM('16.2.3')),
        it('passfail', 'FIRE EXTINGUISHERS: in place, accessible, not discharged or damaged', FSBO('6.7, Table 2')),
        it('passfail', 'FIRE DOORS: close fully, not wedged, seals and closers intact', FSBO('Table 2, fire doors')),
      ] },
      { title: 'Quarterly', items: [
        it('passfail', 'EMERGENCY LIGHTING: three-monthly inspection and test', EM('16.2.4')),
        it('passfail', 'FIRE ALARM: servicing and test by a competent person', FA('9.2.2.5.1')),
      ] },
      { title: 'Yearly', items: [
        it('passfail', 'EMERGENCY LIGHTING: annual inspection, full duration test and certificate', EM('16.2.5, 16.2.5.1')),
        it('passfail', 'FIRE EXTINGUISHERS: annual service', FSBO('6.7, Table 2')),
        it('passfail', 'FIRE DAMPERS: drop test and reset', 'I.S. EN 15650, 8.3 and Annex D, as quoted in the FSBO guide 2023, Table 2'),
        it('passfail', 'FIRE DOORS: full inspection', FSBO('Table 2, fire doors')),
      ] },
      { title: 'Record', items: [
        it('long', 'FAULTS FOUND AND ACTION TAKEN', FSBO('Table 2')),
        it('text', 'CHECKED BY: name', PRAC),
        it('signature', 'SIGNED', PRAC),
      ] },
    ],
  },
);
