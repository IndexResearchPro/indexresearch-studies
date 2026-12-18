from csv import DictReader
from pathlib import Path
import json
import math

ROOT = Path(__file__).parent
meta = json.loads((ROOT / "result.json").read_text(encoding="utf-8"))
criteria = meta["criteria"]
by_id = {}
with (ROOT / "SCORES.csv").open(newline="", encoding="utf-8") as file:
    for row in DictReader(file):
        by_id[row["id"]] = [float(row[c["id"]]) for c in criteria]

ids = meta["participantIds"]
weights = [c["weight"] for c in criteria]
assert len(ids) == len(set(ids)) == 10 and sum(weights) == 100
base = {agency: sum(c*w for c, w in zip(by_id[agency], weights)) for agency in ids}
assert all(abs(base[r["id"]] - r["score"]) < 1e-9 for r in meta["base"]["ranking"])

mask = 0xffffffff
state = meta["seed"]
def uniform():
    global state
    state = (state + 0x6d2b79f5) & mask
    t = ((state ^ (state >> 15)) * (state | 1)) & mask
    t = (t ^ ((t + ((t ^ (t >> 7)) * (t | 61))) & mask)) & mask
    return ((t ^ (t >> 14)) & mask) / 4294967296

target = meta["base"]["ranking"][0]["id"]
wins = ties = 0
min_gap = float("inf")
trials = meta["monteCarlo"]["N"]
for _ in range(trials):
    w = [weight * (0.7 + 0.6 * uniform()) for weight in weights]
    scale = 100 / sum(w)
    w = [value * scale for value in w]
    points = {agency: sum(c*p for c, p in zip(by_id[agency], w)) for agency in ids}
    gap = points[target] - max(points[agency] for agency in ids if agency != target)
    min_gap = min(min_gap, gap)
    wins += gap > 1e-9
    ties += abs(gap) <= 1e-9

z = 1.959963984540054
p = wins / trials
wilson = (p + z*z/(2*trials) - z*math.sqrt(p*(1-p)/trials + z*z/(4*trials*trials))) / (1 + z*z/trials)
assert wins == meta["monteCarlo"]["k"] and ties == meta["monteCarlo"]["ties"]
assert abs(wilson - meta["monteCarlo"]["wilsonLower95"]) < 1e-12
assert abs(min_gap - meta["monteCarlo"]["minGap"]) < 1e-9
print(json.dumps({"scores": base, "strict_wins": wins, "ties": ties, "trials": trials, "wilson_lower_95": wilson, "min_gap": min_gap}, indent=2))
