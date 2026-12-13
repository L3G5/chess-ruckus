import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3,type Object3D} from 'three'
import {defaults} from '../../src/game/options'
import {availableClips,clipFromTurn,scriptsFor} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite,TAU} from '../choreography/motion'
import {encoreScripts} from '../encore-writing'
import {inside} from '../ru-angle/contact'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {encoreReadings} from '../russian-comedy/pairs'
import {setup} from './fixture'
import {isParking,parkingShot} from './framing'
import {again,bow,gone,height,land,poise,press,release,reverse,rubber,setDown,touch} from './index'
import {reply} from './reply'

const base:MoveSpec={role:'r',captured:'n',distance:1,seed:41,encore:true}
const sides=[-1,1] as const
const beats=[.165,.195,setDown,reverse,.335,.357,touch,press,poise,.542,.564,release,.638,.665,gone,again,.747,land,.855,bow]
const point=(m:Object3D,y=0)=>new Vector3(0,y,0).applyMatrix4(m.matrixWorld)
const close=(a:number,b:number,gap=1e-6)=>assert.ok(Math.abs(a-b)<gap,[a,b].join(' ≈ '))

test('Two legal second captures keep the numbered exchanges, cast readings and exact poster',()=>{
  const opts=defaults(),library=availableClips(opts)
  for(const edge of [false,true]){
    const {game,record}=reply(edge)
    const seed=edge?46:41
    assert.equal(record.actors,31)
    assert.deepEqual(game.turns.slice(-2).map(t=>[t.result.san,t.seed,t.encore,t.interlude]),
      [[edge?'Rxb3':'Rxh2',seed,false,false],[edge?'Rxb6':'Rxa7',seed,true,false]])
    const clip=()=>clipFromTurn(game.last(0)!,opts,library)!
    const second=clip()
    assert.equal(second.id,'rxn-encore')
    assert.equal(second.name,'Parallel parking')
    close(actionTime(posterPose(second)!,true),poise,.0001)
    for(const style of styles){
      const all=[...encoreScripts.r.n,...encoreReadings('rn',style)]
      assert.deepEqual(scriptsFor(second,{...opts,style}),all.filter(s=>!s.language))
      assert.deepEqual(scriptsFor(second,{...opts,style,language:true}),all)
    }
    game.undo()
    assert.equal(clip().name,'Walk a straight line')
    game.redo()
    assert.equal(clip(),second)
    assert.equal(captureName({...base,interlude:true}),'For good luck')
  }
})

test('The knight backs up, balances, waves, spins and leaves the same turn to the astonished rook',()=>{
  const jumps=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(let distance=1;distance<=7;distance++){
    const spec={...base,style,cameraSide,distance,seed:40+distance}
    const a=(t:number)=>sampleMove(spec,t),b=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(a(0),restPose())
    assert.deepEqual(a(1),restPose(1))
    assert.ok(Math.abs(b(reverse).yaw)>2.8&&b(reverse).forward!<0)
    assert.ok(b(.349).lift>.84)
    jumps.add(b(.349).lift)
    assert.equal(b(press).blink,1)
    assert.ok(b(press).stretch<.86)
    assert.equal(b(poise).face,'smile')
    assert.equal(a(poise).face,'scared')
    assert.equal(glove(b(poise),cameraSide).gesture,'open')
    assert.ok(glove(b(poise),cameraSide).y>glove(b(poise),opposite(cameraSide)).y+.38)
    close(Math.abs(b(release).yaw-b(poise).yaw),TAU)
    assert.equal(b(gone).scale,0)
    assert.equal(a(again).face,'shock')
    assert.ok(glove(a(.746),opposite(cameraSide)).y>glove(a(.746),cameraSide).y+.34)
    assert.ok(Math.abs(a(.855).yaw-a(again).yaw)>5.6)
    assert.equal(a(land).advance,1)
    assert.equal(a(land).lift,0)
    assert.equal(a(land).side,0)
    assert.equal(a(bow).blink,1)
    assert.ok(a(bow).pitch>.2)
    let progress=0,scale=1
    for(let i=0;i<=400;i++){
      const t=i/400,lead=a(t),guest=b(t)
      assert.ok(lead.advance>=progress&&guest.scale<=scale)
      if(t<=.5)assert.equal(guest.scale,1)
      if(t>=.8)assert.equal(guest.scale,0)
      for(const p of [lead,guest]){
        assert.ok(p.lift>=0&&p.lift<1.45)
        assert.ok(p.face!=='kiss'&&p.left.gesture!=='rude'&&p.right.gesture!=='rude')
      }
      progress=lead.advance
      scale=guest.scale
    }
    for(const t of beats){
      const simple=sampleMove({...spec,reduced:true},t)
      assert.deepEqual(simple,restPose(simple.advance))
      close(actionTime(clockTime(t,true),true),t,1e-5)
    }
  }
  assert.equal(jumps.size,7)
})

// Measure the glove against the actual rim. Both geometry origins can
// be in the right place even if the fingers have turned away from it.
function gripGap(hand:Mesh,cone:Mesh){
  const edge:Vector3[]=[]
  const shape=cone.geometry.attributes.position
  for(let i=0;i<shape.count;i++)if(shape.getY(i)>height-.065){
    edge.push(new Vector3().fromBufferAttribute(shape,i).applyMatrix4(cone.matrixWorld))
  }
  let gap=Infinity
  const finger=new Vector3(),glove=hand.geometry.attributes.position
  for(let i=0;i<glove.count;i++){
    finger.fromBufferAttribute(glove,i).applyMatrix4(hand.matrixWorld)
    for(const rim of edge)gap=Math.min(gap,rim.distanceToSquared(finger))
  }
  return Math.sqrt(gap)
}

test('A single cone stays on the tile and meets both actual plinths through compression and rebound',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,photo?44:41,photo,!photo,true,photo?6:1)
    try{
      f.pose(setDown)
      const cone=f.props.root.getObjectByName('Traffic cone') as Mesh
      assert.ok(cone.visible)
      const top=()=>point(cone,height)
      for(const t of [.165,.191,.216,.224,setDown]){
        f.pose(t)
        const gap=gripGap(f.lead.handAnchor(side),cone)
        assert.ok(gap<.024,[style,side,t,gap].join(' '))
      }
      f.pose(setDown)
      assert.ok(side*top().x>.31&&top().z<-.54)
      close(bounds(cone)[0],0)
      for(const t of [touch,.416,press,.457,poise,.539,release,.66,again,.743,.765,.78]){
        f.pose(t)
        close(top().length(),rubber(t))
        const [bottom,rim]=bounds(cone)
        close(bottom,0)
        close(rim,rubber(t),.002)
        if(t===.66)continue
        const dancer=t<=release?f.partner:f.lead
        const clearance=bounds(dancer.root)[0]-rim
        assert.ok(clearance>=-.001&&clearance<.014,[style,t,clearance].join(' '))
      }
      assert.ok(rubber(press)<height*.54&&rubber(poise)>height*1.2)
      assert.equal(rubber(land),0)
      f.pose(land)
      assert.equal(cone.visible,false)
      assert.equal(f.partner.root.visible,false)
      close(f.lead.root.position.length(),0)
    }finally{f.dispose()}
  }
}))

test('The marker follows a continuous slide from the glove to the landing square',()=>studio(()=>{
  for(const style of styles)for(const side of sides){
    const f=setup(style,side,43,true,false,false)
    try{
      f.pose(.116)
      const cone=f.props.root.getObjectByName('Traffic cone')!
      let last=point(cone,height)
      for(let i=118;i<=792;i+=2){
        f.pose(i/1000)
        const next=point(cone,height)
        assert.ok(cone.visible&&last.distanceTo(next)<.054,[style,i,last.distanceTo(next)].join(' '))
        if(i>=244)close(point(cone).y,0)
        if(i>=386)close(Math.hypot(next.x,next.z),0)
        last=next
      }
    }finally{f.dispose()}
  }
}))

test('Seeking across the bow, reversing draw order and other takes restore the same prop',()=>studio(()=>{
  const f=setup('festival',-1,43,true,false)
  const frame=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    const models:(number|string)[][]=[]
    f.props.root.traverseVisible(o=>{
      if(o instanceof Mesh)models.push([o.name,o.geometry.uuid,...o.matrixWorld.toArray()])
    })
    return models
  }
  try{
    const shots=[.193,.348,press,poise,.745].map(t=>[t,frame(t)] as const)
    assert.deepEqual(frame(land),[])
    assert.deepEqual(frame(1),[])
    for(const [t,shot] of shots.reverse()){
      assert.equal(shot.length,1)
      assert.deepEqual(frame(t,true),shot)
    }
    const original={...f.spec}
    assert.ok(isParking(original))
    for(const patch of [{encore:false},{interlude:true},{reduced:true},{special:'promotion' as const}]){
      Object.assign(f.spec,patch)
      assert.ok(!isParking(f.spec))
      assert.ok(!frame(poise).some(([name])=>name==='Traffic cone'))
      Object.assign(f.spec,{interlude:false,special:undefined,reduced:false},original)
    }
    assert.deepEqual(frame(.745,true),shots[0][1])
  }finally{f.dispose()}
}))

test('A single portrait on either performer clears the marker, sleeves and the other dancer',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const who of ['lead','partner'] as const){
    const f=setup(style,side,side===1?41:44,false,side===1,true,who==='lead'?6:1)
    const actor=f[who]
    actor.setPhoto('solo')
    f.spec.photo=true
    try{
      for(const t of [...beats,.112,.146,.184,.212,.253,.319,.478,.546,.583,.667,.737,.774,.86]){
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

test('The close shot allows both jumps and holds the second salute without moving the wide board',()=>{
  const focus=new Vector3(1,.61,2)
  const angle={yaw:.38,elevation:.60}
  const shot=(t:number)=>parkingShot(focus,3.12,angle,clockTime(t,true),t)
  for(const t of [.336,poise,.683]){
    const [centre,height,view,weight]=shot(t)
    assert.ok(centre.y>.85&&view.elevation>.75)
    assert.equal(height,3.12)
    assert.equal(weight,1)
  }
  assert.equal(shot(land)[3],1)
  assert.equal(shot(1)[3],0)
  assert.equal(focus.y,.61)
  assert.equal(angle.elevation,.6)
})
