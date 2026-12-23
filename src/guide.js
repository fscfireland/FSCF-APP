// The app's instructions (owner, 1 Dec 2026): what each button does, with the screens below it as tiers, made into a PDF
// from Settings › App guide. Built to be added to: every new feature adds its entry here (GUIDE_REV goes up by one).
// Each entry: [button or screen, what it does, [entries below it]].
import { loadJsPdf } from './report.js';
import { capsPdf } from './caps.js';
import { SHOTS } from './guideshots.js';
import { stampDoc } from './doccontrol.js';

export const GUIDE_REV = '115';
export const GUIDE_DATE = '12 Dec 2026';

export const GUIDE = [
  ['Home', 'The first screen. Your sites, shortcuts and the day at a glance. When the app opens it says Good morning (until 12:00), Good afternoon (12:00 to 16:00) or Good evening (from 16:00) with your name for a few seconds.', [
    ['Settings (cog, top right)', 'Your company details, logo, checklists, defect lists, prices, the drawing reader key, online sync and backups. See Settings below.'],
    ['Date and time', 'Day, date and time on the same line as FSCF IRELAND LTD.'],
    ['Scan (round button, top row)', 'Scans the QR code on an FSCF door label and opens that door at its inspection. Uses the live camera where the phone allows it; otherwise tap Take a photo of the label. The door must be on this phone (its site synced or restored). Where the phone can read NFC (Chrome on Android, on the web address), Tap an NFC tag opens the door written on that tag.'],
    ['Time bar: Sign in / Switch / Sign out / Timesheet', 'Sign in and say what you are doing (a job or admin, office, travel, meetings and so on). Switch when you change activity; Sign out at the end of the day. Timesheet opens your week.', [
      ['Timesheet', 'Your week, day by day: under each day, every stretch of time with what it was and how long, on-site work, breaks (15 min off a day over 4½ hours, 30 min more over 6 hours), then the day total (signed, breaks, paid, leave, on-site work). Edit on each time line (owner): change the start, end or what it was for, or delete it; + Add sign in and out adds a missed one; changes are marked Edited / Added by hand with what was recorded first. Week before / Week after, Add time or leave, PDF, Save to Drive. A PDF of each finished week is saved in My files › Timesheets and in Google Drive automatically.'],
      ['Saturday reminder', 'When the app is opened on a Saturday and a weekday of this week has nothing recorded (no sign-in, added time, leave or service), it lists those days once that day, with Open timesheet.'],
      ['Copies in Google Drive', 'Owner. Every week\'s timesheet PDF is made by itself and kept in My files › Timesheets and in Google Drive › 01 COMPANY & ADMIN › TIMESHEETS (FROM THE APP). The line under the buttons says how many are not in Drive yet; Send now sends them (on the web address, sign in to Google first). They also go each time a Drive backup works.'],
      ['Saturday reminder', 'Makes a calendar file with a reminder every Saturday at the time you pick ("Timesheet: fill in this week"). Open it and add it to your phone\'s calendar once; the calendar reminds you even when the app is closed. The app also asks on Saturdays when it is opened.'],
    ]],
    ['Locked / Unlocked button (top row)', 'Round padlock button, shown once an owner PIN is set. Charcoal and closed = Locked: prices, costs and time are hidden; tap it and enter your PIN to unlock (it turns green and open), tap again to lock.'],
    ['Sync button (top row)', 'Round button with two arrows: sends your changes to your other devices and brings theirs in (same as Settings › Online sync › Sync now). Green = synced in the last 15 minutes, orange = longer ago or the last sync had a problem, grey = not signed in (tap it to go to Settings › Online sync). Syncing works on the web address only, not inside the Claude app. The app also syncs by itself every 5 minutes while open.'],
    ['Backup button (top row)', 'Round cloud button: green = backed up to Google Drive today or yesterday, orange = 2 days, red = 3 days or more / never. Tap it to back up now: everything goes to Google Drive › 16 FSCF IRELAND APP BACKUPS. On the web address you must be signed in to Google (it lasts about an hour): if not, tap Sign in with Google and back up and pick f.s.c.f.ireland@gmail.com. The daily automatic backup only runs while the app is open and Drive can be reached, so on the web address it often will not run by itself: keep an eye on the colour.'],
    ['Continue', 'Under the site search, with New site and Quote. Opens the last pin you were working on.'],
    ['New site', 'Starts a new site (project): blank, from a drawing, from an inspection report (PDF), or from a saved site file (.json) sent to you.'],
    ['Quote', 'Quote from report. Owner PIN. Makes a quote from a site\'s inspection results, with a pricing doc (PD) in your own layout: a block per door with each failed question as a fail item row (no price unless you add one; delete it if the materials cover it), then its FSCF coded materials (e.g. 3no_SEA-013) with price, labour, ex margin and with margin, then routing and ironmongery maintenance. Material = your stock list cost ex VAT; labour from the matching SERV PD MASTER tag (marked Check). The quote has one line per door.'],
    ['Notes', 'Voice notes: dictate notes, tidy them, make a PDF.', [
      ['New voice note', 'Title, date (filled in for you), site (optional), then tap in the note box and the microphone and talk.'],
      ['Tidy up', 'Claude turns the dictation into a summary, headings, bullet points and actions. Cost is charged to your Claude account. Nothing is added that you did not say.'],
      ['PDF', 'FSCF-headed PDF of the note, saved in the site\'s Files › Notes (or My files › Notes) and opened.'],
      ['Opening a note later', 'Add to it by talking or typing; it saves as you go. Earlier versions are kept at the bottom.'],
    ]],
    ['Today strip', 'Under Continue / New site / Quote, below the site search. Overdue, Due this week and Repair items open. Tap one to go straight to that list.'],
    ['Tiles: Ask Claude, Health & safety, Tools, My files', 'See each below.', [
      ['Ask Claude', 'Ask questions about your sites and doors in plain words.'],
      ['Health & safety', 'When a ladder or van check is due or overdue, or a van date (CVRT, tax, insurance, service) is due within 30 days, a Checks due card shows on Home under Sign in / Timesheet; tap a line to open that ladder or van. Document control, incident reports, Aspergillus awareness (toolbox talk and sign-off sheet), site signs, ladder checks, Make a RAMS, the Aspergillus sign-off sheet, RAMS templates and every signed RAMS.', [
        ['Document control', 'The register of every template the app makes documents from (reports, RAMS templates, checklists, forms, health & safety forms, signs, app guides, timesheets, lists), each with its document number (e.g. FSCF-RAMS-T01, FSCF-CHK-10, FSCF-FORM-129) and revision, with the date and what changed. Every PDF prints its template\'s number and revision in small print at the foot of each page (e.g. FSCF-REP-01 · REV 0 · 11/12/2026). A RAMS keeps its own number per job and shows the template revision it was made from; forms, incident reports, ladder checks and Aspergillus sheets keep the revision they were made on. When you change a checklist\'s questions or one of your own forms, the app raises its revision by itself and keeps what changed (tap What changed). Search, tap a document for its history, Register PDF (saved in My files › Document control).', [
          ['Issue a new revision', 'Owner only: type what changed (or "Reviewed, no change" after a review) and the date. Every document made from then on prints the new revision; documents already made keep theirs.'],
        ]],
        ['Incident reports', 'Workplace accident / injury, Near miss / dangerous occurrence, Vehicle accident. Fill in on the day, add photos, sign; the PDF is saved in the site\'s Files › Incident reports (or My files) and every section names its Irish legal source (Safety, Health and Welfare at Work Act 2005, accident reporting regulations S.I. 370 of 2016, Road Traffic Act 1961 s.106). Marking it "To report" reminds you to report it to the HSA.', [
          ['Register (accident book)', 'Every report in date order, with the ones still to report to the HSA marked; tap one to open its PDF; Register PDF prints the accident book.'],
        ]],
        ['Aspergillus awareness', 'Your toolbox talk on Aspergillus and dust control (FSCF-TBT-AS-01, from the HPSC National Guidelines 2018) and the Aspergillus sign-off sheet, in one place.', [
          ['Give the toolbox talk', 'Pick the site, date and start time. Add each person: they take the 15-question test on the phone (pass mark 12 out of 15), see any answers they got wrong, and sign. Below the pass mark they can take it again or be recorded as re-brief. Finish and sign as presenter: the attendance and sign-off sheet with every signature and the marked answers is saved as a PDF in the site\'s Files › Toolbox talks (or My files). A talk stopped half way is kept and can be continued.'],
          ['Read the talk', 'The whole talk on screen, part by part, with the trainer notes (answer key and model answers) and links to the trainer and contractor copies in your Drive.'],
          ['Training records', 'Every talk given (tap to open its PDF, or to continue one not finished) and everyone trained, with their last date, score and pass or re-brief.'],
          ['Aspergillus sign-off sheet', 'Infection control checklist for healthcare sites (Business Plan 25.7, HPSC 2018), signed by you and optionally the IPCT / Estates. Every sheet made is listed below it.'],
        ]],
        ['Site signs', 'Your printable site signs with the FSCF Ireland Ltd banner logo, laid out as in your Business Plan 15.5: STOP / No access, Apologies for inconvenience, Directional arrow and the FSCF information sign for the main entrance (works in progress, apology, email, office phone, and the site foreman with a hard hat icon and his phone with a phone icon: type them in, or leave blank for a line to write on), plus Please follow diversion, Works in progress, Caution (restricted access), Please use this door only, Diversion to a place (e.g. X-ray) and Own wording. The arrows have soft rounded corners. Each has its sign number and revision (e.g. FSCF-SIGN-01 REV 1) printed on it. Tap a sign to pick the arrow, works and site (A4 / A3 / A5, portrait / landscape) with a preview; All signs in one PDF prints the set. Saved in the site\'s Files › Signs or My files › Signs.'],
        ['Vehicle checks', 'Each van with its status and its CVRT / NCT, tax, insurance and service dates. Check now = daily walk-around check before the first journey (HSA / RSA / Garda van check sheet, every item referenced), signed; a safety critical defect = do not drive. PDF saved in My files › Vehicle checks.'],
        ['Ladder checks', 'Each ladder with its status. Add ladder, then check it (FSCF Form 129, every item referenced). PDF saved in My files › Ladder checks.'],
        ['Make a RAMS', 'A signed RAMS for any site, or a job not in the app, without starting a visit. Tick to add the Aspergillus sheet.'],
        ['RAMS templates', 'The standard wording for each trade and type of work, with a sample PDF.'],
      ]],
      ['Tools & stock', 'Your tool log with photos, where each tool is kept (Stores, Van, Office, a site by job number A-001… and site name, or Other; moves are remembered), check dates and (owner PIN) replacement-new and second-hand values; Tools list & value PDF (with your PIN: both values, totals and value by category).', [
        ['Numbered QR labels', 'Blank labels with your logo, a QR code and a running number (000001, 000002…; a number is never used twice, on any device). Pick how many and the label (36 mm or 24 mm tape, or A4 sheets of 21); the PDF is saved in My files › Labels, then Print (e.g. Brother iPrint). On site: stick a label on a door, tap Scan and scan it, then pick the site and the door: from then on that label opens that door (every service\'s copy of it). Printed so far lists each run. Also from a site\'s Doors tab › Labels › Numbered labels.'],
        ['Clear opening', 'Works out the clear opening width with the door open at 90°: width between stops (from the wall opening, an existing frame or the leaf size) less the open leaf and the largest handle / closer projection, with swing-clear hinges. Minimum from TGD M 2022 Table 3 (other buildings) or Table 5 (dwellings), or a figure you type; shows Pass / Fail and the sizes needed to pass. Same method as your earlier Clear Opening Calculator.'],
        ['Stock list', 'Most ordered: a drop-down at the top of the list with a copy of the items you use most (each item also stays in its own place below). Tap the flame on any item to put it in (tap again to take it out). Materials in fold-outs by category (pick the Category on an item to move it; a search shows the matches in one list), with FSCF Ireland Ltd item code and supplier code, quantity, minimum and (owner PIN) unit cost; Kept at drop-down like tools (Stores, Van, Office, a site by job number, or other); up to three suppliers per item (preferred, second, third), each with its own price (owner PIN; the stock value uses the item\'s unit cost, else the preferred supplier\'s price, else the cheapest); a photo per item; red banner when items are low with a Reorder list (quantity to order per item; email draft per supplier with a table of both codes and quantities); Stock PDF: everything you hold, and with your PIN the supplier prices, unit cost, value per item, value by category and the total stock value (it asks for the PIN when prices are locked). Purchase orders button (owner): opens your purchase orders; each stock item and each supplier lists its own POs with New PO; the Reorder list has Make a PO per supplier.'],
        ['Book in a delivery', 'Stock list › Book in a delivery (or inside an item): the item, delivery docket no. and / or despatch note no., quantity, date, supplier (the item\'s three suppliers first, or any other), a photo of the docket; the quantity goes into stock (untick to leave stock alone).'],
        ['Deliveries', 'Every delivery booked in, newest first, with docket and despatch note numbers, quantity, supplier and who booked it in; each item also lists all its own past deliveries whichever supplier they came from. Search finds an item by its docket number. The bin removes a delivery and takes its quantity back off stock.'],
        ['Used on jobs', 'Record stock used on a site: from stock (takes it off the stock count) or bought in (stock not touched); Undo puts it back.'],
        ['By job number', 'Inside Used on jobs: your quote / job numbers A-040 to A-150 and B-001 to B-200 in fold-outs of 25. Open a job, pick the stock item and quantity, tick the box to record it (it comes off stock). Other item, site or date… opens the full form with the job filled in.'],
        ['Suppliers', 'Address, main contact and phone; edit from the stock item too; old details kept under Previous details.'],
      ]],
      ['Forms', 'Fill in a form on the phone, sign it and get a PDF: End of service, Post-installation checklist (BWF-Certifire guide) and Installation handover (your handover booklet) come built in. Each item shows its reference. Forms in progress are saved as you go; signed ones are listed with their PDF (site Files › Forms, or My files › Forms when not for a site).', [
        ['Fill in a form', 'Pick the form, then the site, drawing and door it is for (all optional) and the date. Yes / No / N/A and Pass / Fail / N/A buttons, All pass per section, text, numbers, dates, drop-downs, tick lists, photos and signatures.'],
        ['Sign and make the PDF', 'Signs the form and saves the PDF. Change and sign again makes a new PDF in its place. Delete removes the form, its photos and PDF.'],
        ['Form templates', 'Owner only. New template: name, sections and items of any type, each with its reference (left blank = FSCF practice, source to be confirmed). Offer it when a visit starts or a service ends, for any work or one kind. Copy a built-in form to change it, or Hide it.'],
      ]],
      ['Useful links', 'Websites by group: trade bodies (BWF, ASDMA, DHF, GGF, GAI, ASFP), certification and testing, manufacturers (e.g. Nullifire, Halspan, Gyproc) and regulations (TGDs, HSA). Search; tap a link to open it. The owner adds, edits (pencil) and deletes links; operatives can only open them.'],
      ['My files', 'Owner PIN. Your own private files in folders.', [
        ['Training', 'Your 37 training modules, one PDF each (Rev 142), plus Update training modules for a new revision of the manual.'],
        ['Technical guidance', 'Also Irish fire safety law & guidance (codes of practice, the fire safety guides, Fire Doors and the Law), Health & safety law (the 2005 Act, General Application Regulations), Q-Mark fire door maintenance scheme (survey and maintenance process SUIN 058, ART index and ART sheets, training and competency, pre-audit plans, scheme bulletins), State Claims Agency (fire register and fire risk assessment guidance) and Insurers\' fire guidance (RISCAuthority / FPA BDM guides, Approved Document B with insurers\' requirements). Documents you only have as a web link show a Website button. A section for each Technical Guidance Document, TGD A to TGD M, then DHF (Door & Hardware Federation), GGF (Glass and Glazing Federation), ASDMA and GAI, plus Not sorted yet. Each section lists the files you added, then the documents still in your Google Drive: Save to app (one) or Get all from Google Drive puts them into the app as files, each in its section, so they open with no signal (in the app inside Claude). A file named like "TGD B…", "technical-guidance-document-b…", "Part M…", "GGF…" or "ASDMA…" files itself; change it in the file\'s Section box or with Move. Also sections by trade from 07 TECHNICAL REFERENCE: fire door certificates, seals & ironmongery, fire door guidance, fire stopping, boards & drylining, fire-rated glass, dampers, registers & checklists; Get these n from Google Drive saves one section. Search the library finds a document in any section. Share into the app: on the app added to your phone\'s Home screen (web address), share a PDF or photo from another app to FSCF Ireland Ltd and pick where it goes (a Technical guidance section, another My files folder, or a site\'s Files).'],
        ['Other folders', 'Ladder checks, Vehicle checks, Timesheets, Tool photos, Notes, RAMS and your own folders. Add files, New folder, Rename / order. Tap a file › Move to another folder (or Send to a project).'],
      ]],
    ]],
    ['Site list and search', 'Every site. Search by site, client, area or type. Tap a site to open it. Directions (on a site with an address) opens Google Maps.'],
    ['Map (beside Projects)', 'All your sites as pins on a map; red pins have doors overdue for inspection. Tap a pin: Open site, Directions, Move pin. Sites without a location are listed under the map: Place on map (tap the spot) or Use where I am. The map pictures need a signal and show on the web address (inside the Claude app they may not load).'],
    ['Site groups (customers)', 'Each group starts folded so Home is short: tap its name to open or close it. Important sites and any group with a live service stay open; searching opens every group. The app version (Rev) is at the bottom of Home.'],
    ['Fire icon (on each site card)', 'Marks the site as important: it moves to the Important list at the top of Home and stays there whatever its group or client. Tap it again to unmark.'],
  ]],
  ['A site', 'Opened from Home. Tabs across the top; the … button (top right) edits the site details.', [
    ['… (site details)', 'Name, client, address, customer, share on the customer portal, frequency of inspection, Delete.'],
    ['Directions (map pin, top right)', 'Opens Google Maps with directions to the site (its saved location, or its address). With no address yet, it asks you to add one in the site details.'],
    ['Emails for this site (Plans tab)', 'Owner, inside the Claude app. Your recent Gmail emails with the site\'s customer or naming the site. Open one to read it, Save to site (into Files › Emails) or Reply (draft): a Gmail draft for you to check and send.'],
    ['Plans tab', 'The drawings, in collections and sections. Add drawings (PDF or photo); each drawing\'s check type and building type; Start service on a drawing.', [
      ['Sketch a plan', 'No drawing for the site? Tap Sketch a plan (beside Upload drawings), pick the check and a name, then draw each room as a rough box with one finger: it is straightened into walls with square corners (an L-shape stays an L), the next room snaps onto the walls already there, and rooms never overlap. Tap a wall to type its real length (the first one sets the scale; until then sizes show ≈). Tap a room to name it (its m² shows). Move corner drags a corner; Door puts a single LH / RH or double door in a wall (LH / RH: stand on the side the door opens away from you; hinges on your left = LH). Two fingers zoom, Undo, Fit to screen, Save. The sketch becomes a drawing: pins, markups, measuring, services and reports work as on any drawing. Drawing menu › Edit sketch… changes it later; pins move with the walls when you type a length. Symbol: smoke / heat detectors, emergency lights, extinguisher, fire damper, 30 / 60 min circles (tap to place, tap again to remove; counted in the report\'s symbols table). Stairs: drag a box from the bottom step to the top; the arrow points UP (tap the stairs to turn or delete). From a photo of a plan: take or pick a photo of a printed plan (e.g. a fire alarm zone plan) and Claude redraws each room and corridor with its name and zone (needs your Claude API key in Settings › Drawing reader; cost charged to your account). Check the rooms, then type one wall length to set the scale.'],
      ['A drawing', 'Tap Add and tap the drawing to drop a numbered pin (001, 002…). Tap a pin to open it. Press and hold a pin and drag to move it; hold and let go for Duplicate here, Copy to another drawing or Delete. The check name in the Add bar picks the check for new pins.'],
      ['Drawing menu › Copy pins to…', 'Copies all the drawing\'s pins (or picked ones) to another drawing as the same doors, with all their details; tick Start each copy as Not inspected to clear the answers. Pins already on that drawing are skipped.'],
      ['Markup › line thickness', 'The Thin / Medium / Thick button beside the colours sets the thickness of new lines, arrows, pen, boxes, areas and measure lines. With a markup selected it changes that one. Shown on screen and in PDFs.'],
      ['Markup › Measure', 'Drag along something you know the length of (a door opening, grid line or printed dimension). A magnifier above your finger shows the exact point. Move either end point onto the right spot, type the real length in the bar at the top and tap Set. Every line you drag after that shows its real length; move any line by its end points.'],
      ['Markup › Walls', 'Measure around walls once the scale is set (Measure first). Tap each corner along the walls: each length shows beside its wall and the total under the last corner, with the running total in the panel. Tap the last corner again or Finish. Move any corner by its ring (Walls tool on, or the line selected); Undo takes off the last corner while drawing. Areas and boxes now show their perimeter beside the m², and their corners can be moved the same way. Names: when you finish an area or a wall run the app asks for a name (e.g. Corridor ceiling; Skip to leave it); Select one and tap Name / Rename to change it. On screen and in the PDF report, which lists each drawing\'s areas and measurements (name, type, m², length or perimeter, total area) under the drawing.'],
      ['Markup › Symbols', 'Fire safety symbols: 30 min and 60 min fire-resistance, fire extinguisher, smoke detector, heat detector, fire damper, emergency light (bulkhead / strip and round downlight). Pick one and tap the drawing to place it; size S / M / L; press a symbol and drag it to move it (Symbols or Select); tap a symbol to select it (size, delete). Counts show on each button and in a Symbols table on the PDF report. Symbol shapes: FSCF practice, source to be confirmed (BS 1635 / I.S. 3218 / I.S. 3217).'],
      ['Start service', 'Starts a visit: choose Inspection / Remedial / Replacement, read and sign the RAMS (with the Aspergillus sheet if wanted). Work can be recorded once the RAMS is signed.'],
      ['End service', 'On the drawing, End service is a small button above the tools; Pause / Resume is one button on the Add row (green dot = live, orange = paused). End-of-service questions, the signed declaration photo, then the report and the Excel file are made. Drawings of the same service and visit that are still live (e.g. five floors done in January) are listed and ticked: they are ended together with ONE report and ONE declaration. Another month (February, April…) or another trade is its own service with its own report and declaration. Untick a drawing to end it on its own later. Owner: if doors on the visit need work, the app then asks Make the quote: one line per door from the fail items and their materials, priced from Business › Costing, with a list of items that have no price yet first.'],
    ]],
    ['Doors tab', 'Every door on the site as a list, with search. Add door (no drawing), which asks which check the door gets, and the tool buttons in a grid under it: Labels, Logbook, Door types, Forms, Import Excel and Template (an Excel template for importing a door list). Doors with a label fitted show a Label tag.', [
      ['Door types', 'Two A3 drawing sheets with your logo: every door style in elevation (with or without vision panel) and plan (swing), single acting, double acting and leaf and a half. The type number is the door style only: types 1–7 plain doors (single, double, leaf and a half, double acting), types 8–14 with over panels and side panels, and on sheet 2 types 15–25 the same doors with small vision panels and types 26–28 double acting doors with over panels and the double acting unequal pair. The fire rating (e.g. E30Sa (FD30S)) is given per door on the schedule, as the notes say. Vision panels drawn in the Part M zone (500–1500 mm above floor) with a note of the Part M vision panel requirements. Finishes key: P primed, V veneered (veneer type noted, e.g. 2-V (OAK)), F/EL Formica with exposed lippings, F/UL Formica with unexposed lippings. Drawing no. FSCF-DT-01. Saved in the site\'s Files › Door types; Save PDF or Share.'],
      ['Materials needed', 'Every stock item the failed doors on this site need, from the materials linked to their fail items: code, item, total quantity and number of doors, then a list by door. PDF saved in the site\'s Files › Reports; Save PDF or Share. Codes and quantities only, no prices. Taking the materials off stock is on the roadmap.'],
      ['Logbook', 'One PDF with each door\'s whole history: details, every inspection (the latest and the earlier ones) with checks, fail items and remedials, repairs done and who checked them, signs, products, photos, the same door on other services and the change log. All doors or picked ones. No prices and no access codes. Saved in the site\'s Files › Logbooks; Save PDF or Share.'],
      ['Labels', 'Makes QR door labels for the site\'s doors: all, only those with no label yet, or picked ones; on 36 mm or 24 mm label-printer tape or A4 sticker sheets (21 per sheet). Each label has the FSCF logo, the QR code, door number, place, site and rating. The PDF is saved in the site\'s Files › Labels; Print shares it to the printer\'s app (e.g. Brother iPrint). Also in each drawing\'s menu (Door labels…) for that drawing only. A label opens the newest copy of its door (the latest service).'],
      ['Forms', 'The Forms page for this site: its forms in progress and signed, and Fill in a form with the site filled in.'],
      ['Fire stopping register', 'Shows when the site has fire stopping pins. One register of every penetration: number, location, service, wall / floor, required rating, size, product, tested system / ETA, label, work done, result, fail items and data sheet, as a PDF (with the before / during / after photos) or Excel. No prices. Saved in the site\'s Files › Reports; Save or Share.'],
    ]],
    ['Repairs tab', 'Remedial and replacement work, kept separate from inspections, with its own photos and sheet. When the last repair on a door is ticked done (the door is complete), the app asks once "Take materials off stock?": the door\'s materials are listed ticked with their quantities; change them, untick what wasn\'t used, add another item, or Skip. Nothing comes off stock by itself. Materials off stock on the door\'s repair sheet does it again at any time; Tools & stock › Used on jobs shows each one with the door number and Undo.'],
    ['Files tab', 'The site\'s documents in folders: Reports, Certificates, RAMS, Notes and more. Tap a file › Move to another folder or site moves it to another folder, or to another site.'],
    ['Export tab', 'The inspection report PDF, Excel, production list for the joinery and other exports.'],
  ]],
  ['A pin (door)', 'Opened by tapping a pin or a door in the list. Jump bar under the picture: Info, Replacement, Inspection, Photos, Defects, Recommendations, Signs, Materials, Notes & dates, History.', [
    ['Door label fitted (Info)', 'Tick when the QR label is stuck on the door; the date is kept and the door shows a Label tag in the Doors list.'],
    ['Door style (Info)', 'Door checks: tap to pick the door\'s type from your door types sheet (FSCF-DT-01, pictures of types 1–28), or Not on the sheet. It fills Leaf / swing where the type makes it clear (pick LH / RH yourself on handed types). A type with no glazing answers the glazing questions N/A where they are still unanswered, with a note; a single-leaf type does the same for the pair-only questions (astragal, flush bolts, selector, double doors); a glazed type leaves them for you. Side and over panels count as glazed unless you tick Panels are solid. Shown on the report and the door logbook.'],
    ['Write NFC tag (Info)', 'Hold an NFC sticker to the back of the phone to write this door\'s link onto it (Chrome on Android, on the web address). The date is kept. Tapping the tag later opens the door (Scan › Tap an NFC tag, or the phone itself opens the link).'],
    ['Copy to… (bottom of the pin)', 'Copies the pin to another drawing. Same door, another service (e.g. next month\'s drawing): keeps its pin number, ref and all details, and the door label opens the newest copy. A different door like this one: new pin number and ref, same details.'],
    ['History › Door logbook (PDF)', 'The logbook for this one door: its whole history in one PDF, saved in the site\'s Files › Logbooks.'],
    ['History › Fill in a form', 'Starts a form (pick which) for this door, with the site and drawing filled in.'],
    ['History › This door on other services', 'Every other copy of this door (other months / drawings), with its result; tap one to open it.'],
    ['Check type (first button in the row across the top)', 'Works for any type of check. Tap it to see which check this pin uses and to change it for this pin only. The drawing and other pins keep theirs.'],
    ['Info', 'A summary card (the pin ref and location are in the title bar above): the fire rating (e.g. E30Sa, or FD30S: separate ratings), door style with its hand, FA zone, access (N/A, Swipe or the door code itself; codes never go in reports) and label number. Tap Edit to change them (Done closes); a new pin opens on the boxes. Once a door style is picked, only the hand (LH / RH) is asked. What the door type and leaf letters mean is printed on the PDF report for the client.'],
    ['Replacement (below Photos)', 'Replacement drop-down and its fields, and Fire door status: Nominal, Notional, Evidenced or Certificated (shown on the report).'],
    ['Replacement › Clear opening at 90°', 'On a door marked for replacement: Work it out opens the clear opening calculator with the door\'s width filled in; Save keeps the answer (mm, Pass / Fail and the minimum) on the door, the PDF report, the door logbook and the production list.'],
    ['Result, category and risk (above History)', 'Not inspected / Pass / Fail and the other results, the Category and the Risk rating.'],
    ['Work done (Call-out)', 'Only on the Call-out check (pick Call-out as the site\'s type of work, or as the check for a door with no drawing). No questions: type each job you did, e.g. Repair to panic bar system, tap Add, and tick it when it is done (date, time and your name are kept). The cross takes an item off. Items you typed before are offered as you type. Photos, notes, result and history stay; inspection questions, replacement, defects, recommendations, signs and materials are hidden. The PDF report and the door logbook list the items and whether each is done.'],
    ['Inspection', 'The check\'s questions: Pass / Fail / N/A (or No action / Action / N/A); the pencil on the right of each answer row adds a note. The small panel at the top answers many at once: All questions Pass / Fail, or Unanswered only Pass / Fail / N/A (tap a lit button again to undo). On a door with no drawing, Change check sits here.'],
    ['Materials on a failed question', 'Door checks: a question answered Fail (or Action required) shows a Materials button with the count (no list). Tap it: tick what is needed (USUAL = the standard items; Show all for more; + Item not listed), Next: quantities, Done. The list itself is in Materials for this door. Dampers, fire alarm, emergency lighting, extinguishers and fire stopping work the same way. Long lists (drop seals, seals) have a search box (code, size such as 20x4, or name) and a Type drop-down (drop seals: face fixed, routed 12 x 20, routed Superior 14 x 22, routed 15 x 28, fir tree; seals: by size, batwing, flipper, hinge pad…). Ticked items always stay in view. Add more materials (whole stock list) has a Group drop-down and the same search.'],
    ['Repair techniques', 'Door checks: one list under the questions. Tap + Add a repair technique and pick from the Accepted Repair Techniques (ART numbers, 2026 issue); the ones that match the failed questions are listed first as Suggested. Pick as many as the door needs; the cross takes one off. Each goes on the PDF report, the door logbook and the repair sheet with its wording.'],
    ['Gap readings (mm)', 'Door checks: a fold under the questions to type the gaps you measure: hinge side, head, closing (lock) side, meeting edges (pairs) and under door. A reading outside 2–4 mm (BS 8214:2016, 9.5.2), over 10 mm under the door (Fire Safety for Building Owners manual, 29 point check), or over 3 mm under a smoke door (S / Sa) with no threshold / drop seal (BS 8214:2016, 12.3) turns red. The door\'s own test evidence or the manufacturer\'s limits come first (BS 8214:2026, 13.5.2 / 13.5.3). The readings print on the report and the door logbook. They never answer a question for you.'],
    ['No access (Result)', 'Pick No access in Result and a box opens: why (locked / no key, room occupied, resident in the room, refused, blocked, clinical restriction, under works, unsafe, other), a note (who you asked, when to come back) and Photo. The reason prints on the report and the logbook.'],
    ['Materials for this door', 'Under the questions (on the fire damper, fire alarm, emergency lighting, extinguisher and fire stopping checks it is Materials for this damper / device / luminaire / extinguisher / penetration, with their own codes DMP-, FA-, EML-, EXT- and FST-): one list of everything the door needs to go back to its original installed condition. Each line shows its code and the question it came from (Q10…) or Added; change the quantity with − / +, take it off with the cross. + Add more materials (from the stock list) and + Item with no stock code for anything no question asked for. Ironmongery maintenance (1 per doorset; untick if not needed). Prices ex VAT and a total only when prices are unlocked. The report prints the questions, then this list (no prices).'],
    ['Final exits', 'A door typed Final exit – emergency gets the EN 179 checklist, Final exit – panic the EN 1125 checklist (Gen App Regs 2007 Regs 11–12, DHF guide). On a drawing set to another check, tap the check name under the pin number to change it. The location starts with Final exit (emergency) or Final exit (panic) by itself: type the place after it.'],
    ['Fire stopping (penetrations)', 'A check type for fire stopping: pick Fire stopping for a drawing (or one pin) and pin each penetration, linear gap or void. 9 checks citing the Building Regulations (Part B, B3), I.S. EN 1366-3 / 1366-4 and I.S. EN 13501-2, each linked to its fail item and remedial. Penetration details: wall / floor, construction, required rating, size, services, product, tested system / ETA, classification, label no. and work done. Link a data sheet / certificate from My files or the site\'s Files. Photos: tap Before, During or After before taking them; tap a photo to change its tag.'],
    ['FDIS 86 point inspection', 'A check type (pick it for a drawing, or tap the check name for one pin): your FDIS scheme checks, 25 sections and 86 checks, each citing its FDIS number. Each section has a heading with Section N/A (e.g. no panic set or floor spring): tap it to answer the whole section N/A, tap again to undo. Each fail gives an FDIS fail item whose remedial quotes the R.N. repair numbers of the FDIS inspection sheet (Rev 3).'],
    ['Photos', 'Photo, Video, Gallery. Photo opens the back camera: take as many photos as you need, then Done saves them all (Cancel keeps none). Inside the Claude app the phone\'s own camera opens instead; after each photo tap Take another for the next one.'],
    ['Fail items & materials', 'Door checks: called Other defects, it only holds defects you type in that no question covers (Add defect), each with its remedial and repair technique folded away; a failed question\'s fault and materials are under the question itself, and photos go in Photos & videos. Other checks: one card per failed question or fail item: its question number, the materials drop-downs with quantities (the only place materials are picked), and Photo / Gallery for the fail item. Remedial work and the BM TRADA ART are folded under the card. No prices; with prices unlocked the folded part and the Prices section show the priced products.'],
    ['Prev / Done / Next', 'Moves between pins on the same drawing.'],
  ]],
  ['Schedule tab', 'Three tabs: Calendar, Tasks and Inspections. The tab badge counts overdue inspections and overdue tasks.', [
    ['Calendar', 'A month at a time (‹ › and Today). Dots on each day: blue = your Google Calendar, black = a task, copper = an inspection due. Tap a day to see its events (Open goes to Google Calendar), its tasks (tick them here), the inspections due (Inspect opens the drawing) and, on today, anything overdue. + Task adds a task due that day. Google Calendar shows inside the Claude app (Google Calendar connector) and on the web address once signed in with Google.'],
    ['Tasks', 'Your to-do list: type a task, pick a date if it has one, Add. Grouped Overdue, Today, Next 7 days, Later, No date; Done folds away at the bottom. Tick the circle when it is done; tap a task to change it, give it a site or notes, or delete it. On the web address, signed in with Google, the list is kept in step with Google Tasks both ways: a tick here completes it in Google Tasks, a new task goes to Google Tasks, and tasks added or ticked in Google Tasks come in here (Sync now does it at once). Each Google task is kept once, whichever devices you use. Inside the Claude app the changes go to Google the next time the app is opened on the web address, as Claude has no Google Tasks connection.'],
    ['Inspections', 'Doors due for inspection by site and drawing: overdue, next 30 days, upcoming.'],
    ['Book a visit', 'On the Inspections tab (and on a calendar day) each drawing with doors due has Book a visit: pick the date, start time and how long, check the title, address and notes (the doors due are listed), Book. The visit goes into your Google Calendar (inside the Claude app through the Google Calendar connector; on the web address once signed in with Google) and shows in green on the Calendar tab and as "Booked" on the row. Change booking moves it or removes it, in Google Calendar too. No guests are invited. If Google can\'t be reached the booking is kept in the app and a calendar file is offered.'],
    ['Remind your clients', 'Top of the Inspections tab: each site with doors due within 30 days (or 14 / 60 / 90, pick it) or overdue, with its customer. Email client makes the reminder (site, due dates, number of doors, the site\'s inspection frequency) to the customer\'s email from the customer list: a Gmail draft inside the Claude app, or a new Gmail message. Nothing is sent by the app: check it and send it yourself. The site then shows Reminder made with the date.'],
  ]],
  ['Repairs tab', 'All open repair items across your sites; tap one to go to that site\'s Repairs.'],
  ['Business tab', 'Owner PIN. The business side.', [
    ['Business page', 'Invoices overdue / unpaid / paid, totals by month, customers, sites, work types, costs, quote win rate, reminders. Not sent yet (WIP): Mark sent on an invoice once you have sent it; it then counts as invoiced and owed (Not sent undoes it). Your Excel file is not changed.'],
    ['Pricing Hub', 'Your workbook and price lists; Fail item costs.'],
    ['Costing', 'Material and labour (ex VAT, per unit) for every FSCF code, once: To cost / All, search, folds by category; each code shows where its price comes from now and the customer price with your margin. Labour items: Routing and Ironmongery maintenance. Fill blank labour from PD master copies your SERV PD MASTER rates as a start. Costing sheet (Excel) to fill on the laptop, then Load filled sheet. Fail items (optional): a price for a fail item you always charge for. Pricing docs and quotes from reports use these first, marked Confirmed. Also in the Pricing Hub.'],
    ['Quotes & invoices', 'Make quotes and invoices; add them to your workbook (FSCF PRICING HUB 2027 or INVOICES AND QUOTES). A quote made from a report also brings its pricing doc: a SERV PD tab in your PD layout, placed after your last PD, and the quote\'s door lines read their prices from it. The new revision is saved on this device and, if ticked, in Google Drive.'],
    ['Customers', 'Your customer list with codes, contacts and emails.'],
    ['Customers: Recent emails', 'In a customer\'s details, Recent emails lists your Gmail emails to and from that customer (inside the Claude app), to read, save to a site or reply to as a draft.'],
    ['Purchase orders', 'Every order you give a supplier or subcontractor, numbered in order FSCF-PO-0001, FSCF-PO-0002… (one series). Start a draft from here, a stock item, a supplier, or the Reorder list. A draft can carry any of: supplier (stock suppliers, subcontractors or a name typed in), type (materials, subcontractor, plant / hire, service, other), job number, site, your quote / invoice number, the supplier\'s quote number, required by date, deliver to, a description in your own words, item lines (from the stock list with codes, or typed) with € each ex VAT, an agreed value, notes and attached files (e.g. a subcontractor\'s quote). Approve and number gives it the next number, makes the PDF and saves it in My files › Purchase orders and Google Drive. Search finds a PO by number, supplier, job, site, quote, item code or words. Owner only (PIN).', [
      ['Approve and number', 'Gives the draft the next FSCF-PO number (in order, no gaps), with your name and the date. After that it can\'t be changed or deleted: cancel it instead (the cancelled copy is kept, marked CANCELLED).'],
      ['Email to supplier', 'A Gmail draft to the supplier with the PO PDF attached, for you to check and send (the app never sends).'],
      ['Book in a delivery', 'What arrived against the PO, with the delivery docket / despatch note number; stock items go into stock and the PO shows part delivered or delivered.'],
      ['Supplier invoice', 'The supplier\'s invoice number, date and amount ex VAT, with a copy attached; the PO shows invoiced once the invoices reach its value, and any difference is shown.'],
      ['Register PDF', 'A list of every PO (or the ones found by a search) with supplier, job, site, value and status; also saved in Google Drive.'],
    ]],
    ['Onboarding', 'A new starter followed from day 1 to the 6-month review, built from your own Fire Door Inspector Onboarding Programme, the 3.2 H&S Induction record and 4.1 Training induction. Week 1 day by day (company and compliance, standards, the app, documentation, PPE and shadowing), the safety induction items (a)–(v) with cards (Safe Pass, CSCS, manual handling, abrasive wheels), next of kin and the declarations, Weeks 2–13 (site training and FDIS Diploma module reviews), Month 3, Months 4–5 and the Month 6 review (KPIs, feedback, development plan). Each item has its due date from the start date (red when overdue) and its source. Behind your PIN.', [
      ['New starter', 'Name, role, start date, trainer, phone and email; then tap the box beside each item to tick it done (today, by the trainer), or tap the words to change the date, mark it N/A or add a note. All done ticks a whole stage.'],
      ['Sign off', 'At the safety induction, the end of Week 1, Month 3 and Month 6 the new starter and the trainer sign on the phone; the record PDF is made and saved in My files › Onboarding. Signing Month 6 marks the person completed.'],
      ['Record PDF', 'The whole record (details, cards and declarations, every stage with due / done dates, the review, the signatures and the sources), saved in My files › Onboarding. Blank programme (PDF) prints the programme with no name.'],
    ]],
    ['Quality (ISO 9001)', 'The start of your quality management system for ISO 9001. This year\'s figures (recorded, open, overdue actions, complaints, closed and checked as worked), then every nonconformity and complaint, open ones first. Behind your PIN. The ISO 9001 clause numbers shown are to be confirmed against the standard.', [
      ['Quality policy, scope & objectives', 'A starting draft written by the app from the work FSCF does: change it to your own words, set targets, who and by when for each objective, then Approve and sign. The PDF (FSCF-QMS-01) is saved in My files › Quality. Change it and approve again and it goes up one revision in Document control. Some objectives are measured by the app from the register.'],
      ['Nonconformity', 'Anything that went wrong: our own work, a fault on our repair or install, a supplier or product, a subcontractor, an audit finding. Five steps: what happened (with photos and the site), put it right now, why it happened, stop it happening again (who, by when) and check it worked. Each gets a number NCR-YYYY-NNN; closing it makes the PDF (FSCF-QMS-02) in My files › Quality.'],
      ['Complaint', 'The same record for a customer complaint, with the customer and the date you acknowledged it.'],
      ['Register (PDF)', 'Every nonconformity and complaint in one table (FSCF-QMS-03), saved in My files › Quality.'],
    ]],
    ['Suppliers & subcontractors', 'What you spent with each supplier and subcontractor, by year, from the FSCF tab of your workbook (import the workbook to update it). Shows invoice value, paid from the bank and RCT kept back. Tap a name to see each payment; tap a payment to say who it was paid to, add the invoice number and invoice amount (before RCT) and tick Checked against the invoice. An opened name shows its main contact, phone, email, address and VAT number (tap a phone or email to call or write). Edit sets these, a subcontractor\'s RCT rate and the words in the FSCF tab that mean them. Payments nobody is known for are under Not known yet. An opened name also lists its purchase orders (that year), with the value ordered against what was invoiced on them; tap one to open it. Owner only (PIN).'],
    ['Company documents', 'Your insurance, tax clearance, Safe Pass, manual handling, FDIS diploma, CPD certificates, safety statement and flyer, each with its expiry date: green = in date, orange = expires within 30 days, red = expired. A notice shows on Home once a day while one needs attention. Get / Get all from Google Drive brings the files into the app (My files › Company documents). Tap a document to change its dates, attach a new copy when renewed (old details kept under Previous) or archive it. Add document for anything else (e.g. Q-Mark certificate).', [
      ['Contractor pack', 'One PDF for a main contractor or tender: cover page with your company details and a contents list (document, issued by, valid until), then a copy of each document ticked. Expired ones start unticked. Saved in My files › Contractor packs; Share or Save PDF.'],
    ]],
    ['Customer portal', 'Give a customer access to their sites, copy or email the web link, see what they looked at. A customer signing in sees only their shared sites; an account not given access sees only "not set up yet"; on the web address a new device opens on a sign-in page.'],
    ['Customer portal: From customers', 'Faults reported and quote answers sent from the portal, newest first, New ones marked. Photo, Signature, Add to the door (puts the fault in the door\'s notes), Record on the quote (accepted / declined with name, date and signature), Reply / status (the customer sees your reply and Seen / Done). Needs supabase/portal2.sql run once in Supabase.'],
    ['Quotes & invoices: Customer portal', 'On a quote, Customer portal puts the quote PDF (customer prices only) on the site\'s portal so the customer can open it and accept or decline it with a signature.'],
  ]],
  ['Defects tab', 'Opens Settings › Defect list: the fail items for each check, their remedial wording, references and costs. Materials on each fail item links stock items (with their codes) and how many: they show on every door where that item fails.'],
  ['Settings', 'Opened with the cog on Home.', [
    ['Inspection checks', 'Pick a check type, then edit its questions, item types, defects and prices.'],
    ['You and your company', 'Your name, signature, company details and logo.'],
    ['Lists used on every project', 'Materials, risks, categories, work types and other lists. Door categories are in capitals: Add category (type a name, tap Add), the cross takes one off; a new category made on a pin joins this list.'],
    ['Drawing reader', 'Your Claude key for reading drawings and tidying voice notes. Cost is charged to your account.'],
    ['Fields', 'Replacement fields and extra fields on a door.'],
    ['Google', 'Only on the web address. Sign in with Google: then Gmail drafts, reading a site\'s or customer\'s emails, Drive backups and files from your Drive, and Calendar reminders work there too (inside the Claude app they use Claude\'s connectors). The sign-in lasts about an hour on this device; tap Sign in again when asked. Sign out of Google removes it from this device. The app never sends email, it makes drafts.'],
    ['Online sync', 'Sign in so your phone, tablet and laptop share the same data. People: add operatives. Owner: Space used online shows about how much of the 1 GB of file space on Supabase\'s free plan your photos, videos, files and drawings take, with a warning when it is nearly full. Prices stay with the owner: cost prices, labour and values are sent in owner-only records, so operatives\' phones never receive them (run supabase/prices.sql once).'],
    ['Backup', 'Back up to Google Drive, Restore from file(s) (pick a backup downloaded from Drive).'],
    ['App guide', 'This guide as a PDF, plus the three short guides: for you (owner), for an operative and for a client. The three are also saved in My files › App guides and made again by themselves each time the app changes.'],
  ]],
];

const INK = [30, 30, 30]; const ORANGE = [194, 103, 44]; const GREY = [100, 100, 100];

// Three short guides (owner, 6 Dec 2026): one for the owner (everything), one for an operative (only what an operative's
// app shows: no prices, Business tab, My files or owner settings) and one for a client (the customer portal). Made from this
// tree, so they change whenever GUIDE changes; saved in My files › App guides each time GUIDE_REV goes up.
// Paths (and everything under them) an operative never sees (isOperative(): priced() false, owner-only views refused).
export const OWNER_ONLY = [
  'Settings › Google',
  'Home › Tiles: Ask Claude, Health & safety, Tools, My files › Health & safety › Document control › Issue a new revision',
  'Home › Locked / Unlocked button (top row)',
  'Home › Quote',
  'Home › Tiles: Ask Claude, Health & safety, Tools, My files › My files',
  'Home › Tiles: Ask Claude, Health & safety, Tools, My files › Forms › Form templates',
  'Schedule tab › Remind your clients',
  'Home › Time bar: Sign in / Switch / Sign out / Timesheet › Copies in Google Drive',
  'A site › Emails for this site (Plans tab)',
  'Business tab',
  'Settings › Inspection checks',
  'Settings › You and your company',
  'Settings › Lists used on every project',
  'Settings › Drawing reader',
  'Settings › Fields',
];
// The customer portal, as a customer sees it on the web address (renderGate, renderPortal)
export const CLIENT_GUIDE = [
  ['Signing in', 'Open the FSCF Ireland Ltd web address that FSCF Ireland Ltd sent you, on your phone, tablet or computer.', [
    ['Create account (first time)', 'Type your email and a password (at least 8 characters) and tap Create account. Open the confirmation email, tap the link in it, then come back and tap Sign in.'],
    ['Forgot password? Set a new one', 'Type your email and tap it. Open the email on the same phone and tap the link: the page opens and asks for a new password.'],
    ['Sign in', 'Your email and password. Use the same email FSCF Ireland Ltd has for you: they give that email access to your sites.'],
    ['Your account is not set up yet', 'Shown until FSCF Ireland Ltd has shared your sites with you. Tap Check again later, or ask FSCF Ireland Ltd.'],
  ]],
  ['Your sites', 'Every site FSCF Ireland Ltd has shared with you. At the top, a bar chart of all your doors by result at their latest inspection (pass, fail, not inspected…) with the number and percentage of each; each site has its own bar. Tap a site to open it.'],
  ['A site', 'The site\'s address and its doors at a glance.', [
    ['Next inspection due', 'The date the next inspection of the site falls due (red when overdue).'],
    ['Pass / Fail / Not inspected', 'How many doors are in each result at the last inspection, with a bar chart of the same.'],
    ['Most common defects', 'The defects found most often on the site\'s doors, longest bar first, with the number of doors for each.'],
    ['Report a fault', 'Tell FSCF Ireland Ltd about a problem on the site, or on one door (Report a fault on this door), with words and a photo if you like. It shows under Your messages with Sent / Seen / Done and any reply.'],
    ['Quotes', 'Quotes FSCF Ireland Ltd has sent you for the site: Open to read it, Accept or decline with your name and signature.'],
    ['Reports, certificates & logbooks', 'The inspection reports, certificates, RAMS and door logbooks for the site. Tap one to save or open it.'],
    ['Doors', 'Each door with its number, location, door type, inspection date and result. A failed door lists its defects with the remedial work recommended in the inspection report and the reference it comes from. A door inspected on more than one service (e.g. monthly) shows its latest; Choose service shows another. Scanning a door label (or a numbered label fitted to a door) opens that door and asks which service.'],
    ['All sites', 'Back to your list of sites.'],
  ]],
  ['Sign out', 'The button at the top right. You can sign in again any time.'],
  ['Prices', 'Prices are never shown in the portal. Ask FSCF Ireland Ltd for a quote.'],
];
export const AUDIENCES = {
  owner: { title: 'App guide for the owner', file: 'Owner', intro: 'Everything in the app, screen by screen.' },
  operative: { title: 'App guide for operatives', file: 'Operative', intro: 'What an operative signed in to their own FSCF account sees. Prices, costs, the Business tab, My files and the owner\'s settings are for the owner only and do not appear.' },
  client: { title: 'Customer portal guide', file: 'Client', intro: 'For FSCF Ireland Ltd customers: how to sign in to the customer portal and what it shows. Prices are never shown.' },
};
const dropOwner = (entries, pre = '') => entries
  .map(([n, w, k]) => { const path = pre ? pre + ' › ' + n : n; return OWNER_ONLY.includes(path) ? null : [n, w, k ? dropOwner(k, path) : k]; })
  .filter(Boolean);
export const guideFor = (aud) => (aud === 'client' ? CLIENT_GUIDE : aud === 'operative' ? dropOwner(GUIDE) : GUIDE);

export async function guidePdf(aud = '') {
  const A = AUDIENCES[aud] || null;
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  capsPdf(doc);
  const W = 210; const M = 16; const CW = W - 2 * M; const BOTTOM = 280;
  let y = 20;
  const font = (s, z, c = INK) => { doc.setFont('helvetica', s); doc.setFontSize(z); doc.setTextColor(...c); };
  const need = (h) => { if (y + h > BOTTOM) { doc.addPage(); y = 20; } };
  font('bold', 20, ORANGE); doc.text('FSCF IRELAND LTD', M, y); y += 7;
  font('bold', 14, INK); doc.text(A ? A.title : 'App guide: what each button does', M, y); y += 6;
  font('normal', 8.6, GREY); doc.text(`Rev ${GUIDE_REV} · ${GUIDE_DATE} · ${aud === 'client' ? 'each screen of the portal and what is on it' : 'each screen with the buttons on it (outlined in copper in the pictures), and what opens below them'}`, M, y); y += 4;
  doc.setDrawColor(...ORANGE); doc.setLineWidth(0.6); doc.line(M, y, W - M, y); y += 8;
  if (A) { font('normal', 9.6, INK); for (const ln of doc.splitTextToSize(A.intro, CW)) { doc.text(ln, M, y); y += 4.4; } y += 4; }
  // tier 0 = a main screen (copper heading), deeper tiers are indented with a marker. Each entry's picture (tests/guide-shots.cjs,
  // copper outline round the button) sits in a column on the right, level with its words.
  const PW = 46; const TW = CW - PW - 5; // picture width, text width
  const picOf = (path) => { const s = aud === 'client' ? null : SHOTS[path]; if (!s) return null; const h = Math.min(PW * s[2] / s[1], tierH(path)); return { url: s[0], w: h * s[1] / s[2], h }; };
  const tierH = (path) => (path.includes(' › ') ? 62 : 96); // whole screens bigger than button strips
  const drawPic = (pic, top) => {
    const x = W - M - pic.w;
    try { doc.addImage(pic.url, 'JPEG', x, top, pic.w, pic.h, undefined, 'FAST'); } catch { return; }
    doc.setDrawColor(200, 200, 200); doc.setLineWidth(0.2); doc.rect(x, top, pic.w, pic.h);
  };
  const walk = (entries, tier, pre) => {
    for (const [name, what, kids] of entries) {
      const path = pre ? pre + ' › ' + name : name;
      const pic = picOf(path);
      const tw = pic ? TW : CW;
      const ind = Math.min(tier, 4) * 6;
      if (tier === 0) {
        font('normal', 9.6, INK); const whatLines = doc.splitTextToSize(what, tw);
        need(Math.max(18, pic ? pic.h + 8 : 0)); y += 2;
        const top = y - 4;
        font('bold', 13, ORANGE); doc.text(name, M, y); y += 5.5;
        font('normal', 9.6, INK); for (const ln of whatLines) { doc.text(ln, M, y); y += 4.4; }
        if (pic) { drawPic(pic, top); y = Math.max(y, top + pic.h + 2); }
        y += 2;
      } else {
        const marker = ['', '•', '›', '-', '·'][Math.min(tier, 4)];
        font('bold', 10, INK);
        const nameLines = doc.splitTextToSize(name, tw - ind - 5);
        font('normal', 9.2, INK);
        const whatLines = doc.splitTextToSize(what, tw - ind - 5);
        const textH = nameLines.length * 4.6 + whatLines.length * 4.2 + 2;
        need(Math.max(textH, pic ? pic.h + 3 : 0));
        const top = y - 3.4;
        font('bold', 10, tier === 1 ? ORANGE : INK); doc.text(marker, M + ind - 4 + 4, y);
        nameLines.forEach((ln, k) => doc.text(ln, M + ind + 4, y + k * 4.6)); y += nameLines.length * 4.6;
        font('normal', 9.2, INK); whatLines.forEach((ln, k) => doc.text(ln, M + ind + 4, y + k * 4.2)); y += whatLines.length * 4.2 + 2.2;
        if (pic) { drawPic(pic, top); y = Math.max(y, top + pic.h + 5); }
      }
      if (kids?.length) walk(kids, tier + 1, path);
    }
  };
  walk(guideFor(aud), 0, '');
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); font('normal', 7.4, GREY); doc.text(`FSCF IRELAND LTD · ${A ? A.title.toUpperCase() : 'APP GUIDE'} · REV ${GUIDE_REV} · PAGE ${i} OF ${n}`, W / 2, 291, { align: 'center' }); }
  stampDoc(doc, 'guide-' + (aud || 'all'));
  return doc.output('blob');
}
