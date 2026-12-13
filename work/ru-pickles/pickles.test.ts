import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3} from 'three'
import {captureName,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {royal} from '../ru-balcony/balcony'
import {studio,styles} from '../ru-door-knock/model'
import {clearance,setup} from './fixture'
import {away,click,gap,hush,land,listen,offer,preserves,rim,seat,tight} from './marks'

test('Classified gives the bishop time to seal the jar and put an ear to it',()=>{
  assert.deepEqual(royal.kb[0],[0,'Умеете хранить тайны?','Can you keep a secret?',
    'До весны. В прохладном месте.','Till spring. Store in a cool place.'])
  assert.equal(royal.kb.length,6)
  for(const cameraSide of [-1,1] as const)for(const distance of [1,Math.SQRT2]){
    const spec:MoveSpec={role:'k',captured:'b',seed:44,distance,cameraSide,propSide:opposite(cameraSide)}
    const king=(t:number)=>sampleMove(spec,t)
    const bishop=(t:number)=>sampleVictim(spec,t)
    assert.equal(captureName(spec),'Classified')
    assert.ok(king(.185).headYaw*cameraSide>1)
    assert.equal(king(hush).face,'oops')
    assert.ok(king(hush).headPitch>.5)
    assert.ok((bishop(tight).yaw-bishop(seat).yaw)*cameraSide>1.2)
    assert.ok(bishop(click).stretch<.93)
    assert.equal(glove(bishop(click),opposite(cameraSide)).gesture,'fist')
    assert.equal(glove(bishop(listen),opposite(cameraSide)).gesture,'open')
    assert.equal(bishop(listen).face,'oops')
    assert.ok(Math.abs(bishop(listen).headRoll)>.42)
    assert.equal(king(away).face,'angry')
    assert.equal(bishop(.65).scale,1)
    assert.equal(bishop(.752).scale,0)
    assert.equal(king(land).advance,1)
    assert.ok(king(land).forward===0)
    assert.deepEqual(king(1),restPose(1))
    const space=distance*(1-king(seat).advance)-(king(seat).forward??0)-(bishop(seat).forward??0)
    assert.ok(Math.abs(space-gap)<1e-8)
  }
})

test('Both hands transfer the jar and the lid stays seated as the king carries it off',()=>studio(()=>{
  const delta=new Vector3()
  for(const style of styles)for(const side of [-1,1] as const)for(const diagonal of [false,true]){
    const {pose,king,bishop,props,dispose}=setup(style,side,diagonal?43:42,!diagonal,diagonal)
    const human=style==='modern'||style==='medieval'
    try{
      pose(offer)
      const jar=props.root.getObjectByName('Preserving jar')!
      const lid=props.root.getObjectByName('Gingham lid')!
      assert.ok(jar.visible&&lid.visible)
      assert.ok(lid.rotation.x>.7)
      assert.ok(lid.position.y-jar.position.y>rim+.19)
      const check=(d:number,t:number)=>assert.ok(d<.005&&d>-.031,style+' clearance '+d+' at '+t)
      for(const t of [offer,.331,hush,.409,.431,seat,.49,.51,click,.572,tight,listen,away,.708,.722]){
        pose(t)
        assert.ok(jar.visible&&lid.visible)
        if(t<=.409)check(clearance(bishop.handAnchor(side),jar),t)
        if(t>=.331&&t<.69)check(clearance(king.handAnchor(side),jar),t)
        if(t<=tight)check(clearance(bishop.handAnchor(opposite(side)),lid,true),t)
        if(t<seat)continue
        delta.subVectors(lid.position,jar.position).divideScalar(jar.scale.x)
        assert.equal(delta.x,0)
        assert.equal(delta.z,0)
        assert.ok(delta.y>=rim-.01&&delta.y<=rim+.016)
        assert.equal(lid.rotation.x,0)
        assert.equal(lid.rotation.y,side*preserves(t,human).spin)
        assert.equal(lid.scale.x,jar.scale.x)
        if(t===click)assert.ok(Math.abs(lid.rotation.y)>1.8)
        if(t>=tight)assert.ok(Math.abs(lid.rotation.y)>2.4)
      }
    }finally{dispose()}
  }
}))

test('Seeking and reversing actor order keep the same jar and clear it for reduced motion',()=>studio(()=>{
  const {pose,spec,props,bishop,dispose}=setup('modern',1,42,true,true)
  const read=()=>{
    const matrices:number[]=[]
    props.root.traverseVisible(o=>{if(o instanceof Mesh)matrices.push(...o.matrixWorld.elements)})
    return matrices
  }
  try{
    pose(.513)
    const first=read()
    assert.equal(first.length,3*16)
    pose(.975)
    assert.deepEqual(read(),[])
    assert.ok(!bishop.root.visible)
    pose(.513,true)
    assert.deepEqual(read(),first)
    spec.reduced=true
    pose(.513)
    assert.deepEqual(read(),[])
    spec.reduced=false
    pose(.513)
    assert.deepEqual(read(),first)
    pose(land)
    assert.deepEqual(read(),[])
  }finally{dispose()}
}))
