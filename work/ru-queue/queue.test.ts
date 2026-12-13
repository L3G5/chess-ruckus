import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, Vector3 } from 'three'
import { captureName, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, opposite } from '../choreography/motion'
import { interludes } from '../ru-captures'
import { afterDark } from '../ru-after-dark'
import { captureDialogue, captureTranslations, dialogue } from '../russian-comedy/pairs'
import { studio, styles } from '../ru-door-knock/model'
import { setup } from './fixture'
import { fold, here, land, shuffle, skip, snap, tick, tock } from './marks'

const spec:MoveSpec={role:'p',captured:'p',seed:41,distance:Math.SQRT2,interlude:true}

test('The same promise and theft serve both speakers in every registered exchange',()=>{
  const script=captureDialogue.pp
  assert.equal(captureName(spec),'Next in line')
  const {language,cheeky}=afterDark.pp
  const lines=[...interludes.pp.lines,language,cheeky]
  assert.equal(script.length,lines.length)
  for(const [i,line] of lines.entries()){
    const {lead,line:setup,reply}=dialogue(line)
    assert.deepEqual([script[i].lead,script[i].line,script[i].reply],[lead,setup,reply])
    assert.equal(captureTranslations[setup],line[1])
    assert.equal(captureTranslations[reply!],line[3])
  }
  for(const cameraSide of [-1,1] as const)for(const style of styles)for(const seed of [41,42,43,44]){
    const take={...spec,style,seed,cameraSide,propSide:opposite(cameraSide)}
    const mover=(t:number)=>sampleMove(take,t)
    const other=(t:number)=>sampleVictim(take,t)
    assert.deepEqual(mover(0),restPose())
    assert.deepEqual(mover(1),restPose(1))
    for(const mark of [tick,tock]){
      assert.ok(mover(mark).headPitch>.69)
      assert.ok(glove(mover(mark),opposite(cameraSide)).y>.219)
      assert.equal(mover(mark).advance,mover(here).advance)
      assert.equal(other(mark).forward,other(here).forward)
    }
    assert.equal(other(here).left.gesture,'point')
    assert.equal(other(here).right.gesture,'point')
    assert.ok(mover(.293).headPitch>.35&&mover(.339).headPitch>.35)
    assert.equal(other(shuffle).face,'smile')
    assert.ok(mover(skip).lift>.53)
    assert.equal(other(snap).face,'shock')
    assert.equal(other(fold).face,'angry')
    assert.equal(other(.644).scale,1)
    assert.equal(other(.754).scale,0)
    assert.equal(mover(fold).face,'smug')
    assert.ok(mover(fold).left.x>.34&&mover(fold).right.x<-.34)
    assert.equal(mover(fold).aim,0)
    assert.ok(mover(fold).advance>.7)
    assert.equal(mover(land).advance,1)
    for(const t of [tick,here,skip,fold,land])for(const fn of [sampleMove,sampleVictim]){
      assert.deepEqual(fn(take,t),fn({...take,cheeky:true},t))
      assert.deepEqual(fn({...take,reduced:true},t),fn({...take,reduced:true,interlude:false},t))
    }
  }
})

test('The watch travels with the raised wrist. The rope changes sides under the jumper.',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [true,false]){
    const {pose,lead,props,dispose}=setup(style,side,41,photo,photo)
    try{
      pose(tick)
      const watch=props.root.getObjectByName('Wristwatch')!
      const rope=props.root.getObjectByName('Velvet rope') as Mesh
      const first=watch.children[1].rotation.z
      for(const t of [tick,tock,.243]){
        pose(t)
        assert.ok(watch.visible)
        const wrist=lead.handAnchor(opposite(side)).getWorldPosition(new Vector3())
        const offset=watch.getWorldPosition(new Vector3()).distanceTo(wrist)
        assert.ok(offset>.1&&offset<.15)
      }
      assert.ok(watch.children[1].rotation.z<first-.68)
      for(const t of [here,skip,fold]){
        pose(t)
        assert.ok(!watch.visible)
        const cord=new Vector3().fromBufferAttribute(rope.geometry.attributes.position,20*15)
        cord.lerp(new Vector3().fromBufferAttribute(rope.geometry.attributes.position,20*15+7),.5).applyMatrix4(rope.matrixWorld)
        const x=side*(cord.x-lead.root.position.x)
        if(t===here)assert.ok(x>.25)
        if(t===skip){
          assert.ok(Math.abs(x)<.052)
          assert.ok(lead.root.position.y>cord.y+.2)
        }
        if(t===fold)assert.ok(x<-.12)
      }
    }finally{dispose()}
  }
}))

test('Seeking in reverse reproduces both the rig and the cord vertices. Reduced motion clears the scene.',()=>studio(()=>{
  const {pose,spec,props,dispose}=setup('festival',1,42,true,false)
  function sample(t:number,reverse=false){
    pose(t,reverse)
    const state:number[]=[]
    props.root.traverseVisible(o=>{
      if(!(o instanceof Mesh))return
      state.push(...o.matrixWorld.elements)
      if(o.name==='Velvet rope')state.push(...o.geometry.attributes.position.array,...o.geometry.attributes.normal.array)
    })
    return state
  }
  try{
    for(const t of [tick,here,skip,snap,fold]){
      const first=sample(t)
      assert.ok(first.length)
      assert.deepEqual(sample(land),[])
      assert.deepEqual(sample(t,true),first)
      spec.reduced=true
      assert.deepEqual(sample(t),[])
      spec.reduced=false
      assert.deepEqual(sample(t),first)
    }
  }finally{dispose()}
}))
