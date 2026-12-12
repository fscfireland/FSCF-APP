// Technical library (owner, 8 Dec 2026: "take any relevant documentation from the Glass and Glazing Federation, the Door and
// Hardware Federation, ASDMA guidance and the technical guidance documents and put them into the app").
// The documents stay in the owner's Google Drive (mostly 07 TECHNICAL REFERENCE › FIRE DOOR & DOORSET GUIDANCE, … › ASDMA,
// … › TECHNICAL GUIDANCE DOCUMENTS and BEST PRACTICE GUIDES); only the titles and Drive ids are in the app, like the training
// modules, so they open only for someone signed in to the FSCF Ireland Ltd Google account. Titles and editions are as printed on
// each document's cover (read from Drive, 8 Dec 2026). One copy of each document is listed (Drive holds several duplicates).
// Shown in My files › Technical guidance, in the section of the same key (TGD A–M, DHF, GGF, ASDMA, GAI).
// Not found in Drive (8 Dec 2026): TGD D, TGD E, TGD K; the TGD M files in Drive are empty (92-byte) uploads.

// [section key, title, note, Drive file id]
export const LIB_DOCS = [
  ['A', 'TGD A – Structure', '', '1bMT0EOFKbG_9rIaL_NifnjG-D-hduGbK'],
  ['B', 'TGD B 2024 – Fire Safety, Volume 1: Buildings other than Dwelling Houses (2026 edition)', '', '1TH-qlwcv2WtzOsDQKav77q4_zlea0yZr'],
  ['B', 'TGD B – Fire Safety, Volume 2: Dwelling Houses', '', '1ruf261sjYhWq4J6syUIqdlf9GCGFnyoH'],
  ['B', 'Review of Part B (Fire Safety) of the Building Regulations – Final Regulatory Impact Analysis', 'Dept. of Housing, Local Government and Heritage, March 2024', '1RtT2cL7jSFX18Wkbw5PTGXvKblXBaIMW'],
  ['C', 'TGD C – Site Preparation and Resistance to Moisture', '', '1ebTD9srDgNY6H19p7VHbaprE04TRPWLU'],
  ['F', 'TGD F – Ventilation', '', '1glK6qtsrb0JU3BW4nxZoI8oXZ4UYNSg4'],
  ['G', 'TGD G – Hygiene', '', '1JhusO_33XRDULidOIxiPOkOB2gn4hoQQ'],
  ['H', 'TGD H – Drainage and Wastewater Disposal', '', '1G75GcBa8Lco27GPAvfd_eaMUF-w2SM16'],
  ['J', 'TGD J – Heat Producing Appliances', '', '1u_5fBO0ejAzBYe1QsnnP8DEvGYT3Nat8'],
  ['L', 'TGD L – Conservation of Fuel and Energy', '', '16AaAcuIiJMMK2TkQsS9_z74OYJhFiMz8'],
  ['L', 'Conservation of Fuel and Energy – Dwellings', '', '1_N8mfuhLCyix5HGd9s7HHvYbJQsIxF8g'],
  ['M', 'Building Regulations (Part M Amendment) Regulations 2010', 'The regulation itself; TGD M is not in Drive yet', '1qrelAtFXQR6iXFJnpF_xHOrgV7_UHwE4'],

  ['DHF', 'Code of Practice: Hardware for Fire and Escape Doors', 'Issue No. 4, November 2012', '1eJpFbTBjHrNlyFWDm43gTM8et3H7993J'],
  ['DHF', 'Best Practice Guide: Panic Exit Devices and Emergency Exit Devices, BS EN 1125:2008 & BS EN 179:2008', 'dhf', '1CjirPJoPamcdMrRG_iVHU7cV-BUzMow0'],
  ['DHF', 'Specifying CE Marked Doorsets, Part 1 – an introduction for building professionals', 'dhf', '1Br34yGPcgZtQ3s5AwVHy4Vg6fWJe1B-z'],
  ['DHF', 'Best Practice Guide: Specifying Hardware for Security Doors', 'dhf and the Glass and Glazing Federation', '1XaASsc1auPuJu7BHEKXqUD_rv0ZfxuQ6'],
  ['DHF', 'DHF TS 012:2018 – Code of Practice for Industrial Doors and Domestic Garage Doors', '', '1vAY1uURwG1PUfxfpC44XucmyWWeTDvpR'],

  ['GGF', 'A Guide to Best Practice in the Specification and Use of Fire-Resistant Glazed Systems', 'GGF 20.1, Issue 4, Summer 2018', '1yTXaNgqdJHVkWPTQStnlFRWSb4IxIrxJ'],
  ['GGF', 'GGF Standard for the Specification and Installation of Fire-Resistant Barriers containing Glass', 'Technical Standards Ref. 21.1, September 2014', '1j8vmtLbjyXmrWAk205baSehnzSwgPtrJ'],
  ['GGF', 'Understanding Fire-Resistant Glazing Systems', 'GGF presentation (Russell Day, Technical Officer)', '1jUaj4C6CzSYdio2YvUm5Y5hFCYqeqewh'],
  ['GGF', 'The Right Glazing in the Right Place', 'Safety and Security Ref. 40.3, July 2014', '1vsMXi8ughkLKI2xcIvei7-p6F0ZY9pB8'],
  ['GGF', 'Laminated Glass – Safety and Security', 'Advice to Consumers Ref. 40.1, September 2016', '12To62MyJysw5GvFcPSZ-s58_jdhye9q7'],
  ['GGF', 'FRGG Best Practice Guide – Fire Resistant Glazing', 'Edition 3, Summer 2011 rev 1 (older edition of the 2018 guide)', '1Fk-bzHj6JqpbTf8_Fd8kF_gVk5GdCC38'],

  ['ASDMA', 'Best Practice Guide to Timber Fire Doors – Manufacture, Specification, Installation, Approval & Maintenance', 'Second edition', '12REMAh0l0S69uZfi7yna3SP7pQIP989O'],
  ['ASDMA', 'Risk Assessment Considerations – Timber Fire Doors', '', '1Kj7znw8lIlDzTqxKwdflMT488qyybBQ3'],
  ['ASDMA', 'Opening and Closing Force Guidelines', 'Rev C', '1cgu4cENWe0RZFZcP-1VJtkM1kouhkaaR'],
  ['ASDMA', 'Guide to Timber Fire Doors', '', '17ACx4QHQlvHqzFSu73Pt_FQAXMi5MDhS'],
  ['ASDMA', 'Guidance on Assessments', 'January 2019', '1dPZgxDyhzFthu2pRh_vrQydWbu3jDfj8'],
  ['ASDMA', 'Best Practice – Global Assessments', '', '17whiYRSla960e8il7CfYp878nq-QSxPG'],
  ['ASDMA', 'Guide for Specifiers', 'January 2016', '19cSv3yRxBuZqrq6MhpuDgAkOTNce6aGv'],
  ['ASDMA', 'Specifier Bulletin – Construction Products Regulation (CPR)', '', '1ojWxSpQ9fQtHjmDXJFo5wrILXrkwTtw-'],
  ['ASDMA', 'Bulletin – BS 8214', '', '1fIQlbgkPUX4QDGOVes0peBS3-GQLtZnE'],
  ['ASDMA', 'Bulletin – BS 8214 update', 'August 2017', '17Lz2-dDpA3-YfSs9huRiONs1cWWmwj5W'],
  ['ASDMA', 'Acoustic Door Guidance', 'V1', '1moqo04d4NmKE-Zk1HBzKWGYY3xbGYomS'],
  ['ASDMA', 'Acoustics Summary Guide for Specifiers', '', '1lPHEfIKr-RKTxAPrnIcRYu04LayJi4j9'],

  ['GAI', "GAI Specifier's Guide – Ironmongery on Fire and Escape Doors", '', '1c6K2QP9KE_atvuRIQQM9NTQhBITvZvbY'],
  ['GAI', "GAI Specifier's Guide – Ironmongery and Accessibility", '', '1UPVVQ8AwOZhlNb3goaVL-02OzTRZkkj7'],
  ['GAI', "GAI Specifier's Guide – Ironmongery and Security", '', '1lLtXVyonM4NY4QA_NPB8Pbwrs1Z9kBZX'],
  ['GAI', "GAI Specifier's Guide – Access Control", '', '13cy0mDkOF8fOf8hyoSVuLBv3mHPpAhgt'],
  ['GAI', "GAI Specifier's Guide – Ironmongery for Specialist Applications", '', '1sE_NhfCxbb2P1f85t3UYSBcAr9z5petO'],
  ['GAI', 'GAI Guide to Standards – BS EN 13637 Electrically Controlled Escape Doors', '', '1qOnzSb_P-OPY733HqRKUoej1LbQ2u4DK'],

  // Irish fire safety law and guidance (owner, 9 Dec 2026: "docs in my drive which should be on the app, Irish legal guidance
  // fire safety"). Found in Drive 9 Dec 2026; titles as the Drive file names (covers not yet read), one copy of each.
  ['LAW', 'Fire Safety Guide for Building Owners and Operators', 'August 2023 edition', '1OqBx3ayqCQSWp0IEC9yxRhNCMptHsPrt'],
  ['LAW', 'Code of Practice for Fire Safety Assessment of Premises and Buildings', 'March 2022', '1GLkjG6YFEmHwSHM8yod4Xsvox2ViZN_2'],
  ['LAW', 'Code of Practice for the Remediation of Fire Safety Defects', '', '1AQuXgjF17m4LWoLeCcdHMWGsNEteqXYa'],
  ['LAW', 'Code of Practice – Fire Safety in New and Existing Community Dwelling Houses', 'September 2017', '1iPMyWtfIdKwDuz8r56Sy4roBLivoApcj'],
  ['LAW', 'Advice Note on the Code of Practice for Fire Safety in Community Dwellings', 'November 2017', '1hmtOGDR2E6L1rWfP2h7sasCmDu_QcOwY'],
  ['LAW', 'Code of Practice – Management of Fire Safety in Places of Assembly', '', '12ffRyZcqkJ-ctpjR2rgP4TosS8xxBnLX'],
  ['LAW', 'Code of Practice – Fire Safety of Furnishings and Fittings in Places of Assembly', '1989', '1tlsiANSe7xA0r6T0_fMaURmrVqUsZG6c'],
  ['LAW', 'Guide to Fire Safety in Existing Nursing Homes', '1996', '1tSzrHmU2Y1JKDc_kVILiu4u8JhN8YcuS'],
  ['LAW', 'Guide to Fire Safety in Flats, Bedsitters and Apartments', '1994', '1aaAmZ2F6k_OGwXiNeAr3bkLdNDFbMxru'],
  ['LAW', 'Guide to Fire Safety in Guest Accommodation', '', '11Iu-qU0X7fWTJoiZ25WYkrGwiVSvT7nG'],
  ['LAW', 'Guide to Fire Safety in Existing Traveller Accommodation', '2019', '11FVtsQ1zSDbJSoajIRxN4gtzHp9BTNxx'],
  ['LAW', 'Fire Safety in Hostels – Main Document', '1998', '14tC_BDoRJ0bQ0wZcp7ulCtWWl2UTtXKI'],
  ['LAW', 'Fire Safety in Hostels – Foreword', '1998', '16RxybhSMnlQCqaxdkoctlDzpD_DAuebD'],
  ['LAW', 'Fire Safety in Pre-Schools', '1999 guide', '1urLi_kzfEROoAvxxxyDDNnDffNVmD2_W'],
  ['LAW', 'Fire Safety in Ireland – Report of the Fire Safety Task Force', '', '1be27uBBGTJBOrhFpXkc_LpqhG34OiiJG'],
  ['LAW', 'Framework for Enhancing Fire Safety in Dwellings', '', '1af9oBLbuh9bzvnJsPVKBE0v0VPLRXGiG'],
  ['LAW', 'Update on Implementation of the 2014 Building Control Amendment Regulations', 'Kevin Sheridan, 29/04/2015', '1IHTkB-uKFIdxRWzxZ77xEjQP81zaIcnc'],
  ['LAW', 'Fire Doors and the Law', 'Large file (18 MB): open it in Drive', '1jGOzNBHLLJHmmFLbmkhuIC5xc228hF5w'],
  ['LAW', 'Flow Chart: Responsibilities in Law of the Building Owner for Regular Fire Door Checks', 'FSCF document (Word)', '14R79oDOqfLsh8uDnNEfCo0m2tIJel0gl'],
  ['LAW', 'Fire Doors – What Is Your Responsibility?', 'FSCF document (Word)', '1koZumC1bAVSF_PLN15rIfMBTvKrbJBCL'],
  ['LAW', 'Fire Safety in the Workplace', 'Word document', '1G2-imt7DoldUmRUjNmD6f80pUcScS9_k'],
  ['LAW', 'Guide to Fire Safety Signs', 'Large file (13 MB)', '1yUCx9Fjtsng4EMNeB4Ov7Y8kmXM3BC-q'],
  // Irish health & safety law (the sources the incident forms and ladder checks cite)
  ['HSW', 'Safety, Health and Welfare at Work Act 2005 (No. 10 of 2005)', '', '1g1D9LBlkB58FEBe6fl14XG9k2mMDmDZ5'],
  ['HSW', 'Safety, Health and Welfare at Work (General Application) Regulations 2007, S.I. No. 299 of 2007', 'Unofficial copy as made (later amendments, e.g. S.I. No. 370 of 2016 on accident reporting, not included)', '18GGWnb0V1WXxbkD8oa0VN6f0HG3h5Xub'],
  ['HSW', 'HSA Guide to the General Application Regulations 2007 – Workplace (Part 2, Chapter 1)', '', '1W03UT_yTHdc9NBaIes4TFgz3RGpqYkVH'],
  // State Claims Agency (owner, 10 Dec 2026: "it's state claims agency docs"): found in Drive 10 Dec 2026
  ['SCA', 'State Claims Agency – Fire Register Guidance and Templates', 'Version 1, 2014', '1p9xd5dQbj3b9SlpDAvvkh03AKOnHFXdU'],
  ['SCA', 'State Claims Agency – Fire Risk Assessment Guidance and Templates', '', '18K_DT_UwigCkwyRdID9cii_oJl-BFoFV'],
  // Insurers' fire guidance: RISCAuthority / Fire Protection Association design guide (BDM series), saved by the owner to My Drive 10 Dec 2026
  ['INS', 'BDM01 – A to Z of Essential Principles for the Protection of Buildings', 'RISCAuthority', '1pNWwXhYWa3BPS2meX-eWZmo4doR2bjC9'],
  ['INS', 'BDM02 – Fire Protection of Buildings', 'RISCAuthority, 2022 v2 (A3)', '1dkkO2pk8g4XqunFLEgU3-wHwhDQqqVYQ'],
  ['INS', 'BDM3 – Warehouses and Storage Buildings 1: Design Principles', 'FPA Design guide for the fire protection of buildings, 2008', '1swVy_wVzduAobJQnX_1E1eqCJrmp3HfS'],
  ['INS', 'BDM4 – Stand-alone Cold Stores 1: Design Principles', 'FPA Design guide', '16Z8hrXdJXDox-sPbxL_JMuXHAn5NG1E_'],
  ['INS', 'BDM5 – Food Processing Factories 1: Design Principles', 'FPA Design guide', '1c9cM1FhwaN0kmdX3ybADBmg_bWWkFyf_'],
  ['INS', 'BDM6 – Core Document: Protection of Openings and Service Penetrations from Fire', 'FPA Design guide (fire doors, fire stopping)', '1SAuvnT_l-GUq1_d8_wUfN1pv2qelPLWj'],
  ['INS', 'BDM7 – Protected Zone', 'FPA Design guide', '1uhErUYZ32PQxeGm7mTD3PpY4aH3b1btd'],
  ['INS', 'BDM9 – Fire Risk Minimisation Guidance for the Food Industry', 'RISCAuthority', '1D-FUU1_hDqOrtDO-EY-CTnSPvTsiTQrH'],
  ['INS', 'BDM10 – Code of Practice for the Protection of Empty Buildings: Fire Safety and Security', 'RISCAuthority', '1qoPhgj2PwZ8BRqaMaZmNbOwgS3zF6ryJ'],
  ['INS', 'BDM12 – Insurer Requirements for the Implementation of Fire Safety Engineering Solutions', 'RISCAuthority', '1Ky4ssOQ7CVVknr1ykYwvYADTHpepW7wI'],
  ['INS', 'BDM13 – Fire Safety Engineering: A Guide for Insurers', 'RISCAuthority', '1q156PnZ731rge89kDc48J5WvT-1dZZJf'],
  ['INS', 'BDM14 – Fire in Timber Frame Buildings: A Review of Statistics', 'RISCAuthority', '1DRl1qGnagZNfhM35jQl7K6NObdLj7cNk'],
  ['INS', "BDM30 – Elements of Construction: Insurers' Overview", 'RISCAuthority', '13yqgi81-mxFmxgRyx3jXz1akwfeE4Wyq'],
  ['INS', "Approved Document B Volume 1 – Incorporating Insurers' Requirements", 'RISCAuthority (England and Wales building regulations with insurers\' additions)', '1sLE4iZSy0nAVNENL3CZpzov2Sdb1-JKV'],
  ['INS', "Approved Document B Volume 2 – Incorporating Insurers' Requirements", 'RISCAuthority', '1qaO5PkRzTLz5WwrhWludL6u2yArEzR1q'],
  ['INS', 'Fire Safety & Insurance Implications', 'Institution of Fire Engineers talk, Thomas P. English & Associates, 19/10/2016', '16oqco9-asdd-fjRAGKC6ztmcRaVsDrZ1'],
  ['INS', 'A Guide to Risk and Insurance for Property and Facilities Managers', 'SCSI / RICS information paper, July 2014', '1gFnyU4lO6DdbyxNIdhiNRKsm4F6iviC-'],
];

// Documents saved to Drive only as a web link (a tiny text file holding the address, 10 Dec 2026): listed with the website so
// the owner can download the real PDF and add it. [section key, title, note, web address]
export const LIB_LINKS = [
  ['SCA', 'State Claims Agency – Fire Risk Assessment Guidance', '', 'https://assets.stateclaims.ie/banner/Fire-risk-assessment-guidance.pdf'],
  ['SCA', 'State Claims Agency – Emergency Plan Guidance Document', '', 'https://assets.stateclaims.ie/banner/Emergency-plan-guidance-document.pdf'],
  ['INS', 'AXA – Fire Risk Management Guide', '', 'https://www.axaconnect.co.uk/siteassets/broker-documents/commercial-lines/product-support-documents/fire-risk-management-guide.pdf'],
  ['INS', 'CFPA-E Guideline No. 4:2022 F', 'Confederation of Fire Protection Associations Europe', 'https://cfpa-e.eu/app/uploads/2022/05/CFPA_E_Guideline_No_04_2022_F.pdf'],
];

// sections after TGD A–M
export const OTHER_SECS = [
  ['DHF', 'DHF – Door & Hardware Federation'],
  ['GGF', 'GGF – Glass & Glazing Federation'],
  ['ASDMA', 'ASDMA – Specialist Door Makers'],
  ['GAI', 'GAI – Architectural Ironmongers'],
  ['LAW', 'Irish fire safety law & guidance'],
  ['HSW', 'Health & safety law (Ireland)'],
  ['SCA', 'State Claims Agency'],
  ['INS', "Insurers' fire guidance (RISCAuthority / FPA)"],
];
