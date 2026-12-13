// Read only the intended runs, even if drafts exist beside them.
import {readFileSync} from 'node:fs'
const read=name=>JSON.parse(readFileSync(new URL('.cache/prop-'+name+'.json',import.meta.url),'utf8'))
const runs=['file-phone','rank-phone','diagonal-phone','black-phone','black-desktop','file-phone-detail','rank-phone-fast']
const samples=runs.flatMap(name=>{
  const rows=read(name)
  if(rows.some(r=>r.count!==30))throw Error('Missing cast member')
  const margin=r=>Math.min(...rows.filter(x=>x.autoZoom===r).map(x=>x.margin))
  console.log(name,rows.length,'frames, minimum margin in close-up',margin(true),'and wide',margin(false))
  return rows
})
for(const zoom of [true,false]){
  const view=samples.filter(r=>r.autoZoom===zoom)
  for(const [target,start,end] of [['piano',.163,.607],['penny',.298,.551],['quaver',.433,.515],['lid',.596,.621],
    ['piano',.455,.455],['penny',.455,.455],['quaver',.455,.455]]){
    const cues=view.filter(r=>r.t>=start&&r.t<=end)
    const weakest=cues.reduce((a,b)=>a[target]<b[target]?a:b)
    console.log(zoom?'Close-up':'Board',target,cues.length,'samples, minimum',weakest[target].toFixed(1),'px²',
      weakest.style,weakest.source,weakest.seat,weakest.t,'hidden',cues.filter(r=>!r[target]).length)
    if(zoom&&!weakest[target])process.exitCode=1
  }
}
for(const [actor,mark] of [['lead',.455],['face',.455],['lead',.868]]){
  const rows=samples.filter(r=>r.autoZoom&&!r.cover&&r.t===mark)
  const fractions=rows.map(r=>r[actor]/Math.max(1,r[actor+'Area']))
  console.log(actor==='face'?'Queen':'King',mark,rows.length,'regular faces, least visible',Math.min(...fractions).toFixed(3))
}
const crop=samples.filter(r=>r.crop).length,caption=samples.filter(r=>r.caption).length
console.log(samples.length,'samples',crop,'cropped',caption,'covered by dialogue')
if(crop||caption)process.exitCode=1
