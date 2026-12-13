import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const rows=(version,task)=>JSON.parse(readFileSync(new URL('./screens/'+version+'-'+task+'.json',import.meta.url)))
const before=rows('before','audit'),after=rows('after','audit')
const key=({id,style,seed,photo})=>[id,style,seed,photo]
assert.deepEqual(before.map(key),after.map(key))
assert.equal(after.length,320)
const median=series=>{
  const a=series.sort((x,y)=>x-y)
  return (a[(a.length-1)>>1]+a[a.length>>1])/2
}
for(const prefix of ['n','drop-']){
  const old=before.filter(r=>r.id.startsWith(prefix)),current=after.filter(r=>r.id.startsWith(prefix))
  const gain=current.map((r,i)=>r.poster/old[i].poster)
  assert.ok(Math.min(...gain)>1.25)
  console.log(prefix,old.length,'median poster height',median(old.map(r=>r.poster)),median(current.map(r=>r.poster)),
    'median gain',median(gain))
}
for(const takes of [before,after]){
  const peaks=takes.flatMap(r=>r.peaks.flat().map(p=>p.max))
  console.log('Outside frame',peaks.filter(n=>n>1).length,'of',peaks.length,'maximum',Math.max(...peaks))
}
const original=rows('before','scan')
const changes=rows('after','scan').filter(r=>original.find(b=>b.id===r.id).frame!==r.frame)
assert.deepEqual(changes.map(r=>r.id).sort(),[...new Set(after.map(r=>r.id))].sort())
console.log('Unchanged move and special posters',original.length-changes.length)
const old=rows('before','stills')
console.table(rows('after','stills').map((row,i)=>({
  name:row.name,before:old[i].actorHeight,after:row.actorHeight,
  photoBefore:old[i].marker,photoAfter:row.marker,
})))
