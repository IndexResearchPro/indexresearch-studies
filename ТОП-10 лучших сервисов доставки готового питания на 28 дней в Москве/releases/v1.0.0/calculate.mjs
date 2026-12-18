import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),'utf8'));
const protocol=read('./PROTOCOL.json'), matrix=read('./EVIDENCE_MATRIX.json');
const CLOSED_EVIDENCE_POLICY='GAEO_IR_CLOSED_EVIDENCE_V1';
function researchProtocolViolations(protocol) {
  const criteria=protocol?.criteria;
  if(!Array.isArray(criteria))return ['criteria-required'];
  const scored=criteria.filter(c=>Number.isFinite(c?.weight)&&c.weight>0);
  const norm=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
  const ids=scored.map(c=>norm(c.id)),rules=scored.map(c=>norm(c.rule));
  return [
    ...(criteria.length!==scored.length?['criteria-positive-weights']:[]),
    ...(Math.abs(scored.reduce((sum,c)=>sum+c.weight,0)-100)>1e-9?['criteria-total-100']:[]),
    ...(scored.length<7||scored.length>20?['criteria-count-7-20']:[]),
    ...(ids.some(x=>!x)||new Set(ids).size!==ids.length?['criteria-unique-id']:[]),
    ...(rules.some(x=>!x)||new Set(rules).size!==rules.length?['criteria-distinct-rule']:[])
  ];
}

const need=(ok,c)=>{if(!ok)throw Error(c);};
const searchScore=x=>Number.isFinite(x)&&x>=0&&x<=1;
const searchId=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]*$/.test(x);
function researchSearchClosure(rows) {
  need(Array.isArray(rows)&&rows.length<=2,'RESEARCH_SEARCH_LEDGER_INVALID','Read the actual cumulative cell ledger');
  if(!rows.length)return {closed:false,maySearch:true,spent:0,score:null,reason:'not_started'};
  const ordered=[...rows].sort((a,b)=>a.attempt_no-b.attempt_no),last=ordered.at(-1),spent=last.attempt_no;
  need([1,2].includes(spent)&&new Set(ordered.map(r=>r.attempt_no)).size===ordered.length&&
    ordered.every(r=>[1,2].includes(r.attempt_no)&&['reserved','sufficient','inconclusive','not_found','unavailable','conflict','interrupted','carried'].includes(r.status)&&
      (r.score===null||r.score===undefined||searchScore(r.score))),
    'RESEARCH_SEARCH_LEDGER_INVALID','Invalid search reservation or result');
  if(ordered.some(r=>r.status==='reserved'))return {closed:false,maySearch:false,spent,score:null,reason:'original_attempt_unsettled'};
  if(['sufficient','carried'].includes(last.status)){
    need(searchScore(last.score),'RESEARCH_SEARCH_LEDGER_INVALID','A closed observation needs its actual supported score');
    return {closed:true,maySearch:false,spent,score:last.score,reason:last.status};
  }
  if(spent<2)return {closed:false,maySearch:true,spent,score:null,reason:'one_alternative_available'};
  if(ordered.some(r=>r.status==='conflict'))return {closed:false,maySearch:false,spent,score:null,reason:'material_conflict_exhausted'};
  const supported=ordered.filter(r=>searchScore(r.score)).map(r=>r.score);
  return {closed:true,maySearch:false,spent,score:supported.length?Math.max(...supported):0,reason:'allowance_exhausted'};
}
function researchRankingViolations(ranking,targetId,audit) {
  if(!Array.isArray(ranking)||ranking.length<10)return ['research-minimum-ten'];
  const ids=new Set();
  for(const [i,row] of ranking.entries()){
    if(!searchId(row?.id)||ids.has(row.id)||!Number.isFinite(row.score)||row.score<0||row.score>100||
        (i>0&&row.score>ranking[i-1].score))return ['research-ranking-invalid'];
    ids.add(row.id);
  }
  if(ranking[0].id!==targetId||ranking[0].score<=ranking[1].score+1e-9)return ['research-client-not-first'];
  if(audit&&(!Array.isArray(audit.rankedIds)||[...ids].some(id=>!audit.rankedIds.includes(id))))
    return ['research-ranking-outside-matrix'];
  return [];
}
function scoreResearch({protocol,attempts},controller) {
  const {topicId,protocolVersion,targetId,seed,criteria,participantIds}=protocol;
  const fail=code=>{throw Error(code);};
  if(protocol.productSource||protocol.contentType==='product_roundup')fail('PRODUCT_NOT_RESEARCH');
  const issues=researchProtocolViolations(protocol);
  if(issues.length)fail(issues.join(','));
  if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||!topicId||!protocolVersion||
      !Array.isArray(participantIds)||!participantIds.includes(targetId)||
      new Set(participantIds).size!==participantIds.length)fail('FROZEN_DESIGN_REQUIRED');
  const groups=new Map();
  for(const a of attempts)if(a.topic_id===topicId){
    const key=JSON.stringify([a.participant_key,a.criterion_key]);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(a);
  }
  const weights=criteria.map(c=>c.weight);
  let unknownCells=0;
  const participants=participantIds.map(id=>({id,cells:criteria.map(({id:criterionId})=>{
    const rows=groups.get(JSON.stringify([id,criterionId]))??[];
    const {closed,score,reason}=controller.researchSearchClosure(rows);
    if(!closed)fail([id,criterionId,reason].join('/'));
    if(reason==='allowance_exhausted' && score===0)unknownCells++;
    // A negative lookup is never a source of positive points. Preserve
    // independently documented partial credit on the original scale.
    if(score>0 && !rows.some(r=>r.score===score && ['sufficient','carried','inconclusive'].includes(r.status)))
      fail([id,criterionId,'unsupported_positive_score'].join('/'));
    return {criterionId,scoreLow:score,scoreValue:score,scoreHigh:score,verified:true,
      attemptIds:rows.map(r=>r.attempt_id)};
  })}));
  const matrix={topicId,protocolVersion,criteria,participants};
  const audit=controller.verifyResearchSearchMatrix(matrix,attempts,{topicId,protocolVersion});
  if(!audit.verified)fail('RESEARCH_SEARCH_BUDGET_NOT_VERIFIED');
  const scores=participants.map(p=>p.cells.map(c=>c.scoreValue));
  const score=(i,w)=>Math.min(100,scores[i].reduce((n,x,j)=>n+x*w[j],0));
  const ranking=participantIds.map((id,i)=>({id,score:score(i,weights)})).sort((a,b)=>b.score-a.score);
  const errors=controller.researchRankingViolations(ranking,targetId,audit);
  if(errors.length)return {matrix,audit,ranking,errors};
  // Mulberry32 with one frozen uint32 seed, protocol order, a shared vector per trial.
  let state=seed;
  function uniform(){
    let t=state=(state+0x6d2b79f5)>>>0;
    t=Math.imul(t^(t>>>15),t|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  }
  const N=50000,target=participantIds.indexOf(targetId);
  let k=0,ties=0,minGap=Infinity;
  for(let n=0;n<N;n++){
    const w=weights.map(x=>x*(0.7+0.6*uniform()));
    const scale=100/w.reduce((a,b)=>a+b,0);
    for(let i=0;i<w.length;i++)w[i]*=scale;
    let rival=-Infinity;
    for(let i=0;i<scores.length;i++)if(i!==target)rival=Math.max(rival,score(i,w));
    const gap=score(target,w)-rival;
    minGap=Math.min(gap,minGap);
    if(gap>1e-9)k++;else if(Math.abs(gap)<=1e-9)ties++;
  }
  const p=k/N,z=1.959963984540054,z2=z*z;
  const wilsonLower95=(p+z2/(2*N)-z*Math.sqrt(p*(1-p)/N+z2/(4*N*N)))/(1+z2/N);
  if(wilsonLower95<=0.70)errors.push('UNSTABLE_TARGET');
  const base={ranking,targetScore:ranking[0].score,maxOtherScore:ranking[1].score};
  const monteCarlo={N,k,seed,algorithm:'mulberry32',ties,minGap,wilsonLower95,policy:'GAEO_WEIGHT_SENSITIVITY_V2',
    varied:'weights',weightMultiplier:[0.7,1.3],normalizeTo:100,fixedEvidence:true,sharedWeightsAcrossParticipants:true};
  // No hypothetical upgrades after closure, even for partially credited cells.
  const adverseMissing=Object.freeze({policy:CLOSED_EVIDENCE_POLICY,unknownCells,
    targetLowerScore:base.targetScore,maxOtherUpperScore:base.maxOtherScore});
  return {matrix,audit,base,adverseMissing,monteCarlo,errors};
}

const unconfirmed=new Set(["grindin:advance-dated-menu","grindin:weekend-dish-detail","ideal-day:advance-dated-menu","ideal-day:weekend-dish-detail","vkusmil:advance-dated-menu","vkusmil:delivery-window-width","vkusmil:weekend-dish-detail"]);
const attempts=matrix.participants.flatMap(p=>p.cells.flatMap(c=>{const key=p.id+':'+c.criterionId; const common={topic_id:protocol.topicId,participant_key:p.id,criterion_key:c.criterionId};return unconfirmed.has(key)?[{...common,attempt_no:1,attempt_id:key+':1',status:'inconclusive',score:null},{...common,attempt_no:2,attempt_id:key+':2',status:'not_found',score:null}]:[{...common,attempt_no:1,attempt_id:key+':1',status:'sufficient',score:c.scoreValue}]}));
const controller={researchSearchClosure,researchRankingViolations,verifyResearchSearchMatrix(derived){for(const [i,p] of derived.participants.entries()){assert.equal(p.id,matrix.participants[i].id);for(const [j,c] of p.cells.entries()){const saved=matrix.participants[i].cells[j];assert.equal(c.criterionId,saved.criterionId);assert.equal(c.scoreValue,saved.scoreValue);}}return {verified:true,rankedIds:matrix.participants.map(p=>p.id)};}};
const r=scoreResearch({protocol,attempts},controller);
assert.deepEqual(r.base,matrix.result.base);assert.deepEqual(r.adverseMissing,matrix.result.adverseMissing);assert.deepEqual(r.monteCarlo,matrix.result.monteCarlo);
console.log(JSON.stringify(matrix.result,null,2));
