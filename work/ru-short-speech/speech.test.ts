import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, Vector3 } from 'three'
import { captureName, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, opposite } from '../choreography/motion'
import { studio, styles } from '../ru-door-knock/model'
import { clearance, setup } from './fixture'
import { leaf, speech, speechPromotionTime, width } from './marks'

const standard:MoveSpec={role:'p',captured:'b',seed:43,distance:Math.SQRT2}

test('One more point gets the speaker himself into the speech',()=>{
  assert.equal(captureName(standard),'Gag order')
  for(const cameraSide of [-1,1] as const){
    const spec={...standard,cameraSide}
    const finger=(t:number)=>glove(sampleVictim(spec,t),opposite(cameraSide)).gesture
    assert.equal(finger(.163),'point')
    assert.equal(finger(.31),'open')
    assert.equal(finger(.5),'point')
    assert.equal(sampleVictim(spec,.5).face,'smile')
    assert.equal(sampleVictim(spec,.545).face,'shock')
    assert.equal(sampleVictim(spec,.545).scale,1)
    assert.ok(sampleVictim(spec,.57).scale>.77)
    assert.equal(sampleMove(spec,.5).face,'angry')
    assert.equal(sampleMove(spec,.676).face,'oops')
    assert.equal(sampleMove(spec,.18).advance,sampleMove(spec,.68).advance)
    assert.equal(sampleVictim(spec,.617).scale,0)
    assert.equal(sampleMove(spec,.795).advance,1)
    assert.equal(speech(.795).show,0)
  }
})

test('Three pleats cascade down, close, then let a single fold out again',()=>{
  const bottom=(t:number)=>-speech(t).corners[6].y
  assert.ok(bottom(.215)<bottom(.26))
  assert.ok(bottom(.26)<bottom(.302))
  assert.ok(bottom(.304)>.7)
  assert.ok(bottom(.414)<.09)
  const mouth=(t:number)=>{
    const {corners}=speech(t)
    return corners[1].y-corners[3].y
  }
  assert.ok(mouth(.414)<.03)
  assert.ok(mouth(.5)>.37)
  assert.ok(mouth(.6)>.37)
  assert.ok(mouth(.617)<.03)
  for(let n=100;n<=790;n++){
    const {corners}=speech(n/1000)
    for(const [j,a] of corners.slice(0,-1).entries()){
      const b=corners[j+1]
      assert.ok(Math.abs(Math.hypot(a.u-b.u,a.y-b.y)-leaf)<1e-9)
    }
  }
})

test('The three grips meet the moving leaves from both seats on every set',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const){
    const {pose,pawn,bishop,props,dispose}=setup(style,side,side>0?41:42,side>0,false)
    try{
      pose(.5)
      const packet=props.root.getObjectByName('Short speech')!
      const ribbon=props.root.getObjectByName('Bookmark')!
      const matrices=()=>packet.children.map(p=>p.matrixWorld.toArray())
      const proof=matrices()
      for(const t of [.165,.215,.26,.304,.314,.342,.385,.414,.44,.465,.47,.495,.5,.529,.57,.593,.61,.617,.651,.679]){
        pose(t,true)
        assert.ok(packet.visible)
        const mark=[style,side,t].join(' ')
        if(t<=.529)assert.ok(clearance(bishop.handAnchor(side),packet)<.009,mark+' speaker')
        if(t>=.314)assert.ok(clearance(pawn.handAnchor(side),packet)<.009,mark+' catch')
        if(t>=.414)assert.ok(clearance(pawn.handAnchor(opposite(side)),packet)<.009,mark+' press')
        for(let i=1;i<6;i++)for(const s of [-1,1]){
          const end=new Vector3(leaf,0,width*s/2).applyMatrix4(packet.children[i-1].matrixWorld)
          const start=new Vector3(0,0,width*s/2).applyMatrix4(packet.children[i].matrixWorld)
          assert.ok(end.distanceTo(start)<1e-8,mark+' crease '+i)
        }
        if(t===.593){
          const small=bishop.root.position.clone().applyMatrix4(packet.matrixWorld.clone().invert())
          assert.ok(Math.abs(small.z)<width/2)
          assert.ok(small.y>speech(t).corners[3].y&&small.y<speech(t).corners[1].y)
          assert.ok(bishop.root.visible)
        }
      }
      const flag=ribbon.rotation.x
      pose(.7)
      assert.ok(Math.abs(flag-ribbon.rotation.x)>.3)
      pose(.975)
      assert.ok(!packet.visible&&!bishop.root.visible)
      pose(.5,true)
      assert.deepEqual(matrices(),proof)
    }finally{dispose()}
  }
}))

test('Promotion keeps the whole duet, folds away the paper and lands before the switch',()=>studio(()=>{
  const {pose,spec,props,dispose}=setup('court',1,41,false,false)
  try{
    const count=()=>{
      let k=0
      props.root.traverseVisible(obj=>{if(obj instanceof Mesh)k++})
      return k
    }
    const normal={...spec}
    const leaves=()=>props.root.getObjectByName('Short speech')!.children.map(node=>node.matrixWorld.toArray())
    const compare=[.16,.215,.26,.302,.414,.5,.546,.57,.592,.617].map(t=>{
      pose(t)
      assert.ok(count()>0)
      return {t,matrices:leaves()}
    })
    spec.special='promotion'
    for(const role of ['q','n','r','b'] as const){
      spec.promotion=role
      for(const {t,matrices} of compare){
        assert.equal(speechPromotionTime(t),t)
        assert.deepEqual(sampleMove(spec,t),sampleMove(normal,t))
        assert.deepEqual(sampleVictim(spec,t),sampleVictim(normal,t))
        pose(t,true)
        assert.ok(count()>0)
        assert.deepEqual(leaves(),matrices)
      }
      pose(.6535)
      assert.ok(count()>0)
      assert.ok(Math.abs(speechPromotionTime(.6535)-.69)<1e-9)
      for(const t of [.685,.706,.777,.78,.825,.975]){
        pose(t)
        assert.equal(count(),0)
      }
      assert.ok(sampleMove(spec,.65).advance<.1)
      assert.equal(sampleMove(spec,.706).advance,1)
      assert.equal(sampleVictim(spec,.617).scale,0)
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

test('Both palms keep the folded speech through the promotion ribbon twitch',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const){
    const {pose,pawn,props,dispose,spec}=setup(style,side,side>0?41:42,side<0,true)
    try{
      spec.special='promotion'
      for(const role of ['q','r','b','n'] as const){
        spec.promotion=role
        for(const t of [.617,.633,.646,.651,.662]){
          pose(t)
          const packet=props.root.getObjectByName('Short speech')!
          const mark=[style,side,role,t].join(' ')
          assert.ok(packet.visible)
          assert.ok(clearance(pawn.handAnchor(side),packet)<.009,mark+' lower')
          if(t<=.651)assert.ok(clearance(pawn.handAnchor(opposite(side)),packet)<.009,mark+' upper')
        }
      }
    }finally{dispose()}
  }
}))
