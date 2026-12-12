import { OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { Puppet } from '../../src/art/puppet'
import { restPose, type Face } from '../choreography/model'
import { lights } from '../../src/art/stage'
import type {Role,Color} from '../chess/types'

const roles:Role[]=['p','n','b','r','q','k']
const canvas=document.querySelector('canvas')!
const renderer=new WebGLRenderer({alpha:true, antialias:true,canvas,preserveDrawingBuffer:true})
const studio=new Scene()
lights(studio,false)
const camera=new OrthographicCamera(-.6,.6,.6,-.6,.1,18)

function actor(role:Role,color:Color,face:Face, look:number) {
  const p=new Puppet({role,color,id:'A:e2'})
  const pose=restPose()
  pose.face=face
  p.pose(pose,0,look)
  studio.add(p.root)
  return p
}

function audition() {
  renderer.setSize(1440,660)
  Object.assign(camera,{left:-3.6,right:3.6,top:1.65,bottom:-1.65})
  camera.position.set(0,5.2,8)
  camera.lookAt(0,0,0)
  camera.updateProjectionMatrix()
  for(const color of ['b','w'] as const) for(let i=0;i<6;i++) {
    const p=actor(roles[i],color,'neutral',.285)
    p.root.position.set(-3+i*1.2,color==='b'?.18:-1.68,0)
  }
  renderer.render(studio,camera)
}
audition()
