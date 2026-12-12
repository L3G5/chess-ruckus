import { Group, OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { humanEyeY, type Era } from '../../src/art/humans'
import { Clay, part } from '../../src/art/sculpt'
import { Player } from '../../src/art/player'
import { lights } from '../../src/art/stage'
import type { Color, Role } from '../chess/types'
import { sampleReaction } from '../choreography/reactions'
import { restPose, type Reaction } from '../choreography/model'
import { portrait } from '../portraits'
import { wardrobe } from './index'

const query=new URLSearchParams(location.search)
const number=(name:string,value:number)=>Number(query.get(name)??value)
const scale=number('size',260)
const yaw=number('yaw',15)*Math.PI/180
const pitch=number('pitch',8)*Math.PI/180
const look=number('look',-Math.min(.8,pitch*.63))
const roles=(query.get('roles')??'prnbqk').split('') as Role[]
const nx=roles.length, ny=number('rows',2)
const stride=number('spacing',1)
const w=nx*stride/2, h=ny*.68
const scene=new Scene()
const canvas=document.querySelector('canvas')!
const renderer=new WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.setClearColor(0x484144,1)
renderer.setSize(Math.round(2*w*scale),Math.round(2*h*scale))
const camera=new OrthographicCamera(-w,w,h,-h,.1,16)
camera.position.z=6
lights(scene,false)
const roleTriangles:Record<string, number>={}
const start=performance.now()
for(let i=0;i<nx*ny;i++) {
  const j=Math.floor(i/nx)
  const role=roles[i%nx]
  const color=(query.get('color')??(j%2?'b':'w')) as Color
  const era=(query.get('era')??(j<2?'medieval':'modern')) as Era
  const feminine=!!number('female',+(role==='q'||role!=='k'&&role!=='r'&&role!=='n'&&role!=='b'&&j%2===1))
  const seed=(391623*(i+5)+73837)*541>>>0
  const person={piece:{role,color,id:String(i)},era,feminine,seed}
  const p=portrait(person)
  const wdr=wardrobe(person,p.skin)
  const rig=new Group(), whole=new Group()
  const pedestal=new Clay()
  pedestal.lathe(color==='w'?'#ffe9c7':'#251e21',[[0,0],[.288,0],[.32,.021],
    [.314,.091],[.277,.127],[.216,.155],[0,.155]])
  const action=query.get('act') as Reaction
  const pose=action?sampleReaction(action,role,seed,number('t',.33)+i*number('step',0)):restPose()
  wdr.gesture(pose)
  const group=new Group()
  group.add(wdr.hat,wdr.body)
  let n=0
  group.traverse(obj=>{ if('geometry' in obj) n+=(obj.geometry as import('three').BufferGeometry).index!.count/3 })
  roleTriangles[role]=n
  p.root.add(wdr.hat)
  p.express(pose.face,pose.blink)
  p.root.position.set(0,humanEyeY[role],.023)
  p.root.rotation.set(look+pose.headPitch,pose.headYaw,pose.headRoll,'YXZ')
  whole.add(p.root,wdr.body,part(pedestal.geometry()))
  whole.position.y=-.64
  if(query.has('player')) {
    const player=new Player({role,color,id:(color==='w'?'A:a1':'A:h8')},era)
    player.pose(pose,0,-look)
    whole.clear().add(player.root)
  }
  rig.add(whole)
  rig.rotation.set(pitch,yaw+i*number('spin',0),0)
  rig.position.set((i%nx+.5)*stride-w,h-(j+.5)*1.36,0)
  scene.add(rig)
}
console.log(JSON.stringify({elapsed:performance.now()-start,roleTriangles}))
renderer.render(scene,camera)
document.body.dataset.ready='yes'
