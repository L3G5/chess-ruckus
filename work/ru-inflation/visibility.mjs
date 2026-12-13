// Aggregate only this run's inputs. Extra one-off camera trials may
// live beside them in .cache without affecting the totals.
import {readFileSync} from 'node:fs'
const names=['reply-phone','edge-phone','centre-phone','far-phone','far-desktop','centre-phone-detail','edge-phone-fast']
const read=name=>JSON.parse(readFileSync(new URL('.cache/prop-'+name+'.json',import.meta.url),'utf8'))
const samples=names.flatMap(read)
for(const zoom of [true,false]){
  const viewing=samples.filter(r=>r.autoZoom===zoom)
  for(const [target,start,end] of [['Bellows',.163,.333],['Air hose',.338,.431],['Gold star',.46,.54],['Court dress',.55,.622]]){
    const cues=viewing.filter(r=>r.target===target&&r.t>=start&&r.t<=end)
    const weakest=cues.reduce((a,b)=>a.px<b.px?a:b)
    console.log(zoom?'Close-up':'Board',target,cues.length,'samples, minimum',weakest.px.toFixed(1),'px²',
      weakest.style,weakest.source,weakest.seat,weakest.t)
    if(zoom&&!weakest.px)process.exitCode=1
  }
}
for(const [actor,mark] of [['lead',.5],['face',.5],['lead',.845],['lead',.903]]){
  const faces=samples.filter(r=>r.autoZoom&&!r.cover&&r.t===mark)
  const fractions=faces.map(r=>r[actor]/Math.max(1,r[actor+'Area']))
  console.log(actor==='face'?'Pawn':'King',mark,faces.length,'regular faces, least visible',Math.min(...fractions).toFixed(3))
}
console.log(samples.length,'samples',samples.filter(r=>r.crop).length,'cropped',samples.filter(r=>r.caption).length,'covered by dialogue')
if(samples.some(r=>r.caption||r.crop))process.exitCode=1
