import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3,type Object3D} from 'three'
import {catalogue,scriptsFor} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {defaults} from '../../src/game/options'
import {encoreScripts} from '../encore-writing'
import {encoreReadings} from '../russian-comedy/pairs'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite,TAU} from '../choreography/motion'
import {inside} from '../ru-angle/contact'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {setup} from './fixture'
import {reply} from './reply'
import {length} from './clock'
import {tick,tock,ten,snore,wind,toss,slide,catchIt,ride,gone,land,again} from './index'

const spec:MoveSpec={role:'b',captured:'n',distance:Math.SQRT2,seed:42,encore:true}
const marks=[.087,.119,.17,tick,.258,tock,.372,ten,.424,snore,wind,toss,.567,.582,slide,catchIt,.651,ride,gone,.749,land,again,.917]
const sides=[-1,1] as const
const at=(m:Object3D)=>m.getWorldPosition(new Vector3())
const flatGap=(a:Vector3,b:Vector3)=>Math.hypot(a.x-b.x,a.z-b.z)
function visible(root:Object3D){
  const models:Mesh[]=[]
  root.traverseVisible(m=>{if(m instanceof Mesh)models.push(m)})
  return models
}

test('The patient wakes up when his hypnotist snores, throws his pillow and watches it carry the bishop away',()=>{
  const takes=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,43,697]){
    const take={...spec,style,cameraSide,seed,photo:seed===42,crowded:seed!==43}
    const bishop=(t:number)=>sampleMove(take,t)
    const knight=(t:number)=>sampleVictim(take,t)
    takes.add(bishop(.579).lift)
    assert.deepEqual(bishop(0),restPose())
    assert.deepEqual(bishop(1),restPose(1))
    assert.deepEqual(knight(0),restPose())
    assert.equal(bishop(tick).face,'smug')
    assert.ok(bishop(tick).headRoll*bishop(tock).headRoll<0)
    assert.ok(knight(tick).headRoll*knight(tock).headRoll<0)
    assert.ok(glove(bishop(tock),opposite(cameraSide)).y>.66)
    assert.equal(knight(ten).blink,1)
    assert.equal(knight(ten).face,'smile')
    assert.equal(bishop(snore).blink,1)
    assert.ok(bishop(snore).headPitch<-.2)
    assert.equal(knight(snore).face,'shock')
    assert.ok(knight(snore).blink<.01)
    assert.equal(knight(toss).face,'angry')
    assert.equal(bishop(.579).face,'shock')
    assert.ok(bishop(.579).lift>bishop(catchIt).lift+.513)
    assert.equal(bishop(ride).face,'smile')
    assert.equal(bishop(ride).blink,1)
    assert.ok(bishop(ride).lift>.445)
    assert.equal(knight(gone).scale,0)
    assert.equal(bishop(land).advance,1)
    assert.equal(bishop(land).side,0)
    assert.ok(!bishop(land).forward)
    assert.equal(bishop(land).lift,0)
    assert.equal(bishop(again).face,'oops')
    assert.equal(bishop(.921).face,'shock')
    assert.ok(bishop(again).stretch>bishop(land).stretch+.25)
    for(const t of marks){
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<1e-5)
      const reduced={...take,reduced:true}
      for(const pose of [sampleMove(reduced,t),sampleVictim(reduced,t)]){
        assert.deepEqual(pose,{...restPose(pose.advance),scale:pose.scale})
      }
      assert.deepEqual(bishop(t),sampleMove({...take,cheeky:true},t))
    }
  }
  assert.equal(takes.size,4)
})

test('Every length of bishop diagonal keeps the whole knight until contact and lands on time',()=>{
  for(const style of styles)for(let n=1;n<=7;n++)for(const cameraSide of sides){
    const take={...spec,style,cameraSide,seed:n*223,distance:n*Math.SQRT2,crowded:n%3!==0,photo:n%2===0}
    let advance=0,size=1
    for(let i=0;i<=600;i++){
      const t=i/600
      const a=sampleMove(take,t),b=sampleVictim(take,t)
      assert.ok(a.advance>=advance&&a.advance<=1&&b.scale>=0&&b.scale<=size)
      assert.ok(a.lift>=0&&a.lift<1&&b.lift>=0&&b.lift<.32)
      assert.ok(Number.isFinite(a.forward??0))
      if(t<=.5)assert.equal(b.scale,1)
      if(t>=.8)assert.equal(b.scale,0)
      if(t>=land)assert.ok(a.advance===1&&a.side===0&&!a.forward&&a.lift===0)
      size=b.scale
      advance=a.advance
    }
  }
})

test('The watch keeps a rigid radius from the raised fist and winds back to ten o’clock',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,photo?41:42,photo,photo)
    const part=(name:string)=>f.props.root.getObjectByName(name)!
    try{
      f.pose(tick)
      const dial=part('Watch dial'),chain=part('Watch chain')
      const hour=part('Watch hour'),minute=part('Watch minute')
      let last=0
      for(const t of [tick,.268,tock,.357,ten]){
        f.pose(t,t>tock)
        const hook=at(chain)
        const fist=at(f.lead.handAnchor(opposite(side)))
        assert.ok(fist.distanceTo(hook)<.105,[style,side,t,fist.distanceTo(hook)].join(' '))
        const v=at(dial).sub(hook)
        assert.ok(Math.abs(v.length()-length)<1e-6)
        assert.ok(v.y<-.56)
        if(t===tick||t===ten)assert.ok(v.z>.144)
        if(t===tock)assert.ok(v.z<-.183)
        const normal=new Vector3(0,0,1).transformDirection(dial.matrixWorld)
        assert.ok(side*normal.x>.86&&normal.y>.34)
        assert.ok(minute.rotation.z>last)
        last=minute.rotation.z
      }
      assert.ok(Math.abs(hour.rotation.z-TAU/6)<1e-6)
      assert.ok(Math.abs(minute.rotation.z-TAU)<1e-6)
      f.pose(snore)
      assert.ok(!visible(f.props.root).some(m=>m.name.startsWith('Watch')))
    }finally{f.dispose()}
  }
}))

test('One cushion leaves the knight’s hands and compresses against the floor under the bishop',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const crowded of [false,true]){
    const f=setup(style,side,crowded?42:43,crowded,!crowded,crowded)
    const label=style+' '+side+' '+crowded
    try{
      f.pose(ten)
      const pillow=f.props.root.getObjectByName('Pillow') as Mesh
      const middle=at(f.partner.handAnchor(-1)).lerp(at(f.partner.handAnchor(1)),.5)
      assert.ok(at(pillow).distanceTo(middle)<.099,label)
      let z=0
      for(const t of [toss,.556,.571,.589,.604,slide]){
        f.pose(t,true)
        const v=at(pillow)
        assert.ok(v.z<z,label+' pillow travel '+t)
        assert.ok(visible(f.props.root).includes(pillow))
        assert.ok(bounds(pillow)[0]>-.001)
        z=v.z
      }
      const [floor,top]=bounds(pillow)
      assert.ok(floor>=0&&floor<.003)
      assert.ok(bounds(f.lead.root)[0]>top+.265)
      for(const t of [catchIt,.656,ride,gone,.754]){
        f.pose(t)
        const [bottom,crest]=bounds(pillow)
        const gap=bounds(f.lead.root)[0]-crest
        assert.ok(gap>-.022&&gap<.011,label+' base '+t+' '+gap)
        assert.ok(flatGap(at(pillow),at(f.lead.root))<1e-6)
        if(t===catchIt)assert.ok(bottom>=0&&bottom<.002&&crest<top*.51)
        if(t===ride)assert.ok(bottom>.203&&crest-bottom>.26)
        if(t===gone)assert.ok(!f.partner.root.visible&&visible(f.props.root).includes(pillow))
      }
      f.pose(land)
      assert.ok(!visible(f.props.root).includes(pillow))
      assert.ok(f.lead.root.position.length()<1e-6)
      f.pose(again)
      assert.deepEqual(visible(f.props.root).map(m=>m.name),['Goose down'])
    }finally{f.dispose()}
  }
}))

test('The moving pillow has no jump where ownership and contact change',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,41,side===1,side===-1,true,false,4)
    const matrix=(t:number,reverse=false)=>{
      f.pose(t,reverse)
      return f.props.root.getObjectByName('Pillow')!.matrixWorld.toArray()
    }
    try{
      for(const t of [toss,slide,catchIt,gone]){
        const before=matrix(t-.00001)
        const after=matrix(t+.00001,true)
        for(let i=0;i<before.length;i++)assert.ok(Math.abs(before[i]-after[i])<.001)
      }
    }finally{f.dispose()}
  }
}))

test('Rewind, draw order and a direct seek past the knight give the same props, with no leakage into another take',()=>studio(()=>{
  const f=setup('festival',1,43,true,true,true,false,4)
  const frame=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    return visible(f.props.root).map(m=>[m.name,m.geometry.uuid,...m.matrixWorld.toArray()])
  }
  try{
    const crossing=frame(.735,true)
    assert.ok(crossing.some(([name])=>name==='Pillow'))
    const keyframes=marks.map(t=>frame(t))
    assert.equal(Math.max(...keyframes.map(k=>k.length)),5)
    assert.equal(frame(.661).filter(([name])=>name==='Goose down').length,2)
    assert.deepEqual(frame(.971),[])
    const assembly=new Set(keyframes.flatMap(k=>k.map(([name])=>name)))
    const original={...f.spec}
    for(const patch of [{reduced:true},{encore:false},{interlude:true},{special:'promotion' as const}]){
      Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},original,patch)
      for(const t of [ten,slide,ride,again])assert.ok(frame(t).every(([name])=>!assembly.has(name)))
    }
    Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},original)
    assert.deepEqual(frame(.735),crossing)
    for(let i=marks.length-1;i>=0;i--)assert.deepEqual(frame(marks[i],true),keyframes[i])
  }finally{f.dispose()}
}))

test('Single player portraits clear sleeves, jewellery, pillow and neighbours at both ends of the diagonal',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const owner of ['lead','partner'] as const){
    const f=setup(style,side,side===1?43:44,false,side===1,true,false,side===1?1:4)
    const portrait=f[owner]
    portrait.setPhoto('single portrait')
    f.spec.photo=true
    try{
      for(const t of [...marks,.069,.097,.137,.199,.222,.394,.472,.521,.615,.698,.823]){
        f.pose(t,t>ten)
        if(!portrait.root.visible)continue
        for(const target of [f.lead.root,f.partner.root,f.props.root,f.crowd]){
          const depth=inside(portrait,target,target===portrait.root)
          assert.ok(depth<.002,[style,side,owner,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('The original five exchanges for every cast still play over Count backwards',()=>{
  const clip=catalogue().find(c=>c.id==='bxn-encore')!
  assert.equal(clip.name,'Count backwards')
  assert.ok(Math.abs(actionTime(posterPose(clip),true)-ten)<.001)
  for(const style of styles){
    const rows=scriptsFor(clip,{...defaults(),style})
    assert.equal(rows.length,5)
    assert.deepEqual(rows,[...encoreScripts.b.n,...encoreReadings('bn',style)])
  }
})

test('Bxc6, Bxc3, Bxh6 deal the same three takes across undo and redo',()=>{
  const {game,record}=reply()
  assert.equal(record.actors,31)
  assert.equal(record.san,'Bxc3')
  assert.equal(record.color,'b')
  const captures=game.turns.slice(-3)
  assert.deepEqual(captures.map(t=>t.result.san),['Bxc6','Bxc3','Bxh6'])
  assert.deepEqual(captures.map(t=>[t.encore,t.interlude]),[[false,false],[true,false],[false,true]])
  for(const {result} of captures){
    assert.equal(result.piece.role,'b')
    assert.equal(result.captured?.role,'n')
  }
  const name=()=>captureName({...spec,encore:game.last(0)?.encore,interlude:game.last(0)?.interlude})
  assert.equal(name(),'Mushroom season')
  game.undo()
  assert.equal(name(),'Count backwards')
  game.undo()
  assert.equal(name(),'Loose lips')
  game.redo()
  assert.equal(name(),'Count backwards')
  game.redo()
  assert.equal(name(),'Mushroom season')
  const edge=reply(true)
  assert.equal(edge.record.san,'Bxb8')
  assert.equal(edge.record.color,'w')
  assert.ok(edge.game.last(0)?.encore)
})
