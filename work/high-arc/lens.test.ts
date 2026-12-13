import assert from 'node:assert/strict'
import test from 'node:test'
import {BoxGeometry, BufferAttribute, DynamicDrawUsage, Group, Mesh, PerspectiveCamera, Vector3} from 'three'
import {rehearse} from '../../src/library/lens'
import type {Stage} from '../../src/art/stage'

// A simple stage exercises the lens without needing a canvas or any artwork.
function fixture(drop:boolean,airborne=true){
  const camera=new PerspectiveCamera()
  const actor=new Mesh(new BoxGeometry(.55,1,.46))
  const prop=new Mesh(new BoxGeometry(.15,.1,.1))
  const vertices=prop.geometry.attributes.position
  assert.ok(vertices instanceof BufferAttribute)
  vertices.setUsage(DynamicDrawUsage)
  const initial=vertices.clone()
  const stage={
    camera,actors:[{model:{root:actor}}],props:{root:prop},street:{root:new Group()},ensemble:{root:new Group()},
    closeup(){camera.position.set(0,0,7.8);camera.updateMatrixWorld()},
  } as unknown as Stage
  let samples=0
  const pose=(time:number)=>{
    samples++
    actor.visible=prop.visible=!drop||time>0
    actor.position.y=drop?1.6*Math.max(0,1-(time/.6)**2):1.6*Math.sin(time*Math.PI)**2
    // Stretch the prop after its first pose has populated the geometry cache.
    prop.position.copy(actor.position)
    for(let i=0;i<vertices.count;i++){
      const x=initial.getX(i)
      vertices.setX(i,x>0?x+1.4*Math.sin(time*Math.PI)**4:x)
    }
    vertices.needsUpdate=true
  }
  const lens=rehearse(stage,new Vector3(),0,0,pose,false,false,false,airborne)!
  const count=samples
  actor.geometry.dispose()
  prop.geometry.dispose()
  return {lens,unchanged:()=>assert.equal(samples,count)}
}

test('A solo jump leaves room for travel, uses one aperture and retraces its path on seek',()=>{
  const {lens,unchanged}=fixture(false)
  const poses=Array.from({length:101},(_,i)=>lens(i/100,1.7))
  const first=poses[0],top=poses[50]
  assert.ok(top.focus.y>first.focus.y+.5&&top.focus.y<first.focus.y+1.6)
  assert.ok(first.height<fixture(false,false).lens(0,1.7).height)
  assert.equal(poses.at(-1)!.focus.y,first.focus.y)
  for(const [i,shot] of poses.entries()){
    assert.equal(shot.height,first.height)
    if(i)assert.ok(i<=50?shot.focus.y>=poses[i-1].focus.y:shot.focus.y<=poses[i-1].focus.y)
  }
  // The prop extends along X, so the portrait view must fit it end to end.
  assert.ok(lens(.5,.5).height>=2*Math.max(top.focus.x+.275,1.475-top.focus.x)/.5)
  assert.ok(lens(.5,.5,Math.PI/2,0).height<lens(.5,.5).height)
  assert.deepEqual(lens(.5,1.7),top)
  unchanged()
})

test('An invisible first drop frame opens high and settles once',()=>{
  const {lens,unchanged}=fixture(true)
  const levels=Array.from({length:101},(_,i)=>lens(i/100,1.7).focus.y)
  assert.ok(levels[0]>levels[100]+.5)
  assert.equal(levels[0],levels[1])
  assert.equal(levels[99],levels[100])
  assert.ok(levels.every((level,i)=>!i||level<=levels[i-1]))
  unchanged()
})
