import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3,type Object3D} from 'three'
import {catalogue,scriptsFor} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {defaults} from '../../src/game/options'
import {encoreScripts} from '../encore-writing'
import {encoreReadings} from '../russian-comedy/pairs'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {inside,outline,overlap} from '../ru-angle/contact'
import {camera} from '../ru-angle/harness'
import {parseSquare} from '../chess'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {setup} from './fixture'
import {reply} from './reply'
import {isAllergy} from './framing'
import {present,sniff,hold,relief,again,sneeze,gust,inverted,caught,gone,land,warning,duck} from './index'

const spec:MoveSpec={role:'b',captured:'q',distance:Math.SQRT2,seed:47,encore:true}
const marks=[.031,.105,.145,.18,present,.272,sniff,.352,hold,relief,again,sneeze,.528,gust,.556,.577,
  inverted,.634,.658,.676,caught,.72,gone,.774,land,.812,warning,.868,duck,.927,.961]
const sides=[-1,1] as const
const at=(m:Object3D)=>m.getWorldPosition(new Vector3())
function visible(root:Object3D){
  const models:Mesh[]=[]
  root.traverseVisible(m=>{if(m instanceof Mesh)models.push(m)})
  return models
}

test('One sneeze is a false alarm, the next turns the Queen upside down and the last frightens the rose',()=>{
  const takes=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,43,697]){
    const take={...spec,style,cameraSide,seed,photo:seed===42,crowded:seed!==43}
    const bishop=(t:number)=>sampleMove(take,t)
    const queen=(t:number)=>sampleVictim(take,t)
    takes.add(queen(inverted).lift)
    assert.deepEqual(bishop(0),restPose())
    assert.deepEqual(bishop(1),restPose(1))
    assert.deepEqual(queen(0),restPose())
    assert.equal(queen(sniff).face,'smug')
    assert.ok(queen(sniff).blink>.9)
    assert.ok(glove(queen(sniff),cameraSide).z>.53)
    assert.equal(bishop(sniff).blink,1)
    assert.equal(bishop(hold).face,'scared')
    assert.equal(glove(bishop(hold),cameraSide).gesture,'point')
    assert.equal(queen(hold).face,'scared')
    assert.equal(bishop(relief).face,'smug')
    assert.equal(queen(relief).face,'smug')
    assert.ok(bishop(again).stretch>bishop(hold).stretch)
    assert.ok(bishop(again).stretch-bishop(.52).stretch>.55)
    assert.ok(bishop(again).pitch<-.28&&bishop(sneeze).pitch>.151)
    assert.equal(bishop(gust).face,'oops')
    assert.ok(bishop(gust).blink>.95)
    assert.equal(queen(gust).face,'shock')
    assert.equal(queen(inverted).blink,0)
    assert.ok(Math.abs(queen(inverted).roll)>3)
    assert.ok(queen(inverted).lift>2.1)
    assert.equal(bishop(inverted).face,'oops')
    assert.ok(bishop(inverted).headPitch<-.13)
    assert.equal(bishop(caught).face,'shock')
    assert.equal(queen(gone).scale,0)
    assert.equal(bishop(warning).face,'scared')
    assert.equal(bishop(duck).face,'oops')
    assert.ok(bishop(warning).stretch-bishop(duck).stretch>.235)
    assert.ok(bishop(warning).headPitch<0&&bishop(duck).headPitch>0)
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

test('Every diagonal keeps the full-size Queen through her flip. The Bishop lands on the capture square at .795',()=>{
  for(const style of styles)for(const cameraSide of sides)for(let n=1;n<=7;n++){
    const take={...spec,style,cameraSide,seed:n*223,distance:n*Math.SQRT2,crowded:n%3!==0,photo:n%2===0}
    let advance=0,size=1
    for(let i=0;i<=600;i++){
      const t=i/600
      const a=sampleMove(take,t),b=sampleVictim(take,t)
      assert.ok(a.advance>=advance&&a.advance<=1&&b.scale>=0&&b.scale<=size)
      assert.ok(a.lift>=0&&a.lift<1&&b.lift>=0&&b.lift<2.67)
      assert.ok(Number.isFinite(a.forward??0)&&Number.isFinite(b.forward??0))
      if(t<=inverted)assert.equal(b.scale,1)
      if(t>=gone)assert.equal(b.scale,0)
      if(t>=land)assert.ok(a.advance===1&&a.side===0&&!a.forward&&a.lift===0)
      size=b.scale
      advance=a.advance
    }
  }
})

test('The same stem stays where the Queen let go while she flies off, then lands in the opposite hand',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,photo?41:42,photo,photo,true,false,photo?4:1)
    const label=style+' '+side+' '+photo
    try{
      f.pose(present)
      const stem=f.props.root.getObjectByName('Rose stem')!
      const crown=f.partner.head
      const checkGrip=(t:number,first:boolean)=>{
        f.pose(t,t>sniff)
        const fist=first?f.partner.handAnchor(side):f.lead.handAnchor(opposite(side))
        assert.ok(at(fist).distanceTo(at(stem))<.108,label+' grip '+t)
        assert.ok(visible(f.props.root).includes(stem as Mesh))
      }
      for(const t of [present,sniff,hold,relief,again])checkGrip(t,true)
      f.pose(gust)
      const fixed=at(stem)
      const start=at(crown)
      for(const t of [.552,.569,.586,inverted,.639,.658]){
        f.pose(t)
        const v=at(stem)
        assert.ok(Math.hypot(v.z-fixed.z,v.x-fixed.x)<1e-5,label+' loose stem '+t)
        assert.ok(Math.abs(v.y-fixed.y)<.05)
      }
      f.pose(.573)
      assert.ok(at(crown).z-start.z>.25&&at(crown).y-start.y>.30,label+' somersault')
      f.pose(inverted)
      assert.ok(at(crown).y<at(f.partner.root).y-.678)
      assert.ok(at(f.partner.handAnchor(side)).distanceTo(fixed)>1.2)
      for(const t of [caught,.719,gone,land,warning,duck])checkGrip(t,false)
      assert.ok(!f.partner.root.visible)
    }finally{f.dispose()}
  }
}))

test('The curl and trails unroll below the flower, then the leaves fold up and the bloom ducks in the Bishop’s grip',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,43,side===1,side===-1)
    try{
      f.pose(again)
      const part=(name:string)=>f.props.root.getObjectByName(name) as Mesh
      const head=part('Rose bloom'),stem=part('Rose stem'),leaf=part('Rose leaf')
      const curl=part('Gust curl'),tail=part('Gust trails')
      assert.ok(!visible(f.props.root).includes(curl))
      f.pose(sneeze)
      const small=curl.scale.z
      f.pose(gust)
      assert.ok(curl.scale.z>small*3)
      assert.ok(visible(f.props.root).includes(tail))
      const low=at(curl).y
      f.pose(.572)
      assert.ok(at(curl).y>low+.218)
      f.pose(inverted)
      assert.ok(!visible(f.props.root).includes(curl))
      f.pose(warning)
      const upright=at(head).sub(at(stem))
      const angle=leaf.rotation.z
      f.pose(duck)
      const flat=at(head).sub(at(stem))
      assert.ok(upright.y>.37&&flat.y<.13)
      assert.ok(flat.z-upright.z>.20)
      assert.ok(Math.abs(leaf.rotation.z-angle)>.9)
      assert.ok(bounds(f.props.root)[0]>0)
    }finally{f.dispose()}
  }
}))

test('Release, catch and retirement remain continuous when seeking across each boundary',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,41,side===1,side===-1,true,false,4)
    const matrix=(t:number,reverse=false)=>{
      f.pose(t,reverse)
      return f.props.root.getObjectByName('Rose bloom')!.matrixWorld.toArray()
    }
    try{
      for(const t of [.508,.526,.66,caught,gone,land]){
        const before=matrix(t-.00001)
        const after=matrix(t+.00001,true)
        for(let i=0;i<before.length;i++)assert.ok(Math.abs(before[i]-after[i])<.001,[style,side,t,i].join(' '))
      }
    }finally{f.dispose()}
  }
}))

test('Reverse draw order, direct seeks and other takes do not change or leak any of the seven meshes',()=>studio(()=>{
  const f=setup('festival',1,43,true,true,true,false,4)
  const frame=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    return visible(f.props.root).map(m=>[m.name,m.geometry.uuid,...m.matrixWorld.toArray()])
  }
  try{
    const last=frame(duck,true)
    assert.equal(last.length,5)
    const keyframes=marks.map(t=>frame(t))
    const assembly=new Set(keyframes.flatMap(k=>k.map(([,id])=>id)))
    assert.equal(assembly.size,7)
    assert.equal(Math.max(...keyframes.map(k=>k.length)),7)
    assert.deepEqual(frame(.979),[])
    const original={...f.spec}
    assert.ok(isAllergy(f.spec))
    for(const patch of [{reduced:true},{encore:false},{interlude:true},{special:'promotion' as const}]){
      Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},original,patch)
      assert.ok(!isAllergy(f.spec))
      for(const t of [hold,gust,inverted,duck])assert.ok(frame(t).every(([,id])=>!assembly.has(id)))
    }
    Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},original)
    assert.deepEqual(frame(duck),last)
    for(let i=marks.length-1;i>=0;i--)assert.deepEqual(frame(marks[i],true),keyframes[i])
  }finally{f.dispose()}
}))

test('A portrait worn by either actor clears hands, petals, wind and a ring of neighbours',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const owner of ['lead','partner'] as const){
    const f=setup(style,side,side===1?43:44,false,side===1,true,false,side===1?1:4)
    const portrait=f[owner]
    portrait.setPhoto('single portrait')
    f.spec.photo=true
    try{
      for(const t of marks){
        f.pose(t,t>sniff)
        if(!portrait.root.visible)continue
        for(const target of [f.lead.root,f.partner.root,f.props.root,f.crowd]){
          const depth=inside(portrait,target,target===portrait.root)
          assert.ok(depth<.002,[style,side,owner,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('Allergic to royalty keeps every original exchange, with the stronger line behind its usual option',()=>{
  const clip=catalogue().find(c=>c.id==='bxq-encore')!
  assert.equal(clip.name,'Allergic to royalty')
  assert.ok(Math.abs(actionTime(posterPose(clip),true)-inverted)<.001)
  for(const style of styles){
    const rows=[...encoreScripts.b.q,...encoreReadings('bq',style)]
    assert.equal(rows.length,6)
    assert.deepEqual(scriptsFor(clip,{...defaults(),style}),rows.filter(r=>!r.language))
    assert.deepEqual(scriptsFor(clip,{...defaults(),style,language:true}),rows)
  }
})

test('Both bishops can take consecutive queens on the centre or back rank and keep the encore after undo',()=>{
  for(const edge of [false,true]){
    const {game,record}=reply(edge)
    assert.equal(record.actors,31)
    assert.equal(record.color,edge?'w':'b')
    const captures=game.turns.slice(-2)
    assert.deepEqual(captures.map(t=>t.result.san),edge?['Bxd1','Bxd8']:['Bxe5','Bxe4'])
    assert.deepEqual(captures.map(t=>[t.encore,t.interlude]),[[false,false],[true,false]])
    for(const {result} of captures){
      assert.equal(result.piece.role,'b')
      assert.equal(result.captured?.role,'q')
    }
    const name=()=>captureName({...spec,encore:game.last(0)?.encore,interlude:game.last(0)?.interlude})
    assert.equal(name(),'Allergic to royalty')
    game.undo()
    assert.notEqual(name(),'Allergic to royalty')
    game.redo()
    assert.equal(name(),'Allergic to royalty')
  }
})

test('The bishop on e5 leans aside for the rose when Black has a close-up',()=>{
  const turn=reply().game.last(0)!
  for(const style of styles){
    const options={...defaults(),style,antics:true,autoZoom:true}
    const blocker=turn.before.board[parseSquare('e5')]!
    const {audience}=camera(options,turn,Math.PI)
    assert.equal(audience?.id,blocker.id)
    assert.equal(audience?.square,parseSquare('e5'))
    assert.equal(camera({...options,autoZoom:false},turn,Math.PI).audience,undefined)
    assert.equal(camera({...options,antics:false},turn,Math.PI).audience,undefined)
    assert.equal(camera(options,turn,Math.PI,false,blocker.id).audience,undefined)
  }
})

test('The human Bishop’s brass base clears the near file on the two-square approach',()=>studio(()=>{
  for(const style of ['medieval','modern'] as const){
    const f=setup(style,1,41,false,true,true,false,2)
    try{
      const crowd=outline(f.crowd).parts.get('rule')!
      for(const t of [.089,.096,.1,.102,.104,.11,.128,.161]){
        f.pose(t)
        const body=outline(f.lead.root,f.lead,1).parts.get('b body')!
        assert.ok(overlap(crowd,body)<=2,[style,t].join(' '))
      }
    }finally{f.dispose()}
  }
}))
