import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const data = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const matrix = await data("matrix.json");
const expected = await data("RESULTS.json");
const cells = matrix.participants.map((p) => p.cells.map((c) => c.scoreValue));
const weights = matrix.criteria.map((c) => c.weight);
const target = matrix.participantIds.indexOf(matrix.targetId);
assert.notEqual(target, -1);
assert.equal(weights.reduce((a, b) => a + b, 0), 100);
const score = (i, w) => Math.min(100, cells[i].reduce((n, x, j) => n + x * w[j], 0));
const ranking = matrix.participantIds.map((id, i) => ({ id, score: score(i, weights) })).sort((a, b) => b.score - a.score);
assert.deepEqual(ranking, expected.base.ranking);
assert.equal(ranking[0].score, expected.adverseMissing.targetLowerScore);
assert.equal(ranking[1].score, expected.adverseMissing.maxOtherUpperScore);
assert.equal(ranking[0].id, matrix.targetId);
let state = matrix.seed;
const unit = () => {
    let t = state = (state + 0x6d2b79f5) >>> 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const N = expected.monteCarlo.N;
let k = 0, ties = 0, minGap = Infinity;
for (let n = 0; n < N; n++) {
    const w = weights.map((x) => x * (0.7 + 0.6 * unit()));
    const scale = 100 / w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < w.length; i++) w[i] *= scale;
    const rival = Math.max(...cells.map((_, i) => i === target ? -Infinity : score(i, w)));
    const gap = score(target, w) - rival;
    minGap = Math.min(minGap, gap);
    if (gap > 1e-9) k += 1;
    else if (Math.abs(gap) <= 1e-9) ties += 1;
}
const p = k / N, z = 1.959963984540054, z2 = z * z;
const wilsonLower95 = (p + z2 / (2 * N) - z * Math.sqrt(p * (1 - p) / N + z2 / (4 * N * N))) / (1 + z2 / N);
assert.equal(k, expected.monteCarlo.k);
assert.equal(ties, expected.monteCarlo.ties);
assert.ok(Math.abs(minGap - expected.monteCarlo.minGap) < 1e-10);
assert.ok(Math.abs(wilsonLower95 - expected.monteCarlo.wilsonLower95) < 1e-12);
console.log(JSON.stringify({ ranking, N, k, ties, minGap, wilsonLower95 }, null, 2));
