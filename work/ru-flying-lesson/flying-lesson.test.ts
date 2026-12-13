import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3} from 'three'
import {
  actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec,
} from '../choreography'
import {glove,TAU} from '../choreography/motion'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {inside} from '../ru-angle/contact'
import {setup} from './fixture'
import {reply} from './reply'
import {isFlyingLesson,lessonRoom,lessonShot} from './framing'
import {gone,impact,inverted,land,launch,level,palm,pin,silk,start,tug} from './index'

const take:MoveSpec={role:'n',captured:'n',encore:true,seed:42,distance:Math.sqrt(5)}
const names=['Port wing','Starboard wing','Biplane','Air screw','Flying horseshoe','Wrong-way parachute']
const marks=[start,inverted,level,launch,impact,pin,silk,tug,.649,gone,land,palm]
const sides=[-1,1] as const

test('The teacher shows a barrel roll, the pupil copies half of it and waits upside down',()=>{
  assert.equal(captureName(take),'Flying lesson')
  assert.equal(captureName({...take,encore:false}),'Double toast')
  assert.notEqual(captureName({...take,interlude:true}),'Flying lesson')
  const spins=new Set<number>()
  for(const style of styles)for(const cameraSide of sides)for(const seed of [41,42,2709]){
    const spec={...take,style,cameraSide,seed,crowded:seed%2===0}
    const teacher=(t:number)=>sampleMove(spec,t)
    const pupil=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(teacher(0),restPose())
    assert.deepEqual(teacher(1),restPose(1))
    assert.equal(Math.abs(teacher(inverted).roll),Math.PI)
    assert.equal(Math.abs(teacher(level).roll),TAU)
    assert.equal(Math.abs(pupil(inverted).roll),0)
    assert.equal(pupil(impact).roll,teacher(inverted).roll)
    assert.equal(pupil(impact).blink,1)
    assert.equal(pupil(pin).roll,pupil(impact).roll)
    assert.equal(pupil(pin).face,'shock')
    assert.ok(pupil(tug).lift>pupil(pin).lift+.55)
    assert.ok(pupil(.648).lift>2)
    assert.equal(pupil(gone).scale,0)
    assert.equal(teacher(land).advance,1)
    assert.equal(teacher(land).lift,0)
    assert.equal(teacher(land).side,0)
    assert.equal(teacher(palm).blink,1)
    assert.ok(glove(teacher(palm),cameraSide).y>.35)
    assert.ok(teacher(impact).headPitch>.35&&teacher(.669).headPitch<0)
    let size=1,advance=0
    for(let i=0;i<=400;i++){
      const t=i/400,a=teacher(t),b=pupil(t)
      assert.ok(b.scale<=size&&a.advance>=advance)
      assert.ok(a.lift>=0&&a.lift<=2.72&&b.lift>=0&&b.lift<=2.72)
      if(a.advance>=.25&&a.advance<=.75)assert.ok(a.lift>1.2)
      if(t<=impact)assert.equal(b.scale,1)
      if(t>=.8)assert.equal(b.scale,0)
      size=b.scale
      advance=a.advance
    }
    for(const t of marks){
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<1e-5)
      const simple=sampleMove({...spec,reduced:true},t)
      assert.deepEqual(simple,restPose(simple.advance))
    }
    if(cameraSide===1)spins.add(teacher(inverted).roll)
  }
  assert.equal(spins.size,2)
  assert.notEqual(sampleVictim(take,tug).lift,sampleVictim({...take,seed:43},tug).lift)
})

test('The engine carries the propeller through the turn and the canopy pulls on the sole',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,photo?41:42,photo,photo)
    const part=(name:string)=>f.props.root.getObjectByName(name) as Mesh
    const label=style+' '+side+' '+photo
    try{
      f.pose(inverted)
      const [port,starboard,engine,screw,shoe,canopy]=names.map(part)
      const angle=screw.rotation.z
      f.pose(.16)
      assert.ok(port.scale.x>.5&&port.scale.x<.75&&port.scale.x===starboard.scale.x)
      for(const t of [.203,inverted,.314]){
        f.pose(t,t===inverted)
        assert.ok(port.visible&&starboard.visible&&engine.visible&&!shoe.visible&&!canopy.visible)
        const axle=new Vector3(0,.217,.516).applyMatrix4(engine.matrixWorld)
        assert.ok(axle.distanceTo(screw.getWorldPosition(new Vector3()))<1e-6)
        const a=new Vector3(-.879,.132,-.022).applyMatrix4(port.matrixWorld)
        const b=new Vector3(.879,.132,-.022).applyMatrix4(starboard.matrixWorld)
        assert.ok(a.distanceTo(b)>1.7)
        if(t===inverted)assert.ok(Math.abs(a.y-b.y)<1e-5)
        else assert.ok(Math.abs(a.y-b.y)>1.51)
      }
      assert.ok(screw.rotation.z>angle+2)
      f.pose(impact)
      assert.ok(shoe.visible&&!canopy.visible&&!engine.visible)
      const floor=bounds(f.partner.head)[0]
      assert.ok(floor>=-.001&&floor<.073,label+' helmet '+floor)
      f.pose(pin)
      const packed=canopy.scale.x
      for(const t of [silk,tug,.649,.689]){
        f.pose(t,t>tug)
        assert.ok(canopy.visible&&shoe.visible)
        assert.ok(canopy.scale.x>5*packed)
        const heel=new Vector3(0,-.083,0).applyMatrix4(shoe.matrixWorld)
        const lines=canopy.getWorldPosition(new Vector3())
        assert.ok(lines.distanceTo(heel)<1e-6,label+' rigging')
        assert.ok(bounds(canopy)[1]>heel.y+.29)
        assert.ok(heel.y>f.partner.head.getWorldPosition(new Vector3()).y+.2)
      }
      f.pose(land)
      const [ground]=bounds(f.lead.root)
      assert.ok(ground>=-.001&&ground<.01,label+' landing '+ground)
      assert.ok(f.lead.root.position.length()<1e-5)
      assert.ok(!f.partner.root.visible)
    }finally{f.dispose()}
  }
}))

test('Reversing the draw order and seeking across other takes reproduce every prop',()=>studio(()=>{
  const f=setup('festival',1,41,false,false,false)
  const visible=()=>{
    const result:Mesh[]=[]
    f.props.root.traverseVisible(m=>{if(m instanceof Mesh)result.push(m)})
    return result
  }
  const frame=(t:number,reverse=false)=>{
    f.pose(t,reverse)
    return visible().map(m=>[m.name,m.geometry.uuid,...m.matrixWorld.toArray()])
  }
  try{
    const plane=frame(inverted)
    const chute=frame(tug)
    assert.deepEqual(plane.map(a=>a[0]),names.slice(0,4))
    assert.deepEqual(chute.map(a=>a[0]),names.slice(4))
    assert.deepEqual(frame(gone),[])
    assert.deepEqual(frame(.975),[])
    assert.deepEqual(frame(inverted,true),plane)
    for(const patch of [{reduced:true},{encore:false},{interlude:true},{special:'promotion' as const}]){
      const spec={...f.spec}
      Object.assign(f.spec,patch)
      frame(tug)
      assert.ok(!visible().some(m=>names.includes(m.name)))
      Object.assign(f.spec,{special:undefined,interlude:false,reduced:false},spec)
    }
    assert.deepEqual(frame(tug,true),chute)
    assert.deepEqual(frame(inverted),plane)
  }finally{f.dispose()}
}))

test('Either knight can wear the only photograph through both rolls',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const who of ['lead','partner'] as const){
    const f=setup(style,side,side===1?43:44,false,side===1)
    const portrait=f[who]
    f.spec.photo=true
    portrait.setPhoto('single portrait')
    try{
      for(const t of [...marks,.203,.314,.443,.569,.688,.713,.821,.894]){
        f.pose(t,t>level)
        if(!portrait.root.visible)continue
        for(const target of [f.lead.root,f.partner.root,f.props.root,f.crowd]){
          const depth=inside(portrait,target,target===portrait.root)
          assert.ok(depth<.002,[style,side,who,t,depth].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('The framing reserves space on the far rank only for this encore',()=>{
  assert.ok(isFlyingLesson(take))
  for(const patch of [{encore:false},{captured:'p' as const},{reduced:true},{interlude:true},{special:'promotion' as const}]){
    assert.ok(!isFlyingLesson({...take,...patch}))
  }
  const stage={view:{zoom:1,yaw:0,elevation:.91},height:340,
    where:(file:number,above=0)=>({x:0,y:file*44-above*16})}
  assert.ok(lessonRoom(stage,4,1)>.06)
  assert.equal(lessonRoom(stage,4,5),0)
  stage.view.zoom=1.2
  assert.equal(lessonRoom(stage,4,1),0)
  const at=new Vector3(2,1.14,-3),angle={yaw:.47,elevation:.96}
  const [focus,height,view,weight]=lessonShot(at,3.82,angle,clockTime(tug,true),tug)
  assert.equal(weight,1)
  assert.ok(focus.y>1.35&&height>4&&view.yaw===angle.yaw)
  assert.ok(view.elevation<angle.elevation)
  assert.deepEqual(at.toArray(),[2,1.14,-3])
  for(const t of [0,1])assert.equal(lessonShot(at,3.82,angle,t,t)[3],0)
})

test('Black teaches the second of three consecutive legal knight captures on d5',()=>{
  const {game,record}=reply()
  const captures=game.turns.slice(-3)
  assert.equal(record.actors,31)
  assert.equal(record.color,'b')
  assert.deepEqual(captures.map(t=>[t.encore,t.interlude]),[[false,false],[true,false],[false,true]])
  for(const {result} of captures){
    assert.equal(result.move.to,record.m.to)
    assert.equal(result.piece.role,'n')
    assert.equal(result.captured?.role,'n')
  }
  const name=()=>captureName({...take,encore:game.last(0)?.encore,interlude:game.last(0)?.interlude})
  const third=name()
  assert.notEqual(third,'Flying lesson')
  game.undo()
  assert.equal(name(),'Flying lesson')
  game.undo()
  assert.equal(name(),'Double toast')
  game.redo()
  assert.equal(name(),'Flying lesson')
  game.redo()
  assert.equal(name(),third)
})
