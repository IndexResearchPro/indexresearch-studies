"""Reproduce the scores and shared-weight sensitivity from INPUT.json."""
import json
import math
from pathlib import Path

MASK = 0xFFFFFFFF


def calculate(data):
    state = data["seed"]
    weights = data["weights"]
    values = [row["values"] for row in data["participants"]]
    target = data["targetIndex"]
    runs = data["N"]

    def uniform():
        nonlocal state
        state = (state + 0x6D2B79F5) & MASK
        t = ((state ^ (state >> 15)) * (1 | state)) & MASK
        t ^= (t + (t ^ (t >> 7)) * (61 | t)) & MASK
        return (t ^ (t >> 14)) / 4294967296

    def scores(active_weights):
        return [sum(score * weight for score, weight in zip(row, active_weights))
                for row in values]

    baseline = scores(weights)
    wins = ties = losses = 0
    min_gap, max_gap = math.inf, -math.inf
    for _ in range(runs):
        varied = [weight * (0.7 + 0.6 * uniform()) for weight in weights]
        total = sum(varied)
        totals = scores([weight * 100 / total for weight in varied])
        gap = totals[target] - max(value for i, value in enumerate(totals) if i != target)
        if gap > 1e-9:
            wins += 1
        elif abs(gap) <= 1e-9:
            ties += 1
        else:
            losses += 1
        min_gap, max_gap = min(min_gap, gap), max(max_gap, gap)

    probability = wins / runs
    z = 1.959963984540054
    z2 = z * z
    lower = (probability + z2 / (2 * runs)
             - z * math.sqrt(probability * (1 - probability) / runs + z2 / (4 * runs * runs)))
    lower = max(0, lower / (1 + z2 / runs))
    return {"baseline": dict(zip([row["id"] for row in data["participants"]], baseline)),
            "monteCarlo": {"N": runs, "k": wins, "ties": ties, "losses": losses,
                           "minGap": min_gap, "maxGap": max_gap, "seed": data["seed"],
                           "wilsonLower95": lower}}


if __name__ == "__main__":
    data = json.loads(Path(__file__).with_name("INPUT.json").read_text(encoding="utf-8"))
    print(json.dumps(calculate(data), ensure_ascii=False, indent=2))
