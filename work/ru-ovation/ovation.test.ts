import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,Vector3,type Object3D} from 'three'
import {defaults} from '../../src/game/options'
import {availableClips,clipFromTurn,scriptsFor} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {encoreScripts} from '../encore-writing'
import {scoreMove} from '../foley/score'
import {inside} from '../ru-angle/contact'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {encoreReadings} from '../russian-comedy/pairs'
import {setup} from './fixture'
import {isOvation,ovationShot} from './framing'
import {answer,bow,catchAt,first,gone,land,open,second,shutter,stop,third,wings} from './index'
import {reply} from './reply'

const sides=[-1,1] as const
const base:MoveSpec={role:'q',captured:'p',encore:true,seed:42,distance:1}
const marks=[.14,.18,bow,.235,.265,first,.312,.355,.375,.392,second,.458,.493,third,.524,.542,wings,
  .579,catchAt,shutter,.634,open,.706,answer,.755,gone,.795,.825,.847,land,.915]
const at=(m:Object3D)=>new Vector3().setFromMatrixPosition(m.matrixWorld)
function close(a:number,b:number,gap=1e-6){
  assert.ok(Math.abs(a-b)<gap,[a,b].join(' ≈ '))
}
function visible(m:Object3D){
  const meshes:Mesh[]=[]
  m.traverseVisible(o=>{if(o instanceof Mesh)meshes.push(o)})
  return meshes
}

test('Two legal 31-piece captures preserve the encore, all five readings and the poster through undo and redo',()=>{
  const options=defaults(),library=availableClips(options)
  for(const key of ['reply','edge'] as const){
    const {game,record}=reply(key)
    const taking=game.turns.filter(t=>t.result.captured)
    assert.equal(record.actors,31)
    assert.deepEqual(taking.map(t=>[t.result.san,t.encore,t.interlude]),[
      ['Qxh7',false,false],[key==='reply'?'Qxg7':'Qxg2',true,false],
    ])
    const clip=()=>clipFromTurn(game.last(0)!,options,library)!
    const second=clip()
    assert.equal(second.name,'An audience of one')
    assert.equal(second.id,'qxp-encore')
    close(actionTime(posterPose(second)!,true),wings,.0003)
    for(const style of styles){
      const lines=[...encoreScripts.q.p,...encoreReadings('qp',style)]
      assert.equal(lines.length,5)
      assert.deepEqual(scriptsFor(second,{...options,style}),lines)
      assert.deepEqual(scriptsFor(second,{...options,style,language:true}),lines)
    }
    game.undo()
    game.redo()
    assert.equal(clip(),second)
    assert.equal(captureName({...base,encore:false}),'Bouquet for one')
    assert.equal(captureName({...base,interlude:true}),'Coat check')
  }
})

test('Bows and increasingly high hops build to the Queen accidentally applauding herself airborne',()=>{
  const heights=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(let i=1;i<=7;i++){
    const spec={...base,style,cameraSide,distance:i%2?i:i*Math.SQRT2,seed:40+i,photo:i===1,crowded:i<5}
    const a=(t:number)=>sampleMove(spec,t),b=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(a(0),restPose())
    assert.deepEqual(a(1),restPose(1))
    close(spec.distance*(1-a(first).advance)-a(first).forward!,stop)
    assert.equal(a(bow).blink,1)
    assert.ok(a(bow).pitch>.3&&a(bow).stretch<.85)
    assert.ok(glove(a(first),cameraSide).y>.3)
    assert.ok(a(.465).stretch>1.15&&Math.min(a(.465).right.y,a(.465).left.y)>.25)
    assert.equal(b(.357).face,'oops')
    assert.ok(b(.348).lift>.14&&b(.455).lift>.31)
    assert.equal(b(wings).face,'shock')
    assert.equal(a(wings).face,'shock')
    assert.ok(b(wings).lift>1&&b(wings).lookY!<-.5&&a(wings).lookY!>.85)
    assert.ok(b(catchAt).lift>1.18)
    heights.add(b(catchAt).lift)
    assert.equal(a(answer).blink,1)
    assert.equal(a(.795).face,'oops')
    assert.ok(a(.795).lift>.62)
    assert.ok(a(land).stretch<.81)
    assert.ok(a(.917).right.z<-.25&&a(.917).left.z<-.25)
    let progress=0,scale=1
    for(let k=0;k<=400;k++){
      const t=k/400,lead=a(t),other=b(t)
      assert.ok(lead.advance>=progress&&other.scale<=scale)
      if(t<=.665)assert.equal(other.scale,1)
      if(t>=gone)assert.equal(other.scale,0)
      if(t>=land)assert.ok(lead.advance===1&&!lead.forward&&!lead.side&&!lead.lift)
      for(const p of [lead,other]){
        assert.ok(p.lift>=0&&p.lift<2.2)
        assert.ok(p.face!=='kiss'&&p.left.gesture!=='rude'&&p.right.gesture!=='rude')
      }
      progress=lead.advance
      scale=other.scale
    }
    for(const t of marks){
      for(const sample of [sampleMove,sampleVictim]){
        assert.deepEqual(sample(spec,t),sample({...spec,cheeky:true},t))
        const simple=sample({...spec,reduced:true},t)
        assert.deepEqual(simple,{...restPose(simple.advance),scale:simple.scale})
      }
      close(actionTime(clockTime(t,true),true),t,1e-5)
    }
  }
  assert.ok(heights.size>=7)
})

// Actual vertices, including all the palm and sleeve turns.
function touches(a:Mesh,b:Mesh,gap:number){
  const p=new Vector3(),x=a.geometry.attributes.position,y=b.geometry.attributes.position
  const points=Array.from({length:y.count},(_,i)=>new Vector3().fromBufferAttribute(y,i).applyMatrix4(b.matrixWorld))
  for(let i=0;i<x.count;i++){
    p.fromBufferAttribute(x,i).applyMatrix4(a.matrixWorld)
    for(const q of points)if(p.distanceToSquared(q)<gap*gap)return true
  }
  return false
}

test('Every clap closes the gap between the actual palms and reopens it before the next beat',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,side===1?44:41,side===1,side===1,true,side===1?3:1)
    try{
      const label=style+' from '+side
      for(const [t,ready] of [[first,.246],[second,.355],[third,.465],[answer,.684]]){
        const actor=t===answer?f.lead:f.partner
        const l=actor.handAnchor(-1),r=actor.handAnchor(1)
        f.pose(ready)
        assert.ok(at(l).distanceTo(at(r))>.57,label+' open '+ready)
        f.pose(t)
        assert.ok(touches(l,r,.023),label+' clap '+t)
      }
      const root=f.props.root
      f.pose(wings)
      const n=f.partner.handAnchor(opposite(side)),other=f.partner.handAnchor(side)
      assert.ok(touches(n,root.getObjectByName('Near wing') as Mesh,.017))
      assert.ok(touches(other,root.getObjectByName('Far wing') as Mesh,.017))
      f.pose(catchAt)
      assert.ok(touches(other,root.getObjectByName('Far wing') as Mesh,.017))
      if(style==='court'||style==='festival'){
        assert.ok(!root.getObjectByName('Near wing')!.visible)
        const ring=root.getObjectByName('Chandelier') as Mesh
        for(const t of [catchAt,.64,open,.685]){
          f.pose(t)
          close(at(ring).distanceTo(at(n)),0)
          assert.ok(touches(n,ring,.013))
        }
      }
      f.pose(.795)
      const royal=root.getObjectByName('Royal near') as Mesh
      assert.ok(touches(f.lead.handAnchor(side),royal,.018))
      assert.equal(visible(root).length,2)
      assert.ok(!f.partner.root.visible)
      f.pose(land)
      assert.deepEqual(visible(root),[])
      close(f.lead.root.position.length(),0)
    }finally{f.dispose()}
  }
}))

test('The two Medieval doors swing around fixed hinges and the Modern bite bar stays with the mouth',()=>studio(()=>{
  for(const style of ['medieval','modern'] as const)for(const side of sides){
    const f=setup(style,side,side===1?44:41,side===1,side===1,true,1)
    const label=style+' '+side
    try{
      f.pose(catchAt)
      const root=f.props.root
      if(style==='medieval'){
        const gate=root.getObjectByName('Gate') as Mesh
        const leaves=visible(root).filter(m=>m.name==='Gate leaf')
        assert.equal(leaves.length,2)
        const hinges=leaves.map(at),position=at(gate)
        let previous=0
        for(const t of [catchAt,.618,.633,.648,open,.684]){
          f.pose(t)
          const [bottom,top]=bounds(gate)
          assert.ok(bottom>=0&&bottom<.005&&top<bounds(f.partner.root)[0])
          close(at(gate).distanceTo(position),0)
          leaves.forEach((leaf,i)=>close(at(leaf).distanceTo(hinges[i]),0))
          const gap=leaves.map(m=>new Vector3(.232,.24,0).applyMatrix4(m.matrixWorld))
          const spread=gap[0].distanceTo(gap[1])
          assert.ok(spread>=previous-1e-6&&spread<.37)
          if(t===open)assert.ok(spread>.35)
          previous=spread
        }
      }else{
        const camera=root.getObjectByName('Camera') as Mesh
        const flash=root.getObjectByName('Bulb') as Mesh
        const bite=root.getObjectByName('Bite bar') as Mesh
        const grip=()=>at(bite)
          .applyMatrix4(f.partner.head.matrixWorld.clone().invert())
        f.pose(.581)
        const start=grip()
        assert.ok(!flash.visible)
        for(const t of [.527,.554,shutter,.65,.703,.736]){
          f.pose(t)
          assert.ok(camera.visible)
          close(grip().distanceTo(start),0)
          if(t===shutter){
            assert.ok(flash.visible)
            assert.ok(visible(f.partner.head).some(part=>touches(part,bite,.018)),label+' holds camera')
          }
          if(t>.64)assert.ok(!flash.visible)
        }
      }
    }finally{f.dispose()}
  }
}))

test('Rewinding, reversing actor order and changing takes never leave the wrong scenery on stage',()=>studio(()=>{
  for(const style of styles){
    const f=setup(style,-1,43,false,false)
    const frame=(t:number,reverse=false)=>{
      f.pose(t,reverse)
      const list=visible(f.props.root)
      assert.ok(list.length<=5)
      return list.map(m=>[m.name,m.geometry.uuid,m.matrixWorld.toArray()])
    }
    try{
      const shots=[.323,.537,wings,shutter,open,.733,.795,.82].map(t=>[t,frame(t)] as const)
      assert.deepEqual(frame(land),[])
      assert.deepEqual(frame(1),[])
      assert.deepEqual(frame(0),[])
      for(const [t,expected] of shots.reverse())assert.deepEqual(frame(t,true),expected)
      const props=frame(shutter)
      assert.ok(props.some(([name])=>name===(style==='medieval'?'Gate':style==='modern'?'Camera':'Chandelier')))
      const original={...f.spec}
      assert.ok(isOvation(original))
      for(const patch of [{encore:false},{interlude:true},{reduced:true},{special:'promotion' as const}]){
        Object.assign(f.spec,patch)
        assert.ok(!isOvation(f.spec))
        f.pose(shutter,true)
        assert.ok(visible(f.props.root).every(m=>!props.some(([,id])=>id===m.geometry.uuid)))
        Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},original)
        assert.deepEqual(frame(shutter,true),props)
      }
    }finally{f.dispose()}
  }
}))

test('Portrait relief clears the gloves and all three pieces of scenery on crowded ranks',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const who of ['lead','partner'] as const){
    const f=setup(style,side,side===1?44:41,false,side===1,true,who==='lead'?6:1,side===1?2.356:.96)
    const actor=f[who]
    actor.setPhoto('solo')
    f.spec.photo=true
    try{
      for(const t of marks){
        f.pose(t)
        if(!actor.root.visible)continue
        for(const root of [f.lead.root,f.partner.root,f.props.root,f.crowd]){
          const depth=inside(actor,root,root===actor.root)
          assert.ok(depth<.002,[style,side,who,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('The close shot rises in time for the catch and stays until the Queen lands',()=>{
  const focus=new Vector3(1,.61,2),angle={yaw:.51,elevation:.6}
  const shot=(t:number)=>ovationShot(focus,3.12,angle,clockTime(t,true),t)
  for(const t of [wings,catchAt,open]){
    const [at,height,view,weight]=shot(t)
    assert.ok(at.y>1.25&&height>3.3&&view.elevation>.68)
    assert.equal(view.yaw,angle.yaw)
    assert.equal(weight,1)
  }
  assert.ok(shot(land)[3]>.9&&shot(land)[0].y<.8)
  assert.equal(shot(1)[3],0)
  assert.equal(focus.y,.61)
  assert.equal(angle.elevation,.6)
})

test('Both playback clocks place the sound on the moving hands, with a different reply for each set',()=>{
  for(const style of styles)for(const slow of [false,true]){
    const score=scoreMove({...base,style,slow},slow?3420:1112)
    const heard=(name:string,t:number)=>score.hits.some(hit=>hit.sound===name&&Math.abs(actionTime(hit.at/score.seconds,slow)-t)<.001)
    assert.ok(heard('fringe',bow)&&heard('fringe',land))
    assert.ok(heard('loneClap',first)&&heard('balcony',second)&&heard('balcony',third)&&heard('balcony',answer))
    assert.ok(heard('primaries',wings)&&heard('primaries',.766))
    assert.equal(heard('crystals',catchAt),style==='court'||style==='festival')
    assert.equal(heard('shutter',shutter),style==='modern')
    assert.equal(heard('doubleDoor',.633),style==='medieval')
    assert.equal(heard('slamGate',open),style==='medieval')
  }
})
