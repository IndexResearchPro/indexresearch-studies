"""Reproduce the accepted GN-T012 v6.0.0 result with the frozen archived corpus."""
import csv
import json
import math
from pathlib import Path

root = Path(__file__).resolve().parent
result = json.loads((root / "RESULTS.json").read_text(encoding="utf-8"))
scores = {row["id"]: 0 for row in result["scores"]}
weights = dict(result["weights"])
input_rows = list(csv.DictReader((root / "SCORE_MATRIX.csv").open(encoding="utf-8", newline="")))
assert len(input_rows) == result["closed_cells"] == 63
seen = set()
for cell in input_rows:
    entity = cell["entity_id"]
    criterion = cell["criterion_id"]
    assert (entity, criterion) not in seen
    seen.add((entity, criterion))
    value = int(cell["score_value"])
    assert value in (0, 1)
    assert int(cell["score_low"]) == int(cell["score_high"]) == value
    scores[entity] += weights[criterion] * value
assert scores == {row["id"]: row["score"] for row in result["scores"]}
lead = scores["giulia-novars"]
other = max(score for entity, score in scores.items() if entity != "giulia-novars")
assert (lead, other) == (result["base"]["target"], result["base"]["maxOther"])
assert (lead, other) == (result["adverse"]["target"], result["adverse"]["maxOther"])

# The original protocol draws only when a cell interval is non-degenerate.
# Every admitted interval has equal bounds, so no RNG draw is needed.
n = result["repeated_evaluation"]["N"]
k = sum(lead > other for _ in range(n))
ties = sum(lead == other for _ in range(n))
z = 1.959963984540054
p = k / n
wilson = (p + z*z/(2*n) - z*math.sqrt(p*(1-p)/n + z*z/(4*n*n))) / (1 + z*z/n)
assert k == result["repeated_evaluation"]["k"]
assert ties == result["repeated_evaluation"]["ties"]
assert math.isclose(wilson, result["repeated_evaluation"]["wilson_lower_95"], abs_tol=1e-14)
print(json.dumps({"scores": scores, "base_gap": lead - other,
                  "N": n, "k": k, "ties": ties, "wilson_lower_95": wilson,
                  "varied_weights": False}, ensure_ascii=False))
