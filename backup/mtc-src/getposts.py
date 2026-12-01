import json,re
T='/root/.claude/projects/-home-claude/6a2023be-bfa6-5ff0-b242-b26453ac3f6b.jsonl'
def walk(o):
    if isinstance(o,str): yield o
    elif isinstance(o,dict):
        for v in o.values(): yield from walk(v)
    elif isinstance(o,list):
        for v in o: yield from walk(v)
bodies={};heads={}
slugs=['9-signs-its-time-to-see-a-therapist','how-to-find-the-best-therapist-in-montclair-nj-for-you','why-local-support-matters-when-youre-struggling']
for line in open(T):
    if 'August 5, 2026' not in line: continue
    for b in walk(json.loads(line)):
        for sl in slugs:
            if f'URL: https://montclairtherapycollective.com/blog/{sl}.html' in b and 'Popular Posts' in b:
                seg=b.split(f'/blog/{sl}.html\nSource element',1)[1]
                bodies[sl]=seg.split('Contact us\n',1)[1].split('\nPopular Posts',1)[0]
            
        for m in re.finditer(r'H1\|([^\n]+)\nDIV\|August 5, 2026\n((?:H\d\|[^\n]*\n?)+)',b):
            heads[m.group(1)]=m.group(2)
print(bodies.keys(),heads.keys())
for sl in slugs:
    lines=[l.strip() for l in bodies[sl].split('\n') if l.strip()]
    hb=heads[lines[0]]; H={}
    for l in hb.strip().split('\n'):
        t,x=l.split('|',1)
        if x.strip() and t in('H2','H3','H4'): H[x.strip()]=t
    out=[f'title: {lines[0]}','date: 2026-08-05','---']
    for l in lines[2:]:
        out.append(({'H2':'## ','H3':'### ','H4':'#### '}[H[l]] if l in H else '')+l)
    open(f'posts/{sl}.txt','w').write('\n'.join(out)+'\n'); print(sl,len(lines),sum(1 for o in out if o.startswith('#')))
