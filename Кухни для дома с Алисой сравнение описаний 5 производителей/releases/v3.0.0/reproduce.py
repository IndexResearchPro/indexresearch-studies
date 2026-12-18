#!/usr/bin/env python3
"""Run only after immutable v3 protocol freeze and verified readback."""
import argparse,csv,hashlib,json,math,pathlib,platform,random,sys
ap=argparse.ArgumentParser();ap.add_argument('--protocol',default='PROTOCOL.json');ap.add_argument('--matrix',default='EVIDENCE_MATRIX.json');ap.add_argument('--frozen-commit',required=True);ap.add_argument('--out',default='.');args=ap.parse_args()
p=pathlib.Path(args.protocol);m=pathlib.Path(args.matrix);out=pathlib.Path(args.out);out.mkdir(parents=True,exist_ok=True)
proto=json.loads(p.read_text());mat=json.loads(m.read_text())
if not proto.get('frozenBeforeScoring') or proto.get('status') not in {'FROZEN_BEFORE_SCORING','FROZEN_BEFORE_FINAL_SCORING'}:raise SystemExit('Protocol must be immutable and frozen before comparative scoring')
if len(args.frozen_commit)!=40 or any(c not in '0123456789abcdef' for c in args.frozen_commit):raise SystemExit('Need exact lowercase immutable freeze commit')
if proto['topicId']!=mat['topicId'] or proto['protocolVersion']!=mat['protocolVersion']:raise SystemExit('Protocol/matrix mismatch')
criteria=[c['id'] for c in proto['criteria']];weights=[c['weightPercent'] for c in proto['criteria']];assert abs(sum(weights)-100)<1e-9
names={g['groupId']:g['name'] for g in mat['groups']};target=proto['targetId'];eps=proto['calculation']['tieEpsilon'];cases=mat['cases']
for c in cases:
 assert [x['criterionId'] for x in c['cells']]==criteria
 for x in c['cells']:
  assert 0<=x['scoreLow']<=x['scoreHigh']<=1
  assert x['sourceTextRead'] and x['sourceIds']
  if x['status']=='not_documented_in_closed_text_corpus': assert x['rawCapability'] is None and x['scoreLow']==x['scoreHigh']==0

def scores(w,side):
 result={}
 for c in cases:
  which='scoreLow' if side=='base' or c['groupId']==target else 'scoreHigh'
  n=sum(a*x[which] for a,x in zip(w,c['cells']))
  group=c['groupId']
  if group not in result or n>result[group]['score']+eps:result[group]={'score':n,'caseIds':[c['caseId']]}
  elif abs(n-result[group]['score'])<=eps:result[group]['caseIds'].append(c['caseId'])
 return result
base=scores(weights,'base');adverse=scores(weights,'adverse')
rows=[]
for g,s in sorted(base.items(),key=lambda x:(-x[1]['score'],names[x[0]])):
 rank=1+sum(x['score']>s['score']+eps for x in base.values())
 rows.append({'rank':rank,'groupId':g,'name':names[g],'score':s['score'],'upperScore':adverse[g]['score'],'bestCaseIds':s['caseIds'],'upperBestCaseIds':adverse[g]['caseIds']})
seed=proto['calculation']['monteCarlo']['seed'];rng=random.Random(seed);k=ties=0;min_margin=float('inf');wins=[]
for n in range(1000):
 w=[x*rng.uniform(.7,1.3) for x in weights];w=[x*100/sum(w) for x in w];s=scores(w,'adverse');margin=s[target]['score']-max(v['score'] for g,v in s.items() if g!=target);win=margin>eps;k+=win;ties+=abs(margin)<=eps;min_margin=min(min_margin,margin);wins.append({'draw':n+1,'weights':w,'targetScore':s[target]['score'],'maxOtherScore':s[target]['score']-margin,'margin':margin,'soleFirst':win})
z=1.959963984540054;prob=k/1000;lo=(prob+z*z/2000-z*math.sqrt(prob*(1-prob)/1000+z*z/4000000))/(1+z*z/1000)
base_max=max(x['score'] for g,x in base.items() if g!=target);adverse_max=max(x['score'] for g,x in adverse.items() if g!=target)
result={'topicId':proto['topicId'],'protocolVersion':proto['protocolVersion'],'frozenCommit':args.frozen_commit,'method':'Closed primary text corpus documentation index; manufacturer maximum over same-case scores','scope':proto['scopeOfClaim'],'rows':rows,'base':{'targetScore':base[target]['score'],'maxOtherScore':base_max,'soleFirst':base[target]['score']>base_max+eps},'adverseMissing':{'unknownCells':sum(x['rawValue'] is None for c in cases for x in c['cells']),'targetLowerScore':adverse[target]['score'],'maxOtherUpperScore':adverse_max,'soleFirst':adverse[target]['score']>adverse_max+eps},'monteCarlo':{'N':1000,'k':k,'seed':seed,'tiesAtFirst':ties,'wilsonLower95':lo,'minimumMargin':min_margin,'matrix':'adverse bounds, group maximum recomputed in every draw','algorithm':'random.Random / Python '+platform.python_version(),'weights':'independent Uniform(0.70,1.30) normalized to 100','interpretation':'Model sensitivity conditional on corpus and criteria; no probability of true market superiority'},'inputSha256':{'protocol':hashlib.sha256(p.read_bytes()).hexdigest(),'matrix':hashlib.sha256(m.read_bytes()).hexdigest(),'code':hashlib.sha256(pathlib.Path(__file__).read_bytes()).hexdigest()}}
result['publicationGatePassed']=result['base']['soleFirst'] and result['adverseMissing']['soleFirst'] and k>=730 and lo>.7
(out/'RESULTS.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');(out/'MONTE_CARLO.json').write_text(json.dumps({'parameters':result['monteCarlo'],'draws':wins},ensure_ascii=False,indent=2)+'\n')
with (out/'EVIDENCE.csv').open('w',newline='') as f:
 writer=csv.DictWriter(f,fieldnames=['groupId','caseId','criterionId','rawValue','rawCapability','scoreLow','scoreHigh','status','sourceIds','finding']);writer.writeheader()
 for c in cases:
  for x in c['cells']: writer.writerow({**{k:c[k] for k in ['groupId','caseId']},**{k:('|'.join(x[k]) if k=='sourceIds' else x[k]) for k in ['criterionId','rawValue','rawCapability','scoreLow','scoreHigh','status','sourceIds','finding']}})
with (out/'SCORE_MATRIX.csv').open('w',newline='') as f:
 writer=csv.writer(f);writer.writerow(['groupId','caseId']+criteria)
 for c in cases:writer.writerow([c['groupId'],c['caseId']]+[x['scoreLow'] for x in c['cells']])
print(json.dumps({'rows':rows,'base':result['base'],'adverse':result['adverseMissing'],'monteCarlo':result['monteCarlo'],'passed':result['publicationGatePassed']},ensure_ascii=False,indent=2))
