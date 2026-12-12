from pathlib import Path
import sys

home = Path(__file__).resolve().parent
draft = home / (sys.argv[1] if len(sys.argv) > 1 else 'final.bilingual')

def quote(s):
    return "'" + s.replace("'", "\\'") + "'"

parts = draft.read_text().strip().split('\n\n')
assert len(parts) == 14
out = ['// First speaker 0 is the prankster, 1 the other pawn or queen.',
       '// Each speaker has Russian then English. The action is shared by all three rows.',
       'export const street = {']
for i, scene in enumerate(parts):
    (slug, ru, en), *lines = [r.split('|') for r in scene.splitlines()]
    if i == 0: out.append('  slap: [')
    if i == 7: out.extend(['  ],', '  mock: ['])
    out.extend(['    {',f'      id: {quote(slug)},',f'      title: [{quote(ru)}, {quote(en)}],','      lines: ['])
    assert len(lines) == 3
    for lead, *row in lines:
        assert len(row) == 4 and lead in ('0','1')
        msg = ', '.join([lead, *[quote(s) for s in row]])
        for s in row:
            if len(s)>32: print('Long',slug,len(s),s)
        out.append('        [' + msg + '],')
    out.extend(['      ],', '    },'])
out.extend(['  ],', '} as const', ''])
(home / 'author.draft').write_text('\n'.join(out))
