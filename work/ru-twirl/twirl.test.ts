import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh} from 'three'
import {actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {opposite,TAU} from '../choreography/motion'
import {bounds,gap,studio,styles} from '../ru-door-knock/model'
import {setup} from './fixture'
import {balcony,catchHand,floorHeight,gallery,land,spin,step} from './index'

const act:MoveSpec={role:'k',captured:'r',encore:true,seed:43,distance:1}

test('A shared dance step, two floors, one turn too many and a last empty-handed beat',()=>{
  assert.equal(captureName(act),'Wrong way round')
  assert.notEqual(captureName({...act,encore:false}),captureName(act))
  assert.notEqual(captureName({...act,interlude:true}),captureName(act))
  for(const style of styles)for(const cameraSide of [-1,1] as const)for(const distance of [1,Math.SQRT2]){
    const spec={...act,style,cameraSide,distance,crowded:true}
    const king=(t:number)=>sampleMove(spec,t)
    const rook=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(king(0),restPose())
    assert.deepEqual(king(1),restPose(1))
    assert.equal(king(catchHand).aim,1)
    assert.equal(rook(catchHand).aim,1)
    assert.ok(rook(catchHand).pitch<0&&king(catchHand).pitch>0)
    assert.ok(rook(step).pitch>0&&king(step).pitch<0)
    assert.ok(king(.411).headPitch>king(balcony).headPitch+.45)
    assert.equal(king(gallery).face,'oops')
    assert.equal(rook(balcony).face,'smug')
    assert.equal(rook(gallery).lift,floorHeight)
    assert.equal(rook(balcony).lift,2*floorHeight)
    assert.equal(rook(.636).scale,1)
    assert.equal(rook(.61).face,'shock')
    assert.ok(Math.abs(rook(.707).yaw)>1.8*TAU)
    assert.ok(Math.abs(Math.abs(king(land).yaw)-TAU)<1e-8)
    assert.equal(rook(land).scale,0)
    assert.equal(king(land).advance,1)
    assert.equal(king(.862).face,'sad')
    assert.equal(king(.862).left.gesture,'open')
    assert.equal(king(.862).right.gesture,'open')
    for(const t of [catchHand,step,gallery,balcony,spin,land]){
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<.00001)
      for(const sample of [sampleMove,sampleVictim]){
        const quiet=sample({...spec,reduced:true},t)
        assert.equal(quiet.lift,0)
        assert.equal(quiet.yaw,0)
        assert.equal(quiet.left.gesture,'fist')
      }
    }
  }
})

// The raster checks the shared silhouettes of the actual gloves and sash
// along the approach axis. A negative distance is a compression in squares.
test('Both wrists travel with the clasp and the king finds the moving sash',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [false,true])
  for(const crowded of [true,false]){
    const f=setup(style,side,photo?42:43,photo,photo,crowded,crowded)
    try{
      const clasp=photo&&style==='court'?opposite(side):side
      const joined=f.lead.handAnchor(clasp)
      const hand=f.lead.handAnchor(side)
      const measure=(a:Mesh,b:Mesh,t:number,limit:number)=>{
        f.pose(t,t>.35)
        const separation=gap(a,b).dist
        assert.ok(Math.abs(separation)<limit,[style,side,photo,crowded,t,separation].join(' '))
      }
      for(const t of [catchHand,.314,.337,step])measure(joined,f.partner.handAnchor(opposite(clasp)),t,.018)
      const sash=f.props.root.getObjectByName('Sash') as Mesh
      for(const t of [.41,.468,.538])measure(hand,sash,t,.024)
      for(const t of [.438,.501]){
        f.pose(t)
        assert.ok(gap(hand,sash).dist>.038)
      }
      for(const t of [.432,gallery,.51,balcony,.572,.625,.644,.667]){
        f.pose(t)
        const top=f.props.root.getObjectByName('Balcony')!
        const bottom=f.props.root.getObjectByName('Gallery')!
        const [floor,above]=bounds(bottom)
        assert.ok(Math.abs(floor)<.001)
        const foot=f.partner.root.position.y
        if(top.visible)assert.ok(Math.abs(bounds(top)[0]-above)<.001)
        assert.ok(Math.abs((top.visible?bounds(top)[1]:above)-foot)<.001)
      }
    }finally{f.dispose()}
  }
}))

test('The tower rewinds, changes order and clears between captures',()=>studio(()=>{
  const f=setup('court',1,43,false,false,false)
  const meshes=()=>{
    const list:Mesh[]=[]
    f.props.root.traverseVisible(m=>{if(m instanceof Mesh)list.push(m)})
    return list
  }
  try{
    f.pose(balcony)
    const before=meshes()
    assert.equal(before.length,3)
    const snapshot=before.map(m=>m.matrixWorld.toArray())
    f.pose(.72)
    assert.deepEqual(meshes(),[])
    f.pose(balcony,true)
    assert.deepEqual(meshes().map(m=>m.matrixWorld.toArray()),snapshot)
    assert.ok(meshes().every((m,i)=>m.geometry===before[i].geometry))
    f.spec.reduced=true
    f.pose(balcony)
    assert.deepEqual(meshes(),[])
    f.spec.reduced=false
    f.spec.encore=false
    f.pose(balcony)
    assert.ok(!meshes().some(m=>before.includes(m)))
    f.spec.interlude=true
    f.pose(balcony)
    assert.ok(!meshes().some(m=>before.includes(m)))
  }finally{f.dispose()}
}))
