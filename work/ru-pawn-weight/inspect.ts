import { Matrix4, Mesh, Raycaster, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import { createPosition } from '../chess'
import { sampleMove } from '../choreography'
import { gestureCue } from '../choreography/motion'
import { StageProps } from '../props'
Object.assign(globalThis,{document:{
  createElement:()=>({getContext:()=>({beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}})}),
  createElementNS:()=>({addEventListener(){},removeEventListener(){}}),
}})
const board=createPosition().board
const props=new StageProps(), ray=new Raycaster()
const pos=new Vector3(), frame=new Matrix4(), portrait=new Matrix4(), head=new Matrix4()
const cast=['court','festival','medieval','modern'] as const
for(const variant of (process.env.VARIANTS??'4,8').split(',').map(Number))for(const style of cast){
  const values=new Map<string,number>(), marks=new Map<string,string>()
  let now=''
  const metric=(key:string,x:number)=>{if(x>(values.get(key)??-Infinity)){values.set(key,x);marks.set(key,now)}}
  for(const sq of [12,51]){
    const piece=board[sq]!
    const actor=style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
    const human=actor instanceof Player
    for(const photo of [true,false]){
      actor.setPhoto(photo?'test':undefined)
      for(const seed of [42,43,322,1221]){
        const spec={role:'p',variant,seed,distance:2} as const
        for(const tilt of (process.env.TILTS??'.22,.76').split(',').map(Number))for(let i=1;i<96;i++){
          const mark=i/96,t=gestureCue(seed,mark)
          const pose=sampleMove(spec,t)
          const bearing=tilt<.4?0:Math.PI
          const reveal=Math.min(1,6*t,6*(1-t))
          actor.root.position.y=pose.lift
          actor.pose(pose,0,tilt,bearing,reveal*reveal*(3-2*reveal))
          actor.root.updateMatrixWorld(true)
          props.update(spec,t,actor,pose,style)
          props.root.updateMatrixWorld(true)
          const mount=(actor instanceof Carved?actor.mask:actor.head).children.at(-1)!
          if(photo)portrait.copy(mount.matrixWorld).invert()
          head.copy(actor.head.matrixWorld).invert()
          frame.copy(actor.head.parent!.matrixWorld).invert()
          const check=(o:Mesh,prop:boolean)=>{
            const pts=o.geometry.attributes.position
            now=[sq,seed,tilt,mark.toFixed(2),photo?'photo':'bare',prop?'prop':'hand'].join('/')
            let maxX=0,maxZ=0,radial=0,height=Infinity,base=Infinity,inPhoto=0,nearHead=Infinity
            for(let j=0;j<pts.count;j++){
              const point=pos.fromBufferAttribute(pts,j).applyMatrix4(o.matrixWorld)
              height=Math.min(height,point.y); maxX=Math.max(maxX,Math.abs(point.x)); maxZ=Math.max(maxZ,Math.abs(point.z))
              radial=Math.max(radial,point.x*point.x+point.z*point.z)
              if(photo){
                const {x,y,z}=point.applyMatrix4(portrait)
                const r=x*x+y*y
                if(r<=1.056**2&&z>=-.23&&z<=Math.max(.15*(1-r),r>.91?.03:0))inPhoto++
              }else{
                const {x,y,z}=point.applyMatrix4(head)
                nearHead=Math.min(nearHead,x*x+y*y+z*z)
                const q=point.applyMatrix4(actor.head.matrixWorld).applyMatrix4(frame)
                if(q.y<.147)base=Math.min(base,q.x*q.x+q.z*q.z)
              }
            }
            if(photo&&inPhoto>0){metric('photo',inPhoto);if(process.env.VERBOSE && seed===43 && sq===12)console.log(variant,style,now,inPhoto)}
            if(!photo){
              if(prop){metric('head',-Math.sqrt(nearHead)); metric('X',maxX);metric('Z',maxZ)}
              metric(prop?'radialProp':'radialHand',Math.sqrt(radial))
              metric('floor',-height)
              if(Number.isFinite(base))metric(prop?'baseProp':'baseHand',-Math.sqrt(base))
            }
          }
          props.root.traverseVisible(o=>{if(o instanceof Mesh)check(o,true)})
          for(const s of [-1,1] as const)check(actor.handAnchor(s),false)
          if(!photo && mark>.15 && mark<.76){
            const view=new Vector3(0,Math.sin(tilt/.63),Math.cos(tilt/.63))
            const mask=actor instanceof Carved?actor.mask:actor.head
            const eyeZ=actor instanceof Carved?.048:human?.14:.268
            for(const x of [-.052,.052]){
              const eye=mask.localToWorld(new Vector3(x,0,eyeZ))
              ray.ray.origin.copy(eye).addScaledVector(view,4)
              ray.ray.direction.copy(view).negate()
              ray.far=4
              if(ray.intersectObject(props.root).length)metric('eye',mark)
            }
          }
        }
      }
    }
    actor.dispose()
  }
  console.log(variant,style,[...values.entries()].map(([key,value])=>key+'='+value.toFixed(3)+' at '+marks.get(key)).join(', '))
}
props.dispose()
