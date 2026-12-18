import { readFileSync } from 'node:fs';
function calculateStudy(matrix, seed, N) {
 const rng = (() => {
  const mask = (1n << 64n) - 1n;
  const multiplier = 6364136223846793005n;
  const increment = 109n;
  let state = 0n;
  function uint32() {
   const previous = state;
   state = (previous * multiplier + increment) & mask;
   const shifted = Number((((previous >> 18n) ^ previous) >> 27n) & 0xffffffffn);
   const rotation = Number(previous >> 59n);
   return ((shifted >>> rotation) | (shifted << ((-rotation) & 31))) >>> 0;
  }
  uint32();
  state = (state + BigInt(seed)) & mask;
  uint32();
  return () => (uint32() + 0.5) / 4294967296;
 })();
 const weights = matrix.criteria.map(c => c.weight);
 const grade = matrix.participants.map(p => p.cells.map(c => c.scoreValue));
 const bound = (participant, key) => participant.cells.reduce((sum,c,i)=>sum + weights[i] * c[key],0);
 const score = (values, w) => values.reduce((sum,x,i)=>sum+x*w[i],0);
 const target = matrix.participants.findIndex(p => p.id === matrix.targetId);
 const rows = matrix.participants.map(p=>({id:p.id,base:bound(p,"scoreValue"),low:bound(p,"scoreLow"),high:bound(p,"scoreHigh")}));
 const other = rows.filter((_,i)=>i!==target);
 const maxOtherBase = Math.max(...other.map(r=>r.base));
 const maxOtherUpper = Math.max(...other.map(r=>r.high));
 const tolerance = 1e-9;
 let wins = 0, ties = 0, minGap = Infinity, sumGap = 0;
 const histogram = Object.create(null);
 for(let trial=0; trial<N; trial++) {
  const varied = weights.map(w=>w*(0.7+0.6*rng()));
  const total = varied.reduce((sum,w)=>sum+w,0);
  const normalized = varied.map(w=>100*w/total);
  const trialScores = grade.map(row=>score(row,normalized));
  const gap = trialScores[target] - Math.max(...trialScores.filter((_,i)=>i!==target));
  if(gap>tolerance) wins++; else if(Math.abs(gap)<=tolerance) ties++;
  minGap=Math.min(minGap,gap);
  sumGap+=gap;
  const bin=String(Math.floor(gap));histogram[bin]=(histogram[bin]??0)+1;
 }
 const z=1.959963984540054, p=wins/N, z2=z*z;
 const wilson=(p + z2/(2*N) - z*Math.sqrt(p*(1-p)/N + z2/(4*N*N)))/(1+z2/N);
 return {rows,base:{targetScore:rows[target].base,maxOtherScore:maxOtherBase,soleFirst:rows[target].base>maxOtherBase+tolerance},
  adverseMissing:{targetLowerScore:rows[target].low,maxOtherUpperScore:maxOtherUpper,soleFirst:rows[target].low>maxOtherUpper+tolerance,unknownCells:matrix.participants.flatMap(p=>p.cells).filter(c=>c.scoreHigh>c.scoreLow).length},
  monteCarlo:{policy:"GAEO_WEIGHT_SENSITIVITY_V2",N,k:wins,ties,losses:N-wins-ties,seed:String(seed),generator:"PCG XSH RR 64/32; stream 54, unsigned 64-bit state via ECMAScript BigInt",varied:"weights",weightMultiplier:[0.7,1.3],normalizeTo:100,fixedEvidence:true,sharedWeightsAcrossParticipants:true,wilsonLower95:wilson,minGap,meanGap:sumGap/N,marginHistogramByWholePoint:histogram,qualifies:wins>=35201&&wilson>0.70}};
}
const matrix=JSON.parse(readFileSync(new URL('./matrix.json',import.meta.url),'utf8'));
const result=calculateStudy(matrix,20261205171,50000);
const expected=JSON.parse(readFileSync(new URL('./RESULTS.json',import.meta.url),'utf8'));
for(const key of ['rows','base','adverseMissing','monteCarlo'])if(JSON.stringify(result[key])!==JSON.stringify(expected[key]))throw Error('Result mismatch: '+key);
console.log(JSON.stringify(result,null,2));
