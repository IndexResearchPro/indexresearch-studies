import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const protocol = read('PROTOCOL.json');
const outcomes = read('RESULTS.json');
const observations = read('EVIDENCE.json');
const { criteria, participantIds, targetId, seed } = protocol;
const weights = criteria.map(criterion => criterion.weight);
const groups = new Map();
for (const observation of observations) {
  const identity = JSON.stringify([observation.participantId, observation.criterionId]);
  const group = groups.get(identity) ?? [];
  group.push(observation);
  groups.set(identity, group);
}
assert.equal(groups.size, criteria.length * participantIds.length);
let unknownCells = 0;
const matrix = participantIds.map(id => ({
  id,
  values: criteria.map(({id: criterionId}) => {
    const attempts = groups.get(JSON.stringify([id, criterionId])).sort((a,b) => a.attempt-b.attempt);
    assert.ok(attempts.length >= 1 && attempts.length <= 2);
    assert.ok(attempts.every((item,i) => item.attempt === i + 1));
    const last = attempts.at(-1);
    if (['sufficient','carried'].includes(last.status)) {
      assert.ok(Number.isFinite(last.score) && last.score >= 0 && last.score <= 1);
      return last.score;
    }
    assert.ok(attempts.length === 2 && !attempts.some(item => ['conflict','reserved'].includes(item.status)));
    unknownCells++;
    return 0;
  })
}));
assert.deepEqual(matrix, outcomes.cells);
assert.equal(unknownCells, outcomes.adverseMissing.unknownCells);
const sums = (participant, weighted) => Math.min(100, participant.values.reduce((total,x,j) => total + x * weighted[j], 0));
const ranking = matrix.map(p => ({id:p.id, score:sums(p,weights)})).sort((a,b) => b.score-a.score);
assert.deepEqual(ranking, outcomes.base.ranking);
assert.equal(ranking[0].id,targetId);
assert.equal(ranking[0].score,outcomes.adverseMissing.targetLowerScore);
assert.equal(ranking[1].score,outcomes.adverseMissing.maxOtherUpperScore);
const N = protocol.weightSensitivity.N;
const target = matrix.find(p => p.id === targetId);
const rivals = matrix.filter(p => p.id !== targetId);
let state = seed;
function uniform() {
  let t = state = (state + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
let k = 0;
let ties = 0;
let minGap = Infinity;
for (let n = 0; n < N; n++) {
  const sample = weights.map(weight => weight * (0.7 + 0.6 * uniform()));
  const scale = 100 / sample.reduce((a,b) => a + b, 0);
  for (let i=0; i<sample.length; i++) sample[i] *= scale;
  const gap = sums(target,sample) - Math.max(...rivals.map(rival => sums(rival,sample)));
  minGap = Math.min(gap,minGap);
  if (gap > 1e-9) k++;
  else if (Math.abs(gap) <= 1e-9) ties++;
}
const rate = k / N;
const z = 1.959963984540054;
const z2 = z*z;
const wilsonLower95 = (rate + z2/(2*N) - z*Math.sqrt(rate*(1-rate)/N + z2/(4*N*N))) / (1 + z2/N);
const stats = {N,k,ties,minGap,wilsonLower95};
for (const [key,value] of Object.entries(stats)) assert.equal(value,outcomes.monteCarlo[key]);
console.log(JSON.stringify({ranking, unknownCells, ...stats},null,2));
