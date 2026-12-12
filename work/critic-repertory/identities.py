from pathlib import Path
from collections import Counter
import json,sys
p=Path(__file__).parent
load=lambda x:[json.loads(l) for l in (p/x).open()]
rows={(g['variant'],g['game'],g['style']):g['outcomes'] for g in load(sys.argv[1] if len(sys.argv)>1 else 'audit.log') if g['pace']==3200 and g['frequency']=='normal'}
moves={(g['variant'],g['game']):[x for x in g['moves'] if not x['board']]for g in load('games.log')}
for variant in ('standard','chess960','bughouse'):
 games={game:v for (v1,game,style),v in rows.items() if style=='court' and v1==variant}
 print(variant)
 for start,end in [(0,48),(1,48),(1,16)]:
  def allscenes():
   for game,outcomes in games.items():
    for o in outcomes:
     if start<=o['at']<=end and o['on']:yield game,o
  personal=Counter((game,a) for game,o in allscenes() if o['type'] in ('rivalry','profile') for a in o['who'])
  counts=Counter((game,a)for game,o in allscenes() for a in o['who'])
  related=Counter((game,a)for game,o in allscenes()if o.get('step')or o['type']in ('rivalry','profile') for a in o['who'])
  print(start,end,'of',sum(1 for _ in allscenes()),'scenes, no specific in games',40-len({game for game,a in personal}),'actors with >=2 specific',sum(i>=2 for i in personal.values()),'actors with >=2 times incl serial',sum(i>=2 for i in related.values()),'any repeat',sum(i>=2 for i in counts.values()),'speakers',len(counts))
  print('same across 3 productions',sum(1 for game,o in allscenes() if all([line['ru']for line in o['lines']]==[line['ru']for line in rows[variant,game,t][o['at']]['lines']] for t in ['modern','medieval'])))
  print('bot reply <1s / all, white reply <1s / all',[(sum(o['lines'][1]['ms']<1000 for game,o in allscenes()if o['at']%2==parity and len(o['lines'])==2),sum(1 for game,o in allscenes()if o['at']%2==parity and len(o['lines'])==2))for parity in (0,1)])
  if start==1 and end==48:
   series={}
   for game,o in allscenes():
    if o.get('step'):series.setdefault((game,o['series']),[]).append((o['at'],o['step']))
   seq=Counter(tuple(s for i,s in v)for v in series.values())
   print('stories',seq)
   for core in [1,18]:
    early=[v for v in series.values()if v[0][0]<=core]
    print('started by',core,len(early),'completed',sum(v[-1][1] not in ('middle','setup')for v in early))
   print('pair lines <1s in personal',sum(o['lines'][1]['ms']<1000 for game,o in allscenes()if len(o['lines'])==2 and o['type']=='rivalry'))
   print('most common RU lines',Counter(l['ru']for game,o in allscenes() for l in o['lines']).most_common(8))
   specials=[]
   for game,outcomes in games.items():
    for o in outcomes:
     if not o['at']:continue
     m=moves[variant,game][o['at']-1]['move']
     if 'drop'in m or 'castle'in m:
      specials.append((game,o,m))
   print('drops/castles',Counter('drop'if 'drop'in m else'castle'for game,o,m in specials),'accepted',Counter(o.get('context')or o['type']for game,o,m in specials if o['on']),'acted in games',len({game for game,o,m in specials if o.get('context')in ('deliver','shuffle','castle')}))
   print('nonpawn deliver',sum(o.get('context')=='deliver' and m['drop']!='p' for game,o,m in specials),'all drop/checks',sum('drop'in m and o['san'][-1] in '+#' for game,o,m in specials))
   print('highest number of deliveries in a game',max([sum(o.get('context')=='deliver' for o in outcomes)for outcomes in games.values()]))
   print('stunts with words',Counter(o.get('reaction','').split('-')[0] for game,o in allscenes() if o.get('reaction','').startswith(('mock','slap'))))
