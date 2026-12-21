import sys, re, openpyxl
from openpyxl.styles import PatternFill, Font
src, dst = sys.argv[1], sys.argv[2]
wb = openpyxl.load_workbook(src)
ws = wb['QUESTIONS']
# patterns modelled on the owner's own rows: (materials list, note, his row label)
LIP = 'Hardwood lipping, density over 640 kg/m³ (TIM- list)'
P = {
 'label':   ([], 'Existing text ok', 'bs16-1'),
 'glazing': (['Glazing beads', 'Glazing tape', 'Pins / screws as appropriate', 'Liners, certified, hardwood density over 640 kg/m³'],
             'Must be able to select quantity, timber, m² of glazing and rating (30/0, 30/30, 60/0, 60/60). Note to flash up asking the inspector to note if the glazing is 1100 mm off the floor (TGD) and so the glass may not need to be insulated: check guidance', 'bs16-2'),
 'leaf':    ([LIP], 'Quantity will be required', 'bs16-4'),
 'apert':   ([LIP, 'Hardwood dowel, density over 640 kg/m³'], 'Quantity will be required', 'bs16-5'),
 'replace': (['Straight to replacement option'], '', 'bs16-6'),
 'gaps':    (['Hinge pads (SEA- list)', 'Wedges (TIM-003)', 'Packers, hardwood density always above 640 kg/m³', 'Fixings and pellets'], 'Quantity of all', 'bs16-7'),
 'thgap':   ([LIP, 'Drop seal: length required, face fix or routed into the bottom of the door (DRP- list)', 'Pins'], '', 'bs16-9'),
 'seals':   (['All seal types only, with quantities, including batwings or twin flippers (SEA- list)', 'Routing required: option on the drop-down, with a quantity for routing'], '', 'bs16-10 / bs16-15'),
 'sa4':     (['Drop seals, face fix or routed type only, quantities with choice of length (DRP- list); add fir tree as an option'], '', 'bs16-13'),
 'closer':  (['Closers as a drop-down only, all types (CLS- list)', 'Wrap sheet or compliant intumescent protection for concealed closers'], '', 'bs16-16'),
 'cladj':   (['Closers as a drop-down only, all types (CLS- list)', 'Wrap sheet or compliant intumescent protection for concealed closers'],
             'If no closer or quantity is picked it reverts to closer adjustment on the report, but says confirmation will not be determined until repairs are being carried out', 'bs16-17'),
 'flag':    (['Flag for discussion with client'], '', 'bs16-18 / bs16-22 / bs16-23 / bs26-2'),
 'hinges':  (['Hinge pads (SEA- list)', 'Hinges: quantity and manufacturer in this question drop-down (HNG- list)', 'Whether routing is required as an option'], '', 'bs16-19'),
 'wrap':    (['Intumescent lock wrap: choice of graphite or sodium silicate'], '', 'bs16-20'),
 'hw':      (['Hinges, handles, locks, closers: each on its own drop-down (HNG-, HDL-, LCK-, CLS- lists)'], '', 'bs16-21'),
 'lock':    (['Locks / latches drop-down (LCK- list), as the hardware row', 'Intumescent lock wrap: choice of graphite or sodium silicate'], '', 'bs16-20 / bs16-21'),
 'wall':    (['Intumescent mastic: quantity and manufacturer (FST- list)', 'Mineral wool, m²'], '', 'bs16-25'),
 'sign':    (['All signage options only as drop-downs (SGN- list)'], '', 'bs16-26 / bs26-23'),
 'force':   (['Door adjust, check with force gauge'], '', 'bs26-22'),
 'none':    ([], 'No materials (records the fire register)', None),
}
# new patterns with no owner row behind them -> marked for review
R = {
 'panic':   (['Panic hardware drop-down: bar, latches, rods / strikes (PAN- list)', 'Push bar sign (SGN- list)'], 'Not in your rows yet: please check'),
 'emerg':   (['Emergency exit device drop-down: lever / push pad (EN 179)', 'Operating sign (SGN- list)'], 'Not in your rows yet: please check (no EN 179 devices on the stock list yet)'),
 'elec':    (['Flag for discussion with client (electrical / fire alarm contractor)'], 'Not FSCF materials: please check'),
 'manif':   (['Glazing manifestation (not on the stock list yet)'], 'Please check: add manifestation to the MATERIALS sheet if you supply it'),
 'plates':  (['Kick / push plates drop-down (PLT- list)'], 'Please check'),
 'bolt':    (['Bolts / selector drop-down (HDL- list)', 'Intumescent lock wrap: choice of graphite or sodium silicate'], 'Please check'),
 'flsp':    (['Closers as a drop-down only, all types incl. floor springs (CLS- list)'], 'Please check: like the closer rows'),
 'holdo':   (['Closers drop-down, hold-open / free-swing types (CLS-003, CLS-004)', 'Flag for discussion with client (link to the fire alarm)'], 'Please check'),
 'arch':    (['Architrave timber (not on the stock list yet)', 'Intumescent mastic: quantity and manufacturer (FST- list)'], 'Please check: like the frame-to-wall row'),
 'astr':    (['Astragal / angle stop / edge protector (not on the stock list yet)', 'Fixings and pellets'], 'Please check'),
 'rating':  (['Straight to replacement option'], 'Please check: like the matching pair row, or flag for discussion with client'),
 'rust':    (['Flag for discussion with client'], 'Please check: steel frames / doors'),
 'stop':    (['Fixings and pellets', 'Wood adhesive (FIL-010)'], 'Please check'),
 'glass':   (['Flag for discussion with client', 'Glazing beads, tape, liners (as the glazing row)'], 'Please check: safety glass / see-through panel may need a new glazed leaf'),
 'fix':     (['Frame fixings: frame spacing screws (FIX-011) / masonry screws (FIX- list)', 'Fixings and pellets'], 'Please check'),
 'reprep':  (['Straight to replacement option', 'Flag for discussion with client'], 'Please check: a sliding / revolving / power door is not a FSCF repair'),
}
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
COP = PatternFill('solid', fgColor='FFF6E3D6')   # copper: from your rows
BLU = PatternFill('solid', fgColor='FFDDEBF7')   # blue: please check
stats = {'owner':0,'copy':0,'review':0,'none':0}
unmatched = []
for row in range(2, ws.max_row + 1):
    chk = ws.cell(row, 1).value or ''
    qid = ws.cell(row, 3).value
    if not qid or SKIP.search(chk): continue
    if ws.cell(row, 8).value or ws.cell(row, 17).value:
        stats['owner'] += 1; continue
    text = f"{ws.cell(row,5).value or ''} | {ws.cell(row,4).value or ''}"
    key = next((p for rx, p in RULES if re.search(rx, text, re.I)), None)
    # specific overrides
    if qid in ('fd29-29',): key = 'hinges'
    OV = {'bs26-20':'wall','fd29-10':'cladj','fx-14':'elec','fxp-23':'elec','fxe-21':'elec',
          'fx-16':'sign','fx-18':'sign','fxp-21':'sign','fxe-19':'sign','fxp-3':'sign','fxe-3':'sign',
          'qm-8':'arch','fdis-1':'rust','fdis-2':'apert','fdis-6':'leaf','fdis-7':'rust','fdis-8':'apert',
          'fdis-85':'fix','fdis-86':'wall','fdis-34':'force'}
    key = OV.get(qid, key)
    if qid in ('bs26-7',): key = 'bolt'
    if qid in ('fx-7',): key = 'reprep'
    if key is None:
        unmatched.append((row, qid, text)); continue
    if key in P:
        mats, note, src_row = P[key]; fill = COP
        note = (note + '. ' if note else '') + (f'(Filled by Claude from your row {src_row})' if src_row else '(Filled by Claude)')
        if key == 'none': ws.cell(row, 7).value = 'NEVER'
        stats['none' if key == 'none' else 'copy'] += 1
    else:
        mats, note = R[key]; fill = BLU
        note = note + ' (Suggested by Claude, no row of yours to copy)'
        stats['review'] += 1
    if not ws.cell(row, 7).value: ws.cell(row, 7).value = 'FAIL'
    for i, m in enumerate(mats[:4]):
        ws.cell(row, 8 + 2 * i).value = m
    if not ws.cell(row, 16).value: ws.cell(row, 16).value = 'YES'
    ws.cell(row, 17).value = note
    for c in range(7, 17): ws.cell(row, c).fill = fill
h = wb['HOW TO FILL IN']
r0 = h.max_row + 2
for i, t in enumerate([
  'REV 2 (21/12/2026): door checklists filled in by Claude from your own rows (BS 8214:2016 and your first BS 8214:2026 rows).',
  'COPPER rows: copied from one of your rows for the same kind of question (the NOTES column says which row).',
  'BLUE rows: no row of yours covered it, so Claude suggested something: please check these first.',
  'Your own rows are unchanged. Non-door checklists (dampers, alarm, emergency lighting, extinguishers, fire stopping) are left for later.',
]):
    h.cell(r0 + i, 1).value = t
    h.cell(r0 + i, 1).font = Font(bold=(i == 0))
h.cell(r0+1,1).fill = COP; h.cell(r0+2,1).fill = BLU
from openpyxl.worksheet.datavalidation import DataValidation
def matdv(sh, ref):
    dv = DataValidation(type='list', formula1='MATERIALS!$A$2:$A$600', allow_blank=True, showErrorMessage=True,
        errorStyle='warning', errorTitle='Not in the materials list', error='This item is not in the MATERIALS sheet. Keep it anyway? (I will add it.)')
    [dv.add(x) for x in ref.split()]; sh.add_data_validation(dv)
matdv(ws, 'H2:H306 J2:J306 L2:L306 N2:N306')
fi = wb['FAIL ITEMS']; matdv(fi, f'E2:E{fi.max_row} G2:G{fi.max_row} I2:I{fi.max_row} K2:K{fi.max_row}')
wb.save(dst)
print(stats); print('UNMATCHED', unmatched)
