// Survey checklists (owner, 25 Dec 2026: roadmap G3, G4, G6). Templates on existing check types, pinned on drawings like doors.
// Sources read 25 Dec 2026:
//  - TGD B 2024 Fire Safety Vol 1, Buildings other than Dwelling Houses, 2026 edition (gov.ie PDF): 0.4, 1.9.3.6, 1.9.3.7, 1.9.12,
//    3.4.3, 3.5.7, 3.5.9, 3.5.9.1, 3.5.15, 3.6.2 (Table 16), 3.6.5, 3.7.1, 3.7.5, 3.7.5.1, 3.8.3.1, 6.3, 7.6.1, B3.3, B6.1, Appendix E.
//  - Building Regulations 1997 (S.I. No. 497 of 1997), Second Schedule, Part B, B3(2)(b) and B3(3), as made.
//  - Gen App Regs 2007 (S.I. No. 299 of 2007): Part 7 Chapter 1 safety signs (Reg 160 onwards) and Schedule 9 (as cited on the
//    app's site signs, src/signs.js).
// Items with no source found are marked FSCF practice, source to be confirmed (rule 1).
const PRAC = 'FSCF practice, source to be confirmed';
const B = (p) => `TGD B 2024 Vol 1 (2026 edition), ${p}`;
const tq = (prefix, rows) => rows.map(([text, defect], i) => ({ id: `${prefix}-${i + 1}`, text, ...(defect ? { defect } : {}) }));

export const SURVEY_TEMPLATES = {
  // G3: walls, floors, junctions, cavity barriers and openings, pinned like penetrations (base fire stopping, so the penetration
  // details, before / after photos and the register work the same way)
  compart: {
    ownDefects: true, base: 'fstop', name: 'Compartmentation survey', item: 'Location', report: 'Compartmentation Survey Report',
    standard: 'Building Regulations Part B, B3; TGD B 2024 Vol 1, Section 3',
    doorTypes: ['Compartment wall', 'Compartment floor', 'Separating wall', 'Protected shaft / riser', 'Protected route enclosure', 'Cavity barrier', 'Ceiling / roof void', 'Junction (wall / floor / roof)', 'Other'],
    questions: tq('cmp', [
      [`CONTINUITY: the wall / floor is continuous, with no holes, gaps or missing boards (Building Regulations 1997, Second Schedule, Part B, B3(2)(b); ${B('3.4.3')})`, 'COMPARTMENT: breach or hole in the wall / floor'],
      [`HEAD: the compartment wall is carried to the underside of the floor or roof above, through any ceiling void (${B('3.5.9.1')})`, 'COMPARTMENT: wall stops at the ceiling, not carried to the slab / roof'],
      [`JUNCTIONS: junctions with other walls, floors and the external wall keep the fire resistance (${B('3.5.9')})`, 'COMPARTMENT: junction not sealed'],
      [`LININGS: board linings are not broken for services except where the services pass through (${B('3.5.7')})`, 'COMPARTMENT: lining cut for services'],
      [`OPENINGS: door openings have fire doors; service openings are fire-stopped (${B('3.5.15.1')})`, 'COMPARTMENT: opening not protected'],
      [`FIRE-STOPPING: joints and service openings are fire-stopped, few and as small as practicable (${B('3.7.5')})`, 'COMPARTMENT: service opening not fire-stopped'],
      [`SUPPORT: fire-stopping over 100 mm span or of non-rigid material is reinforced or supported (${B('3.7.5.1')})`, 'COMPARTMENT: fire-stopping unsupported'],
      [`CAVITY BARRIERS: concealed spaces are closed by cavity barriers where needed (Building Regulations 1997, Part B, B3(3); ${B('3.6.2, Table 16')})`, 'COMPARTMENT: cavity barrier missing or damaged'],
      [`CAVITY BARRIER OPENINGS: openings in cavity barriers only for 30-minute doors, sealed pipes / cables, fire shutters or ducts with fire dampers (${B('3.6.5')})`, 'COMPARTMENT: opening in a cavity barrier'],
      [`DUCTS: ducts through the wall / floor are fire-resisting or have fire dampers (${B('3.6.5(e)')}; see the fire damper check)`, 'COMPARTMENT: duct without damper or protection'],
      [`MARKING: the wall / floor is identified as fire-resisting where seen in voids (${PRAC})`, 'COMPARTMENT: not identified'],
    ]),
    extraDefects: [
      ['COMPARTMENT: breach or hole in the wall / floor', `Make good with a system tested for the wall / floor type and rating, to the manufacturer's instructions (Building Regulations 1997, Part B, B3(2)(b); ${B('3.4.3')})`],
      ['COMPARTMENT: wall stops at the ceiling, not carried to the slab / roof', `Extend the wall to the underside of the floor or roof above with a tested construction (${B('3.5.9.1')})`],
      ['COMPARTMENT: junction not sealed', `Seal the junction with a tested system so the fire resistance is kept (${B('3.5.9')})`],
      ['COMPARTMENT: lining cut for services', `Make good the lining; carry services in a fire-resisting duct fire-stopped where it passes through (${B('3.5.7')})`],
      ['COMPARTMENT: opening not protected', `Fit a fire door or fire-stop the opening to suit its use (${B('3.5.15.1')}, Appendix B)`],
      ['COMPARTMENT: service opening not fire-stopped', `Fire-stop with a system tested for the service and wall / floor (${B('3.7.5, 3.7.5.2')})`],
      ['COMPARTMENT: fire-stopping unsupported', `Reinforce or support the fire-stopping with material of Class A2-s3, d2 or better (${B('3.7.5.1')})`],
      ['COMPARTMENT: cavity barrier missing or damaged', `Fit or repair the cavity barrier with a tested product (${B('3.6.2, 3.6.4')})`],
      ['COMPARTMENT: opening in a cavity barrier', `Close the opening or protect it as allowed (${B('3.6.5')})`],
      ['COMPARTMENT: duct without damper or protection', `Fit a fire damper or fire-resisting duct (${B('3.6.5(e), 3.7.3')})`],
      ['COMPARTMENT: not identified', `Mark the wall / floor in the void as fire-resisting (${PRAC})`],
    ],
  },
  // G4: fire safety signs, one pin per sign / door / location (base fire extinguishers: a non-door item)
  signs: {
    ownDefects: true, base: 'ext', name: 'Fire safety signs survey', item: 'Sign', report: 'Fire Safety Signs Survey Report',
    standard: 'TGD B 2024 Vol 1, 1.9.12 and B6; I.S. EN ISO 7010',
    doorTypes: ['Escape route / exit sign', 'Fire door sign (keep shut)', 'Fire door sign (keep locked shut)', 'Automatic fire door sign', 'Push bar to open', 'Fire alarm call point sign', 'Fire extinguisher / hose reel sign', 'Refuge sign', 'Fire action notice', 'Other'],
    questions: tq('sgn', [
      [`ESCAPE ROUTE: escape routes, exits and doorways to them are signed (${B('1.9.12')})`, 'SIGNS: escape route sign missing'],
      [`VISIBLE: the sign is clearly visible and lit by natural, artificial or emergency lighting (${B('1.9.12')})`, 'SIGNS: sign not visible or not lit'],
      [`FIRE DOOR SIGN: fire door has the right sign (keep shut / keep locked shut / automatic fire door keep clear) (${B('1.9.12, B6.1, Diagram 86')})`, 'SIGNS: fire door sign missing or wrong'],
      [`SIDES: cupboard / duct fire doors signed outside; other fire doors both sides (${B('B6.1(a)')})`, 'SIGNS: fire door sign missing on one side'],
      [`HEIGHT: fire door sign fixed permanently 1.6 m to 1.8 m above the floor (${B('B6.1(a)')})`, 'SIGNS: sign at the wrong height or loose'],
      [`COLOUR: fire door sign is a blue mandatory sign (${B('B6.1(a)(i)')}, ISO 3864-1)`, 'SIGNS: wrong type or colour of sign'],
      [`PUSH BAR: doors with push bar devices have the I.S. EN 1125 Annex A sign (${B('1.9.12')})`, 'SIGNS: push bar sign missing'],
      [`EQUIPMENT: fire alarm call points and fixed hose reels are signed (${B('1.9.12')})`, 'SIGNS: equipment sign missing'],
      [`REFUGE: each refuge has a sign with the floor and stairway number (${B('1.9.12')})`, 'SIGNS: refuge sign missing'],
      [`SYMBOLS: signs use the I.S. EN ISO 7010 symbols and colours (${B('1.9.12')}; Gen App Regs 2007, Schedule 9)`, 'SIGNS: wrong type or colour of sign'],
      [`CONDITION: sign clean, legible, not faded or damaged (Gen App Regs 2007, Schedule 9; ${PRAC})`, 'SIGNS: sign faded, damaged or dirty'],
      [`FIRE ACTION NOTICE: fire action notice displayed where expected (${PRAC})`, 'SIGNS: fire action notice missing'],
    ]),
    extraDefects: [
      ['SIGNS: escape route sign missing', `Fit escape route signs to I.S. EN ISO 7010 (${B('1.9.12')})`],
      ['SIGNS: sign not visible or not lit', `Move the sign or improve its lighting so it is clearly visible (${B('1.9.12, 1.9.8')})`],
      ['SIGNS: fire door sign missing or wrong', `Fit the correct fire door sign (${B('B6.1, Diagram 86')})`],
      ['SIGNS: fire door sign missing on one side', `Fit the sign on the missing side (${B('B6.1(a)')})`],
      ['SIGNS: sign at the wrong height or loose', `Refix the sign permanently between 1.6 m and 1.8 m above the floor (${B('B6.1(a)')})`],
      ['SIGNS: wrong type or colour of sign', `Replace with a sign of the right type and colour (${B('B6.1(a)(i), 1.9.12')}; I.S. EN ISO 7010)`],
      ['SIGNS: push bar sign missing', `Fit the I.S. EN 1125 Annex A sign (${B('1.9.12')})`],
      ['SIGNS: equipment sign missing', `Fit a sign for the call point / hose reel (${B('1.9.12')})`],
      ['SIGNS: refuge sign missing', `Fit a refuge sign with the floor and stairway number (${B('1.9.12')})`],
      ['SIGNS: sign faded, damaged or dirty', `Clean or replace the sign (${PRAC})`],
      ['SIGNS: fire action notice missing', `Fit a fire action notice (${PRAC})`],
    ],
  },
  // G6: smoke vents (AOVs), fire / smoke curtains and shutters, automatic and powered doors, hold-open devices
  // (base fire dampers: life-safety devices with actuators / releases)
  smokeco: {
    ownDefects: true, base: 'dampers', name: 'Smoke vents, curtains and powered doors', item: 'Device', report: 'Smoke Control, Curtain and Powered Door Inspection Report',
    standard: 'TGD B 2024 Vol 1, 1.9.3.6, 3.8.3.1, 6.3, 7.6.1, B3.3; I.S. EN 12101; I.S. EN 16005; I.S. EN 1155',
    doorTypes: ['AOV (automatic opening vent)', 'Smoke shaft vent', 'Mechanical smoke vent / fan', 'Smoke curtain', 'Fire curtain', 'Fire shutter', 'Automatic door on an escape route', 'Hold-open device / door release', 'Other'],
    questions: tq('smk', [
      [`OPERATES: the device opens / closes / drops fully when tested from its detector, release or test switch (${B('0.4')}: systems assumed maintained; ${PRAC} for the test)`, 'SMOKE CONTROL: device does not operate'],
      [`AOV: the stairway vent opens automatically on smoke and can also be opened manually for the fire brigade (${B('7.6.1')})`, 'SMOKE CONTROL: AOV manual control missing or not working'],
      [`CLEAR: the vent / curtain / door path is not obstructed or tied back (${PRAC})`, 'SMOKE CONTROL: path obstructed'],
      [`PRODUCT: vents to I.S. EN 12101-2, fans to I.S. EN 12101-3, smoke curtains to I.S. EN 12101-1 (${B('3.8.3.1, 6.3, Appendix E')}; identify from the label / O&M)`, 'SMOKE CONTROL: product evidence not available'],
      [`AUTOMATIC DOOR: an automatic door across an escape route complies with I.S. EN 16005 and fails safe open, or has swing doors beside it (${B('1.9.3.6')})`, 'POWERED DOOR: does not fail safe'],
      [`HOLD-OPEN: a held-open fire door releases on its smoke detector / fire alarm and can also be closed by hand (${B('B3.3(b)')}; I.S. EN 1155)`, 'POWERED DOOR: hold-open device does not release'],
      [`HOLD-OPEN LOCATION: no hold-open on the only escape stair, a firefighting stair or a common stair in a residential building (${B('B3.3(b)(i)–(iii)')})`, 'POWERED DOOR: hold-open device not allowed here'],
      [`POWER: mains and standby power / batteries present and healthy (control panel shows no fault) (${PRAC})`, 'SMOKE CONTROL: power or battery fault'],
      [`SIGN: automatic fire doors signed "automatic fire door, keep clear" (${B('1.9.12')})`, 'POWERED DOOR: sign missing'],
      [`RECORDS: test and service record / logbook kept and up to date (${PRAC})`, 'SMOKE CONTROL: no test record'],
    ]),
    extraDefects: [
      ['SMOKE CONTROL: device does not operate', `Repair by a competent specialist and re-test (${B('0.4')}; ${PRAC})`],
      ['SMOKE CONTROL: AOV manual control missing or not working', `Provide / repair the manual opening control for fire brigade use (${B('7.6.1')})`],
      ['SMOKE CONTROL: path obstructed', `Clear the obstruction and tell the building manager (${PRAC})`],
      ['SMOKE CONTROL: product evidence not available', `Obtain the product label / Declaration of Performance / O&M from the owner or installer (${B('Appendix E')}; I.S. EN 12101)`],
      ['POWERED DOOR: does not fail safe', `Have the door set to fail safe open or fitted with a monitored fail safe system (${B('1.9.3.6')}; I.S. EN 16005)`],
      ['POWERED DOOR: hold-open device does not release', `Repair the release so the door closes on alarm and can be closed by hand (${B('B3.3(b)')}; I.S. EN 1155)`],
      ['POWERED DOOR: hold-open device not allowed here', `Remove the hold-open device or move the door to an allowed use (${B('B3.3(b)')})`],
      ['SMOKE CONTROL: power or battery fault', `Repair the power supply / replace the batteries (${PRAC})`],
      ['POWERED DOOR: sign missing', `Fit an "automatic fire door, keep clear" sign (${B('1.9.12')})`],
      ['SMOKE CONTROL: no test record', `Start a test and service record for the device (${PRAC})`],
    ],
  },
};
export const SURVEY_CHK = { compart: '16', signs: '17', smokeco: '18' };
