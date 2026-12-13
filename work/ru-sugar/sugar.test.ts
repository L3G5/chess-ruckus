import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3} from 'three'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove} from '../choreography/motion'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {inside} from '../ru-angle/contact'
import {setup} from './fixture'
import {beg,crunch,gone,land,offer,pop,throb,tug} from './index'

const take:MoveSpec={role:'p',captured:'n',distance:Math.SQRT2,seed:42,encore:true}

test('One sugar lump keeps the capture clock, the trained jump and the startled landing',()=>{
  assert.equal(captureName(take),'One sugar lump')
  for(const spec of [{...take,encore:false},{...take,interlude:true},{...take,special:'promotion' as const}]){
    assert.notEqual(captureName(spec),captureName(take))
  }
  const marks=[offer,beg,crunch,tug,pop,gone,land,throb]
  for(const t of marks)assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<1e-6)
  assert.notEqual(sampleVictim(take,beg).lift,sampleVictim({...take,seed:43},beg).lift)
  for(const seed of [41,42,2709])for(const cameraSide of [-1,1] as const)
    for(const style of styles)for(const crowded of [false,true]){
      const spec={...take,seed,cameraSide,style,crowded}
      const pawn=(t:number)=>sampleMove(spec,t)
      const knight=(t:number)=>sampleVictim(spec,t)
      assert.deepEqual(pawn(0),restPose())
      assert.deepEqual(pawn(1),restPose(1))
      assert.equal(knight(beg).face,'smile')
      assert.ok(knight(beg).lift>.155)
      assert.ok(glove(pawn(beg),cameraSide).y>glove(pawn(offer),cameraSide).y+.27)
      assert.equal(knight(crunch).blink,1)
      assert.equal(pawn(crunch).face,'shock')
      assert.ok(knight(.674).lift>knight(pop).lift)
      assert.equal(knight(gone).scale,0)
      assert.equal(pawn(land).lift,0)
      assert.equal(pawn(land).advance,1)
      assert.equal(pawn(throb).face,'shock')
      let previous=0,size=1
      for(let i=1;i<=384;i++){
        const t=i/384,p=pawn(t),n=knight(t)
        assert.ok(p.advance>=previous&&p.advance-previous<.025)
        if(p.advance>=.25&&p.advance<=.75)assert.ok(p.lift>.11)
        if(t<=.5)assert.equal(n.scale,1)
        if(t>=.8)assert.equal(n.scale,0)
        assert.ok(n.scale<=size)
        previous=p.advance
        size=n.scale
      }
    }
})

type Fixture=ReturnType<typeof setup>
function meshes(f:Fixture){
  const result:Mesh[]=[]
  f.props.root.traverseVisible(m=>{if(m instanceof Mesh)result.push(m)})
  return result
}
function part(f:Fixture,name:string){
  const m=meshes(f).find(m=>m.name===name)
  assert.ok(m,name+' is missing')
  return m
}
const point=(m:Mesh,y=0)=>new Vector3(0,y,0).applyMatrix4(m.matrixWorld)
function lip(f:Fixture){
  const style=f.spec.style
  const v=style==='court'?new Vector3(0,-.136,.398):style==='festival'?
    new Vector3(0,-.203,.45):new Vector3(0,-.093,.153)
  return v.applyMatrix4(f.partner.head.matrixWorld)
}

test('The sweet rests on the near mitten, reaches the mouth and leaves the thumb behind',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const crowded of [false,true]){
    const f=setup(style,side,crowded?44:41,false,crowded,crowded)
    const label=style+' '+side+' '+crowded
    try{
      const thumb=()=>part(f,'Rubber thumb')
      const cube=()=>part(f,'Sugar lump')
      const hand=f.lead.handAnchor(side)
      const held=()=>assert.ok(point(hand).distanceTo(point(part(f,'Feeding mitt')))<1e-6,label+' wrist')
      for(const t of [offer,.24,beg,.421]){
        f.pose(t,t>.25)
        held()
        const gap=bounds(cube())[0]-bounds(thumb())[1]
        assert.ok(gap>-.022&&gap<.014,label+' sugar gap '+gap)
        assert.ok(point(cube()).distanceTo(lip(f))>.22)
      }
      f.pose(.477,true)
      assert.ok(point(cube()).distanceTo(lip(f))<.086)
      assert.ok(cube().scale.x>.5&&cube().scale.x<.7)
      f.pose(.523)
      assert.ok(!meshes(f).some(m=>m.name==='Sugar lump'))
      assert.equal(meshes(f).filter(m=>m.name==='Sugar crumbs').length,6)
      for(const t of [crunch,.509,.534,.573,tug,.607,pop]){
        f.pose(t,t<tug)
        held()
        assert.ok(point(thumb(),1).distanceTo(lip(f))<1e-6,label+' bite '+t)
      }
      f.pose(tug)
      const length=()=>point(thumb(),1).distanceTo(point(thumb()))
      const taut=length()
      assert.ok(taut>.62,label+' tug '+taut)
      f.pose(.658)
      assert.ok(point(thumb(),1).distanceTo(lip(f))>.32)
      assert.ok(length()<taut*.45)
      f.pose(throb,true)
      held()
      assert.ok(point(thumb(),1).y>point(thumb()).y+.33)
      assert.ok(bounds(part(f,'Thumb bandage'))[1]>point(thumb()).y+.22)
      assert.ok(!f.partner.root.visible)
      f.pose(.972)
      assert.deepEqual(meshes(f),[])
    }finally{f.dispose()}
  }
}))

test('Portrait frames remain clear with a single portrait or both performers covered',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const who of ['lead','partner','both']){
    const f=setup(style,side,side===1?44:42,false,true)
    f.spec.photo=true
    if(who!=='partner')f.lead.setPhoto('pawn')
    if(who!=='lead')f.partner.setPhoto('knight')
    try{
      for(const t of [.114,offer,.28,beg,.42,.462,.477,crunch,.518,.546,tug,pop,.647,.717,land,throb,.922]){
        f.pose(t,t>pop)
        for(const actor of [f.lead,f.partner]){
          if(!actor.root.visible)continue
          for(const target of [f.lead.root,f.partner.root,f.props.root]){
            const d=inside(actor,target,target===actor.root)
            assert.ok(d<.002,[style,side,who,t,d].join(' '))
          }
        }
      }
    }finally{f.dispose()}
  }
}))

test('Rewinding and reversing the actor order restores the sugar, crumbs and repaired glove exactly',()=>studio(()=>{
  const f=setup('festival',1,41,false,true)
  const read=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    return meshes(f).map(m=>[m.name,...m.matrixWorld.elements])
  }
  try{
    const marks=[offer,beg,.482,.515,tug,.648,.689,throb]
    const record=marks.map(t=>read(t))
    assert.deepEqual(read(1),[])
    f.spec.reduced=true
    assert.deepEqual(read(offer),[])
    const simple=sampleMove(f.spec,beg)
    assert.deepEqual(simple,restPose(simple.advance))
    f.spec.reduced=false
    f.spec.encore=false
    assert.ok(!read(beg).some(([name])=>name==='Feeding mitt'))
    f.spec.encore=true
    for(const [i,t] of marks.entries())assert.deepEqual(read(t,true),record[i])
    for(let i=marks.length-1;i>=0;i--)assert.deepEqual(read(marks[i]),record[i])
  }finally{f.dispose()}
}))
