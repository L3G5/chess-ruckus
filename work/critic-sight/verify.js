import {Color,Mesh,MeshBasicMaterial,Scene,WebGLRenderTarget} from 'three'
import {measure} from './masks.js'

export function verify(){
  const {piece,captured}=game.main.motion.turn.result
  const subjects=[stage.actors.get(piece.id),stage.actors.get(captured.id)]
  const m=measure(160)
  const {width,height,renderer,camera}=stage
  const h=448,w=Math.round(width*h/height)
  const target=new WebGLRenderTarget(w,h,{samples:0})
  const scene=new Scene()
  const mat=new Map()
  function add(root,id){
    root.traverseVisible(part=>{
      if(!part.isMesh)return
      const key=id*4+part.material.side
      if(!mat.has(key))mat.set(key,new MeshBasicMaterial({color:new Color(id/255,0,0),toneMapped:false,side:part.material.side}))
      const mesh=new Mesh(part.geometry,mat.get(key))
      mesh.matrix.copy(part.matrixWorld)
      mesh.matrixAutoUpdate=false
      if(part.morphTargetInfluences)mesh.morphTargetInfluences=[...part.morphTargetInfluences]
      scene.add(mesh)
    })
  }
  const pixel=new Uint8Array(w*h*4)
  function count(){
    renderer.render(scene,camera)
    renderer.readRenderTargetPixels(target,0,0,w,h,pixel)
    const out=[0,0,0]
    for(let j=0;j<pixel.length;j+=4)
      if(pixel[j]>=1&&pixel[j]<=3)out[pixel[j]-1]++
    return out
  }
  let before,after
  const previous=renderer.getRenderTarget()
  try{
    add(subjects[0].model.root,1)
    add(subjects[1].model.root,2)
    add(stage.props.root,3)
    renderer.setRenderTarget(target)
    before=count()
    for(const actor of stage.actors.values())if(!subjects.includes(actor))add(actor.model.root,4)
    after=count()
  }finally{
    renderer.setRenderTarget(previous)
    target.dispose()
    for(const material of mat.values())material.dispose()
  }
  return [0,4,8].map((k,i)=>({cpuBefore:m.alone[k],cpuLoss:m.alone[k]?m.lost[k]/m.alone[k]:null,
    glBefore:before[i],glLoss:before[i]?1-after[i]/before[i]:null}))
}
