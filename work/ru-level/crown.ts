import {Matrix4, Mesh, type Group} from 'three'
import {halfDepth} from './marks'

// Project the strip under the sole of the level. A turned helmet often
// touches the brass halfway along an edge of a crenellation.
export class Crown {
  private readonly matrix=new Matrix4()
  private vertices=new Float32Array(0)
  private readonly points:number[]=[]
  private length=0
  x=0
  y=0

  private point(x:number,y:number){
    this.points[this.length++]=x
    this.points[this.length++]=y
  }

  private edge(i:number,j:number){
    const v=this.vertices
    const a=v[i+2], b=v[j+2]
    if(a===b)return
    for(let z=-halfDepth;z<=halfDepth;z+=2*halfDepth){
      if((a<z)===(b<z))continue
      const t=(z-a)/(b-a)
      this.point(v[i]+t*(v[j]-v[i]),v[i+1]+t*(v[j+1]-v[i+1]))
    }
  }

  measure(head:Group,frame:Matrix4) {
    this.length=0
    const neck=head.matrixWorld.elements[13]
    head.traverseVisible(m=>{
      if(!(m instanceof Mesh))return
      const {attributes,index}=m.geometry
      const a=attributes.position.array
      const r=this.matrix.multiplyMatrices(frame,m.matrixWorld).elements
      if(this.vertices.length<a.length)this.vertices=new Float32Array(a.length)
      const v=this.vertices
      for(let i=0;i<a.length;i+=3){
        const x=a[i],y=a[i+1],z=a[i+2]
        v[i]=r[0]*x+r[4]*y+r[8]*z+r[12]
        v[i+1]=r[1]*x+r[5]*y+r[9]*z+r[13]
        v[i+2]=r[2]*x+r[6]*y+r[10]*z+r[14]
        if(v[i+1]>neck&&Math.abs(v[i+2])<=halfDepth)this.point(v[i],v[i+1])
      }
      const list=index?.array
      const length=list?.length??a.length/3
      for(let i=0;i<length;i+=3){
        const a=3*(list?list[i]:i), b=3*(list?list[i+1]:i+1), c=3*(list?list[i+2]:i+2)
        if(v[a+1]<neck&&v[b+1]<neck&&v[c+1]<neck)continue
        this.edge(a,b)
        this.edge(b,c)
        this.edge(c,a)
      }
    })
  }

  support(slope:number){
    this.y=-Infinity
    const p=this.points
    for(let i=0;i<this.length;i+=2){
      const h=p[i+1]-slope*p[i]
      if(h>this.y){
        this.x=p[i]
        this.y=h
      }
    }
    return this.y
  }
}

// Find the common upper tangent by joining the two highest points
// in the current tilted frame. Both touch the underside at convergence.
export function tangent(a:Crown,b:Crown) {
  let slope=0
  for(let i=0;i<6;i++){
    const difference=b.support(slope)-a.support(slope)
    if(Math.abs(difference)<.00001||b.x-a.x<.05)break
    slope+=difference/(b.x-a.x)
  }
  return {angle:Math.atan(slope),height:Math.max(a.support(slope),b.support(slope))}
}
