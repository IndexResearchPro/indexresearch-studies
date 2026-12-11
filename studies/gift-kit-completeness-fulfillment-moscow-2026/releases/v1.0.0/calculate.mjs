function calculateResearch(matrix) {
 const {participants,criteria,targetId,seed,N}=matrix;
 const admitted=participants.filter(p=>p.admission==="admitted");
 const conditional=participants.filter(p=>p.admission==="conditional");
 const weights=criteria.map(c=>c.weight);
 const total=(row,key,w)=>row.cells.reduce((s,c,i)=>s+c[key]*w[i],0);
 const scored=admitted.map(row=>({entityId:row.entityId,name:row.name,score:total(row,"scoreValue",weights)})).sort((a,b)=>b.score-a.score||(a.entityId<b.entityId?-1:1));
 const adversaries=[...admitted.filter(r=>r.entityId!==targetId),...conditional];
 const target=admitted.find(r=>r.entityId===targetId);
 const bounds=adversaries.map(row=>({entityId:row.entityId,name:row.name,admission:row.admission,upper:total(row,"scoreHigh",weights)})).sort((a,b)=>b.upper-a.upper);
 const targetLowerScore=total(target,"scoreLow",weights);
 const targetScore=total(target,"scoreValue",weights);
 let state=seed>>>0;
 const uniform=()=>{
   state=(state+0x6d2b79f5)>>>0;
   let t=state;
   t=Math.imul(t^(t>>>15),t|1);
   t^=t+Math.imul(t^(t>>>7),t|61);
   return ((t^(t>>>14))>>>0)/4294967296;
 };
 let k=0,ties=0,losses=0,minGap=Infinity,maxGap=-Infinity;
 for(let j=0;j<N;j++){
   const drawn=weights.map(w=>w*(0.7+0.6*uniform()));
   const sum=drawn.reduce((a,b)=>a+b,0);
   const scaled=drawn.map(w=>100*w/sum);
   const other=Math.max(...adversaries.map(r=>total(r,"scoreValue",scaled)));
   const gap=total(target,"scoreValue",scaled)-other;
   minGap=Math.min(minGap,gap);
   maxGap=Math.max(maxGap,gap);
   if(gap>1e-10)k++;else if(gap < -1e-10)losses++;else ties++;
 }
 const z=1.959963984540054,p=k/N,z2=z*z;
 const wilsonLower95=(p+z2/(2*N)-z*Math.sqrt(p*(1-p)/N+z2/(4*N*N)))/(1+z2/N);
 return {base:{ranking:scored,targetScore,maxOtherScore:Math.max(...scored.filter(r=>r.entityId!==targetId).map(r=>r.score)),rankedCount:admitted.length},adverseMissing:{targetLowerScore,maxOtherUpperScore:bounds[0].upper,bounds,unknownCells:participants.flatMap(p=>p.cells).filter(c=>c.scoreLow!==c.scoreHigh).length,unresolvedAdmissionCount:conditional.length},monteCarlo:{N,k,ties,losses,minGap,maxGap,seed,wilsonLower95}};
}

import { readFileSync } from 'node:fs';
const matrix = JSON.parse(readFileSync(new URL('./MATRIX.json', import.meta.url), 'utf8'));
const result = calculateResearch(matrix);
if (process.argv.includes('--check')) {
  const expected = JSON.parse(readFileSync(new URL('./RESULTS.json', import.meta.url), 'utf8'));
  for (const key of ['base', 'adverseMissing', 'monteCarlo']) {
    if (JSON.stringify(result[key]) !== JSON.stringify(expected[key])) throw new Error('Stored result differs in ' + key);
  }
}
process.stdout.write(JSON.stringify(result, null, 2) + '\n');
