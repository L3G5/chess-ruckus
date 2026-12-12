import {readFileSync,existsSync} from 'node:fs'
import {dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
const base=dirname(fileURLToPath(import.meta.url))+'/screens/'
const load=name=>existsSync(base+name+'.json')?JSON.parse(readFileSync(base+name+'.json')):[]
const round=n=>Number(n.toFixed(2)),sum=a=>a.reduce((acc,b)=>acc+b,0)
const groups=(input,key)=>[...input.reduce((acc,r)=>{
 const k=key(r);if(!acc.has(k))acc.set(k,[]);acc.get(k).push(r);return acc
},new Map())]
const view=r=>r.a+'/'+r.o
const styles=['medieval','modern','court','festival']
const stylesArg=process.argv.slice(2)
for(const style of (stylesArg.length?stylesArg:styles)){
 for(const task of ['matrix','idle']){
   const all=load(task+'-'+style)
   if(!all.length) continue
   const table=[]
   for(const [angle,rows] of groups(all,view)){
     const cast=rows.flatMap(r=>r.cast),n=cast.length
     const count=f=>cast.filter(f).length
     const t=k=>count(r=>r[k]?.[0]!=null)
     const err=k=>round(100*sum(cast.map(r=>r[k]?.[1]??0))/(n*8))
     const blocked=r=>r.center!=null
     const points=cast.map(r=>r.cross||0)
     const byBoard=rows.map(row=>row.cast.filter(blocked).length)
     table.push({angle,n,head:count(r=>r.head!=null),chest:count(r=>r.chest!=null),base:count(r=>r.base!=null),
      centers:count(blocked),nonP:count(r=>blocked(r)&&r.role!=='p'),max:Math.max(...byBoard),partial:count(r=>r.cross),self:count(r=>r.self),blockedPct:round(sum(points)*100/(9*n)),
      headTap:t('headTap'),bodyTap:t('bodyTap'),medalTap:t('medalTap'),faceTap:t('faceTap'),body6:err('bodyTap'),medal6:err('medalTap'),face6:err('faceTap')})
   }
   console.log(task,style)
   console.table(table)
   if(task==='matrix'&&all[0].cast[0].medalTap){
     for(const [angle,rows] of groups(all.filter(r=>(!r.o&&r.a!==56)||r.a===60&&Math.abs(r.o)===6),view)){
       console.log(angle,groups(rows,r=>r.group).map(([group,series])=>{
         const side=id=>series.filter(r=>r.seat===id).flatMap(r=>r.cast).filter(c=>c.center!=null).length
         return group+'='+side('w')+'/'+side('b')
       }).join(' '))
     }
   }
 }
}
for(const style of (stylesArg.length?stylesArg:styles)){
 const packets=load('extra-'+style)
 if(!packets.length)continue
 const report=[]
 for(const [angle,rows] of groups(packets,view)){
   const low=rows.slice().sort((a,b)=>a.edge-b.edge)[0]
   console.log(style,angle,'closest vertex',low.edge,low.key,low.seat,low.near)
   for(const [width,tests] of groups(rows.flatMap(r=>r.sizes||[]),s=>s.width)){
     const row={angle,width}
     for(const k of ['chest','face','medal','move','drop']){
       const total=field=>sum(tests.map(t=>t[k]?.[field]||0))
       row[k]=total('miss')+'/'+total('n')+' / '+round(total('jitter')*100/(8*total('n')))+'%'
     }
     report.push(row)
   }
 }
 if(report.length)console.table(report)
}
for(const style of (stylesArg.length?stylesArg:styles)){
 const rows=load('exhaustive-'+style)
 if(!rows.length)continue
 const matrix=load('matrix-'+style)
 let matched=0
 for(const {key,seat,cast,a} of matrix.filter(r=>!r.o&&r.group==='960'&&[54,60,62,64,66].includes(r.a))){
    const actual=rows.find(r=>r.seat===seat&&r.a===a&&r.i===Number(key.split('-')[1]))
    if(actual.centers!==cast.filter(c=>c.center!=null).length||actual.partial!==cast.filter(c=>c.cross||c.self).length||actual.points!==sum(cast.map(c=>c.cross+c.self)))throw Error('Disagreement '+style+' '+key+' '+a+' '+seat)
    matched++
 }
 console.log(style,'direct vs lookup matches:',matched)
 const report=[]
 for(const [a,series] of groups(rows,r=>r.a)){
   report.push({a,boards:series.length,anyCenter:series.filter(r=>r.centers).length,anyPoint:series.filter(r=>r.partial).length,
    centers:sum(series.map(r=>r.centers)),max:Math.max(...series.map(r=>r.centers)),partial:sum(series.map(r=>r.partial)),points:sum(series.map(r=>r.points)),
    worst:series.slice().sort((r,s)=>s.centers-r.centers||s.points-r.points)[0].i})
 }
 console.table(report)
}
for(const style of (stylesArg.length?stylesArg:styles)){
 const rows=load('detail-'+style)
 if(!rows.length)continue
 const report=[]
 for(const [a,series] of groups(rows,r=>r.a)){
  const heads=series.filter(r=>r.key==='classic').flatMap(r=>r.heads),n=sum(series.map(r=>r.n))
  const bounds=series.flatMap(r=>r.margins||[])
  report.push({a,n,miss:sum(series.map(r=>r.miss)),jitterPct:round(sum(series.map(r=>r.jitter))*100/(8*n)),
    headWidth:[Math.min(...heads.map(r=>r.w)),Math.max(...heads.map(r=>r.w))].join('–'),
    headHeight:[Math.min(...heads.map(r=>r.h)),Math.max(...heads.map(r=>r.h))].join('–'),
    tableEdge:Math.min(...bounds.map(b=>b.edge)),actorEdge:Math.min(...bounds.map(b=>b.actor))})
 }
 console.log(style,'390px active-team head probes and all viewport margins')
 console.table(report)
}
