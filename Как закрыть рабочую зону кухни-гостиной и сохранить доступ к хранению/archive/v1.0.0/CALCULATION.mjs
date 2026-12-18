import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function evaluate(matrix, options) {
  const criteria = matrix.criteria;
  const seed = options.seed >>> 0;
  const N = options.N;
  const epsilon = 1e-9;
  const all = matrix.participants;
  const admitted = all.filter(row => row.admission === 'admitted');
  let randomState = seed;

  function uniform() {
    randomState = (randomState + 0x6d2b79f5) >>> 0;
    let value = randomState;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  function weigh(row, weights) {
    return row.cells.reduce((sum, cell, i) => sum + cell.scoreValue * weights[i], 0);
  }

  function ranking(rows, weights) {
    return rows.map(row => ({ entityId: row.entityId, name: row.name, admission: row.admission, score: weigh(row, weights) }))
      .sort((a, b) => b.score - a.score || a.entityId.localeCompare(b.entityId, 'en'));
  }

  function gap(rows, weights) {
    const target = rows.find(row => row.entityId === matrix.targetId);
    return weigh(target, weights) - Math.max(...rows.filter(row => row !== target).map(row => weigh(row, weights)));
  }

  function wilson(k, n) {
    const z = 1.959963984540054;
    const p = k / n;
    return (p + z * z / (2 * n) - z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / (1 + z * z / n);
  }

  const originalWeights = criteria.map(c => c.weight);
  const results = [admitted, all].map(rows => ({ ranking: ranking(rows, originalWeights), margin: gap(rows, originalWeights), k: 0, ties: 0, minGap: Infinity }));
  for (let trial = 0; trial < N; trial += 1) {
    const perturbed = originalWeights.map(weight => weight * (0.7 + 0.6 * uniform()));
    const total = perturbed.reduce((a, b) => a + b, 0);
    const weights = perturbed.map(weight => 100 * weight / total);
    [admitted, all].forEach((rows, i) => {
      const currentGap = gap(rows, weights);
      if (currentGap > epsilon) results[i].k += 1;
      else if (Math.abs(currentGap) <= epsilon) results[i].ties += 1;
      results[i].minGap = Math.min(results[i].minGap, currentGap);
    });
  }

  for (const result of results) {
    result.N = N;
    result.wilsonLower95 = wilson(result.k, N);
  }

  const documentarySensitivity = ranking(all.map(row => ({
    ...row,
    cells: row.cells.map(cell => {
      const alternate = matrix.anomalies.find(entry => entry.entityId === row.entityId && entry.criterionId === cell.criterionId);
      return alternate ? { ...cell, scoreValue: alternate.alternateValue } : cell;
    })
  })), originalWeights);

  const publicationAllowed = results.every(r => r.margin > epsilon && r.wilsonLower95 > 0.70);
  return { base: results[0], adverse: results[1], documentarySensitivity, publicationAllowed };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const matrix = JSON.parse(readFileSync(process.argv[2] ?? new URL('MATRIX.json', import.meta.url), 'utf8'));
  const results = evaluate(matrix, { seed: 6415617, N: 50000 });
  process.stdout.write(JSON.stringify(results, null, 2) + '\n');
}
