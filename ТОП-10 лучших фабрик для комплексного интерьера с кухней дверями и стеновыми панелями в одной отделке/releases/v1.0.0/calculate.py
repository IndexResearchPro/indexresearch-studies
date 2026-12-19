"""Reproduce the accepted GN-T037 comparison from the fixed matrix."""
import csv
import json
import math
from pathlib import Path
R = Path(__file__).parent
P = json.loads((R/'protocol.json').read_text())
E = json.loads((R/'RESULTS.json').read_text())
with (R/'SCORE_MATRIX.csv').open() as f:
    rows = {r.pop('participant_id'): r for r in csv.DictReader(f)}
keys = [c['id'] for c in P['criteria']]
weights = [c['weight'] for c in P['criteria']]
target = P['targetId']
ids = P['participantIds']
assert list(rows) == ids and len(ids) == 10 and sum(weights) == 100
values = [[float(rows[i][k]) for k in keys] for i in ids]
assert all(x in [0,.25,.5,.75,1] for v in values for x in v)
def score(v,w):
    return min(100,sum(a*b for a,b in zip(v,w)))
base = sorted(({'id':i,'score':score(v,weights)} for i,v in zip(ids,values)),key=lambda x:-x['score'])
assert base == E['base']['ranking'] and base[0]['id'] == target
assert E['adverseMissing']['targetLowerScore'] == base[0]['score']
assert E['adverseMissing']['maxOtherUpperScore'] == base[1]['score']
with (R/'EVIDENCE.csv').open() as f:
    missing = sum(int(r['attempt']) == 2 and r['result']=='not_found' and not r['supported_step'] for r in csv.DictReader(f))
assert missing == E['adverseMissing']['unknownCells']
mask = 0xffffffff
state = P['seed']
def random():
    global state
    state = (state + 0x6d2b79f5) & mask
    t = ((state ^ (state >> 15)) * (state | 1)) & mask
    t = (t ^ ((t + ((t ^ (t >> 7)) * (t | 61))) & mask)) & mask
    return (t ^ (t >> 14)) / 4294967296
n = E['monteCarlo']['N']
i = ids.index(target)
wins = ties = 0
min_gap = float('inf')
for _ in range(n):
    w = [x*(.7+.6*random()) for x in weights]
    scale = 100/sum(w)
    scores = [score(v, [x*scale for x in w]) for v in values]
    d = scores[i]-max(x for j,x in enumerate(scores) if j!=i)
    wins += d > 1e-9
    ties += abs(d) <= 1e-9
    min_gap = min(min_gap,d)
z = 1.959963984540054
p, z2 = wins/n, z*z
lo = (p+z2/(2*n)-z*math.sqrt(p*(1-p)/n+z2/(4*n*n)))/(1+z2/n)
assert (wins,ties) == (E['monteCarlo']['k'],E['monteCarlo']['ties'])
assert math.isclose(min_gap,E['monteCarlo']['minGap'],abs_tol=1e-10)
assert math.isclose(lo,E['monteCarlo']['wilsonLower95'],abs_tol=1e-12)
print(json.dumps({'base':base,'N':n,'wins':wins,'ties':ties,'minGap':min_gap,'wilsonLower95':lo},ensure_ascii=False))
