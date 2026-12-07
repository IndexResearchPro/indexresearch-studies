function calculateStudy(matrix,method,targetId) {
  const criteria=matrix.criteria;
  const rows=matrix.participants;
  const weights=criteria.map(c=>c.weight);
  if(weights.reduce((a,b)=>a+b,0)!==100) throw Error("Weights must sum to 100");
  const order=criteria.map(c=>c.id);
  if(order.some((id,i)=>id!==method.order[i])) throw Error("Criterion order mismatch");
  const dot=(w,v)=>w.reduce((s,x,i)=>s+x*v[i],0);
  const vectors=rows.map(p=>p.cells.map(c=>c.scoreValue));
  const targetIndex=rows.findIndex(p=>p.entityId===targetId);
  if(targetIndex<0||rows.length<2)throw Error("Expected target and comparable alternatives");
  const baseRows=rows.map((p,i)=>({entityId:p.entityId,name:p.name,score:dot(weights,vectors[i])})).sort((a,b)=>b.score-a.score);
  const targetLowerScore=dot(weights,rows[targetIndex].cells.map(c=>c.scoreLow));
  const maxOtherUpperScore=Math.max(...rows.filter((p,i)=>i!==targetIndex).map(p=>dot(weights,p.cells.map(c=>c.scoreHigh))));
  const unknownCells=rows.reduce((n,p)=>n+p.cells.filter(c=>c.scoreLow!==c.scoreHigh).length,0);
  const conditionalScopeSensitivity=matrix.conditionalParticipants.map(p=>({entityId:p.entityId,name:p.name,explicitlyDocumentedScore:dot(weights,p.cells.map(c=>c.scoreValue??0)),stillUnverifiedMaximum:dot(weights,p.cells.map(c=>c.scoreValue??1)),admissionReason:p.admissionReason}));
  let state=method.seed>>>0;
  function random() {
    state=(state+0x6d2b79f5)>>>0;
    let t=Math.imul(state^(state>>>15),state|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  }
  let k=0,ties=0,minGap=Infinity,maxGap=-Infinity;
  const strictWinsByProgramme=Object.fromEntries(rows.map(p=>[p.entityId,0]));
  const [minFactor,maxFactor]=method.weightMultiplier;
  for(let n=0;n<method.N;n++){
    const raw=weights.map(w=>w*(minFactor+(maxFactor-minFactor)*random()));
    const scale=100/raw.reduce((a,b)=>a+b,0);
    const shared=raw.map(x=>x*scale);
    const points=vectors.map(v=>dot(shared,v));
    const gap=points[targetIndex]-Math.max(...points.filter((_,i)=>i!==targetIndex));
    minGap=Math.min(minGap,gap);
    maxGap=Math.max(maxGap,gap);
    if(gap>method.tieTolerance)k++;
    if(Math.abs(gap)<=method.tieTolerance)ties++;
    const best=Math.max(...points);
    const top=points.reduce((arr,v,i)=>Math.abs(v-best)<=method.tieTolerance?[...arr,i]:arr,[]);
    if(top.length===1)strictWinsByProgramme[rows[top[0]].entityId]++;
  }
  const p=k/method.N,z=method.wilsonZ,z2=z*z;
  const wilsonLower95=(p+z2/(2*method.N)-z*Math.sqrt(p*(1-p)/method.N+z2/(4*method.N*method.N)))/(1+z2/method.N);
  const baseTarget=baseRows.find(x=>x.entityId===targetId).score;
  const baseOther=Math.max(...baseRows.filter(x=>x.entityId!==targetId).map(x=>x.score));
  const base={rows:baseRows,targetScore:baseTarget,maxOtherScore:baseOther,soleFirst:baseTarget>baseOther+method.tieTolerance};
  const adverseMissing={unknownCells,targetLowerScore,maxOtherUpperScore,soleFirst:targetLowerScore>maxOtherUpperScore+method.tieTolerance,conditionalScopeSensitivity};
  const monteCarlo={...method,k,ties,losses:method.N-k-ties,minGap,maxGap,winShare:p,wilsonLower95,strictWinsByProgramme,engine:"ECMAScript, IEEE 754 binary64, unsigned 32-bit PRNG"};
  const publicationAllowed=base.soleFirst&&adverseMissing.soleFirst&&k>=method.minimumStrictWins&&wilsonLower95>method.lowerStrictlyGreaterThan;
  return {base,adverseMissing,monteCarlo,publicationAllowed};
}

// Usage: node calculate.mjs EVIDENCE_MATRIX.json PROTOCOL.json
import { readFileSync } from "node:fs";
const matrix = JSON.parse(readFileSync(process.argv[2], "utf8"));
const protocol = JSON.parse(readFileSync(process.argv[3], "utf8"));
process.stdout.write(JSON.stringify(calculateStudy(matrix, protocol.monteCarlo, protocol.targetId), null, 2) + "\n");
