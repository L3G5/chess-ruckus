import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3} from 'three'
import {
  actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec,
} from '../choreography'
import {opposite} from '../choreography/motion'
import {inside} from '../ru-angle/contact'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {setup} from './fixture'
import {isPonyParade} from './framing'
import {caught,crunch,gone,heel,land,offer,one,split,three,toss,two} from './index'
import {reply} from './reply'

const take:MoveSpec={role:'n',captured:'q',encore:true,seed:43,distance:Math.sqrt(5)}
const sides=[-1,1] as const
const marks=[offer,toss,caught,one,two,three,split,heel,gone,land,crunch]
const title='Who’s the pony?'
const names=['Carrot','Leaves','Left sock','Left boot','Right sock','Right boot']
const point=(m:Mesh,x=0,y=0,z=0)=>new Vector3(x,y,z).applyMatrix4(m.matrixWorld)

test('A legal pair of queen captures plays the original, then the pony, across undo and redo',()=>{
  const {game,record}=reply()
  assert.equal(record.san,'Nxe4')
  assert.equal(record.actors,31)
  assert.deepEqual(game.turns.slice(-2).map(t=>[
    t.result.piece.color,t.result.piece.role,t.result.captured?.role,t.encore,t.interlude,
  ]),[['w','n','q',false,false],['b','n','q',true,false]])
  const name=()=>captureName({...take,encore:game.last(0)?.encore,interlude:game.last(0)?.interlude})
  assert.equal(name(),title)
  game.undo()
  assert.equal(name(),'Royal carriage')
  game.redo()
  assert.equal(name(),title)
  assert.equal(captureName({...take,interlude:true}),'Dance of the Little Swans')
  assert.equal(captureName({...take,cheeky:true}),'Tip jar')
})

test('The queen notices the clopping, leaps after the downbeat and leaves room to land',()=>{
  const heights=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,43,44,2709]){
    const spec={...take,cameraSide,style,seed,crowded:seed%2===0}
    const lead=(t:number)=>sampleMove(spec,t)
    const queen=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(lead(0),restPose())
    assert.deepEqual(lead(1),restPose(1))
    assert.equal(queen(offer).face,'smug')
    assert.ok(queen(one).blink>.9&&queen(one).headPitch<0)
    assert.ok(queen(two).headPitch>.73&&queen(two).blink===0)
    assert.equal(queen(split).face,'shock')
    assert.ok(queen(split).lift>queen(three).lift+1.1)
    assert.equal(queen(heel).scale,1)
    assert.equal(queen(gone).scale,0)
    assert.equal(lead(land).advance,1)
    assert.equal(lead(land).lift,0)
    assert.equal(lead(land).side,0)
    assert.equal(lead(crunch).blink,1)
    heights.add(queen(split).lift)
    let advance=0,size=1
    for(let i=0;i<=500;i++){
      const t=i/500,a=lead(t),b=queen(t)
      assert.ok(a.advance>=advance&&b.scale<=size)
      assert.ok(a.lift>=0&&a.lift<2.72&&b.lift>=0&&b.lift<2.72)
      if(a.advance>=.25&&a.advance<=.75)assert.ok(a.lift>1.2)
      if(t<=.5)assert.equal(b.scale,1)
      if(t>=.8)assert.equal(b.scale,0)
      size=b.scale
      advance=a.advance
    }
    for(const t of marks){
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<1e-5)
      const simple=sampleMove({...spec,reduced:true},t)
      assert.deepEqual(simple,restPose(simple.advance))
    }
  }
  assert.equal(heights.size,5)
  assert.ok(Math.abs(clockTime(split,true)-.651)<.001)
})

test('The soles alternate on the board, then the toe bell hits the carrot in midair',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,photo?41:42,photo,photo)
    const label=[style,side,photo].join(' ')
    try{
      f.pose(one)
      const mesh=(name:string)=>f.props.root.getObjectByName(name) as Mesh
      const near=mesh(side===1?'Left boot':'Right boot')
      const far=mesh(side===1?'Right boot':'Left boot')
      const root=mesh('Carrot')
      for(const [t,foot,other] of [[one,near,far],[two,far,near],[three,near,far],[heel,far,near]] as const){
        f.pose(t,t===two)
        const y=bounds(foot)[0],otherY=bounds(other)[0]
        assert.ok(y>=0&&y<.003,label+' planted '+t+' '+y)
        if(t<.5)assert.ok(otherY>.09,label+' raised '+t+' '+otherY)
        else assert.ok(otherY>=0&&otherY<.003)
      }
      f.pose(split)
      const toe=point(near,0,-.141,.338)
      const tip=point(root,0,-.548)
      const clearance=tip.distanceTo(toe)-.052
      assert.ok(Math.abs(clearance)<.003,label+' bell gap '+clearance)
      assert.ok(toe.y>1.77&&bounds(far)[0]>1.13)
      assert.ok(point(near).distanceTo(point(far))>.53)
      f.pose(land)
      const y=bounds(f.lead.root)[0]
      assert.ok(y>=-.001&&y<.01,label+' landing '+y)
      assert.ok(!f.partner.root.visible&&f.lead.root.position.length()<1e-6)
    }finally{f.dispose()}
  }
}))

test('The same carrot changes hands, turns over and leaves the greens at the knight’s mouth',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,photo?44:43,photo,!photo,false)
    try{
      f.pose(offer)
      const root=f.props.root.getObjectByName('Carrot') as Mesh
      const leaves=f.props.root.getObjectByName('Leaves') as Mesh
      for(const t of [offer,toss,caught,one,two,three,split]){
        f.pose(t,t===offer||t===caught)
        const queen=t<=toss
        const hand=(queen?f.partner:f.lead).handAnchor(queen?opposite(side):side)
        const distance=point(root,0,queen?-.437:0).distanceTo(point(hand))
        assert.ok(distance<.13,[style,side,photo,t,distance].join(' '))
      }
      const tip=()=>point(root,0,-.548)
      f.pose(toss)
      assert.ok(tip().y<point(root).y-.4)
      f.pose(heel)
      assert.ok(tip().y>point(root).y+.31)
      assert.ok(point(root).distanceTo(point(f.lead.handAnchor(side)))>.4)
      f.pose(land)
      assert.ok(point(root).y>bounds(f.lead.head)[1]+.12)
      f.pose(crunch)
      assert.ok(!root.visible&&leaves.visible)
      const head=f.lead.head.getWorldPosition(new Vector3())
      assert.ok(point(leaves).distanceTo(head)<.72)
    }finally{f.dispose()}
  }
}))

test('A scrub through other scenes and a reversal of draw order reproduce all six meshes',()=>studio(()=>{
  const f=setup('festival',1,41,true,false)
  const frame=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    const result:(string|number)[][]=[]
    f.props.root.traverseVisible(m=>{
      if(m instanceof Mesh&&names.includes(m.name))result.push([m.name,m.geometry.uuid,...m.matrixWorld.toArray()])
    })
    return result
  }
  try{
    const held=frame(offer),tap=frame(split)
    assert.deepEqual(held.map(a=>a[0]),names.slice(0,2))
    assert.deepEqual(tap.map(a=>a[0]),names)
    assert.deepEqual(frame(crunch).map(a=>a[0]),['Leaves'])
    assert.deepEqual(frame(.975),[])
    assert.deepEqual(frame(split,true),tap)
    assert.deepEqual(frame(offer,true),held)
    assert.ok(isPonyParade(f.spec))
    const original={...f.spec}
    for(const patch of [
      {reduced:true},{encore:false},{interlude:true},{cheeky:true},
      {captured:'r' as const},{special:'promotion' as const},
    ]){
      Object.assign(f.spec,patch)
      assert.ok(!isPonyParade(f.spec))
      assert.deepEqual(frame(split),[])
      Object.assign(f.spec,{special:undefined,cheeky:false,interlude:false,reduced:false},original)
    }
    assert.deepEqual(frame(split),tap)
  }finally{f.dispose()}
}))

test('The kick, catch and bite clear a single photo of either cast member',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const who of ['lead','partner'] as const){
    const f=setup(style,side,side===1?44:43,false,side===1)
    const portrait=f[who]
    f.spec.photo=true
    portrait.setPhoto('single portrait')
    try{
      for(const t of [...marks,.136,.205,.222,.253,.408,.472,.549,.594,.672,.771,.793,.817,.88]){
        f.pose(t,t>three)
        if(!portrait.root.visible)continue
        for(const target of [f.lead.root,f.partner.root,f.props.root,f.crowd]){
          const depth=inside(portrait,target,target===portrait.root)
          assert.ok(depth<.002,[style,side,who,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('The flying prop follows a continuous path through both handoffs and the retreat',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,side===1?44:41,side===1,false,false)
    try{
      f.pose(offer)
      const carrot=f.props.root.getObjectByName('Carrot') as Mesh
      const tip=()=>point(carrot,0,-.548)
      let last=tip()
      for(let i=182;i<=838;i+=2){
        const t=i/1000
        f.pose(t)
        const next=tip()
        assert.ok(next.distanceTo(last)<.114,[style,side,t,next.distanceTo(last)].join(' '))
        last=next
      }
    }finally{f.dispose()}
  }
}))
