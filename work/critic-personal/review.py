import re, json
from pathlib import Path
root = Path(__file__).resolve().parent
def scan(filename):
    contents = filename.read_text()
    lines = {}
    for actor, body in re.findall(r'^  (\w+): \[\n([\s\S]*?)^  \]',contents,re.M):
        lines[actor] = [json.loads(x.strip().rstrip(',')) for x in body.splitlines() if x.strip()]
    return lines
parts = {p:scan(root.parent/f'ru-personal-{p}'/'index.ts') for p in ['court','medieval','modern']}
if __name__ == '__main__':
    import sys
    for p in sys.argv[2:]:
        for a, dialogue in parts[p].items():
            print(f'{a:<8}', ' || '.join(' / '.join(row[i] for j,row in enumerate(dialogue) if str(j) in sys.argv[1]) for i in [0,1]))
