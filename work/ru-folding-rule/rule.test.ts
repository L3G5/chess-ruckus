import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, Vector3 } from 'three'
import { captureName, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { opposite } from '../choreography/motion'
import { studio, styles } from '../ru-door-knock/model'
import { clearance, setup } from './fixture'
import { again, catchAt, corner, land, long, rule, short, show, snap } from './marks'

const base:MoveSpec={role:'r',captured:'n',seed:42,distance:3}

test('The inspector gets two perfectly straight lines and two knight moves',()=>{
  assert.equal(captureName(base),'Walk a straight line')
  assert.equal(long,2*short)
  for(const cameraSide of [-1,1] as const)for(const distance of [1,3,7]){
    const spec={...base,cameraSide,distance}
    const player=(t:number)=>sampleMove(spec,t)
    const knight=(t:number)=>sampleVictim(spec,t)
    for(const t of [show,catchAt,.408,snap,.646])assert.equal(rule(t,false).angle,0)
    for(const t of [corner,.51,.555,again,.728])assert.equal(rule(t,false).angle,Math.PI/2)
    assert.equal(knight(.515).face,'smug')
    assert.equal(player(.515).face,'oops')
    assert.ok(knight(.625).pitch<-.23)
    assert.ok(knight(.682).pitch>0)
    assert.equal(player(.745).face,'shock')
    assert.equal(knight(.65).scale,1)
    assert.equal(knight(.748).scale,0)
    assert.equal(player(.26).advance,player(.7).advance)
    assert.equal(player(land).advance,1)
    assert.deepEqual(player(1),restPose(1))
  }
})

test('Both gloves track the same hinged wood through the entire bend',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const far of [false,true]){
    const {pose,rook,knight,props,dispose}=setup(style,side,far?44:41,far,far,false)
    try{
      pose(.52)
      const stock=props.root.getObjectByName('Folding rule')!
      const leaf=props.root.getObjectByName('Short leaf')!
      const before=leaf.matrixWorld.toArray()
      for(const t of [show,catchAt,.409,.429,.452,corner,.537,.555,.573,snap,again]){
        pose(t)
        const main=new Vector3(1,0,0).transformDirection(stock.matrixWorld)
        const arm=new Vector3(1,0,0).transformDirection(leaf.matrixWorld)
        const angle=rule(t,style==='modern'||style==='medieval').angle
        assert.ok(Math.abs(main.dot(arm)-Math.cos(angle))<1e-7)
        for(const guest of [false,true]){
          if(guest&&(t<catchAt||t>.573))continue
          const fist=guest?knight.handAnchor(opposite(side)):rook.handAnchor(side)
          const {min,slip}=clearance(fist,guest?leaf:stock,guest)
          assert.ok(min<.004,style+' lost the grip at '+t)
          assert.ok(slip<1e-6,style+' slipped at '+t)
        }
      }
      pose(.975)
      assert.ok(!stock.visible&&!knight.root.visible)
      pose(.52,true)
      assert.deepEqual(leaf.matrixWorld.toArray(),before)
    }finally{dispose()}
  }
}))

test('The ruler clears on reduced motion, and a rewind restores the same three meshes',()=>studio(()=>{
  const {spec,pose,props,dispose}=setup('court',1,43,false,false)
  const count=()=>{
    let n=0
    props.root.traverseVisible(m=>{if(m instanceof Mesh)n++})
    return n
  }
  try{
    pose(.5)
    assert.equal(count(),3)
    spec.reduced=true
    pose(.5)
    assert.equal(count(),0)
    spec.reduced=false
    pose(.475)
    assert.equal(count(),3)
    pose(.82)
    assert.equal(count(),0)
  }finally{dispose()}
}))
