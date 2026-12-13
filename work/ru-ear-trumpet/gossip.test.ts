import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3} from 'three'
import {captureName,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {studio,styles} from '../ru-door-knock/model'
import {gripDistance,ringDistance,setup} from './fixture'
import {cover,gap,horn,land} from './marks'

test('The whisperer is caught at full size before the back row asks for more',()=>{
  for(const cameraSide of [-1,1] as const)for(const distance of [Math.SQRT2,2*Math.SQRT2,7*Math.SQRT2]){
    const spec:MoveSpec={role:'b',captured:'b',distance,seed:41,cameraSide,propSide:opposite(cameraSide)}
    assert.equal(captureName(spec),'Two solemn vows')
    const winner=(t:number)=>sampleMove(spec,t)
    const guest=(t:number)=>sampleVictim(spec,t)
    assert.equal(guest(.308).face,'smug')
    assert.equal(guest(.478).face,'shock')
    assert.equal(guest(cover).face,'angry')
    assert.equal(glove(guest(cover),cameraSide).gesture,'open')
    assert.equal(guest(.65).scale,1)
    assert.equal(guest(.654).face,'oops')
    assert.equal(guest(.76).scale,0)
    assert.equal(winner(.649).face,'oops')
    assert.equal(glove(winner(.845),cameraSide).gesture,'point')
    assert.equal(winner(.845).face,'smile')
    assert.equal(winner(.3).advance,winner(.687).advance)
    assert.ok(Math.abs((1-winner(.52).advance)*distance-gap)<1e-8)
    assert.equal(winner(land).advance,1)
    assert.equal(winner(1).advance,1)
    assert.equal(horn(.735,false,true).size,0)
  }
})

test('The swivel turns from profile to camera and the late palm meets the bell on both sides',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [false,true]){
    const {pose,spec,lead,partner,props,dispose}=setup(style,side,side===1?41:42,photo,photo)
    try{
      spec.propSide=opposite(side)
      pose(.304)
      const bell=props.root.getObjectByName('Broadcast bell')!
      const receiver=props.root.getObjectByName('Receiver')!
      const axis=()=>new Vector3(0,1,0).transformDirection(bell.matrixWorld)
      const grip=lead.handAnchor(side),palm=partner.handAnchor(side)
      assert.ok(axis().z<-.94)
      const snapshot=()=>[bell,receiver].map(m=>m.matrixWorld.toArray())
      const original=snapshot()
      for(const t of [.18,.211,.235,.273,.304,.34,.381,.411,.478,.499,.516,.54,.558,.571,.604,.638,.664,.69,.7]){
        pose(t,true)
        const mark=[style,side,photo,t].join(' ')
        assert.ok(gripDistance(grip,receiver)<.009,mark+' handle')
        assert.ok(receiver.matrixWorld.elements.every(Number.isFinite))
        if(t>=.29&&t<=.39){
          const lip=ringDistance(partner.head,receiver,.309,.056,.012,true)
          assert.ok(lip>=-.002&&lip<.09,mark+' mouthpiece '+lip)
        }
        if(t>=.478&&t<=.604)assert.ok(side*axis().x>.83,mark+' towards the front row')
        if(t===.478)assert.ok(ringDistance(palm,bell,.309,.211,.015)>.19,mark+' still too late')
        if(t>=cover&&t<=.604){
          const rim=ringDistance(palm,bell,.309,.211,.015)
          assert.ok(Math.abs(rim)<.007,mark+' cover '+rim)
        }
      }
      const meshes=()=>{
        const drawn:Mesh[]=[]
        props.root.traverseVisible(m=>{if(m instanceof Mesh)drawn.push(m)})
        return drawn
      }
      for(const t of [.12,.72,.795,.975,1]){
        pose(t)
        assert.equal(meshes().length,0)
      }
      pose(.304,true)
      assert.deepEqual(snapshot(),original)
      spec.reduced=true
      pose(.478)
      assert.equal(meshes().length,0)
      assert.equal(sampleMove(spec,.478).face,'neutral')
    }finally{dispose()}
  }
}))
