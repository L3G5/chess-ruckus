import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, Vector3 } from 'three'
import { captureName, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, opposite } from '../choreography/motion'
import { studio, styles } from '../ru-door-knock/model'
import { inside } from '../ru-angle/contact'
import { setup } from './fixture'
import { caught, heart, land, offer, pluck, swoon } from './marks'

test('One finger, one petal, one very large reaction',()=>{
  for(const cameraSide of [-1,1] as const)for(const crowded of [false,true]){
    const spec:MoveSpec={role:'q',captured:'p',cameraSide,seed:42,distance:3,crowded}
    const q=(t:number)=>sampleMove(spec,t)
    const p=(t:number)=>sampleVictim(spec,t)
    const hand=opposite(cameraSide)
    assert.equal(captureName(spec),'Bouquet for one')
    assert.equal(glove(q(offer),cameraSide).gesture,'fist')
    assert.equal(glove(p(offer),hand).gesture,'open')
    assert.equal(glove(q(caught),hand).gesture,'point')
    assert.ok(glove(q(offer),cameraSide).z-glove(q(caught),cameraSide).z>.29)
    assert.equal(p(caught).face,'shock')
    assert.equal(p(caught).blink,0)
    assert.equal(p(heart).scale,1)
    assert.ok(Math.abs(p(heart).pitch)<.15)
    assert.equal(p(heart).blink,1)
    assert.equal(glove(p(heart),hand).gesture,'fist')
    assert.ok(p(swoon).pitch<-1.4&&p(swoon).scale>.7)
    assert.ok(p(.71).pitch>p(swoon).pitch)
    assert.ok(q(.79).face==='smug')
    assert.equal(p(.795).scale,0)
    assert.equal(q(land).advance,1)
    assert.deepEqual(q(1),restPose(1))
  }
})

// Upper bound from sampled model vertices, in board squares. Only the
// closest surface of a hand counts, so a nearby wrist cannot fake a catch.
function touches(mesh:Mesh,hand:Mesh,limit:number){
  const object=mesh.geometry.attributes.position
  const fingers=hand.geometry.attributes.position
  const points=Array.from({length:fingers.count},(_,i)=>new Vector3().fromBufferAttribute(fingers,i).applyMatrix4(hand.matrixWorld))
  const p=new Vector3()
  for(let i=0;i<object.count;i++){
    p.fromBufferAttribute(object,i).applyMatrix4(mesh.matrixWorld)
    for(const f of points)if(p.distanceToSquared(f)<limit*limit)return true
  }
  return false
}

test('The pawn reaches the roses and carries the petal down without hitting a portrait',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [false,true]){
    const {spec,pose,pawn,queen,props,dispose}=setup(style,side,side===1?42:43,photo,photo)
    spec.propSide=opposite(side)
    try{
      const hand=pawn.handAnchor(opposite(side))
      pose(offer)
      const bouquet=props.root.getObjectByName('Three roses') as Mesh
      const petal=props.root.getObjectByName('Whole petal') as Mesh
      assert.ok(bouquet.visible&&!petal.visible)
      assert.ok(touches(bouquet,hand,.04),style+' offer '+side+' '+photo)
      pose(pluck)
      assert.ok(petal.visible&&touches(bouquet,petal,.018))
      pose(.478)
      assert.ok(!touches(petal,hand,.048))
      for(const t of [caught,heart,swoon]){
        pose(t)
        assert.ok(touches(bouquet,queen.handAnchor(side),.026))
        assert.ok(touches(petal,hand,.026),style+' at '+t+' '+side+' '+photo)
        if(photo){
          assert.ok(inside(pawn,props.root)<.002)
          assert.ok(inside(queen,props.root)<.002)
        }
      }
    }finally{dispose()}
  }
}))

test('A direct seek into the catch needs no prior frame, even in reverse draw order',()=>studio(()=>{
  const {pose,spec,props,dispose}=setup('festival',1,43,false,false)
  const meshes=()=>{
    const m:number[][]=[]
    props.root.traverseVisible(o=>{if(o instanceof Mesh)m.push(o.matrixWorld.toArray())})
    return m
  }
  try{
    pose(caught)
    const first=meshes()
    assert.equal(first.length,2)
    pose(.79)
    assert.equal(meshes().length,1)
    pose(.98)
    assert.deepEqual(meshes(),[])
    pose(caught,true)
    assert.deepEqual(meshes(),first)
    spec.reduced=true
    pose(caught)
    assert.deepEqual(meshes(),[])
    spec.reduced=false
    for(const next of ['encore','interlude'] as const){
      spec[next]=true
      pose(caught)
      assert.notDeepEqual(meshes(),first)
      spec[next]=false
    }
    pose(caught)
    assert.deepEqual(meshes(),first)
  }finally{dispose()}
}))
