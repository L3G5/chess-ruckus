import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, Vector3 } from 'three'
import { captureName, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, opposite } from '../choreography/motion'
import { studio, styles } from '../ru-door-knock/model'
import { setup, grip, clearance } from './fixture'
import { again, chair, gap, land, open, press, snap, sweep } from './marks'

test('One seat, a guest, a reprimand and a bow',()=>{
  for(const cameraSide of [-1,1] as const)for(const distance of [1,2,4,7]){
    const spec:MoveSpec={role:'r',captured:'q',seed:43,distance,cameraSide,propSide:opposite(cameraSide)}
    const rook=(t:number)=>sampleMove(spec,t)
    const queen=(t:number)=>sampleVictim(spec,t)
    assert.equal(captureName(spec),'Maximum occupancy')
    assert.equal(glove(rook(.375),cameraSide).gesture,'point')
    assert.equal(glove(queen(sweep),opposite(cameraSide)).gesture,'open')
    assert.equal(queen(sweep).face,'smile')
    assert.equal(queen(snap).face,'shock')
    assert.equal(rook(snap).face,'shock')
    assert.equal(queen(press).face,'angry')
    assert.equal(glove(queen(press),opposite(cameraSide)).gesture,'point')
    assert.equal(queen(.655).scale,1)
    assert.equal(queen(.752).scale,0)
    assert.ok(rook(.691).headPitch>.48)
    assert.equal(rook(land).advance,1)
    assert.deepEqual(rook(1),restPose(1))
    const separation=distance*(1-rook(open).advance)-(rook(open).forward??0)-(queen(open).forward??0)
    assert.ok(Math.abs(separation-gap)<1e-8)
  }
})

test('The fist follows the velvet lip through both sweeps in all four casts',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const long of [false,true]){
    const {pose,props,rook,dispose}=setup(style,side,long?44:41,!long,long)
    try{
      pose(open)
      const seat=props.root.getObjectByName('Tip-up seat')!
      const crest=props.root.getObjectByName('Hidden crown')!
      const normal=new Vector3()
      for(const t of [.203,.22,.233,.248,.261,open,sweep,snap,.591,.607,.618,press,.669,.691,again]){
        pose(t)
        assert.ok(seat.visible)
        normal.set(0,-1,0).transformDirection(crest.matrixWorld)
        assert.ok(Math.abs(normal.y+Math.cos(chair(t).angle))<1e-6)
        if(t===snap||t===again)assert.ok(side*normal.x>.9)
        if(t===open||t===sweep||t===press)assert.ok(normal.y<-.99)
        if(t>open&&t<.591||t===again)continue
        const offset=clearance(rook.handAnchor(side),seat)
        assert.ok(offset<.005&&offset>-.031,style+' contact at '+t+' was '+offset)
        assert.ok(grip(rook,style,side,t)<1e-6)
      }
    }finally{dispose()}
  }
}))

test('Seek, reverse actor draw order, clear and replay the same chair',()=>studio(()=>{
  const {pose,spec,props,queen,dispose}=setup('festival',1,42,true,false)
  const read=()=>{
    const data:number[]=[]
    props.root.traverseVisible(o=>{if(o instanceof Mesh)data.push(...o.matrixWorld.elements)})
    return data
  }
  try{
    pose(.493)
    const initial=read()
    assert.ok(initial.length)
    pose(.975)
    assert.deepEqual(read(),[])
    assert.ok(!queen.root.visible)
    pose(.493,true)
    assert.deepEqual(read(),initial)
    spec.reduced=true
    pose(.493)
    assert.deepEqual(read(),[])
    spec.reduced=false
    pose(.493)
    assert.deepEqual(read(),initial)
    pose(land)
    assert.deepEqual(read(),[])
  }finally{dispose()}
}))
