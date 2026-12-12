import { Group, OrthographicCamera, Scene, WebGLRenderer } from 'three'
import type { Role } from '../chess/types'
import type { Face } from '../choreography/model'
import type { Era } from '../../src/art/humans'
import { lights } from '../../src/art/stage'
import { portrait } from './index'
import { Player } from '../../src/art/player'
import { restPose } from '../choreography/model'

const query=new URLSearchParams(location.search)
const num=(k:string,d:number) => query.has(k)?Number(query.get(k)):d
const roles:Role[]=['p','n','r','b','k','q']
const expressions:Face[]=['neutral','smile','smug','angry','scared','shock','sad','oops','kiss']
const cols=num('cols',6), rows=num('rows',3)
const cast=query.has('cast')
const spacing=cast?.612:.465, px=num('size',235)
const world=new Scene(), canvas=document.querySelector('canvas')!
const renderer=new WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.setSize(px*cols,px*rows)
const w=cols*spacing/2,h=rows*spacing/2
const camera=new OrthographicCamera(-w,w,h,-h,.1,18)
const elevation=num('angle',0)*Math.PI/180
camera.position.set(0,6*Math.sin(elevation),6*Math.cos(elevation))
camera.lookAt(0,0,0)
lights(world,false)

const start=performance.now()
for(let row=0; row<rows;row++) {
  for(let col=0;col<cols;col++) {
    const i=row*cols+col
    const role=(query.get('role') || (cast?('rnbqkbnrpppppppp'[i%16]):roles[col%roles.length])) as Role
    const era=(query.get('era') || (row===0?'medieval':'modern')) as Era
    const feminine=!!num('female',Number(role==='q' || (role!=='k'&&((row===1)!==(col%2===0)))))
    const seed=num('seed',(391623*(i+5)+73837)*541>>>0)
    const group=new Group()
    const pose=restPose()
    pose.face=(query.get('face') || expressions[num('action',0)*i%expressions.length]) as Face
    pose.blink=num('blink',0)
    if(cast) {
      const id='A:'+'abcdefgh'[i%8]+(i<16?i<8?'1':'2':i<24?'8':'7')
      const p=new Player({role,id,color:i<16?'w':'b'},era)
      p.pose(pose,0,elevation*.63)
      p.head.position.y=-.04
      group.add(p.head)
    } else {
      const p=portrait({piece:{role,color:'w',id:String(i)},era,feminine,seed})
      p.express(pose.face,pose.blink)
      group.add(p.root)
    }
    group.position.set((col+.5)*spacing-w,h-(row+.5)*spacing,0).applyQuaternion(camera.quaternion)
    group.rotation.y=(num('yaw',0)+num('spin',0)*i)*Math.PI/180
    group.rotation.x=num('pitch',0)*Math.PI/180
    world.add(group)
  }
}

const elapsed=performance.now()-start
renderer.render(world,camera)
console.log(JSON.stringify({elapsed, ...renderer.info.render}))
document.body.dataset.done='yes'
