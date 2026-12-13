import assert from 'node:assert/strict'
import {test} from 'node:test'
import {BoxGeometry,Mesh,MeshBasicMaterial,PerspectiveCamera,Plane,Raycaster,Scene,Vector2,Vector3,Vector4,
  type WebGLRenderer} from 'three'
import {boardY} from '../../src/art/table'
import {clipFrame,opening} from '../../src/art/scissors'

test('Every skipped rectangle falls inside the lid, including at a low angle and off center',()=>{
  const camera=new PerspectiveCamera(26,1,.1,70)
  const ray=new Raycaster()
  const plane=new Plane(new Vector3(0,1,0),.001-boardY)
  let state=472,used=0
  function draw(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  for(let i=0;i<2400;i++) {
    const close=i%2
    const yaw=draw()*Math.PI*2
    const elevation=close?.12+draw()*1.26:.506+draw()*.99
    const distance=close?7.8:21+draw()*13
    const target=close?new Vector3(draw()*7-3.5,.54,draw()*7-3.5):new Vector3()
    camera.position.set(Math.sin(yaw)*Math.cos(elevation),Math.sin(elevation),Math.cos(yaw)*Math.cos(elevation))
      .multiplyScalar(distance).add(target)
    camera.lookAt(target)
    camera.fov=close?10+draw()*32:16+draw()*25
    const width=350+Math.floor(draw()*1200),height=300+Math.floor(draw()*900)
    camera.setViewOffset(width,height,0,(draw()-.5)*height*.3,width,height)
    camera.updateMatrixWorld(true)
    const rect=opening(camera)
    if(!rect)continue
    used++
    assert.ok(rect.x1<=1&&rect.x0>=0&&rect.y1<=1&&rect.y0>=0)
    assert.ok((rect.x1-rect.x0)*(rect.y1-rect.y0)>=.22)
    for(const x of [rect.x0,rect.x1])for(const y of [rect.y0,rect.y1]){
      ray.setFromCamera(new Vector2(x*2-1,y*2-1),camera)
      const p=ray.ray.intersectPlane(plane,new Vector3())
      assert.ok(p&&Math.abs(p.x)<=3.970001&&Math.abs(p.z)<=3.970001)
      const z=p.project(camera).z
      assert.ok(z>=-1&&z<=1)
    }
  }
  assert.ok(used>600)
  camera.position.set(0,.04,0)
  assert.equal(opening(camera),undefined)
  camera.position.set(0,66,0)
  assert.equal(opening(camera),undefined)
})

test('Clipping handles subpixel display ratios, partial redraws and interrupted renderers',()=>{
  const camera=new PerspectiveCamera(26,1,.1,70)
  camera.position.set(0,16,12)
  camera.lookAt(0,0,0)
  camera.updateMatrixWorld(true)
  const base=new Vector4(3,4,5,6),bounds=base.clone()
  let enabled=false,offscreen=false
  const ratio=.37
  const r={
    domElement:{width:367,height:367},
    getPixelRatio:()=>ratio,
    getRenderTarget:()=>offscreen,
    getScissorTest:()=>enabled,
    setScissorTest:(state:boolean)=>{enabled=state},
    getScissor:(target:Vector4)=>target.copy(bounds),
    setScissor:(x:number|Vector4,y:number,w:number,h:number)=>
      typeof x==='number'?bounds.set(x,y,w,h):bounds.copy(x),
    renderBufferDirect:()=>{throw Error('interrupted')},
  } as unknown as WebGLRenderer
  const scene=new Scene(),material=new MeshBasicMaterial(),geometry=new BoxGeometry()
  const frame=new Mesh(geometry,material)
  const before=frame.onBeforeRender,after=frame.onAfterRender
  enabled=true
  assert.equal(clipFrame(r,frame,camera),undefined)
  enabled=false
  offscreen=true
  assert.equal(clipFrame(r,frame,camera),undefined)
  offscreen=false
  for(const abort of [true,false]){
    const restore=clipFrame(r,frame,camera)
    assert.ok(restore&&frame.visible)
    try {
      frame.onBeforeRender(r,scene,camera,geometry,material,null as never)
      assert.ok(enabled)
      for(const v of bounds.toArray())assert.ok(Math.abs(v*ratio-Math.round(v*ratio))<1e-6)
      if(!abort)assert.throws(()=>frame.onAfterRender(r,scene,camera,geometry,material,null as never),/interrupted/)
    }finally{restore()}
    assert.equal(enabled,false)
    assert.equal(frame.onBeforeRender,before)
    assert.equal(frame.onAfterRender,after)
    assert.ok(base.equals(bounds))
  }
  camera.fov=5
  camera.updateProjectionMatrix()
  const reset=clipFrame(r,frame,camera)
  assert.ok(reset&&!frame.visible)
  reset()
  assert.ok(frame.visible)
})
