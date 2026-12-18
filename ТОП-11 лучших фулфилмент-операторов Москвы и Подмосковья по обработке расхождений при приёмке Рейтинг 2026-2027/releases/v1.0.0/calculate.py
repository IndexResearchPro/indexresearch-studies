#!/usr/bin/env python3
"""Reproduce the fixed documentary comparison and common-weight sensitivity."""
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MASK = 0xFFFFFFFF


def read(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def draw(state):
    state = (state + 0x6D2B79F5) & MASK
    t = ((state ^ (state >> 15)) * (state | 1)) & MASK
    t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & MASK)) & MASK
    return state, ((t ^ (t >> 14)) & MASK) / (1 << 32)


def totals(rows, weights):
    return [min(100, sum(value * weight for value, weight in zip(row, weights))) for row in rows]


def compare(protocol, matrix):
    ids = protocol["participantIds"]
    weights = [entry["weight"] for entry in protocol["criteria"]]
    criteria = [entry["id"] for entry in protocol["criteria"]]
    assert len(ids) >= 10 and len(set(ids)) == len(ids) and abs(sum(weights) - 100) < 1e-9
    assert matrix["targetId"] == protocol["targetId"]
    assert matrix["topicId"] == protocol["topicId"] and matrix["protocolVersion"] == protocol["protocolVersion"]
    assert [row["id"] for row in matrix["participants"]] == ids
    for row in matrix["participants"]:
        assert [cell["criterionId"] for cell in row["cells"]] == criteria
        assert all(cell["verified"] and 0 <= cell["scoreLow"] <= cell["scoreValue"] <= cell["scoreHigh"] <= 1 for cell in row["cells"])
    arrays = {
        field: [[cell[field] for cell in row["cells"]] for row in matrix["participants"]]
        for field in ("scoreValue", "scoreLow", "scoreHigh")
    }
    target = ids.index(protocol["targetId"])
    ranking = [{"id": name, "score": value} for name, value in zip(ids, totals(arrays["scoreValue"], weights))]
    ranking.sort(key=lambda slot: -slot["score"])
    adverse_lower = totals(arrays["scoreLow"], weights)[target]
    adverse_rival = max(value for i, value in enumerate(totals(arrays["scoreHigh"], weights)) if i != target)

    trials = 50_000
    wins = ties = 0
    state = protocol["seed"]
    min_gap = math.inf
    for _ in range(trials):
        variations = []
        for weight in weights:
            state, u = draw(state)
            variations.append(weight * (0.70 + 0.60 * u))
        scale = 100 / sum(variations)
        scores = totals(arrays["scoreValue"], [weight * scale for weight in variations])
        gap = scores[target] - max(value for i, value in enumerate(scores) if i != target)
        min_gap = min(gap, min_gap)
        if gap > 1e-9:
            wins += 1
        elif abs(gap) <= 1e-9:
            ties += 1

    p = wins / trials
    z = 1.959963984540054
    z2 = z * z
    lower95 = (p + z2 / (2 * trials) - z * math.sqrt(p * (1 - p) / trials + z2 / (4 * trials * trials))) / (1 + z2 / trials)
    return {
        "ranking": ranking,
        "targetLowerScore": adverse_lower,
        "maxOtherUpperScore": adverse_rival,
        "N": trials,
        "k": wins,
        "ties": ties,
        "minGap": min_gap,
        "wilsonLower95": lower95,
    }


if __name__ == "__main__":
    print(json.dumps(compare(read("protocol.json"), read("MATRIX.json")), ensure_ascii=False, indent=2))
