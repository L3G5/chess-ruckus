import {BufferAttribute,BufferGeometry,Color,DynamicDrawUsage,Vector3,type Group} from 'three'
import {part} from '../../src/art/sculpt'
import {TAU} from '../choreography/motion'

// Bend the braid in the plane of both grips and the swinging loop.
// Keep the outline round when seen edge-on. The two ends are tucked
// inside wooden toggles so the hollow ends should never be visible.
export function braid(root:Group,name:string,turns=5){
  const steps=32,n=8,count=(steps+1)*n
  const geometry=new BufferGeometry()
  const positions=new BufferAttribute(new Float32Array(3*count),3).setUsage(DynamicDrawUsage)
  const normals=new BufferAttribute(new Float32Array(3*count),3).setUsage(DynamicDrawUsage)
  const color=new BufferAttribute(new Float32Array(3*count),3)
  geometry.setAttribute('position',positions)
  geometry.setAttribute('normal',normals)
  geometry.setAttribute('color',color)
  const indices:number[]=[]
  const thread=new Color('#ff235c'),binding=new Color('#ffc03c')
  for(let i=0;i<=steps;i++){
    for(let j=0;j<n;j++){
      const k=i*n+j,l=i*n+(j+1)%n
      const dye=((j/n+i*turns/steps)%1)<.24?binding:thread
      color.setXYZ(k,dye.r,dye.g,dye.b)
      if(i<steps)indices.push(k,l,k+n,k+n,l,l+n)
    }
  }
  geometry.setIndex(indices)
  const cord=part(geometry)
  cord.name=name
  root.add(cord)
  const span=new Vector3(),center=new Vector3(),radial=new Vector3(),axis=new Vector3()
  const tangent=new Vector3(),u=new Vector3(),v=new Vector3(),normal=new Vector3()
  return (left:Vector3,right:Vector3,reach:Vector3,radius:number)=>{
    cord.visible=radius>.0002
    if(!cord.visible)return
    span.subVectors(right,left)
    axis.copy(span).normalize()
    radial.copy(reach).addScaledVector(axis,-axis.dot(reach)*.79)
    u.crossVectors(span,radial).normalize()
    for(let i=0;i<=steps;i++){
      const angle=i*Math.PI/steps,x=Math.cos(angle),y=Math.sin(angle)
      center.copy(left).addScaledVector(span,.5-.5*x).addScaledVector(radial,y)
      tangent.copy(span).multiplyScalar(.5*y).addScaledVector(radial,x).normalize()
      v.crossVectors(tangent,u)
      for(let j=0;j<n;j++){
        normal.copy(u).multiplyScalar(Math.cos(TAU*j/n)).addScaledVector(v,Math.sin(TAU*j/n))
        const k=i*n+j
        normals.setXYZ(k,normal.x,normal.y,normal.z)
        positions.setXYZ(k,center.x+radius*normal.x,center.y+radius*normal.y,center.z+radius*normal.z)
      }
    }
    positions.needsUpdate=normals.needsUpdate=true
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
  }
}
