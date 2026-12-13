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
import {inside,outline,overlap} from '../ru-angle/contact'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {answer,bounce,feet,first,gone,land,peak,rattle,rebound,second,takeoff} from './index'
import {isRollCall,rollCallShot} from './framing'
import {setup} from './fixture'
import {reply} from './reply'

const spec:MoveSpec={role:'r',captured:'p',encore:true,seed:44,distance:1}
const sides=[-1,1] as const
const marks=[.212,first,.313,feet,second,takeoff,peak,.582,bounce,.601,rebound,.665,.701,.713,gone,rattle,.779,land,.813,answer,.883,.924]
const near=(a:number,b:number,delta=1e-6)=>assert.ok(Math.abs(a-b)<delta,[a,b].join(' vs '))

test('Drill practice preserves the three original exchanges, shared reading and house punchline',()=>{
  assert.equal(captureName(spec),'Drill practice')
  const clip=catalogue().find(c=>c.id==='rxp-encore')!
  assert.equal(clip.name,'Drill practice')
  near(actionTime(posterPose(clip),true),peak,.001)
  for(const style of styles){
    const rows=scriptsFor(clip,{...defaults(),style,language:false,cheeky:false})
    assert.equal(rows.length,5)
    assert.deepEqual(rows,[...encoreScripts.r.p,...encoreReadings('rp',style)])
  }
})

test('Three legal rook replies from the opening reach the encore and survive undo and redo',()=>{
  for(const [key,san,color] of [['reply','Rxg3','b'],['edge','Rxg7','w'],['centre','Rxe4+','b']] as const){
    const {game,record}=reply(key)
    assert.equal(record.san,san)
    assert.equal(record.color,color)
    assert.equal(record.actors,31)
    const captures=game.turns.filter(t=>t.result.captured)
    assert.deepEqual(captures.map(t=>[t.encore,t.interlude]),[[false,false],[true,false]])
    for(const {result} of captures){
      assert.equal(result.piece.role,'r')
      assert.equal(result.captured?.role,'p')
    }
    const before=game.last(0)!
    game.undo()
    assert.ok(!game.last(0)?.encore)
    game.redo()
    assert.equal(game.last(0)?.seed,before.seed)
    assert.ok(game.last(0)?.encore)
  }
})

test('The pupil salutes higher on each command, and the coach answers after landing',()=>{
  const heights=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,43,44]){
    const take={...spec,style,cameraSide,seed,distance:1+2*(seed%4),crowded:seed%2===1,photo:seed===44}
    const a=(t:number)=>sampleMove(take,t)
    const b=(t:number)=>sampleVictim(take,t)
    assert.deepEqual(a(0),restPose())
    assert.deepEqual(a(1),restPose(1))
    assert.deepEqual(b(0),restPose())
    assert.equal(glove(a(first),cameraSide).gesture,'open')
    assert.equal(glove(a(second),cameraSide).gesture,'point')
    assert.ok(b(.313).lift>.26&&b(.313).lift<.4)
    assert.ok(b(feet).lift<.032&&b(feet).stretch<.8)
    assert.ok(b(peak).lift>1.2&&b(peak).stretch>1.2)
    assert.ok(b(peak).headPitch>(take.photo?.2:.3)&&a(peak).headPitch<(take.photo?-.2:-.4))
    assert.equal(b(peak).face,'shock')
    heights.add(b(peak).lift)
    for(const t of [.313,.46,peak,.574,bounce,.665]){
      const salute=glove(b(t),opposite(cameraSide))
      assert.equal(salute.gesture,'open')
      assert.ok(salute.y>.32&&salute.roll*cameraSide<-.98)
    }
    assert.ok(b(bounce).lift<.024&&b(.601).stretch<.67)
    assert.ok(b(.665).lift>1.2&&b(.665).scale>.65)
    assert.equal(b(gone).scale,0)
    near(a(gone).advance,1-1/take.distance)
    assert.equal(a(land).advance,1)
    assert.equal(a(land).lift,0)
    assert.equal(a(land).side,0)
    assert.equal(a(answer).blink,1)
    assert.ok(a(.883).lift>.24&&glove(a(.883),cameraSide).roll*cameraSide>.98)
    assert.equal(a(.924).lift,0)
    let scale=1,advance=0
    for(let i=0;i<=500;i++){
      const t=i/500,rook=a(t),pawn=b(t)
      assert.ok(rook.advance>=advance&&rook.advance<=1)
      assert.ok(pawn.scale>=0&&pawn.scale<=scale)
      assert.ok(rook.lift>=0&&pawn.lift>=0)
      if(t<=.5)assert.equal(pawn.scale,1)
      if(t>=.8)assert.equal(pawn.scale,0)
      advance=rook.advance
      scale=pawn.scale
    }
    for(const t of marks){
      const simple=sampleMove({...take,reduced:true},t)
      assert.deepEqual(simple,restPose(simple.advance))
      near(actionTime(clockTime(t,true),true),t,.00001)
    }
  }
  assert.equal(heights.size,4)
})

test('The full-size pupil passes above the whistle and the last rebound drops through its open top',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,photo?42:43,photo,photo,false,photo?6:1)
    const at=(name:string)=>f.props.root.getObjectByName(name) as Mesh
    const label=[style,side,photo].join(' ')
    try{
      f.pose(first)
      const whistle=at('Whistle'),pea=at('Pea'),rays=at('Tweet'),mouth=at('Mouthpiece')
      for(const t of [first,second,answer]){
        f.pose(t,t===second)
        assert.ok(rays.visible&&whistle.visible&&mouth.visible)
        assert.equal(pea.visible,t===answer)
        const lip=mouth.getWorldPosition(new Vector3())
        const socket=mouth.localToWorld(new Vector3(0,0,1))
        assert.ok(lip.distanceTo(f.lead.head.getWorldPosition(new Vector3()))<.49,label)
        assert.ok(socket.distanceTo(whistle.getWorldPosition(new Vector3()))<.09,label)
      }
      f.pose(peak)
      assert.ok(!rays.visible&&!pea.visible)
      assert.ok(bounds(f.partner.root)[0]>bounds(whistle)[1]+.20,label)
      assert.ok(bounds(f.partner.handAnchor(opposite(side)))[1]>f.partner.head.getWorldPosition(new Vector3()).y)
      assert.ok(bounds(f.props.root)[0]>.04)
      let y=Infinity
      for(let i=710;i<=717;i++){
        f.pose(i/1000,i%2===0)
        const foot=whistle.worldToLocal(f.partner.root.position.clone())
        assert.ok(f.partner.root.visible&&foot.y<y)
        assert.ok(Math.hypot(foot.x,foot.z)<.084,[label,i,foot.toArray()].join(' '))
        if(i===714)assert.ok(foot.y>.125)
        if(i===716)assert.ok(foot.y<.116)
        y=foot.y
      }
      f.pose(gone)
      assert.ok(!f.partner.root.visible)
      for(const t of [rattle,.773,land,answer,.883,.914]){
        f.pose(t)
        const local=whistle.worldToLocal(pea.getWorldPosition(new Vector3()))
        assert.ok(whistle.visible&&pea.visible)
        assert.ok(local.x*side>.09&&Math.hypot(local.y,local.z)<.051)
        if(t===land)near(f.lead.root.position.length(),0)
      }
    }finally{f.dispose()}
  }
}))

test('The mouthpiece clears one or two portraits, and both salute hands stay off the prints',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const owner of ['lead','partner','both']){
    const f=setup(style,side,side===1?43:44,false,side===1,false)
    f.spec.photo=true
    const cast=owner==='both'?[f.lead,f.partner]:[owner==='lead'?f.lead:f.partner]
    for(const portrait of cast)portrait.setPhoto('fixture')
    try{
      for(const t of [...marks,.183,.279,.341,.378,.417,.435,.552,.573,.615,.644,.729,.733,.753,.855,.897]){
        f.pose(t,t>peak)
        for(const portrait of cast)for(const root of [f.lead.root,f.partner.root,f.props.root]){
          const depth=inside(portrait,root,root===portrait.root)
          assert.ok(depth<.002,[style,side,owner,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('The catch and the last salute share one whistle through rewinds, swapped draw order and take changes',()=>studio(()=>{
  const f=setup('festival',-1,42,true,false,false,2)
  const frame=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    const all:Mesh[]=[]
    f.props.root.traverseVisible(m=>{if(m instanceof Mesh)all.push(m)})
    return all.map(m=>({name:m.name,id:m.uuid,matrix:m.matrixWorld.toArray()}))
  }
  try{
    const empty=frame(first),catching=frame(.714),full=frame(answer)
    assert.equal(full.length,6)
    assert.deepEqual(full.filter(m=>!empty.some(x=>x.id===m.id)).map(m=>m.name),['Pea'])
    assert.deepEqual(frame(.969),[])
    for(const patch of [{reduced:true},{encore:false},{interlude:true},{special:'promotion' as const}]){
      const original={...f.spec}
      Object.assign(f.spec,patch)
      for(const t of [first,peak,answer])assert.ok(frame(t).every(m=>!full.some(x=>x.id===m.id)))
      Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},original)
    }
    assert.deepEqual(frame(answer,true),full)
    assert.deepEqual(frame(.714,true),catching)
    assert.deepEqual(frame(first,true),empty)
    const last=new Vector3(),pos=new Vector3()
    for(let i=609;i<=919;i++){
      f.pose(i/1000)
      const whistle=f.props.root.getObjectByName('Whistle')!
      whistle.getWorldPosition(pos)
      if(i>609)assert.ok(last.distanceTo(pos)<.031)
      last.copy(pos)
    }
  }finally{f.dispose()}
}))

test('The close-up arrives for the first command and holds long enough for the coach to jump',()=>{
  assert.ok(isRollCall(spec))
  for(const patch of [{encore:false},{interlude:true},{reduced:true},{role:'n' as const},{special:'promotion' as const}]){
    assert.ok(!isRollCall({...spec,...patch}))
  }
  const focus=new Vector3(1,.61,3),angle={yaw:.74,elevation:.6}
  for(const slow of [false,true])for(const t of [first,second,peak,.665,land,.882]){
    const [target,height,view,weight]=rollCallShot(focus,3.12,angle,clockTime(t,slow),t)
    assert.equal(weight,1)
    if(t===peak||t===.665)assert.ok(target.y>1)
    assert.equal(height,3.12)
    assert.equal(view.yaw,angle.yaw)
    assert.ok(view.elevation>=.72)
  }
  assert.deepEqual(focus.toArray(),[1,.61,3])
  assert.equal(rollCallShot(focus,3.12,angle,1,1)[3],0)
})

test('The coach and whistle stay clear of sixteen spectators down a four-square file',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,side===1?41:42,true,true,true,4,true)
    try{
      const neighbours=outline(f.crowd,undefined,side,60,'ranks').parts.get('ranks')!
      assert.equal(f.crowd.children.length,16)
      for(const t of [first,second,peak,bounce,.651,.735,rattle,.771,land,answer,.883,.924]){
        f.pose(t)
        for(const root of [f.lead.root,f.partner.root,f.props.root]){
          const sample=outline(root)
          assert.ok(sample.floor>=-.001)
          for(const cells of sample.parts.values()){
            const pins=overlap(cells,neighbours)
            assert.ok(pins<=2,[style,side,t,pins].join(' '))
          }
        }
      }
    }finally{f.dispose()}
  }
}))
