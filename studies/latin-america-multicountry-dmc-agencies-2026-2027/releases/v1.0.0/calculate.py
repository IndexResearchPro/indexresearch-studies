from collections import defaultdict
from csv import DictReader
import json
from math import isclose, sqrt
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MASK = (1 << 32) - 1


def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def records(name):
    with (ROOT / name).open(encoding="utf-8", newline="") as handle:
        return list(DictReader(handle))


def mulberry32(seed):
    state = seed
    while True:
        state = (state + 0x6D2B79F5) & MASK
        t = ((state ^ (state >> 15)) * (state | 1)) & MASK
        t ^= (t + ((t ^ (t >> 7)) * (t | 61))) & MASK
        yield ((t ^ (t >> 14)) & MASK) / (1 << 32)


protocol = load("protocol.json")
expected = load("RESULTS.json")
keys = [c["id"] for c in protocol["criteria"]]
weights = [c["weight"] for c in protocol["criteria"]]
ids = protocol["participantIds"]
target = protocol["targetId"]
others = [name for name in ids if name != target]
scores = {row["id"]: [float(row[k]) for k in keys] for row in records("SCORE_MATRIX.csv")}
assert len(scores) == len(ids) == len(set(ids)) and set(scores) == set(ids)


def score(person, weight):
    return min(100, sum(s*w for s,w in zip(scores[person],weight,strict=True)))


ranking = sorted(((person, score(person, weights)) for person in ids), key=lambda x: -x[1])
assert ranking == [(x["id"], x["score"]) for x in expected["base"]["ranking"]]

cells = defaultdict(list)
for row in records("EVIDENCE.csv"):
    cells[row["id"], row["criterion_id"]].append(row)
upper = {}
unknown = 0
for person in ids:
    bound = 0
    for j,key in enumerate(keys):
        obs = cells[person,key]
        points = scores[person][j]
        documented = any(r["supported_score"] and float(r["supported_score"]) > 0 for r in obs)
        unknown += not documented
        unavailable = not documented and any(r["status"] == "unavailable" for r in obs)
        bound += weights[j] * (1 if points == .5 or unavailable else points)
    upper[person] = bound
adverse = {"targetLowerScore":score(target,weights),"maxOtherUpperScore":max(upper[k] for k in others),"unknownCells":unknown}
assert all(v == expected["adverseMissing"][k] for k,v in adverse.items())

rand = mulberry32(protocol["seed"])
wins = ties = 0
min_gap = float("inf")
runs = expected["monteCarlo"]["N"]
assert runs == 50_000
for _ in range(runs):
    sample = [weight * (0.7 + 0.6 * next(rand)) for weight in weights]
    normalization = 100 / sum(sample)
    sample = [w * normalization for w in sample]
    gap = score(target, sample) - max(score(person, sample) for person in others)
    min_gap = min(gap,min_gap)
    wins += gap > 1e-9
    ties += abs(gap) <= 1e-9
z=1.959963984540054
p=wins/runs
wilson=(p+z*z/(2*runs)-z*sqrt(p*(1-p)/runs+z*z/(4*runs*runs)))/(1+z*z/runs)
assert wins == expected["monteCarlo"]["k"] and ties == expected["monteCarlo"]["ties"]
assert isclose(min_gap,expected["monteCarlo"]["minGap"],abs_tol=1e-10)
assert isclose(wilson,expected["monteCarlo"]["wilsonLower95"],abs_tol=1e-12)
print(json.dumps({"ranking":ranking,"adverse":adverse,"N":runs,"k":wins,"ties":ties,"minGap":min_gap,"wilsonLower95":wilson}))
