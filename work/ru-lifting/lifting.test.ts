import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Mesh,Vector3} from 'three'
import {defaults} from '../../src/game/options'
import {catalogue,scriptsFor} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {encoreScripts} from '../encore-writing'
import {encoreReadings} from '../russian-comedy/pairs'
import {inside,outline,overlap} from '../ru-angle/contact'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {isLifting,liftingShot} from './framing'
import {setup} from './fixture'
import {back,first,flex,hoist,land,second,slip,stoop,toss} from './marks'
import {reply} from './reply'

const spec:MoveSpec={role:'q',captured:'r',distance:1,seed:43,encore:true}
const sides=[-1,1] as const
const marks=[.067,.138,flex,.269,stoop,.352,.391,hoist,.451,first,.5,back,.556,second,.619,toss,
  .683,.709,.735,.75,.763,slip,.811,.834,land,.91,.965]
function near(a:number,b:number,tolerance=1e-6){
  assert.ok(Math.abs(a-b)<tolerance,[a,b].join(' vs '))
}

test('Heavy lifting keeps the three originals, shared exchange and house reading for every set',()=>{
  const clip=catalogue().find(c=>c.id==='qxr-encore')!
  assert.equal(captureName(spec),'Heavy lifting')
  assert.equal(clip.name,'Heavy lifting')
  assert.ok(clip.encore)
  near(actionTime(posterPose(clip),true),.5,.001)
  for(const style of styles){
    const rows=scriptsFor(clip,{...defaults(),style,language:false,cheeky:false})
    assert.equal(rows.length,5)
    assert.deepEqual(rows,[...encoreScripts.q.r,...encoreReadings('qr',style)])
  }
})

test('Four legal second Q × R captures stay encores after undo and redo',()=>{
  for(const [key,san,color] of [['reply','Qxa3','b'],['edge','Qxa8','w'],['centre','Qxe6','w'],['far','Qxa6','w']] as const){
    const {game,record}=reply(key)
    assert.equal(record.actors,31)
    assert.equal(record.color,color)
    assert.equal(record.san,san)
    const captures=game.turns.filter(turn=>turn.result.captured)
    assert.deepEqual(captures.map(t=>[t.encore,t.interlude]),[[false,false],[true,false]])
    for(const {result} of captures){
      assert.equal(result.piece.role,'q')
      assert.equal(result.captured?.role,'r')
    }
    const before=game.last(0)!
    const previous=game.turns.at(-2)
    game.undo()
    assert.equal(game.last(0),previous)
    game.redo()
    assert.equal(game.last(0)?.seed,before.seed)
    assert.equal(game.last(0)?.encore,true)
  }
})

test('A show of strength, an effortless lift and a wet slip, followed by the same flex',()=>{
  const heights=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,43,44]){
    const take={...spec,style,cameraSide,seed,distance:[1,5,Math.SQRT2,7*Math.SQRT2][seed-41],crowded:true,photo:seed===43}
    const a=(t:number)=>sampleMove(take,t),b=(t:number)=>sampleVictim(take,t)
    assert.deepEqual(a(0),restPose())
    assert.deepEqual(a(1),restPose(1))
    assert.deepEqual(b(0),restPose())
    assert.ok(b(flex).right.y>.28&&b(flex).right.scale>1)
    assert.equal(b(flex).face,'smug')
    assert.ok(a(stoop).stretch<.8&&b(stoop).stretch<.82)
    assert.equal(b(hoist).face,'shock')
    assert.ok(b(hoist).lift>.9)
    heights.add(b(hoist).lift)
    assert.equal(glove(a(first),opposite(cameraSide)).gesture,'open')
    assert.equal(glove(a(first),cameraSide).gesture,'fist')
    assert.ok((b(first).lookX!-b(back).lookX!)*cameraSide>1.4)
    assert.ok(b(toss).scale===1&&b(.696).lift>b(toss).lift+.22)
    assert.equal(a(slip).face,'shock')
    assert.ok(a(slip).lift>.24&&a(slip).roll*cameraSide<-.2)
    assert.equal(a(slip).left.gesture,'open')
    assert.equal(a(slip).right.gesture,'open')
    assert.equal(a(land).advance,1)
    near(a(land).lift,0)
    assert.equal(a(land).blink,1)
    const fist=glove(a(.91),opposite(cameraSide))
    assert.ok(fist.gesture==='fist'&&fist.scale>1&&fist.y>.19)
    assert.equal(a(.91).face,'smug')
    let scale=1,advance=0
    for(let i=0;i<=500;i++){
      const t=i/500,lead=a(t),partner=b(t)
      assert.ok(lead.advance>=advance&&lead.advance<=1)
      assert.ok(partner.scale>=0&&partner.scale<=scale)
      assert.ok(lead.lift>=0&&partner.lift>=0)
      for(const pose of [lead,partner])assert.ok(Math.abs(pose.lookX??0)<=1&&Math.abs(pose.lookY??0)<=1,[t,pose.lookX,pose.lookY].join(' '))
      if(t<=.5)assert.equal(partner.scale,1)
      if(t>=.8)assert.equal(partner.scale,0)
      scale=partner.scale
      advance=lead.advance
    }
    for(const t of marks){
      const simple=sampleMove({...take,reduced:true},t)
      assert.deepEqual(simple,restPose(simple.advance))
      near(actionTime(clockTime(t,true),true),t,.00001)
    }
  }
  assert.equal(heights.size,4)
})

// Project the supporting fingers into the tower's moving plinth.
// Its flat central pad spans at least .28 squares from the axis.
function support(f:ReturnType<typeof setup>){
  const glove=f.lead.handAnchor(opposite(f.spec.cameraSide!))
  const pad=f.partner.root.children[0]
  const matrix=pad.matrixWorld.clone().invert().multiply(glove.matrixWorld)
  const raw=glove.geometry.attributes.position
  const p=new Vector3()
  let top=-Infinity
  for(let i=0;i<raw.count;i++){
    p.fromBufferAttribute(raw,i).applyMatrix4(matrix)
    if(Math.hypot(p.x,p.z)<.28)top=Math.max(top,p.y)
  }
  return top
}

test('The palm bears the full-sized rook until the flick, including on a diagonal',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const diagonal of [false,true]){
    const f=setup(style,side,side===1?44:41,side===1,true,false,diagonal?3:1,false,diagonal)
    try{
      for(const t of [.377,.396,hoist,.445,.466,first,.51,back,.55,second,.603,.633,toss]){
        f.pose(t)
        const contact=support(f)
        assert.ok(contact>-.03&&contact<.03,[style,side,diagonal,t,contact].join(' '))
      }
      f.pose(.697)
      assert.ok(bounds(f.partner.root)[0]>bounds(f.lead.handAnchor(opposite(side)))[1]+.26)
    }finally{f.dispose()}
  }
}))

test('The cotton sweeps twice across the board while the grip tracks the other hand',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const diagonal of [false,true]){
    const f=setup(style,side,43,true,false,false,diagonal?1:7,false,diagonal)
    try{
      let last=0
      for(const t of [.43,first,back,second,.645]){
        f.pose(t)
        const brush=f.props.root.getObjectByName('Mop head') as Mesh
        const shaft=f.props.root.getObjectByName('Mop shaft') as Mesh
        const grip=f.props.root.getObjectByName('Mop handle') as Mesh
        const water=f.props.root.getObjectByName('Wet floor') as Mesh
        assert.ok(brush.parent!.visible)
        const [lo,hi]=bounds(brush)
        assert.ok(lo>=-.001&&lo<.011&&hi>.236)
        const base=shaft.getWorldPosition(new Vector3())
        const handle=grip.getWorldPosition(new Vector3())
        const hand=f.lead.handAnchor(side).getWorldPosition(new Vector3())
        near(base.y,.193)
        near(shaft.localToWorld(new Vector3(0,1,0)).distanceTo(handle),0)
        assert.ok(handle.distanceTo(hand)<.054)
        if(t===first||t===second){
          assert.ok(water.visible)
          assert.ok(Math.abs(base.z)<.16&&side*base.x>0)
          assert.ok(base.z-last>.34)
        }else if(t===back)assert.ok(last-base.z>.4)
        last=base.z
      }
      f.pose(slip)
      assert.ok(f.props.root.getObjectByName('Wet floor')!.visible)
      assert.ok(f.props.root.getObjectByName('Soap bubbles')!.visible)
      f.pose(land)
      near(f.lead.root.position.length(),0)
    }finally{f.dispose()}
  }
}))

test('Both hands, the pole and the puddle seek cleanly with no stale props',()=>studio(()=>{
  const f=setup('festival',-1,42,true,false,false,2)
  const frame=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    const list:Mesh[]=[]
    f.props.root.traverseVisible(m=>{if(m instanceof Mesh)list.push(m)})
    return list.map(m=>({name:m.name,id:m.uuid,matrix:m.matrixWorld.toArray()}))
  }
  try{
    const forward=frame(first),rest=frame(back),away=frame(slip)
    assert.equal(forward.length,5)
    assert.equal(rest.length,4)
    assert.equal(away.length,2)
    assert.ok(away.every(item=>forward.some(m=>m.id===item.id)))
    assert.deepEqual(frame(.95),[])
    for(const patch of [{reduced:true},{encore:false},{interlude:true},{special:'promotion' as const}]){
      const original={...f.spec}
      Object.assign(f.spec,patch)
      assert.ok(frame(first).every(m=>!forward.some(x=>x.id===m.id)))
      Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},original)
    }
    f.spec.cameraSide=1
    assert.notDeepEqual(frame(first),forward)
    f.spec.cameraSide=-1
    assert.deepEqual(frame(slip,true),away)
    assert.deepEqual(frame(back,true),rest)
    assert.deepEqual(frame(first,true),forward)
    let previous:Vector3[]=[]
    for(let i=377;i<703;i++){
      f.pose(i/1000)
      const points=['Mop handle','Mop head'].map(name=>f.props.root.getObjectByName(name)!.getWorldPosition(new Vector3()))
      for(const [j,v] of previous.entries())assert.ok(v.distanceTo(points[j])<.036,[i,j].join(' '))
      previous=points
    }
  }finally{f.dispose()}
}))

test('A portrait on either actor stays clear of the hands and pole',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const owner of ['lead','partner','both']){
    const f=setup(style,side,side===1?43:44,false,side===1,false,1,false,side===1)
    f.spec.photo=true
    const cast=owner==='both'?[f.lead,f.partner]:[owner==='lead'?f.lead:f.partner]
    for(const portrait of cast)portrait.setPhoto('fixture')
    try{
      for(const t of marks){
        f.pose(t,t>first)
        for(const portrait of cast)for(const root of [f.lead.root,f.partner.root,f.props.root]){
          const depth=inside(portrait,root,root===portrait.root)
          assert.ok(depth<.002,[style,side,owner,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('The lift, swishes and recovery clear neighbours along a file, a rank and a diagonal',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const lane of ['file','rank','diagonal']){
    const f=setup(style,side,side===1?41:42,side===1,side===-1,true,lane==='file'?5:1,lane==='file',lane==='diagonal')
    try{
      assert.ok(f.crowd.children.length>=10)
      const audience=outline(f.crowd).parts.get('rule')!
      for(const t of [.073,.139,flex,.28,stoop,.358,hoist,first,back,second,.61,toss,.683,.712,.74,.755,slip,.82,land,.91]){
        f.pose(t)
        for(const [actor,root] of [[f.lead,f.lead.root],[f.partner,f.partner.root],[undefined,f.props.root]] as const){
          const trace=outline(root,actor,side)
          assert.ok(trace.floor>=-.001)
          for(const [name,cells] of trace.parts){
            const n=overlap(cells,audience)
            assert.ok(n<=2,[style,side,lane,t,name,n].join(' '))
          }
        }
      }
    }finally{f.dispose()}
  }
}))

test('Close-up holds both the tower and the floor, then stays for the reply',()=>{
  assert.ok(isLifting(spec))
  for(const patch of [{encore:false},{interlude:true},{reduced:true},{captured:'n' as const},{special:'promotion' as const}]){
    assert.ok(!isLifting({...spec,...patch}))
  }
  const focus=new Vector3(1,.96,3),angle={yaw:.74,elevation:.6}
  for(const slow of [false,true])for(const t of [stoop,hoist,first,back,second,toss,slip,land]){
    const [target,height,view,weight]=liftingShot(focus,3.54,angle,clockTime(t,slow),t)
    assert.equal(weight,1)
    if(t>=hoist&&t<=toss)near(target.y,.96)
    if(t===land)assert.ok(target.y<.7)
    assert.ok(height>3&&height<3.54)
    assert.equal(view.yaw,angle.yaw)
    assert.ok(view.elevation>=.64)
  }
  assert.deepEqual(focus.toArray(),[1,.96,3])
  assert.equal(liftingShot(focus,3.54,angle,1,1)[3],0)
})
