import {Vector3,type Mesh} from 'three'

// Signed gaps in the local coordinates of the moving props. Test sampled
// points on each glove against the rod, saucer and handle primitives.
const point=new Vector3()
export function gap(part:Mesh,glove:Mesh){
  const toPart=part.matrixWorld.clone().invert().multiply(glove.matrixWorld)
  const positions=glove.geometry.getAttribute('position')
  let best=Infinity
  for(let i=0;i<positions.count;i++){
    const {x,y,z}=point.fromBufferAttribute(positions,i).applyMatrix4(toPart)
    const outside=(x:number,r:number)=>Math.max(0,Math.abs(x)-r)
    const d=part.name.endsWith(' grip')?
      Math.hypot(x*part.scale.x,outside(y,.5)*part.scale.y,z*part.scale.z)-.024:
      part.name==='Beware of dog'?Math.hypot(x,outside(y+.043,.152),z+.017)-.021:
      part.name==='Rubber ball'?Math.hypot(x,y,z)-.099:
      part.name==='Street map'?Math.hypot(outside(x,.168),outside(y,.124),z)-.01:
      part.name==='Rear handle'?Math.hypot(x,outside(y+.018,.091),z+.111)-.018:
      part.name==='Wet brush'?Math.hypot(x,outside(y,.092),z)-.02:
      part.name==='Saucer'?Math.max(Math.hypot(x,z)-.11,-y):
      part.name==='Red comb'?Math.hypot(outside(x,.115),y,z)-.018:
      Math.hypot(outside(x,.217),y,z)-.042
    best=Math.min(best,d)
  }
  return Math.round(best*1000)
}
