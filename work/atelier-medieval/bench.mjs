import { Group, OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { Player } from '../../src/art/player.ts'
import { lights } from '../../src/art/stage.ts'
import { createPosition } from '../chess/index.ts'
import { restPose, sampleReaction, sampleMove } from '../choreography/index.ts'

const renderer=new WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.setClearColor(0x4a4442,1)
window.show=({roles='prnbqk', rows=['w','b'], size=354, spacing=.94, height=1.43, centre=.623,
    hide=false, pose='rest', time=.43, angle=.13, pitch=.11, female, compare=false, tilt, shots})=>{
  const scene=new Scene()
  // Leave room for the hats before cropping the shoulders for inspection.
  const divide=centre<.54?Math.max(1.45,height)/height:1
  height*=divide
  const w=roles.length*spacing*.5,h=rows.length*height*.5
  renderer.setSize(Math.round(w*size*2),Math.round(h*size*2))
  const camera=new OrthographicCamera(-w,w,h,-h,.1,16)
  camera.position.z=6
  lights(scene,false)
  const cast=createPosition().board.filter(Boolean)
  const stats={}
  for(const [j,color] of rows.entries())for(const [i,role] of [...roles].entries()){
    const piece=cast.find(p=>p.role===role&&p.color===color)
    const shot=shots?.[j]??{}
    window.reference=compare&&j%2===0
    window.female=shot.female??female
    const actor=new Player(piece,'medieval',true)
    const beat=shot.pose??pose, t=shot.time??time
    const cue=beat==='rest'?restPose():beat==='move'?sampleMove({role,distance:3,seed:32,variant:1},t):sampleReaction(beat,role,42,t)
    actor.pose(cue,0,tilt??Math.min(.63,pitch*.73))
    const root=new Group(), figure=new Group()
    figure.add(actor.root)
    figure.position.y=-centre
    root.add(figure)
    root.position.set((i+.5)*spacing-w,h-(j+.5)*height,0)
    root.rotation.set(shot.pitch??pitch,shot.angle??angle,0)
    const body=actor.dress.body.children
    if(hide)for(const id of [1,2,3,4,5,6])if(hide==='all'||id!==1&&id!==4)body[id].visible=false
    if(hide==='all')actor.head.visible=false
    scene.add(root)
    const {geometry:g}=body[0]
    stats[j+'-'+role]=[g.attributes.position.count,g.index.count/3]
  }
  renderer.render(scene,camera)
  if(renderer.getContext().getError())throw Error('WebGL error')
  const strip=renderer.domElement, canvas=document.createElement('canvas')
  canvas.width=strip.width
  canvas.height=Math.round(strip.height/divide)
  const ctx=canvas.getContext('2d')
  const dy=canvas.height/rows.length
  for(let i=0;i<rows.length;i++){
    const srcY=strip.height*(i+.5)/rows.length-dy*.5
    ctx.drawImage(strip,0,srcY,strip.width,dy,0,i*dy,canvas.width,dy)
  }
  window.proof=canvas
  return stats
}
