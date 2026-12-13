import {Vector3,type Mesh} from 'three'

// Find the nearest glove vertex to the grip in its own frame. A
// positive result means a gap, measured in the units of the grip.
function nearest(thing:Mesh,basis:Mesh,distance:(p:Vector3)=>number){
  const local=basis.matrixWorld.clone().invert().multiply(thing.matrixWorld)
  const points=thing.geometry.getAttribute('position')
  const point=new Vector3()
  let gap=Infinity
  for(let j=0;j<points.count;j++){
    point.fromBufferAttribute(points,j).applyMatrix4(local)
    gap=Math.min(gap,distance(point))
  }
  return gap
}

export const grips={
  'T-perch':[-.032,.144,.018],
  'Enamel grip':[-.043,.065,.022],
  'Yarn reel':[-.015,.169,.026],
  'Dental mirror':[-.051,.165,.022],
  'Bench grip':[-.164,-.011,.024],
} as const

export function heldBy(grip:Mesh,glove:Mesh){
  const [lo,hi,r]=grips[grip.name as keyof typeof grips]
  return nearest(glove,grip,({x,y,z})=>{
    if(grip.name==='Yarn reel')[y,z]=[z,y]
    return Math.hypot(x,z,Math.max(0,lo-y,y-hi))-r
  })
}

export const distanceToWool=(paw:Mesh,ball:Mesh)=>nearest(paw,ball,p=>p.length()-.103)
