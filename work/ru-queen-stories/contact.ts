import {Vector3,type Mesh} from 'three'

const point=new Vector3()
const out=(x:number,width:number)=>Math.max(0,Math.abs(x)-width)

// Sample the actual glove in prop space. Positive gaps are daylight.
// The pillow's nonrectangular seam is inverted by fixed point iteration.
function distance(part:Mesh,{x,y,z}:Vector3){
  switch(part.name){
    case 'Blue cushion':{
      let u=x/.164,v=z/.126
      for(let j=0;j<5;j++){
        u=x/(.164+.026*Math.min(1,v*v))
        v=z/(.126+.023*Math.min(1,u*u))
      }
      const depth=Math.sqrt(Math.max(0,1-u*u)*Math.max(0,1-v*v))*(.083-.028*Math.exp(-19*(u*u+v*v)))
      const gap=(Math.abs(y)-depth)*part.scale.y
      return Math.max(out(u,1)*.164,out(v,1)*.126,gap)
    }
    case 'Pull tab':return Math.min(Math.hypot(out(x,.0295),out(y,.062),out(z,.0125)),
      Math.hypot(x,y)-.019+out(z+.026,.026))
    case 'Envelope':return Math.hypot(out(x,.155),out(y,.096),out(z,.0095))
    case 'Mask handle':return Math.hypot(x,z,out(y,.5)*part.scale.y)-.016
    case 'Fan pivot':return Math.hypot(x,y,z-.007)-.023
    default:throw Error(part.name)
  }
}

export function contact(part:Mesh,glove:Mesh){
  const toPart=part.matrixWorld.clone().invert().multiply(glove.matrixWorld)
  const p=glove.geometry.attributes.position
  let gap=Infinity
  for(let i=0;i<p.count;i++){
    point.fromBufferAttribute(p,i).applyMatrix4(toPart)
    gap=Math.min(gap,distance(part,point))
  }
  return gap
}
