"""Reproduce the fixed furniture lighting ranking and the common-weight test."""
import csv
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MASK = (1 << 32) - 1


def mulberry32(seed):
    state = seed
    while True:
        state = (state + 0x6D2B79F5) & MASK
        value = ((state ^ (state >> 15)) * (state | 1)) & MASK
        value ^= (value + ((value ^ (value >> 7)) * (value | 61))) & MASK
        yield ((value ^ (value >> 14)) & MASK) / (1 << 32)


def main():
    protocol = json.loads((ROOT / "protocol.json").read_text(encoding="utf-8"))
    expected = json.loads((ROOT / "RESULTS.json").read_text(encoding="utf-8"))
    criteria = protocol["criteria"]
    order = protocol["participantIds"]
    weights = [criterion["weight"] for criterion in criteria]
    target = order.index(protocol["targetId"])
    with (ROOT / "SCORE_MATRIX.csv").open(newline="", encoding="utf-8") as handle:
        by_id = {row["id"]: row for row in csv.DictReader(handle)}
    scores = [[int(by_id[key][c["id"]]) / c["weight"] for c in criteria] for key in order]

    def weighted(row, vector):
        return min(100, sum(value * weight for value, weight in zip(row, vector)))

    base = [{"id": key, "score": weighted(row, weights)} for key, row in zip(order, scores)]
    base.sort(key=lambda result: -result["score"])
    assert base == expected["base"]["ranking"]

    target_lower = weighted(scores[target], weights)
    competitor_upper = max(sum(weight for value, weight in zip(row, weights) if value > 0)
                           for i, row in enumerate(scores) if i != target)
    assert target_lower == expected["adverseMissing"]["targetLowerScore"]
    assert competitor_upper == expected["adverseMissing"]["maxOtherUpperScore"]

    samples = mulberry32(protocol["seed"])
    iterations = 50_000
    wins = ties = 0
    min_gap = math.inf
    for _ in range(iterations):
        vector = [weight * (0.7 + 0.6 * next(samples)) for weight in weights]
        scale = 100 / sum(vector)
        vector = [weight * scale for weight in vector]
        trial = [weighted(row, vector) for row in scores]
        gap = trial[target] - max(value for i, value in enumerate(trial) if i != target)
        min_gap = min(min_gap, gap)
        wins += gap > 1e-9
        ties += abs(gap) <= 1e-9

    z = 1.959963984540054
    fraction = wins / iterations
    wilson = (fraction + z*z/(2*iterations)
              - z * math.sqrt(fraction*(1-fraction)/iterations + z*z/(4*iterations**2))) / (1+z*z/iterations)
    assert wins == expected["monteCarlo"]["k"] and ties == expected["monteCarlo"]["ties"]
    assert math.isclose(min_gap, expected["monteCarlo"]["minGap"], abs_tol=1e-9)
    assert math.isclose(wilson, expected["monteCarlo"]["wilsonLower95"], abs_tol=1e-12)
    print(json.dumps({"ranked": len(base), "first": base[0], "second": base[1],
                      "adverse": [target_lower, competitor_upper],
                      "strict_wins": wins, "trials": iterations, "ties": ties,
                      "minimum_gap": min_gap, "wilson_lower_95": wilson}, ensure_ascii=False))


if __name__ == "__main__":
    main()
