import{readFileSync} from 'node:fs'
export const shots=name=>JSON.parse(readFileSync(new URL(name+'.log',import.meta.url),'utf8'))
export function metrics(shot){
 const contact=shot.rows.filter(s=>s.prop),hits=shot.rows.filter(s=>s.hits.length)
 const times=kind=>hits.filter(s=>s.hits.some(h=>h.match(kind))).length
 const total=fn=>contact.reduce((s,r)=>s+fn(r),0)
 return {id:[shot.key,shot.seat,shot.sign,shot.style].join('-'),i:shot.index,hit:hits.length,
   body:times(/^[a-h][1-8]/),pole:times(/^[a-h][1-8]-(pole|block)$/),victim:times(/^victim/),self:times(/^self/),
   who:[...new Set(hits.flatMap(h=>h.hits.map(s=>s.split('-')[0])))].join(','),
   first:hits[0]?.q,last:hits.at(-1)?.q,
   area:total(s=>s.prop[2]),pct:Math.floor(100*total(s=>s.prop[2])/Math.max(1,total(s=>s.prop[0]))),
   other:Math.floor(100*total(s=>s.prop[1])/Math.max(1,total(s=>s.prop[0]))),face:total(s=>s.eyes[0]),stage:total(s=>s.total),drift:+Math.max(...shot.rows.map(s=>s.drift)).toFixed(6)}
}
if(process.argv[1]?.endsWith('/summary.mjs'))for(const file of process.argv.slice(2)){
 const rows=shots(file).map(metrics)
 if(!process.env.QUIET)for(const r of rows)console.log(r.i,r.id,r.hit,r.who,r.first,r.last,r.area,r.pct,r.other,r.face)
 for(const id of [...new Set(rows.map(s=>s.i))]){
  const r=rows.filter(m=>m.i===id)
  const sum=key=>r.reduce((n,m)=>n+m[key],0)
  console.log(file,id,...['pole','body','victim','self','area','face','stage'].map(k=>k+'='+sum(k)),
    'min%='+Math.min(...r.map(m=>m.pct)),'max drift',Math.max(...r.map(m=>m.drift)))
 }
}
