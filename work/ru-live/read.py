# Read all three local texts, index by topic in memory only. No extracts written to disk.
from pathlib import Path
from collections import Counter
import re, sys
sources = sorted(Path("books_comedy").glob("*.md"))
units = [
    [1,187,227,277,291,407,473,519,643,706,746,794,902,1119,1357,1499,1519,1623,1729,1783,1903,1979,2039,2125,2230,2321,2375,2457,2541,2607,2621,2705,2761,2799,2847,2867,2945,3031,3087,3162,3246,3326,3355,3445,3525,3622,3644],
    [1,168,226,296,380,388,425,455,493,532,565,593,624,654,687,715,745,772,802,830,863,893,923,954,979,1011,1038,1063,1087,1110,1139,1170,1199,1229,1258,1287,1312,1339,1369,1393,1416,1439,1463,1495,1520,1546,1615,1649,1683,1713,1810,1931,1990,2041,2084,2150,2184,2243,2317,2385,2451,2468,2530],
    [1,70,208,405,525,622,816,1001,1223,1438,1685,1785,1851,1931,2048,2139,2202,2301,2456,2615,2782,2912,3000,3080,3233,3440,3670,3900,4028,4050,4180]
]
def words(s):
    return re.findall('[a-z-]{4,}',s.lower())
for ix,p in enumerate(sources):
    s=p.read_text(encoding='utf-8')
    lines=s.split('\n')
    terms=Counter(words(s))
    needles=set('character comedy dialogue scene lines create story writing funny audience want sketch joke humor subtext words laugh emotional action timing specific edit surprise punchline angle feelings mistake short direction unique idea performer'.split())
    if str(ix) in sys.argv[1:]:
        print(p, len(lines),'lines |',len(s),'characters')
        for a,b in zip(units[ix],units[ix][1:]+[len(lines)+1]):
            block=' '.join(x.strip() for x in lines[a-1:b-1])
            sentences=re.split(r"(?<=[.?!])\s+", block)
            wt=Counter(words(block))
            def score(sentence):
                ws=words(sentence)
                return sum((1 if t in needles else 0)+wt[t]/(terms[t]+5)**.5/(b-a)**.35 for t in set(ws))/(5+len(ws))**.67
            top=sorted((score(z),i,z) for i,z in enumerate(sentences) if 50<len(z)<380)
            n=1 if ix==1 and 388<=a<=1520 else 3
            print(a, " ".join(z for score0,i,z in sorted(top[-n:],key=lambda t:t[1])))
