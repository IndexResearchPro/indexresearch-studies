import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { createHash } from 'node:crypto';

// Pure controller and scoring functions pinned to the study runtime 14eb5ea3ce8168622a19344250c86b7dbc19b72a.
const RESEARCH_SEARCH_BUDGET_POLICY = 'GAEO_IR_SEARCH_BUDGET_V1';
const searchId = x => typeof x === 'string' && /^[a-z0-9][a-z0-9._:-]{0,159}$/.test(x);
const searchScore = x => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 1;
const searchIdentity = (participant, criterion) => JSON.stringify([participant, criterion]);
const need = (condition, code, message) => { if (!condition) throw new Error(code + ': ' + message); };

/** Return a final documented score or the bounded reason no further search can
 * occur. Source-level access failure consumes an attempt. A true unresolved
 * contradiction never becomes a made-up zero. */
function researchSearchClosure(rows) {
  need(Array.isArray(rows)&&rows.length<=2,'RESEARCH_SEARCH_LEDGER_INVALID','Read the actual cumulative cell ledger');
  if(!rows.length)return {closed:false,maySearch:true,spent:0,score:null,reason:'not_started'};
  const ordered=[...rows].sort((a,b)=>a.attempt_no-b.attempt_no),last=ordered.at(-1),spent=last.attempt_no;
  need([1,2].includes(spent)&&new Set(ordered.map(r=>r.attempt_no)).size===ordered.length&&
    ordered.every(r=>[1,2].includes(r.attempt_no)&&['reserved','sufficient','inconclusive','not_found','unavailable','conflict','interrupted','carried'].includes(r.status)&&
      (r.score===null||r.score===undefined||
        (['sufficient','inconclusive','carried'].includes(r.status)&&searchScore(r.score)))),
    'RESEARCH_SEARCH_LEDGER_INVALID','Invalid search reservation or result');
  if(ordered.some(r=>r.status==='reserved'))return {closed:false,maySearch:false,spent,score:null,reason:'original_attempt_unsettled'};
  if(['sufficient','carried'].includes(last.status)){
    need(searchScore(last.score),'RESEARCH_SEARCH_LEDGER_INVALID','A closed observation needs its actual supported score');
    return {closed:true,maySearch:false,spent,score:last.score,reason:last.status};
  }
  if(spent<2)return {closed:false,maySearch:true,spent,score:null,reason:'one_alternative_available'};
  if(ordered.some(r=>r.status==='conflict'))return {closed:false,maySearch:false,spent,score:null,reason:'material_conflict_exhausted'};
  // After the second unsuccessful check, the missing public confirmation is
  // scored as zero. A partial rung remains positive only when the final row is
  // explicitly sufficient; an earlier inconclusive estimate cannot survive a
  // later not_found/unavailable/interrupted result.
  return {closed:true,maySearch:false,spent,score:0,reason:'allowance_exhausted'};
}
function searchMatrixCells(raw,{topicId,protocolVersion}={}) {
  const m=raw?.matrix??raw,participants=m?.participants??m?.rows;
  need(m&&m.topicId===topicId&&m.protocolVersion===protocolVersion&&Array.isArray(participants)&&participants.length>=2&&participants.length<=60,
    'RESEARCH_SEARCH_MATRIX_INVALID','Read the exact frozen-version numeric matrix, not a summary');
  const cells=new Map();
  for(const p of participants){
    const participant=p.entityId??p.id;
    need(searchId(participant)&&Array.isArray(p.cells)&&p.cells.length>0&&p.cells.length<=20,'RESEARCH_SEARCH_MATRIX_INVALID','Use exact stable participant and criterion IDs');
    for(const c of p.cells){
      need(searchId(c.criterionId)&&searchScore(c.scoreValue)&&searchScore(c.scoreLow)&&searchScore(c.scoreHigh)&&
        c.scoreLow<=c.scoreValue&&c.scoreValue<=c.scoreHigh,'RESEARCH_SEARCH_MATRIX_INVALID','Use numeric normalized frozen cell scores and bounds');
      const criterion=c.criterionId,key=searchIdentity(participant,criterion);
      need(!cells.has(key),'RESEARCH_SEARCH_MATRIX_INVALID','Each participant/criterion must occur exactly once');
      cells.set(key,{participant,criterion,cell:c});
    }
  }
  const criteria=m.criteria??raw?.criteria;
  if(Array.isArray(criteria)&&criteria.length){
    const ids=criteria.map(c=>c.id??c.criterionId);
    need(ids.every(searchId)&&new Set(ids).size===ids.length&&participants.every(p=>
      p.cells.length===ids.length&&p.cells.every(c=>ids.includes(c.criterionId))),
      'RESEARCH_SEARCH_MATRIX_INVALID','Keep the complete frozen criterion matrix');
  }
  return cells;
}
// The public table includes only scored entries. Screening candidates are not places.
function researchRankingViolations(ranking,targetId,audit) {
  if(!Array.isArray(ranking)||ranking.length<10)return ['research-minimum-ten'];
  if(ranking.length>10)return ['research-exactly-ten'];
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
function verifyResearchSearchMatrix(raw,rows,{topicId,protocolVersion}) {
  const cells=searchMatrixCells(raw,{topicId,protocolVersion}),groups=new Map();
  for(const r of rows){
    if(r.topic_id!==topicId)continue;
    const k=searchIdentity(r.participant_key,r.criterion_key);
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(r);
  }
  const issues=[];
  for(const [key,{participant,criterion,cell}] of cells){
    const closure=researchSearchClosure(groups.get(key)??[]);
    if(!closure.closed||cell.scoreLow!==cell.scoreHigh||Math.abs(cell.scoreValue-closure.score)>1e-9)
      issues.push({participant,criterion,reason:closure.closed?'matrix_score_or_bounds_mismatch':closure.reason,spent:closure.spent,expectedScore:closure.score});
  }
  const rankedIds=[...new Set([...cells.values()].map(c=>c.participant))].filter(id=>{
    const row=[...cells.values()].filter(c=>c.participant===id);
    return row.length>=7&&row.every(c=>c.cell.verified===true);
  });
  return {policy:RESEARCH_SEARCH_BUDGET_POLICY,topicId,protocolVersion,cellCount:cells.size,rankedIds,verified:issues.length===0,issues};
}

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

const CLOSED_EVIDENCE_POLICY='GAEO_IR_CLOSED_EVIDENCE_V1';
function verifyClosedEvidence({base,adverseMissing:a}={}) {
  return a?.policy===CLOSED_EVIDENCE_POLICY && Number.isSafeInteger(a.unknownCells) && a.unknownCells>=0 &&
    Number.isFinite(base?.targetScore) && Number.isFinite(base.maxOtherScore) &&
    a.targetLowerScore===base.targetScore && a.maxOtherUpperScore===base.maxOtherScore &&
    (a.adjustments===undefined || (Array.isArray(a.adjustments) && !a.adjustments.length));
}

// Build the matrix once, directly from closed D1 observations. Caller supplies
// the same controller functions used by acceptance. No network or state writes.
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

const file = name => readFileSync(new URL(name, import.meta.url));
const json = name => JSON.parse(file(name));
const declared = file('SHA256SUMS').toString('utf8').trim().split('\n');
for (const line of declared) {
  const match = /^([a-f0-9]{64})  ([a-z0-9_.-]+)$/i.exec(line);
  if (!match || createHash('sha256').update(file(match[2])).digest('hex') !== match[1]) {
    throw new Error('Artifact checksum mismatch: ' + line);
  }
}
const result = scoreResearch({protocol: json('PROTOCOL.json'), attempts: json('observations.json')}, {
  researchSearchClosure, verifyResearchSearchMatrix, researchRankingViolations
});
if (!isDeepStrictEqual(result.matrix, json('matrix.json')) || !isDeepStrictEqual(result, json('result.json'))) {
  throw new Error('Saved matrix or result differs from the frozen source readback');
}
if (result.errors.length || !verifyClosedEvidence(result)) {
  throw new Error('Closed evidence or sensitivity did not pass');
}
console.log(JSON.stringify({base:result.base,adverseMissing:result.adverseMissing,monteCarlo:result.monteCarlo},null,2));
