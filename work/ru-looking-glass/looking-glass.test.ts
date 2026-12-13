import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,Vector3,type Object3D} from 'three'
import {Cameo} from '../../src/art/cameo'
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
import {isLookingGlass,lookingGlassShot} from './framing'
import {cross,fold,frameAt,gone,land,prim,puff,sprout,stick,tilt,wink} from './index'
import {reply} from './reply'

const sides=[-1,1] as const
const base:MoveSpec={role:'q',captured:'q',encore:true,seed:41,distance:1}
const marks=[.14,frameAt,tilt,.256,.29,prim,.348,.37,wink,.433,sprout,.466,.484,puff,
  .531,.556,cross,.591,.613,stick,.656,.686,fold,.74,gone,.817,land,.911,.98]
const at=(m:Object3D)=>new Vector3().setFromMatrixPosition(m.matrixWorld)
function close(a:number,b:number,gap=1e-6){
  assert.ok(Math.abs(a-b)<gap,[a,b].join(' ≈ '))
}
function visible(root:Object3D){
  const meshes:Mesh[]=[]
  root.traverseVisible(o=>{if(o instanceof Mesh)meshes.push(o)})
  return meshes
}

test('Two promotions allow a second Queen takes Queen. The same encore opens three full-board games.',()=>{
  const options=defaults(),library=availableClips(options)
  for(const key of ['double','reply','edge','far','diagonal'] as const){
    const {game,record}=reply(key)
    const exchanges=game.turns.filter(t=>t.result.captured?.role==='q'&&t.result.piece.role==='q')
    const clip=()=>clipFromTurn(game.last(0)!,options,library)!
    if(key==='double'){
      assert.deepEqual(exchanges.map(t=>[t.result.san,t.encore,t.interlude]),[
        ['Qxd8+',false,false],['Qxf3',true,false],
      ])
      assert.ok(exchanges[1].result.captured?.promoted)
    }else{
      assert.equal(record.actors,key==='far'?30:32)
      assert.equal(record.san,key==='edge'?'Qxh5':key==='far'?'Qxd8+':key==='diagonal'?'Qxg6':'Qxg5')
    }
    const second=clip()
    assert.equal(second.name,'Mirror rehearsal')
    assert.equal(second.id,'qxq-encore')
    close(actionTime(posterPose(second)!,true),.466,.0003)
    for(const style of styles){
      const lines=[...encoreScripts.q.q,...encoreReadings('qq',style)]
      assert.equal(lines.length,6)
      assert.deepEqual(scriptsFor(second,{...options,style}),lines.filter(l=>!l.language))
      assert.deepEqual(scriptsFor(second,{...options,style,language:true}),lines)
    }
    game.undo()
    game.redo()
    assert.equal(clip(),second)
  }
  assert.equal(captureName({...base,encore:false}),'Duelling divas')
  assert.equal(captureName({...base,interlude:true}),'Nesting dolls')
})

test('The queens agree twice, miss a blink and react to the moustache on opposite beats',()=>{
  const heights=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(let i=1;i<=7;i++){
    const spec={...base,style,cameraSide,distance:i%2?i:i*Math.SQRT2,seed:40+i,photo:i===1,crowded:i<5}
    const lead=(t:number)=>sampleMove(spec,t),other=(t:number)=>sampleVictim(spec,t)
    const reverse=opposite(cameraSide)
    assert.deepEqual(lead(0),restPose())
    assert.deepEqual(lead(1),restPose(1))
    for(const t of [tilt,prim]){
      const a=lead(t),b=other(t)
      close(a.roll,-b.roll)
      close(a.headRoll,-b.headRoll)
      close(a.headYaw,-b.headYaw)
      close(a.headPitch,b.headPitch)
      close(a.stretch,b.stretch)
      close(a.blink,b.blink)
      assert.equal(a.face,b.face)
      for(const s of sides){
        const l=glove(a,s),r=glove(b,opposite(s))
        close(l.x,-r.x)
        close(l.y,r.y)
        close(l.z,r.z)
        assert.equal(l.gesture,r.gesture)
      }
    }
    assert.ok(lead(tilt).headRoll*lead(prim).headRoll<0)
    assert.ok(glove(lead(tilt),cameraSide).y>.2&&glove(lead(prim),reverse).y>.05)
    assert.equal(lead(wink).blink,1)
    assert.equal(other(wink).blink,0)
    assert.equal(lead(sprout).face,'shock')
    assert.equal(other(puff).face,'oops')
    assert.equal(other(puff).blink,1)
    assert.ok(lead(cross).lookY!>.8)
    assert.equal(lead(stick).blink,1)
    assert.equal(other(.658).face,'smile')
    assert.equal(lead(.911).face,'smug')
    heights.add(lead(.795).lift)
    let progress=0,scale=1
    for(let k=0;k<=400;k++){
      const t=k/400,a=lead(t),b=other(t)
      assert.ok(a.advance>=progress&&b.scale<=scale)
      if(t<=.676)assert.equal(b.scale,1)
      if(t>=gone)assert.equal(b.scale,0)
      if(t>=land)assert.ok(a.advance===1&&!a.forward&&!a.side&&!a.lift)
      for(const p of [a,b]){
        assert.ok(p.lift>=0&&p.lift<1)
        assert.ok(p.face!=='kiss'&&p.left.gesture!=='rude'&&p.right.gesture!=='rude')
      }
      progress=a.advance
      scale=b.scale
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

test('One continuous moustache clears the crest and follows the correct mouth on either side of the flight',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [true,false]){
    const f=setup(style,side,side===1?44:41,photo,side===1,true,side===1?3:1)
    try{
      f.pose(sprout)
      const root=f.props.root
      const hair=root.getObjectByName('Whiskers') as Mesh
      const mirror=root.getObjectByName('Mirror') as Mesh
      assert.equal(visible(root).length,2)
      for(const t of [sprout,.469,.49,puff,stick,.669,fold,.761,.837,land,.911]){
        f.pose(t)
        assert.ok(visible(root).includes(hair))
        const model=t<=puff?f.partner:f.lead
        const face=model.mask??model.head
        const cameo=face.children.find(c=>c instanceof Cameo)
        const lip=at(hair).applyMatrix4((cameo??face).matrixWorld.clone().invert())
        close(lip.x,0)
        if(photo){
          assert.ok(cameo)
          close(lip.y,-.51)
          close(lip.z,.346)
        }else{
          assert.ok(lip.y<-.07&&lip.y>-.125)
          assert.ok(lip.z>.05&&lip.z<.315)
        }
      }
      for(const t of [puff,stick]){
        f.pose(t-1e-7)
        const before=hair.matrixWorld.elements.slice()
        f.pose(t+1e-7,true)
        before.forEach((v,i)=>close(v,hair.matrixWorld.elements[i],1e-5))
      }
      f.pose(cross)
      assert.ok(bounds(hair)[0]-bounds(mirror)[1]>.26)
      assert.ok(bounds(mirror)[0]>=0&&bounds(mirror)[0]<.01)
      assert.ok(at(hair).z>f.lead.root.position.z&&at(hair).z<f.partner.root.position.z)
      f.pose(land)
      close(f.lead.root.position.length(),0)
      assert.deepEqual(visible(root),[hair])
      assert.ok(!f.partner.root.visible)
      f.pose(.978)
      assert.deepEqual(visible(root),[])
    }finally{f.dispose()}
  }
}))

test('Interrupted draws, backwards seeks, opposite visit orders and reduced motion leave no stale anchor',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,side===1?42:41,side===1,side===1)
    const state=(t:number,reverse=false)=>{
      f.pose(t,reverse)
      return visible(f.props.root).map(m=>[m.name,...m.matrixWorld.elements])
    }
    try{
      const frames=marks.map(t=>state(t))
      assert.ok(frames.every(ms=>ms.length<=2))
      for(let i=marks.length-1;i>=0;i--){
        state(i%2?1:.911)
        assert.deepEqual(state(marks[i],true),frames[i])
      }
      f.spec.reduced=true
      for(const t of marks)assert.deepEqual(state(t),[])
      f.spec.reduced=false
      f.pose(sprout)
      const geometries=visible(f.props.root)
      let count=0
      for(const m of geometries)m.geometry.addEventListener('dispose',()=>count++)
      f.props.dispose()
      assert.equal(count,2)
    }finally{f.dispose()}
  }
}))

test('A single portrait in either role keeps its clear convex face through the arrival and handoff',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const who of ['lead','partner'] as const){
    const f=setup(style,side,side===1?44:41,false,side===1,true,who==='lead'?7:1,side===1?2.356:.96)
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

test('The closer view protects the whiskers in flight and holds for the landing',()=>{
  assert.ok(isLookingGlass(base))
  for(const diff of [{reduced:true},{special:'promotion' as const},{interlude:true},{encore:false},{role:'k' as const}]){
    assert.equal(isLookingGlass({...base,...diff}),false)
  }
  const focus=new Vector3(1,.61,2),angle={yaw:.51,elevation:.6}
  const shot=(t:number)=>lookingGlassShot(focus,3.12,angle,clockTime(t,true),t)
  for(const t of [puff,cross,stick]){
    const [at,height,view,weight]=shot(t)
    assert.ok(at.y>.76&&height>2.82&&view.elevation>.63)
    assert.equal(view.yaw,angle.yaw)
    assert.equal(weight,1)
  }
  assert.ok(shot(land)[3]>.9)
  assert.equal(shot(1)[3],0)
  assert.equal(focus.y,.61)
  assert.equal(angle.elevation,.6)
})

test('Two paired notes, a solo blink and a single airborne moustache keep time at either playback speed',()=>{
  for(const style of styles)for(const slow of [false,true]){
    const score=scoreMove({...base,style,slow},slow?3420:1112)
    const at=(name:string,t:number)=>score.hits.filter(h=>
      h.sound===name&&Math.abs(actionTime(h.at/score.seconds,slow)-t)<.001)
    for(const t of [tilt,prim]){
      const pair=at('copyNote',t)
      assert.equal(pair.length,2)
      assert.deepEqual(pair[0],{...pair[1],offset:-pair[1].offset})
    }
    assert.equal(at('copyNote',wink).length,1)
    assert.equal(at('whiskers',sprout).length,1)
    assert.equal(at('sneezePuff',puff).length,1)
    assert.equal(at('air',cross).length,1)
    assert.equal(at('waxFlick',stick).length,1)
    assert.equal(at('whiskers',.911).length,1)
  }
})
