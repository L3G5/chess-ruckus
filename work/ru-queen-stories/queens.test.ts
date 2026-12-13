import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Matrix4,Mesh,Vector3} from 'three'
import {Cameo} from '../../src/art/cameo'
import {gestureCue,mirror,opposite} from '../choreography/motion'
import {inside,outline,overlap} from '../ru-angle/contact'
import {stage,styles,studio} from '../ru-story-moves/model'
import {contact} from './contact'
import {catchPillow,coronet,fanOpen,firstPull,lastPull,launch,maskUp,peek,revealFace,seal,snap,swoon} from './walks'
import {queenAsides,queenTerms} from './lines'

type Stage=ReturnType<typeof stage>
const sides=[42,43]

function rehearsal(play:(c:Stage,seed:number)=>void){
  studio(()=>{
    for(const style of styles)for(const index of [3,59]){
      const c=stage(style,index,true)
      try{for(const seed of sides)play(c,seed)}
      finally{c.dispose()}
    }
  })
}

test('six heart cutouts share their hinges through both pulls and the snap',()=>rehearsal((c,seed)=>{
  const s=mirror(seed)
  function measure(t:number){
    c.draw(12,t,seed)
    const tip=(i:number,end:number)=>new Vector3(.0705*s*end,.001,0)
      .applyMatrix4(c.locate('Valentine '+i).matrixWorld)
    const letter=c.locate('Envelope')
    const first=new Vector3(.148*s,.001,0).applyMatrix4(letter.matrixWorld)
    assert.ok(first.distanceTo(tip(1,-1))<.00001)
    for(let i=1;i<6;i++)assert.ok(tip(i,1).distanceTo(tip(i+1,-1))<.00001)
    assert.ok(tip(6,1).distanceTo(c.center('Pull tab'))<.002)
    return first.distanceTo(tip(6,1))
  }
  const closed=measure(seal)
  const half=measure(firstPull)
  const open=measure(lastPull)
  assert.ok(half>closed+.12&&open>half+.16)
  assert.ok(measure(snap)<.29)
  assert.equal(measure(firstPull),half)
}))

test('the mask rides the print and the spring lands in the second crown',()=>rehearsal((c,seed)=>{
  c.draw(13,maskUp,seed)
  const print=(c.lead.mask??c.lead.head).children.find(m=>m instanceof Cameo)!
  const at=c.center('Venetian mask').applyMatrix4(print.matrixWorld.clone().invert())
  assert.ok(at.distanceTo(new Vector3(0,.246,.409))<1e-6)
  assert.throws(()=>c.locate('Secret crown'),/Missing/)
  const s=mirror(seed)
  for(const mark of [.18,.37,maskUp,.535,revealFace,coronet,.781,.84]){
    c.draw(13,mark,seed)
    const grip=c.locate('Mask handle'),mask=c.locate('Venetian mask')
    const socket=new Vector3(s*.167,-.029,0).applyMatrix4(mask.matrixWorld)
    const tip=new Vector3(0,.5,0).applyMatrix4(grip.matrixWorld)
    assert.ok(socket.distanceTo(tip)<1e-6)
    if(mark>revealFace){
      const spring=c.locate('Crown spring')
      const seat=new Vector3(0,.122,0).applyMatrix4(spring.matrixWorld)
      assert.ok(seat.distanceTo(c.center('Secret crown'))<1e-6)
    }
  }
}))

test('fan opens, cushion leaves the palm, comes back, then the queen peeks',()=>rehearsal((c,seed)=>{
  const side=opposite(mirror(seed))
  const gap=(t:number)=>{
    const pose=c.draw(14,t,seed)
    const pillow=c.locate('Blue cushion'),palm=c.lead.handAnchor(side)
    const fan=c.locate('Fan pivot').parent!
    return {distance:contact(pillow,palm),angle:fan.children[8].rotation.z,blink:pose.blink}
  }
  assert.ok(gap(fanOpen).angle>1)
  assert.ok(gap(launch).distance<.009)
  const airborne=gap(.552)
  assert.ok(airborne.distance>.24)
  assert.ok(gap(catchPillow).distance<.009)
  const asleep=gap(swoon)
  assert.ok(asleep.distance<.009&&asleep.blink>.99&&asleep.angle<.045)
  assert.ok(gap(peek).blink<.01)
  assert.deepEqual(gap(.552),airborne)
}))

test('all three acts stay in the hands and clear both portrait and floor',()=>rehearsal((c,seed)=>{
  const s=mirror(seed),other=opposite(s)
  for(const variant of [12,13,14])for(const t of [.184,.237,.38,.441,.482,.561,.698,.739,.831]){
    c.draw(variant,t,seed,.211)
    const key=[variant,c.lead.piece.id,t,seed].join(' ')
    const held=(name:string,side:1|-1)=>{
      const gap=contact(c.locate(name),c.lead.handAnchor(side))
      assert.ok(gap<.009,key+' '+name+' gap '+gap)
    }
    assert.ok(inside(c.lead,c.props.root)<.003,key+' prop')
    assert.ok(inside(c.lead,c.lead.root,true)<.003,key+' glove')
    assert.ok(outline(c.props.root).floor>=-.001,key+' floor')
    if(variant===12){held('Envelope',other);held('Pull tab',s)}
    if(variant===13)held('Mask handle',s)
    if(variant===14){
      held('Fan pivot',s)
      if(t<launch||t>catchPillow)held('Blue cushion',other)
    }
  }
}))

test('turning the board keeps the same pose and prop positions relative to the queen',()=>studio(()=>{
  const reverse=new Matrix4().makeRotationY(-Math.PI)
  for(const style of styles){
    const c=stage(style,59,true)
    const matrices=(back:boolean)=>{
      const snapshot:number[]=[]
      c.props.root.traverseVisible(o=>{
        if(o instanceof Mesh){
          const matrix=o.matrixWorld.clone()
          if(back)matrix.premultiply(reverse)
          snapshot.push(...matrix.elements)
        }
      })
      return snapshot
    }
    try{
      for(const seed of sides)for(const [variant,t] of [[12,lastPull],[13,maskUp],[13,coronet],[14,swoon]]){
        const pose=c.draw(variant,t,seed,.518)
        const first=matrices(false)
        c.lead.pose(pose,Math.PI,.518,0,1)
        c.lead.root.updateMatrixWorld(true)
        c.props.update({role:'q',variant,seed,style,distance:1},gestureCue(seed,t),c.lead,pose,style,false,Math.PI)
        c.props.root.updateMatrixWorld(true)
        const turned=matrices(true)
        assert.ok(first.length>0&&first.length===turned.length)
        assert.ok(first.every((n,i)=>Math.abs(n-turned[i])<1e-6),style+' '+variant)
      }
    }finally{c.dispose()}
  }
}))

test('each entrance has four different short playable readings in both languages',()=>{
  const words=new Set<string>()
  for(const [id,rows] of Object.entries(queenAsides)){
    const terms=queenTerms[id as keyof typeof queenTerms]
    assert.match(terms,/[а-я]/)
    assert.match(terms,/[a-z]/)
    assert.equal(rows.length,4)
    for(const [ru,en] of rows){
      assert.ok(ru.length<=42&&en.length<=44)
      assert.ok(!words.has(ru)&&!words.has(en))
      words.add(ru)
      words.add(en)
    }
  }
})

test('the mask clears the carved rim and the trailing tassels miss the plush braids',()=>studio(()=>{
  for(const [style,variant,t,tilt] of [
    ['court',13,.486,.808],['court',13,.477,.72],
    ['festival',14,.668,.55],['festival',14,.674,.52],
  ] as const)for(const photo of [false,true]){
    const c=stage(style,59,photo)
    try{
      for(const seed of [2,42,43,1319]){
        c.draw(variant,t,seed,tilt)
        const head=outline(c.lead.root,c.lead,1,56).parts.get('q head')!
        const props=outline(c.props.root,undefined,1,56).parts.get('rule')!
        assert.ok(overlap(head,props)<=2,[style,seed,t,tilt].join(' '))
      }
    }finally{c.dispose()}
  }
}))

test('players can find a queen by the action in either language with speech off',async()=>{
  const {defaults}=await import('../../src/game/options')
  const {availableClips}=await import('../../src/library/catalogue')
  const {findClips}=await import('../../src/library/find')
  const options={...defaults(),frequency:'off'} as const
  const clips=availableClips(options)
  for(const [id,...terms] of [
    ['q12','королева с сердечками','ферзь с конвертом','queen love letter','chain of hearts'],
    ['q13','королева в маскарадной маске','ферзь на цыпочках','queen masquerade','queen mask spring'],
    ['q14','ферзь с подушкой','ферзь на подушке','queen toss pillow','queen with a cushion'],
  ]){
    for(const phrase of terms)assert.equal(findClips(clips,phrase,options)[0]?.clip.id,id,phrase)
  }
})
