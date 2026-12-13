import { Group, OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { Player } from '../../src/art/player'
import { lights } from '../../src/art/stage'
import { restPose, sampleReaction, sampleMove } from '../choreography'
const renderer=new WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true})
renderer.setClearColor(0x453e41,1)
window.render=({yaw=0,pitch=7,roles='pbrnqk',size=435,bare=false,female,action=false})=>{
  const cols=roles.length,rows=action?4:2
  const spacing=bare?.65:action?1.23:1,dy=bare?.68:action?1.2:1.36
  const width=cols*spacing/2,height=rows*dy/2
  renderer.setSize(Math.round(2*width*size),Math.round(2*height*size))
  const camera=new OrthographicCamera(-width,width,height,-height,.1,16)
  camera.position.z=7
  const scene=new Scene()
  lights(scene,false)
  const costs={},actors=[]
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const role=roles[i],color=j%2?'b':'w'
    const id=female===undefined?(role==='q'?'A:d1':role==='p'&&j===0?'A:b2':'A:e1'):female?'A:b2':'A:e1'
    const model=new Player({role,color,id},'modern',true)
    const pose=action?(j<2?sampleReaction('cheer',role,421,.42):sampleMove({role,distance:3,variant:0,seed:3},j===2?.19:.6)):restPose()
    model.pose(pose,0,pitch*Math.PI/180)
    const body=model.dress.body
    if(bare){
      model.head.visible=false
      body.children.slice(1).forEach(p=>p.visible=false)
      model.shell.children.slice(0,3).forEach(p=>p.visible=false)
    }
    const rig=new Group()
    rig.add(model.root)
    rig.rotation.set(pitch*Math.PI/180,yaw*Math.PI/180,0)
    const center=bare?(role==='p'?.32:role==='k'?.456:.412):.65
    model.root.position.y=-center
    rig.position.set((i+.5)*spacing-width,height-(j+.5)*dy,0)
    scene.add(rig)
    actors.push(model)
    costs[role]=body.children[0].geometry.index.count/3
  }
  renderer.render(scene,camera)
  const {calls,triangles}=renderer.info.render
  const src=renderer.domElement.toDataURL()
  actors.forEach(m=>m.dispose())
  return {src,calls,triangles,costs}
}
