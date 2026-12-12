import json,sys,statistics as s,collections
for path in sys.argv[1:]:
  print(path)
  rows = [json.loads(row) for row in open(path)]
  for row in rows:
    st=row['stats']
    print(st['seed'],st['index'],st['plies'],st['repeat'],st['zero'],st['depth'],st['maxMs'],st['captures'],st['drops'],st['castles'],st['outcome'])
  for lv in sorted(set([r['level'] for row in rows for r in row['records']])):
    rr = [r for row in rows for r in row['records'] if r['level']==lv and r['source']=='search']
    print(lv, len(rr), 'depth', collections.Counter(r['depth'] for r in rr), 'ms med max',s.median(r['ms'] for r in rr),max(r['ms'] for r in rr))
  for row in rows:
    if row['stats']['repeat']>=3:
      print(row['stats']['seed'],' '.join(m['san'] for m in row['records'][-30:]))
