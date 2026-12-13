import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, Vector3 } from 'three'
import { captureName, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, opposite } from '../choreography/motion'
import { studio, styles } from '../ru-door-knock/model'
import { setup, grip, clearance } from './fixture'
import { encore, gap, land, latch, light, lock, reply, shade, shut, spring, top, wave } from './marks'

test('Panic room makes one last wave after the king catches his wrist',()=>{
  for(const cameraSide of [-1,1] as const)for(const distance of [1,Math.SQRT2]){
    const spec:MoveSpec={role:'k',captured:'r',seed:43,distance,cameraSide,propSide:opposite(cameraSide)}
    const king=(t:number)=>sampleMove(spec,t)
    const rook=(t:number)=>sampleVictim(spec,t)
    const palm=(t:number)=>glove(king(t),opposite(cameraSide))
    assert.equal(captureName(spec),'Panic room')
    assert.ok(king(shut).stretch<.8)
    assert.equal(shade(shut).lit,0)
    assert.ok(shade(light).lit>.6)
    assert.equal(palm(wave).gesture,'open')
    assert.equal(palm(reply).gesture,'open')
    assert.ok(Math.abs(palm(wave).roll-palm(.47).roll)>1)
    assert.equal(glove(rook(.52),cameraSide).gesture,'point')
    assert.equal(palm(lock).gesture,'fist')
    assert.equal(king(lock).face,'oops')
    assert.equal(rook(.65).scale,1)
    assert.ok(rook(top).lift>.48)
    assert.equal(palm(encore).gesture,'open')
    assert.ok(palm(encore).y<palm(wave).y)
    assert.equal(rook(.754).scale,0)
    assert.equal(king(land).advance,1)
    assert.deepEqual(king(1),restPose(1))
    const separation=distance*(1-king(lock).advance)-(king(lock).forward??0)-(rook(lock).forward??0)
    assert.ok(Math.abs(separation-gap)<1e-8)
  }
})

test('The pull stays in the rook’s hand and the king waves above the cord',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const diagonal of [true,false]){
    const {spec,pose,props,king,rook,dispose}=setup(style,side,diagonal?42:43,diagonal,diagonal)
    spec.propSide=opposite(side)
    const palm=new Vector3(),corner=new Vector3()
    try{
      pose(latch)
      const blind=props.root.getObjectByName('Privacy blind')!
      const silk=props.root.getObjectByName('Crown behind silk') as Mesh
      const projection=silk.geometry.getAttribute('windowLight')
      for(const t of [latch,.235,.275,shut,light,wave,.47,reply,.52,.554,.591,lock,spring,.633,.65,.67,top]){
        pose(t)
        assert.ok(blind.visible)
        assert.ok(grip(rook,side,props)<1e-6,style+' lost its grip at '+t)
        assert.ok(Math.abs(projection.getZ(0)-shade(t).lit)<1e-6)
        assert.ok(Math.abs(silk.scale.y-shade(t).height)<1e-6)
        if(t===lock)assert.ok(clearance(king)<.211)
        if(t===wave||t===reply||t===.47){
          king.handAnchor(opposite(side)).getWorldPosition(palm)
          silk.localToWorld(corner.set(.383,-1,.053))
          assert.ok(palm.y>corner.y+.275,style+' palm height at '+t)
          assert.ok(palm.z>corner.z+.085,style+' palm beyond the edge at '+t)
          assert.ok(side*(corner.x-king.root.position.x)>.4)
        }
      }
    }finally{dispose()}
  }
}))

test('Seek, reverse draw order, clear props and reset the light for the next take',()=>studio(()=>{
  const {pose,spec,props,rook,dispose}=setup('festival',1,42,true,false)
  const read=()=>{
    const data:number[]=[]
    props.root.traverseVisible(o=>{
      if(!(o instanceof Mesh))return
      data.push(...o.matrixWorld.elements)
      const projection=o.geometry.attributes.windowLight
      if(projection)data.push(...projection.array)
    })
    return data
  }
  try{
    pose(wave)
    const initial=read()
    assert.ok(initial.length)
    pose(.975)
    assert.deepEqual(read(),[])
    assert.ok(!rook.root.visible)
    pose(wave,true)
    assert.deepEqual(read(),initial)
    spec.reduced=true
    pose(wave)
    assert.deepEqual(read(),[])
    spec.reduced=false
    pose(shut)
    assert.notDeepEqual(read(),initial)
    pose(wave)
    assert.deepEqual(read(),initial)
    pose(land)
    assert.deepEqual(read(),[])
  }finally{dispose()}
}))
