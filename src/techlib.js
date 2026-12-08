// Technical library (owner, 8 Dec 2026: "take any relevant documentation from the Glass and Glazing Federation, the Door and
// Hardware Federation, ASDMA guidance and the technical guidance documents and put them into the app").
// The documents stay in the owner's Google Drive (mostly 07 TECHNICAL REFERENCE › FIRE DOOR & DOORSET GUIDANCE, … › ASDMA,
// … › TECHNICAL GUIDANCE DOCUMENTS and BEST PRACTICE GUIDES); only the titles and Drive ids are in the app, like the training
// modules, so they open only for someone signed in to the FSCF Ireland Google account. Titles and editions are as printed on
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
];

// sections after TGD A–M
export const OTHER_SECS = [
  ['DHF', 'DHF – Door & Hardware Federation'],
  ['GGF', 'GGF – Glass & Glazing Federation'],
  ['ASDMA', 'ASDMA – Specialist Door Makers'],
  ['GAI', 'GAI – Architectural Ironmongers'],
];
