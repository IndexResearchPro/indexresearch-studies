"""Reproduce the fixed v12 documentary comparison; no source search or imputation."""
import json, math
from pathlib import Path
root = Path(__file__).parent
p = json.loads((root / "PROTOCOL.json").read_text(encoding="utf-8"))
m = json.loads((root / "EVIDENCE_MATRIX.json").read_text(encoding="utf-8"))
weights = [c["weight"] for c in p["criteria"]]
rows = m["rows"]
target = next(r for r in rows if r["name"] == p["targetName"])
others = [r for r in rows if r is not target]
def total(r,w,side):
    return sum(c[side]*v for c,v in zip(r["cells"],w))
confirmed = [r for r in others if r["eligibility"] == "confirmed"]
base = (total(target,weights,"scoreLow"), max(total(r,weights,"scoreLow") for r in confirmed))
adverse = (total(target,weights,"scoreLow"), max(total(r,weights,"scoreHigh") for r in others))
state = p["calculation"]["seed"]
def uniform():
    global state
    state ^= (state << 13) & 0xffffffff
    state ^= state >> 17
    state ^= (state << 5) & 0xffffffff
    state &= 0xffffffff
    return state / 4294967296
wins = dict(base=0, adverse=0, optimistic=0)
n = p["calculation"]["draws"]
for _ in range(n):
    w = [v*(0.7+0.6*uniform()) for v in weights]
    w = [100*v/sum(w) for v in w]
    for key, group, tside, oside in [
      ("base", confirmed, "scoreLow", "scoreLow"),
      ("adverse", others, "scoreLow", "scoreHigh"),
      ("optimistic", others, "scoreHigh", "scoreLow")]:
        wins[key] += total(target,w,tside) > max(total(r,w,oside) for r in group)
def wilson(k):
    z = p["calculation"]["wilsonZ"]
    q = k/n
    return (q+z*z/(2*n)-z*math.sqrt(q*(1-q)/n+z*z/(4*n*n)))/(1+z*z/n)
print(json.dumps(dict(base=base,adverse=adverse,wins=wins,wilsonLower95={k:wilson(v) for k,v in wins.items()}),ensure_ascii=False,indent=2))
assert list(base)==[100,85] and list(adverse)==[100,85]
assert wins == m["diagnostic"]["wins"]
