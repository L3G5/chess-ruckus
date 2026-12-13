import {appearance} from '../../src/art/player.ts'
import {wardrobe as before} from './.cache/reference/work/wardrobe/index.ts'
import {wardrobe as after} from './.cache/final/work/wardrobe/index.ts'

// Submit the same board with each set of meshes. Both use the game's own
// materials, shadows and camera. Read back one pixel to wait for the GPU.
export function rehearse(stage,style){
  const {renderer,camera,scene}=stage
  const gl=renderer.getContext()
  const swaps=[]
  for(const {model} of stage.actors.values()){
    const person=appearance(model.piece,style)
    const pair=[before(person,model.face.skin),after(person,model.face.skin)]
    for(const i of [0,1,2,4,5]){
      const mesh=model.dress.body.children[i]
      swaps.push({mesh,original:mesh.geometry,choices:pair.map(w=>w.body.children[i].geometry)})
    }
  }
  const px=new Uint8Array(4)
  renderer.setSize(510,240,false)
  const raw=[[],[]],counts=[[],[]]
  for(let i=0;i<=6;i++)for(const n of [0,1,1,0]){
    for(const s of swaps)s.mesh.geometry=s.choices[n]
    const t=performance.now()
    stage.arrange()
    renderer.render(scene,camera)
    gl.readPixels(255,120,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
    if(i)raw[n].push(performance.now()-t)
    const {calls,triangles}=renderer.info.render
    counts[n]=[calls,triangles]
  }
  if(gl.getError())throw Error('Renderer error')
  const stats=raw.map(a=>{
    const b=[...a].sort((x,y)=>x-y)
    return {median:(b[5]+b[6])/2,lo:b[2],hi:b[9]}
  })
  for(const s of swaps)s.mesh.geometry=s.original
  stage.resize()
  return {stats,raw,counts}
}
