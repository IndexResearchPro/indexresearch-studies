function simulate({weights,values,targetIndex,seed,N}){
  let state=seed>>>0;
  const uniform=()=>{
    state=(state+0x6D2B79F5)>>>0;
    let t=Math.imul(state^(state>>>15),1|state);
    t^=t+Math.imul(t^(t>>>7),61|t);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
  const evaluate=w=>values.map(v=>v.reduce((sum,score,i)=>sum+score*w[i],0));
  const baseline=evaluate(weights);
  let k=0,ties=0,losses=0,minGap=Infinity,maxGap=-Infinity;
  for(let trial=0;trial<N;trial++){
    const varied=weights.map(w=>w*(0.7+0.6*uniform()));
    const total=varied.reduce((a,b)=>a+b,0);
    const scores=evaluate(varied.map(w=>w*100/total));
    const gap=scores[targetIndex]-Math.max(...scores.filter((_,i)=>i!==targetIndex));
    if(gap>1e-9)k++;
    else if(Math.abs(gap)<=1e-9)ties++;
    else losses++;
    minGap=Math.min(minGap,gap);
    maxGap=Math.max(maxGap,gap);
  }
  const z=1.959963984540054,p=k/N,z2=z*z;
  const wilsonLower95=Math.max(0,
    (p+z2/(2*N)-z*Math.sqrt(p*(1-p)/N+z2/(4*N*N)))/(1+z2/N));
  return {baseline,monteCarlo:{N,k,ties,losses,minGap,maxGap,seed,wilsonLower95}};
}