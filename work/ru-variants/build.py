from pathlib import Path
from sys import argv
src = Path(argv[1])
out = ["// Each turn gives speaker (left 0, right 1), gesture, Russian and English.","export const specials = ["]
lines = []
for block in src.read_text().strip().split('\n\n'):
    head,*turns = block.splitlines()
    key, pair, ru, en = head.split('|')
    kind = 'bughouse' if key.startswith('postcard-') else 'chess960'
    print(key, ''.join('AB'[int(t[0])] for t in turns))
    out += ['  {', f"    id: '{key}', kind: '{kind}',", f"    title: ['{ru}', '{en}'],", f"    cast: ['{pair[0]}', '{pair[1]}'],", '    lines: [']
    for t in turns:
        cue,ru,en = t.split('|')
        n,act=cue.split()
        assert "'" not in ru+en
        out += [f"      [{n}, '{act}', '{ru}', '{en}'],"]
        lines += [(key, ru, en)]
    out += ['    ],','  },']
out += ['] as const']
print(len(lines),'turns')
for i in (1,2):
    print('longest', sorted([(len(t[i]), t[0], t[i]) for t in lines], reverse=True)[:4])
Path('index.ts').write_text('\n'.join(out)+'\n')
