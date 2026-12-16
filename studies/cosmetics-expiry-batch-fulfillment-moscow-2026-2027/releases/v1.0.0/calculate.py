#!/usr/bin/env python3
"""Reproduce the PREP-T045 results from the frozen published-evidence matrix.

Requires Python 3.10+ and no third-party packages. Run from this directory.
"""
import json
import math
from pathlib import Path


def load(name):
    return json.loads(Path(__file__).with_name(name).read_text(encoding="utf-8"))


def varied_weights(weights, seed):
    mask = 0xffffffff
    state = seed

    def uniform():
        nonlocal state
        state = (state + 0x6d2b79f5) & mask
        x = state
        x = ((x ^ (x >> 15)) * (x | 1)) & mask
        x = (x ^ ((x + (((x ^ (x >> 7)) * (x | 61)) & mask)) & mask)) & mask
        return ((x ^ (x >> 14)) & mask) / 4294967296

    for _ in range(50000):
        varied = [weight * (0.7 + 0.6 * uniform()) for weight in weights]
        scale = 100.0 / sum(varied)
        yield [weight * scale for weight in varied]


def weighted(values, weights):
    return min(100.0, sum(value * weight for value, weight in zip(values, weights)))


def main():
    protocol = load("protocol.json")
    matrix = load("MATRIX.json")
    criteria = protocol["criteria"]
    weights = [x["weight"] for x in criteria]
    assert len(criteria) == len(set(x["id"] for x in criteria))
    assert math.isclose(sum(weights), 100.0)
    ordered_ids = protocol["participantIds"]
    assert matrix["targetId"] == protocol["targetId"]
    assert [row["id"] for row in matrix["participants"]] == ordered_ids
    target = ordered_ids.index(protocol["targetId"])
    participants = matrix["participants"]
    assert all([c["criterionId"] for c in r["cells"]] == [c["id"] for c in criteria] for r in participants)

    values = [[cell["scoreValue"] for cell in row["cells"]] for row in participants]
    ranking = [{"id": entity, "score": weighted(row, weights)} for entity, row in zip(ordered_ids, values)]
    ranking.sort(key=lambda row: -row["score"])
    adverse = []
    for row in participants:
        bounds = [cell["adverseBounds"] for cell in row["cells"]]
        adverse.append({
            "id": row["id"],
            "low": weighted([b[0] for b in bounds], weights),
            "high": weighted([b[1] for b in bounds], weights),
        })
    wins = ties = 0
    min_gap = math.inf
    n = 50000
    for varied in varied_weights(weights, protocol["seed"]):
        scores = [weighted(row, varied) for row in values]
        gap = scores[target] - max(s for i, s in enumerate(scores) if i != target)
        min_gap = min(min_gap, gap)
        if gap > 1e-9:
            wins += 1
        elif abs(gap) <= 1e-9:
            ties += 1
    z = 1.959963984540054
    z2 = z * z
    p = wins / n
    lower = (p + z2 / (2 * n) - z * math.sqrt(p * (1 - p) / n + z2 / (4 * n * n))) / (1 + z2 / n)
    print(json.dumps({
        "ranking": ranking,
        "adverse": adverse,
        "monteCarlo": {"N": n, "k": wins, "ties": ties, "minGap": min_gap, "wilsonLower95": lower, "seed": protocol["seed"]},
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
