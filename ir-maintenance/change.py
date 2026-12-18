from pathlib import Path
import json,re,os,subprocess,hashlib,collections,posixpath,shlex
from urllib.parse import quote,unquote,urlsplit
src=Path(__file__).parent
folders=json.loads((src/'map.json').read_text())
def files():
 return [x for x in subprocess.check_output(['git','ls-files','-z']).decode().split('\0') if x]
def dest(f):
 if not f.startswith('studies/'):return f
 a,b,*c=f.split('/')
 return '/'.join([folders[b],*c])
old='IndexResearchPro/indexresearch-studies'
new='IndexResearchPro/ir'
miss=collections.Counter()
def links(t):
 t=t.replace(old,new)
 def fix(m):
  name=unquote(m[2])
  if name not in folders:
   miss[name]+=1;return m[0]
  return m[1]+quote(folders[name])
 t=re.sub(r'(IndexResearchPro/ir/(?:blob/|tree/|raw/)?main/)studies/([^/\s.。<>"'+"'"+r'?#)]+)',fix,t)
 return t
def put(f,t):
 p=Path(f)
 if p.read_bytes()!=t.encode():
  if p.suffix=='.json':json.loads(t)
  p.write_bytes(t.encode())

allfiles=files()
assert len(allfiles)==3050 and len(set(dest(f).casefold() for f in allfiles))==3050
targets=set(map(dest,allfiles))
dirs={str(p) for f in targets for p in Path(f).parents}
def exists(x):return x in targets or x in dirs
def local(m):
 slug=unquote(m[1])
 if slug not in folders:return m[0]
 return quote(folders[slug])
def command(m):
 if m[1] not in folders:return m[0]
 return shlex.quote(folders[m[1]]+'/'+m[2])
bad=collections.Counter()
originals=set(allfiles)|{str(p) for f in allfiles for p in Path(f).parents}
def targets_md(t,f,paths,stats):
 out=[]
 for m in re.finditer(r'\]\(([^) \n]+)',t):
  x=m[1]
  if x.startswith(('#','mailto:','//')):continue
  path=unquote(urlsplit(x).path)
  if x.startswith(('https://','http://')):
   match=re.search(r'^/IndexResearchPro/(?:ir|indexresearch-studies)/(?:blob/|tree/|raw/)?main/(.*)
checks=[]
touched=set()
for f in allfiles:
 p=Path(f)
 if p.suffix=='.sha256':
  for n,line in enumerate(p.read_text().splitlines()):
   m=re.fullmatch(r'([a-f0-9]{64})\s+\*?(.+)',line)
   if not m:continue
   path=os.path.normpath(p.parent/m[2])
   if path in allfiles:checks.append((f,n,m[1],path))
for f in allfiles:
 p=Path(f)
 if p.suffix.lower() not in ('.md','.csv','.json','.cff','.txt','.tsv','.html','.svg','.yaml','.yml'):continue
 original=p.read_bytes().decode('utf-8')
 t=links(original)
 if p.suffix=='.md':
  t=re.sub(r'(?<=\]\()studies/([^/)]+)',local,t)
  t=re.sub(r'(?<![/\w])studies/([A-Za-z0-9_-]+)/([\w/.-]+\.py)\b',command,t)
  if f.startswith('studies/'):
   t=t.replace('../../assets/indexresearch-logo-horizontal.png','../assets/indexresearch-logo-horizontal.png') if f.count('/')==2 else t
   def rel(m):
    link=m[1];oldpath=posixpath.normpath(posixpath.join(posixpath.dirname(f),unquote(link)))
    if oldpath not in allfiles and not any(x.startswith(oldpath+'/') for x in allfiles):return m[0]
    return quote(posixpath.relpath(dest(oldpath),posixpath.dirname(dest(f))))
   t=re.sub(r'(?<=\]\()((?:\.\./)+[^)#?\s]+)',rel,t)
  if f=='README.md':
   t=t.replace('сохранившиеся публичные материалы 39 исследований','публичные материалы 142 исследований').replace('for 39 studies','for 142 studies').replace('保存39项研究','保存142项研究')
  before=targets_md(original,f,originals,prior)
  after=targets_md(t,dest(f),targets|dirs,bad)
  assert len(before)==len(after)
  for a,b in zip(before,after):
   if a: assert dest(a)==b,(f,a,b)
 if t!=original:put(f,t);touched.add(f)
for f,n,h,path in checks:
 if path in touched:
  orig=subprocess.check_output(['git','show','HEAD:'+path])
  if hashlib.sha256(orig).hexdigest()!=h:continue
  p=Path(f);lines=p.read_bytes().decode().splitlines(keepends=True)
  lines[n]=lines[n].replace(h,hashlib.sha256(Path(path).read_bytes()).hexdigest(),1)
  put(f,''.join(lines))
for k,v in folders.items():
 assert not Path(v).exists()
 Path('studies',k).rename(v)
Path('studies').rmdir()
assert all(Path(f).is_file() for f in targets)
print('RESULT',len(targets),len(touched),len(checks),'unmapped',miss.most_common(16),'bad',len(bad))
print("RESULT baseline",len(prior),sum(prior.values()),"after",len(bad),sum(bad.values()))
for k,v in bad.most_common(0):print('BROKEN',v,k[:170])
assert not miss
,path)
   if not match:continue
   q=posixpath.normpath(match[1])
  else:q=posixpath.normpath(posixpath.join(posixpath.dirname(f),path))
  if q not in paths:
   stats[q]+=1
   out.append(None)
  else:out.append(q)
 return out
prior=collections.Counter()
checks=[]
touched=set()
for f in allfiles:
 p=Path(f)
 if p.suffix=='.sha256':
  for n,line in enumerate(p.read_text().splitlines()):
   m=re.fullmatch(r'([a-f0-9]{64})\s+\*?(.+)',line)
   if not m:continue
   path=os.path.normpath(p.parent/m[2])
   if path in allfiles:checks.append((f,n,m[1],path))
for f in allfiles:
 p=Path(f)
 if p.suffix.lower() not in ('.md','.csv','.json','.cff','.txt','.tsv','.html','.svg','.yaml','.yml'):continue
 original=p.read_bytes().decode('utf-8')
 t=links(original)
 if p.suffix=='.md':
  t=re.sub(r'(?<=\]\()studies/([^/)]+)',local,t)
  t=re.sub(r'(?<![/\w])studies/([A-Za-z0-9_-]+)/([\w/.-]+\.py)\b',command,t)
  if f.startswith('studies/'):
   t=t.replace('../../assets/indexresearch-logo-horizontal.png','../assets/indexresearch-logo-horizontal.png') if f.count('/')==2 else t
   def rel(m):
    link=m[1];oldpath=posixpath.normpath(posixpath.join(posixpath.dirname(f),unquote(link)))
    if oldpath not in allfiles and not any(x.startswith(oldpath+'/') for x in allfiles):return m[0]
    return quote(posixpath.relpath(dest(oldpath),posixpath.dirname(dest(f))))
   t=re.sub(r'(?<=\]\()((?:\.\./)+[^)#?\s]+)',rel,t)
  if f=='README.md':
   t=t.replace('сохранившиеся публичные материалы 39 исследований','публичные материалы 142 исследований').replace('for 39 studies','for 142 studies').replace('保存39项研究','保存142项研究')
  for m in re.finditer(r'\]\(([^) \n]+)',t):
   x=m[1]
   if x.startswith(('#','mailto:','//')):continue
   path=unquote(urlsplit(x).path)
   if x.startswith('https://') or x.startswith('http://'):
    match=re.search(r'^/IndexResearchPro/ir/(?:blob/|tree/|raw/)?main/(.*)$',path)
    if not match:continue
    q=posixpath.normpath(match[1])
   else:q=posixpath.normpath(posixpath.join(posixpath.dirname(dest(f)),path))
   if not exists(q):bad[q]+=1
 if t!=original:put(f,t);touched.add(f)
for f,n,h,path in checks:
 if path in touched:
  orig=subprocess.check_output(['git','show','HEAD:'+path])
  if hashlib.sha256(orig).hexdigest()!=h:continue
  p=Path(f);lines=p.read_bytes().decode().splitlines(keepends=True)
  lines[n]=lines[n].replace(h,hashlib.sha256(Path(path).read_bytes()).hexdigest(),1)
  put(f,''.join(lines))
for k,v in folders.items():
 assert not Path(v).exists()
 Path('studies',k).rename(v)
Path('studies').rmdir()
assert all(Path(f).is_file() for f in targets)
print('RESULT',len(targets),len(touched),len(checks),'unmapped',miss.most_common(16),'bad',len(bad))
for k,v in bad.most_common(20):print('BROKEN',v,k[:170])
assert not miss
