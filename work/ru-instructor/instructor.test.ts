import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, Vector3 } from 'three'
import { captureName, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, opposite, TAU } from '../choreography/motion'
import { promotionCue } from '../choreography/timing'
import { studio, styles } from '../ru-door-knock/model'
import { clearance, setup } from './fixture'
import { grip, land, letGo, lock, radius, skid, steeringAngle, toot, wheel } from './marks'

const standard:MoveSpec={role:'p',captured:'n',distance:Math.SQRT2,seed:43}

test('Small correction, small lean. A quarter-turn and the instructor goes broadside',()=>{
  assert.equal(captureName(standard),'Driving lesson')
  for(const cameraSide of [-1,1] as const)for(const crowded of [false,true]){
    const spec={...standard,cameraSide,crowded}
    const teacher=(t:number)=>sampleVictim(spec,t)
    const finger=(t:number)=>glove(teacher(t),opposite(cameraSide)).gesture
    assert.equal(finger(grip),'point')
    assert.equal(finger(.286),'fist')
    assert.equal(finger(lock),'point')
    assert.ok(Math.abs(teacher(.324).roll)>.1)
    assert.ok(Math.abs(teacher(.324).yaw)<.31)
    assert.ok(steeringAngle(.305)>.4)
    assert.ok(steeringAngle(lock)-steeringAngle(letGo)>Math.PI/2)
    assert.ok(teacher(skid).yaw*-cameraSide>Math.PI/2)
    assert.ok(teacher(skid).lift>.18)
    assert.equal(teacher(skid).face,'shock')
    for(const t of [letGo,skid,toot,.598,.63])assert.equal(teacher(t).scale,1)
    assert.equal(teacher(.746).scale,0)
    assert.equal(sampleMove(spec,.22).advance,sampleMove(spec,.67).advance)
    assert.equal(sampleMove(spec,land).advance,1)
    assert.deepEqual(sampleMove(spec,1),restPose(1))
  }
})

test('Release keeps the rim speed continuous, with a full turn still to run',()=>{
  const a=steeringAngle
  const h=.000001
  const speed=(a(letGo)-a(letGo-h))/h
  assert.ok(speed<0)
  assert.ok(Math.abs(speed-(a(letGo+h)-a(letGo))/h)<.001)
  assert.ok(a(letGo)-a(.635)>TAU)
  assert.ok(a(.58)-a(.59)>a(.62)-a(.63))
  assert.ok(wheel(.635).size>.95)
  assert.equal(wheel(.694).size,0)
  for(const side of [-1,1] as const){
    assert.equal(glove(sampleMove(standard,letGo),side).gesture,'fist')
    assert.equal(glove(sampleMove(standard,skid),side).gesture,'open')
    assert.equal(glove(sampleMove(standard,.621),side).gesture,'open')
  }
})

test('Both fists take the leather, then both palms clear it in the mirrored view',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [false,true]){
    const {pose,pawn,props,knight,dispose}=setup(style,side,side>0?43:42,photo,side<0)
    try{
      pose(.39)
      const rim=props.root.getObjectByName('Steering wheel')!
      const before=rim.matrixWorld.toArray()
      for(const t of [grip,.23,.27,.301,lock,.43,.443,.451,.46,letGo,skid,.541,toot,.61,.623]){
        pose(t,true)
        const label=[style,side,photo,t].join(' ')
        assert.ok(rim.visible&&knight.root.visible,label)
        const normal=new Vector3(0,0,1).transformDirection(rim.matrixWorld)
        assert.ok(normal.x*side>.74&&normal.y>.38,label+' facing')
        const center=new Vector3().setFromMatrixPosition(rim.matrixWorld)
        assert.ok(Math.abs(center.y-wheel(t).y)<1e-6,label+' height')
        for(const hand of [-1,1] as const){
          const distance=clearance(pawn.handAnchor(hand),rim)
          if(t<=letGo){
            const palm=new Vector3().setFromMatrixPosition(pawn.handAnchor(hand).matrixWorld)
              .applyMatrix4(rim.matrixWorld.clone().invert())
            assert.ok(Math.hypot(palm.x-hand*radius,palm.y)<1e-6,label+' slipped')
            assert.ok(distance<.004,label+' missed rim '+distance)
          }
          if(t>=skid)assert.ok(distance>.067,label+' held on '+distance)
        }
      }
      pose(.975)
      assert.ok(!rim.visible&&!knight.root.visible)
      pose(.39,true)
      assert.deepEqual(rim.matrixWorld.toArray(),before)
    }finally{dispose()}
  }
}))

test('All four promotion choices keep the lesson, then clear the square for the new piece',()=>studio(()=>{
  const {pose,spec,props,dispose}=setup('festival',-1,43,true,true)
  const count=()=>{
    let k=0
    props.root.traverseVisible(mesh=>{if(mesh instanceof Mesh)k++})
    return k
  }
  try{
    const ordinary={...spec}
    const rim=()=>props.root.getObjectByName('Steering wheel')!.matrixWorld.toArray()
    const marks=[grip,.305,lock,letGo,skid,toot,.617].map(t=>{
      pose(t)
      return {t,placement:rim()}
    })
    spec.special='promotion'
    for(const role of ['q','n','r','b'] as const){
      spec.promotion=role
      for(const {t,placement} of marks){
        assert.deepEqual(sampleMove(spec,t),sampleMove(ordinary,t))
        assert.deepEqual(sampleVictim(spec,t),sampleVictim(ordinary,t))
        pose(t,true)
        assert.ok(count()>0)
        assert.deepEqual(rim(),placement)
      }
      pose(promotionCue(.635))
      assert.ok(count()>0)
      for(const t of [.654,.673,.706,.78,.975]){
        pose(t)
        assert.equal(count(),0)
      }
      assert.ok(sampleMove(spec,.706).advance>.999999)
      assert.equal(sampleVictim(spec,.682).scale,0)
      assert.equal(sampleMove(spec,.78).scale,0)
      assert.equal(sampleMove(spec,1).advance,1)
    }
    for(const special of ['promotion',undefined] as const){
      spec.special=special
      spec.reduced=false
      pose(.5)
      assert.ok(count()>0)
      spec.reduced=true
      pose(.5)
      assert.equal(count(),0)
    }
  }finally{dispose()}
}))
