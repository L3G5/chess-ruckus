from pathlib import Path
import sys
m={}
neg=[]
for path in sys.argv[1:]:
    rows=Path(path).read_text().splitlines()
    for row in rows:
        fields=row.split()
        if len(fields)==3:
            route=' '.join(fields)
            continue
        for i in range(2,5):
            try:
                value=float(fields[i])
                break
            except (ValueError,IndexError):
                continue
        else:
            continue
        who=' '.join(fields[:i])
        if who not in m or value<m[who][0]:
            m[who]=(value,' '.join(fields[i+1:]),route)
        if value<=0:
            neg.append((route, row))
for k,v in sorted(m.items()):print(k,*v)
print('issues',len(neg))
for route,row in neg:print(route,row)
