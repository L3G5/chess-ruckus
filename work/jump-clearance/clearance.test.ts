import assert from 'node:assert/strict'
import test from 'node:test'
import {jumpWeight,promotionRoom} from '../../src/art/jump'
import {analyze} from './measure.mjs'

test('a new knight stays in frame until the promoted piece lands',()=>{
  assert.equal(jumpWeight(0,true),0)
  assert.equal(jumpWeight(.35,true),0)
  assert.equal(jumpWeight(.865,true),1)
  assert.ok(jumpWeight(.9,true)>.89)
  assert.equal(jumpWeight(1,true),0)
  const view={height:600,mini:false,where:()=>({x:0,y:120})}
  for(const role of ['q','n','r','b'] as const)assert.equal(promotionRoom(view,60,role),0)
})

for(const mini of [false,true])test('both seats keep far-side drops, castles and promotions visible on the '+(mini?'partner board':'main board'),()=>{
  const stats=analyze({mini,sets:['court','festival'],frames:35,seeds:[43],photo:true,
    pick:(label:string,turn:{result:{move:{to:number}}})=>['promote-q','promote-n','drop-r','drop-n','castle'].includes(label)&&
      (label==='castle'||turn.result.move.to%8!==0)})
  assert.equal(stats.length,64)
  for(const sample of stats){
    assert.ok(sample.clearance>0,JSON.stringify(sample))
    assert.ok(sample.room<.16)
  }
})
