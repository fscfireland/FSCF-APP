import sys
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle, KeepTogether
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import mm
S=sys.argv[1]; OUT=sys.argv[2]
CH=colors.HexColor('#23282d'); CU=colors.HexColor('#c2672c'); INK2=colors.HexColor('#555b61')
DOC='FSCF-TN-01 · REV 0 · 21/12/2026'
U=lambda t: t.upper()
h1=ParagraphStyle('h1',fontName='Helvetica-Bold',fontSize=15,leading=19,textColor=CH,spaceAfter=2)
sub=ParagraphStyle('sub',fontName='Helvetica',fontSize=9.5,leading=13,textColor=INK2)
h2=ParagraphStyle('h2',fontName='Helvetica-Bold',fontSize=11.5,leading=15,textColor=colors.white)
body=ParagraphStyle('b',fontName='Helvetica',fontSize=9.3,leading=13,textColor=CH)
lab=ParagraphStyle('l',fontName='Helvetica-Bold',fontSize=9.3,leading=13,textColor=CH)
def band(t):
    tb=Table([[Paragraph(U(t),h2)]],colWidths=[180*mm])
    tb.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),CH),('LINEBELOW',(0,0),(-1,-1),1.6,CU),('LEFTPADDING',(0,0),(-1,-1),6),('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),5)]))
    return tb
def rows(items):
    data=[[Paragraph(U(a),lab),Paragraph(U(b),body)] for a,b in items]
    tb=Table(data,colWidths=[42*mm,138*mm])
    tb.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('BACKGROUND',(0,0),(0,-1),colors.HexColor('#f6e7dc')),('GRID',(0,0),(-1,-1),0.4,colors.HexColor('#d9d4cf')),('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),5),('LEFTPADDING',(0,0),(-1,-1),5)]))
    return tb
src=[('Kiwa Field of Application','PAR/24778/01 (Feb 2024, expires Feb 2029)'),
('Certifire certificate','CF 5785 (drop seals, valid to 18 Nov 2027)'),
('Certifire certificate','CF5607 (edge intumescent strips)'),
('Cambridge Fire Research','Test report CFR1707121 (12 Jul 2017)')]
cert=[('Test basis','All three documents are BS 476 based (Part 22 for fire resistance, Part 31.1 for smoke). None is to EN 1634-1 or EN 13501-2. Confirm the HSE or client accepts BS 476 evidence on each job.'),
('Drop seals','The drop seals (Concealex A8100, A8100 Superior, Facefix) hold third-party certification (Certifire CF 5785). It is for the client\'s own purposes and does not guarantee Building Control acceptance.'),
('Edge strips and other items','The FO/FS edge intumescent strips hold third-party certification (Certifire CF5607, valid to 16 Nov 2027). Hinge pads, latch protection, closer intumescent and Exi-Grille are covered only by the Kiwa assessment, which rests on Exitex\'s own tests.'),
('Certificate holder','CF5607 is issued to Exitex UK Sales Ltd (Chester), while CF 5785 and the Kiwa report name Exitex Limited (Dundalk). Confirm which entity supplies FSCF.'),
('Kiwa declaration','The Kiwa report is only valid with the Exitex declaration (section 5) signed. No signature showed in the copy read, so check the original.')]
lim=[('Leaf type','Only 54mm Halspan Optima/Prima, Falcon Strebord and Vicaima GDC, with hardwood lippings and square edges. Other blanks or thinner leaves are not covered.'),
('Rating','The 44mm leaf in CFR1707121 was stopped at 33 minutes, so it supports FD30 only. The 54mm leaf lost insulation at 36 minutes, so only integrity counts for FD60. No Exitex FD30 assessment was in the folder.'),
('Opening direction','Both test doors opened towards the fire. Opening away is covered only for symmetrical doors.'),
('Vicaima','Relies on separate tests (CFR1703211 single, WF504029 double using different seals). Neither was supplied.'),
('Frames and walls','Timber frames only. Fire-stopping to BS 8214 or the Craylon Blue 60 system. Walls must be rated over 30 minutes.'),
('Hinges','3 per leaf (4 over 2300mm high), blades 2.5–3.5mm thick and 80–102mm high, steel, stainless or phosphor bronze, bedded on 1mm Exitex intumescent sheet. Rising butt, cranked and spring hinges are not permitted. Aluminium, nylon and Mazac are not permitted.'),
('Closers','Surface-mounted overhead, BS EN 1154, power size 3 or above. Concealed overhead and jamb-mounted closers have no test evidence in the Kiwa assessment.')]
def foot(c,d):
    c.saveState(); w,h=A4
    c.setStrokeColor(CU); c.setLineWidth(0.8); c.line(15*mm,14*mm,w-15*mm,14*mm)
    c.setFont('Helvetica',7.5); c.setFillColor(INK2)
    c.drawString(15*mm,10*mm,'FSCF IRELAND LTD · TECHNICAL NOTE · EXITEX PRODUCTS: CERTIFICATION AND USE LIMITS')
    c.drawRightString(w-15*mm,10*mm,'PAGE %d'%d.page)
    c.setFont('Helvetica',6); c.drawString(15*mm,6*mm,DOC)
    c.restoreState()
doc=SimpleDocTemplate(OUT,pagesize=A4,leftMargin=15*mm,rightMargin=15*mm,topMargin=12*mm,bottomMargin=20*mm,title='Exitex products: certification and use limits',author='FSCF Ireland Ltd',subject='FSCF technical note FSCF-TN-01')
bw=180*mm; st=[Image(S+'/banner.png',width=bw,height=bw*203/900),Spacer(1,6*mm),
Paragraph(U('Exitex products: certification and use limits'),h1),
Paragraph(U('FSCF Ireland Ltd technical note · 21 December 2026 · '+DOC),sub),Spacer(1,5*mm),
band('Sources reviewed'),rows(src),Spacer(1,5*mm),
band('Certification position'),rows(cert),Spacer(1,5*mm),
band('Limits on use'),rows(lim),Spacer(1,5*mm),
Paragraph(U('Use: check each job against these limits before Exitex products are specified or fitted. The certificates and the Kiwa report are the controlling documents; this note is a summary of them as read on 21 December 2026.'),sub)]
doc.build(st,onFirstPage=foot,onLaterPages=foot)
