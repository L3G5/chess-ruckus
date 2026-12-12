/** Offline camera estimates for broadside library captures, including both costumes and props.
 * Given current placement, report conservative aperture using the nearest visible depth. */
import { Mesh, type Object3D } from 'three'
import { interludes } from '../ru-captures'
import { Rehearsal, specFor } from './rehearse'
const pen={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>pen})}})

const distance = 7.8, tilt = .348
const sine=Math.sin(tilt),cosine=Math.cos(tilt)
const frames = Number(process.env.FRAMES ?? 70)
const stage = new Rehearsal()
console.log('id  center  height  pad    peak and time')
for(const id of Object.keys(interludes)){
  let min=Infinity,max=-Infinity,near=0,padding=0,peak=''
  for(const style of ['festival','court','medieval','modern'] as const)for(const seed of [42,43]){
    const spec=specFor(id,seed)
    if(spec.role==='b')spec.distance*=2
    if(spec.role==='r'||spec.role==='q')spec.distance=3
    for(let i=0;i<=frames;++i){
      const t=i/frames
      const {mover,victim}=stage.pose(spec,t,style)
      const span=Math.abs(mover.root.position.x)
      const pivot=mover.root.position.x/2
      let extent=0,highest=-Infinity,lowest=Infinity,front=-Infinity
      function collect(root:Object3D){
        root.traverseVisible(mesh=>{
          if(!(mesh instanceof Mesh))return
          const e=mesh.matrixWorld.elements
          const data=mesh.geometry.attributes.position.array
          for(let j=0;j<data.length;j+=3){
            const a=data[j],b=data[j+1],c=data[j+2]
            const x=e[0]*a+e[4]*b+e[8]*c+e[12]-pivot
            const y=e[1]*a+e[5]*b+e[9]*c+e[13]
            const z=e[2]*a+e[6]*b+e[10]*c+e[14]
            const depth=z*cosine+y*sine
            const plane=y*cosine-z*sine
            front=Math.max(front,depth)
            extent=Math.max(extent,Math.abs(x))
            highest=Math.max(highest,plane)
            lowest=Math.min(lowest,plane)
          }
        })
      }
      collect(mover.root)
      collect(victim.root)
      collect(stage.props.root)
      if(highest>max) peak=[style,seed,t.toFixed(3)].join(' ')
      min=Math.min(min,lowest)
      max=Math.max(max,highest)
      near=Math.max(near,front)
      padding=Math.max(padding,2*extent*distance/(distance-front)-span)
    }
  }
  const center=(min+max)/2/cosine
  const height=(max-min)*distance/(distance-near+sine*center)
  console.log(id,' ',center.toFixed(2),'  ',(height+.14).toFixed(2),' ',(padding+.11).toFixed(2),' ',peak)
}
stage.dispose()
