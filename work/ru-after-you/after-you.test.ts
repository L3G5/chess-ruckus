import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3} from 'three'
import {defaults} from '../../src/game/options'
import {catalogue,scriptsFor} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {encoreScripts} from '../encore-writing'
import {encoreReadings} from '../russian-comedy/pairs'
import {inside} from '../ru-angle/contact'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {appear,first,second,fall,crash,release,spring,gone,land,nod} from './index'
import {isAfterYou,afterYouShot} from './framing'
import {buttonGap} from './contact'
import {setup} from './fixture'
import {reply} from './reply'

const spec:MoveSpec={role:'b',captured:'b',encore:true,seed:51,distance:Math.SQRT2}
const marks=[appear,first,second,fall,.504,crash,.564,release,.606,spring,.669,.702,gone,.762,land,.823,nod,.93]
const sides=[-1,1] as const

test('After you keeps the original three exchanges, shared reading and house punchline',()=>{
  assert.equal(captureName(spec),'After you')
  const clip=catalogue().find(c=>c.id==='bxb-encore')!
  assert.equal(clip.name,'After you')
  assert.ok(Math.abs(actionTime(posterPose(clip),true)-spring)<.001)
  for(const style of styles){
    const rows=scriptsFor(clip,{...defaults(),style,cheeky:false,language:false})
    assert.equal(rows.length,5)
    assert.deepEqual(rows,[...encoreScripts.b.b,...encoreReadings('bb',style)])
  }
})

test('The third bow goes flat, holds, and bounces up before the winner lands',()=>{
  const heights=new Set()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,43,44]){
    const take={...spec,seed,style,cameraSide,crowded:seed===42,photo:seed===44,distance:Math.SQRT2*(seed%7+1)}
    const host=(t:number)=>sampleMove(take,t),guest=(t:number)=>sampleVictim(take,t)
    assert.deepEqual(host(0),restPose())
    assert.deepEqual(host(1),restPose(1))
    assert.ok(guest(first).pitch>.25&&host(first).pitch===0)
    assert.ok(host(second).pitch>guest(first).pitch&&guest(second).pitch<0)
    assert.equal(glove(host(second),cameraSide).gesture,'open')
    assert.ok(guest(crash).pitch>1.55)
    assert.equal(guest(crash).blink,1)
    assert.equal(guest(.564).blink,0)
    assert.ok(guest(.564).headYaw*cameraSide< -1.4)
    assert.equal(guest(.564).pitch,guest(crash).pitch)
    assert.ok(guest(spring).lift>guest(release).lift+.65)
    if(style==='festival')heights.add(guest(spring).lift)
    assert.equal(guest(gone).scale,0)
    assert.equal(host(land).advance,1)
    assert.equal(host(land).lift,0)
    assert.equal(host(land).side,0)
    assert.equal(host(land).face,'shock')
    assert.equal(host(nod).face,'smile')
    assert.ok(host(nod).pitch>.2)
    let advance=0,scale=1
    for(let i=0;i<=500;i++){
      const t=i/500,a=host(t),b=guest(t)
      assert.ok(a.advance>=advance&&a.advance<=1)
      assert.ok(b.scale<=scale&&b.scale>=0)
      if(t<=.5)assert.equal(b.scale,1)
      if(t>=.8)assert.equal(b.scale,0)
      assert.ok(a.lift>=0&&b.lift>=0)
      scale=b.scale
      advance=a.advance
    }
    for(const t of marks){
      const simple=sampleMove({...take,reduced:true},t)
      assert.deepEqual(simple,restPose(simple.advance))
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<.00001)
    }
  }
  assert.equal(heights.size,4)
})

test('Both cuffs clear the bell as the hands alternate over the button and the guest lands cheek first',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [true,false]){
    const f=setup(style,side,photo?42:43,photo,photo,false,photo?5:1)
    const part=(name:string)=>f.props.root.getObjectByName(name) as Mesh
    const label=[style,side,photo].join(' ')
    try{
      f.pose(appear)
      const foot=part('Bell foot'),button=part('Push button'),coil=part('Spring'),dome=part('Brass dome')
      const normal=bounds(button)[1]
      assert.ok(normal>.52)
      for(const t of [first,second,crash,.564,release]){
        f.pose(t,t===second)
        const centre=foot.getWorldPosition(new Vector3())
        assert.ok(centre.distanceTo(new Vector3(0,0,-Math.SQRT1_2))<1e-6)
        const target=t===first?f.partner.handAnchor(side):t===second?f.lead.handAnchor(opposite(side)):f.partner.head
        const gap=buttonGap(target,button)
        if(t<crash)assert.ok(buttonGap(t===first?f.partner.root:f.lead.root,button)>-.018)
        assert.ok(gap>-.011&&gap<(t<crash?.018:.031),[label,t,gap].join(' '))
        assert.ok(bounds(button)[1]<(t<crash?.445:.252))
        if(t>=crash)assert.ok(dome.parent!.scale.y<.61)
      }
      f.pose(spring)
      assert.ok(bounds(coil)[1]-bounds(coil)[0]>.46)
      assert.ok(bounds(button)[1]>1.03)
      f.pose(.707)
      assert.ok(!foot.visible&&!coil.visible&&dome.parent!.visible)
      assert.ok(bounds(dome)[1]>bounds(f.lead.head)[1]+.2)
      for(const t of [land,nod]){
        f.pose(t)
        assert.ok(!f.partner.root.visible)
        const local=f.lead.head.worldToLocal(dome.getWorldPosition(new Vector3()))
        assert.ok(Math.hypot(local.x,local.z)<1e-5)
        assert.ok(local.y>.11&&local.y<.39)
        assert.equal(foot.visible,false)
        if(t===land)assert.ok(f.lead.root.position.length()<1e-6)
        if(t===nod)assert.ok(button.position.y<.32)
      }
    }finally{f.dispose()}
  }
}))

test('The same dome rises off the spring, flies onto the mitre and follows the last bow without a cut',()=>studio(()=>{
  for(const style of styles){
    const f=setup(style,1,43,false,false,false)
    try{
      const last=new Vector3(),p=new Vector3()
      for(let i=574;i<=915;i++){
        f.pose(i/1000)
        const dome=f.props.root.getObjectByName('Brass dome')!
        dome.getWorldPosition(p)
        assert.ok(dome.parent!.visible)
        if(i>574)assert.ok(last.distanceTo(p)<.047,[style,i,last.distanceTo(p)].join(' '))
        last.copy(p)
      }
    }finally{f.dispose()}
  }
}))

test('One mounted portrait clears the other bishop, the bell and both sets of hands',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const owner of ['partner','lead'] as const){
    const f=setup(style,side,side===1?43:44,false,side===1,false)
    f.spec.photo=true
    const portrait=f[owner]
    portrait.setPhoto('fixture')
    try{
      for(const t of [...marks,.218,.345,.415,.43,.514,.592,.61,.685,.81,.918]){
        f.pose(t,t>.54)
        for(const root of [f.lead.root,f.partner.root,f.props.root]){
          const depth=inside(portrait,root,root===portrait.root)
          assert.ok(depth<.002,[style,side,owner,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('A rewind after another take restores all five meshes in either draw order',()=>studio(()=>{
  const f=setup('festival',-1,42,true,false,false,2)
  const frame=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    const all:Mesh[]=[]
    f.props.root.traverseVisible(m=>{if(m instanceof Mesh)all.push(m)})
    return all.map(m=>({name:m.name,id:m.uuid,matrix:m.matrixWorld.toArray()}))
  }
  try{
    const setup=frame(first),launch=frame(spring),hat=frame(nod)
    assert.equal(launch.length,5)
    assert.deepEqual(hat.map(m=>m.name),['Brass dome','Button stem','Push button'])
    assert.equal(hat[0].id,launch.find(m=>m.name==='Brass dome')!.id)
    assert.deepEqual(frame(.972),[])
    for(const patch of [{reduced:true},{encore:false},{interlude:true},{special:'promotion' as const}]){
      const original={...f.spec}
      Object.assign(f.spec,patch)
      for(const t of [first,spring,nod])assert.ok(frame(t).every(m=>!launch.some(x=>x.id===m.id)))
      Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},original)
    }
    assert.deepEqual(frame(nod,true),hat)
    assert.deepEqual(frame(spring,true),launch)
    assert.deepEqual(frame(first,true),setup)
  }finally{f.dispose()}
}))

test('The live close-up reaches the first bell and leaves room for the dome overhead',()=>{
  assert.ok(isAfterYou(spec))
  for(const patch of [{encore:false},{interlude:true},{reduced:true},{role:'n' as const},{special:'promotion' as const}]){
    assert.ok(!isAfterYou({...spec,...patch}))
  }
  const focus=new Vector3(1,.61,3),angle={yaw:.74,elevation:.6}
  for(const slow of [false,true])for(const t of [first,crash,spring,.695,land]){
    const [target,height,view,weight]=afterYouShot(focus,3.12,angle,clockTime(t,slow),t)
    assert.equal(weight,1)
    if(t===.695)assert.ok(target.y>.83)
    assert.equal(height,3.12)
    assert.equal(view.yaw,angle.yaw)
    assert.ok(view.elevation>=.75)
  }
  assert.deepEqual(focus.toArray(),[1,.61,3])
  assert.equal(afterYouShot(focus,3.12,angle,1,1)[3],0)
})

test('Black Bxb2 and White Bxa6 both get the encore after a legal first bishop capture',()=>{
  for(const edge of [false,true]){
    const {game,record}=reply(edge)
    assert.equal(record.san,edge?'Bxa6':'Bxb2')
    assert.equal(record.color,edge?'w':'b')
    assert.equal(record.actors,31)
    const captures=game.turns.filter(t=>t.result.captured)
    assert.deepEqual(captures.map(t=>[t.encore,t.interlude]),[[false,false],[true,false]])
    for(const {result} of captures){
      assert.equal(result.piece.role,'b')
      assert.equal(result.captured?.role,'b')
    }
    const before=game.last(0)!
    game.undo()
    assert.ok(!game.last(0)?.encore)
    game.redo()
    assert.equal(game.last(0)?.seed,before.seed)
    assert.ok(game.last(0)?.encore)
  }
})
