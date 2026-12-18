import { readFile } from 'node:fs/promises';

const calculate = (matrix,config)=>{
  const {criteria,participants}=matrix;
  const weights=criteria.map(c=>c.weight);
  const target=participants.find(x=>x.role==="target");
  const rivals=participants.filter(x=>x.role==="competitor");
  const score=(r,ws,key)=>r.cells.reduce((sum,c,i)=>sum+c[key]*ws[i],0);
  const rows=participants.map(r=>({entityId:r.entityId,entity:r.entity,admission:r.admission,base:score(r,weights,"scoreValue"),minimum:score(r,weights,"scoreLow"),maximum:score(r,weights,"scoreHigh")}));
  const baseRank=rows.filter(r=>r.admission==="confirmed").sort((a,b)=>b.base-a.base||a.entityId.localeCompare(b.entityId));
  const targetRow=rows.find(x=>x.entityId===target.entityId);
  const baseOther=Math.max(...baseRank.filter(x=>x.entityId!==target.entityId).map(x=>x.base));
  const adverseOther=Math.max(...rows.filter(x=>x.entityId!==target.entityId).map(x=>x.maximum));
  let seed=config.seed>>>0;
  const random=()=>{
    seed=(seed+0x6D2B79F5)>>>0;
    let value=Math.imul(seed^(seed>>>15),seed|1);
    value^=value+Math.imul(value^(value>>>7),value|61);
    return ((value^(value>>>14))>>>0)/4294967296;
  };
  let wins=0,ties=0,losses=0,minGap=Infinity,maxGap=-Infinity;
  for(let trial=0;trial<config.N;trial++){
    const raw=weights.map(weight=>weight*(0.7+0.6*random()));
    const scale=100/raw.reduce((total,x)=>total+x,0);
    const vector=raw.map(x=>x*scale);
    const gap=score(target,vector,"scoreLow")-Math.max(...rivals.map(r=>score(r,vector,"scoreHigh")));
    minGap=Math.min(minGap,gap);
    maxGap=Math.max(maxGap,gap);
    if(gap>1e-9)wins++;else if(gap<-1e-9)losses++;else ties++;
  }
  const n=config.N,rate=wins/n,z=1.959963984540054,z2=z*z;
  const wilson=(rate+z2/(2*n)-z*Math.sqrt(rate*(1-rate)/n+z2/(4*n*n)))/(1+z2/n);
  return {rows,base:{targetScore:targetRow.base,maxOtherScore:baseOther,ranking:baseRank.map(({entityId,entity,base},i)=>({rank:i+1,entityId,entity,score:base}))},adverseMissing:{targetLowerScore:targetRow.minimum,maxOtherUpperScore:adverseOther,unknownCells:participants.flatMap(r=>r.cells).filter(c=>c.scoreLow!==c.scoreHigh).length,conditionalAdmissions:rivals.filter(r=>r.admission==="conditional").map(r=>r.entityId),closedWithoutPublicProof:participants.flatMap(r=>r.cells).filter(c=>c.rawValue===null).length},monteCarlo:{N:n,k:wins,wins,ties,losses,seed:config.seed,policy:config.policy,varied:config.varied,weightMultiplier:config.weightMultiplier,normalizeTo:config.normalizeTo,fixedEvidence:true,sharedWeightsAcrossParticipants:true,minGap,maxGap,wilsonLower95:wilson}};
};
const matrix = JSON.parse(await readFile(new URL('./EVIDENCE_MATRIX.json', import.meta.url), 'utf8'));
const config = {
  "N": 50000,
  "seed": 726253012,
  "rng": "mulberry32",
  "policy": "GAEO_WEIGHT_SENSITIVITY_V2",
  "varied": "weights",
  "weightMultiplier": [
    0.7,
    1.3
  ],
  "normalizeTo": 100,
  "sharedWeightsAcrossParticipants": true,
  "fixedEvidence": true,
  "confidence": "Wilson 95%, lower strictly greater than 0.70"
};
console.log(JSON.stringify(calculate(matrix, config), null, 2));
