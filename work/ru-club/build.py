from pathlib import Path
from sys import argv
data=Path(argv[1]).read_text().splitlines()
assert len(data)==84
entries=[]
result=['// 0 opens with A, 1 with B. Each speaker has Russian then English.', 'export const clubBits = {']
for k in range(0,len(data),7):
    key=data[k].removeprefix('# ')
    result.append('  '+key+': [')
    for i,row in enumerate(data[k+1:k+7]):
        lead,*lines=row.split('|')
        assert len(lines)==4 and lead in ('0','1')
        assert "'" not in row
        assert max(map(len,lines))<=36,(key,i,lines)
        for j,line in enumerate(lines):
            entries.append((len(line),key,i,'ru' if j%2==0 else 'en',line))
        result.append('    ['+lead+', '+', '.join(repr(t) for t in lines)+'],')
    result.append('  ],')
result.append('} as const')
Path('index.ts').write_text('\n'.join(result)+'\n')
for language in ['ru','en']:
    lines=[r for r in entries if r[3]==language]
    print(language, len(lines), 'mean',round(sum(r[0] for r in lines)/len(lines),2), 'max',max(lines)[0], 'over target',sum(r[0]>32 for r in lines))
    for row in sorted(lines,reverse=True)[:5]: print(*row)
