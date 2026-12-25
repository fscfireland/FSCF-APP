// Quote / invoice terms and conditions (page 2 of every quote PDF and Excel tab).
// Wording = the owner's own three sets in his INVOICES AND QUOTES workbook (REV 81, 25 Dec 2026):
// FIRE DOOR WORKS (21 clauses), FIRE DOOR INSPECTION (21) and FIRE RISK ASSESSMENT (21; clause 18 named one
// client, made general here). Clause 22 LATE PAYMENT added 25 Dec 2026 (owner asked for terms on every quote):
// S.I. No. 580 of 2012, Regs 4, 5 and 9 + Schedule (checked on irishstatutebook.ie 25 Dec 2026).
// When a workbook is imported, its FD WORKS / FD INSP QUOTE SAMPLE clauses are used instead (they are his
// latest edit); the late payment clause is added to them if they have none.

export const LATE_PAYMENT = 'LATE PAYMENT — Invoices not paid by the due date carry statutory interest at the European Central Bank reference rate plus 8 percentage points and fixed recovery compensation of €40, €70 or €100, depending on the amount owed. ‖ (European Communities (Late Payment in Commercial Transactions) Regulations 2012, S.I. No. 580 of 2012, Regs 4, 5 and 9 and the Schedule)';
// ‖ = the rest is a regulation reference: printed as written (not in capitals), see quotes.js
export const plainClause = (c) => c.replace(' ‖ ', ' ');

const WORKS = [
  'SCOPE — The price covers only the remedial repairs, replacements or installation items expressly listed on page 1 and any attached written schedule. Anything not itemised is excluded unless agreed in writing.',
  'SURVEY BASIS — Pricing is based on information and visible conditions available when the quote was prepared. Dimensions, quantities, door references, ratings, handing and site conditions must be confirmed before ordering or manufacture.',
  'CLIENT INFORMATION — The client must provide available fire strategy information, door schedules, certification, test evidence, drawings, specifications and any asbestos or hazardous-material information relevant to the works.',
  'EXISTING DOORSETS — Remedial work to an existing doorset does not create or restore certification where the original identity, construction or evidence cannot be verified. FSCF Ireland Ltd will record limitations where evidence is absent.',
  'CERTIFICATION & EVIDENCE — New products and components will be selected and installed to the agreed specification and available evidence. Overall doorset certification depends on compatible components, approved configurations and retained documentation.',
  'COMPATIBILITY — Ironmongery, seals, glazing systems, closers, locks, intumescent materials and other components must be compatible with the relevant doorset evidence. Substitutions require written approval before installation.',
  'APPROVALS — The client, designer or responsible fire professional must approve ratings, performance requirements, finishes, access-control interfaces and deviations before procurement where these are not already defined.',
  'DIMENSIONS & TOLERANCES — Final manufacture or ordering dimensions are subject to site measurement. Existing openings, walls, floors and frames may be out of square or outside tolerances and can require additional work.',
  'CONCEALED CONDITIONS — The price excludes unknown defects behind architraves, frames, linings, finishes or substrates, including missing fire stopping, unsuitable fixings, damaged structure, asbestos or concealed services.',
  'CALL-OUTS & VARIATIONS — Unless otherwise quoted, the call-out charge is €130 for the first hour and €65 for each subsequent hour or part thereof. Materials, specialist equipment, parking, tolls and exceptional travel are additional. Attendance covers investigation and work reasonably achievable during the booked time; it does not guarantee permanent repair where parts, approvals or further works are required. Out-of-hours or emergency attendance must be agreed separately.',
  'ACCESS & WORKING AREA — The client must provide safe, clear access, suitable working space, welfare facilities, keys, permits, escorts, parking and authority to isolate alarms or access-control systems where required.',
  'CLIENT PREPARATION — Furniture, personal items, security equipment and obstructions must be removed or protected by the client unless included. Costs caused by unavailable work areas or repeated attendance may be charged.',
  'HEALTH & SAFETY — Works are subject to site rules, risk assessment and safe conditions. FSCF Ireland Ltd may stop or postpone work where hazards, suspected asbestos or unsafe access are identified.',
  'PROGRAMME — Start and completion dates are estimates until access, approvals, materials and purchase orders are confirmed. Lead times and delays outside reasonable control may alter the programme.',
  'MAKING GOOD — Unless expressly included, the price excludes plastering, extensive carpentry, flooring, tiling, electrical work, alarm programming, access-control work, specialist decoration and making good by other trades.',
  'FINISHES — Minor touch-up associated with FSCF Ireland Ltd’s work may be included only where stated. Full repainting, colour matching and decoration of doors, frames, walls or architraves are excluded unless itemised.',
  'WASTE & PROTECTION — Standard work-area protection and removal of FSCF Ireland Ltd’s packaging or minor waste are included where stated. Skips, hazardous waste and disposal of existing doorsets are excluded unless itemised.',
  'THIRD-PARTY WORKS — FSCF Ireland Ltd is not responsible for defects, delays or damage caused by others, or for later alterations that affect performance. Other contractors must not modify completed fire-door work without review.',
  'HANDOVER — Handover information will reflect the agreed scope and evidence available. The client remains responsible for maintaining the fire-door register, inspection regime, certification records and future maintenance.',
  'PAYMENT & TITLE — Payment is due in accordance with the quote. Materials and goods remain the property of FSCF Ireland Ltd until paid for in full, to the extent permitted by law and the agreed contract.',
  'ACCEPTANCE — A purchase order, written instruction, deposit payment, site access or signed acceptance confirms agreement to the quotation, scope, exclusions, variations process and these terms and conditions.',
];

const INSP = [
  'SCOPE — The quoted service is a visual, non-destructive inspection of the stated fire doors against the agreed inspection checklist and the guidance referenced in the issued report.',
  'ACCESS — The client must provide safe, unobstructed access to every listed door, both faces where possible, along with keys, permits, escorts and relevant site information. Inaccessible doors will be recorded but not fully inspected.',
  'DOOR SCHEDULE — The client is responsible for confirming the site, door count, door references and areas to be inspected. Additional or repeat visits caused by an incomplete schedule may be charged separately.',
  'VISUAL LIMITATION — The inspection covers conditions visible and reasonably accessible on the inspection date. It does not include destructive opening-up, removal of architraves, finishes, ironmongery or concealed components unless separately agreed.',
  'CONCEALED DEFECTS — FSCF Ireland Ltd cannot confirm concealed frame fixings, substrate condition, fire stopping, internal construction or other hidden defects from a visual inspection.',
  'CERTIFICATION — The inspection is not product certification, fire testing, a fire-risk assessment, a design appraisal or a declaration that a doorset is certified. Certification, test evidence and maintenance records remain the client’s responsibility.',
  'IDENTIFICATION — Where labels, plugs, markings or traceable evidence are absent, damaged or illegible, the report may record the fire rating or product identity as unverified.',
  'MEASUREMENTS — Gap and condition measurements are representative readings taken at accessible points. Movement, use, temperature, floor finishes and later adjustment may change the condition after inspection.',
  'SNAPSHOT IN TIME — Findings describe the condition observed on the inspection date only. Damage, misuse, adjustment, building movement or other works after that date are outside the report.',
  'REPORT PURPOSE — Recommendations identify observed defects and suggested next actions. They are not a substitute for project-specific design, manufacturer instructions, certification evidence or approval by the responsible fire professional.',
  'REMEDIAL WORKS — Unless expressly itemised, the fee excludes repairs, replacement parts, decoration, access equipment, opening-up, making good, waste disposal, specialist testing and reinspection after works.',
  'THIRD-PARTY WORKS — FSCF Ireland Ltd is not responsible for workmanship, products or alterations carried out by others. Any remedial contractor must use suitable compatible products and retain supporting evidence.',
  'PHOTOGRAPHS — Photographs may be taken for identification and reporting. The client must notify FSCF Ireland Ltd in advance of any security, privacy or image restrictions at the premises.',
  'HEALTH & SAFETY — Work is subject to safe access and site rules. FSCF Ireland Ltd may stop or defer inspection where conditions are unsafe, and additional attendance may be chargeable.',
  'PROGRAMME — Inspection dates and report delivery dates are estimates until access is confirmed. Delays caused by access restrictions, missing information or events outside reasonable control may extend the programme.',
  'CANCELLATION — Cancellation or postponement with less than two working days’ notice may incur reasonable travel, accommodation and reserved-time costs.',
  'FEES & VARIATIONS — The price is based on the stated door count and scope. Extra doors, return visits, additional schedules, revised reports or materially changed instructions require written agreement and may incur additional fees.',
  'PAYMENT — Payment is due in accordance with the quote. Reports or supporting files may be withheld until agreed payment requirements are met, subject to the written commercial agreement.',
  'RELIANCE — The report is prepared for the named client and stated site. Third parties should not rely on it without written agreement from FSCF Ireland Ltd and access to the complete report and limitations.',
  'CLIENT ACTION — The client remains responsible for assessing risk, prioritising defects, arranging competent remedial work, maintaining records and ensuring ongoing fire-safety management.',
  'ACCEPTANCE — A purchase order, written instruction, site access for the inspection or signed acceptance below confirms acceptance of this quotation and these terms, including the stated scope and exclusions.',
];

const FRA = [
  'SCOPE — The fee covers one non-destructive fire risk assessment of the agreed premises and a written report with significant findings and a prioritised action plan.',
  'ASSESSMENT BASIS — The assessment reflects the building use, occupancy, conditions, systems, records and management arrangements evident or provided at the time of the visit.',
  'COMPLIANCE BASIS — The assessment will have regard to applicable Irish fire-safety duties, workplace risk-assessment requirements, HSA guidance and recognised current industry practice relevant to the premises.',
  'CLIENT INFORMATION — The client must provide available floor plans, fire strategy information, Fire Safety Certificates, previous assessments, emergency plans, training records and inspection or maintenance records.',
  'ACCESS — The client must provide safe and timely access to all areas within scope, including plant, stores, service areas and normally accessible roof voids or risers where relevant.',
  'NON-DESTRUCTIVE INSPECTION — The assessment does not include opening construction, removal of finishes, invasive surveys, destructive testing or verification of concealed fire stopping unless separately agreed.',
  'SYSTEM TESTING — Functional testing, commissioning or certification of fire alarms, emergency lighting, suppression systems, smoke control, extinguishers or other specialist systems is excluded.',
  'FIRE ENGINEERING — Detailed fire engineering analysis, evacuation modelling, structural fire analysis, design certification and preparation of statutory applications are excluded unless separately commissioned.',
  'DELIVERABLE — The report will identify observed hazards, persons at risk, existing precautions, significant findings and recommended actions prioritised by risk.',
  'SAMPLE INSPECTION — Where the premises contain repeated rooms, doors, systems or components, representative sampling may be used unless a full asset-by-asset survey is expressly included.',
  'LIMITATIONS — Conclusions are subject to the visibility, accessibility and accuracy of information available. Concealed or inaccessible defects may not be identified.',
  'MANAGEMENT RESPONSIBILITY — The client remains responsible for fire safety management, emergency procedures, maintenance, staff training and implementation of the report recommendations.',
  'URGENT FINDINGS — Any serious life-safety issue observed may be notified promptly before the final report. The client is responsible for taking appropriate interim and permanent action.',
  'CHANGES — The assessment should be reviewed following material changes to layout, use, occupancy, staffing, processes or fire-safety systems, or after a fire or significant near miss.',
  'PROGRAMME — Attendance and report dates are subject to confirmed access, receipt of relevant documents and availability of key personnel.',
  'MEETINGS — One initial briefing and one report close-out discussion are included. Additional meetings, revisits or presentations are chargeable by prior agreement.',
  'VARIATIONS — Additional buildings, areas, intrusive work, specialist surveys or expanded deliverables require written instruction and may result in an additional fee.',
  'RELIANCE — The report is prepared for the named client for the agreed purpose and may not be relied upon by third parties without written consent.',
  'CONFIDENTIALITY — Information supplied and findings produced will be treated as confidential except where disclosure is required by law or authorised by the client.',
  'PAYMENT — Payment is due in accordance with the accepted quotation or purchase order. Overdue or additional instructed work may affect delivery of the final report.',
  'ACCEPTANCE — A purchase order, written instruction or site access confirms agreement to this quotation, its scope, assumptions, exclusions and these terms and conditions.',
];

const num = (list) => list.map((c, i) => `${i + 1}. ${c}`);

export const TERMS_SETS = {
  works: { label: 'Fire door works (repairs, replacements, installs, call-outs)', title: 'FSCF IRELAND LTD — FIRE DOOR WORKS TERMS & CONDITIONS', clauses: num([...WORKS, LATE_PAYMENT]) },
  insp: { label: 'Fire door inspection', title: 'FSCF IRELAND LTD — FIRE DOOR INSPECTION TERMS & CONDITIONS', clauses: num([...INSP, LATE_PAYMENT]) },
  fra: { label: 'Fire risk assessment', title: 'FSCF IRELAND LTD — FIRE RISK ASSESSMENT TERMS & CONDITIONS', clauses: num([...FRA, LATE_PAYMENT]) },
};

// which set a document uses: its own choice, else inspection for FDINSP, fire risk assessment for FRA, else works
export const termsKey = (doc) => doc.terms || (doc.workType === 'FDINSP' ? 'insp' : doc.workType === 'FRA' ? 'fra' : 'works');

// the clauses printed: 'none' = no terms page; the imported workbook's set if it has one (late payment added), else built in
export function termsFor(doc, book) {
  const k = termsKey(doc);
  if (k === 'none') return null;
  const wb = k === 'insp' ? book?.terms?.insp : k === 'works' ? book?.terms?.works : null;
  if (wb?.clauses?.length) {
    const clauses = [...wb.clauses];
    if (!clauses.some((c) => /late payment/i.test(c))) clauses.push(`${clauses.length + 1}. ${LATE_PAYMENT}`);
    return { title: wb.title || TERMS_SETS[k].title, clauses };
  }
  return TERMS_SETS[k] || TERMS_SETS.works;
}
