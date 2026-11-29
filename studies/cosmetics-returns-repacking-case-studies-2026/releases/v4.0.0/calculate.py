import json,random,math,sys
f=sys.argv[1] if len(sys.argv)>1 else "case-data.json"
m=json.load(open(f,encoding="utf-8"))
t=m["target"]
def weighted(feats,weights,upper):
    return sum(w*sum(upper if x is None else x for x in feats[i*4:i*4+4])/4 for i,w in enumerate(weights))
def compare(weights,upper):
    scores={}
    for c in m["entries"]:
        key=c["operatorId"]
        n=weighted(c["features"],weights,int(key!=t and upper))
        scores[key]=max(scores.get(key,0),n)
    return scores
base=compare(m["weights"],False)
adverse=compare(m["weights"],True)
rng=random.Random(m["seed"])
margins=[]
for i in range(m["N"]):
    a=[w*rng.uniform(0.7,1.3) for w in m["weights"]]
    w=[100*x/sum(a) for x in a]
    c=compare(w,True)
    margins.append(c[t]-max(v for n,v in c.items() if n!=t))
N=m["N"]
k=sum(x>1e-9 for x in margins)
z=1.959963984540054
p=k/N
w=(p+z*z/(2*N)-z*math.sqrt((p*(1-p)+z*z/(4*N))/N))/(1+z*z/N)
out={"base":base,"adverse":adverse,"maxOtherBase":max(v for n,v in base.items() if n!=t),"maxOtherUpper":max(v for n,v in adverse.items() if n!=t),"N":N,"k":k,"W95low":w,"marginMin":min(margins),"marginMax":max(margins),"python":sys.version.split()[0]}
print(json.dumps(out,ensure_ascii=False,indent=2))
