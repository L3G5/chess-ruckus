"""Tab-level text recurrence in adjacent games under the same settings."""
from collections import Counter, defaultdict
from pathlib import Path
import json
import sys

source = Path(__file__).parent / '.cache'
def runs(path):
    by = defaultdict(list)
    for line in path.read_text().splitlines():
        g = json.loads(line)
        key = (g['variant'],g['style'],g['frequency'],g['language'],g['pace'],bool(g['extra']))
        by[key].append(g)
    return by

def score(games, details=False):
    plays, plies, inside = [], 0, 0
    previous, transcript, repeated, adjacent = {}, [], [], 0
    for g in games:
        used = {}
        for r in g['outcomes']:
            if r['at']:
                plies += 1
                if r['on']:
                    plays.append(r)
            if r['on']:
                for l in r['lines']:
                    t = l[g['language']]
                    if t in used:
                        inside += 1
                    used[t] = r['duet']
        overlap = set(used).intersection(previous)
        adjacent += bool(overlap)
        repeated.extend((used[t],t) for t in sorted(overlap))
        previous = used
        transcript.extend(used)
    if details:
        print('Repeat types',dict(Counter(kind for kind,_ in repeated)))
        for entry in Counter(repeated).most_common(8):
            print(' ',entry)
    return dict(played=len(plays),percent=round(100*len(plays)/plies,1),types=len(set(transcript)),
      adjacent=adjacent,repeatLines=len(repeated),within=inside,paired=sum(t['duet']=='paired' for t in plays),
      serials=sum(t.get('step')=='setup' for t in plays),characters=sum(t.get('callback')==False for t in plays),
      callbacks=sum(bool(t.get('callback')) for t in plays),
      late=sum(t['duet']=='paired' and not t['live'] for t in plays),risky=sum(any(t['flags']) for t in plays))

if __name__=='__main__':
    name=sys.argv[1] if len(sys.argv)>1 else 'long'
    a,b=(runs(source / f'{name}-{i}.jsonl') for i in range(2))
    assert a.keys()==b.keys()
    for key,first in a.items():
        second=b[key]
        assert [g['game'] for g in first]==[g['game'] for g in second]
        if key[3]=='en' and '--all' not in sys.argv:continue
        before,after=score(first),score(second,'--details' in sys.argv)
        print(*key,'n',len(first),*(f'{k} {before[k]}→{after[k]}' for k in before))
