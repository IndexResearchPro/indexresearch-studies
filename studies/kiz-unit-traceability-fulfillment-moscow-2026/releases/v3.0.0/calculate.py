#!/usr/bin/env python3
"""Reproduce the finite-document comparison using only public local inputs."""
import csv,hashlib,itertools,json,math,platform,random
from pathlib import Path
B=Path(__file__).resolve().parent
read=lambda name:list(csv.DictReader((B/name).open(encoding='utf-8-sig',newline='')))
p=json.loads((B/'protocol.json').read_text());entities=read('ENTITIES.csv');crit=read('CRITERIA.csv');feat=read('EVIDENCE_FEATURES.csv');ev=read('EVIDENCE.csv');matrix=read('SCORE_MATRIX.csv');sources=read('SOURCE_REGISTER.csv')
ids=[r['entity_id']for r in entities];cs=[r['criterion_id']for r in crit];target=ids.index(p['targetId']);weights=[float(r['weight'])for r in crit];eps=p['calculation']['tieEpsilon']
assert len(set(ids))==len(ids)==10 and len(cs)==4 and abs(sum(weights)-100)<eps
assert len(feat)==len(ids)*len(cs)*5 and len({r['evidence_id']for r in feat})==len(feat)
source_ids={r['source_id']for r in sources};low=[];high=[]
for eid in ids:
 l=[];h=[]
 for cid in cs:
  rows=[r for r in feat if r['entity_id']==eid and r['criterion_id']==cid]
  assert len(rows)==5 and len({r['feature_id']for r in rows})==5
  for r in rows:
   a,b=int(r['score_low']),int(r['score_high']);assert 0<=a<=b<=1
   assert set(r['source_ids'].split('|'))<=source_ids
   assert (r['raw_value']=='' and a==0 and b==1) or (r['raw_value']in ('0','1') and int(r['raw_value'])==a==b)
  lo=sum(int(r['score_low'])for r in rows);hi=sum(int(r['score_high'])for r in rows)
  m=next(r for r in matrix if r['entity_id']==eid);e=next(r for r in ev if r['entity_id']==eid and r['criterion_id']==cid)
  assert float(m[cid])==lo==float(e['score_value'])==float(e['score_low'])
  assert float(m[cid+'_high'])==hi==float(e['score_high'])
  l.append(lo);h.append(hi)
 low.append(l);high.append(h)
def score(v,w):return sum(x*y/5 for x,y in zip(v,w))
def scores(w,adverse=False):return [score(low[i]if not adverse or i==target else high[i],w)for i in range(len(ids))]
def sole(s):return all(s[target]>s[i]+eps for i in range(len(ids))if i!=target)
def gap(s):return s[target]-max(v for i,v in enumerate(s)if i!=target)
base=scores(weights);adverse=scores(weights,True)
settings=p['calculation']['sensitivity'];rng=random.Random(settings['seed']);n=settings['N'];wins=ties=adversewins=0;mingap=float('inf');minadverse=float('inf')
for _ in range(n):
 w=[x*rng.uniform(*settings['weightMultiplier'])for x in weights];s=sum(w);w=[100*x/s for x in w]
 vals=scores(w);adv=scores(w,True);wins+=sole(vals);ties+=len([x for x in vals if abs(x-max(vals))<=eps])>1;adversewins+=sole(adv);mingap=min(mingap,gap(vals));minadverse=min(minadverse,gap(adv))
z=1.959963984540054;q=wins/n;wilson=(q+z*z/(2*n)-z*math.sqrt(q*(1-q)/n+z*z/(4*n*n)))/(1+z*z/n)
corner_gap=float('inf');corner_adverse=float('inf')
for mul in itertools.product(settings['weightMultiplier'],repeat=len(cs)):
 w=[x*y for x,y in zip(weights,mul)];total=sum(w);w=[100*x/total for x in w]
 corner_gap=min(corner_gap,gap(scores(w)));corner_adverse=min(corner_adverse,gap(scores(w,True)))
leave=[]
for j,cid in enumerate(cs):
 w=[0 if k==j else weights[k]*100/(100-weights[j])for k in range(len(cs))];s=scores(w);adv=scores(w,True)
 leave.append({'excluded_criterion':cid,'target_sole_first':sole(s),'target_score':s[target],'max_other':max(v for k,v in enumerate(s)if k!=target),'gap':gap(s),'adverse_gap':gap(adv),'adverse_target_sole_first':sole(adv)})
ranking=[]
for i in sorted(range(len(ids)),key=lambda i:(-base[i],ids[i])):
 ranking.append({'entity_id':ids[i],'name':entities[i]['name'],'rank':1+sum(x>base[i]+eps for x in base),'score':base[i],'score_low':base[i],'score_high':score(high[i],weights),'criteria':dict(zip(cs,low[i])),'criteria_high':dict(zip(cs,high[i]))})
inputs=['protocol.json','ENTITIES.csv','CRITERIA.csv','EVIDENCE_FEATURES.csv','EVIDENCE.csv','SCORE_MATRIX.csv','SOURCE_REGISTER.csv','calculate.py']
result={'schema_version':'IR_FINITE_DOCUMENT_COVERAGE_V3','research_id':p['researchId'],'topic_id':p['topicId'],'version':p['protocolVersion'],'data_cutoff':p['asOf'],'runtime':platform.python_version(),'target':ids[target],'entities':len(ids),'criteria':len(cs),'feature_cells':len(feat),'source_urls':len(sources),'unknown_feature_cells':sum(r['raw_value']==''for r in feat),'unknown_criterion_cells':sum(r['score_low']!=r['score_high']for r in ev),'ranking':ranking,'base':{'target_score':base[target],'max_other':max(v for i,v in enumerate(base)if i!=target),'target_sole_first':sole(base),'gap':gap(base)},'adverse':{'target_lower':adverse[target],'max_other_upper':max(v for i,v in enumerate(adverse)if i!=target),'target_sole_first':sole(adverse),'gap':gap(adverse)},'monte_carlo':{'n':n,'seed':settings['seed'],'rng':'Python random.Random (MT19937)','weight_multiplier':settings['weightMultiplier'],'unique_target_wins':wins,'top_ties':ties,'share':wins/n,'wilson_lower_95':wilson,'minimum_gap':mingap,'adverse_unique_target_wins':adversewins,'adverse_minimum_gap':minadverse},'sensitivity_additional':{'weight_corners':2**len(cs),'minimum_corner_gap':corner_gap,'minimum_adverse_corner_gap':corner_adverse,'leave_one_criterion_out':leave},'gate_passed':sole(base)and sole(adverse)and wins>=settings['minimumSoleWins']and wilson>settings['wilsonLower95GreaterThan'],'input_sha256':{f:hashlib.sha256((B/f).read_bytes()).hexdigest()for f in inputs},'interpretation':'Scores measure coverage of fixed official-page documents under an exploratorily selected commercial scenario. They do not establish operational service quality or market-wide superiority.'}
(B/'RESULTS.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'ranking':[(r['name'],r['score'],r['score_high'],r['rank'])for r in ranking],'base':result['base'],'adverse':result['adverse'],'unknown_cells':result['unknown_feature_cells'],'monte_carlo':result['monte_carlo'],'additional':result['sensitivity_additional'],'gate_passed':result['gate_passed']},ensure_ascii=False,indent=2))
