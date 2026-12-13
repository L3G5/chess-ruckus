from scores import *
scores[:]=[json.loads(s) for s in Path('.cache/long.jsonl').read_text().splitlines()]
def repeated(gs):
  return c.Counter(l['ru'] for g in gs for r in sent(g['outcomes']) for l in r['lines'])
for gs in [at(),at('standard'),at('chess960'),at('bughouse'),at(lang='en')]:
 print(gs[0]['variant'],gs[0]['language'])
 counts(gs)
 plays=sent(turns(gs))
 print('mismatched exchanges',c.Counter((r['duet'],r.get('context'),r['end']) for r in plays if r.get('victim') and len(r['who'])==2 and sorted(r['who'])!=sorted([r['move'],r['victim']])))
 print('serial distribution',c.Counter(r.get('step') for r in plays if r.get('step')))
 print('new pair',len(set(r['lines'][0]['ru'] for r in plays if r['duet']=='paired')),'new aside',len(set(r['lines'][0]['ru'] for r in plays if r['duet']=='aside')))
 print('named contributions',len(set(r['actor'] for r in plays if r.get('actor'))),'callbacks',sum(1 for r in plays if r.get('callback')),'setups',sum(1 for r in plays if r.get('callback')==False))
 print('captions time',sum(l['ms'] for g in gs for t in g['outcomes'] for l in t['lines'])/sum(g['t'] for g in gs))
 print('pairs',c.Counter(r['roles'] for r in plays if r['duet']=='paired'))
 print('asides',c.Counter(r['move'] for r in plays if r['duet']=='aside').most_common(10))
 print('stale',repeated(gs).most_common(12))
 print('within matches',sum(v>1 for g in gs for k,v in repeated([g]).items()),'repeat rate pairs',sum(bool(set(repeated([a]))&set(repeated([b]))) for a,b in zip(gs,gs[1:]))/(len(gs)-1))
 print('firsts',c.Counter(r['roles'] for r in turns(gs) if r.get('mode')=='first' and r['roles'] not in pairs))
 print('promoted lines',sum(r['wasPromoted'] for r in plays))
 print('early serials',c.Counter((r['series'],r['step']) for r in plays if r.get('series') in ['ice','elastic','salt','crumbs']))
 print('minimal',len([g for g in gs if not interesting(sent(g['outcomes']))]),len([g for g in gs if not any(t['duet']=='paired' for t in sent(g['outcomes']))]),'max gap',max((b['at']-a['at'],a['at'],b['at'],g['game']) for g in gs for a,b in zip(sent(g['outcomes']),sent(g['outcomes'])[1:])))
for g in at():
 for t in sent(g['outcomes']):
  if t['wasPromoted'] and t['duet']=='aside':print(g['variant'],t['at'],t['san'],text(t))
for g in at('bughouse'):
 for t in sent(g['outcomes']):
  if t.get('context','').startswith('repeat') or t.get('context') in ('deliverAgain','crownBack'):
   print(g['game'],t['at'],t['san'],text(t))
