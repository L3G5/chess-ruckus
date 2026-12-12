from pathlib import Path
def make_beats(filename):
    out=['# Club cues','', 'Rows and opener IDs are zero-based. A = 0, B = 1. Gesture and foley only. All actions take place on the existing marks.','']
    for line in Path(filename).read_text().splitlines():
        if line.startswith('# '):
            key=line[2:]
            idx=0
            out += ['',f'## {key}','']
        else:
            speaker,ru,reply,beats,*_=line.split('|')
            out += [f'- `{key}[{idx}]` {("A → B","B → A")[int(speaker)]} · {beats}']
            idx+=1
    Path('BEATS.md').write_text('\n'.join(out)+'\n')
if __name__=='__main__':
    make_beats('first.ru')
