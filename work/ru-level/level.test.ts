import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Mesh,Triangle,Vector3,type Object3D} from 'three'
import {captureName,sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {studio,styles} from '../ru-door-knock/model'
import {setup,clearance} from './fixture'
import {bubbleAt,duck,floor,halfDepth,halfLength,land,stop,touch,trim} from './marks'

test('One finger means one floor, then the shorter tower ducks again',()=>{
  for(const style of styles)for(const cameraSide of [-1,1] as const)for(const distance of [1,2,7]){
    const spec:MoveSpec={role:'r',captured:'r',seed:41,cameraSide,style,distance,propSide:opposite(cameraSide)}
    const inspector=(t:number)=>sampleMove(spec,t)
    const other=(t:number)=>sampleVictim(spec,t)
    assert.equal(captureName(spec),'Boundary dispute')
    assert.equal(glove(inspector(trim),cameraSide).gesture,'point')
    assert.equal(glove(inspector(.845),cameraSide).gesture,'point')
    const first=other(touch).stretch-other(trim).stretch
    assert.ok(first>0&&first<.12)
    assert.ok(other(trim).stretch-other(floor).stretch>4*first)
    assert.equal(other(floor).face,'shock')
    assert.equal(inspector(stop).face,'shock')
    assert.ok(other(duck).stretch<other(stop).stretch)
    assert.equal(other(.645).scale,1)
    assert.equal(other(.742).scale,0)
    assert.equal(inspector(touch).advance,inspector(duck).advance)
    assert.equal(inspector(land).advance,1)
    assert.equal(inspector(.992).stretch,1)
  }
})

test('The bubble lags the clunk and stays inside the glass on the rebound',()=>{
  assert.ok(bubbleAt(trim)>.2)
  assert.ok(bubbleAt(floor)>.065)
  assert.ok(bubbleAt(stop)<-.23)
  assert.ok(bubbleAt(.603)>bubbleAt(stop))
  for(let i=0;i<1000;i++)assert.ok(Math.abs(bubbleAt(i/1000))+.094<.339)
})

// Independent contact test against the flat brass sole. Check the actual
// triangles, including edges that cross the sole between mesh vertices.
function intersects(part:Object3D,root:Object3D,low:number,high:number){
  const box=new Box3(new Vector3(-halfLength,low,-halfDepth),new Vector3(halfLength,high,halfDepth))
  const tri=new Triangle()
  const back=part.matrixWorld.clone().invert()
  let found=false
  root.traverseVisible(m=>{
    if(!(m instanceof Mesh)||found)return
    const p=m.geometry.attributes.position,index=m.geometry.index
    const local=back.clone().multiply(m.matrixWorld)
    for(let i=0;i<(index?.count??p.count);i+=3){
      tri.a.fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(local)
      tri.b.fromBufferAttribute(p,index?index.getX(i+1):i+1).applyMatrix4(local)
      tri.c.fromBufferAttribute(p,index?index.getX(i+2):i+2).applyMatrix4(local)
      if(Math.max(tri.a.y,tri.b.y,tri.c.y)<low)continue
      if(box.intersectsTriangle(tri)){found=true;return}
    }
  })
  return found
}

test('The same brass edge rests on both crowns as the slope reverses',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [false,true]){
    const {lead,partner,pose,spec,props,dispose}=setup(style,side,side===1?42:43,photo,photo)
    try{
      spec.propSide=opposite(side)
      for(const t of [touch,.317,trim,.434,.467,.486,floor,.52,stop,.59,.61]){
        pose(t)
        const tool=props.root.getObjectByName('Spirit level')!
        const mark=[style,side,photo,t].join(' ')
        for(const model of [lead,partner]){
          assert.ok(intersects(tool,model.head,-.0001,.0001),mark+' contact')
          assert.ok(!intersects(tool,model.head,.0001,.025),mark+' inset')
        }
        const slope=new Vector3(1,0,0).transformDirection(tool.matrixWorld).y
        if(t===touch)assert.ok(slope>.16,mark+' tall '+slope)
        if(t===stop)assert.ok(slope<-.14,mark+' short '+slope)
      }
    }finally{dispose()}
  }
}))

test('Throw, catch and rewind in either drawing order, with no prop in reduced motion',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const){
    const {pose,lead,partner,props,spec,dispose}=setup(style,side,side===1?44:41,true,true,7)
    const snapshot=()=>{
      const transforms:number[][]=[]
      props.root.traverseVisible(m=>{
        if(!(m instanceof Mesh))return
        assert.ok(m.matrixWorld.elements.every(Number.isFinite))
        transforms.push(m.matrixWorld.toArray())
      })
      return transforms
    }
    try{
      pose(stop)
      const initial=snapshot()
      assert.equal(initial.length,4)
      for(const t of [.115,.134,.139,.151,.16,.17,.196,.275,.523,.64,.664,.69,.7]){
        pose(t,true)
        const tool=props.root.getObjectByName('Spirit level')!
        if(t<=.139||t>=.69)assert.ok(Math.abs(clearance(tool,lead.handAnchor(side)))<.014)
        for(const model of [lead,partner])assert.ok(clearance(tool,model.head)>-.001,[style,side,t].join(' '))
      }
      for(const t of [0,.054,.725,.795,.975,1]){
        pose(t)
        assert.deepEqual(snapshot(),[])
      }
      pose(stop,true)
      assert.deepEqual(snapshot(),initial)
      spec.reduced=true
      pose(.5)
      assert.deepEqual(snapshot(),[])
    }finally{dispose()}
  }
}))
