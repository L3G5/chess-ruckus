import assert from 'node:assert/strict'
import test from 'node:test'
import { captureName, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { finish, glove, mirror, opposite } from '../choreography/motion'
import { studio, styles } from '../ru-door-knock/model'
import { coverGap, setup } from './fixture'

test('The king follows both feints, checks his crown and looks down for the pawn',()=>{
  for (const style of styles) for (const cameraSide of [-1,1] as const) for (const seed of [41,43]) {
    for (const distance of [1,Math.SQRT2]) for (const crowded of [false,true]) for (const photo of [false,true]) {
      const spec:MoveSpec = {role:'k',captured:'p',style,seed,cameraSide,distance,crowded,photo}
      const k = (t:number) => sampleMove(spec,t)
      const p = (t:number) => sampleVictim(spec,t)
      assert.equal(captureName(spec),'The royal shield')
      assert.equal(k(.135).face,'scared')
      assert.ok(k(.258).stretch < .77 && k(.375).stretch < k(.258).stretch)
      assert.ok((k(.258).side-k(.375).side)*mirror(seed)>0)
      assert.ok((p(.213).side-p(.331).side)*mirror(seed)<0)
      assert.ok(glove(p(.258),cameraSide).y > glove(p(.258),opposite(cameraSide)).y+.26)
      assert.equal(p(.442).face,'oops')
      assert.ok(p(.442).headPitch<0)
      assert.ok(p(.48).stretch<p(.442).stretch)
      for (const side of [-1,1] as const) {
        const palm=glove(p(.547),side)
        assert.equal(palm.gesture,'open')
        assert.ok((palm.cup??0)<-1.3)
      }
      assert.equal(p(.484).lift,finish({...p(.484),lift:0},'p').lift)
      assert.ok(p(.547).lift>.58)
      assert.equal(k(.547).face,'shock')
      assert.ok(k(.572).stretch < k(.547).stretch-.09)
      assert.equal(p(.625).face,'shock')
      assert.equal(p(.638).scale,1)
      assert.ok(Math.abs(p(.7).roll)>1.5)
      assert.equal(p(.741).scale,0)
      assert.ok(glove(k(.711),cameraSide).y>.6)
      assert.ok((k(.711).lookY??0)>.92)
      assert.ok(k(.794).lift>0)
      assert.equal(k(.795).advance,1)
      assert.equal(k(.795).lift,0)
      assert.equal(Math.abs(k(.795).side),0)
      assert.ok((k(.835).lookY??0)<-.93)
      assert.deepEqual(k(1),restPose(1))
    }
  }
})

test('Both palms cover the cross from either seat, even after rewind and a change of draw order',()=>studio(()=>{
  for (const style of styles) for (const seat of [-1,1] as const) for (const photo of [false,true]) {
    for (const seed of [41,42,43,44]) {
      const {pose,spec,lead,partner,props,dispose} = setup(style,seat,seed,photo,seed>42,seed%2===1)
      const palms = () => [-1,1].map(side=>partner.handAnchor(side===-1?-1:1).matrixWorld.toArray())
      try {
        for (const t of [.547,.557,.572,.591,.603,.615,.624]) {
          const sampled=pose(t)
          assert.deepEqual(sampled,sampleVictim(spec,t))
          for (const side of [-1,1] as const) {
            const gap=coverGap(lead,partner,side,style)
            assert.ok(Math.abs(gap)<.006,[style,seat,photo,seed,t,side,'gap',gap].join(' '))
          }
          assert.ok(!props.root.children.some(m=>m.visible))
        }
        const clasp=palms()
        pose(.795)
        assert.equal(partner.root.visible,false)
        pose(.331,true)
        pose(.624,true)
        assert.deepEqual(palms(),clasp)
        pose(.548,true)
        pose(.624)
        assert.deepEqual(palms(),clasp)
      } finally {dispose()}
    }
  }
}))

test('Reduced motion skips the jump and keeps the king on the board',()=>{
  const spec:MoveSpec={role:'k',captured:'p',seed:42,distance:Math.SQRT2,reduced:true}
  for(const t of [.135,.258,.375,.547,.625,.711,.795]){
    const lead=sampleMove(spec,t),guest=sampleVictim(spec,t)
    assert.equal(lead.lift,0)
    assert.equal(guest.lift,0)
    assert.equal(guest.right.cup,undefined)
    assert.equal(guest.left.cup,undefined)
    assert.equal(lead.face,'neutral')
  }
  assert.equal(sampleVictim(spec,.547).scale,0)
  assert.deepEqual(sampleMove(spec,1),restPose(1))
})
