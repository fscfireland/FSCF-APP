import sys
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import mm
CH = colors.HexColor('#23282d'); CU = colors.HexColor('#c2672c'); GR = colors.HexColor('#5a5f64')
H1 = ParagraphStyle('h1', fontName='Helvetica-Bold', fontSize=13, textColor=CH, spaceBefore=10, spaceAfter=4)
H2 = ParagraphStyle('h2', fontName='Helvetica-Bold', fontSize=10.5, textColor=CU, spaceBefore=6, spaceAfter=2)
B = ParagraphStyle('b', fontName='Helvetica', fontSize=9.2, leading=12, textColor=colors.black)
T = ParagraphStyle('t', fontName='Helvetica-Bold', fontSize=9.4, leading=12)
N = ParagraphStyle('n', fontName='Helvetica', fontSize=8.4, leading=11, textColor=GR)
BOX = '<font name="ZapfDingbats" size="12">o</font>'

def items(rows):
    data = []
    for r in rows:
        title, note = r[0], r[1] if len(r) > 1 else ''
        cell = [Paragraph(title, T)] + ([Paragraph(note, N)] if note else [])
        data.append([Paragraph('&#9744;', ParagraphStyle('x', fontName='DejaVu', fontSize=15, leading=15)), cell, ''])
    t = Table(data, colWidths=[9*mm, 140*mm, 28*mm])
    t.setStyle(TableStyle([('VALIGN', (0,0), (-1,-1), 'TOP'), ('LINEBELOW', (0,0), (-1,-1), 0.3, colors.HexColor('#cccccc')),
        ('LINEBELOW', (2,0), (2,-1), 0.6, colors.HexColor('#999999')), ('TOPPADDING', (0,0), (-1,-1), 4), ('BOTTOMPADDING', (0,0), (-1,-1), 5)]))
    return t

def steps(lines):
    return [Paragraph(f'{i+1}. {l}', B) for i, l in enumerate(lines)]

from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
pdfmetrics.registerFont(TTFont('DejaVu', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))

story = []
story.append(Paragraph('Updated 25/12/2026 (app v0.141.0). Tick each box when it is done and write the date in the right-hand column. Section A is what <b>you</b> need to do. '
    'Sections B to G are Claude\'s suggestions for the app, in a sensible order; ask for them one at a time ("next roadmap item") or by number.', B))

story.append(Paragraph('DONE SINCE THE LAST ROADMAP (21 DEC 2026)', H1))
story.append(Paragraph('<font name="DejaVu">&#10003;</font> Questions &#8594; materials &#8594; pricing doc &#8594; quote &nbsp; <font name="DejaVu">&#10003;</font> Costing page and owner-only prices online &nbsp; '
 '<font name="DejaVu">&#10003;</font> Door style per pin with automatic N/A on glazing and pair-only questions &nbsp; <font name="DejaVu">&#10003;</font> Gap readings and no-access reason &nbsp; '
 '<font name="DejaVu">&#10003;</font> Photo of a plan &#8594; sketch, stairs and symbols on sketches &nbsp; <font name="DejaVu">&#10003;</font> Materials off stock when a repair is finished &nbsp; '
 '<font name="DejaVu">&#10003;</font> Purchase orders, VAT returns, team receipts, year-end VAT report &nbsp; <font name="DejaVu">&#10003;</font> Quality system (ISO 9001 pieces) &nbsp; '
 '<font name="DejaVu">&#10003;</font> Vehicle checks, Calendar and Tasks with Google, booked visits &nbsp; <font name="DejaVu">&#10003;</font> Phone notifications, voice commands, big buttons for gloves &nbsp; '
 '<font name="DejaVu">&#10003;</font> Replacement doorset prices (types 1&#8211;28) &nbsp; <font name="DejaVu">&#10003;</font> New logo, letterhead, privacy notice, terms on every quote, safety statement V2.0.', B))

story.append(Paragraph('A. JOBS FOR YOU (MARK)', H1))
story.append(items([
 ('A1. CRO number and registered office', 'Needed on the letterhead, the safety statement, quotes and invoices (Companies Act 2014, s.151).'),
 ('A2. Sign the safety statement V2.0', 'Then add it to Business &#8250; Company documents so it goes into your contractor pack. Say whether Finnan will be an employee.'),
 ('A3. Company set-up in the company\'s name', 'Business bank account, VAT and RCT registration, tax clearance, employer registration (before the first wage), supplier accounts.'),
 ('A4. Insurance in the company\'s name, with employers\' liability', 'Public liability and PI move to FSCF Ireland Limited. Employers\' liability is needed before anyone is employed.'),
 ('A5. Buy fscfireland.ie and set up email on it', 'Guide: docs/FSCF-DOMAIN-GUIDE.pdf. Then Claude moves the app and builds the website.'),
 ('A6. Upload INVOICES AND QUOTES REV 81 and import it in the app', 'Too big for Claude to put in Drive.'),
 ('A7. Copies of standards you buy', 'BS 8214:2008 and 1990 (older-edition checks), I.S. 3217:2023 and I.S. 3218:2024, ISO 9001:2015 (to confirm clause numbers), the HSE Fire Register title page.'),
 ('A8. Approve the quality policy draft', 'Business &#8250; Quality &#8250; Policy: change what you want, then Approve and sign.'),
 ('A9. Privacy notice: retention periods', 'How long you keep customer, staff and job records (draft 0.1 in Drive).'),
 ('A10. Run the Drive tidy script and find the paper receipts still missing', 'Steps are at the top of the script in Drive &#8250; 0 READ FIRST.'),
 ('A11. Van: next service date', 'Health &amp; safety &#8250; Vehicle checks.'),
]))

story.append(Paragraph('B. COMPANY SET-UP IN THE APP (JANUARY 2027)', H1))
story.append(items([
 ('B1. Company details everywhere', 'Once you have them: CRO number, registered office, VAT number on quotes, invoices, reports, letterhead and the portal.'),
 ('B2. Letters on your letterhead from the app', 'Pick a customer, type or dictate the letter, sign, PDF and Gmail draft (never sends).'),
 ('B3. Your new email address in the app', 'On quotes, signs, portal invites and email drafts once fscfireland.ie email works.'),
 ('B4. Two-step sign-in for your account', 'A code from an authenticator app as well as the password, so nobody gets in with the password alone.'),
 ('B5. Emergency access', 'A printed recovery sheet and an optional second owner login for someone you trust, so the business is not locked out if your phone is lost.'),
 ('B6. Payroll export from timesheets', 'Hours per person per pay week as a file for your payroll software, once you employ someone.'),
 ('B7. Subcontractor compliance file: DONE (v0.154.0)', 'Business tab › Subcontractor compliance: RCT, tax clearance, insurance, Safe Pass and more with copies and expiry dates; warnings on Home and before a PO.'),
 ('B8. Leave requests and approval', 'An operative asks for days off, you approve or refuse on your phone; approved leave goes on their timesheet and your Google Calendar; sick days with a photo of the cert.'),
 ('B9. Company deadlines calendar', 'CRO annual return, beneficial ownership register (RBO), corporation tax and preliminary tax, PAYE and RCT returns, insurance and tax clearance renewals, with reminders (dates to confirm with your accountant).'),
 ('B10. Staff file per employee', 'Written terms of employment signed on the phone, Safe Pass / CSCS / manual handling expiry warnings, emergency contact, payroll details, disciplinary and grievance records.'),
 ('B11. Director\'s loan statement', 'Paid from your own money and capital returned turned into a director\'s loan account statement for your accountant at year end.'),
 ('B12. Before your first employee (not app work)', 'Employers\' liability insurance, register as an employer with Revenue, payroll software or accountant, pension auto-enrolment (My Future Fund): confirm with your accountant.'),
]))

story.append(Paragraph('C. JOBS AND MONEY', H1))
story.append(items([
 ('C1. Profit per job number', 'Quote value against POs, materials used and hours from the timesheets, so you can see what each job really made.'),
 ('C2. Quote follow-up', 'A task and a Gmail draft when a quote has had no answer for 14 days.'),
 ('C3. Overdue invoice chasing in stages', 'Reminder drafts at 7, 30 and 60 days, with the late payment interest worked out (clause 22 of your terms).'),
 ('C4. Supplier price rise in one go', 'Raise one supplier\'s prices by a percentage, with the old prices kept.'),
 ('C5. Pay online from the invoice or the portal', 'A card payment link (the payment company charges a fee). Ask before building.'),
 ('C6. Monthly figures PDF', 'Invoiced, paid, owed, spend, VAT estimate and jobs done, made on the first open of each month.'),
 ('C7. Business mileage report', 'From the mileage typed on the daily van check: kilometres per month.'),
]))

story.append(Paragraph('D. SITE WORK AND REPORTS', H1))
story.append(items([
 ('D1. Draw on photos', 'Arrows, circles and words on a defect photo, shown in the report.'),
 ('D2. Before and after photos side by side', 'In the repair report and the door logbook.'),
 ('D3. Installation certificate per replacement door', 'Doorset certificate number, label number, installer and date, for the customer\'s handover pack.'),
 ('D4. Aftercare register', 'Replaced doors with their warranty and a reminder for a 12-month aftercare visit.'),
 ('D5. Customer feedback asked when a job ends', 'A feedback email draft offered after End service (quality system).'),
 ('D6. Fire register for the customer', 'Door register in the State Claims Agency fire register layout.'),
 ('D7. Older BS 8214 editions and the new I.S. 3217 / 3218', 'Once you have the copies (A7): checks for the edition a door was made to.'),
 ('D8. Lone working check-in', 'An operative working alone sets a check-in time; you are told if it is missed. Source to be confirmed.'),
]))

story.append(Paragraph('E. APP, PHONE AND WEBSITE', H1))
story.append(items([
 ('E1. Website on your own domain', 'From the approved mock-up; request a quote goes into the app; customer login = the portal.'),
 ('E2. Android app in the Play Store, then a Samsung watch app', 'Google charges about $25 once. Watch: sign in / out, van check, voice note.'),
 ('E3. Keep online space down', 'When space gets near the limit, move finished sites\' videos to Google Drive.'),
 ('E4. Backup restore test', 'A reminder every 3 months to check a backup really opens.'),
 ('E5. Carpenter / installer onboarding programme', 'Needs your document for it.'),
]))

story.append(Paragraph('G. MORE CHECKS AND COMPLIANCE (25 DEC 2026)', H1))
story.append(Paragraph('Every one of these will cite its source when built; where Claude has not yet read the document it is marked "source to be confirmed" until it has.', N))
story.append(Paragraph('Checks you could sell to customers', H2))
story.append(items([
 ('G1. Fire risk assessment', 'Your FRA work in the app: building, people at risk, hazards, measures, action plan with priorities, PDF. Built from the Code of Practice for Fire Safety Assessment 2022 in your Drive.'),
 ('G2. Building fire safety log for the customer', 'The daily / weekly / monthly / yearly checks from the Fire Safety Guide for Building Owners (Section 8, Table 2): escape routes, alarm test, emergency lights, doors. You set it up; their staff tick it on the portal.'),
 ('G3. Compartmentation survey', 'Walls, ceilings, voids and cavity barriers (not only penetrations), pinned on drawings with photos. TGD B.'),
 ('G4. Fire safety signs survey', 'Every escape and fire equipment sign: present, right symbol, visible, lit. I.S. EN ISO 7010 and the Gen App Regs signage rules.'),
 ('G5. Door opening force reading', 'Newtons from your force gauge per door, flagged when too heavy. TGD M figure to be confirmed.'),
 ('G6. Smoke vents, fire curtains and shutters, powered doors', 'New check types if you take on that work. Standards to be confirmed.'),
 ('G7. Ancillary certificate for Building Control', 'For new-build or fit-out jobs: a certificate for the assigned certifier with your installation records attached. BCAR wording to be confirmed.'),
 ('G8. Safety file pack per job', 'Declarations of performance, certificates, install records, photos and labels in one PDF for the client\'s safety file.'),
]))
story.append(Paragraph('On site', H2))
story.append(items([
 ('G9. Asbestos question before drilling or fire stopping', 'At Start service: "Have you seen the asbestos register / survey for this area?" Asbestos regulations (S.I. No. 386 of 2006).'),
 ('G10. Site induction and permit records', 'Client inductions and permits to work (hot works, isolations, access) as ready-made forms.'),
 ('G11. Construction paperwork reminders', 'On bigger jobs: who is PSDP / PSCS, and your contribution to the safety file. Construction Regulations 2013 (S.I. No. 291 of 2013); details to be confirmed.'),
 ('G12. Podium steps / mobile tower checks', 'Like the ladder checks, for work at height equipment. Gen App Regs, work at height part.'),
]))
story.append(Paragraph('Your own health and safety', H2))
story.append(items([
 ('G13. Chemical and dust register', 'Safety data sheets for mastics, foams, adhesives and wood dust, with a short risk assessment each. Chemical Agents Regulations (S.I. No. 619 of 2001).'),
 ('G14. PPE and mask face-fit records', 'Who has what PPE, harness inspections, face-fit test dates with reminders. Gen App Regs Regs 62–67.'),
 ('G15. Manual handling assessment for doorsets', 'Lifting doors and frames: weights, two-person lifts, aids. Gen App Regs manual handling part.'),
 ('G16. Yearly reviews', 'A reminder each year to review the safety statement, risk assessments and RAMS templates, recorded in document control.'),
]))
story.append(Paragraph('Company, staff and data', H2))
story.append(items([
 ('G17. Staff file', 'Written statement of terms when someone starts, driving licence check for the van, annual leave balance, working time records kept. Employment law details to be confirmed.'),
 ('G18. Data protection (GDPR) tools', 'Delete old records after the retention periods in your privacy notice, export everything held about a person on request, and a breach log.'),
]))

story.append(Paragraph('H. MORE IDEAS (OWNER, 28 DEC 2026)', H1))
story.append(items([
 ('H1. Remedial work not yet quoted', 'Every failed door on every site with no quote yet, the value waiting, and one tap to make the quote.'),
 ('H2. Time per door', 'Average minutes per door for each check type, worked out from your service times, to help price inspections.'),
 ('H3. Service contracts', 'A yearly maintenance agreement per customer: books the visits, sends reminders and makes the invoices.'),
 ('H4. Read the door certificate label', 'Photo of the label on the door edge: Claude reads the certificate number and maker (uses your Claude plan inside the Claude app).'),
 ('H5. Customer signs on the day', 'DONE 28/12/2026 as the service docket: your Ferdia Print docket book in the app, signed on the phone at End service, on the report.'),
 ('H6. Videos kept safe', 'DONE 28/12/2026: every video copied once to Google Drive › 17 FSCF IRELAND SITE VIDEOS, a folder per site.'),
 ('H7. Read a delivery docket', 'Photo of a supplier docket: Claude reads the lines, matches them to your stock codes and books the delivery in for you to check.'),
 ('H8. Finish the visit in one tap', 'At End service one button makes the report, the signed docket, the draft quote and a Gmail draft to the client with them attached (never sends).'),
 ('H9. Monday list', 'One page on Monday: invoices to chase, quotes waiting, documents due to expire, van and ladder checks, low stock, inspections due this month; each line opens it.'),
 ('H10. Ready-made client emails', 'Report attached, quote attached, payment reminder, inspection due, visit booked: name, site and file filled in, opened as a Gmail draft.'),
 ('H11. Same as last time', 'On a repeat service, one tap copies the last inspection of a door as a starting point to check, not a result.'),
 ('H12. Swipe to answer', 'Swipe a question right for Pass, left for Fail.'),
 ('H13. Best walking route', 'Next goes to the nearest pin not yet inspected, so you walk the floor in order.'),
 ('H14. Photo spots the faults', 'Photo of a door: Claude marks likely faults (gaps, seals, closer, wedges, signs) and ticks those questions Fail with their materials for you to confirm.'),
 ('H15. Inspection to invoice', 'Quote accepted on the portal then POs, a booked repair visit and the invoice when the repairs are ticked.'),
 ('H16. Pass a door from the drawing', 'Press and hold a pin and choose All pass, without opening it, for a door with nothing wrong.'),
 ('H17. Fail opens the camera', 'Tapping Fail on a question opens the camera straight away; the photo is tagged to that question.'),
 ('H18. Next pin when the door is finished', 'Once every question is answered the app moves to the next pin (or shows a big Next button).'),
 ('H19. Location suggestions', 'Typing a location suggests rooms already used on the site and the next room number.'),
 ('H20. Common fail items as chips', 'Your most used fail items for that check as one-tap chips at the top; each fails its question with its materials.'),
 ('H21. Start where you stopped', 'Opening a drawing during a live visit goes straight to the first pin not yet inspected.'),
 ('H22. Android Auto (nice to have)', 'Only with the Play Store app (E2) and if Google allows it: today\'s sites as a list on the car screen, tap one for directions. Not needed, just an idea.'),
]))

story.append(Paragraph('F. ON HOLD (WAITING FOR YOU)', H1))
story.append(items([
 ('F1. Single-leaf N/A on floor springs', 'You were undecided.'),
 ('F2. Link door type prices into quotes', 'Ask before linking the doorset price list into every quote.'),
]))

def gpage():
    out = [Paragraph('HOW TO: GOOGLE SIGN-IN FOR THE WEB ADDRESS', H1),
      Paragraph('Do this on the laptop, signed in to the Google account the business uses. About 30 minutes. Nothing here costs money. '
        'Screens on Google change now and then: if a button has a slightly different name, pick the nearest one or send Claude a screenshot.', B),
      Paragraph('Part 1 – Make a Google Cloud project', H2)]
    out += steps(['Go to <b>console.cloud.google.com</b> and accept the terms if asked.',
      'Top bar: click the project list › <b>New project</b>. Name it <b>FSCF Ireland App</b>. Click Create, then make sure it is the selected project.'])
    out.append(Paragraph('Part 2 – Turn on the Google services', H2))
    out += steps(['Left menu: <b>APIs &amp; Services › Library</b>.',
      'Search for and click <b>Enable</b> on each: <b>Gmail API</b>, <b>Google Drive API</b>, <b>Google Calendar API</b>, <b>Google Tasks API</b>.'])
    out.append(Paragraph('Part 3 – The sign-in screen (consent screen)', H2))
    out += steps(['Left menu: <b>APIs &amp; Services › OAuth consent screen</b> (may be called <b>Google Auth Platform</b>). Click <b>Get started</b>.',
      'App name: <b>FSCF Ireland Ltd</b>. User support email: your email. Audience: <b>External</b>. Contact email: your email. Agree and Create.',
      'Under <b>Audience</b> (or Test users): click <b>Add users</b> and add your own Gmail address, plus any staff who will use it. Leave the app in <b>Testing</b>: only these people can sign in, which is what you want.'])
    out.append(Paragraph('Part 4 – The Client ID', H2))
    out += steps(['Left menu: <b>Clients</b> (or APIs &amp; Services › Credentials › Create credentials › <b>OAuth client ID</b>).',
      'Application type: <b>Web application</b>. Name: <b>FSCF app</b>.',
      'Authorised JavaScript origins › Add URI: <b>https://fscf-ireland.f-s-c-f-ireland.workers.dev</b> (no slash at the end).',
      'Authorised redirect URIs › Add URI: <b>https://fscf-ireland.f-s-c-f-ireland.workers.dev/</b>',
      'Click Create. Copy the <b>Client ID</b> (ends in .apps.googleusercontent.com) and send it to Claude.',
      '<b>Do not</b> send the Client secret to anyone. The app does not need it.'])
    out.append(Paragraph('Part 5 – After Claude has built it', H2))
    out += steps(['Open the web address, Settings › Google › <b>Sign in with Google</b>, and allow access.',
      'Google may say "Google hasn\'t verified this app": because it is your own app in Testing, click <b>Continue</b>.',
      'When you move to your own domain in 2027, add the new address in Part 4 as well (the guide docs/CHANGE-WEB-ADDRESS.md reminds you).'])
    return out


def deco(c, d):
    c.saveState(); w, h = A4
    c.setFillColor(CH); c.rect(0, h-22*mm, w, 22*mm, fill=1, stroke=0)
    c.setFillColor(CU); c.rect(0, h-23.2*mm, w, 1.2*mm, fill=1, stroke=0)
    c.setFillColor(colors.white); c.setFont('Helvetica-Bold', 15); c.drawString(15*mm, h-13*mm, 'FSCF IRELAND LTD')
    c.setFont('Helvetica-Bold', 11); c.drawRightString(w-15*mm, h-10.5*mm, 'APP FINISH-OUT ROADMAP'); c.setFont('Helvetica', 8.5)
    c.drawRightString(w-15*mm, h-16.5*mm, 'App v0.154.0 · 29/12/2026')
    c.setFillColor(GR); c.setFont('Helvetica', 7.5); c.drawString(15*mm, 9*mm, 'Tick when done and write the date. Ask Claude for "the next roadmap item" to build sections B to G.')
    c.drawRightString(w-15*mm, 9*mm, f'Page {d.page}'); c.restoreState()

doc = SimpleDocTemplate(sys.argv[1], pagesize=A4, leftMargin=15*mm, rightMargin=15*mm, topMargin=29*mm, bottomMargin=16*mm, title='FSCF app finish-out roadmap')
doc.build(story, onFirstPage=deco, onLaterPages=deco)
