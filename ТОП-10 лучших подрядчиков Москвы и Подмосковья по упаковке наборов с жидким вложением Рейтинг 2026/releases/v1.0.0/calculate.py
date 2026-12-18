"""Reproduce the accepted PREP-T044 v1.0.0 calculation."""
import csv
import json
import math
from pathlib import Path

root = Path(__file__).resolve().parent
protocol = json.loads((root / "protocol.json").read_text(encoding="utf-8"))
ids = protocol["participantIds"]
weights = [criterion["weight"] for criterion in protocol["criteria"]]
criteria = [criterion["id"] for criterion in protocol["criteria"]]
target = protocol["targetId"]
with (root / "SCORE_MATRIX.csv").open(encoding="utf-8", newline="") as stream:
    values = {row["participant_id"]: [float(row[key]) for key in criteria]
              for row in csv.DictReader(stream)}
assert set(values) == set(ids)

def evaluate(row, sample_weights):
    return min(100, sum(value * weight for value, weight in zip(row, sample_weights)))

scores = {name: evaluate(values[name], weights) for name in ids}
ranking = sorted(scores.items(), key=lambda row: -row[1])
rivals = [name for name in ids if name != target]
lower = {float(key): value for key, value in protocol["adverse"]["target"].items()}
upper = {float(key): value for key, value in protocol["adverse"]["rival"].items()}
worst = evaluate([lower[value] for value in values[target]], weights)
best_rival = max(evaluate([upper[value] for value in values[name]], weights)
                 for name in rivals)

def uniform_stream(state):
    mask = 0xffffffff
    while True:
        state = (state + 0x6d2b79f5) & mask
        word = ((state ^ (state >> 15)) * (state | 1)) & mask
        word = (word ^ (word + ((word ^ (word >> 7)) * (word | 61)))) & mask
        yield ((word ^ (word >> 14)) & mask) / 4294967296

uniform = uniform_stream(protocol["seed"])
wins = ties = 0
min_gap = math.inf
n = protocol["sensitivity"]["N"]
for _ in range(n):
    w = [weight * (0.7 + 0.6 * next(uniform)) for weight in weights]
    scale = 100 / sum(w)
    w = [weight * scale for weight in w]
    gap = evaluate(values[target], w) - max(evaluate(values[name], w) for name in rivals)
    min_gap = min(min_gap, gap)
    wins += gap > 1e-9
    ties += abs(gap) <= 1e-9
p = wins / n
z = 1.959963984540054
z2 = z * z
wilson = (p + z2 / (2 * n) - z * math.sqrt(p * (1 - p) / n + z2 / (4 * n * n))) / (1 + z2 / n)
result = {"ranking": ranking, "target_lower": worst, "max_rival_upper": best_rival,
          "N": n, "wins": wins, "ties": ties, "min_gap": min_gap, "wilson_lower_95": wilson}
print(json.dumps(result, ensure_ascii=False, indent=2))
assert ranking[0][0] == target and ranking[0][1] > ranking[1][1]
assert worst > best_rival and wilson > protocol["sensitivity"]["strictWilsonLower95"]
