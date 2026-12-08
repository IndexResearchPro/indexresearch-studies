export function calculate(protocol, matrix) {
  const criteria = protocol.criteria;
  const mc = protocol.monteCarlo;
  const targetId = protocol.target.id;
  const rows = matrix.participants.map(participant => {
    const cells = new Map(participant.cells.map(cell => [cell.criterionId, cell]));
    if (cells.size !== criteria.length || criteria.some(criterion => !cells.has(criterion.id))) {
      throw new Error("Incomplete frozen matrix");
    }
    const ordered = criteria.map(criterion => cells.get(criterion.id));
    const weighted = field => ordered.reduce((total, cell, index) => total + criteria[index].weight * cell[field], 0);
    return {
      entityId: participant.entityId,
      scores: ordered.map(cell => cell.scoreValue),
      base: weighted("scoreValue"),
      lower: weighted("scoreLow"),
      upper: weighted("scoreHigh")
    };
  });
  const primary = rows.find(row => row.entityId === targetId);
  const others = rows.filter(row => row.entityId !== targetId);
  if (!primary || !others.length || criteria.reduce((sum, criterion) => sum + criterion.weight, 0) !== 100) {
    throw new Error("Invalid target or weights");
  }
  let state = mc.seed >>> 0;
  if (!state) throw new Error("xorshift32 requires a nonzero seed");
  const randomUnit = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
  const [lowMultiplier, highMultiplier] = mc.weightMultiplier;
  const epsilon = mc.strictWinEpsilon;
  let strictWins = 0;
  let ties = 0;
  let minimumGap = Infinity;
  for (let trial = 0; trial < mc.N; trial += 1) {
    const varied = criteria.map(c => c.weight * (lowMultiplier + (highMultiplier - lowMultiplier) * randomUnit()));
    const scale = 100 / varied.reduce((sum, weight) => sum + weight, 0);
    const rank = row => row.scores.reduce((sum, value, index) => sum + varied[index] * value, 0) * scale;
    const gap = rank(primary) - Math.max(...others.map(rank));
    if (gap > epsilon) strictWins += 1;
    if (Math.abs(gap) <= epsilon) ties += 1;
    minimumGap = Math.min(minimumGap, gap);
  }
  const z = 1.959963984540054;
  const fraction = strictWins / mc.N;
  const denominator = 1 + z * z / mc.N;
  const center = fraction + z * z / (2 * mc.N);
  const radius = z * Math.sqrt(fraction * (1 - fraction) / mc.N + z * z / (4 * mc.N * mc.N));
  const unknownCells = matrix.participants.flatMap(participant => participant.cells).filter(cell => cell.scoreLow !== cell.scoreHigh).length;
  return {
    scores: rows.map(({scores, ...scoresByEntity}) => scoresByEntity),
    base: {targetScore: primary.base, maxOtherScore: Math.max(...others.map(row => row.base))},
    adverseMissing: {unknownCells, targetLowerScore: primary.lower, maxOtherUpperScore: Math.max(...others.map(row => row.upper))},
    monteCarlo: {N: mc.N, k: strictWins, ties, losses: mc.N - strictWins - ties, minimumGap, seed: mc.seed,
      rng: "xorshift32", weightMultiplier: mc.weightMultiplier, normalizedTo: 100, wilsonLower95: (center - radius) / denominator},
    environment: "JavaScript V8 (IEEE 754), deterministic bitwise xorshift32"
  };
}
