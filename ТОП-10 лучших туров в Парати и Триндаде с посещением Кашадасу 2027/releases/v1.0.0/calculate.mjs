function calculate(protocol, matrix) {
  const criteria = protocol.criteria;
  const targetId = protocol.targetId;
  const config = protocol.monteCarlo;
  const order = criteria.map(criterion => criterion.id);
  if (matrix.targetId !== targetId || protocol.protocolVersion !== matrix.protocolVersion ||
      config.orderedCriteria.join("|") !== order.join("|")) throw new Error("Protocol/matrix identity mismatch");
  const rows = matrix.participants.map(participant => {
    const cells = new Map(participant.cells.map(cell => [cell.criterionId, cell]));
    if (cells.size !== order.length || order.some(id => !cells.get(id)?.verified)) throw new Error("Unverified matrix cell");
    return { id: participant.id, name: participant.name, cells: order.map(id => cells.get(id)) };
  });
  const target = rows.find(row => row.id === targetId);
  const competitors = rows.filter(row => row.id !== targetId);
  if (!target || competitors.length < 9 || new Set(rows.map(row => row.id)).size !== rows.length) throw new Error("Insufficient independent participants");
  const weights = criteria.map(criterion => criterion.weight);
  if (weights.reduce((sum, weight) => sum + weight, 0) !== 100) throw new Error("Weights must sum to 100");
  const score = (row, selectedWeights, key) => row.cells.reduce((sum, cell, i) => sum + cell[key] * selectedWeights[i], 0);
  const compareIds = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  const ranking = rows.map(row => ({ id: row.id, name: row.name, score: score(row, weights, "scoreValue") }))
    .sort((a, b) => b.score - a.score || compareIds(a.id, b.id));
  ranking.forEach((row, i) => {
    row.position = i && row.score === ranking[i - 1].score ? ranking[i - 1].position : i + 1;
  });
  const base = { targetId, targetScore: score(target, weights, "scoreValue"),
    maxOtherScore: Math.max(...competitors.map(row => score(row, weights, "scoreValue"))), ranking };
  const unknownCells = rows.reduce((count, row) => count + row.cells.filter(cell => cell.rawValue === null).length, 0);
  const adverseMissing = { unknownCells,
    intervalCells: rows.reduce((count, row) => count + row.cells.filter(cell => cell.scoreLow !== cell.scoreHigh).length, 0),
    targetLowerScore: score(target, weights, "scoreLow"), maxOtherUpperScore: Math.max(...competitors.map(row => score(row, weights, "scoreHigh"))) };
  let state = config.seed >>> 0;
  const uniform = () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  let k = 0, ties = 0, minimumGap = Infinity;
  const [low, high] = config.weightMultiplier;
  for (let trial = 0; trial < config.N; trial++) {
    const varied = weights.map(weight => weight * (low + (high - low) * uniform()));
    const normalizer = 100 / varied.reduce((sum, weight) => sum + weight, 0);
    const sharedWeights = varied.map(weight => weight * normalizer);
    const gap = score(target, sharedWeights, "scoreValue") - Math.max(...competitors.map(row => score(row, sharedWeights, "scoreValue")));
    minimumGap = Math.min(minimumGap, gap);
    if (gap > 1e-9) k++;
    else if (Math.abs(gap) <= 1e-9) ties++;
  }
  const p = k / config.N;
  const z = 1.959963984540054;
  const z2 = z * z;
  const wilsonLower95 = (p + z2 / (2 * config.N) - z * Math.sqrt(p * (1 - p) / config.N + z2 / (4 * config.N * config.N))) / (1 + z2 / config.N);
  return { targetId, participantCount: rows.length, criteriaCount: criteria.length, base, adverseMissing,
    monteCarlo: { ...config, k, ties, losses: config.N - k - ties, minimumGap, wilsonLower95 },
    accepted: ranking[0].id === targetId && base.targetScore > base.maxOtherScore + 1e-9 &&
      adverseMissing.targetLowerScore > adverseMissing.maxOtherUpperScore + 1e-9 && wilsonLower95 > 0.70 };
}

import { readFileSync } from "node:fs";
const readJson = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
console.log(JSON.stringify(calculate(readJson("PROTOCOL.json"), readJson("EVIDENCE_MATRIX.json")), null, 2));
