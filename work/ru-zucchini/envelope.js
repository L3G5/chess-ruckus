import {Box3,Matrix4,Triangle,Vector3} from 'three'

// Each small triangle gets a sphere that contains all three vertices. Radius
// is in local coordinates, so the proof also covers nonuniform torso scales.
const profiles=new WeakMap()
const v=()=>new Vector3()
export function shell(g){
  if(profiles.has(g))return profiles.get(g)
  const spheres=Array.from({length:15},(_,i)=>({p:v().set(-.204+i*.03,0,0),r:0}))
  spheres.push({p:v().set(.28,0,0),r:0},{p:v().set(.349,.052,0),r:0})
  const include=(a,b,c)=>{
    const ab=a.distanceToSquared(b),ac=a.distanceToSquared(c),bc=b.distanceToSquared(c)
    if(Math.max(ab,ac,bc)>.032**2){
      if(ab>=ac&&ab>=bc){
        const m=a.clone().lerp(b,.5)
        include(a,m,c)
        include(m,b,c)
      }else if(ac>=bc){
        const m=a.clone().lerp(c,.5)
        include(a,b,m)
        include(m,b,c)
      }else{
        const m=b.clone().lerp(c,.5)
        include(a,b,m)
        include(a,m,c)
      }
      return
    }
    const x=(a.x+b.x+c.x)/3,y=(a.y+b.y+c.y)/3
    const s=x>.332||x>.307&&y>.027?spheres.at(-1):x>.279?spheres.at(-2):spheres[Math.max(0,Math.min(14,Math.round((x+.204)/.03)))]
    s.r=Math.max(s.r,a.distanceTo(s.p),b.distanceTo(s.p),c.distanceTo(s.p))
  }
  const pos=g.attributes.position,index=g.index
  const vert=i=>v().fromBufferAttribute(pos,index?index.getX(i):i)
  for(let i=0;i<(index?.count??pos.count);i+=3)include(vert(i),vert(i+1),vert(i+2))
  const live=spheres.filter(s=>s.r>0)
  profiles.set(g,live)
  return live
}
const box=new Box3(),trans=new Matrix4(),inverse=new Matrix4()
const pt=v(),triangle=new Triangle()
let buffer=new Float64Array(32768)
function bounds(x,y,z,X,Y,Z,c){
  return Math.max(0,x-c.x,c.x-X)**2+Math.max(0,y-c.y,c.y-Y)**2+Math.max(0,z-c.z,c.z-Z)**2
}
// Positive gap means the two meshes are separate. Negative gap is a flag
// for closer inspection. The spheres extend slightly outside the stripes.
export function clearance(fruit,actors,limit=.08){
  let gap=limit,name=null,anchor=false,point
  const spheres=shell(fruit.geometry)
  const axes=fruit.matrixWorld.elements
  const span=i=>Math.hypot(axes[i],axes[i+1],axes[i+2])
  const minScale=Math.min(span(0),span(4),span(8))
  if(!(minScale>.001))return {gap}
  inverse.copy(fruit.matrixWorld).invert()
  let best=limit/minScale
  const skin=new Box3()
  for(const s of spheres){
    skin.expandByPoint(s.p.clone().addScalar(s.r))
    skin.expandByPoint(s.p.clone().addScalar(-s.r))
  }
  skin.expandByScalar(best)
  for(const [tag,actor] of actors){
    actor.traverseVisible(m=>{
      if(!m.isMesh)return
      const g=m.geometry
      if(!g.boundingBox)g.computeBoundingBox()
      trans.multiplyMatrices(inverse,m.matrixWorld)
      box.copy(g.boundingBox).applyMatrix4(trans)
      if(!skin.intersectsBox(box))return
      const pos=g.attributes.position,index=g.index?.array
      if(buffer.length<3*pos.count)buffer=new Float64Array(3*pos.count)
      for(let i=0;i<pos.count;i++)pt.fromBufferAttribute(pos,i).applyMatrix4(trans).toArray(buffer,i*3)
      const n=index?.length??pos.count
      for(let i=0;i<n;i+=3){
        const a=(index?index[i]:i)*3,b=(index?index[i+1]:i+1)*3,c=(index?index[i+2]:i+2)*3
        const x=Math.min(buffer[a],buffer[b],buffer[c]),X=Math.max(buffer[a],buffer[b],buffer[c])
        const y=Math.min(buffer[a+1],buffer[b+1],buffer[c+1]),Y=Math.max(buffer[a+1],buffer[b+1],buffer[c+1])
        const z=Math.min(buffer[a+2],buffer[b+2],buffer[c+2]),Z=Math.max(buffer[a+2],buffer[b+2],buffer[c+2])
        if(x>skin.max.x||X<skin.min.x||y>skin.max.y||Y<skin.min.y||z>skin.max.z||Z<skin.min.z)continue
        for(let j=0;j<spheres.length;j++){
          const s=spheres[j],r=s.r+best
          if(r<=0||bounds(x,y,z,X,Y,Z,s.p)>r*r)continue
          triangle.a.fromArray(buffer,a)
          triangle.b.fromArray(buffer,b)
          triangle.c.fromArray(buffer,c)
          triangle.closestPointToPoint(s.p,pt)
          const d=pt.distanceTo(s.p)-s.r
          if(d<best){
            name=tag
            point=pt.toArray().map(n=>+n.toFixed(3))
            best=d
            gap=d*minScale
            anchor=Math.abs(pt.x)<.30&&Math.hypot(pt.y,pt.z)<.06
          }
        }
      }
    })
  }
  return {gap:+gap.toFixed(4),name,anchor,point}
}

// Count glove vertices inside the lathed body. Shrink the radial profile
// slightly to stay inside the 24-sided polygons between consecutive edges.
const outline=[[0,-.323],[.077,-.313],[.114,-.257],[.129,-.188],[.114,.045],[.103,.198],[.077,.278],[.04,.322],[0,.33]]
export function grip(fruit,hand){
  const local=fruit.matrixWorld.clone().invert().multiply(hand.matrixWorld)
  const pos=hand.geometry.attributes.position
  let n=0
  const point=v()
  for(let i=0;i<pos.count;i++){
    const {x,y,z}=point.fromBufferAttribute(pos,i).applyMatrix4(local)
    if(x<=-.323||x>=.33)continue
    let j=1
    while(x>outline[j][1])j++
    const [r0,x0]=outline[j-1],[r1,x1]=outline[j]
    const rad=(r0+(r1-r0)*(x-x0)/(x1-x0))*.987
    if(y*y+z*z<rad*rad)n++
  }
  return n
}
