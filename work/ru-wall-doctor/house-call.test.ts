import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, Vector3 } from 'three'
import { captureName, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { studio, styles } from '../ru-door-knock/model'
import { cast, seal } from './fixture'
import { first, jump, land, press, release, second, thud } from './marks'

const take:MoveSpec={role:'b',captured:'r',seed:43,distance:Math.SQRT2}

test('The third beat lifts the entire building before the bishop takes the square',()=>{
  assert.equal(captureName(take),'The walls have ears')
  assert.notEqual(captureName({...take,encore:true}),captureName(take))
  assert.notEqual(captureName({...take,interlude:true}),captureName(take))
  for(const style of styles)for(const distance of [1,Math.SQRT2,6*Math.SQRT2]){
    const spec={...take,style,distance,crowded:true}
    const tower=(t:number)=>sampleVictim(spec,t)
    const doctor=(t:number)=>sampleMove(spec,t)
    assert.ok(tower(first).stretch>1.07)
    assert.equal(tower(.389).stretch,1)
    assert.ok(tower(second).stretch>tower(first).stretch)
    assert.equal(tower(second).lift,0)
    assert.equal(doctor(press).advance,doctor(thud).advance)
    assert.equal(tower(jump).scale,1)
    assert.equal(tower(.551).face,'shock')
    assert.ok(tower(.551).lift>.43)
    assert.equal(tower(thud).scale,1)
    assert.equal(tower(thud).lift,0)
    assert.equal(tower(thud).face,'angry')
    assert.equal(tower(land).scale,0)
    assert.equal(doctor(land).advance,1)
    assert.equal(doctor(land).lift,0)
    assert.ok(!doctor(land).forward)
    assert.equal(doctor(.759).left.gesture,'open')
    assert.equal(doctor(.759).right.gesture,'open')
  }
})

test('The bell holds against every costume through the jump and the hose can rewind',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const seed of [42,43]){
    const photo=seed===42
    const scene=cast(style,seed,side,photo,photo,photo?.6:.22,Math.SQRT2*(photo?1:6))
    const {sample,props,bishop,near}=scene
    try{
      sample(.556)
      const bell=props.root.getObjectByName('Cold bell')!
      const hose=props.root.getObjectByName('Stethoscope hose') as Mesh
      const stem=props.root.getObjectByName('Stem')!
      const shape=()=>Array.from(hose.geometry.attributes.position.array)
      const taut=shape()
      const proof=bell.matrixWorld.toArray()
      const grip=()=>new Vector3().setFromMatrixPosition(stem.matrixWorld)
        .distanceTo(new Vector3().setFromMatrixPosition(bishop.handAnchor(near).matrixWorld))
      assert.ok(grip()>.36)
      for(const t of [press,first,.375,second,.487,jump,.517,.546,release]){
        sample(t,t>second)
        const label=[style,side,seed,t].join(' ')
        assert.ok(seal(scene)<.003,label)
        if(t<=jump)assert.ok(grip()<.003,label)
        assert.ok(shape().every(Number.isFinite),label)
      }
      sample(.647)
      assert.ok(seal(scene)>.088)
      assert.notDeepEqual(shape(),taut)
      sample(.556,true)
      assert.deepEqual(shape(),taut)
      assert.deepEqual(bell.matrixWorld.toArray(),proof)
      for(const t of [.86,.975,1]){
        sample(t)
        let count=0
        props.root.traverseVisible(m=>{if(m instanceof Mesh)count++})
        assert.equal(count,0)
      }
      scene.spec.reduced=true
      sample(first)
      assert.equal(props.root.visible,false)
    }finally{scene.dispose()}
  }
}))
