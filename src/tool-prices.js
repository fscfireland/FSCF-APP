// Guideline replacement costs (new, € ex VAT) for the owner's tools (owner, 23 Dec 2026: "go online and find a guideline
// replacement cost, average will do"). Tool ids from his backup of 21/12/2026. [id, € ex VAT, how it was found].
// "online" = average of current Irish / EU shop prices found 23/12/2026, inc-VAT prices divided by 1.23;
// "estimate" = typical shop price for a plain hand tool, not looked up one by one. Filled only where no figure is set.
export const TOOL_PRICE_DATE = '23/12/2026';
const O = (shops) => `online average (${shops})`;
const E = 'estimate, typical shop price (not looked up)';
export const TOOL_PRICES = [
  ['tool-061bd8bb-0c09-4f15-84a1-2c997d154c30', 206, O('DeWalt DCH253N bare: Everyday Welding, Toolfix, DIY.ie, EPT')],
  ['tool-b9b7fe1c-9d0e-451e-a591-f1a4f0a64ad9', 206, O('DeWalt DCH253N bare: Everyday Welding, Toolfix, DIY.ie, EPT')],
  ['tool-74da9168-e388-4cf3-8687-708290ca3b19', 504, O('DeWalt DCS520N bare: Mallow Tools, Toolfix')],
  ['tool-365e0039-8ece-4712-a713-5f3bcdee2df3', 178, O('DeWalt DCS334N bare: Screwfix, Hunt Office, DIY.ie')],
  ['tool-4e289f1a-7f72-4dce-928c-a016478009e0', 102, O('DeWalt DCD796N bare: Toolfix, Walsh Plant, Keans')],
  ['tool-6b42d62f-39e8-4ee2-908f-5bac7f6b6964', 102, O('model not recorded, priced as DeWalt DCD796N bare: Toolfix, Walsh Plant, Keans')],
  ['tool-7f2b645a-77cb-4e16-b760-8df31f16cb71', 790, O('Makita 2012NB: Caulfield Industrial, Klium')],
  ['tool-cbe02591-5f5b-49c5-9bdd-b1e8d4024e23', 410, O('Tormek T-4: Tormek, Strahan, Probois, Sautershop')],
  ['tool-964130fd-6790-4fea-9656-2ad7a77f1697', 203, O('DeWalt DCS369N bare: Keans, Walsh Plant, Drinagh Hardware')],
  ['tool-bfcbd771-043d-49d0-9589-94734f7ae823', 103, O('DeWalt DCV517N bare: Coolblue, Tooriistamaailm, PriceSpy')],
  ['tool-d3df70cf-cd83-40c9-98c7-73fd1b873040', 103, O('DeWalt DCV517N bare: Coolblue, Tooriistamaailm, PriceSpy')],
  ['tool-8eadf824-0461-47f6-bdfe-d81d3db90c7a', 218, O('DeWalt DCV584L bare: PriceSpy, RS, Hunt Office')],
  ['tool-e96b9edf-7edb-44bb-8db2-6de12ff717e6', 324, O('DeWalt DCW604NT bare: Screwfix, Ted Johnsons, Tool Depot, Toolfix, Walsh Plant')],
  ['tool-a7458189-1dd7-41b1-be72-0394e187c93c', 348, O('DeWalt DCN660N bare: Walsh Plant, Toolfix, Keans, Tool Depot')],
  ['tool-dc2b63a1-6011-49fe-a83d-f5ae043dd359', 277, O('DeWalt DW089K: Joe McKenna, Toolfix, Everyday Welding, Powertools Ireland')],
  ['tool-c15cb261-af1f-4186-8b21-b476b099db13', 148, O('DeWalt DCS380N bare: Screwfix, Klium, PriceSpy')],
  ['tool-b2f2e5e1-96c4-4390-a36c-61b4bd1dc3cf', 211, O('DeWalt DCS355N bare: DIY.ie, RS; prices vary a lot')],
  ['tool-c01f5bab-a1f7-4658-9c74-4134e86864c3', 611, O('Bosch GSH 11 E: Tool Depot, Toolfix, Mallow Tools, Caulfield, Everyday Welding')],
  ['tool-b1c3fe23-7362-4b82-a7e2-847beece8ed8', 131, O('Bosch GEX 150 AC 110V: Screwfix; model now discontinued')],
  ['tool-bb436f28-3232-40bf-9d4a-ff9275b6d72f', 302, O('Sauter FK 100, without calibration certificate: RS, Buerklin')],
  ['tool-c059c260-8938-48d2-811b-74427fa42aa0', 114, O('D26441 discontinued, priced as DeWalt DWE6411 palm sander: RS, Misterworker')],
  ['tool-fdccec2b-73bb-43aa-9250-04986ee8f9ac', 224, O('DeWalt DW331K: RS, Fruugo, Homeland')],
  ['tool-9dfbeda0-e92c-4b81-b4b0-6c40fcd46214', 180, O('DeWalt DWH161N bare: Coolblue, Klium, Farnell')],
  ['tool-3bb96ce2-d19b-4e0d-9f2b-b50ce9624e5b', 43, O('DeWalt DCB115: Toolfix, Ted Johnsons, Mallow Tools, Watson Hire')],
  ['tool-eb6c0895-60c4-4467-99e8-5f5b25f5f22c', 30, O('DeWalt DCB116: UK shops only, GBP converted')],
  ['tool-3b5cea99-2db6-480a-a6ea-03c24db02572', 133, O('Bosch GMS 120: Toolfix, Everyday Welding, RS, Tool Depot')],
  ['tool-99fc8114-39e5-449c-80df-a08779102f1b', 86, O('Trend PH/JIG: Toolfix, Caulfield, Screwfix')],
  ['tool-815ebb74-e0ac-4771-97ac-486feb83e140', 9, O('Amtech S1725 60W: UK shop, GBP converted')],
  ['tool-2e8d0a53-3502-41d3-b931-fb4455f3cd4c', 49, O('DeWalt TSTAK box: Keans, Everyday Welding, Watson Hire')],
  ['tool-7b448bb9-1a1b-4c82-a7e2-847beece8ed8', 49, O('DeWalt TSTAK box: Keans, Everyday Welding, Watson Hire')],
  ['tool-a9b003cd-47c4-4a59-8b5f-5d5fa8c760c3', 196, O('4 x DeWalt TSTAK box at €49: Keans, Everyday Welding, Watson Hire')],
  ['tool-820fbb24-d67a-4807-95d9-643a99af987c', 51, O('4-step aluminium step ladder: Ganlys, Homevalue; Waku not sold in Ireland online')],
  ['tool-de1cf6ac-2777-4b17-a6df-3619e81fa91b', 71, O('50m 240V cable reel: Everyday Welding, Micks Garage')],
  ['tool-e44e45b9-a301-4384-ae2a-45d9909e5a46', 93, O('Stanley FatMax 1800mm level: Mallow Tools, Homevalue, Ted Johnsons')],
  ['tool-9eadc390-dad7-4f46-a969-7ad5fb7d774f', 31, 'priced as the Titan bench grinder bought 28/09/2026 (€30.85 ex VAT, stock list)'],
  ['tool-f231ed6d-5e32-4042-8f8f-dda10a5a845c', 24, E],
  ['tool-1db870fe-3658-4ff0-822b-e62be45a44bc', 12, E],
  ['tool-8402452f-1702-4720-83b0-47cba45dcf80', 28, E],
  ['tool-0ceb9fbb-da8d-462f-a5c1-100a5d42264f', 49, E],
  ['tool-dfa5e2f7-7bac-4f3f-a22d-1495ca21dd2e', 25, E],
  ['tool-7f236e0d-7c47-4fe8-9504-75e0fa5957f5', 16, E],
  ['tool-0193445b-aa1e-42aa-b665-5ee40d31d08f', 10, E],
  ['tool-0d6b4347-1537-4366-9d6b-82c8235c0ebe', 12, E],
  ['tool-6386faa7-98b2-43ed-aac3-d3df559e3061', 12, E],
  ['tool-fd78cabd-1542-41e4-8798-c5372b486001', 12, E],
  ['tool-ed1aeb6e-9fe7-44e9-b18b-d33447ffd262', 15, E],
  ['tool-124c8c07-8ef7-403b-8ba8-d50772bb1aa0', 73, E],
  ['tool-156a9d8f-2c43-4798-bd0e-0a9085181283', 12, E],
  ['tool-16dbdf5b-e537-46ee-b28d-8176bae2a4d3', 24, E],
  ['tool-1706ebfd-4820-4592-8402-1a136e81adb0', 8, E],
  ['tool-184c64f1-3760-4e40-9618-e0271d9e9a9c', 8, E],
  ['tool-d412ddef-6f57-4f5c-bcd5-255cf2ed4926', 6, E],
  ['tool-18ba8628-ed92-47b5-8356-a847b1ffc803', 5, E],
  ['tool-22f68130-f6a1-4b84-8cbd-7872f1585f2d', 8, E],
  ['tool-252b7e6b-2205-4832-b2fc-6ea2705913df', 12, E],
  ['tool-2a56abad-acd2-424d-84d8-c63916fe2906', 65, E],
  ['tool-2e24ef89-d05c-4e81-b39f-90a9ffd6cb38', 33, E],
  ['tool-623eb020-52d5-4c0e-8e91-8b8f58a97d5f', 16, E],
  ['tool-e58ff28c-4218-4dee-9923-4c3648ed46a4', 16, E],
  ['tool-be2df086-1d4c-4692-81c9-d74ce601bad8', 15, E],
  ['tool-711e4452-991d-4510-88c8-c4e21d8cef8b', 20, E],
  ['tool-717d39e2-bcc4-4b9e-b0b6-14c2f7140b4c', 12, E],
  ['tool-9ebf53fa-4017-4a8f-b25a-580a94579ed1', 10, E],
  ['tool-7f253931-2734-485e-89b8-10eef2e50b1d', 10, E],
  ['tool-814144ce-71f0-4820-a94e-91ff2891bd38', 8, E],
  ['tool-89db4c7d-8676-4361-a984-41465e9e180e', 6, E],
  ['tool-8d6ddefc-653b-44c8-8f3c-ae38fe0cec7e', 12, E],
  ['tool-97a12808-251c-49ee-acf5-3ce01f116e63', 16, E],
  ['tool-a5552de5-4b27-4b2f-9812-71dd4a36657f', 8, E],
  ['tool-aacd221f-afcf-4447-9a78-3e28d29a90a0', 49, E],
  ['tool-ac835ef6-5e87-4ed9-9b2e-0ebcca875845', 33, E],
  ['tool-b455d3da-6ab1-45d2-9eb6-9628fdf058f1', 24, E],
  ['tool-b5dcd976-3b53-467a-b3a2-95a6b2905e55', 49, E],
  ['tool-f5b245bf-d832-45e0-b936-2097c0d5be0c', 16, E],
  ['tool-90ad5b39-947e-43d4-9f41-9faeed3c3c16', 16, E],
  ['tool-ef7dc44f-a2c0-4e9e-bb48-5a1697819366', 10, E],
  ['tool-f041444e-3a95-4f57-ab1e-d4235d0fc3f2', 8, E],
  ['tool-caf8ff30-1868-4221-9f86-fb564760c8dc', 5, E],
];
// Second batch (owner, 23 Dec 2026: "research the Hoffmann and Tregarne"). GBP at about €1.16, USD at about €0.86.
export const TOOL_PRICES2 = [
  ['tool-d85dca14-0995-4d37-ac70-60d5bd73a63f', 1730, 'online average (Hoffmann X-Line 20 new: J. Jackson Tools Ireland €1,883 ex VAT, Lionpic UK £1,310–£1,626 ex VAT, 1a Tools Germany €1,928 inc VAT; used about €1,650, Nov 2024)'],
  ['tool-5a1102a8-1083-40b5-b600-c82f01f05898', 6100, 'online average (Tregarne Woodwelder new: UK RRP £4,850 + VAT, Wurth Baer USA $7,700, Specialty Tools USA $6,995–$8,000; used in the UK £2,300–£3,240)'],
];
// Third batch (owner, 23 Dec 2026: "find the DeWalt DE7024 stand price too"). DE7024-XJ = work support / stop arm for the
// DE7023 / DE7033 mitre saw leg stand, not a whole stand.
export const TOOL_PRICES3 = [
  ['tool-b570720c-4849-4a0a-b4bb-aba4efed12f2', 64, 'online average (DeWalt DE7024-XJ work support stop for the DE7023 / DE7033 mitre saw leg stand, not a whole stand: ITS £41.65, Data Power Tools £41.25, Lawson HIS £47.14, Klium €69.75–€72.89, RS Ireland €86.74, all ex VAT)'],
];
// Fourth batch (owner, 26 Dec 2026: "need an update on tools value as I added more"): the tools added 21-26 Dec 2026 with no
// figure, read from his Drive backup of 26/12/2026. Irish shop prices found 26/12/2026, inc-VAT figures divided by 1.23.
const O4 = (shops) => `online average, 26/12/2026 (${shops})`;
const E4 = 'estimate, typical shop price (not looked up), 26/12/2026';
const B5 = O4('DeWalt DCB184 18V 5Ah: Keans, Murtaghs, DIY.ie, Toolfix, Power Tools Ireland');
const B2 = O4('DeWalt DCB183 18V 2Ah: Toolfix, Hunt Office, Power Tools Ireland');
const CH = O4('DeWalt DCB115 charger: Toolfix, Ted Johnsons, GHS Home Value, Watson Hire, Mallow Tools');
export const TOOL_PRICES4 = [
  ['tool-0864b488-610c-45a3-9697-bbd1606b639f', 59, O4('DeWalt DCB182 18V 4Ah: Power Tools Ireland, Toolfix, Walsh Plant, DIY.ie')],
  ['tool-0ebd9dd0-b74e-4673-b2c6-5d82141b509d', 63, B5],
  ['tool-6259839d-bb73-4f54-b1f1-9071e7eda501', 63, B5],
  ['tool-8586ce42-47df-4cc9-81b7-58e2ebf65a32', 63, B5],
  ['tool-f13d8c7a-3b81-451f-954d-13bd502d1698', 63, B5],
  ['tool-133ffbd9-2723-49fe-8669-ab2f3f1e223e', 37, B2],
  ['tool-4eaf938b-9636-4a1c-b035-f7bc1622bcf1', 37, B2],
  ['tool-52e08a1c-73e2-4242-8b1e-836344b07ae9', 120, O4('DeWalt DCB546 54V FlexVolt 6Ah: Toolfix, Walsh Plant, Keans')],
  ['tool-8d359cd6-05fd-4891-b0b3-51972e4fe069', 43, CH],
  ['tool-c77651cb-78d4-4776-9d98-4590eb6d1af3', 43, CH],
  ['tool-19b2dc0c-9238-4635-b9d6-6b42539ce42f', 504, 'priced as the bare DeWalt DCS520N (same as your other plunge saw; the batteries and charger of the T2 kit are listed as their own tools), online average (Mallow Tools, Toolfix), 23/12/2026'],
  ['tool-32c77f68-df79-4ea3-997c-a55ce4db530a', 203, 'online average (DeWalt DCS369N bare: Keans, Walsh Plant, Drinagh Hardware), 23/12/2026'],
  ['tool-80b8b6cc-2c28-468e-b88c-d4aa606d9f75', 178, 'online average (DeWalt DCS334N bare: Screwfix, Hunt Office, DIY.ie), 23/12/2026'],
  ['tool-45b04f92-169d-4ac8-8348-8110f952c99f', 146, O4('DeWalt DCS391N bare: Tool Depot, Heavins, EPT, Walsh Plant, Ted Johnsons, Country Life, Stakelums')],
  ['tool-569c0a31-4588-4193-bb33-0bd7099df301', 158, O4('model typed as DCP590, priced as the DeWalt DCP580N bare: Heavins, Keans, Tool Depot, Toolfix, Walsh Plant, Country Life, Woodies')],
  ['tool-6230e623-2e5a-40e9-9673-bb51fb780c9f', 96, O4('DeWalt DCF887N bare: Keans, DIY.ie, Walsh Plant, Ted Johnsons, Mallow Tools, Tool Depot')],
  ['tool-e96a10ff-b840-4a42-9206-4f1ce059b747', 102, 'model typed as DC796, priced as the DeWalt DCD796N bare (Toolfix, Walsh Plant, Keans), 23/12/2026'],
  ['tool-3d0aab99-61e5-4f82-a835-e52e54952494', 150, 'estimate, 26/12/2026: no Irish price found for the DeWalt DCW600N bare (RS UK £227 ex VAT is a trade list price; the DCW604NT with two bases is about €324 ex VAT in Ireland)'],
  ['tool-3fd6bd0d-ce8b-41c8-a42d-50a9eb02a52f', 115, O4('DeWalt DW088K: Caulfield Industrial, McMahons, TJ O\'Mahony, Screwfix, Walsh Plant, Toolfix, Tool Depot')],
  ['tool-06be8239-338c-48bf-b1c6-22920fa498fc', 76, O4('110V 3.3kVA site transformer: McMahons, MicksGarage (Draper)')],
  ['tool-97e9ddfe-70c2-4dc6-a128-c3002f20a4ec', 59, O4('110V 25m heavy duty reel / lead: Toolfix, Walsh Plant, Electrical Wholesaler, MicksGarage')],
  ['tool-6cfa8047-edd6-4d55-94c5-4e64514e0630', 44, O4('Stanley 70kg folding hand truck: Keans, Farnell Ireland, aio.lv')],
  ['tool-7b448bb9-1a1b-4c82-a178-61ad88747105', 35, E4 + ', the kit case only (DeWalt TSTAK case from the DCK206M2T kit); the drills are listed as their own tools'],
  ['tool-8c760986-72d7-47f2-88c5-a60b1ee119bb', 12, E4],
];
// Tools added by request (owner, 23 Dec 2026: "add the mitre saw leg stand and price it"). Model assumed from the DE7024-XJ
// arm he owns, which is made for the DE7023. [id, name, make, ident, cat, € ex VAT, how found]
export const TOOL_ADDS = [
  ['tool-seed-de7023', 'Mitre saw leg stand', 'Dewalt', 'DE7023', 'Other', 182, 'online average (DeWalt DE7023 universal leg stand: Walsh Plant, Toolfix, Tool Depot, McMahons, Everyday Welding, Caulfield Industrial). Model assumed from the DE7024 work support stop, which is made for the DE7023: change it if yours is a different stand'],
];
// Jobox (owner, 23 Dec 2026: "can you add a jobox with a pic"). Size not given: priced as the Jobox 2-652990 36" heavy-duty
// chest, the only Jobox found with an Irish euro price. Picture = a drawing made by the app (no web photo copied).
export const JOBOX = ['tool-seed-jobox', 'Jobox site chest', 'Jobox', '', 'Other', 825,
  'online (Jobox 2-652990 36" heavy-duty chest, Caulfield Industrial €1,014.75 inc VAT; size not given, so priced as the 36" chest: change it if yours is bigger or smaller)'];

// Second-hand values (owner, 23 Dec 2026: "add second-hand values for all my tools"). Used asking / sold prices were found for
// a few tools (USED_SEEN); the rest use a rule of thumb from those cases, since age and condition are not recorded:
// powered tools, plant and measuring gear 50 % of the replacement cost (new), hand tools and everything else 30 %.
export const USED_PCT = { power: 0.5, other: 0.3 };
export const USED_SEEN = {
  'tool-c01f5bab-a1f7-4658-9c74-4134e86864c3': [140, 'used Bosch GSH 11 E: eBay.de €150, resale.info auctions from €90–€160'],
  'tool-cbe02591-5f5b-49c5-9bdd-b1e8d4024e23': [380, 'used Tormek T-4: finn.no asking NOK 3,990–5,000 (about €340–€430)'],
  'tool-a7458189-1dd7-41b1-be72-0394e187c93c': [240, 'used DeWalt DCN660 bare: eBay sold US$280'],
  'tool-d85dca14-0995-4d37-ac70-60d5bd73a63f': [1650, 'used Hoffmann X-Line 20 (2021): resale.info €1,650, Nov 2024'],
  'tool-5a1102a8-1083-40b5-b600-c82f01f05898': [3200, 'used Tregarne Woodwelder: UK eBay sold £3,238, PicClick £2,300 (about €2,700–€3,750)'],
};
