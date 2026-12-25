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
