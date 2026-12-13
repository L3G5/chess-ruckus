import {Mesh,Triangle,Vector3} from 'three'

// Measure the closest knuckle to the surface of the handle or rail.
// Comparing only the two anchors would miss a gap in the sculpture.
export function gripGap(hand:Mesh,prop:Mesh,player:boolean){
  const vertices=hand.geometry.attributes.position
  const stock=prop.geometry.attributes.position
  const index=prop.geometry.index!
  const local=prop.matrixWorld.clone().invert().multiply(hand.matrixWorld)
  const v=new Vector3(),q=new Vector3(),triangle=new Triangle()
  let closest=1
  for(let i=0;i<vertices.count;i+=3){
    v.fromBufferAttribute(vertices,i).applyMatrix4(local)
    if(player?v.x<.58:v.x>.07)continue
    for(let j=0;j<index.count;j+=3){
      triangle.a.fromBufferAttribute(stock,index.getX(j))
      if(player?triangle.a.x<.57:triangle.a.x>.08)continue
      triangle.b.fromBufferAttribute(stock,index.getX(j+1))
      triangle.c.fromBufferAttribute(stock,index.getX(j+2))
      if(!triangle.getArea())continue
      triangle.closestPointToPoint(v,q)
      closest=Math.min(closest,q.distanceToSquared(v))
      if(closest<.000025)return Math.sqrt(closest)
    }
  }
  return Math.sqrt(closest)
}
