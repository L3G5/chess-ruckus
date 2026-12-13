import { Group, OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { Player } from '../../src/art/player'
import { lights } from '../../src/art/stage'
import { createPosition } from '../chess'
import { restPose } from '../choreography/model'

const renderer=new WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true})
renderer.setClearColor(0x444145)
const cast=createPosition('standard').board.filter(Boolean)
const stamp=document.createElement('canvas')
stamp.width=stamp.height=256
const ink=stamp.getContext('2d')
ink.fillStyle='#198988';ink.fillRect(0,0,256,256)
ink.lineWidth=3;ink.strokeStyle='#f6eae4'
for(const r of [125,111,75]){ink.beginPath();ink.arc(128,128,r,0,2*Math.PI);ink.stroke()}
ink.font='bold 65px sans-serif';ink.fillStyle='#f6eae4';ink.fillText('A',105,150)
const sample=stamp.toDataURL()
window.render=async({roles,angles,size=260,photo=false})=>{
  const scene=new Scene()
  const actors=[],loads=[]
  const columns=roles.length*angles.length,rows=roles==='p'?2:4
  const space=.57,h=roles.includes('k')?.846:.706
  const w=columns*space/2,t=rows*h/2
  renderer.setSize(columns*size,Math.round(rows*size*h/space))
  const camera=new OrthographicCamera(-w,w,t,-t,.01,15)
  camera.position.z=4
  lights(scene,false)
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const [yaw,pitch]=angles[i%angles.length].map(x=>x*Math.PI/180)
    const role=roles[Math.floor(i/angles.length)]
    const era=j>1?'modern':'medieval'
    const color=j%2?'b':'w'
    const piece=cast.filter(p=>p.role===role&&p.color===color)[role==='p'?3:0]
    const actor=new Player(piece,era,true)
    actors.push(actor)
    if(photo){
      actor.setPhoto(sample)
      const map=actor.photo.picture.material.map
      loads.push(new Promise(ok=>{const wait=()=>map.image?.width?ok():setTimeout(wait,15);wait()}))
    }
    actor.pose(restPose(),0,0)
    actor.head.rotation.set(0,0,0)
    for(const piece of actor.head.parent.children)piece.visible=piece===actor.head
    const node=new Group()
    node.add(actor.root)
    node.rotation.set(pitch,yaw,0)
    node.position.set((i+.5)*space-w,t-(j+.5)*h-(roles.includes('k')?.107:.078),0)
    actor.root.position.copy(actor.head.position).multiplyScalar(-actor.head.parent.scale.x)
    scene.add(node)
  }
  await Promise.all(loads)
  renderer.render(scene,camera)
  if(renderer.getContext().getError())throw Error('GL error')
  const src=renderer.domElement.toDataURL()
  for(const actor of actors)actor.dispose()
  return {src}
}
window.release=()=>{renderer.dispose();renderer.forceContextLoss()}
