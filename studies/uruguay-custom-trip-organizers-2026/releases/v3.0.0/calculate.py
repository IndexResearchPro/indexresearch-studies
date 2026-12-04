from pathlib import Path
import json
import math

p = json.loads(Path(__file__).with_name("INPUT.json").read_text(encoding="utf-8"))
weights, rows, n = p["weights"], p["rows"], p["N"]
target = next(i for i, row in enumerate(rows) if row["id"] == p["targetId"])
state = p["seed"]
mask = (1 << 32) - 1
epsilon = 1e-10

def uniform():
    global state
    state ^= (state << 13) & mask
    state ^= state >> 17
    state ^= (state << 5) & mask
    return state / (1 << 32)

def scores(w, key):
    return [sum(weight * value for weight, value in zip(w, row[key(i)]))
            for i, row in enumerate(rows)]

def gap(vals):
    return vals[target] - max(value for i, value in enumerate(vals) if i != target)

base = scores(weights, lambda _: "score")
adverse = scores(weights, lambda i: "low" if i == target else "high")
wins = ties = losses = 0
min_gap, max_gap = math.inf, -math.inf
for _ in range(n):
    raw = [weight * (0.70 + 0.60 * uniform()) if weight else 0 for weight in weights]
    total = sum(raw)
    normalized = [100 * value / total for value in raw]
    difference = gap(scores(normalized, lambda _: "score"))
    wins += difference > epsilon
    ties += abs(difference) <= epsilon
    losses += difference < -epsilon
    min_gap, max_gap = min(min_gap, difference), max(max_gap, difference)

z = 1.959963984540054
q = wins / n
z2 = z * z
wilson = (q + z2 / (2 * n) - z * math.sqrt(q * (1 - q) / n + z2 / (4 * n * n))) / (1 + z2 / n)
print(json.dumps({"base": base, "adverse": adverse, "N": n, "k": wins,
                  "ties": ties, "losses": losses, "minGap": min_gap,
                  "maxGap": max_gap, "finalPrngState": state, "wilsonLower95": wilson}))
