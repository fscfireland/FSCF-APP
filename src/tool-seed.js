// The owner's tools from his "FSCF Ireland Stock List.xlsx" in Google Drive (category "Tools & site consumables",
// rows TLS-009 to TLS-014; owner, 14 Dec 2026: "use it to add tools to my tool list … with their cost, some I might
// have on there already"). Cost = last cost paid ex VAT, from the supplier invoice named on that sheet. Drill bits,
// gloves, tape, dust sheets and rubble sacks (TLS-001 to TLS-008) are consumables, so they are not tools.
// Added once per device by main.js (seedTools); a tool the owner already has with a matching name is filled in, not doubled.
export const SEED_TOOLS = [
  // [key, name, make / model, category, supplier code, cost € ex VAT, bought, supplier, invoice, words that find an existing tool]
  ['tls009', 'Screwdriver bit set, 32 piece', 'BS32/DT', 'Hand tool', '02075', 13.79, '2026-07-16', 'James R Frazer Ltd (Frazers)', 'I01574070', ['bit set']],
  ['tls010', 'Angle grinder 18V brushless (bare unit)', 'DeWalt DCG405N', 'Power tool', 'DCG405N-XJ', 154.99, '2026-05-18', 'Caulfield Industrial', '26455497', ['angle grinder', 'dcg405']],
  ['tls011', 'Pro bar 24"', 'Hilka', 'Hand tool', 'HILKA24', 13.14, '2026-10-14', 'James R Frazer Ltd (Frazers)', 'I01598025', ['pro bar', 'pry bar', 'wrecking bar', 'hilka']],
  ['tls012', 'Mitre box, small', 'CT22', 'Hand tool', 'LIMB1010', 4.6, '2026-08-27', 'James R Frazer Ltd (Frazers)', 'I01585705', ['mitre box', 'miter box']],
  ['tls013', 'Bench grinder 150mm 240V', 'Titan', 'Power tool', '549VV', 30.85, '2026-09-28', 'Screwfix Ireland', 'N3191300650', ['bench grinder']],
  ['tls014', 'Rivet nut setting pliers set', 'Wurth HES412', 'Hand tool', '5964094803', 220, '2026-07-02', 'Wurth Ireland', '4140635539', ['rivet']],
];
export const TOOL_SEED_SRC = 'FSCF Ireland Stock List.xlsx (Google Drive)';
