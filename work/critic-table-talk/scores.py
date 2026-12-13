import collections as c
from statistics import mean, median
import json
from pathlib import Path
scores = [json.loads(s) for s in Path('.cache/results.jsonl').read_text().splitlines()]
keys=json.loads(Path('.cache/lines.json').read_text())
pairs={x['pair'] for x in keys['store']}
def at(v=None,lang='ru',pace=3200,freq='normal',style='court',extra=False):
 return [g for g in scores if g['language']==lang and g['pace']==pace and g['frequency']==freq and g['style']==style and bool(g['extra'])==extra and (v is None or g['variant']==v)]
def turns(gs):
 return [t for g in gs for t in g['outcomes'] if t['at']>0]
def sent(ts): return [t for t in ts if t['on']]
def interesting(ts):return [t for t in ts if t['duet'] in ('paired','aside')]
def text(t,lang='ru'):
 return ' / '.join(name+' '+l[lang]+' ('+str(l['ms'])+')' for name,l in zip(t['who'],t['lines']))
def transcript(g):
 print('Game',*(g[x] for x in ('variant','game','style','language','pace','frequency')))
 for t in g['outcomes']:
  if t['on']: print('%02d'%t['at'],t['san'],t['duet'],t.get('context',''),t.get('roles',''),'*' if t['live'] else '',text(t,g['language']))
def counts(gs):
 ts=turns(gs)
 offers=[t for t in ts if t['offered']]
 plays=sent(ts)
 d=lambda rows:len([r for r in rows if len(r['who'])==2])
 caps=[t for t in ts if t['roles']]
 firsts=[t for t in caps if t.get('mode')=='first' and t['roles'] in pairs]
 lines= [l for t in plays for l in t['lines']]
 repeats=lambda g: [l['en'] for t in sent(g['outcomes']) for l in t['lines']]
 tally=lambda k: sum(t['duet']==k for t in plays)
 print('N',len(gs),'plies',len(ts),'offered',len(offers),'plays',len(plays),'%.1f%%'%(100*len(plays)/len(ts)),'2-way',d(plays),'lines',len(lines),'repeats',sum(len(repeats(x))-len(set(repeats(x))) for x in gs),'caps',len(caps),len(sent(caps)),d(sent(caps)),sum(t['live'] for t in caps),'newPairs',len(firsts),sum(t['duet']=='paired' for t in offers),tally('paired'),'aside',sum(t['duet']=='aside' for t in offers),tally('aside'),'spicy',sum(any(t['flags']) for t in plays),'under1000ms',sum(l['ms']<1000 for l in lines))
def detail(gs):
 ts=turns(gs)
 plays=sent(ts)
 caps=[t for t in ts if t['roles']]
 intro=[t for t in ts if t.get('mode')=='first' and t['roles'] in pairs]
 for rows in (ts,caps,intro):
  print('offered',c.Counter(t['duet'] for t in rows if t['offered']))
  print('played',c.Counter(t['duet'] for t in sent(rows)))
 print('accepted exchanges',c.Counter(t['context'] for t in plays if 'context' in t))
 print('accepted callbacks',c.Counter(t['callback'] for t in plays if 'callback' in t))
 print('accepted serials',c.Counter(t['step'] for t in plays if 'step' in t))
 print('games with counts', c.Counter(len(interesting(sent(g['outcomes']))) for g in gs))
 print('games with live counts',c.Counter(sum(t['live'] for t in sent(g['outcomes'])) for g in gs))
 print('time spent in captions %.2f%%'%(100*sum(l['ms'] for g in gs for t in g['outcomes'] for l in t['lines'])/sum(g['t'] for g in gs)))
 print('most repeated',c.Counter(l['ru'] for g in gs for t in sent(g['outcomes']) for l in t['lines']).most_common(12))
 print('all games with possible repeat',sum(bool(set(l['ru'] for t in sent(a['outcomes']) for l in t['lines'])&set(l['ru'] for t in sent(b['outcomes']) for l in t['lines'])) for a,b in zip(gs[::2],gs[1::2])))
 print('pair ',c.Counter(t['roles'] for t in intro), c.Counter(t['roles'] for t in plays if t['duet']=='paired'))
if __name__=='__main__':
 for v in [None,'standard','chess960','bughouse']:print(v,end=' ');counts(at(v))
 for d in [{'lang':'en'},{'pace':1000},{'pace':6500},{'freq':'rare'},{'freq':'often'},{'style':'medieval'},{'style':'modern'},{'extra':True}]:print(d,end=' ');counts(at(**d))
 for gs in (at(),at('bughouse'),at('standard'),at(freq='often')):detail(gs)
 for g in at():
  for t in sent(g['outcomes']):
   if t['duet']=='paired':print(g['variant'],g['game'],t['at'],t['san'],t['roles'],t['live'],text(t))
