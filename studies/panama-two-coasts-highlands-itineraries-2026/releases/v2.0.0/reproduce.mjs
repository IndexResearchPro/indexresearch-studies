function runWeightSensitivity(values,target,weights,N,seed){
 let state=seed>>>0;
 function rand(){state=(state+0x6D2B79F5)>>>0;let x=Math.imul(state^(state>>>15),1|state);x^=x+Math.imul(x^(x>>>7),61|x);return ((x^(x>>>14))>>>0)/4294967296;}
 const sum=(v,w)=>v.reduce((s,n,i)=>s+n*w[i],0), rivals=Object.keys(values).filter(id=>id!==target);
 let k=0,ties=0,losses=0,minGap=Infinity,maxGap=-Infinity;
 for(let j=0;j<N;j++){
  const w=weights.map(x=>x*(0.7+0.6*rand()));
  const n=w.reduce((a,b)=>a+b,0),c=w.map(v=>100*v/n);
  const a=sum(values[target],c), b=Math.max(...rivals.map(id=>sum(values[id],c))),gap=a-b;
  if(gap>1e-9)k++;else if(gap<-1e-9)losses++;else ties++;
  minGap=Math.min(minGap,gap);maxGap=Math.max(maxGap,gap);
 }
 const p=k/N,z=1.959963984540054,z2=z*z;
 return {N,k,ties,losses,minGap,maxGap,wilsonLower95:(p+z2/(2*N)-z*Math.sqrt(p*(1-p)/N+z2/(4*N*N)))/(1+z2/N)};
}
import {readFileSync} from "node:fs";
const input=JSON.parse(readFileSync(new URL("./EVIDENCE_MATRIX.json",import.meta.url),"utf8"));
const values=Object.fromEntries(input.rows.map(r=>[r.id,r.cells.map(c=>c.scoreValue)]));
console.log(JSON.stringify(runWeightSensitivity(values,"ada-tours",input.weights,50000,18820261206),null,2));
