import { Float32BufferAttribute, MathUtils, type Mesh, Vector3 } from 'three'
import type { Fit } from '../wardrobe/cut'
import type { Side } from '../choreography/model'

// Let each side of the coat follow its shoulder. Keep the neck, waist and
// centre fastening still. The two weights belong to this actor, while the
// cut of the jacket is shared by everyone in the same fitted costume.
export function shoulders(mesh:Mesh,f:Fit){
  const g=mesh.geometry
  const range=f.guard?.013:f.modern?.026:.022
  const dx=f.guard?.001:.004,dy=range,dz=.78*range
  if(!g.morphAttributes.position){
    const p=g.attributes.position
    const left=new Float32Array(3*p.count),right=left.slice()
    const normalL=left.slice(),normalR=left.slice()
    const n=g.attributes.normal
    const x0=.081,x1=f.reach,y0=f.shoulder-.24,y1=f.shoulder-.015
    const smooth=MathUtils.smoothstep
    const slope=(x:number,a:number,b:number)=>{
      const t=(x-a)/(b-a)
      return t<=0||t>=1?0:6*t*(1-t)/(b-a)
    }
    for(let i=0;i<p.count;i++){
      const x=Math.abs(p.getX(i)),y=p.getY(i),side=p.getX(i)<0?-1:1
      const u=smooth(x,x0,x1),v=smooth(y,y0,y1),w=u*v
      if(!w)continue
      const target=side<0?left:right,j=i*3
      target[j]=side*w*dx
      target[j+1]=w*dy
      target[j+2]=w*dz
      // Transform the normal at full lift by the inverse transpose of
      // the local cloth gradient. Interpolate that small correction.
      const du=side*v*slope(x,x0,x1),dv=u*slope(y,y0,y1)
      const projection=(side*dx*n.getX(i)+dy*n.getY(i)+dz*n.getZ(i))/(1+side*dx*du+dy*dv)
      const normal=side<0?normalL:normalR
      normal[j]=-projection*du
      normal[j+1]=-projection*dv
    }
    g.morphTargetsRelative=true
    g.morphAttributes.position=[left,right].map(a=>new Float32BufferAttribute(a,3))
    g.morphAttributes.normal=[normalL,normalR].map(a=>new Float32BufferAttribute(a,3))
    mesh.updateMorphTargets()
  }
  const point=new Vector3()
  return (side:Side,palm:Vector3,relax:number)=>{
    const high=MathUtils.smoothstep(palm.y,f.shoulder-.082,f.shoulder+.315)
    const reach=MathUtils.smoothstep(palm.z,.119,.369)
    const across=MathUtils.smoothstep(-palm.x*side,-.26,.14)
    const weight=(1-relax)*(high+(1-high)*reach*(.26+.51*across))
    mesh.morphTargetInfluences![side===-1?0:1]=weight
    return point.set(side*(f.reach+dx*weight),f.shoulder+weight*dy,dz*weight)
  }
}
