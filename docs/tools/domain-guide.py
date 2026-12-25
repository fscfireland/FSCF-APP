import sys
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

# Step-by-step guide for the owner: buy a domain and put the FSCF website + app on it.
# python3 docs/tools/domain-guide.py docs/FSCF-DOMAIN-GUIDE.pdf
pdfmetrics.registerFont(TTFont('DejaVu', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
CH = colors.HexColor('#23282d'); CU = colors.HexColor('#c2672c'); GR = colors.HexColor('#5a5f64')
TI = ParagraphStyle('ti', fontName='Helvetica-Bold', fontSize=17, leading=21, textColor=CH, spaceAfter=3)
H1 = ParagraphStyle('h1', fontName='Helvetica-Bold', fontSize=13, textColor=CH, spaceBefore=10, spaceAfter=4)
H2 = ParagraphStyle('h2', fontName='Helvetica-Bold', fontSize=10.5, textColor=CU, spaceBefore=6, spaceAfter=2)
B = ParagraphStyle('b', fontName='Helvetica', fontSize=9.4, leading=12.5)
N = ParagraphStyle('n', fontName='Helvetica', fontSize=8.4, leading=11, textColor=GR)
T = ParagraphStyle('t', fontName='Helvetica-Bold', fontSize=9.6, leading=12.5)
BOXS = ParagraphStyle('x', fontName='DejaVu', fontSize=15, leading=15)

def step(no, title, lines, note=''):
    cell = [Paragraph(f'{no}. {title}', T)] + [Paragraph('• ' + l, B) for l in lines] + ([Paragraph(note, N)] if note else [])
    t = Table([[Paragraph('&#9744;', BOXS), cell, '']], colWidths=[9*mm, 142*mm, 26*mm])
    t.setStyle(TableStyle([('VALIGN', (0,0), (-1,-1), 'TOP'), ('LINEBELOW', (0,0), (-1,-1), 0.3, colors.HexColor('#cccccc')),
        ('LINEBELOW', (2,0), (2,-1), 0.6, colors.HexColor('#999999')), ('TOPPADDING', (0,0), (-1,-1), 4), ('BOTTOMPADDING', (0,0), (-1,-1), 6)]))
    return KeepTogether([t])

def box(text):
    t = Table([[Paragraph(text, B)]], colWidths=[177*mm])
    t.setStyle(TableStyle([('BOX', (0,0), (-1,-1), 0.8, CU), ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#fbf1ea')),
        ('LEFTPADDING', (0,0), (-1,-1), 7), ('TOPPADDING', (0,0), (-1,-1), 6), ('BOTTOMPADDING', (0,0), (-1,-1), 7)]))
    return t

s = []
s.append(Paragraph('YOUR OWN WEB ADDRESS: STEP BY STEP', TI))
s.append(Paragraph('FSCF Ireland Ltd · for the FSCF website and the app · 25/12/2026', N))
s.append(Spacer(1, 6))
s.append(box('<b>What you end up with</b><br/>'
    '• <b>fscfireland.ie</b> (and www.fscfireland.ie) = the FSCF Ireland Ltd website, built from the website mock-up, with a Customer login button.<br/>'
    '• <b>app.fscfireland.ie</b> = this app (the same app you use now on the Cloudflare address).<br/>'
    '• The old Cloudflare address keeps working and forwards to the new one, so door labels already printed still open.<br/><br/>'
    '<b>Who does what:</b> you do the steps marked <b>YOU</b> (buying and anything that needs your log-ins or card). '
    'Claude does the steps marked <b>CLAUDE</b>. Tick each box and write the date on the right. Total time for you: about 1 hour, spread over 2 days '
    '(some steps need waiting).<br/><br/>'
    '"fscfireland.ie" is used as the example name all the way through. Use whatever name you choose.'))

s.append(Paragraph('PART 1. BUY THE DOMAIN (YOU)', H1))
s.append(step(1, 'Wait for the CRO number of FSCF Ireland Ltd (January 2027)', [
    'Buy the domain in the <b>company\'s</b> name, not your own, so it belongs to the business. A .ie domain needs proof of a real connection to Ireland, and for a company the CRO number or an Irish VAT number does this on its own.',
    'If you want it before the company is set up, you can buy it in your own name with your business name registration (RBN) or VAT number and change the holder later, but that is extra paperwork. Waiting is simpler.'],
    'Source: weare.ie (the .ie registry), "How to register a .ie domain" and the 2023 registration and naming policy.'))
s.append(step(2, 'Pick the name and check it is free', [
    'Go to <b>weare.ie</b> and type the name in the search box (e.g. fscfireland). It shows whether the .ie is free.',
    'Short, no dashes, easy to say on the phone. Good choices: fscfireland.ie, fscf.ie.',
    'Optional: also buy the same name in .com (about €10–15 a year) so nobody else takes it. Only the .ie is needed.']))
s.append(step(3, 'Buy it from an Irish registrar', [
    'weare.ie lists its accredited registrars. <b>Blacknight</b> (blacknight.com, Irish) is a well-known one. Any accredited registrar is fine.',
    'Make an account, search for the name, add <b>only the domain</b> to the basket. Say <b>no</b> to hosting, website builder, email and "privacy" extras: you do not need them (the website and app are hosted free on Cloudflare).',
    'Holder: FSCF Ireland Ltd. Give the CRO number when asked. Pay by card. The registry usually approves within a few hours on a working day.',
    'Price guide (checked 25/12/2026, check before buying): about €6–10 for the first year on offer, then about €35–40 a year to renew.'],
    'Keep the email from the registrar saying the domain is registered. File it in Drive under 01 COMPANY &amp; ADMIN.'))
s.append(step(4, 'Make the domain safe', [
    'In the registrar account: turn on <b>auto-renew</b> and keep a card on file. A domain that lapses can be bought by someone else.',
    'Turn on <b>two-step sign-in</b> on the registrar account.',
    'Put the renewal date in your Google Calendar with a reminder a month before.']))

s.append(Paragraph('PART 2. CONNECT THE DOMAIN TO CLOUDFLARE (YOU, ABOUT 15 MINUTES + WAITING)', H1))
s.append(Paragraph('Your app already lives on Cloudflare (free plan). Putting the domain on the same Cloudflare account lets Cloudflare run the website, the app address and the forwarding, all for free.', B))
s.append(step(5, 'Add the domain to Cloudflare', [
    'Sign in at <b>dash.cloudflare.com</b> with the same account that has the fscf-ireland app.',
    'Click <b>Add a domain</b> (or "Add a site"), type fscfireland.ie, pick the <b>Free</b> plan, and click Continue through the "DNS records" page (there is nothing to keep yet).',
    'Cloudflare shows <b>two nameservers</b> (two addresses ending in .ns.cloudflare.com). Leave that page open or write them down.']))
s.append(step(6, 'Tell the registrar to use Cloudflare\'s nameservers', [
    'In the registrar account (e.g. Blacknight): open the domain › <b>Nameservers</b> (sometimes "DNS" or "Manage nameservers") › choose <b>custom nameservers</b>.',
    'Delete the ones there and type the two Cloudflare nameservers exactly. Save.',
    'Back in Cloudflare click <b>Check nameservers</b>. It can take from a few minutes to 24 hours. Cloudflare emails you when the domain is <b>Active</b>.']))
s.append(step(7, 'Tell Claude: "the domain is active on Cloudflare"', [
    'Give the exact name you bought. Nothing else is needed from you for Part 3: Claude never needs your passwords.']))

s.append(Paragraph('PART 3. THE WEBSITE AND THE APP ON THE NEW NAME', H1))
s.append(step(8, 'CLAUDE: build the website from the mock-up', [
    'The website mock-up (services, how you work, about, contact / request a quote, customer login) becomes a real site in the app\'s code, ready for Cloudflare.',
    'Before it goes live you check the wording marked in copper on the mock-up: your experience lines, the email address to show, the insurance wording, the company number and a privacy notice. Nothing is made up: anything not from your own documents stays out until you give it.']))
s.append(step(9, 'YOU: put the website on Cloudflare (Claude gives you the exact settings)', [
    'Cloudflare › <b>Workers &amp; Pages</b> › <b>Create</b> › <b>Import a repository</b> › pick <b>fscfireland/fscf-app</b>. Claude tells you the build command and folder to type in.',
    'Then in that new website: <b>Settings › Domains &amp; Routes › Add › Custom domain</b> › fscfireland.ie, and again for www.fscfireland.ie. Cloudflare sets up the padlock (https) by itself.']))
s.append(step(10, 'YOU: give the app its new address', [
    'Cloudflare › Workers &amp; Pages › the <b>fscf-ireland</b> app › <b>Settings › Domains &amp; Routes › Add › Custom domain</b> › app.fscfireland.ie.',
    'Leave the old workers.dev address switched on.']))
s.append(step(11, 'CLAUDE: switch the app over', [
    'Changes the app\'s official address (used by QR door labels, NFC tags and customer portal invites) to app.fscfireland.ie, and makes the old address forward to the new one so printed labels and bookmarks still work.',
    'Gives you the next two steps with the exact text to paste.']))
s.append(step(12, 'YOU: add the new address to sign-in (2 places, about 5 minutes)', [
    '<b>Supabase</b> (supabase.com › your project › Authentication › URL Configuration): Site URL = https://app.fscfireland.ie; add it under Redirect URLs. Keep the old address there too for now.',
    '<b>Google Cloud</b> (console.cloud.google.com › project FSCF Ireland App › APIs &amp; Services › Credentials › your OAuth client): add https://app.fscfireland.ie to <b>Authorised JavaScript origins</b> and <b>Authorised redirect URIs</b>. Save.'],
    'Without this, signing in on the new address will fail with a "redirect" message.'))
s.append(step(13, 'YOU: move each device over (phone, tablet, laptop)', [
    'On the OLD address: Settings › Online sync › <b>Sync now</b>, so everything is online.',
    'Open https://app.fscfireland.ie, sign in, wait for the sync. Your sites, photos and settings come down.',
    'Phone and tablet: remove the old Home screen icon and add the new one (Chrome menu › Add to Home screen).',
    'Signed in to Google again on the new address (Home › Google) for Drive backups and Tasks.']))
s.append(step(14, 'YOU: tell customers and staff the new link', [
    'Business › Customer portal › <b>Email invite</b> (a Gmail draft for you to send).',
    'Put the website on your email signature, van, flyer and quotes when you next reprint them.']))

s.append(Paragraph('OPTIONAL: EMAIL AT YOUR DOMAIN (e.g. info@fscfireland.ie)', H1))
s.append(Paragraph('• <b>Free, receiving only:</b> Cloudflare › your domain › <b>Email › Email Routing</b> forwards info@fscfireland.ie to your Gmail. You still reply from your Gmail address.<br/>'
    '• <b>Sending as info@fscfireland.ie:</b> needs a paid mailbox (e.g. Google Workspace, about €6–8 per user per month; check the price). Ask Claude for the steps if you want it. Not needed for the website or app.', B))

s.append(Paragraph('WHAT IT COSTS (GUIDE, CHECK BEFORE BUYING)', H1))
rows = [['Item', 'Cost'],
    ['.ie domain', 'about €6–10 first year on offer, then about €35–40 a year'],
    ['.com of the same name (optional)', 'about €10–15 a year'],
    ['Cloudflare (website, app address, forwarding, email forwarding)', 'free plan'],
    ['Website and app work', 'done by Claude, no extra charge'],
    ['Mailbox to send as info@ (optional)', 'about €6–8 per user per month']]
C = ParagraphStyle('c', fontName='Helvetica', fontSize=9, leading=11.5)
CH2 = ParagraphStyle('ch', parent=C, fontName='Helvetica-Bold', textColor=colors.white)
t = Table([[Paragraph(a, CH2 if i == 0 else C), Paragraph(b, CH2 if i == 0 else C)] for i, (a, b) in enumerate(rows)], colWidths=[100*mm, 77*mm])
t.setStyle(TableStyle([('FONT', (0,0), (-1,-1), 'Helvetica', 9), ('FONT', (0,0), (-1,0), 'Helvetica-Bold', 9),
    ('BACKGROUND', (0,0), (-1,0), CH), ('TEXTCOLOR', (0,0), (-1,0), colors.white), ('GRID', (0,0), (-1,-1), 0.3, colors.HexColor('#bbbbbb')),
    ('VALIGN', (0,0), (-1,-1), 'TOP')]))
s.append(t)
s.append(Paragraph('Prices are from registrar price lists and price trackers read on 25/12/2026 and are only a guide; all prices ex VAT where the seller shows it.', N))

s.append(Paragraph('SOURCES', H1))
s.append(Paragraph('weare.ie (.ie registry): "How to register a .ie domain" (www.weare.ie/how-to-register-a-domain) and "Registration and naming 2023" policy (weare.ie/registration-and-naming-2023): a real connection to Ireland; for companies one document such as the CRO number or an Irish VAT number; applications usually processed within 3 hours, Monday to Friday. '
    'Cloudflare developer docs: Workers custom domains and Registrar supported TLDs (developers.cloudflare.com). The app-side steps follow docs/CHANGE-WEB-ADDRESS.md in the app\'s code (FSCF practice).', N))

def foot(c, d):
    c.saveState(); c.setFont('Helvetica', 6.5); c.setFillColor(GR)
    c.drawString(16*mm, 8*mm, 'FSCF IRELAND LTD · YOUR OWN WEB ADDRESS: STEP BY STEP · 25/12/2026')
    c.drawRightString(194*mm, 8*mm, f'Page {d.page}'); c.restoreState()

SimpleDocTemplate(sys.argv[1], pagesize=A4, leftMargin=16*mm, rightMargin=16*mm, topMargin=14*mm, bottomMargin=15*mm,
    title='Your own web address: step by step').build(s, onFirstPage=foot, onLaterPages=foot)
