import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Mesh, Vector3 } from 'three'
import { restPose } from '../choreography/model'
import { serials } from '../ru-serials'
import { serialPose, type Moment } from './index'
import { moments, Rehearsal } from './rehearse'

function visible(stage:Rehearsal){
  const list:Mesh[]=[]
  stage.props.root.traverseVisible(x=>{
    if(x instanceof Mesh)list.push(x)
  })
  return list
}

function sample(stage:Rehearsal){
  return visible(stage).map(m=>[m.id,...m.matrixWorld.elements])
}

test('Ninety performances are distinct and begin and end in the same fresh rest pose',()=>{
  assert.equal(serials.length,18)
  const signatures=new Set<string>()
  for(const story of serials)for(const moment of moments(story.role)){
    const act=(t:number)=>serialPose(story.id,moment,t,42)
    for(const t of [-1,0,1,2,NaN])assert.deepEqual(act(t),restPose())
    const middle=act(.5)
    assert.notDeepEqual(middle,restPose())
    middle.left.x=44
    assert.notEqual(act(.5).left.x,44)
    const poses=[.253,.374,.468,.64,.751].map(act)
    signatures.add(JSON.stringify(poses))
    for(const pose of poses){
      assert.equal(pose.advance,0)
      assert.equal(pose.side,0)
      assert.equal(pose.scale,1)
      assert.ok(pose.lift>=0&&pose.lift<.51)
      assert.ok(pose.blink>=0&&pose.blink<=1)
      assert.ok(pose.stretch>.6&&pose.stretch<1.4)
      assert.ok(!JSON.stringify(pose).includes('null'))
    }
  }
  assert.equal(signatures.size,90)
  assert.deepEqual(serialPose('unused','setup',.5,43),restPose())
  assert.deepEqual(serialPose('dog','unused' as Moment,.5,43),restPose())
  assert.deepEqual(serialPose('iron','check',.5,43),restPose())
  assert.deepEqual(serialPose('parrot','taken',.5,43),restPose())
})

test('Each beat owns a visible object that seeks and clears independently of performer and cast',()=>{
  const stage=new Rehearsal()
  try{
    for(const {id,role} of serials)for(const moment of moments(role)){
      stage.frame(id,moment,.541)
      const first=sample(stage)
      assert.ok(first.length,id+' '+moment)
      assert.ok(first.flat().every(Number.isFinite))
      stage.frame(id,moment,.763,'court',42)
      stage.frame('disguise','take',.628)
      stage.frame(id,moment,.541)
      assert.deepEqual(sample(stage),first,id+' '+moment)
      stage.props.clear()
      assert.deepEqual(sample(stage),[])
      for(const t of [0,1]){
        stage.frame(id,moment,t)
        assert.deepEqual(sample(stage),[])
      }
    }
    stage.frame('parrot','check',.541)
    stage.frame('parrot','taken',.541)
    assert.deepEqual(sample(stage),[])
    assert.equal(stage.props.root.children.length,18)
    let made=0,freed=0
    stage.props.root.traverse(o=>{
      if(o instanceof Mesh){
        ++made
        o.geometry.addEventListener('dispose',()=>freed++)
      }
    })
    stage.props.dispose()
    stage.props.dispose()
    assert.ok(made>=18)
    assert.equal(made,freed)
    assert.equal(stage.props.root.children.length,0)
  }finally{stage.dispose()}
})

test('The needle reads zero at the summit, the bird and king take turns, and the court stands up',()=>{
  const s=new Rehearsal()
  try{
    const object=(name:string)=>{
      const child=s.props.root.getObjectByName(name)
      assert.ok(child,name)
      return child
    }
    s.frame('scales','middle',.2)
    const dial=object('Scale needle')
    assert.ok(dial.rotation.z< -1.9)
    const {pose}=s.frame('scales','middle',.489)
    assert.ok(pose.lift>.26)
    assert.ok(Math.abs(dial.rotation.z)<.0001)
    s.frame('scales','middle',.801)
    assert.ok(dial.rotation.z< -1.7)
    const flinch=s.frame('parrot','middle',.546).pose
    assert.ok(flinch.lift>.19)
    s.frame('parrot','move',.267)
    const bird=object('Kesha'),rest=bird.position.y
    const reply=s.frame('parrot','move',.528).pose
    assert.ok(reply.lift<.034)
    assert.ok(bird.position.y>rest+.12)
    s.frame('tooth','move',.227)
    const court=object('The court rises'),seated=court.scale.y
    s.frame('tooth','move',.573)
    assert.ok(court.scale.y>seated*2)
    s.frame('tooth','move',.796)
    assert.ok(Math.abs(court.scale.y-seated)<.001)
  }finally{s.dispose()}
})

test('Objects turn with the player and keep the right floor when a pawn or horse moves',()=>{
  const stage=new Rehearsal()
  const axis=new Vector3(0,1,0),pt=new Vector3(),box=new Box3()
  try{
    const bearing=1.237, floor=.121
    for(const {id,role} of serials)for(const moment of moments(role)){
      stage.frame(id,moment,.61,'court',42,.742)
      const before=visible(stage).map(m=>new Vector3().setFromMatrixPosition(m.matrixWorld))
      stage.frame(id,moment,.61,'court',42,.742,bearing,floor)
      for(const [i,m] of visible(stage).entries()){
        pt.setFromMatrixPosition(m.matrixWorld)
        pt.y-=floor
        assert.ok(pt.distanceTo(before[i].applyAxisAngle(axis,bearing))<1e-6,id+' '+moment)
      }
    }
    for(const id of ['scales','iron','barber','dog','tooth','crumbs','faint'] as const){
      for(const style of ['festival','court'] as const)for(const moment of moments(id==='tooth'?'k':'n')){
        for(let i=1;i<17;i++){
          stage.frame(id,moment,i/17,style,43,.348,bearing,floor)
          for(const m of visible(stage)){
            box.setFromObject(m,true)
            assert.ok(box.min.y>=floor-.0001,id+' '+moment+' '+i)
          }
        }
      }
    }
  }finally{stage.dispose()}
})
