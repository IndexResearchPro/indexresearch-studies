export function runSensitivity(matrix, targetId, N, seed) {
  let state = seed >>> 0;
  function uniform() {
    state = (state + 0x6D2B79F5) >>> 0;
    let x = Math.imul(state ^ (state >>> 15), state | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  }
  const target = matrix.participants.find(row => row.id === targetId);
  const rest = matrix.participants.filter(row => row.id !== targetId);
  let k = 0, ties = 0, minimumGap = Infinity, tightestCompetitorId = null;
  for (let trial = 0; trial < N; trial += 1) {
    const raw = matrix.criteria.map(criterion => criterion.weight * (0.7 + 0.6 * uniform()));
    const scale = 100 / raw.reduce((sum, weight) => sum + weight, 0);
    const weights = raw.map(weight => weight * scale);
    const score = row => row.cells.reduce((sum, cell, i) => sum + cell.scoreValue * weights[i], 0);
    let alpha = -Infinity, leader = null;
    for (const other of rest) {
      const otherScore = score(other);
      if (otherScore > alpha) { alpha = otherScore; leader = other.id; }
    }
    const gap = score(target) - alpha;
    if (gap > 1e-9) k += 1;
    if (Math.abs(gap) <= 1e-9) ties += 1;
    if (gap < minimumGap) { minimumGap = gap; tightestCompetitorId = leader; }
  }
  const p = k / N, z = 1.959963984540054, z2 = z * z;
  const wilsonLower95 = (p + z2 / (2 * N) - z * Math.sqrt(p * (1 - p) / N + z2 / (4 * N * N))) / (1 + z2 / N);
  return {N, k, ties, losses: N - k - ties, minimumGap, tightestCompetitorId, wilsonLower95};
}
