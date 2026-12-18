import { readFileSync } from "node:fs";

function calculate(matrix, protocol) {
  const criteria = protocol.criteria;
  const order = criteria.map((c) => c.id);
  const weights = criteria.map((c) => c.weight);
  const weightMultiplier = [0.7, 1.3];
  const sample = matrix.participants.map((p) => ({
    ...p,
    low: order.map((id) => p.cells.find((c) => c.criterionId === id).scoreLow),
    high: order.map((id) => p.cells.find((c) => c.criterionId === id).scoreHigh),
    values: order.map((id) => p.cells.find((c) => c.criterionId === id).scoreValue),
  }));
  const target = sample.find((p) => p.entityId === protocol.targetId);
  const competitors = sample.filter((p) => p.entityId !== protocol.targetId);
  const admitted = competitors.filter((p) => p.admission === "admitted");
  const dot = (xs, ws) => xs.reduce((sum, x, i) => sum + x * ws[i], 0);
  const rank = (xs, field) => xs.map((p) => ({ id: p.entityId, entity: p.entity, score: dot(p[field], weights) }))
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id, "en"));
  const ranking = rank([target, ...admitted], "values").map((r, i, all) => ({ ...r, rank: i > 0 && r.score === all[i - 1].score ? all.findIndex((x) => x.score === r.score) + 1 : i + 1 }));
  const adverse = rank(competitors, "high");
  const baseMargin = dot(target.values, weights) - Math.max(...admitted.map((p) => dot(p.values, weights)));
  const adverseMargin = dot(target.low, weights) - adverse[0].score;
  const state0 = protocol.monteCarlo.seed >>> 0;
  let state = state0;
  const uniform = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let v = Math.imul(state ^ (state >>> 15), state | 1);
    v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
  const n = protocol.monteCarlo.N;
  function simulate() {
    let wins = 0, ties = 0, losses = 0, minGap = Infinity, winsIfAllConditionalEnter = 0, minGapIfAllConditionalEnter = Infinity;
    for (let trial = 0; trial < n; trial++) {
      const ws = weights.map((w) => w * (0.7 + 0.6 * uniform()));
      const total = ws.reduce((a, b) => a + b, 0);
      const normalized = ws.map((w) => 100 * w / total);
      const value = dot(target.values, normalized);
      const margin = value - Math.max(...admitted.map((p) => dot(p.values, normalized)));
      if (margin > 1e-9) wins++;
      else if (Math.abs(margin) <= 1e-9) ties++;
      else losses++;
      minGap = Math.min(minGap, margin);
      const sensitivityMargin = value - Math.max(...competitors.map((p) => dot(p.high, normalized)));
      if (sensitivityMargin > 1e-9) winsIfAllConditionalEnter++;
      minGapIfAllConditionalEnter = Math.min(minGapIfAllConditionalEnter, sensitivityMargin);
    }
    const p = wins / n, z = 1.959963984540054, z2 = z * z;
    const wilsonLower95 = (p + z2 / (2 * n) - z * Math.sqrt(p * (1 - p) / n + z2 / (4 * n * n))) / (1 + z2 / n);
    return { N: n, k: wins, ties, losses, minGap, wilsonLower95, winsIfAllConditionalEnter, minGapIfAllConditionalEnter,
      seed: state0, algorithm: "Mulberry32", varied: "weights", policy: "GAEO_WEIGHT_SENSITIVITY_V2", weightMultiplier,
      normalizeTo: 100, fixedEvidence: true, sharedWeightsAcrossParticipants: true, criteriaOrder: order };
  }
  const monteCarlo = simulate();
  return { ranking, adverse, baseMargin, adverseMargin, baseUniqueFirst: baseMargin > 1e-9, adverseUniqueFirst: adverseMargin > 1e-9,
    wilsonPass: monteCarlo.wilsonLower95 > 0.70, monteCarlo };
}

const readJson = (relativePath) => JSON.parse(readFileSync(new URL(relativePath, import.meta.url), "utf8"));
const matrix = readJson("./EVIDENCE_MATRIX.json");
const protocol = readJson("./PROTOCOL.json");
console.log(JSON.stringify(calculate(matrix, protocol), null, 2));
