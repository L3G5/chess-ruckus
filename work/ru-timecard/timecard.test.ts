import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4,Vector3} from 'three'
import {sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {studio,styles} from '../ru-door-knock/model'
import {setup,palm,relativeHeight} from './studio'
import {drop,land,peel,press,squash} from './marks'

test('the pawns stick to the ink and fall back to the board before leaving',()=>{
  for(const seed of [33,42,43,101])for(const style of styles)for(const distance of [1,2,7]){
    const spec:MoveSpec={role:'r',captured:'p',style,distance,seed}
    const victim=(t:number)=>sampleVictim(spec,t)
    assert.equal(victim(press).stretch,1)
    assert.ok(victim(squash).stretch<.5)
    assert.equal(victim(squash).blink,1)
    assert.ok(victim(peel).lift>.17)
    assert.ok(victim(drop).lift<.05)
    assert.equal(victim(drop).scale,1)
    assert.ok(sampleMove(spec,peel).lift>.1)
    assert.equal(sampleMove(spec,land).advance,1)
    assert.equal(victim(.771).scale,0)
  }
})

test('the gripped surface meets each pawn under the pad, including hats and portraits',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const far of [false,true]){
    const {pose,pawn,rook,props,dispose}=setup(style,side,far?42:43,far,far)
    try{
      pose(.364)
      const stamp=props.root.getObjectByName('Clocking stamp')!
      const pass=props.root.getObjectByName('Fresh impression')!
      assert.ok(stamp.visible)
      assert.equal(pass.visible,false)
      const hand=palm(rook,side,stamp)
      assert.ok(hand<.01,style+' grip '+hand)
      const repeated=new Matrix4()
      for(const t of [press,.479,squash,.53,.553,.59,peel]){
        pose(t)
        const height=relativeHeight(pawn.head,stamp)
        assert.ok(height<=0&&height>=-.006,style+' '+height)
        assert.ok(palm(rook,side,stamp)<.01)
        if(t===squash)repeated.copy(stamp.matrixWorld)
      }
      pose(drop)
      assert.ok(pass.visible)
      assert.ok(new Vector3().setFromMatrixPosition(pass.matrixWorld).y>
        new Vector3().setFromMatrixPosition(pawn.head.matrixWorld).y+.18)
      pose(squash,true)
      assert.ok(!pass.visible)
      assert.deepEqual(stamp.matrixWorld,repeated)
    }finally{
      dispose()
    }
  }
}))
