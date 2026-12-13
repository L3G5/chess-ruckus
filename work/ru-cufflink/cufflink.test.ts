import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Mesh,Vector3,type Object3D} from 'three'
import {defaults} from '../../src/game/options'
import {catalogue,scriptsFor} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {actionTime,captureName,clockTime,moveDuration,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {encoreScripts} from '../encore-writing'
import {scoreMove} from '../foley/score'
import {encoreReadings} from '../russian-comedy/pairs'
import {inside,outline,overlap} from '../ru-angle/contact'
import {studio,styles} from '../ru-door-knock/model'
import {cufflinkShot,isCufflink} from './framing'
import {setup} from './fixture'
import {first,firstClick,glint,inspect,land,offer,second,secondClick,twirl} from './marks'
import {reply} from './reply'

const spec:MoveSpec={role:'k',captured:'n',distance:1,seed:43,encore:true}
const sides=[-1,1] as const
const marks=[.083,inspect,.237,first,.337,.369,firstClick,.429,offer,.49,second,.553,.578,.61,secondClick,
  .651,twirl,.752,land,glint,.916,.935,.97]
const flight=[[first,firstClick,'First'],[second,secondClick,'Second']] as const
const position=(object:Object3D)=>new Vector3().setFromMatrixPosition(object.matrixWorld)
const near=(x:number,y:number,epsilon=1e-6)=>assert.ok(Math.abs(x-y)<epsilon,x+' vs '+y)
function visible(root:Object3D){
  const meshes=new Map<string,Mesh>()
  root.traverseVisible(o=>{if(o instanceof Mesh)meshes.set(o.name,o)})
  return meshes
}

test('Royal dentist retains the original three readings, the optional tax and both extra exchanges on every set',()=>{
  const clip=catalogue().find(c=>c.id==='kxn-encore')!
  assert.equal(captureName(spec),'Royal dentist')
  assert.equal(clip.name,'Royal dentist')
  assert.equal(clip.encore,true)
  near(actionTime(posterPose(clip),true),.578,.001)
  const base=encoreScripts.k.n
  assert.deepEqual(base.map(s=>s.reply),['One more. We need cufflinks.','It had a crown.',
    'No, that one’s in my drink.','We know. This is a tax.'])
  for(const style of styles)for(const language of [true,false]){
    const rows=scriptsFor(clip,{...defaults(),style,language,cheeky:false})
    assert.equal(rows.length,language?6:5)
    assert.deepEqual(rows,[...base.slice(0,language?4:3),...encoreReadings('kn',style)])
  }
})

test('Both Kings can take both knights among 31 pieces and recover the second take after undo',()=>{
  for(const [key,san,color] of [['rank','Kxd2','w'],['file','Kxe2','w'],['diagonal','Kxd3','w'],['black','Kxd6','b']] as const){
    const {game,record}=reply(key)
    assert.equal(record.actors,31)
    assert.equal(record.color,color)
    assert.equal(record.san,san)
    const takes=game.turns.filter(t=>t.result.captured)
    assert.deepEqual(takes.map(t=>[t.encore,t.interlude]),[[false,false],[true,false]])
    assert.equal(takes[0].result.piece.id,takes[1].result.piece.id)
    assert.notEqual(takes[0].result.captured?.id,takes[1].result.captured?.id)
    for(const {result} of takes){
      assert.equal(result.piece.role,'k')
      assert.equal(result.captured?.role,'n')
    }
    game.undo()
    assert.equal(game.last(0)?.encore,undefined)
    game.redo()
    assert.equal(game.last(0)?.seed,takes[1].seed)
    assert.equal(game.last(0)?.encore,true)
  }
})

test('Two whistles, a request for the other cuff, a salute, then a full stop on the target',()=>{
  const jumps=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,43,44]){
    const take={...spec,style,cameraSide,seed,distance:seed%2?1:Math.SQRT2,crowded:true,photo:seed===43}
    const a=(t:number)=>sampleMove(take,t),b=(t:number)=>sampleVictim(take,t)
    assert.deepEqual(a(0),restPose())
    assert.deepEqual(a(1),restPose(1))
    assert.deepEqual(b(0),restPose())
    assert.equal(glove(b(inspect),opposite(cameraSide)).gesture,'point')
    for(const [t] of flight){
      assert.equal(b(t).face,'kiss')
      assert.equal(b(t).left.gesture,'open')
      assert.equal(b(t).right.gesture,'open')
      assert.ok(b(t).stretch>1.1)
    }
    assert.ok(glove(a(offer),opposite(cameraSide)).y>glove(a(offer),cameraSide).y)
    assert.ok(cameraSide*(a(firstClick).lookX!-a(offer).lookX!)>1.6)
    assert.equal(glove(b(twirl),opposite(cameraSide)).gesture,'open')
    assert.ok(b(twirl).lift>.26)
    jumps.add(b(twirl).lift)
    assert.equal(a(land).advance,1)
    near(a(land).lift,0)
    assert.equal(a(land).blink,1)
    assert.equal(a(glint).face,'smug')
    let scale=1,advance=0
    for(let i=0;i<=500;i++){
      const t=i/500,lead=a(t),guest=b(t)
      assert.ok(lead.advance>=advance&&lead.advance<=1)
      assert.ok(guest.scale>=0&&guest.scale<=scale)
      if(t<=.5)assert.equal(guest.scale,1)
      if(t>=.8)assert.equal(guest.scale,0)
      assert.ok(lead.lift>=0&&guest.lift>=0)
      for(const p of [lead,guest])assert.ok(Math.abs(p.lookX??0)<=1&&Math.abs(p.lookY??0)<=1)
      scale=guest.scale
      advance=lead.advance
    }
    for(const t of marks){
      const reduced=sampleMove({...take,reduced:true},t)
      assert.deepEqual(reduced,restPose(reduced.advance))
    }
  }
  assert.equal(jumps.size,4)
})

test('Each crown leaves the mouth, clears both heads and arrives at its own cuff without a jump',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,side===1?44:41,photo,photo,false)
    try{
      const find=(name:string)=>visible(f.props.root).get(name)!
      const place=(name:string)=>position(find(name))
      for(const [start,end,name] of flight){
        f.pose(start)
        const lip=f.props.root.getObjectByName('Whistle')!
        assert.ok(position(lip).distanceTo(place('Flying link'))<.033)
        assert.ok(position(lip).distanceTo(position(f.partner.head))<.642)
        const above=(start+end)/2
        f.pose(above)
        const high=place('Flying link')
        near(high.x,(f.lead.root.position.x+f.partner.root.position.x)/2)
        near(high.z,(f.lead.root.position.z+f.partner.root.position.z)/2)
        assert.ok(high.y>Math.max(position(f.lead.head).y,position(f.partner.head).y)+.26)
        assert.equal(!!find('First link'),name==='Second')
        f.pose(end-1e-8)
        const before=find('Flying link').matrixWorld.clone()
        assert.equal(find(name+' link'),undefined)
        f.pose(end,true)
        assert.equal(find('Flying link'),undefined)
        const after=find(name+' link').matrixWorld.elements
        for(let i=0;i<16;i++)near(before.elements[i],after[i],.00001)
        const palm=position(f.lead.handAnchor(name==='First'?side:opposite(side)))
        assert.ok(place(name+' cuff').distanceTo(palm)<.143)
        near(place(name+' link').distanceTo(place(name+' cuff')),.08)
      }
      f.pose(glint)
      assert.ok(place('First link').distanceTo(place('Second link'))>.53)
      assert.ok(find('First sparkle'))
      assert.ok(!find('Second sparkle'))
      f.pose(.916)
      assert.ok(!find('First sparkle'))
      assert.ok(find('Second sparkle'))
      f.pose(.975)
      assert.equal(visible(f.props.root).size,0)
    }finally{f.dispose()}
  }
}))

test('The handoffs seek cleanly in either draw order with either one or two portraits',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,44,true,false,false)
    try{
      const read=(t:number,reverse=false)=>{
        f.pose(t,reverse)
        const meshes=visible(f.props.root)
        assert.ok(meshes.size<=6)
        return [...meshes].map(([name,m])=>[name,...m.matrixWorld.elements])
      }
      for(const photo of [undefined,f.partner,f.lead]){
        if(photo){
          f.lead.setPhoto('fixture')
          f.partner.setPhoto('fixture')
          photo.setPhoto(undefined)
        }
        for(const t of marks){
          const a=read(t)
          read(1-t)
          assert.deepEqual(read(t,true),a)
          assert.ok(inside(f.lead,f.props.root)<.002&&inside(f.partner,f.props.root)<.002,[style,side,t].join(' '))
        }
      }
      f.spec.reduced=true
      assert.deepEqual(read(.578),[])
      assert.deepEqual(read(1),[])
      assert.equal(f.props.root.visible,false)
    }finally{f.dispose()}
  }
}))

test('The bases, crowns and gloves clear the nearest occupied squares on both diagonals',()=>studio(()=>{
  // Seed 43 has a low spring. The first cuff passes the high
  // hat at the outside corner a moment before the King lands.
  for(const style of styles)for(const [side,seed] of [[-1,41],[1,44],[-1,43]] as const){
    const f=setup(style,side,seed,side===1,true,true,false,true)
    try{
      const crowd=outline(f.crowd).parts.get('rule')!
      for(const t of [.14,.249,.337,.376,.408,.439,.496,.5,.578,.628,.66,.707,.752,.765,.771,.795,.916]){
        f.pose(t)
        for(const group of [f.lead.root,f.partner.root,f.props.root]){
          const {floor,parts}=outline(group)
          assert.ok(floor>-.001)
          for(const points of parts.values())assert.ok(overlap(crowd,points)<=2,[style,side,seed,t].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('Only the encore has this camera and both playback clocks put the pings on the catches',()=>{
  for(const slow of [true,false]){
    const take={...spec,slow}
    assert.equal(isCufflink(take),true)
    for(const other of [{encore:false},{interlude:true},{reduced:true},{role:'q'},{captured:'p'},{special:'drop'}] as const)
      assert.equal(isCufflink({...take,...other}),false)
    const focus=new Vector3(3,1.14,-2),angle={yaw:.75,elevation:.6}
    const score=scoreMove(take,moveDuration(take))
    for(const [sound,t] of [['toothPop',first],['royalCuff',firstClick],['toothPop',second],
      ['royalCuff',secondClick],['tinkly',glint],['tinkly',.916]] as const){
      const clock=clockTime(t,slow)
      assert.ok(score.hits.some(hit=>hit.sound===sound&&Math.abs(hit.at/score.seconds-clock)<.001))
      const [at,height,lens,weight]=cufflinkShot(focus,3.82,angle,clock,t)
      assert.ok(height>3&&height<3.5&&at.y<focus.y&&lens.elevation>=.63)
      assert.ok(weight>.91)
    }
    assert.deepEqual(focus,new Vector3(3,1.14,-2))
    assert.equal(angle.elevation,.6)
  }
})
