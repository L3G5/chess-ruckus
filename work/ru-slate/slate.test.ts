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
import {studio,styles} from '../ru-door-knock/model'
import {scoreMove} from '../foley/score'
import {gripGap} from './contact'
import {setup} from './fixture'
import {isSlate,slateShot} from './framing'
import {again,catchAt,check,director,faint,first,gone,land,peek,player,revive,second,swoon,third} from './marks'
import {reply} from './reply'

const spec:MoveSpec={role:'q',captured:'b',distance:1,seed:43,encore:true}
const sides=[-1,1] as const
const close=(a:number,b:number,delta=1e-6)=>assert.ok(Math.abs(a-b)<delta,[a,b].join(' vs '))
const shots=[.12,.197,first,.276,faint,peek,revive,.443,second,.515,again,.555,catchAt,.59,.604,.615,third,.661,swoon,.712,check,.748,gone,.804,.823,land,.918]

test('Cut! keeps the original title, three exchanges, shared reading and house reading in every set',()=>{
  const clip=catalogue().find(c=>c.id==='qxb-encore')!
  assert.equal(captureName(spec),'Cut!')
  assert.equal(clip.name,'Cut!')
  assert.ok(clip.encore)
  close(actionTime(posterPose(clip),true),catchAt,.001)
  for(const style of styles){
    const rows=scriptsFor(clip,{...defaults(),style,language:false,cheeky:false})
    assert.equal(rows.length,5)
    assert.deepEqual(rows,[...encoreScripts.q.b,...encoreReadings('qb',style)])
  }
})

test('Four legal queen and bishop auditions survive undo and redo with the chosen encore',()=>{
  for(const [key,san,color] of [['reply','Qxe6','b'],['edge','Qxe3','w'],['centre','Qxd6','b'],['far','Qxa6','b']] as const){
    const {game,record}=reply(key)
    assert.equal(record.actors,31)
    assert.equal(record.color,color)
    assert.equal(record.san,san)
    const captures=game.turns.filter(turn=>turn.result.captured)
    assert.deepEqual(captures.map(t=>[t.encore,t.interlude]),[[false,false],[true,false]])
    for(const {result} of captures){
      assert.equal(result.piece.role,'q')
      assert.equal(result.captured?.role,'b')
    }
    const seed=game.last(0)!.seed
    game.undo()
    assert.equal(game.last(0),captures[0])
    game.redo()
    assert.equal(game.last(0)?.seed,seed)
    assert.equal(game.last(0)?.encore,true)
  }
})

test('Two overacted collapses, two peeks, one stolen scene and a matching peek from the director',()=>{
  const heights=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,43,44]){
    const take={...spec,style,cameraSide,seed,distance:[1,Math.SQRT2,5,7*Math.SQRT2][seed%4],crowded:seed!==43,photo:seed===41}
    const a=(t:number)=>sampleMove(take,t)
    const b=(t:number)=>sampleVictim(take,t)
    assert.deepEqual(a(0),restPose())
    assert.deepEqual(a(1),restPose(1))
    assert.deepEqual(b(0),restPose())
    assert.equal(glove(b(.2),cameraSide).gesture,'point')
    assert.ok(b(faint).pitch<-.8&&b(faint).blink===1)
    assert.equal(b(peek).face,'oops')
    assert.equal(b(peek).blink,0)
    assert.ok(b(revive).stretch>1.12&&b(revive).lift>.13)
    heights.add(b(revive).lift)
    assert.ok(b(.515).stretch<.69&&b(.515).blink>.9)
    assert.equal(b(again).face,'angry')
    assert.equal(b(again).blink,0)
    assert.equal(glove(b(catchAt),opposite(cameraSide)).gesture,'fist')
    assert.equal(a(catchAt).face,'shock')
    assert.ok(a(swoon).pitch<-.65&&a(swoon).blink===1)
    assert.equal(b(swoon).face,'smug')
    assert.equal(a(check).face,'oops')
    assert.equal(a(check).blink,0)
    assert.equal(b(gone).scale,0)
    assert.equal(a(land).advance,1)
    assert.equal(a(land).lift,0)
    let last=1,advance=0
    for(let i=0;i<=300;i++){
      const t=i/300,lead=a(t),actor=b(t)
      assert.ok(lead.advance>=advance&&lead.advance<=1)
      assert.ok(actor.scale>=0&&actor.scale<=last)
      assert.ok(lead.lift>=0&&actor.lift>=0)
      for(const pose of [lead,actor])assert.ok(Math.abs(pose.lookX??0)<=1&&Math.abs(pose.lookY??0)<=1)
      if(t<=.5)assert.equal(actor.scale,1)
      if(t>=.8)assert.equal(actor.scale,0)
      last=actor.scale
      advance=lead.advance
    }
  }
  assert.equal(heights.size,4)
})

test('One hinge, three real contacts and a handoff between the sculpted gloves',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const diagonal of [true,false]){
    const f=setup(style,side,side===1?42:43,diagonal,diagonal,true,1,false,diagonal)
    try{
      const a=f.lead.handAnchor(side),b=f.partner.handAnchor(opposite(side))
      for(const t of [.197,first,faint,peek,revive,second,again,catchAt,.589,.599,.608,.615,third,.644,.677,swoon,check]){
        f.pose(t,t>second)
        const base=f.props.root.getObjectByName('Slate') as Mesh
        const rail=f.props.root.getObjectByName('Clapper') as Mesh
        const anchor=(m:Mesh)=>m.getWorldPosition(new Vector3())
        close(anchor(base).distanceTo(anchor(rail)),0)
        const room=base.localToWorld(new Vector3(.665,0,0)).distanceTo(rail.localToWorld(new Vector3(.665,0,0)))
        if([first,second,third].includes(t))close(room,0)
        if([.197,revive,catchAt].includes(t))assert.ok(room>.4)
        if(t<=third){
          close(anchor(a).distanceTo(base.localToWorld(new Vector3(...director))),0)
          assert.ok(gripGap(a,base,false)<.01,[style,side,t,'director'].join(' '))
        }
        if(t>=catchAt){
          close(anchor(b).distanceTo(rail.localToWorld(new Vector3(...player))),0)
          assert.ok(gripGap(b,rail,true)<.01,[style,side,t,'bishop'].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('A backward seek, seat change or routine switch never leaves a loose clapper or a jump at the transfer',()=>studio(()=>{
  const f=setup('modern',-1,42,false,false,true,1,false,true)
  const frames=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    const seen:Mesh[]=[]
    f.props.root.traverseVisible(m=>{if(m instanceof Mesh)seen.push(m)})
    return seen.map(m=>({id:m.uuid,matrix:m.matrixWorld.toArray()}))
  }
  try{
    const open=frames(catchAt),closed=frames(third),stolen=frames(swoon)
    assert.equal(open.length,2)
    assert.deepEqual(frames(gone),[])
    assert.deepEqual(frames(.921),[])
    for(const patch of [{reduced:true},{encore:false},{interlude:true},{special:'promotion' as const}]){
      const original={...f.spec}
      Object.assign(f.spec,patch)
      assert.ok(frames(revive).every(m=>!open.some(x=>x.id===m.id)))
      Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},original)
    }
    f.spec.cameraSide=1
    assert.notDeepEqual(frames(catchAt),open)
    f.spec.cameraSide=-1
    assert.deepEqual(frames(swoon,true),stolen)
    assert.deepEqual(frames(third,true),closed)
    assert.deepEqual(frames(catchAt,true),open)
    let last:Vector3|undefined
    for(let i=570;i<=660;i++){
      f.pose(i/1000)
      const tip=f.props.root.getObjectByName('Clapper')!.localToWorld(new Vector3(.683,.046,0))
      if(last)assert.ok(last.distanceTo(tip)<.044,[i,last.distanceTo(tip)].join(' '))
      last=tip
    }
    f.pose(third-1e-7)
    const before=f.props.root.getObjectByName('Slate')!.getWorldPosition(new Vector3())
    f.pose(third+1e-7,true)
    close(before.distanceTo(f.props.root.getObjectByName('Slate')!.getWorldPosition(new Vector3())),0,.00001)
  }finally{f.dispose()}
}))

test('The director and actor can wear portraits separately or together',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const owner of ['lead','partner','both']){
    const f=setup(style,side,side===1?43:44,false,side===1,true,1,false,side===1)
    f.spec.photo=true
    const cast=owner==='both'?[f.lead,f.partner]:[owner==='lead'?f.lead:f.partner]
    for(const actor of cast)actor.setPhoto('fixture')
    try{
      for(const t of shots){
        f.pose(t,t>second)
        for(const actor of cast)for(const root of [f.lead.root,f.partner.root,f.props.root]){
          const depth=inside(actor,root,root===actor.root)
          assert.ok(depth<.002,[style,side,owner,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('Both actors and the clapper stay clear of the surrounding rank and diagonal',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,side===1?41:42,true,side===1,true,1,false,side===1)
    try{
      assert.ok(f.crowd.children.length>=10)
      const neighbours=outline(f.crowd).parts.values().next().value!
      for(const t of shots){
        f.pose(t)
        for(const root of [f.lead.root,f.partner.root,f.props.root]){
          const trace=outline(root)
          assert.ok(trace.floor>=-.001)
          for(const cells of trace.parts.values()){
            const n=overlap(cells,neighbours)
            assert.ok(n<=2,[style,side,t,n].join(' '))
          }
        }
      }
    }finally{f.dispose()}
  }
}))

test('Normal speed and slow motion share the same three claps, peeks and close-up',()=>{
  assert.ok(isSlate(spec))
  for(const patch of [{encore:false},{interlude:true},{reduced:true},{captured:'n' as const},{special:'promotion' as const}]){
    assert.ok(!isSlate({...spec,...patch}))
  }
  const focus=new Vector3(1,.61,3),angle={yaw:.74,elevation:.6}
  for(const slow of [false,true]){
    const score=scoreMove({...spec,slow},2500)
    for(const [sound,times] of [['cutRail',[first,second,third]],['peep',[peek,again,check]]] as const){
      const hits=score.hits.filter(h=>h.sound===sound)
      assert.equal(hits.length,3)
      for(const [i,t] of times.entries()){
        close(actionTime(hits[i].at/score.seconds,slow),t,.001)
        const [,height,view,weight]=slateShot(focus,3.12,angle,clockTime(t,slow),t)
        assert.equal(weight,1)
        assert.ok(height>2.7&&height<3.12)
        assert.equal(view.yaw,angle.yaw)
        assert.ok(view.elevation>=.66)
      }
    }
  }
  const [jump]=slateShot(focus,3.12,angle,clockTime(.79,true),.79)
  assert.ok(jump.y>focus.y+.35)
  assert.deepEqual(focus.toArray(),[1,.61,3])
  assert.equal(slateShot(focus,3.12,angle,1,1)[3],0)
})
