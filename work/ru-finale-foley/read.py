"""Read the three supplied books locally. Log only line references to keep texts private."""
from pathlib import Path
import re, sys, hashlib
base = Path(__file__).resolve().parents[2]
words = dict(
   timing=r'paus\w*|rhythm|sound(?:s|ed)?|pace|pacing|timing|beat|listen\w*|silenc\w*',
   payoff=r'payoff|punch\w*|button|ending|callback|climax|repetition|repeat\w*|surpris\w*|pattern\w*|misdirect\w*|heighten\w*',
   acting=r'intention|behavior|gestur\w*|persona|voic\w*|assumption|physical\w*|response|react\w*|honest\w*|contradic\w*|expect\w*'
)
terms = {k:re.compile(r'\b(?:'+v+r')\b',re.I) for k,v in words.items()}
for i,book in enumerate(sorted((base/'books_comedy').glob('*.md'))):
    body=book.read_text()
    lines=body.splitlines()
    print(i,book.stem,len(lines),len(body.split()),hashlib.sha256(body.encode()).hexdigest())
    for lower in range(0,len(lines),200):
        window = list(enumerate(lines[lower:lower+200], lower+1))
        if len(sys.argv)==1:
            print(lower+1,lower+len(window),sum(len(line.split()) for n,line in window),'words')
            for k,pattern in terms.items():
                ids=[n for n,line in window if pattern.search(line)]
                if ids: print(k,*ids)
        elif i==int(sys.argv[1]):
            if sys.argv[2]=='survey':
                ranked=sorted(window,key=lambda row:sum(min(3,len(pat.findall(row[1]))) for pat in terms.values()),reverse=True)
                for n,line in sorted(ranked[:6]): print(n,line[:530])
            else:
                for n,line in window:
                    if any(int(a)<=n<=int(b) for a,b in [p.split('-') for p in sys.argv[2:]]): print(n,line)
