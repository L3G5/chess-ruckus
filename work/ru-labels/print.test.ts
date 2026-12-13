import assert from 'node:assert/strict'
import test from 'node:test'
import {Cameo} from '../../src/art/cameo'
import {actor,studio,styles} from '../ru-door-knock/model'

test('promotion and undo move the same private print and dispose it exactly once',()=>studio(()=>{
  for(const cast of styles)for(const square of [0,1,2,3]){
    const pawn=actor(cast,8)
    const promoted=actor(cast,square)
    pawn.setPhoto('piece A')
    assert.equal(pawn.takePhoto('different photo'),undefined)
    const print=pawn.takePhoto('piece A')
    assert.ok(print instanceof Cameo)
    let disposed=0
    const map=print.picture.material.map!
    map.addEventListener('dispose',()=>{disposed++})
    assert.equal(print.parent,null)
    const scale=print.scale.x
    pawn.dispose()
    promoted.setPhoto('piece A',print)
    assert.equal(disposed,0)
    assert.equal(promoted.root.getObjectById(print.id),print)
    assert.equal(print.picture.material.map,map)
    const back=actor(cast,8)
    back.setPhoto('piece A',promoted.takePhoto('piece A'))
    promoted.dispose()
    assert.equal(disposed,0)
    assert.equal(back.root.getObjectById(print.id),print)
    assert.equal(print.scale.x,scale)
    back.setPhoto()
    assert.equal(disposed,1)
    assert.equal(print.parent,null)
    back.dispose()
    assert.equal(disposed,1)
  }
}))
