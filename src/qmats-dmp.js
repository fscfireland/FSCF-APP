// Materials per question for the FIRE DAMPER check (owner, 23 Dec 2026: "do the materials under the question for dampers").
// Same shape as qmats.js (which is built from the owner's Excel and must not be hand-edited): question id →
// [[stock code | null, wording, qty]]. qty > 0 = ticked to start with, 0 = offered (USUAL) but not assumed;
// code null = an outcome note shown in words. Items and outcomes come from the damper check's own fail items and remedials
// (src/defaults.js, DEFAULT_KITS.dampers), which follow FSCF training module 21.12 Fire & Smoke Dampers, Rev 142.
// The fire stopping and cleaning items are codes already in the owner's stock list.
export const DMP_SRC = 'FSCF training module 21.12, Rev 142 (damper check fail items)';
export const DMP_Q = {
  'dmp-9': [['DMP-005', 'damper identification label; add it to the damper register', 1]],
  'dmp-1': [['DMP-003', 'access panel to suit the duct size, either side of the damper', 0]],
  'dmp-3': [['DMP-001', 'fusible link of the correct rating (commonly 72 °C)', 0], ['DMP-002', 'actuator to match the damper make and model', 0]],
  'dmp-10': [['TLS-015', 'clean and free off the blades / curtain', 0], ['TLS-016', 'clean and free off the blades / curtain', 0], [null, 'Replace the damper if full closure cannot be achieved', 0]],
  'dmp-2': [['DMP-004', 'replacement fire damper (I.S. EN 15650) if it cannot be made to close', 0], [null, 'Free off and repair; replace the damper if it cannot be made to close', 0]],
  'dmp-4': [['DMP-001', 'fusible link of the correct rating (commonly 72 °C)', 0], ['DMP-002', 'actuator to match the damper make and model', 0]],
  'dmp-5': [['DMP-004', 'replacement fire damper (I.S. EN 15650), size and type to match', 0]],
  'dmp-11': [[null, 'Reconnect the damper sleeve to the ductwork', 0]],
  'dmp-6': [['FST-002', 'fire stop around the damper and duct with a tested system', 1], ['FST-001', 'intumescent batt, where the tested detail uses one', 0]],
  'dmp-8': [[null, 'Connect the damper to the fire alarm interface', 0]],
  'dmp-12': [['TLS-015', 'clean the damper', 0], ['TLS-016', 'clean the damper', 0], [null, 'Agree a shorter inspection interval with the client', 0]],
  'dmp-13': [['DMP-006', 'test tag with the test date; log the result in the fire safety register', 1]],
  'dmp-14': [[null, 'Restore normal operation, record and tell the client', 0]],
  'dmp-7': [[null, 'Flag for discussion with client', 0]],
};
// new stock codes for dampers, added at 0 (supplier and price for the owner to set)
// [code, item, category, unit, note]
export const DMP_STOCK = [
  ['DMP-001', 'Fusible link, correct rating (commonly 72 °C), to suit the damper', 'Fire dampers', 'each', 'Rating and type to match the damper.'],
  ['DMP-002', 'Damper actuator, to match the damper make and model', 'Fire dampers', 'each', 'Voltage and spring return to match the damper.'],
  ['DMP-003', 'Duct access panel, to suit the duct size', 'Fire dampers', 'each', ''],
  ['DMP-004', 'Fire damper (I.S. EN 15650), size and type to match', 'Fire dampers', 'each', 'Bought per job: size, rating and type to match the one replaced.'],
  ['DMP-005', 'Damper identification label', 'Fire dampers', 'each', ''],
  ['DMP-006', 'Damper test tag (last test date)', 'Fire dampers', 'each', ''],
];

// FIRE ALARM and EMERGENCY LIGHTING (owner, 23 Dec 2026: "do the same for fire alarm and emergency lighting"). Items and
// outcomes come from each check's own fail items and remedials (src/defaults.js: alarm = I.S. 3218:2013, emlight = I.S. 3217:2013).
// Nothing is ticked to start with where the right part depends on the device (detector type, battery size): the operative picks.
export const FAEM_SRC = 'fire alarm (I.S. 3218:2013) and emergency lighting (I.S. 3217:2013) check fail items';
export const FAEM_Q = {
  'fa-1': [['FA-001', 'replacement device to match the system', 0], ['FA-002', 'replacement device to match the system', 0], ['FA-003', 'replacement device to match the system', 0], ['FA-004', 'replacement device to match the system', 0], ['FA-006', 'replacement device to match the system', 0], [null, 'Commission the device at the panel', 0]],
  'fa-2': [['FA-001', 'replacement detector', 0], ['FA-002', 'replacement detector', 0], ['FA-003', 'replacement detector', 0], ['FA-005', 'call point glass / element', 0]],
  'fa-3': [[null, 'Remove the obstruction / cover or relocate the device', 0]],
  'fa-4': [[null, 'Correct the zone / address shown at the panel', 0]],
  'fa-5': [['FA-006', 'replacement sounder / beacon', 0]],
  'fa-6': [['FA-007', 'replacement standby batteries, capacity to match the panel', 0], [null, 'Investigate and clear the panel fault', 0]],
  'fa-7': [['FA-008', 'zone chart', 0], ['FA-009', 'fire alarm logbook', 0]],
  'fa-8': [['FA-010', 'door release / interface', 0]],
  'em-1': [['EML-003', 'replacement luminaire', 0]],
  'em-2': [['EML-001', 'replacement battery pack', 0], [null, 'Check the supply to the luminaire', 0]],
  'em-3': [['EML-002', 'replacement lamp / LED module', 0], ['EML-003', 'replacement luminaire', 0]],
  'em-4': [['EML-001', 'replacement battery pack', 0], ['EML-003', 'replacement luminaire', 0]],
  'em-5': [['EML-007', 'exit sign legend (ISO 7010)', 0], ['EML-004', 'exit sign luminaire', 0]],
  'em-6': [['EML-003', 'additional emergency luminaire', 0]],
  'em-7': [['EML-005', 'test key switch', 1]],
  'em-8': [['EML-006', 'emergency lighting logbook', 1]],
};
// [code, item, category, unit, note]
export const FAEM_STOCK = [
  ['FA-001', 'Optical smoke detector, to match the system make and protocol', 'Fire alarm', 'each', ''],
  ['FA-002', 'Heat detector, to match the system make and protocol', 'Fire alarm', 'each', 'Fixed temperature or rate of rise to match the one replaced.'],
  ['FA-003', 'Multi-sensor detector, to match the system make and protocol', 'Fire alarm', 'each', ''],
  ['FA-004', 'Manual call point, to match the system', 'Fire alarm', 'each', ''],
  ['FA-005', 'Call point glass / resettable element', 'Fire alarm', 'each', ''],
  ['FA-006', 'Sounder / beacon, to match the system', 'Fire alarm', 'each', ''],
  ['FA-007', 'Standby battery 12V sealed lead acid, capacity to match the panel', 'Fire alarm', 'each', 'Capacity from the panel label.'],
  ['FA-008', 'Fire alarm zone chart', 'Fire alarm', 'each', ''],
  ['FA-009', 'Fire alarm logbook', 'Fire alarm', 'each', ''],
  ['FA-010', 'Door release (mag lock) / interface unit, to match', 'Fire alarm', 'each', ''],
  ['EML-001', 'Emergency luminaire battery pack, to match the fitting', 'Emergency lighting', 'each', 'Voltage, capacity and connector to match.'],
  ['EML-002', 'Emergency lamp / LED module, to match the fitting', 'Emergency lighting', 'each', ''],
  ['EML-003', 'Emergency luminaire, rated duration to match (1 h or 3 h)', 'Emergency lighting', 'each', 'Maintained / non-maintained and type to match the one replaced.'],
  ['EML-004', 'Emergency exit sign luminaire', 'Emergency lighting', 'each', ''],
  ['EML-005', 'Emergency lighting test key switch', 'Emergency lighting', 'each', ''],
  ['EML-006', 'Emergency lighting logbook', 'Emergency lighting', 'each', ''],
  ['EML-007', 'Exit sign legend / pictogram (ISO 7010), to suit the luminaire', 'Emergency lighting', 'each', ''],
];
