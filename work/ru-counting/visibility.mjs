import {readFileSync} from 'node:fs'
const read=name=>JSON.parse(readFileSync(new URL('.cache/prop-'+name+'.json',import.meta.url),'utf8'))
const samples=['file-phone','rank-phone','diagonal-phone','black-phone','black-desktop','file-phone-detail','rank-phone-fast'].flatMap(read)
for(const zoom of [true,false]){
  const view=samples.filter(r=>r.autoZoom===zoom)
  for(const [target,start,end] of [['Bishop hides',.339,.411],['Bishop peeks',.451,.607],['King hides',.778,.81],['King peeks',.873,.909]]){
    const cues=view.filter(r=>r.t>=start&&r.t<=end)
    const weakest=cues.reduce((a,b)=>a.px<b.px?a:b)
    console.log(zoom?'Close-up':'Board',target,cues.length,'samples, minimum',weakest.px.toFixed(1),'px²',
      weakest.style,weakest.key,weakest.seat,weakest.t)
    if(!weakest.px)process.exitCode=1
  }
}
// The hand intentionally covers one eye. Count the part of the expression
// still drawn by the actor's face after both of their own hands are in place.
for(const [actor,mark] of [['lead',.498],['face',.498],['lead',.593],['face',.593],['lead',.873]]){
  const rows=samples.filter(r=>r.autoZoom&&!r.cover&&r.t===mark)
  const visible=r=>r[actor]/Math.max(1,r[actor+'Area'])
  const worst=rows.reduce((a,b)=>visible(a)<visible(b)?a:b)
  console.log(actor==='face'?'Bishop':'King',mark,rows.length,'regular faces, least visible',visible(worst).toFixed(3),
    worst.style,worst.key,worst.seat)
}
const crop=samples.filter(r=>r.crop).length,caption=samples.filter(r=>r.caption).length
console.log(samples.length,'samples',crop,'cropped',caption,'covered by dialogue')
if(crop||caption)process.exitCode=1
