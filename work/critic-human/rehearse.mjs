import {report} from './measure.mjs'

export async function rehearse(stage){
  const {renderer,camera,scene}=stage
  const gl=renderer.getContext()
  const angles=[]
  // Compare seat reversals using identical actors and the same idle pose.
  for(const degrees of [29,45,54,60,64,70,78,86]) {
    const pair=[]
    for(const trial of [false,true]){
      window.trial=trial
      let rim=0,eyes=0,brows=0
      for(const yaw of [0,Math.PI]){
        stage.orient(yaw,degrees*Math.PI/180)
        stage.arrange()
        scene.updateMatrixWorld(true)
        for(const actor of report(stage)){
          rim+=actor.cross
          if(actor.role==='p') {
            eyes+=actor.eyes
            brows+=actor.brows
          }
        }
      }
      pair.push({rim,eyes,brows})
    }
    angles.push([degrees,...pair])
  }
  stage.orient(0,64*Math.PI/180)
  const px=new Uint8Array(4)
  renderer.setSize(510,240,false)
  const render=[[],[]]
  for(let i=0;i<7;i++){
    for(const n of [0,1,1,0]){
      window.trial=n
      const t=performance.now()
      stage.arrange()
      renderer.render(scene,camera)
      gl.readPixels(255,120,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
      if(i)render[n].push(performance.now()-t)
    }
  }
  if(gl.getError())throw Error('Renderer error')
  const stats=render.map(a=>{
    const b=[...a].sort((x,y)=>x-y)
    return {median:(b[5]+b[6])/2,lo:b[2],hi:b[9]}
  })
  const {calls,triangles}=renderer.info.render
  stage.resize()
  delete window.trial
  return {angles,render:stats,raw:render,calls,triangles}
}
