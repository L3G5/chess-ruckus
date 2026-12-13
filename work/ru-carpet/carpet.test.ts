import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3,type Object3D} from 'three'
import {defaults} from '../../src/game/options'
import {availableClips,clipFromTurn,scriptsFor} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {encoreScripts} from '../encore-writing'
import {inside} from '../ru-angle/contact'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {encoreReadings} from '../russian-comedy/pairs'
import {setup} from './fixture'
import {carpetShot,isCarpet} from './framing'
import {again,aloft,away,bow,clap,down,gone,held,jump,land,open,rolled,spring,step,stop,thickness,toss} from './index'
import {reply} from './reply'

const base:MoveSpec={role:'r',captured:'q',distance:1,seed:41,encore:true}
const sides=[-1,1] as const
const beats=[.138,held,.192,.218,down,.251,.293,.319,open,step,.378,.418,toss,.486,.51,aloft,.55,clap,.595,again,bow,.663,.681,.717,rolled,away,gone,land,.883]
const at=(m:Object3D)=>new Vector3().setFromMatrixPosition(m.matrixWorld)
const close=(a:number,b:number,gap=1e-6)=>assert.ok(Math.abs(a-b)<gap,[a,b].join(' ≈ '))
const visible=(root:Object3D)=>{
  const list:Mesh[]=[]
  root.traverseVisible(o=>{if(o instanceof Mesh)list.push(o)})
  return list
}

test('Rxa7 and Rxb6 keep the same title, reading order, set-specific exchanges and slowed poster after undo',()=>{
  const opts=defaults(),library=availableClips(opts)
  for(const edge of [false,true]){
    const {game,record}=reply(edge)
    const seed=edge?42:41
    assert.equal(record.actors,31)
    assert.deepEqual(game.turns.slice(-2).map(t=>[t.result.san,t.seed,t.encore,t.interlude]),
      [[edge?'Rxf3':'Rxh2',seed,false,false],[edge?'Rxb6':'Rxa7',seed,true,false]])
    const clip=()=>clipFromTurn(game.last(0)!,opts,library)!
    const second=clip()
    assert.equal(second.id,'rxq-encore')
    assert.equal(second.name,'Red carpet inspection')
    close(actionTime(posterPose(second)!,true),aloft,.0001)
    for(const style of styles){
      const all=[...encoreScripts.r.q,...encoreReadings('rq',style)]
      assert.equal(all.length,6)
      assert.deepEqual(scriptsFor(second,{...opts,style}),all.filter(s=>!s.language))
      assert.deepEqual(scriptsFor(second,{...opts,style,language:true}),all)
    }
    game.undo()
    assert.equal(clip().name,'Maximum occupancy')
    game.redo()
    assert.equal(clip(),second)
    assert.equal(captureName({...base,interlude:true}),'Nap time')
  }
})

test('One grand step, a sideways flight, two claps, then the rook steals the royal wave',()=>{
  const jumps=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(let distance=1;distance<=7;distance++){
    const spec={...base,style,cameraSide,distance,seed:40+distance,photo:distance%2===0,crowded:distance!==3}
    const a=(t:number)=>sampleMove(spec,t),b=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(a(0),restPose())
    assert.deepEqual(a(1),restPose(1))
    close(distance*(1-a(open).advance)-a(open).forward!,stop)
    assert.equal(b(.172).face,'angry')
    assert.ok(b(.293).lift>.29)
    jumps.add(b(.293).lift)
    assert.equal(b(step).face,'smile')
    assert.equal(glove(b(step),opposite(cameraSide)).gesture,'open')
    assert.equal(b(.378).blink,1)
    assert.ok(b(.378).stretch<.94)
    assert.ok(b(aloft).lift>1.35&&Math.abs(b(aloft).roll)>1.49)
    assert.equal(b(aloft).face,'shock')
    assert.ok(b(aloft).forward!>.6)
    assert.equal(b(bow).face,'angry')
    for(const t of [clap,again]){
      assert.equal(a(t).face,'smile')
      assert.equal(a(t).blink,1)
      assert.ok(a(t).left.x>.2&&a(t).right.x<-.2)
      assert.ok(a(t).left.cup!< -1&&a(t).right.cup!< -1)
    }
    assert.ok(a(.597).left.x<0)
    assert.equal(a(.883).face,'smug')
    assert.equal(glove(a(.883),cameraSide).gesture,'open')
    assert.ok(glove(a(.883),cameraSide).y>.27)
    let progress=0,scale=1
    for(let i=0;i<=400;i++){
      const t=i/400,lead=a(t),guest=b(t)
      assert.ok(lead.advance>=progress&&guest.scale<=scale)
      if(t<=.597)assert.equal(guest.scale,1)
      if(t>=gone)assert.equal(guest.scale,0)
      if(t>=land)assert.ok(lead.advance===1&&!lead.forward&&!lead.side&&!lead.lift)
      for(const p of [lead,guest]){
        assert.ok(p.lift>=0&&p.lift<2.1)
        assert.ok(p.face!=='kiss'&&p.left.gesture!=='rude'&&p.right.gesture!=='rude')
      }
      progress=lead.advance
      scale=guest.scale
    }
    for(const t of beats){
      for(const sample of [sampleMove,sampleVictim]){
        const simple=sample({...spec,reduced:true},t)
        assert.deepEqual(simple,{...restPose(simple.advance),scale:simple.scale})
        assert.deepEqual(sample(spec,t),sample({...spec,cheeky:true},t))
      }
      close(actionTime(clockTime(t,true),true),t,1e-5)
    }
  }
  assert.equal(jumps.size,7)
})

// Use the vertices of the actual mittens and the deforming roll. Their
// origins alone would allow a disembodied roll or claps in thin air.
function touches(a:Mesh,b:Mesh,gap:number){
  const x=a.geometry.attributes.position,y=b.geometry.attributes.position
  const p=new Vector3()
  const points=Array.from({length:y.count},(_,i)=>new Vector3().fromBufferAttribute(y,i).applyMatrix4(b.matrixWorld))
  for(let i=0;i<x.count;i++){
    p.fromBufferAttribute(x,i).applyMatrix4(a.matrixWorld)
    for(const q of points)if(p.distanceToSquared(q)<gap*gap)return true
  }
  return false
}

test('The same roll touches both gloves, runs under one plinth, then returns to the clapping hands',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,side===1?42:41,side===1,side===1,true,side===1?6:1)
    const label=style+' '+side+' '
    try{
      f.pose(held)
      const rug=f.props.root.getObjectByName('Red carpet') as Mesh
      const l=f.lead.handAnchor(-1),r=f.lead.handAnchor(1)
      for(const t of [held,.187,.206,.218,down,rolled]){
        f.pose(t)
        assert.ok(visible(f.props.root).includes(rug))
        assert.ok(touches(l,rug,.026)&&touches(r,rug,.026),label+'grip '+t)
        const [lo,hi]=bounds(rug,2)
        assert.ok(hi-lo<.31)
      }
      f.pose(open)
      assert.ok(bounds(rug,2)[1]-bounds(rug,2)[0]>1.09)
      assert.ok(bounds(f.partner.root)[0]>bounds(rug)[1]+.05)
      for(const t of [step,.368,.378,.396,.409,.418,toss]){
        f.pose(t)
        const [floor,sole]=bounds(rug)
        assert.ok(floor>=0&&floor<.004)
        close(sole,thickness+spring*jump(t),.005)
        const gap=bounds(f.partner.root)[0]-sole
        assert.ok(Math.abs(gap)<.009,label+'sole '+t+' '+gap)
      }
      for(const t of [clap,again]){
        f.pose(t)
        assert.ok(touches(l,r,.028),label+'clap '+t)
        assert.ok(bounds(f.partner.root)[0]>bounds(rug)[1]+.18)
      }
      f.pose(.597)
      assert.ok(at(l).distanceTo(at(r))>.6)
      f.pose(land)
      assert.equal(f.partner.root.visible,false)
      close(f.lead.root.position.length(),0)
      assert.deepEqual(visible(f.props.root),[])
    }finally{f.dispose()}
  }
}))

test('Embroidered eyes turn toward each seat, close for the bow and stay sewn into the same end',()=>studio(()=>{
  for(const side of sides)for(const angle of [.96,Math.PI/2,2.356]){
    const f=setup('modern',side,43,true,angle>2,true,1,angle)
    try{
      f.pose(step)
      const root=f.props.root
      const eyes=root.getObjectByName('Embroidery')!
      const fringe=root.getObjectByName('Fringe')!
      const tag=root.getObjectByName('Sale tag')!
      assert.ok(!tag.visible&&!eyes.visible)
      f.pose(aloft)
      assert.ok(eyes.visible&&fringe.visible&&tag.visible)
      assert.equal(visible(root).length,4)
      assert.ok(at(tag).distanceTo(at(f.partner.root))<.36)
      const normal=new Vector3(0,1,0).transformDirection(eyes.matrixWorld)
      const sight=new Vector3(side*Math.sin(angle),0,Math.cos(angle))
      assert.ok(sight.dot(normal)>.86)
      const high=at(fringe).y
      for(const t of [.515,aloft,clap,.596,again,bow,.663]){
        f.pose(t)
        assert.ok(at(eyes).distanceTo(at(fringe))<.2)
        assert.ok(at(eyes).distanceTo(at(fringe))>.18)
        assert.ok(at(eyes).y<at(fringe).y)
      }
      f.pose(bow)
      assert.ok(eyes.scale.z<.15)
      assert.ok(at(fringe).y<high-.056)
      f.pose(rolled)
      assert.ok(!eyes.visible&&!fringe.visible)
      f.pose(gone)
      assert.deepEqual(visible(root),[])
    }finally{f.dispose()}
  }
}))

test('The complete surface rewinds after retirement, stage clear, cast changes and reversed draw order',()=>studio(()=>{
  const f=setup('modern',1,44,true,true)
  const shot=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    return visible(f.props.root).map(m=>({
      name:m.name,shape:m.geometry.uuid,world:m.matrixWorld.toArray(),
      position:m.geometry.attributes.position.array.slice(),normal:m.geometry.attributes.normal.array.slice(),
    }))
  }
  try{
    const frames=[held,.274,toss,aloft,bow,.68,rolled].map(t=>[t,shot(t)] as const)
    assert.deepEqual(shot(gone),[])
    assert.deepEqual(shot(1),[])
    for(const [t,frame] of frames.reverse())assert.deepEqual(shot(t,true),frame)
    const original={...f.spec}
    assert.ok(isCarpet(original))
    for(const patch of [{encore:false},{interlude:true},{reduced:true},{special:'promotion' as const}]){
      Object.assign(f.spec,patch)
      assert.ok(!isCarpet(f.spec))
      assert.ok(!shot(aloft).some(m=>m.name==='Red carpet'||m.name==='Sale tag'))
      Object.assign(f.spec,{interlude:false,special:undefined,reduced:false},original)
    }
    assert.deepEqual(shot(rolled,true),frames[0][1])
    for(const style of styles){
      const other=setup(style,1,44,false,false)
      try{
        other.pose(aloft)
        const models=visible(other.props.root)
        assert.equal(models.some(m=>m.name==='Sale tag'),style==='modern')
        assert.ok(models.length<=4)
      }finally{other.dispose()}
    }
  }finally{f.dispose()}
}))

test('Single portraits clear the other actor, embroidered roll, hands and bystanders during the toss and bow',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const who of ['lead','partner'] as const){
    const f=setup(style,side,side===1?41:44,false,side===1,true,who==='lead'?6:1)
    const actor=f[who]
    actor.setPhoto('solo')
    f.spec.photo=true
    try{
      for(const t of beats){
        f.pose(t)
        if(!actor.root.visible)continue
        for(const root of [f.lead.root,f.partner.root,f.props.root,f.crowd]){
          const depth=inside(actor,root,root===actor.root)
          assert.ok(depth<.002,[style,who,side,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('The close shot rises with the queen and holds for the bow without mutating the caller’s camera inputs',()=>{
  const focus=new Vector3(1,.61,2)
  const angle={yaw:.38,elevation:.60}
  const shot=(t:number)=>carpetShot(focus,3.12,angle,clockTime(t,true),t)
  for(const t of [toss,aloft,bow]){
    const [centre,height,view,weight]=shot(t)
    assert.ok(centre.y>.94&&view.elevation>.7)
    assert.equal(height,3.12)
    assert.equal(weight,1)
  }
  assert.equal(shot(land)[3],1)
  assert.equal(shot(1)[3],0)
  assert.equal(focus.y,.61)
  assert.equal(angle.elevation,.6)
})

test('The roll unspools and rewinds continuously while the backing keeps its width',()=>studio(()=>{
  const f=setup('court',-1,43,false,false,false)
  try{
    f.pose(held)
    const rug=f.props.root.getObjectByName('Red carpet') as Mesh
    const material=rug.material
    const geometry=rug.geometry
    const points=geometry.attributes.position
    // Follow both corners and the middle of the first backing strip.
    // World coordinates include the hand-off and the return to the rook.
    const a=new Vector3(),b=new Vector3()
    const path=[new Vector3(),new Vector3(),new Vector3()]
    for(let i=164;i<=729;i++){
      f.pose(i/1000,!!(i&1))
      assert.equal(rug.material,material)
      assert.equal(rug.geometry,geometry)
      for(const [index,vertex] of [0,104,208].entries()){
        a.fromBufferAttribute(points,vertex).applyMatrix4(rug.matrixWorld)
        b.fromBufferAttribute(points,vertex+1).applyMatrix4(rug.matrixWorld)
        close(a.distanceTo(b),.562)
        if(i>164)assert.ok(a.distanceTo(path[index])<.11,[i,index,a.distanceTo(path[index])].join(' '))
        path[index].copy(a)
      }
    }
  }finally{f.dispose()}
}))
