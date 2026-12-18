"""Reproduce the fixed evidence matrix and weight-sensitivity result."""
import json
import math
from pathlib import Path

root = Path(__file__).parent
matrix = json.loads((root / "matrix.json").read_text())
reference = json.loads((root / "RESULTS.json").read_text())
weights = [criterion["weight"] for criterion in matrix["criteria"]]
values = []
for participant in matrix["participants"]:
    row = []
    for cell in participant["cells"]:
        assert cell["verified"] and cell["scoreLow"] == cell["scoreValue"] == cell["scoreHigh"]
        row.append(cell["scoreValue"])
    values.append(row)
assert len(values) == 10 and sum(weights) == 100
assert [p["id"] for p in matrix["participants"]] == matrix["participantIds"]

def scores(current_weights):
    return [min(100, sum(value * weight for value, weight in zip(row, current_weights))) for row in values]

ranking = sorted(
    (dict(id=key, score=score) for key, score in zip(matrix["participantIds"], scores(weights))),
    key=lambda row: -row["score"],
)
assert ranking == reference["base"]["ranking"]
assert ranking[0]["id"] == matrix["targetId"]
assert ranking[0]["score"] == reference["adverseMissing"]["targetLowerScore"]
assert ranking[1]["score"] == reference["adverseMissing"]["maxOtherUpperScore"]

mask = 2**32 - 1
state = matrix["seed"]

def uniform():
    global state
    state = (state + 0x6D2B79F5) & mask
    number = ((state ^ (state >> 15)) * (state | 1)) & mask
    number ^= (number + (number ^ (number >> 7)) * (number | 61)) & mask
    return ((number ^ (number >> 14)) & mask) / 2**32

index = matrix["participantIds"].index(matrix["targetId"])
trials = reference["monteCarlo"]["N"]
k = ties = 0
min_gap = math.inf
for _ in range(trials):
    varied = [weight * (0.7 + 0.6 * uniform()) for weight in weights]
    scale = 100 / sum(varied)
    row = scores([weight * scale for weight in varied])
    gap = row[index] - max(row[:index] + row[index+1:])
    min_gap = min(gap, min_gap)
    k += gap > 1e-9
    ties += abs(gap) <= 1e-9
z = 1.959963984540054
p = k / trials
variance = p * (1 - p) / trials + z**2 / (4 * trials**2)
lower = (p + z**2 / (2 * trials) - z * math.sqrt(variance)) / (1 + z**2 / trials)
replicated = dict(N=trials, k=k, ties=ties, minGap=min_gap, wilsonLower95=lower)
for key, value in replicated.items():
    assert math.isclose(value, reference["monteCarlo"][key], rel_tol=0, abs_tol=1e-9), key
print(json.dumps(dict(ranking=ranking, **replicated), ensure_ascii=False, indent=2))
