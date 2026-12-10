// FDIS 86-point fire door inspection (owner's roadmap, 3 Dec 2026).
// Checks: the owner's FDIS SCHEME CHECKS.DOCX (Drive 1Zx0dm2tU9DKyrXPoq-hsp9lqOihvoPPj),
//   25 sections, 86 checks, cited "(FDIS inspection criteria, n.n)".
// Repairs: the "Repairs allowable" R.N. 1–23 list on the owner's FDIS INSPECTION SHEET 2020524 REV 3.XLSX
//   (Drive 1k_-xNrsQGacjBRbmxGZ-sMfOlHkjB1tA), cited "(FDIS inspection sheet Rev 3, R.N. n)".
// Wording is kept as in the documents; only the section name is put in front in capitals.

const C = (n) => `(FDIS inspection criteria, ${n})`;
const RN = (...n) => `(FDIS inspection sheet Rev 3, R.N. ${n.join(', R.N. ')})`;

// [label, remedial]
const D = {
  frame: ['FDIS: frame damaged, rusted or improperly modified', `Repair the door frame ${RN(21)}; replace the frame where the damage is beyond repair ${RN(20)}; where no Accepted Repair Technique applies, record it ${RN(23)}`],
  prep: ['FDIS: hardware preparation incorrect or over-recessed', `Repair over-recessed hardware / hardware preparation ${RN(2)}`],
  hwgaps: ['FDIS: hardware fixing gives incorrect door gaps', `Refix the hardware so the door gaps are correct ${C('1.4, 2.6')}; incorrect gaps from poor installation or frame movement ${RN(9)}`],
  fit: ['FDIS: door leaf misaligned or not fitting the frame', `Realign the leaf: dropped from loose hinge fixings ${RN(13)}; twisted or bowed ${RN(6)}; swollen by moisture ${RN(7)}; leaf too small for the frame, oversize gaps ${RN(4)}`],
  leaf: ['FDIS: door leaf damaged, rusted or improperly modified', `Repair damaged lipping ${RN(1)} or split lipping at the hinge screws ${RN(15)}; damage with no Accepted Repair Technique ${RN(23)}; leaf damaged beyond repair: replace the leaf ${RN(17)}`],
  glass: ['FDIS: glass unsuitable, damaged or not fitted correctly', `Replace damaged glazing or refit a poorly fitted glazing system ${RN(14)}`],
  glazsys: ['FDIS: glazing installation unsuitable, damaged or modified', `Repair damaged glazing beads or a poorly fitted glazing system ${RN(14)}`],
  lockfit: ['FDIS: lockset / latch unsuitable or not fitted correctly', `Fit a suitable lockset / latch correctly ${C('5.1')}`],
  latch: ['FDIS: latch bolt / keep misaligned, leaf does not latch', `Realign the latch bolt / keep plate so the leaf latches ${RN(12)}`],
  lockparts: ['FDIS: lockset / latch parts, strike or screws missing', `Supply and fit the missing parts, strike and screws ${C('5.3')}`],
  lockdmg: ['FDIS: lockset / latch damaged or improperly modified', `Replace the damaged or modified lockset / latch ${C('5.4, 5.5')}`],
  panicfit: ['FDIS: panic set unsuitable, not fitted correctly or modified', `Fit a suitable panic set correctly ${C('6.1, 6.4')}`],
  panicop: ['FDIS: panic set does not engage / release correctly', `Adjust so the panic set engages and releases correctly ${C('6.2')}; bolt / socket misaligned ${RN(12)}`],
  panicparts: ['FDIS: panic set parts or screws missing', `Supply and fit the missing parts and screws ${C('6.3')}`],
  closerfit: ['FDIS: closer unsuitable, not fitted correctly or damaged', `Fit a suitable closer correctly ${C('7.1, 7.3')}; door fails to close due to failure of the closer ${RN(5)}`],
  closer: ['FDIS: door fails to close, closer failed or set up wrongly', `Repair or re-set the closer so the door closes (and latches) ${RN(5)}`],
  force: ['FDIS: door hard to open', `Adjust the closer / floor spring so the door can be opened easily ${C('7.5, 8.5')}; incorrect set-up of the closer ${RN(5)}`],
  springfit: ['FDIS: floor spring unsuitable, not fitted correctly or damaged', `Fit a suitable floor spring correctly ${C('8.1, 8.3')}`],
  spring: ['FDIS: door fails to close, floor spring failed or set up wrongly', `Repair or re-set the floor spring so the door closes (and latches) ${C('8.2, 8.4')}; failure / incorrect set-up of the closer ${RN(5)}`],
  hold: ['FDIS: hold-back device unsuitable or not working', `Fit a suitable hold-back device correctly and make it work ${C('9.1, 9.2')}`],
  hingefit: ['FDIS: hinges / pivots unsuitable, not fitted correctly or modified', `Fit suitable hinges / pivots correctly ${C('10.1, 10.4')}`],
  hingemiss: ['FDIS: hinges, screws, bearings or pins missing', `Supply and fit the missing hinges, screws, bearings or pins ${C('10.2')}; leaf dropped due to loose hinge fixing ${RN(13)}; split lipping at hinge screws ${RN(15)}`],
  hingewear: ['FDIS: hinges damaged or worn', `Replace worn hinges causing the leaf to drop / gap issues ${RN(8)}`],
  sealfit: ['FDIS: intumescent fire seals unsuitable', `Fit suitable intumescent fire seals ${C('11.1')}; perimeter seals ${RN(11)}`],
  seal: ['FDIS: fire seals damaged, missing or not fitted correctly', `Replace damaged / partly missing perimeter intumescent seals ${RN(11)}`],
  smokefit: ['FDIS: smoke seals unsuitable', `Fit suitable smoke seals ${C('12.1')}; additional smoke sealing required ${RN(22)}`],
  smoke: ['FDIS: smoke seals damaged or not fitted correctly', `Replace damaged smoke seals ${RN(22)}; perimeter intumescent / smoke seals damaged or partly missing ${RN(11)}`],
  smokegap: ['FDIS: smoke seals do not fill the gaps when closed', `Add smoke sealing so all relevant gaps are filled with the door closed ${RN(22)}`],
  bottom: ['FDIS: door bottom seal unsuitable, damaged or not closing the gap', `Repair or fit a suitable door bottom seal that closes the gap ${C('13.1–13.4')}; additional smoke sealing required ${RN(22)}`],
  letter: ['FDIS: letterplate unsuitable, damaged or not working', `Fit a suitable letterplate correctly and make it work ${C('14.1–14.4')}`],
  handle: ['FDIS: handle unsuitable, loose or fixings missing', `Fit a suitable handle, retained correctly with all fixings ${C('15.1, 15.2')}`],
  plate: ['FDIS: push / kick plate compromises the door', `Fit push / kick plates suitable for the door, installed without compromising its integrity ${C('16.1–17.2')}`],
  bolt: ['FDIS: bolt unsuitable, not fitted correctly or damaged', `Fit a suitable bolt correctly ${C('18.1–18.3')}; door bolt / socket misaligned ${RN(12)}`],
  hwint: ['FDIS: hardware intumescent pack missing or damaged', `Fit suitable intumescent packs to the relevant hardware, correctly fitted ${C('19.1–19.3')}`],
  atg: ['FDIS: air transfer grille unsuitable, damaged or modified', `Fit a suitable air transfer grille correctly ${C('20.1–20.3')}`],
  astragal: ['FDIS: astragal / angle stop unsuitable, damaged or modified', `Fit a suitable astragal / angle stop correctly ${C('21.1–21.3')}`],
  edge: ['FDIS: edge protector unsuitable, damaged or modified', `Fit a suitable edge protector correctly ${C('22.1–22.4')}`],
  bind: ['FDIS: door does not swing freely, binds on frame, door or floor', `Correct the cause: twisted / bowed leaf ${RN(6)}; swollen leaf ${RN(7)}; worn hinges ${RN(8)}; incorrect gaps from installation or frame movement ${RN(9)}; dropped leaf ${RN(13)}`],
  shut: ['FDIS: door does not close completely', `Correct the cause: closer ${RN(5)}; twisted / bowed leaf ${RN(6)}; swollen leaf ${RN(7)}; latch / keep misaligned ${RN(12)}`],
  tag: ['FDIS: identity tag / label missing or not legible', `Fit a legible identity tag / label / RFID device ${C('24.1')}`],
  sign: ['FDIS: fire door signage not present', `Fit appropriate fire door signage ${RN(19)}`],
  wedge: ['FDIS: door wedged open', `Remove the wedge and tell the Responsible Person ${C('24.3')}`],
  blocked: ['FDIS: door not accessible / blocked', `Clear the door and tell the Responsible Person ${C('24.4')}`],
  install: ['FDIS: door not firmly or correctly installed', `Refix the door / frame firmly ${C('25.1')}; doorset damaged or non-fire rated: replace the doorset ${RN(18)}`],
  wallgap: ['FDIS: gaps / smoke paths around the door assembly', `Refit the architrave / improve the fire stopping between the frame and the structural opening ${RN(16)}`],
};

// [section, [[n, text, defect key]]]
const SECTIONS = [
  ['FRAME', [['1.1', 'Rust free (where relevant)', 'frame'], ['1.2', 'Not improperly modified', 'frame'], ['1.3', 'Hardware preparation correct', 'prep'], ['1.4', 'Hardware fixed correctly for correct door gaps', 'hwgaps']]],
  ['DOOR', [['2.1', 'Fixed, aligned correctly & fits frame correctly', 'fit'], ['2.2', 'Undamaged', 'leaf'], ['2.3', 'Rust free (where relevant)', 'leaf'], ['2.4', 'Not improperly modified', 'leaf'], ['2.5', 'Hardware preparation correct', 'prep'], ['2.6', 'Hardware fixed correctly for correct door gaps', 'hwgaps']]],
  ['GLAZING', [['3.1', 'Suitable glass is fitted correctly', 'glass'], ['3.2', 'Glazing undamaged', 'glass']]],
  ['GLAZING INSTALLATION', [['4.1', 'Suitable glazing installation is fitted correctly', 'glazsys'], ['4.2', 'Glazing installation is undamaged', 'glazsys'], ['4.3', 'Glazing installation not improperly modified', 'glazsys']]],
  ['LOCKSET / LATCH', [['5.1', 'Suitable lockset/latch is fitted correctly', 'lockfit'], ['5.2', 'Operates correctly engaging & releasing etc.', 'latch'], ['5.3', 'Lockset/latch has no missing parts/strikes/screws', 'lockparts'], ['5.4', 'Undamaged', 'lockdmg'], ['5.5', 'Not improperly modified', 'lockdmg']]],
  ['PANIC SET', [['6.1', 'Suitable panic set is fitted correctly', 'panicfit'], ['6.2', 'Operates correctly engaging & releasing etc', 'panicop'], ['6.3', 'No missing parts, screws etc', 'panicparts'], ['6.4', 'Not improperly modified', 'panicfit']]],
  ['CLOSER', [['7.1', 'Suitable closer is fitted correctly', 'closerfit'], ['7.2', 'Suitably adjusted', 'closer'], ['7.3', 'Undamaged and not improperly modified', 'closerfit'], ['7.4', 'Door closes correctly (and latches where latch fitted)', 'closer'], ['7.5', 'Door can be opened easily', 'force']]],
  ['FLOOR SPRING', [['8.1', 'Suitable floor spring is fitted correctly', 'springfit'], ['8.2', 'Suitably adjusted', 'spring'], ['8.3', 'Undamaged and not improperly modified', 'springfit'], ['8.4', 'Door closes correctly (and latches where latch fitted)', 'spring'], ['8.5', 'Door can be opened easily', 'force']]],
  ['HOLDBACK DEVICE', [['9.1', 'Holdback device is suitable and fitted correctly', 'hold'], ['9.2', 'Holdback device functions correctly', 'hold']]],
  ['HINGES / PIVOTS', [['10.1', 'Suitable hinges/pivots fitted correctly', 'hingefit'], ['10.2', 'No missing hinges/screws/bearings/hinge pins', 'hingemiss'], ['10.3', 'Undamaged and show no excess wear', 'hingewear'], ['10.4', 'Not improperly modified', 'hingefit']]],
  ['FIRE SEALS', [['11.1', 'Intumescent fire seals are suitable', 'sealfit'], ['11.2', 'Fire seals fitted correctly to door/frame', 'seal'], ['11.3', 'Fire seals undamaged', 'seal']]],
  ['SMOKE SEALS', [['12.1', 'Smoke seals are suitable', 'smokefit'], ['12.2', 'Smoke seals fitted correctly to door/frame', 'smoke'], ['12.3', 'Smoke seals fill all relevant gaps in door closed position', 'smokegap'], ['12.4', 'Smoke seals are undamaged', 'smoke']]],
  ['DOOR BOTTOM SEALS', [['13.1', 'Door bottom seal is suitable', 'bottom'], ['13.2', 'Door bottom seal fitted correctly', 'bottom'], ['13.3', 'Door bottom seal closes gap when door closed', 'bottom'], ['13.4', 'Door bottom seal is undamaged', 'bottom']]],
  ['LETTERPLATE', [['14.1', 'Letterplate is suitable', 'letter'], ['14.2', 'Letterplate is installed correctly', 'letter'], ['14.3', 'Letterplate is undamaged and not improperly modified', 'letter'], ['14.4', 'Letterplate functions correctly', 'letter']]],
  ['HANDLE FURNITURE', [['15.1', 'Handle suitable and operating correctly', 'handle'], ['15.2', 'Handle retained correctly & not loose/missing fixings etc', 'handle']]],
  ['PUSH PLATE', [['16.1', 'Push plates suitable for this door and not compromising door integrity', 'plate'], ['16.2', 'Installation not compromising door integrity', 'plate']]],
  ['KICKPLATE', [['17.1', 'Kickplates suitable for this door and not compromising door integrity', 'plate'], ['17.2', 'Installation not compromising door integrity', 'plate']]],
  ['BOLT', [['18.1', 'Bolt is suitable', 'bolt'], ['18.2', 'Bolt is installed correctly', 'bolt'], ['18.3', 'Bolt is undamaged and not improperly modified', 'bolt']]],
  ['HARDWARE INTUMESCENT PACK', [['19.1', 'Suitable intumescent packs are fitted to relevant hardware', 'hwint'], ['19.2', 'Intumescent is correctly fitted', 'hwint'], ['19.3', 'Intumescent is undamaged and not improperly modified', 'hwint']]],
  ['AIR TRANSFER GRILLE', [['20.1', 'Air transfer grille is suitable', 'atg'], ['20.2', 'Air transfer grille is fitted correctly', 'atg'], ['20.3', 'Air transfer grille is undamaged and not improperly modified', 'atg']]],
  ['ASTRAGAL / ANGLE STOP', [['21.1', 'Astragal/angle stop/etc is suitable', 'astragal'], ['21.2', 'Installation is correct', 'astragal'], ['21.3', 'Components are undamaged and not improperly modified', 'astragal']]],
  ['EDGE PROTECTOR', [['22.1', 'Edge protector is suitable', 'edge'], ['22.2', 'Edge protector is installed correctly', 'edge'], ['22.3', 'Edge protector is undamaged (insofar as not compromising door integrity)', 'edge'], ['22.4', 'Edge protector has not been improperly modified', 'edge']]],
  ['DOOR FUNCTION', [['23.1', 'Door functions correctly & swings freely', 'bind'], ['23.2', 'Does not bind on frame or other door or floor', 'bind'], ['23.3', 'Door closes completely', 'shut']]],
  ['OTHER DETAIL', [['24.1', 'Identity tag/label/RFID device in place & legible', 'tag'], ['24.2', 'Door is correctly signed', 'sign'], ['24.3', 'Door not wedged open', 'wedge'], ['24.4', 'Door is accessible, not blocked etc', 'blocked']]],
  ['WALL INTERFACE', [['25.1', 'Insofar as can be ascertained the door is firmly and correctly installed', 'install'], ['25.2', 'No visible gaps /smoke paths around the fire door assembly', 'wallgap']]],
];

let i = 0;
export const FDIS_QUESTIONS = SECTIONS.flatMap(([sec, rows]) => rows.map(([n, text, k]) => ({ id: `fdis-${++i}`, text: `${sec}: ${text} ${C(n)}`, defect: D[k][0], section: sec })));
export const FDIS_SECTIONS = SECTIONS.map(([sec]) => sec);
export const FDIS_TEMPLATE = {
  base: 'fd', name: 'Fire doors – FDIS 86 point inspection', item: 'Door', report: 'FDIS Fire Door Inspection Report',
  sections: true, // the pin shows a heading per section with "Section N/A" (FDIS sections such as panic set or floor spring often don't apply)
  questions: FDIS_QUESTIONS,
  extraDefects: Object.values(D),
};
