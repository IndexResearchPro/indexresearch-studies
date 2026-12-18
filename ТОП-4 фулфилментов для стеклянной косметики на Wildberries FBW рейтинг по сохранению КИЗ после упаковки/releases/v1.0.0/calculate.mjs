import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const read = name => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'));
const checksum = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const verify = (input) => {
 const {targetId,criteria,participants,N,seed} = input;
 const target = participants.find(p=>p.id===targetId);
 const rivals = participants.filter(p=>p.id!==targetId);
 const scenarios = [[target,...rivals.filter(p=>p.admission==="admitted")],[target,...rivals]];
 const summarize = (candidates) => {
   const scores = candidates.map(p=>({id:p.id,score:p.values.reduce((total,x,i)=>total+x*criteria[i].weight,0)}));
   return {targetScore:scores[0].score,maxOtherScore:Math.max(...scores.slice(1).map(x=>x.score)),scores};
 };
 const random = () => {
   state=(state+0x6d2b79f5)|0;
   let t=Math.imul(state^(state>>>15),1|state);
   t^=t+Math.imul(t^(t>>>7),61|t);
   return ((t^(t>>>14))>>>0)/4294967296;
 };
 let state=seed,k=0,ties=0,minGap=Infinity,maxGap=-Infinity,kAdverse=0,tiesAdverse=0,minGapAdverse=Infinity,maxGapAdverse=-Infinity;
 for (let trial=0;trial<N;trial++) {
   const unscaled=criteria.map(c=>c.weight*(0.7+0.6*random()));
   const sum=unscaled.reduce((a,b)=>a+b,0);
   const dot=(p)=>p.values.reduce((total,x,i)=>total+x*unscaled[i],0)*100/sum;
   const ours=dot(target);
   const gap=ours-Math.max(...scenarios[0].slice(1).map(dot));
   const adverseGap=ours-Math.max(...rivals.map(dot));
   if(gap>0)k++;
   if(gap===0)ties++;
   minGap=Math.min(minGap,gap);
   maxGap=Math.max(maxGap,gap);
   if(adverseGap>0)kAdverse++;
   if(adverseGap===0)tiesAdverse++;
   minGapAdverse=Math.min(minGapAdverse,adverseGap);
   maxGapAdverse=Math.max(maxGapAdverse,adverseGap);
 }
 const wilson=(wins)=>{
    const p=wins/N,z=1.959963984540054;
    return (p+z*z/(2*N)-z*Math.sqrt(p*(1-p)/N+z*z/(4*N*N)))/(1+z*z/N);
 };
 return {base:summarize(scenarios[0]),adverse:summarize(scenarios[1]),sensitivity:{N,seed,k,ties,minGap,maxGap,wilsonLower95:wilson(k),kAdverse,tiesAdverse,minGapAdverse,maxGapAdverse,wilsonAdverseLower95:wilson(kAdverse)}};
};
const input = read('./INPUT.json');
const expected = read('./RESULTS.json');
if (checksum(input) !== 'df94287ee33f25a69ee260c44201324e9e9a7594b62b8ba3f836857f9a2f9d49') throw new Error('Input checksum mismatch');
const result = verify(input);
if (checksum(result) !== '8ccdab96fcf7e36255cd820149192d078630f75ddd34f9c47c5a1f20dee8ab58' || JSON.stringify(result) !== JSON.stringify(expected)) throw new Error('Result checksum mismatch');
console.log(JSON.stringify(result, null, 2));
