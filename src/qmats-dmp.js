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
