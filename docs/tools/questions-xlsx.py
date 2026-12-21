import json, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
S = sys.argv[1]; OUT = sys.argv[2]
kits = json.load(open(S + '/kits.json')); mats = json.load(open(S + '/mats.json'))
CH = '23282D'; CU = 'C2672C'; PEACH = 'FBE9DC'; NOTE = 'FFF8D6'; PICK = 'EAF3EA'
hfont = Font(bold=True, color='FFFFFF'); hfill = PatternFill('solid', fgColor=CH)
thin = Side(style='thin', color='CCCCCC'); box = Border(left=thin, right=thin, top=thin, bottom=thin)
wrap = Alignment(wrap_text=True, vertical='top')
wb = Workbook()

# 1 HOW TO
h = wb.active; h.title = 'HOW TO FILL IN'
lines = [
 ('FSCF IRELAND LTD – SERVICE QUESTIONS AND MATERIALS', True),
 ('Made from the app v0.107.4 on 21/12/2026. Every checklist question in the app is on the QUESTIONS sheet.', False),
 ('', False),
 ('WHAT THIS SHEET IS FOR', True),
 ('You link each question (and each fail item) to the materials it needs, with their stock codes. The app will then build the materials list for a visit by itself from the answers given, and you or the operative can still change it before ordering.', False),
 ('', False),
 ('HOW TO FILL IN THE QUESTIONS SHEET', True),
 ('1. Find the question (use the filter arrow on the CHECKLIST column to show one checklist at a time).', False),
 ('2. MATERIALS WHEN THE ANSWER IS: pick from the drop-down – FAIL, ACTION REQUIRED, FAIL OR ACTION REQUIRED, PASS, NO ACTION, or NEVER (no materials for this question).', False),
 ('3. MATERIAL 1 to 4: pick the stock item from the drop-down (it shows CODE – name). If the item is not in the list, type it in, or add it to the bottom of the MATERIALS sheet first and it will then appear in the drop-down.', False),
 ('4. QTY: how many for one door (e.g. 2 lengths, 1 tube). Leave blank if it varies, and say so in the notes.', False),
 ('5. OPERATIVE CAN CHANGE: YES lets the operative change the materials on the day (the app will always let you change them).', False),
 ('6. NOTES (yellow column): write anything – wording you want changed, a question to add or remove, a different fail item, sizes, "only on double doors", etc. Free text, as much as you like.', False),
 ('', False),
 ('FAIL ITEMS SHEET', True),
 ('The same for each fail item (defect) and its remedial. Settings › Defect list in the app comes from these. Fill in only if you want materials linked to the fail item instead of (or as well as) the question.', False),
 ('', False),
 ('GENERAL NOTES SHEET', True),
 ('Anything else you want changed in the checklists or the materials, in your own words.', False),
 ('', False),
 ('WHEN DONE', True),
 ('Save the file and send it back (upload it in a chat, or put it in Drive and tell me the name). I will update the app from it. Grey columns (QUESTION ID) are for me – please leave them.', False),
 ('Prices are not on this sheet: pricing stays a one-line price per doorset (owner, 17/12/2026).', False),
]
for i, (t, b) in enumerate(lines, 1):
    c = h.cell(row=i, column=1, value=t); c.alignment = Alignment(wrap_text=True, vertical='top')
    if b: c.font = Font(bold=True, color=CU, size=13 if i == 1 else 11)
h.column_dimensions['A'].width = 120

# MATERIALS
m = wb.create_sheet('MATERIALS')
mh = ['PICK NAME (CODE – ITEM)', 'FSCF CODE', 'ITEM', 'CATEGORY', 'UNIT', 'PREFERRED SUPPLIER', 'SUPPLIER CODE']
m.append(mh)
for x in mats:
    m.append([f"{x['code']} – {x['name']}", x['code'], x['name'], (x['cat'] or '').upper(), x['unit'], x['sup'], x['supCode']])
MAXM = 600
for r in range(len(mats) + 2, len(mats) + 12):
    m.cell(row=r, column=2).fill = PatternFill('solid', fgColor=NOTE)
for r in range(len(mats) + 2, MAXM + 1):
    m.cell(row=r, column=1, value=f'=IF(B{r}="","",B{r}&" – "&C{r})')
for i, w in enumerate([60, 11, 60, 34, 9, 30, 20], 1): m.column_dimensions[chr(64 + i)].width = w
for c in m[1]: c.font = hfont; c.fill = hfill; c.alignment = wrap
m.freeze_panes = 'B2'; m.auto_filter.ref = f'A1:G{len(mats)+1}'
m.cell(row=len(mats) + 2, column=3, value='← add new items here: type a code in FSCF CODE and the item name (the pick name fills itself)').font = Font(italic=True, color='888888')

def material_dv():
    dv = DataValidation(type='list', formula1=f'=MATERIALS!$A$2:$A${MAXM}', allow_blank=True)
    dv.errorStyle = 'warning'; dv.showErrorMessage = True
    dv.errorTitle = 'Not in the materials list'; dv.error = 'This item is not in the MATERIALS sheet. Keep it anyway? (I will add it.)'
    return dv

WHEN = '"FAIL,ACTION REQUIRED,FAIL OR ACTION REQUIRED,PASS,NO ACTION,NEVER"'

def sheet(name, head, rows, mat_start, when_col, op_col, notes_col, widths):
    ws = wb.create_sheet(name); ws.append(head)
    for r in rows: ws.append(r)
    n = len(rows) + 1
    for c in ws[1]: c.font = hfont; c.fill = hfill; c.alignment = Alignment(wrap_text=True, vertical='center')
    ws.row_dimensions[1].height = 34
    for row in ws.iter_rows(min_row=2, max_row=n):
        for c in row: c.alignment = wrap; c.border = box
    dv = material_dv(); ws.add_data_validation(dv)
    qv = DataValidation(type='whole', operator='between', formula1='0', formula2='999', allow_blank=True); ws.add_data_validation(qv)
    for k in range(4):
        col = mat_start + k * 2
        L = ws.cell(row=1, column=col).column_letter; Q = ws.cell(row=1, column=col + 1).column_letter
        dv.add(f'{L}2:{L}{n}'); qv.add(f'{Q}2:{Q}{n}')
        for r in range(2, n + 1):
            ws.cell(row=r, column=col).fill = PatternFill('solid', fgColor=PICK)
    if when_col:
        wv = DataValidation(type='list', formula1=WHEN, allow_blank=True); ws.add_data_validation(wv)
        L = ws.cell(row=1, column=when_col).column_letter; wv.add(f'{L}2:{L}{n}')
        for r in range(2, n + 1): ws.cell(row=r, column=when_col).fill = PatternFill('solid', fgColor=PEACH)
    yv = DataValidation(type='list', formula1='"YES,NO"', allow_blank=True); ws.add_data_validation(yv)
    L = ws.cell(row=1, column=op_col).column_letter; yv.add(f'{L}2:{L}{n}')
    for r in range(2, n + 1):
        ws.cell(row=r, column=notes_col).fill = PatternFill('solid', fgColor=NOTE)
    for i, w in enumerate(widths, 1): ws.column_dimensions[ws.cell(row=1, column=i).column_letter].width = w
    ws.freeze_panes = 'E2'; ws.auto_filter.ref = f'A1:{ws.cell(row=1, column=len(head)).column_letter}{n}'
    return ws

MATH = []
for k in range(1, 5): MATH += [f'MATERIAL {k}', f'QTY {k}']

# QUESTIONS
qrows = []
for kit in kits:
    dmap = {d['label']: d.get('remedial', '') for d in kit['defects']}
    for i, q in enumerate(kit['questions'], 1):
        dl = q.get('defect') or ''
        qrows.append([kit['name'].upper(), i, q.get('id', ''), q.get('text', ''), dl, dmap.get(dl, ''), 'FAIL' if dl else ''] + [''] * 8 + ['YES', ''])
qhead = ['CHECKLIST', 'Q NO.', 'QUESTION ID', 'QUESTION (AS IN THE APP)', 'LINKED FAIL ITEM', 'REMEDIAL NOW', 'MATERIALS WHEN THE ANSWER IS'] + MATH + ['OPERATIVE CAN CHANGE', 'NOTES (FREE TEXT)']
qs = sheet('QUESTIONS', qhead, qrows, 8, 7, 16, 17, [22, 6, 12, 60, 32, 40, 18, 34, 6, 34, 6, 34, 6, 34, 6, 12, 50])
for r in range(2, len(qrows) + 2): qs.cell(row=r, column=3).font = Font(color='999999', size=9)

# FAIL ITEMS (one block per different defect list)
frows = []; seen = {}
for kit in kits:
    sig = json.dumps(kit['defects'], sort_keys=True)
    if not kit['defects']: continue
    if sig in seen: continue
    seen[sig] = kit['name']
    used = {q.get('defect') for q in kit['questions']}
    shared = [k2['name'].upper() for k2 in kits if json.dumps(k2['defects'], sort_keys=True) == sig and k2['name'] != kit['name']]
    for d in kit['defects']:
        frows.append([kit['name'].upper() + (' (ALSO: ' + ', '.join(shared) + ')' if shared else ''), d['label'], d.get('remedial', ''), 'YES' if d['label'] in used else 'NO'] + [''] * 8 + ['YES', ''])
fhead = ['CHECKLIST', 'FAIL ITEM', 'REMEDIAL NOW', 'LINKED TO A QUESTION'] + MATH + ['OPERATIVE CAN CHANGE', 'NOTES (FREE TEXT)']
sheet('FAIL ITEMS', fhead, frows, 5, None, 13, 14, [26, 40, 46, 11, 34, 6, 34, 6, 34, 6, 34, 6, 12, 50])

# GENERAL NOTES
g = wb.create_sheet('GENERAL NOTES')
g.append(['DATE', 'CHECKLIST (OR ALL)', 'YOUR NOTE'])
for c in g[1]: c.font = hfont; c.fill = hfill
for r in range(2, 60):
    for col in range(1, 4): g.cell(row=r, column=col).border = box
    g.cell(row=r, column=3).fill = PatternFill('solid', fgColor=NOTE); g.cell(row=r, column=3).alignment = wrap
g.column_dimensions['A'].width = 12; g.column_dimensions['B'].width = 26; g.column_dimensions['C'].width = 110
names = ['ALL'] + sorted({k['name'].upper() for k in kits if k['questions']})
for i, nm in enumerate(names, 2): g.cell(row=i, column=26, value=nm)
g.column_dimensions['Z'].hidden = True
cv = DataValidation(type='list', formula1=f"=$Z$2:$Z${len(names)+1}", allow_blank=True)
g.add_data_validation(cv); cv.add('B2:B59')

order = ['HOW TO FILL IN', 'QUESTIONS', 'FAIL ITEMS', 'GENERAL NOTES', 'MATERIALS']
wb._sheets = [wb[n] for n in order]
wb.save(OUT)
print(len(qrows), 'questions', len(frows), 'fail items', len(mats), 'materials')
