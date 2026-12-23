# Builds src/qmats.js from the owner's "FSCF SERVICE QUESTIONS AND MATERIALS" Excel (rev 5+):
#   python3 -I docs/tools/qmats-build.py "docs/FSCF SERVICE QUESTIONS AND MATERIALS rev 5.xlsx" src/qmats.js
import sys, json, re, openpyxl
src, dst = sys.argv[1], sys.argv[2]
wb = openpyxl.load_workbook(src)
mw = wb['MATERIALS']
BLUE, AMBER = 'FFDDEBF7', 'FFFFF2CC'
rows = {}; new = []; recode = {}
for r in range(2, mw.max_row + 1):
    code = mw.cell(r, 2).value
    if not code: continue
    code = str(code).strip()
    item, cat, unit, sup, note = (mw.cell(r, k).value for k in (3, 4, 5, 6, 7))
    rows[code] = item
    fill = mw.cell(r, 2).fill.fgColor.rgb
    if fill == BLUE:
        s1, s2 = '', ''
        if sup and '(supplier 1)' in sup:
            s1 = 'Exitex Ltd'; s2 = 'Proline Architectural Hardware'
        new.append([code, item, (cat or '').capitalize().replace('&', '&'), unit or 'each', s1, s2, note or ''])
    elif fill == AMBER:
        m = re.search(r'\(was ([A-Z0-9/-]+)\)', note or '')
        if m: recode[m.group(1)] = code
def cap_cat(c):
    c = c.lower()
    return c[:1].upper() + c[1:]
for n in new: n[2] = cap_cat(n[2])
q = wb['QUESTIONS']
qm = {}
for r in q.iter_rows(min_row=2, values_only=True):
    qid, when = r[2], (r[6] or '').upper()
    if not qid or when != 'FAIL': continue
    items = []
    for k in (7, 9, 11, 13):
        v = r[k]
        if not v: continue
        v = str(v).strip()
        code = v.split(' – ')[0].strip()
        qty = r[k + 1]
        if code in rows:
            words = (re.search(r'\((.*)\)\s*$', v[len(code):].split(' – ', 1)[-1][len(rows[code] or ''):]) or [None, ''])[1]
            items.append([code, words, qty or 0])
        else:
            items.append([None, v, 0])
    if items: qm[qid] = items
# owner's changes made in the app after rev 5 (23 Dec 2026: 29 point Q14 / Q15 = beads, tape and pins only, no glass)
GLZ = [["TIM-016", "glazing beads: hardwood, density over 640 kg/m³, choose timber and quantity", 0],
       ["SEA-030", "glazing tape / intumescent glazing system to suit the rating (30 or 60 min)", 0],
       ["FIX-018", "pins", 0]]
qm['fd29-14'] = GLZ; qm['fd29-15'] = GLZ
out = ['// Materials per inspection question, from the owner\'s Excel "FSCF SERVICE QUESTIONS AND MATERIALS rev 5" (21/12/2026).',
       '// Built by docs/tools/qmats-build.py: do not edit by hand. Codes are FSCF stock codes; null code = an outcome / note',
       '// (e.g. "Flag for discussion with client"), not a material. qty 0 = the operative sets the quantity.',
       f'export const QM_SRC = {json.dumps(src.split("/")[-1].replace(".xlsx", ""))};',
       f'export const QM_Q = {json.dumps(qm, ensure_ascii=False)};',
       '// new stock codes from the Excel (BLUE rows): [code, item, category, unit, supplier 1, supplier 2, note]',
       f'export const QM_STOCK = {json.dumps(new, ensure_ascii=False, indent=0)};',
       '// stock codes changed by the owner (AMBER rows): old -> new (the stock record keeps its id, so links hold)',
       f'export const QM_RECODE = {json.dumps(recode)};', '']
open(dst, 'w').write('\n'.join(out))
print(len(qm), 'questions;', len(new), 'new codes;', recode)
