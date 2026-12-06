"use strict";

function calculate(matrix,protocol){
  const criteria=protocol.criteria.map(c=>c.criterionId);
  const weights=protocol.criteria.map(c=>c.weight);
  if(weights.reduce((a,b)=>a+b,0)!==100)throw Error("Weights must sum to 100");
  const scores=matrix.participants.map(p=>({id:p.entityId,entity:p.entityName,rows:criteria.map(id=>{const c=p.cells.find(c=>c.criterionId===id);if(!c)throw Error("Missing criterion: "+id);return c;})}));
  const target=scores.find(p=>p.id===protocol.targetId);
  if(!target||scores.length<2)throw Error("Need target and comparable competitors");
  const epsilon=protocol.monteCarlo.strictWinEpsilon;
  const sum=(participant,vector,key)=>participant.rows.reduce((total,row,i)=>total+row[key]*vector[i],0);
  const close=(a,b)=>Math.abs(a-b)<=epsilon;
  const others=scores.filter(p=>p!==target);
  const base=scores.map(p=>({participantId:p.id,entity:p.entity,score:sum(p,weights,"scoreValue")})).sort((a,b)=>b.score-a.score||a.participantId.localeCompare(b.participantId,"en"));
  for(const [i,row] of base.entries())row.rank=i&&close(row.score,base[i-1].score)?base[i-1].rank:i+1;
  const adverse=scores.map(p=>({participantId:p.id,entity:p.entity,lower:sum(p,weights,"scoreLow"),upper:sum(p,weights,"scoreHigh")}));
  const contender=adverse.find(p=>p.participantId===target.id);
  const bestAdverse=Math.max(...adverse.filter(p=>p!==contender).map(p=>p.upper));
  const unknownCells=scores.flatMap(p=>p.rows).filter(c=>c.scoreLow!==c.scoreHigh).length;
  const N=protocol.monteCarlo.N,seed=protocol.monteCarlo.seed;
  let rng=seed>>>0;
  if(!rng||N!==50000)throw Error("Read the traced protocol seed and planned simulation count");
  function nextRandom(){
    rng^=rng<<13;
    rng^=rng>>>17;
    rng^=rng<<5;
    return (rng>>>0)/4294967296;
  }
  let wins=0,ties=0,losses=0,minGap=Infinity,maxGap=-Infinity;
  for(let i=0;i<N;i++){
    const raw=weights.map(w=>w*(0.7+0.6*nextRandom()));
    const scale=100/raw.reduce((a,b)=>a+b,0);
    const vector=raw.map(x=>x*scale);
    const other=Math.max(...others.map(p=>sum(p,vector,"scoreValue")));
    const gap=sum(target,vector,"scoreValue")-other;
    minGap=Math.min(minGap,gap);
    maxGap=Math.max(maxGap,gap);
    if(gap>epsilon)wins++;
    else if(gap<-epsilon)losses++;
    else ties++;
  }
  const z=1.959963984540054, z2=z*z, rate=wins/N;
  const lower=(rate+z2/(2*N)-z*Math.sqrt(rate*(1-rate)/N+z2/(4*N*N)))/(1+z2/N);
  const baseTarget=base.find(p=>p.participantId===target.id).score,baseRunner=Math.max(...base.filter(p=>p.participantId!==target.id).map(p=>p.score));
  return {base:{rows:base,targetScore:baseTarget,maxOtherScore:baseRunner,gap:baseTarget-baseRunner,soleFirst:baseTarget-baseRunner>epsilon},
    adverse:{rows:adverse,unknownCells,targetLowerScore:contender.lower,maxOtherUpperScore:bestAdverse,gap:contender.lower-bestAdverse,soleFirst:contender.lower-bestAdverse>epsilon},
    monteCarlo:{N,k:wins,seed,ties,losses,minGap,maxGap,winShare:rate,wilsonLower95:lower,policy:protocol.monteCarlo.policy,varied:"weights",weightMultiplier:protocol.monteCarlo.weightMultiplier,normalizeTo:100,fixedEvidence:true,sharedWeightsAcrossParticipants:true,criterionOrder:criteria},
    eligible:baseTarget-baseRunner>epsilon&&contender.lower-bestAdverse>epsilon&&wins>=protocol.monteCarlo.minimumStrictWins&&lower>protocol.monteCarlo.wilsonLowerMinExclusive};
}

const fs = require("node:fs");
const path = require("node:path");
const protocol = JSON.parse(fs.readFileSync(path.join(__dirname, "PROTOCOL.json"), "utf8"));
const matrix = JSON.parse(fs.readFileSync(path.join(__dirname, "matrix.json"), "utf8"));
process.stdout.write(JSON.stringify(calculate(matrix, protocol), null, 2) + "\n");
