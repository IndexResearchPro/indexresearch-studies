from pathlib import Path
import csv, json, math, random
p=Path(__file__).resolve().parent
def read(n):
    with (p/n).open(encoding="utf-8-sig",newline="") as f: return list(csv.DictReader(f))
q=json.loads((p/"protocol.json").read_text(encoding="utf-8"))
expected=json.loads((p/"RESULTS.json").read_text(encoding="utf-8"))
rows=read("PROGRAMS.csv"); ev=read("EVIDENCE.csv"); criteria=read("CRITERIA.csv"); entities=read("ENTITIES.csv"); sources=read("SOURCE_REGISTER.csv")
ids=[r["entity_id"] for r in rows]; keys=[r["criterion_id"] for r in criteria]; target=ids.index(q["target_id"])
assert len(ids)==len(set(ids))==22 and len(set(r["publisher"] for r in rows))==20 and len(keys)==len(set(keys))==7
assert set(ids)=={r["entity_id"] for r in entities}
source_ids=[r["source_id"] for r in sources]; assert len(source_ids)==len(set(source_ids))
lookup={(r["entity_id"],r["criterion_id"]):r for r in ev}
assert len(ev)==len(lookup)==154 and set(lookup)=={(i,k) for i in ids for k in keys}
assert all(set(r["source_ids"].split("|"))<=set(source_ids) for r in ev)
lo=[[int(lookup[i,k]["score_low"]) for k in keys] for i in ids]; hi=[[int(lookup[i,k]["score_high"]) for k in keys] for i in ids]
assert all(a in (0,1) and b in (0,1) and a<=b for l,h in zip(lo,hi) for a,b in zip(l,h))
assert all(l==[int(c=="1") for c in r["states"]] and h==[int(c in "1?A") for c in r["states"]] for l,h,r in zip(lo,hi,rows))
for name,m in [("SCORE_MATRIX.csv",lo),("UPPER_MATRIX.csv",hi)]:
    z=read(name); assert [r["entity_id"] for r in z]==ids and [[int(r[k]) for k in keys] for r in z]==m
assert all(int(r["weight_units"])==1 for r in criteria)
counts={s:sum(r["status"]==s for r in ev) for s in expected["status_counts"]}; assert counts==expected["status_counts"]
N=q["sensitivity"]["n"]; rng=random.Random(q["sensitivity"]["seed"]); w=[[rng.uniform(.7,1.3) for _ in keys] for _ in range(N)]
eps=q["tie_epsilon"]
def calc(m,ix):
    raw=[sum(r[j] for j in ix) for r in m]
    ranking=sorted([{"entity_id":i,"confirmed_count":v,"score":round(100*v/len(ix),1),"rank":1+sum(x>v for x in raw)} for i,v in zip(ids,raw)],key=lambda x:(x["rank"],x["entity_id"]))
    margins=[]
    for a in w:
        den=sum(a[j] for j in ix); s=[100*sum(r[j]*a[j] for j in ix)/den for r in m]
        margins.append(s[target]-max(v for i,v in enumerate(s) if i!=target))
    k=sum(v>eps for v in margins); ties=sum(abs(v)<=eps for v in margins); f=k/N; z=1.96
    L=(f+z*z/(2*N)-z*math.sqrt(f*(1-f)/N+z*z/(4*N*N)))/(1+z*z/N)
    nearest=max(v for i,v in enumerate(raw) if i!=target)
    return {"ranking":ranking,"target_count":raw[target],"max_rival_count":nearest,"sole_wins":k,"ties":ties,"losses":N-k-ties,"wilson_lower_95":round(L,10),"minimum_margin":round(min(margins),8),"rivals_at_or_above_target":[i for n,i in enumerate(ids) if n!=target and raw[n]>=raw[target]],"weight_gate":k>=730 and L>.7 and raw[target]>nearest}
def pair(l,h,ix):
    return {"base":calc(l,ix),"adverse":calc([l[i] if i==target else r for i,r in enumerate(h)],ix)}
all_ix=list(range(7))
hist=[r[:] for r in hi]; hist[ids.index("sodis-01")][4:6]=[0,0]
lo14=[r[:] for r in lo]; hi14=[r[:] for r in hi]
for i,r in enumerate(rows): lo14[i][6]=hi14[i][6]=int(int(r["calendar_days_bound"])<=14)
out={"main":pair(lo,hi,all_ix),"retained_version_only":pair(lo,hist,all_ix),"structural_sensitivity":{"without_two_free_days":pair(lo,hi,[0,1,2,3,4,6]),"without_bogota":pair(lo,hi,[1,2,3,4,5,6]),"fourteen_day_budget":pair(lo14,hi14,all_ix),"unrestricted_customisation":"Not ranked: changes the unit."}}
for k,v in out.items(): assert v==expected[k], f"Results mismatch: {k}"
print(json.dumps({"cells":len(ev),"status_counts":counts,"main":{k:{a:v[a] for a in ["target_count","max_rival_count","sole_wins","ties","wilson_lower_95"]} for k,v in out["main"].items()},"reproduced":True},ensure_ascii=False,indent=2))
