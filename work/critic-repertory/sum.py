import sys,json,collections as c,itertools
from pathlib import Path
p=Path(__file__).parent
games=[json.loads(l) for l in (p/(sys.argv[1] if len(sys.argv)>1 else 'audit.log')).open()]
d=c.defaultdict(list)
for g in games:d[g['variant'],g['style'],g['pace'],g['frequency']].append(g)
for key,gs in d.items():
 rows=[dict(o,game=g['game']) for g in gs for o in g['outcomes'] if o['at']]
 said=[o for o in rows if o['on']]
 prof=[o for o in said if o['type']=='profile']
 rivals=[o for o in said if o['type']=='rivalry']
 repeats=c.Counter((o['game'],who) for o in prof+rivals for who in o['who'])
 pairs=[o for o in said if len(o['lines'])==2]
 print(key,len(gs),'games',len(rows),'plies,',len(said),'spoken',sum(bool(o['lines'])for o in rows),'offered',len(pairs),'pairs',sum(not o['lines'][1]['ms'] for o in pairs),'invisible replies',sum(o['lines'][1]['ms']<1000 for o in pairs),'<1s',sum(o['lines'][1]['ms']<1400 for o in pairs),'<1.4s')
 if key[2]==3200 and key[3]=='normal':
  print('profiles',len(prof),'rivals',len(rivals),'repeats',len([i for i in repeats.values()if i>1]),'games neither',len(gs)-len(set(o['game'] for o in prof+rivals)))
  print('act types',c.Counter(o['type'] for o in said),'chapters',c.Counter(o['step'] for o in said if o.get('step')))
  print('pairs by type, <1s vs all',c.Counter(o['type'] for o in pairs if o['lines'][1]['ms']<1000),c.Counter(o['type']for o in pairs))
  print('visible skits',c.Counter(o['context'] for o in said if o.get('context')))
  print('club eligible',c.Counter(o['club'] for o in rows if o.get('club')),'stunts',c.Counter(o['reaction'].split('-')[0] for o in rows if o.get('reaction')))
  if key[1]=='court':
   print('Club first appearances',c.Counter((o['club'],o['at']) for o in rows if o.get('club') and o['at']<=5))
   for o in [o for o in pairs if o['lines'][1]['ms']<1000][:3]:print('blink',o)
