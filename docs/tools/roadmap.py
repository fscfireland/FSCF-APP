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
story.append(Paragraph('Updated 21/12/2026. Tick each box when it is done and write the date in the right-hand column. Section A is what <b>you</b> need to do. '
    'Sections B to E are what Claude builds for you, in the order you set; ask for them one at a time ("next roadmap item").', B))

story.append(Paragraph('DONE SINCE THE LAST ROADMAP (18 DEC 2026)', H1))
story.append(Paragraph('&#10003; Google sign-in on the web address (your Client ID) – Drive backups now work on the web address and in the Claude app &nbsp; '
 '&#10003; "Forgot password" on the sign-in page &nbsp; &#10003; Purchase orders FSCF-PO-0001… (approval, PDF to Drive, Gmail draft, deliveries, supplier invoices) &nbsp; '
 '&#10003; POs shown under each payee in Suppliers &amp; subcontractors &nbsp; &#10003; Call-out check with your own "Work done" tick list &nbsp; '
 '&#10003; Back camera, several photos at a time (pins, fail items, repairs, delivery dockets) &nbsp; &#10003; Rounded logo on the printable signs and in Settings &nbsp; '
 '&#10003; Stock names: details first, then the maker, then the CF number &nbsp; &#10003; Door categories in capitals with an Add button (v0.107.4) &nbsp; '
 '&#10003; Excel of all 305 service questions with materials drop-downs (for you to fill in, see A1).', B))

story.append(Paragraph('A. JOBS FOR YOU (MARK)', H1))
story.append(items([
 ('A1. Fill in the Excel "FSCF SERVICE QUESTIONS AND MATERIALS"', 'For each question: when materials are needed (Fail / Action required…), up to 4 stock items from the drop-down with quantities, and your notes in the yellow column. Send it back and Claude updates the app (section B).'),
 ('Confirm the door types sheet (FSCF-DT-01)', 'Needed before "door type on each pin" (section D) and it affects pricing.'),
 ('Your accountant\'s email address', 'So the timesheet emails go to you and your accountant (drafts only: you press Send).'),
 ('Download TGD M from gov.ie and add it to the app', 'The Drive copies are empty files. Then Claude can check the Part M numbers on the door types sheet and clear opening calculator. In the app: My files › Technical guidance › Add files.'),
 ('Upload your BM TRADA Q-Mark membership certificate to Drive', 'It was not found in Drive. Then add it to Business › Company documents.'),
 ('Optional: run supabase/timesheets.sql in Supabase', 'Only if operatives should edit their own timesheet times online.'),
 ('Name the unknown payments in Suppliers & subcontractors', 'CORTUB, MAI, AON (fencing), CRE, INPVC, MOBI, INV3036 / INV3076, MARCELLO MMC, ARIEL, PS SUPPLIES, Kingscourt. Business › Spend.'),
 ('Price for the ash lippings (Enable Ireland)', 'Stock list › TIM items. Also say if you want the Frazers timber items (TIM-011 to 015) loaded.'),
 ('January 2027: your own domain (e.g. app.fscfireland.ie)', 'When FSCF Ireland Ltd is set up. Guide: docs/CHANGE-WEB-ADDRESS.md (Claude walks you through it). Add the new address to the Google sign-in too.'),
 ('Confirm the references still marked "to be confirmed"', 'TGD M paragraph / table numbers, I.S. 3218 and I.S. 3217 clauses for drawing symbols, RCT section number, TGD B fire stopping clause.'),
]))

story.append(Paragraph('B. NEXT BIG ITEM: QUESTIONS → MATERIALS → QUOTE', H1))
story.append(items([
 ('Load your filled-in Excel into the app', 'Each question and fail item gets its materials (stock codes and quantities) and the answer that brings them in; your notes are worked through one by one.'),
 ('Every question gives Pass / Fail / Action required / No action', 'One clear outcome per question on the pin.'),
 ('Materials list made by itself from the answers', 'Per door and per site, with stock codes for ordering; you or the operative can still change it. Then Make a PO from it.'),
 ('Quote made from the visit', 'Fail items and actions → a quote with your one-line doorset prices (no stock codes or costs shown to the customer).'),
 ('Take the materials off stock when the repair is done', 'Never automatic: when a repair is ticked done, the materials show with their quantities to confirm, change, untick or Skip; only what you confirm comes off (with Undo).'),
]))

story.append(Paragraph('C. ORDERING AND MONEY', H1))
story.append(items([
 ('Price list costs kept owner-only online', 'So costs never reach an operative\'s phone, even hidden. Do this before giving operatives logins.'),
 ('Mark an invoice as sent in the app', 'From your earlier yes-list.'),
 ('Space used online', 'Settings › Online sync shows how much of the free Supabase space (about 1 GB of photos / videos) is used, with a warning near the limit.'),
]))

story.append(Paragraph('D. SITE AND DRAWINGS', H1))
story.append(items([
 ('Door type on each pin fills N/A on glazing questions', 'ON HOLD until you confirm the door types sheet. Door type drop-down on the pin; flush types fill N/A on glazing questions; side / over panels glazed unless ticked solid; fills in Leaf / swing.'),
 ('Photo of a plan → redrawn sketch plan', 'Claude reads a photo of a plan (rooms, names, zones) and redraws it as a sketch drawing. Cost charged to your account.'),
 ('Condense the drawing service tabs a little', 'Your note, 18 Dec 2026: tell Claude which parts to tighten.'),
 ('Stairs and fire safety symbols on sketch plans', 'From the sketch plan mock-up "later" list.'),
 ('Gap and threshold readings in mm; no-access reason + photo', 'From your earlier yes-list.'),
 ('Reference audit of the older fail items, with headings ("DOOR CLOSER: …")', 'Rule 1: everything cited. Can be done together with the Excel.'),
 ('BM TRADA paperwork', 'SPA 058, RMA 058 + pack PDF, RMA register, maintenance label fitted, ART expiry warning.'),
 ('Wet paint sign (sign 11)', 'A ready-made "CAUTION WET PAINT" sign; today use sign 10 (Own wording) with the caution triangle.'),
]))

story.append(Paragraph('E. GOOGLE, PHONE AND LATER IDEAS', H1))
story.append(items([
 ('Google Calendar both ways + Google Tasks', 'Booked visits in your calendar; reminders as Google Tasks (for a Home screen widget use Google\'s own Tasks widget).'),
 ('App-icon shortcuts', 'Press and hold the FSCF icon on the phone for New site, Scan, Timesheet.'),
 ('Phone notification for the Saturday timesheet reminder', 'Web push on the installed web-address app.'),
 ('Technical library from Drive + "Share to FSCF" from the phone', 'Pull your Drive references into My files by trade; share a PDF from the browser straight into the app.'),
 ('FSCF Ireland Ltd website', 'Public pages in the app\'s look, request a quote into the app, customer login = the portal. Needs your own domain; mock-up first.'),
 ('FSCF inspector onboarding programme', 'Built from your Masterfire programme, the H&S induction and the site induction. Say what you want from it.'),
 ('Customer portal charts; wider layout on the laptop', 'Your earlier ideas.'),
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
    c.drawRightString(w-15*mm, h-16.5*mm, 'App v0.107.4 · 21/12/2026')
    c.setFillColor(GR); c.setFont('Helvetica', 7.5); c.drawString(15*mm, 9*mm, 'Tick when done and write the date. Ask Claude for "the next roadmap item" to build sections B to E.')
    c.drawRightString(w-15*mm, 9*mm, f'Page {d.page}'); c.restoreState()

doc = SimpleDocTemplate(sys.argv[1], pagesize=A4, leftMargin=15*mm, rightMargin=15*mm, topMargin=29*mm, bottomMargin=16*mm, title='FSCF app finish-out roadmap')
doc.build(story, onFirstPage=deco, onLaterPages=deco)
