// Pass the two inspect.mjs output logs in the order original, current.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
function measurements(path){
  const data=new Map()
  for(const line of readFileSync(path,'utf8').split('\n')){
    if(!line.startsWith('{"width"'))continue
    const {width,dpr,index,seat,scores}=JSON.parse(line)
    if(!scores)continue
    for(const score of scores){
      const key=[width,dpr,index,seat,score.square].join('/')
      assert.ok(!data.has(key))
      data.set(key,{width,dpr,index,seat,...score})
    }
  }
  assert.ok(data.size)
  return data
}
const [original,current]=process.argv.slice(2,4).map(measurements)
assert.equal(original.size,current.size)
const groups=new Map()
for(const [key,now] of current){
  const before=original.get(key)
  assert.equal(before?.role,now.role)
  assert.equal(before?.color,now.color)
  const group=[now.width,now.dpr,now.color,now.role]
  for(const seat of ['both',now.seat]){
    const name=[...group,seat].join(' ')
    if(!groups.has(name))groups.set(name,[])
    groups.get(name).push([before,now])
  }
}
console.log('width DPR color role seat samples mean-before mean-after delta-% gains min-median max-median')
for(const name of [...groups.keys()].sort()){
  const pairs=groups.get(name)
  const mean=i=>pairs.reduce((n,pair)=>n+pair[i].average,0)/pairs.length
  const delta=100*(mean(1)/mean(0)-1)
  const gains=pairs.filter(([a,b])=>b.average>a.average).length
  const medians=pairs.map(([,b])=>b.p50)
  console.log(name,pairs.length,mean(0).toFixed(2),mean(1).toFixed(2),delta.toFixed(1),gains,Math.min(...medians),Math.max(...medians))
}
if(process.argv.length===6){
  const [before,after]=process.argv.slice(4).map(path=>readFileSync(path,'utf8').trim().split('\n').map(row=>JSON.parse(row)))
  assert.equal(before.length,after.length)
  for(let i=0;i<before.length;i++){
    const {triangles:prior,...a}=before[i],{triangles:now,...b}=after[i]
    assert.deepEqual(a,b,'draw count or samples changed')
    assert.ok(now<=prior)
    console.log(a.width,a.dpr,a.side,a.calls,'calls, triangles',prior,now,a.pixels,'matching samples')
  }
}
