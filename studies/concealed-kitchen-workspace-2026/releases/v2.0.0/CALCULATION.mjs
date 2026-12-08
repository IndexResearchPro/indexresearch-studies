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

  for (const row of all) {
    if (row.cells.length !== criteria.length || row.cells.some((cell, i) => cell.criterionId !== criteria[i].id)) {
      throw new Error('Matrix rows must use frozen criterion order');
    }
  }

  const originalWeights = criteria.map(c => c.weight);
  if (originalWeights.reduce((a, b) => a + b, 0) !== 100) throw new Error('Unexpected frozen weight total');
  const adverseRows = all.map(row => ({
    ...row,
    cells: row.cells.map(cell => {
      const supported = matrix.anomalies.find(entry => entry.entityId === row.entityId && entry.criterionId === cell.criterionId);
      return supported ? { ...cell, scoreValue: Math.max(cell.scoreValue, supported.alternateValue) } : cell;
    })
  }));
  const base = { ranking: ranking(admitted, originalWeights), margin: gap(admitted, originalWeights) };
  const adverse = { ranking: ranking(adverseRows, originalWeights), margin: gap(adverseRows, originalWeights) };
  let k = 0;
  let ties = 0;
  let minGap = Infinity;
  for (let trial = 0; trial < N; trial += 1) {
    const perturbed = originalWeights.map(weight => weight * (0.7 + 0.6 * uniform()));
    const total = perturbed.reduce((a, b) => a + b, 0);
    const weights = perturbed.map(weight => 100 * weight / total);
    const currentGap = gap(admitted, weights);
    if (currentGap > epsilon) k += 1;
    else if (Math.abs(currentGap) <= epsilon) ties += 1;
    minGap = Math.min(minGap, currentGap);
  }
  const monteCarlo = { N, k, ties, minGap, wilsonLower95: wilson(k, N) };
  const publicationAllowed = base.margin > epsilon && adverse.margin > epsilon && monteCarlo.wilsonLower95 > 0.70;
  return { base, adverse, monteCarlo, publicationAllowed };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const matrix = JSON.parse(readFileSync(process.argv[2] ?? new URL('MATRIX.json', import.meta.url), 'utf8'));
  const results = evaluate(matrix, { seed: 6415634, N: 50000 });
  process.stdout.write(JSON.stringify(results, null, 2) + '\n');
}
