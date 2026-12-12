from collections import defaultdict
from pathlib import Path
from review import root,parts
from copy import deepcopy
import re,json
def norm(line):
    return ''.join(c for c in line.casefold().replace('ё','е') if c.isalnum())
def split_options():
    data=(root/'options.txt').read_text().strip().splitlines()
    assert not len(data)%5
    for offset in range(0,len(data),5):
        first,op,answer,solo,note=data[offset:offset+5]
        p,a,t=first.split()
        yield p,a,int(t),[x.split('|') for x in [op,answer,solo]],note
repo=root.parents[1]
def run():
    seen=defaultdict(set)
    count=0
    for folder in [repo/'src',repo/'work']:
        for f in folder.rglob('*.ts'):
            if 'critic-' in str(f) or f.name.endswith('.test.ts') or '/node_modules/' in str(f): continue
            if re.search(r'ru-personal-(court|modern|medieval)/index.ts',str(f)): continue
            count+=1
            for line in f.read_text().splitlines():
                for literal in re.finditer(r'''"((?:[^"\\]|\\.)+)"|'((?:[^'\\]|\\.)+)'|`([^`]+)`''',line):
                    words=norm(next(x for x in literal.groups() if x))
                    if words: seen[words].add(str(f.relative_to(repo)))
    print('Scanned',count,'TS files,',len(seen),'normalised literals outside personal scripts.')
    edited=deepcopy(parts)
    candidates={p:{} for p in parts}
    changed=[]
    for p,a,t,lines,note in split_options():
        assert a in parts[p] and a not in candidates[p]
        assert all(len(row)==2 for row in lines)
        assert all(re.search('[а-яё]',ru,re.I) and re.search('[a-z]',en,re.I) and not re.search('[а-яё]',en,re.I) and not re.search('[a-z]',ru,re.I) for ru,en in lines)
        for i,pair in enumerate(lines):
            for j,x in enumerate(pair):
                assert x==x.strip() and '  ' not in x and len(x)<=40
                if len(x)>32: print('>32',len(x),p,a,i,j,x)
                if x!=parts[p][a][i][j]:
                    changed.append(x)
                    if norm(x) in seen: print('global collision:',x,seen[norm(x)])
        candidates[p][a]=lines
        edited[p][a]=lines
    for title,scripts in [('base',parts),('proposed',edited)]:
        counts=defaultdict(list)
        for p,d in scripts.items():
            assert len(d)==64
            for a,rows in d.items():
                for pair in rows:
                    for s in pair:
                        counts[norm(s)].append((p,a,s))
                        if norm(s) in seen: print(title,'base collision:',s,seen[norm(s)])
        for k,v in counts.items():
            if len(v)>1: print(title,'conflict',v)
        print(title,len(counts),'distinct normalized lines.')
    print('Changed',len(changed),'individual lines in',[(p,len(v)) for p,v in candidates.items()],'max',max(map(len,changed)))
    (root/'suggestions.json').write_text(json.dumps(candidates,ensure_ascii=False,indent=2)+'\n')
    (root/'rationale.md').write_text('# Варианты по сценам\n\n'+''.join(f'## {p} · {a} · P{t}\n\n{note}\n\n' + ''.join(f'- {ru} / {en}\n' for ru,en in rows)+'\n' for p,a,t,rows,note in sorted(split_options(),key=lambda x:x[2])))
if __name__=='__main__':run()
