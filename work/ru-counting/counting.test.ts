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
import {inside,outline,overlap} from '../ru-angle/contact'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {encoreReadings} from '../russian-comedy/pairs'
import {setup} from './fixture'
import {countingPath,countingShot,countingWide,isCounting} from './framing'
import {bothPeek,caught,close,feet,hop,land,last,nod,peek,shut,slam,spring,whisper} from './marks'
import {reply} from './reply'

const spec:MoveSpec={role:'k',captured:'b',distance:1,seed:43,encore:true}
const sides=[-1,1] as const
const marks=[close,nod,feet,shut,.371,hop,.417,whisper,peek,caught,bothPeek,slam,.675,spring,.745,.784,land,last,.926]
const near=(x:number,y:number,epsilon=1e-6)=>assert.ok(Math.abs(x-y)<epsilon,x+' vs '+y)
const position=(object:Object3D)=>new Vector3().setFromMatrixPosition(object.matrixWorld)

function visible(root:Object3D){
  const meshes=new Map<string,Mesh>()
  root.traverseVisible(o=>{if(o instanceof Mesh)meshes.set(o.name,o)})
  return meshes
}

test('Hide and seek keeps its counting, peeking, royal plural and set-specific replies',()=>{
  const clip=catalogue().find(c=>c.id==='kxb-encore')!
  assert.equal(clip.name,'Hide and seek')
  assert.equal(captureName(spec),clip.name)
  near(actionTime(posterPose(clip),true),peek,.001)
  const house={court:'No, they’ve still got tomatoes!',festival:'No, they’ve still got tomatoes!',
    medieval:'Just the relics, Sire!',modern:'Under our desk. Go on.'}
  for(const style of styles)for(const language of [true,false]){
    const rows=scriptsFor(clip,{...defaults(),style,language,cheeky:false})
    assert.deepEqual(rows,[...encoreScripts.k.b,...encoreReadings('kb',style)])
    assert.deepEqual(rows.map(line=>line.reply),[
      'You kept whispering “he’s counting.”','But who will they believe?','We have people for that.',
      'Move over. So are we.',house[style]])
  }
})

test('Both bishops reach the same king without taking anyone else, even after undo and redo',()=>{
  for(const key of ['rank','file','diagonal','black'] as const){
    const {game,record}=reply(key)
    assert.equal(record.actors,31)
    assert.equal(record.color,key==='black'?'b':'w')
    assert.equal(record.san,key==='black'?'Kxe7':'Kxe2')
    const takes=game.turns.filter(t=>t.result.captured)
    assert.deepEqual(takes.map(t=>[t.encore,t.interlude]),[[false,false],[true,false]])
    assert.equal(takes[0].result.piece.id,takes[1].result.piece.id)
    assert.notEqual(takes[0].result.captured?.id,takes[1].result.captured?.id)
    for(const {result} of takes){
      assert.equal(result.piece.role,'k')
      assert.equal(result.captured?.role,'b')
    }
    game.undo()
    assert.equal(game.last(0)?.encore,undefined)
    game.redo()
    assert.equal(game.last(0)?.seed,takes[1].seed)
    assert.equal(game.last(0)?.encore,true)
  }
})

test('Two nods, a whispered indiscretion and two deliberate peeks precede the king’s landing',()=>{
  for(const style of styles)for(const cameraSide of sides){
    const turns=new Set<number>()
    for(const seed of [41,42,43,44]){
      const take={...spec,seed,cameraSide,style,distance:seed%2?1:Math.SQRT2,crowded:true,photo:seed===43}
      const a=(t:number)=>sampleMove(take,t),b=(t:number)=>sampleVictim(take,t)
      assert.deepEqual(a(0),restPose())
      assert.deepEqual(a(1),restPose(1))
      assert.deepEqual(b(0),restPose())
      for(const t of [close,nod,shut,caught]){
        assert.equal(a(t).blink,1)
        for(const side of sides){
          const palm=glove(a(t),side)
          assert.equal(palm.gesture,'open')
          assert.ok(palm.y>.5&&palm.z>.25)
        }
      }
      assert.ok(a(nod).pitch>a(close).pitch&&a(shut).stretch<a(feet).stretch)
      assert.equal(b(.478).face,'kiss')
      assert.equal(b(caught).face,'angry')
      assert.equal(a(peek).blink,0)
      assert.equal(a(peek).face,'smug')
      assert.ok(glove(a(peek),opposite(cameraSide)).y-glove(a(peek),cameraSide).y>.3)
      assert.equal(a(bothPeek).blink,0)
      assert.equal(a(bothPeek).face,'shock')
      assert.equal(glove(a(last),opposite(cameraSide)).gesture,'point')
      assert.deepEqual(a(peek),sampleMove(take,peek))
      turns.add(a(peek).headRoll)
      let size=1
      for(let i=0;i<=80;i++){
        const t=i/100
        const next=b(t).scale
        if(t<=.5)assert.equal(next,1)
        assert.ok(next>=0&&next<=size)
        size=next
      }
      assert.equal(size,0)
      assert.ok(a(land-.001).advance<1)
      assert.equal(a(land).advance,1)
      near(a(land).lift,0)
      near(a(land).forward!,0)
    }
    assert.equal(turns.size,4)
  }
})

test('The desk stays planted on the destination and the same blind hides both faces in turn',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,41,false,false,true,false,side===1)
    try{
      for(const t of marks){
        f.pose(t)
        const parts=visible(f.props.root)
        if(t===close){
          assert.equal(parts.size,0)
          continue
        }
        assert.equal(parts.size,4)
        const top=position(parts.get('Escritoire')!)
        near(top.x,0)
        near(top.z,0)
        const [floor]=bounds(parts.get('Spindles')!)
        if([feet,shut,hop,peek,land,last].includes(t))near(floor,.004)
        if(t===.371||t===.745)assert.ok(floor>.12)
        const [bottom]=bounds(parts.get('Portiere')!)
        if(t===shut||t===land){
          const face=position((t===shut?f.partner:f.lead).head)
          assert.ok(bottom<face.y-.255&&top.y>face.y+.25)
        }
        if(t===peek||t===last){
          const face=position((t===peek?f.partner:f.lead).head)
          assert.ok(bottom>face.y+.22)
        }
      }
      f.pose(.974)
      assert.equal(visible(f.props.root).size,0)
    }finally{f.dispose()}
  }
}))

test('The lead keeps the desk as the bishop exits, including on a seek in either draw order',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,44,true,true,false,false,side===-1)
    try{
      const snapshot=(t:number,reverse=false)=>{
        f.pose(t,reverse)
        return [...visible(f.props.root)].map(([name,m])=>[name,...m.matrixWorld.elements])
      }
      for(const clear of [undefined,f.partner,f.lead]){
        if(clear){
          f.lead.setPhoto('fixture')
          f.partner.setPhoto('fixture')
          clear.setPhoto(undefined)
        }
        for(const t of [feet,.419,peek,.674999,.675,.686,.722,land,.84,last,.952]){
          const a=snapshot(t)
          snapshot(1-t)
          assert.deepEqual(snapshot(t,true),a)
          for(const actor of [f.lead,f.partner]){
            assert.ok(inside(actor,f.props.root)<.002,[style,side,t].join(' '))
            assert.ok(inside(actor,actor.root,true)<.002,[style,side,t].join(' '))
          }
        }
      }
      f.spec.reduced=true
      assert.deepEqual(snapshot(peek),[])
      assert.deepEqual(snapshot(1),[])
      assert.equal(f.props.root.visible,false)
    }finally{f.dispose()}
  }
}))

test('Desk legs, travelling gloves and the jump clear the occupied corners on a diagonal',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,side===1?44:41,side===1,true,true,false,true)
    try{
      const crowd=outline(f.crowd).parts.get('rule')!
      for(const t of [.102,close,shut,.38,hop,.425,.464,peek,caught,.738,.746,.782,land,.85,last]){
        f.pose(t)
        for(const group of [f.lead.root,f.partner.root,f.props.root]){
          const {floor,parts}=outline(group)
          assert.ok(floor>-.001)
          for(const points of parts.values())assert.ok(overlap(crowd,points)<=2,[style,side,t].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('The camera preserves the near hand on each file and isolates the second K × B performance',()=>{
  assert.equal(isCounting(spec),true)
  near(countingWide(0,peek),0)
  assert.ok(countingPath.some(([along,y])=>along===1&&y>2.3))
  near(countingWide(.118,1),0)
  near(countingWide(.118,0),0)
  near(countingWide(.118,.718),countingWide(.118,.887))
  assert.ok(countingWide(.071,.718)>.07&&countingWide(.2,.718)<.24)
  for(const other of [{encore:false},{interlude:true},{reduced:true},{role:'q'},{captured:'p'},{special:'drop'}] as const)
    assert.equal(isCounting({...spec,...other}),false)
  const focus=new Vector3(1,.61,-2)
  for(const from of [18,19,20,26,28,34,35,36])for(const yaw of [.75,-.75,Math.PI-.75,Math.PI+.75]){
    const angle={yaw,elevation:.6}
    const to=27
    const [at,height,lens,weight]=countingShot(focus,3.12,angle,.495,peek,from,to)
    const direction=Math.atan2((to&7)-(from&7),(from>>3)-(to>>3))
    assert.ok(Math.abs(Math.cos(direction-lens.yaw))<=.125)
    assert.equal(Math.sign(Math.sin(direction-yaw)),Math.sign(Math.sin(direction-lens.yaw)))
    assert.ok(at.y>focus.y&&height<3.12&&weight===1)
    assert.deepEqual(angle,{yaw,elevation:.6})
    assert.deepEqual(focus,new Vector3(1,.61,-2))
  }
})

test('Shutters, gloves, eye pops and all three desk impacts follow the same replay clock',()=>{
  for(const slow of [true,false]){
    const take={...spec,slow}
    const score=scoreMove(take,moveDuration(take))
    for(const [sound,t] of [['glove',close],['deskFeet',feet],['velvetZip',shut],['deskFeet',hop],
      ['hideHum',whisper],['eyePop',peek],['glove',caught],['eyePop',bothPeek],['velvetZip',slam],
      ['air',spring],['deskFeet',land],['eyePop',last]] as const){
      assert.ok(score.hits.some(hit=>hit.sound===sound&&Math.abs(hit.at/score.seconds-clockTime(t,slow))<.001))
    }
  }
})
