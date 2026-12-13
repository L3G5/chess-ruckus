// The camera and gesture checks run at both speeds. Read only the fixtures
// in evidence.sh, even if the folder also holds earlier rehearsal takes.
import {readFileSync} from 'node:fs'
const read=name=>JSON.parse(readFileSync(new URL('.cache/prop-'+name+'.json',import.meta.url),'utf8'))
const samples=['file-phone','rank-phone','diagonal-phone','black-phone','black-desktop','file-phone-detail','rank-phone-fast'].flatMap(read)
for(const zoom of [true,false]){
  const view=samples.filter(r=>r.autoZoom===zoom)
  for(const [target,start,end] of [['Flying link',.309,.389],['First link',.408,.478],['Flying link',.541,.601],
    ['Second link',.667,.76],['First link',.816,.858],['Second link',.886,.916]]){
    const cues=view.filter(r=>r.target===target&&r.t>=start&&r.t<=end)
    const weakest=cues.reduce((a,b)=>a.px<b.px?a:b)
    console.log(zoom?'Close-up':'Board',target,cues.length,'samples, minimum',weakest.px.toFixed(1),'px²',
      weakest.style,weakest.source,weakest.seat,weakest.t)
    if(!weakest.px)process.exitCode=1
  }
}
for(const [actor,mark] of [['lead',.578],['face',.578],['lead',.858],['lead',.916]]){
  const rows=samples.filter(r=>r.autoZoom&&!r.cover&&r.t===mark&&(actor==='lead'||r.style!=='court'))
  const fractions=rows.map(r=>r[actor]/Math.max(1,r[actor+'Area']))
  console.log(actor==='face'?'Knight':'King',mark,rows.length,'regular faces, least visible',Math.min(...fractions).toFixed(3))
}
const crop=samples.filter(r=>r.crop).length,caption=samples.filter(r=>r.caption).length
console.log(samples.length,'samples',crop,'cropped',caption,'covered by dialogue')
if(crop||caption)process.exitCode=1
