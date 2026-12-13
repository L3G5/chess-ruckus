import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Mesh,Vector3,type Object3D} from 'three'
import {defaults} from '../../src/game/options'
import {catalogue,scriptsFor} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {actionTime,captureName,clockTime,moveDuration,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {encoreScripts} from '../encore-writing'
import {scoreMove} from '../foley/score'
import {inside,outline,overlap} from '../ru-angle/contact'
import {studio,styles} from '../ru-door-knock/model'
import {encoreReadings} from '../russian-comedy/pairs'
import {setup} from './fixture'
import {budgetShot,isBudget} from './framing'
import {caught,cue,flounce,high,hinge,joint,keyTop,land,open,rest,setDown,slam,snatch,strike,toss} from './marks'
import {reply} from './reply'

const spec:MoveSpec={role:'k',captured:'q',encore:true,seed:43,distance:1}
const sides=[-1,1] as const
const times=[.093,setDown,open,toss,.302,cue,strike,.418,high,snatch,.512,.526,caught,.58,slam,.619,
  flounce,.698,.739,.778,land,.821,rest,.925,.959]
const near=(a:number,b:number,epsilon=.00001)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b)
const position=(o:Object3D)=>new Vector3().setFromMatrixPosition(o.matrixWorld)
const bounds=(o:Object3D)=>new Box3().setFromObject(o,true)
function meshes(group:Object3D){
  const out=new Map<string,Mesh>()
  group.traverseVisible(m=>{if(m instanceof Mesh)out.set(m.name,m)})
  return out
}
function bottomVertex(hand:Mesh){
  const point=new Vector3(),bottom=new Vector3(0,Infinity,0)
  const p=hand.geometry.attributes.position
  for(let i=0;i<p.count;i++){
    point.fromBufferAttribute(p,i).applyMatrix4(hand.matrixWorld)
    if(point.y<bottom.y)bottom.copy(point)
  }
  return bottom
}

test('The royal budget retains the concert, the refund, exposure, optional button and two house readings per cast',()=>{
  const clip=catalogue().find(c=>c.id==='kxq-encore')!
  assert.equal(clip.name,'The royal budget')
  assert.equal(captureName(spec),clip.name)
  assert.equal(clip.encore,true)
  near(actionTime(posterPose(clip),true),high,.001)
  const base=encoreScripts.k.q
  assert.deepEqual(base.map(s=>s.reply),['You can afford a rest.','Actually, we need that back.',
    'Let’s start with your accounts.','Solid brass.'])
  for(const style of styles)for(const language of [false,true]){
    const rows=scriptsFor(clip,{...defaults(),style,language,cheeky:false})
    assert.equal(rows.length,language?6:5)
    assert.deepEqual(rows,[...base.slice(0,language?4:3),...encoreReadings('kq',style)])
    assert.equal(rows.at(-2)?.reply,'One step, two… I’m broke!')
    assert.equal(rows.at(-1)?.reply,style==='modern'?'How about a voice note?':
      style==='medieval'?'All of it! Map’s on the back.':'We got it out of his hat.')
  }
})

test('A pawn promotes between two captures of a Queen by the very same King in four legal openings',()=>{
  for(const [key,san,color] of [['rank','Kxd3','w'],['file','Kxe2','w'],['diagonal','Kxd1','w'],['black','Kxd8','b']] as const){
    const {game,record}=reply(key)
    assert.equal(record.actors,30)
    assert.equal(record.san,san)
    assert.equal(record.color,color)
    const takes=game.turns.filter(t=>t.result.captured?.role==='q')
    const promotion=game.turns.find(t=>t.result.move.promotion==='q')!
    assert.deepEqual(takes.map(t=>[t.encore,t.interlude]),[[false,false],[true,false]])
    assert.equal(takes[0].result.piece.role,'k')
    assert.equal(takes[0].result.piece.id,takes[1].result.piece.id)
    assert.notEqual(takes[0].result.captured!.id,takes[1].result.captured!.id)
    assert.equal(promotion.result.piece.id,takes[1].result.captured!.id)
    game.undo()
    assert.notEqual(game.last(0)?.encore,true)
    game.redo()
    assert.equal(game.last(0)?.seed,takes[1].seed)
    assert.equal(game.last(0)?.encore,true)
  }
})

test('She plays one key, sees the withdrawal and flounces off. He lands and falls asleep.',()=>{
  const springs=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,43,44]){
    const take={...spec,style,cameraSide,seed,distance:seed%2?1:Math.SQRT2,photo:seed===42,crowded:true}
    const king=(t:number)=>sampleMove(take,t),queen=(t:number)=>sampleVictim(take,t)
    assert.deepEqual(king(0),restPose())
    assert.deepEqual(queen(0),restPose())
    assert.deepEqual(king(1),restPose(1))
    assert.equal(glove(king(cue),opposite(cameraSide)).gesture,'point')
    assert.equal(glove(queen(strike),opposite(cameraSide)).gesture,'point')
    assert.equal(glove(queen(slam),opposite(cameraSide)).gesture,'fist')
    assert.equal(queen(high).face,'shock')
    assert.equal(queen(slam).face,'angry')
    assert.equal(king(snatch).face,'oops')
    assert.equal(king(caught).face,'smug')
    assert.equal(king(slam).face,'shock')
    assert.ok(queen(flounce).lift>.25)
    springs.add(queen(flounce).lift)
    assert.equal(king(land).advance,1)
    near(king(land).lift,0)
    assert.ok(king(land-.003).advance<1)
    assert.equal(king(rest).blink,1)
    assert.equal(king(rest).face,'smile')
    assert.ok(Math.abs(king(rest).headRoll)>.3)
    assert.equal(king(rest).left.gesture,'open')
    assert.equal(king(rest).right.gesture,'open')
    let advance=0,scale=1
    for(let i=0;i<=500;i++){
      const t=i/500,a=king(t),b=queen(t)
      assert.ok(a.advance>=advance&&a.advance<=1)
      assert.ok(b.scale>=0&&b.scale<=scale)
      if(t<=.5)assert.equal(b.scale,1)
      if(t>=.8)assert.equal(b.scale,0)
      for(const p of [a,b]){
        assert.ok(p.lift>=0)
        assert.ok(Math.abs(p.lookX??0)<=1&&Math.abs(p.lookY??0)<=1)
        assert.notEqual(p.face,'kiss')
        assert.notEqual(p.left.gesture,'rude')
        assert.notEqual(p.right.gesture,'rude')
      }
      advance=a.advance
      scale=b.scale
    }
    for(const t of times){
      const reduced=sampleMove({...take,reduced:true},t)
      assert.deepEqual(reduced,restPose(reduced.advance))
    }
  }
  assert.equal(springs.size,4)
})

test('The fingertip reaches the depressed ivory key and the knuckles reach the hinged cover in either seat',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true])for(const diagonal of [false,true]){
    const f=setup(style,side,side===1?44:41,photo,photo,false,false,diagonal)
    const desc=[style,side,photo,diagonal].join(' ')
    try{
      f.pose(open)
      const props=meshes(f.props.root)
      const key=props.get('Ivory')!,lid=props.get('Lid')!,box=props.get('Piano')!
      const frame=box.matrixWorld.clone().invert(),hand=f.partner.handAnchor(opposite(side))
      near(position(lid).applyMatrix4(frame).z,hinge)
      near(position(lid).y,joint)
      near(bounds(key).max.y,keyTop)
      assert.ok(-lid.rotation.x>Math.PI/2)
      f.pose(strike)
      const touch=bottomVertex(hand)
      near(bounds(key).max.y,keyTop-.019)
      assert.ok(bounds(key).distanceToPoint(touch)<.011,desc+' key '+touch.toArray())
      assert.ok(!meshes(f.props.root).has('Quaver'))
      for(const t of [high,caught,slam]){
        f.pose(t)
        near(bounds(key).max.y,keyTop)
        near(position(lid).applyMatrix4(frame).z,hinge)
        near(position(lid).y,joint)
      }
      near(lid.rotation.x,0)
      assert.ok(bounds(lid).distanceToPoint(bottomVertex(hand))<.013,desc+' lid')
      assert.ok(!meshes(f.props.root).has('Quaver'))
      f.pose(.61)
      assert.ok(lid.rotation.x<-.1)
      f.pose(.635)
      near(lid.rotation.x,0)
    }finally{f.dispose()}
  }
}))

test('The same key travels farther for a promoted pianist with a longer index finger',()=>studio(()=>{
  for(const style of ['medieval','modern'] as const)for(const side of sides){
    const travel:number[]=[]
    for(const key of ['diagonal','black'] as const){
      const {record,game}=reply(key)
      const pianist=record.positions[0].board[record.m.to]!
      const f=setup(style,side,game.last(0)!.seed,false,false,false,false,true,pianist)
      try{
        f.pose(strike)
        const ivory=meshes(f.props.root).get('Ivory')!
        const tip=bottomVertex(f.partner.handAnchor(opposite(side)))
        near(bounds(ivory).max.y,tip.y,.003)
        const peak=-ivory.position.y
        travel.push(peak)
        // Longer fingers must never make the key jump before or after
        // the downbeat. It bottoms out exactly once at the attack.
        for(let i=343;i<=422;i++){
          f.pose(i/1000)
          assert.equal(-ivory.position.y===peak,i===382)
          assert.ok(-ivory.position.y<=peak)
        }
        f.pose(high)
        near(ivory.position.y,0)
      }finally{f.dispose()}
    }
    assert.ok(travel[1]-travel[0]>.011)
  }
}))

test('A single copper springs back to the same glove as the note goes back into the piano',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,43,false,true,false)
    try{
      f.pose(toss)
      const coin=meshes(f.props.root).get('Penny')!
      const hand=f.lead.handAnchor(side)
      for(const mark of [toss,caught]){
        f.pose(mark)
        const gap=position(hand).distanceTo(position(coin))
        assert.ok(gap>.13&&gap<.195)
        f.pose(mark-1e-6)
        const before=coin.matrixWorld.clone()
        f.pose(mark+1e-6,true)
        for(let i=0;i<16;i++)near(coin.matrixWorld.elements[i],before.elements[i],.0002)
      }
      f.pose(cue)
      assert.ok(position(coin).y>1.14)
      f.pose(high)
      const note=meshes(f.props.root).get('Quaver')!
      assert.ok(position(note).y>position(coin).y+.25)
      assert.ok(position(note).z>position(coin).z+.24)
      assert.ok(position(coin).distanceTo(position(hand))>.43)
      f.pose(caught)
      assert.ok(position(note).y<.59&&note.scale.x<.5)
      f.pose(.692)
      assert.equal(meshes(f.props.root).size,0)
    }finally{f.dispose()}
  }
}))

test('Five meshes seek without state from the other actor or a previous portrait',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,44,true,true,false)
    try{
      const read=(t:number,reverse=false)=>{
        f.pose(t,reverse)
        const all=meshes(f.props.root)
        assert.ok(all.size<=5)
        for(const actor of [f.lead,f.partner]){
          assert.ok(inside(actor,f.props.root)<.002,[style,side,t,'costume'].join(' '))
          assert.ok(inside(actor,actor.root,true)<.002,[style,side,t,'hand'].join(' '))
        }
        return [...all].map(([name,m])=>[name,...m.matrixWorld.elements])
      }
      for(const spare of [undefined,f.lead,f.partner]){
        if(spare){
          f.lead.setPhoto('fixture')
          f.partner.setPhoto('fixture')
          spare.setPhoto(undefined)
        }
        assert.equal(read(high).length,5)
        for(const t of times){
          const before=read(t)
          read(.915)
          assert.deepEqual(read(t,true),before)
        }
      }
      f.spec.reduced=true
      assert.deepEqual(read(high),[])
      assert.deepEqual(read(1),[])
    }finally{f.dispose()}
  }
}))

test('The flying copper, Queen’s crown and King’s crossing clear the two occupied corners',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,side===1?42:41,side===1,true,true,false,true)
    try{
      const crowd=outline(f.crowd).parts.get('rule')!
      for(const t of [.155,.251,.338,.382,high,.503,.526,.551,.596,.691,.733,.748,.766,.778,land,rest]){
        f.pose(t)
        for(const group of [f.lead.root,f.partner.root,f.props.root]){
          const {floor,parts}=outline(group)
          assert.ok(floor>-.001)
          for(const bins of parts.values())assert.ok(overlap(crowd,bins)<=2,[style,side,t].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('The felt King lowers both mittens beneath his beard as he wakes',()=>studio(()=>{
  for(const side of sides){
    const f=setup('festival',side,43,false,true,false)
    try{
      for(const t of [.925,.938,.947,.95,.953,.961,.974]){
        f.pose(t)
        const parts=outline(f.lead.root,f.lead,side).parts
        for(const hand of ['k near','k far']){
          assert.ok(overlap(parts.get(hand)!,parts.get('k head')!)<=2,hand+' '+side+' '+t)
        }
      }
    }finally{f.dispose()}
  }
}))

test('The piano note lasts to the cover impact on both clocks. The camera holds through the answer.',()=>{
  assert.ok(isBudget(spec))
  for(const other of [{encore:false},{interlude:true},{reduced:true},{role:'q'},{captured:'p'},{special:'drop'}] as const)
    assert.equal(isBudget({...spec,...other}),false)
  for(const slow of [true,false]){
    const take={...spec,slow}
    const score=scoreMove(take,moveDuration(take))
    const key=score.hits.filter(h=>h.sound==='concertKey')
    assert.equal(key.length,1)
    assert.equal(key[0].sustain?.until,'fallboard')
    for(const [sound,t] of [['deskFeet',setDown],['latch',open],['royalCopper',toss],['glove',cue],
      ['concertKey',strike],['purseString',snatch],['royalCopper',caught],['fallboard',slam],
      ['fringe',flounce],['wood',land],['sleepyPurr',rest]] as const){
      assert.ok(score.hits.some(h=>h.sound===sound&&Math.abs(actionTime(h.at/score.seconds,slow)-t)<.001))
    }
    for(const yaw of [-.94,.94]){
      const target=new Vector3(2,.61,-1),angle={yaw,elevation:.61}
      for(const t of [toss,high,caught,slam,rest]){
        const [at,height,lens,weight]=budgetShot(target,3.28,angle,clockTime(t,slow),t,20,12)
        assert.ok(height<3.1&&at.y>.63&&lens.elevation>=.65)
        assert.ok(Math.abs(Math.abs(lens.yaw)-Math.PI/2)<.2)
        assert.ok(weight>.91)
      }
      assert.deepEqual(target,new Vector3(2,.61,-1))
      assert.deepEqual(angle,{yaw,elevation:.61})
    }
  }
})
