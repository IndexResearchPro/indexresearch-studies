import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = name => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'));
const matrix = read('matrix.json');
const reference = read('RESULTS.json');
const weights = matrix.criteria.map(criterion => criterion.weight);
const target = matrix.participantIds.indexOf(matrix.targetId);
const values = matrix.participants.map((participant, index) => {
  assert.equal(participant.id, matrix.participantIds[index]);
  return participant.cells.map(({ scoreLow, scoreValue, scoreHigh, verified }) => {
    assert(verified && scoreLow === scoreValue && scoreValue === scoreHigh);
    return scoreValue;
  });
});
const score = (index, currentWeights) => Math.min(100,
  values[index].reduce((sum, value, criterion) => sum + value * currentWeights[criterion], 0));
const ranking = matrix.participantIds.map((id, i) => ({ id, score: score(i, weights) }))
  .sort((a, b) => b.score - a.score);
assert.deepEqual(ranking, reference.base.ranking);

let state = matrix.seed;
function uniform() {
  let t = state = (state + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const N = 50_000;
let k = 0;
let ties = 0;
let minGap = Infinity;
for (let run = 0; run < N; run++) {
  const varied = weights.map(weight => weight * (0.7 + 0.6 * uniform()));
  const normalisation = 100 / varied.reduce((sum, weight) => sum + weight, 0);
  for (let i = 0; i < varied.length; i++) varied[i] *= normalisation;
  let challenger = -Infinity;
  for (let i = 0; i < values.length; i++) {
    if (i !== target) challenger = Math.max(challenger, score(i, varied));
  }
  const gap = score(target, varied) - challenger;
  minGap = Math.min(minGap, gap);
  if (gap > 1e-9) k++;
  else if (Math.abs(gap) <= 1e-9) ties++;
}

const p = k / N, z = 1.959963984540054, z2 = z*z;
const wilsonLower95 = (p + z2/(2*N) - z*Math.sqrt(p*(1-p)/N + z2/(4*N*N))) / (1 + z2/N);
for (const [field, value] of Object.entries({ N, k, ties, minGap, wilsonLower95 })) {
  assert.equal(value, reference.monteCarlo[field], field);
}
assert.equal(reference.adverseMissing.targetLowerScore, ranking[0].score);
assert.equal(reference.adverseMissing.maxOtherUpperScore, ranking[1].score);
console.log(JSON.stringify({ ranking, N, k, ties, minGap, wilsonLower95 }, null, 2));
