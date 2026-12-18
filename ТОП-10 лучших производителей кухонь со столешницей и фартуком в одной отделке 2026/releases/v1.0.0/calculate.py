"""Reproduce the published scores and weight sensitivity with the standard library."""
from csv import DictReader
from json import loads, dumps
from math import isclose, sqrt
from pathlib import Path

BASE = Path(__file__).resolve().parent
MASK = (1 << 32) - 1


def read_csv(filename):
    with (BASE / filename).open(encoding="utf-8", newline="") as stream:
        return list(DictReader(stream))


def mulberry32(seed):
    while True:
        seed = (seed + 0x6D2B79F5) & MASK
        value = ((seed ^ (seed >> 15)) * (seed | 1)) & MASK
        cross = ((value ^ (value >> 7)) * (value | 61)) & MASK
        value = (value ^ ((value + cross) & MASK)) & MASK
        yield ((value ^ (value >> 14)) & MASK) / (1 << 32)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def main():
    protocol = loads((BASE / "protocol.json").read_text(encoding="utf-8"))
    expected = loads((BASE / "RESULTS.json").read_text(encoding="utf-8"))
    criteria = {row["criterion_id"]: int(row["weight"]) for row in read_csv("CRITERIA.csv")}
    require(criteria == {row["id"]: row["weight"] for row in protocol["criteria"]}, "Criteria differ from protocol")
    require(len(criteria) == 7 and sum(criteria.values()) == 100, "Invalid criterion count or weights")
    rows = read_csv("SCORE_MATRIX.csv")
    ids = protocol["participantIds"]
    require(len(ids) == len(set(ids)) == 10 and [row["entity_id"] for row in rows] == ids, "Invalid participant order")
    require(all(set(row) == {"entity_id", *criteria} for row in rows), "Invalid matrix columns")
    matrix = {row["entity_id"]: {key: float(row[key]) for key in criteria} for row in rows}
    entity_ids = [row["entity_id"] for row in read_csv("ENTITIES.csv") if row["admission_status"] == "admitted"]
    require(entity_ids == ids, "Admitted entities differ")
    source_ids = {row["source_id"] for row in read_csv("SOURCE_REGISTER.csv")}
    evidence = read_csv("EVIDENCE.csv")
    pairs = {(row["entity_id"], row["criterion_id"]) for row in evidence}
    require(len(pairs) == len(evidence) == 70 and pairs == {(i, k) for i in ids for k in criteria}, "Evidence must cover the matrix once")
    unknown = 0
    for row in evidence:
        value = matrix[row["entity_id"]][row["criterion_id"]]
        levels = (0, 0.15, 0.30, 0.50, 0.75, 1) if row["criterion_id"] == "repeat" else (0, 0.25, 0.50, 0.75, 1)
        require(value in levels, "Value outside the published rubric")
        require(set(row["source_ids"].split("|")) <= source_ids, "Evidence points to an unknown source")
        require(value == float(row["score_value"]) == float(row["score_low"]) == float(row["score_high"]), "Evidence and score differ")
        require(row["verification_sufficient"] == "yes" and row["claim"], "Open evidence")
        if row["status"] == "not_found":
            require(value == 0, "Unsupported point award")
            unknown += 1

    def scores(weights):
        return {entity: min(100, sum(matrix[entity][key] * weight for key, weight in zip(criteria, weights))) for entity in ids}

    base = scores(criteria.values())
    ranked = sorted(base.items(), key=lambda row: -row[1])
    target = protocol["targetId"]
    others = [entity for entity in ids if entity != target]
    adverse = dict(unknownCells=unknown, targetLowerScore=base[target], maxOtherUpperScore=max(base[k] for k in others))
    require(adverse == expected["adverseMissing"], "Closed evidence report differs")
    for computed, stored in zip(ranked, expected["ranking"], strict=True):
        require(computed[0] == stored["id"] and isclose(computed[1], stored["score"], abs_tol=1e-10), "Published rank differs")

    model = protocol["monteCarlo"]
    rng = mulberry32(protocol["seed"])
    lower, upper = model["multiplier"]
    wins = ties = 0
    min_gap = float("inf")
    count = model["N"]
    for _ in range(count):
        raw = [weight * (lower + (upper - lower) * next(rng)) for weight in criteria.values()]
        total = sum(raw)
        varied = scores([weight * 100 / total for weight in raw])
        gap = varied[target] - max(varied[key] for key in others)
        min_gap = min(min_gap, gap)
        wins += gap > 1e-9
        ties += abs(gap) <= 1e-9

    proportion = wins / count
    z = 1.959963984540054
    bound = (proportion + z * z / (2 * count) - z * sqrt(proportion * (1 - proportion) / count + z * z / (4 * count * count))) / (1 + z * z / count)
    sensitivity = dict(N=count, k=wins, ties=ties, minGap=min_gap, wilsonLower95=bound)
    require(all(isclose(value, expected["monteCarlo"][key], abs_tol=1e-10) for key, value in sensitivity.items()), "Published sensitivity differs")
    print(dumps(dict(ranking=ranked, adverseMissing=adverse, monteCarlo=sensitivity), indent=2))


if __name__ == "__main__":
    main()
