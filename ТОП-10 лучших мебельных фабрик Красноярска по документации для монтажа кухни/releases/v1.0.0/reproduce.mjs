import { readFileSync } from 'node:fs';
import { deepStrictEqual, ok } from 'node:assert/strict';

const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const protocol = read('PROTOCOL.json');
const matrix = read('EVIDENCE_MATRIX.json');
const expected = read('RESULTS.json');
const assumptions = read('ADVERSE_ASSUMPTIONS.json');
const { targetId, criteria, participantIds, seed } = protocol;
const weights = criteria.map((criterion) => criterion.weight);
deepStrictEqual(matrix.targetId, targetId);
deepStrictEqual(matrix.participants.map((participant) => participant.id), participantIds);
const scored = matrix.participants.map(({ id, cells }) => {
  deepStrictEqual(cells.map((cell) => cell.criterionId), criteria.map((criterion) => criterion.id));
  ok(cells.every((cell) => [0, 1].includes(cell.scoreValue)));
  return { id, scores: cells.map((cell) => cell.scoreValue) };
});
const score = (values, w) => Math.min(100, values.reduce((total, value, j) => total + value * w[j], 0));
const ranking = scored.map(({id,scores}) => ({id, score:score(scores, weights)})).sort((a,b) => b.score-a.score);
deepStrictEqual(ranking, expected.base.ranking);
const names = new Map(protocol.participants.map(({id,name}) => [id,name]));
const places = ranking.map(({id,score}) => ({id,name:names.get(id),rank:ranking.findIndex((other) => other.score===score)+1,score}));
deepStrictEqual(places, expected.base.places);

const uncertain = new Set(assumptions.risks.map((risk) => risk.participantId+'|'+risk.criterionId));
const bounds = scored.map(({id,scores}) => ({
  id,
  lower: score(scores, weights),
  upper: score(scores.map((value,j) => uncertain.has(id+'|'+criteria[j].id) ? 1 : value), weights),
}));
deepStrictEqual(bounds, expected.adverseMissing.bounds);
const leader = bounds.find(({id}) => id===targetId);
const maxOther = Math.max(...bounds.filter(({id}) => id!==targetId).map((other) => other.upper));
deepStrictEqual(leader.lower-maxOther, expected.adverseMissing.strictGap);

let state = seed;
function uniform() {
  let bits = state = (state + 0x6d2b79f5) >>> 0;
  bits = Math.imul(bits ^ (bits >>> 15), bits | 1);
  bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
  return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296;
}
const N = protocol.sensitivity.N;
const target = scored.find(({id}) => id===targetId);
const competitors = scored.filter(({id}) => id!==targetId);
let k = 0;
let ties = 0;
let minGap = Infinity;
for (let i=0; i<N; i++) {
  const varied = weights.map((weight) => weight * (0.7 + 0.6 * uniform()));
  const scale = 100 / varied.reduce((sum, weight) => sum + weight, 0);
  const w = varied.map((weight) => weight * scale);
  const gap = score(target.scores,w) - Math.max(...competitors.map((other) => score(other.scores,w)));
  minGap = Math.min(minGap,gap);
  if (gap > 1e-9) k++;
  else if (Math.abs(gap) <= 1e-9) ties++;
}
const rate = k / N;
const z = 1.959963984540054;
const z2 = z*z;
const wilsonLower95 = (rate+z2/(2*N)-z*Math.sqrt(rate*(1-rate)/N+z2/(4*N*N)))/(1+z2/N);
const simulation = {N,k,ties,minGap,wilsonLower95};
deepStrictEqual(simulation, Object.fromEntries(Object.keys(simulation).map((key)=>[key,expected.monteCarlo[key]])));
console.log(JSON.stringify({places, bounds, simulation}, null, 2));
