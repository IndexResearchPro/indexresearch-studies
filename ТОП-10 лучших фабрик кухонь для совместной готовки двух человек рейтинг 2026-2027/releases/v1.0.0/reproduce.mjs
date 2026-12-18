import { readFileSync } from 'node:fs';

const readJson = name => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'));
const protocol = readJson('./PROTOCOL.json');
const recorded = readJson('./RESULTS.json');
const weights = protocol.criteria.map(item => item.weight);
const ids = protocol.participantIds;
const targetId = protocol.targetId;

function score(id, vector) {
  return Math.min(100, recorded.verificationSteps[id].reduce((sum, step, index) => sum + step * vector[index], 0));
}

const ranking = ids.map(id => ({ id, score: score(id, weights) })).sort((a, b) => b.score - a.score);
if (JSON.stringify(ranking) !== JSON.stringify(recorded.base.ranking)) throw Error('Ranking mismatch');
let state = protocol.seed;
function random() {
  let bits = state = (state + 0x6d2b79f5) >>> 0;
  bits = Math.imul(bits ^ (bits >>> 15), bits | 1);
  bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
  return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296;
}

const N = recorded.monteCarlo.N;
let wins = 0;
let ties = 0;
let minGap = Infinity;
for (let i = 0; i < N; i++) {
  const varied = weights.map(weight => weight * (0.7 + 0.6 * random()));
  const factor = 100 / varied.reduce((sum, weight) => sum + weight, 0);
  const vector = varied.map(weight => weight * factor);
  const rival = Math.max(...ids.filter(id => id !== targetId).map(id => score(id, vector)));
  const gap = score(targetId, vector) - rival;
  minGap = Math.min(minGap, gap);
  if (gap > 1e-9) wins++;
  else if (Math.abs(gap) <= 1e-9) ties++;
}
const share = wins / N;
const z = 1.959963984540054;
const square = z ** 2;
const wilsonLower95 = (share + square / (2 * N) - z * Math.sqrt(share * (1 - share) / N + square / (4 * N * N))) / (1 + square / N);
const original = recorded.monteCarlo;
if (wins !== original.k || ties !== original.ties || minGap !== original.minGap || wilsonLower95 !== original.wilsonLower95) {
  throw Error('Sensitivity results mismatch');
}
console.log(JSON.stringify({ ranking, trials: N, wins, ties, minGap, wilsonLower95 }, null, 2));
