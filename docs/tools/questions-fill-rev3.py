import sys, re, openpyxl
from openpyxl.styles import PatternFill, Font, Alignment
from openpyxl.worksheet.datavalidation import DataValidation
src, dst = sys.argv[1], sys.argv[2]
wb = openpyxl.load_workbook(src)
ws = wb['QUESTIONS']
PICK = {}
for row in wb['MATERIALS'].iter_rows(min_row=2, values_only=True):
    if row[1] and isinstance(row[0], str) and not row[0].startswith('='): PICK[row[1]] = row[0]
OUT = 'OUT'   # an outcome on the report, not a material
D = '640 kg/m³'
# item = (stock code | None | OUT, wording in brackets / on its own, qty per single door or None)
P = {
 'label':   ([], 'Existing text OK.', True),
 'glazing': ([(None, 'Glazing beads: hardwood, density over '+D+', choose timber and quantity', None),
              (None, 'Glazing tape / intumescent glazing system: choose the rating 30/0, 30/30, 60/0 or 60/60 and the m² of glass', None),
              (None, 'Pins or screws, as appropriate', None),
              (None, 'Liners: certified, hardwood density over '+D, None)],
             'Must be able to select the quantity, the timber, the m² of glazing and the rating (30/0, 30/30, 60/0, 60/60). A note should come up asking the inspector to record whether the glazing is 1100 mm or more above the floor, as per the Technical Guidance Document, in which case the glass may not need to be insulated: check the guidance. (Glazing beads, tape and liners are not on the stock list yet.)', True),
 'leaf':    ([('TIM-004', 'hardwood lipping, density over '+D+', quantity required', None)], 'Quantity will be required.', True),
 'apert':   ([('TIM-004', 'hardwood lipping, density over '+D+', quantity required', None),
              (None, 'Hardwood dowel, density over '+D+' (not on the stock list yet)', None)], 'Quantity will be required.', True),
 'replace': ([(OUT, 'Straight to replacement option', None)], 'No materials: the door goes to the Replacement section.', True),
 'gaps':    ([('SEA-013', 'hinge pads', 3), ('TIM-003', 'hardwood wedges', None),
              ('TIM-008', 'hardwood packers, density always above '+D, None), ('FIX-003', 'fixings and pellets', None)],
             'Quantity of all. All timber must be hardwood with a density above '+D+'.', True),
 'thgap':   ([('TIM-004', 'hardwood lipping, density over '+D, None),
              ('DRP-004', 'drop seal: length required, face fixed or routed into the bottom of the door', 1),
              (None, 'Pins (not on the stock list yet)', None)], '', True),
 'seals':   ([('SEA-001', 'all seal types, with quantities, including batwings and twin flippers', 3),
              ('SEA-014', 'batwing seal, if needed', None), ('SEA-015', 'flipper seal, if needed', None),
              (None, 'Routing required: option on the drop-down, with a quantity for routing', None)],
             'Every seal type should come up on the drop-down with a quantity. All seals should have a "routing required" option, with a quantity for routing.', True),
 'sa4':     ([('DRP-004', 'drop seal, face fixed or routed type only, with a choice of length and quantity', 1),
              (None, 'Fir tree seal: add as an option (not on the stock list yet)', None)], 'Drop seals: face fixed or routed type only, quantities with a choice of length. Add fir tree as an option.', True),
 'closer':  ([('CLS-001', 'closers as a drop-down only, all types', 1),
              ('SEA-011', 'wrap sheet or compliant intumescent protection for concealed closers', None)],
             'Closers as a drop-down only, all types, plus a wrap sheet or compliant intumescent protection for concealed closers.', True),
 'cladj':   ([('CLS-001', 'closers as a drop-down only, all types', 1),
              ('SEA-011', 'wrap sheet or compliant intumescent protection for concealed closers', None)],
             'Closers as a drop-down only, all types, plus a wrap sheet or compliant intumescent protection for concealed closers. If no closer or quantity is picked, the report should show CLOSER ADJUSTMENT instead, and say that it cannot be confirmed until the repairs are being carried out.', True),
 'flag':    ([(OUT, 'Flag for discussion with client', None)], 'No materials: raised with the client.', True),
 'hinges':  ([('SEA-013', 'hinge pads', 3), ('HNG-004', 'hinges: quantity and manufacturer chosen in this question drop-down', 3),
              (None, 'Routing required: option on the drop-down, with a quantity', None)],
             'Hinge quantity and manufacturer should be chosen in this question drop-down, with an option for whether routing is required.', True),
 'wrap':    ([('SEA-011', 'intumescent lock wrap: choice of graphite or sodium silicate', 1)],
             'Intumescent lock wrap: the choice should be graphite or sodium silicate. (No lock wraps on the stock list yet: intumescent sheet is the nearest item.)', True),
 'hw':      ([('HNG-004', 'hinges: own drop-down', 3), ('HDL-004', 'handles: own drop-down', 1),
              ('LCK-003', 'locks: own drop-down', 1), ('CLS-001', 'closers: own drop-down', 1)],
             'Hinges, handles, locks and closers should each have their own drop-down.', True),
 'lock':    ([('LCK-003', 'locks / latches: own drop-down', 1),
              ('SEA-011', 'intumescent lock wrap: choice of graphite or sodium silicate', 1)], '', True),
 'wall':    ([('FST-002', 'intumescent mastic: quantity and manufacturer', None), ('BLD-006', 'mineral wool, m²', None)],
             'Intumescent mastic: quantity and manufacturer. Mineral wool in m².', True),
 'sign':    ([('SGN-010', 'all signage options only as drop-downs', 2)], 'All signage options only as drop-downs.', True),
 'force':   ([(OUT, 'Door adjustment: check with a force gauge', None)], 'Door adjustment, checked with a force gauge.', True),
 'none':    ([], 'No materials (this question records the fire register).', True),
 # Claude's suggestions (no owner row behind them)
 'panic':   ([('PAN-004', 'panic bar drop-down', 1), ('PAN-001', 'panic latches', 1), ('PAN-003', 'rods, covers and strikes', None),
              ('SGN-004', '"Push bar to open" sign', 1)], 'Please check.', False),
 'emerg':   ([(None, 'Emergency exit device (EN 179): lever or push pad drop-down (not on the stock list yet)', 1),
              ('SGN-006', 'operating sign: push pad / turn to open', 1)], 'Please check.', False),
 'elec':    ([(OUT, 'Flag for discussion with client (electrical / fire alarm contractor)', None)], 'Not FSCF materials. Please check.', False),
 'manif':   ([(None, 'Glazing manifestation (not on the stock list yet)', 2)], 'Please check: add manifestation to the MATERIALS sheet if you supply it.', False),
 'plates':  ([('PLT-006', 'kick plates drop-down', 1), ('PLT-007', 'push plates drop-down', 1)], 'Please check.', False),
 'bolt':    ([(None, 'Flush bolts / selector drop-down (not on the stock list yet)', None),
              ('SEA-011', 'intumescent lock wrap: choice of graphite or sodium silicate', None)], 'Please check.', False),
 'flsp':    ([('CLS-005', 'closers drop-down, all types including floor springs', 1)], 'Please check: like the closer rows.', False),
 'holdo':   ([('CLS-004', 'closers drop-down, hold-open / free-swing types', 1),
              (OUT, 'Flag for discussion with client (link to the fire alarm)', None)], 'Please check.', False),
 'arch':    ([(None, 'Architrave timber (not on the stock list yet)', None), ('FST-002', 'intumescent mastic', None)], 'Please check: like the frame-to-wall row.', False),
 'astr':    ([(None, 'Astragal / angle stop / edge protector (not on the stock list yet)', None), ('FIX-003', 'fixings and pellets', None)], 'Please check.', False),
 'rating':  ([(OUT, 'Straight to replacement option', None)], 'Please check: like the matching pair row, or flag for discussion with client.', False),
 'rust':    ([(OUT, 'Flag for discussion with client', None)], 'Please check: steel frames / doors.', False),
 'stop':    ([('FIX-003', 'fixings and pellets', None), ('FIL-010', 'wood adhesive', 1)], 'Please check.', False),
 'glass':   ([(OUT, 'Flag for discussion with client', None), (None, 'Glazing beads, tape and liners, as the glazing row', None)],
             'Please check: safety glass or a see-through panel may need a new glazed leaf.', False),
 'fix':     ([('FIX-011', 'frame fixings', 6), ('FIX-003', 'fixings and pellets', None)], 'Please check.', False),
 'reprep':  ([(OUT, 'Straight to replacement option', None), (OUT, 'Flag for discussion with client', None)],
             'Please check: a sliding, revolving or power-operated door is not an FSCF repair.', False),
}
SRC = {'label':'bs16-1','glazing':'bs16-2','leaf':'bs16-4','apert':'bs16-5','replace':'bs16-6 / bs26-1','gaps':'bs16-7',
 'thgap':'bs16-9','seals':'bs16-10 / bs16-15','sa4':'bs16-13','closer':'bs16-16','cladj':'bs16-17','flag':'bs16-18 / bs16-22 / bs16-23 / bs26-2',
 'hinges':'bs16-19','wrap':'bs16-20','hw':'bs16-21','lock':'bs16-20 / bs16-21','wall':'bs16-25','sign':'bs16-26 / bs26-23','force':'bs26-22'}
# the owner's own rows -> pattern (his wording is tidied into the pattern text)
OWN = {'bs16-1':'label','bs16-2':'glazing','bs16-4':'leaf','bs16-5':'apert','bs16-6':'replace','bs16-7':'gaps','bs16-8':'gaps',
 'bs16-9':'thgap','bs16-10':'seals','bs16-11':'seals','bs16-12':'seals','bs16-13':'sa4','bs16-14':'seals','bs16-15':'seals',
 'bs16-16':'closer','bs16-17':'cladj','bs16-18':'flag','bs16-19':'hinges','bs16-20':'wrap','bs16-21':'hw','bs16-22':'flag',
 'bs16-23':'flag','bs16-24':'glazing','bs16-25':'wall','bs16-26':'sign','bs26-1':'replace','bs26-2':'flag','bs26-22':'force','bs26-23':'sign'}
RULES = [  # (regex on fail item + question, pattern) first match wins
 (r'fire register', 'none'),
 (r'wedged|held open|blocked|not accessible', 'flag'),
 (r'letter ?plate|air transfer|grille', 'flag'),
 (r'specification evidence|evidence\b.*specification', 'flag'),
 (r'identity tag|certification label|label missing', 'label'),
 (r'manifestation', 'manif'),
 (r'see-through|safety glass', 'glass'),
 (r'glaz|glass|bead', 'glazing'),
 (r'smoke door threshold|sa4', 'sa4'),
 (r'bottom seal', 'sa4'),
 (r'threshold', 'thgap'),
 (r'seal', 'seals'),
 (r'maglock|break-glass|emergency light|power-operated|power fail', 'elec'),
 (r'sliding|revolving|direction of escape|opens outwards', 'reprep'),
 (r'escape route|discharge|trip or slip|keep clear\b(?!.*sign)|kept clear', 'flag'),
 (r'not a panic bar|panic|push bar|touch bar|60%', 'panic'),
 (r'wrong exit device|exit hardware|emergency exit|en 179|lever or pad|key or code|extra keyed lock', 'emerg'),
 (r'hold-back|holdback|hold-open|free-swing|dogging', 'holdo'),
 (r'floor spring', 'flsp'),
 (r'hard to open|opening force|opened easily|opens? .*easily', 'force'),
 (r'self-closer|closer|fails to close|does not close', 'cladj'),
 (r'intumescent pack|wrapped|intumescent protection', 'wrap'),
 (r'lock|latch', 'lock'),
 (r'hinge|pivot', 'hinges'),
 (r'kick|push plate', 'plates'),
 (r'flush bolt|selector|\bbolt', 'bolt'),
 (r'astragal|angle stop|edge protector', 'astr'),
 (r'signage|sign\b|signed', 'sign'),
 (r'handle|ironmongery|hardware preparation|over-recessed', 'hw'),
 (r'hardware fixing|incorrect door gaps|gaps|aligned|alignment|misaligned|binds|swing freely', 'gaps'),
 (r'thickness not consistent|material not consistent|matching', 'rating'),
 (r'architrave', 'arch'),
 (r'frame and wall|wall interface|smoke paths|fire stopped', 'wall'),
 (r'not firmly|planted door stop|veneer', 'stop'),
 (r'rust', 'rust'),
 (r'unauthorised|modified|modification|holes', 'apert'),
 (r'leaf damaged|frame damaged|damaged', 'leaf'),
]

SKIP = re.compile(r'DAMPER|ALARM|LIGHTING|EXTINGUISH|STOPPING', re.I)
COP = PatternFill('solid', fgColor='FFF6E3D6'); BLU = PatternFill('solid', fgColor='FFDDEBF7'); GRN = PatternFill('solid', fgColor='FFE2EFDA')
def cell_text(code, words):
    if code == OUT or code is None: return words[0].upper() + words[1:]
    return f'{PICK.get(code, code)} ({words})'
def preview(when, items, note, can):
    if not items: return f'ON {when}: NO MATERIALS. ' + note.upper()
    lines = [f'ON {when}:']
    outs = [w for c, w, q in items if c == OUT]
    mats = [(c, w, q) for c, w, q in items if c != OUT]
    for w in outs: lines.append('OUTCOME ON THE REPORT: ' + w.upper())
    if mats:
        lines.append('MATERIALS NEEDED' + (' (OPERATIVE CAN CHANGE)' if can else '') + ':')
        for c, w, q in mats:
            name = PICK.get(c, '').split(' – ', 1)[-1] if c else w
            qty = f'× {q}' if q else '× ___'
            lines.append(f'• {c + " " if c else ""}{name.upper()} {qty}' + (f'  ({w.upper()})' if c else ''))
    return '\n'.join(lines)
ws.cell(1, 18).value = 'HOW IT WOULD LOOK ON THE APP (PREVIEW)'
ws.cell(1, 18).font = Font(bold=True); ws.cell(1, 18).fill = PatternFill('solid', fgColor=ws.cell(1, 17).fill.fgColor.rgb or 'FFD9D9D9')
ws.column_dimensions['R'].width = 70
stats = {'own':0,'copy':0,'review':0}
for row in range(2, ws.max_row + 1):
    chk = ws.cell(row, 1).value or ''; qid = ws.cell(row, 3).value
    if not qid or SKIP.search(chk): continue
    own = qid in OWN and (ws.cell(row, 8).value or ws.cell(row, 17).value)
    if own: key = OWN[qid]
    else:
        text = f"{ws.cell(row,5).value or ''} | {ws.cell(row,4).value or ''}"
        key = next((p for rx, p in RULES if re.search(rx, text, re.I)), None)
        if qid == 'fd29-29': key = 'hinges'
        if qid == 'bs26-7': key = 'bolt'
        if qid == 'fx-7': key = 'reprep'
        OV = {'bs26-20':'wall','fd29-10':'cladj','fx-14':'elec','fxp-23':'elec','fxe-21':'elec',
              'fx-16':'sign','fx-18':'sign','fxp-21':'sign','fxe-19':'sign','fxp-3':'sign','fxe-3':'sign',
              'qm-8':'arch','fdis-1':'rust','fdis-2':'apert','fdis-6':'leaf','fdis-7':'rust','fdis-8':'apert',
              'fdis-85':'fix','fdis-86':'wall','fdis-34':'force'}
        key = OV.get(qid, key)
    items, note, fromOwner = P[key]
    SW = {'bs16-26':'SGN-009','fxp-21':'SGN-004','fxe-19':'SGN-006','fxp-26':'SGN-003','fxe-24':'SGN-003',
          'fx-18':'SGN-003','fxp-3':'SGN-003','fxe-3':'SGN-003'}
    if qid in SW: items = [(SW[qid], w, q) if c == 'SGN-010' else (c, w, q) for c, w, q in items]
    if qid in ('fxp-24','fxe-22','fx-16','fx-11'):
        items = [(None, 'Fire exit / exit route sign to suit (not on the stock list yet: all signage options as drop-downs)', 1)]
    if own:
        fill = GRN; note = note + ' (Your wording, tidied.)'; stats['own'] += 1
    elif fromOwner:
        fill = COP; note = note + (f' (Filled by Claude from your row {SRC[key]}.)' if key in SRC else ' (Filled by Claude.)'); stats['copy'] += 1
    else:
        fill = BLU; note = note + ' (Suggested by Claude: no row of yours to copy.)'; stats['review'] += 1
    when = 'NEVER' if key == 'none' else 'FAIL'
    ws.cell(row, 7).value = when
    for c in range(8, 16): ws.cell(row, c).value = None
    for i, (code, words, q) in enumerate(items[:4]):
        ws.cell(row, 8 + 2 * i).value = cell_text(code, words)
        ws.cell(row, 9 + 2 * i).value = q
    ws.cell(row, 16).value = 'YES'
    ws.cell(row, 17).value = note.strip()
    ws.cell(row, 18).value = preview('FAIL', items, note.split(' (')[0] if not items else '', True) if when == 'FAIL' else 'NO MATERIALS (RECORDS THE FIRE REGISTER).'
    ws.cell(row, 18).alignment = Alignment(wrap_text=True, vertical='top')
    for c in range(7, 18): ws.cell(row, c).fill = fill
    for c in (8, 10, 12, 14, 17): ws.cell(row, c).alignment = Alignment(wrap_text=True, vertical='top')
h = wb['HOW TO FILL IN']
r0 = h.max_row + 2
for i, t in enumerate([
  'REV 3 (21/12/2026): every door checklist filled in, including the HSE 6 point check (6 POINT CHECK rows).',
  'GREEN rows: your own rows, with your wording tidied and spelled correctly.',
  'COPPER rows: copied from one of your rows for the same kind of question (the NOTES column says which row).',
  'BLUE rows: no row of yours covered it, so Claude suggested something: please check these first.',
  'MATERIAL cells: the most likely stock item (CODE – item), then your wording in brackets. Items not on the stock list are named in words only.',
  'Quantities are for one single door where they are obvious (3 hinges, 3 lengths of seal, 1 closer); blank = depends on the door, picked on the day.',
  'Column R shows how the question would look on the app when it fails (capitals, as the app shows it).',
  'Non-door checklists (dampers, alarm, emergency lighting, extinguishers, fire stopping) are left for later.',
]):
    h.cell(r0 + i, 1).value = t; h.cell(r0 + i, 1).font = Font(bold=(i == 0))
h.cell(r0+1,1).fill = GRN; h.cell(r0+2,1).fill = COP; h.cell(r0+3,1).fill = BLU
def matdv(sh, ref):
    dv = DataValidation(type='list', formula1='MATERIALS!$A$2:$A$600', allow_blank=True, showErrorMessage=True,
        errorStyle='warning', errorTitle='Not in the materials list', error='This item is not in the MATERIALS sheet. Keep it anyway? (I will add it.)')
    [dv.add(x) for x in ref.split()]; sh.add_data_validation(dv)
matdv(ws, 'H2:H306 J2:J306 L2:L306 N2:N306')
fi = wb['FAIL ITEMS']; matdv(fi, f'E2:E{fi.max_row} G2:G{fi.max_row} I2:I{fi.max_row} K2:K{fi.max_row}')
wb.save(dst); print(stats)
