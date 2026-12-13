import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const [before,after]=['before','after'].map(dir=>JSON.parse(readFileSync('work/ru-palms/screens/'+dir+'/frames.json')))
let count=0
assert.deepEqual(Object.keys(before),Object.keys(after))
for(const [name,a] of Object.entries(before)){
  const b=after[name]
  assert.deepEqual(a.anchors,b.anchors,name)
  assert.equal(a.full.calls,b.full.calls,name)
  assert.ok(a.full.triangles>=b.full.triangles,name)
  count+=a.anchors.length
  console.log(name,a.full.calls,'draws',a.full.triangles,'to',b.full.triangles,'triangles')
  for(const result of [a,b])if(result.full.calls!==result.calls){
    console.log('  Last game draw',result.calls,result.triangles,'frame trim',result.full.boardFrame)
  }
}
console.log(count,'matching hand transforms in',Object.keys(before).length,'frames')
