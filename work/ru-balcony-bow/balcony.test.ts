import assert from 'node:assert/strict'
import test from 'node:test'
import { Vector3 } from 'three'
import { captureName, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, opposite } from '../choreography/motion'
import { gap, studio, styles } from '../ru-door-knock/model'
import { setup } from './fixture'

test('The order gets two attempts at a seat and one indignant answer', () => {
  for (const cameraSide of [-1,1] as const) for (const crowded of [true,false]) {
    for (const photo of [true,false]) for (const distance of [1,Math.SQRT2,3,7,7*Math.SQRT2]) for (const style of styles) {
      const spec:MoveSpec={role:'q',captured:'r',distance,style,crowded,photo,cameraSide,seed:43,propSide:opposite(cameraSide)}
      const queen=(t:number)=>sampleMove(spec,t)
      const rook=(t:number)=>sampleVictim(spec,t)
      const cue=(t:number)=>glove(queen(t),cameraSide)
      assert.equal(captureName(spec),'Bring the house down')
      assert.equal(cue(.269).gesture,'open')
      assert.ok(cue(.269).y>cue(.442).y+.125)
      assert.ok(cue(.442).y>cue(.609).y+.035)
      assert.ok(cue(.609).y>.22)
      for (const t of [.442,.471,.502,.534,.572,.604,.609]) {
        assert.equal(cue(t).gesture,'point')
        assert.ok(cameraSide*cue(t).roll < -2.4)
        assert.notEqual(glove(queen(t),opposite(cameraSide)).gesture,'point')
        assert.equal(queen(t).advance,queen(.269).advance)
      }
      assert.ok(rook(.44).stretch>1)
      assert.ok(rook(.501).stretch<.81)
      assert.equal(rook(.501).blink,1)
      assert.equal(queen(.56).face,'oops')
      assert.equal(rook(.56).face,'angry')
      assert.ok(rook(.56).stretch>1)
      for (const h of [rook(.56).left,rook(.56).right]) {
        assert.equal(h.gesture,'open')
        assert.ok(h.y>.192)
      }
      assert.equal(rook(.686).blink,1)
      assert.ok(rook(.686).stretch<rook(.501).stretch)
      assert.equal(rook(.692).scale,1)
      assert.equal(rook(.778).scale,0)
      assert.equal(queen(.864).advance,1)
      assert.equal(queen(.97).face,'neutral')
      assert.deepEqual(queen(1),restPose(1))
      spec.reduced=true
      assert.equal(cue(.47).gesture,'fist')
      assert.equal(rook(.56).scale,0)
    }
  }
})

test('The camera-side hand stays high and the two actors stay apart in rehearsal', () => studio(()=>{
  for (const style of styles) for (const side of [-1,1] as const) for (const photo of [true,false]) {
    const {lead,partner,props,pose,dispose}=setup(style,side,side===1?41:42,photo,photo,photo)
    try {
      const palm=lead.handAnchor(side)
      const at=()=>palm.getWorldPosition(new Vector3())
      pose(.269)
      const high=at()
      pose(.442)
      const low=at()
      assert.ok(high.y>low.y+.1,[style,side,photo,high.y,low.y].join(' '))
      assert.ok(low.z>lead.root.position.z+.3)
      for(const t of [.44,.471,.502,.52,.534,.572,.604,.609,.686,.75]){
        pose(t)
        if(t<=.609)assert.ok(at().y>.53,[style,side,photo,t,at().y].join(' '))
        assert.ok(!props.root.children.some(m=>m.visible))
        const d=gap(lead.root,partner.root)
        assert.ok(d.dist>0,[style,side,photo,t,d.dist].join(' '))
      }
      pose(.442,true)
      assert.ok(at().distanceTo(low)<1e-9)
      pose(.79)
      assert.ok(!partner.root.visible)
    } finally {
      dispose()
    }
  }
}))
