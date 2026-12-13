import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, Vector3 } from 'three'
import { captureName, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, opposite } from '../choreography/motion'
import { studio, styles } from '../ru-door-knock/model'
import { highFive } from '../ru-staging/highFive'
import { contact, setup } from './fixture'

const base:MoveSpec={role:'p',captured:'p',encore:true,seed:43,distance:Math.SQRT2}

test('Two counts, a clean throw, and the one who stays has won both shifts',()=>{
  assert.equal(captureName(base),'Rock, paper, payroll')
  assert.equal(highFive(base),false)
  assert.equal(highFive({...base,encore:false}),true)
  for(const cameraSide of [-1,1] as const)for(const style of styles){
    const spec={...base,cameraSide,style}
    const paper=(t:number)=>sampleMove(spec,t), rock=(t:number)=>sampleVictim(spec,t)
    for(const [player,side] of [[paper,cameraSide],[rock,opposite(cameraSide)]] as const){
      for(const [lift,drop] of [[.16,.232],[.302,.361]]){
        const high=glove(player(lift),side),low=glove(player(drop),side)
        assert.equal(high.gesture,'fist')
        assert.equal(low.gesture,'fist')
        assert.ok(high.y-low.y>.285)
      }
    }
    for(const t of [.456,.48,.502]){
      assert.equal(glove(paper(t),cameraSide).gesture,'open')
      assert.equal(glove(rock(t),opposite(cameraSide)).gesture,'fist')
      assert.equal(paper(t).advance,0)
      assert.equal(rock(t).scale,1)
    }
    assert.equal(paper(.49).face,'smug')
    assert.equal(paper(.605).face,'shock')
    assert.equal(rock(.605).face,'smug')
    assert.equal(rock(.648).scale,1)
    assert.ok(rock(.698).pitch<-2.4)
    assert.equal(rock(.752).scale,0)
    assert.equal(paper(.795).advance,1)
    assert.equal(paper(.795).face,'sad')
    assert.deepEqual(paper(1),restPose(1))
  }
})

test('Two distinct hands, one printed clock at first, then two while the loser rolls',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [false,true]){
    const f=setup(style,side,photo?44:41,photo,photo,false)
    try{
      f.pose(.475)
      const palm=f.lead.handAnchor(side)
      const fist=f.partner.handAnchor(opposite(side))
      const distance=new Vector3().setFromMatrixPosition(fist.matrixWorld).distanceTo(new Vector3().setFromMatrixPosition(palm.matrixWorld))
      assert.ok(distance>.3)
      const day=f.props.root.getObjectByName('Day shift')!
      const night=f.props.root.getObjectByName('Night shift')!
      const print=()=>new Vector3(0,0,1).transformDirection(day.matrixWorld)
        .dot(new Vector3(0,0,1).transformDirection(night.matrixWorld))
      assert.equal(day.visible,false)
      f.pose(.536)
      assert.ok(day.visible&&print()<-.99)
      f.pose(.605)
      assert.ok(print()>.98)
      assert.ok(contact(f)<.012)
      const pose=night.matrixWorld.toArray()
      f.pose(.755)
      assert.ok(!f.partner.root.visible&&day.visible&&print()>.99)
      f.pose(.92)
      assert.equal(day.visible,false)
      f.pose(.605,true)
      assert.deepEqual(night.matrixWorld.toArray(),pose)
      f.spec.reduced=true
      f.pose(.605)
      f.props.root.traverseVisible(o=>assert.ok(!(o instanceof Mesh)))
      f.spec.reduced=false
      f.pose(.605)
      assert.deepEqual(night.matrixWorld.toArray(),pose)
    }finally{f.dispose()}
  }
}))
