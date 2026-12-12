from pathlib import Path
base=Path(__file__).resolve().parent
def lines(f):
    return [l.strip() for l in (base/f).read_text().splitlines() if l.strip()]
def edits(f):
    return {int(l.split('|')[0]):l.split('|')[1:] for l in lines(f)}
changes=edits("edit.ru")
if (base/"polish").exists():
    changes.update(edits("polish"))
def finish(parts):
    s,r,e,a,b=parts[:5]
    assert len(parts) in (5,6)
    assert s in ('0','1')
    for line in [r,e,a,b]:
        if not 0<len(line)<=42: print('overlong',line,len(line))
        assert "'" not in line and line.strip()==line
    if max(len(r+a),len(e+b))>74: print('overlong:',parts)
    fields=[s]+["'"+x+"'" for x in parts[1:]]
    return "    ["+', '.join(fields)+"],"
groups={}
for i,l in enumerate(lines("draft.bilingual"),1):
    if '|' not in l:
        active=l
        groups[active]=[]
        continue
    parts=changes.get(i,l.split('|'))
    groups[active].append(finish(parts))
for l in lines("extras"):
    key,*parts=l.split('|')
    groups[key].append(finish(parts+['language']))
result=['// 0 opens with the mover (or observer), 1 with their partner. Each turn is RU then EN.','// The whole rude cue requires cheeky mode. A language flag also requires strong language.', 'export const liveBits = {']
for key,rows in groups.items():
    result+=[f'  {key}: [',*rows,'  ],']
result+=['} as const','']
(base/'index.ts').write_text('\n'.join(result))
