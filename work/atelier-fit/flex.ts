import { Float32BufferAttribute, Matrix4, type Mesh, Vector3 } from 'three'

export const span=.23
export const cuts=12
export const elbowAt=13*cuts

/** Both sleeves end in the same ring. Turn the two rims into the plane
 * halfway round the elbow and ease the displacement into the cloth. Three
 * weights per mesh cover the bend without a skeleton or any extra draws.
 * The cloth and the metal trim over it share one deformation. */
function hems(mesh:Mesh,lower:boolean){
  const g=mesh.geometry
  if(g.morphAttributes.position)return
  const p=g.attributes.position,n=g.attributes.normal
  const axial=new Float32Array(3*p.count),depth=axial.slice(),zeros=axial.slice()
  const tangent=axial.slice(),normal=axial.slice()
  const hem=lower?0:elbowAt
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),distance=lower?y:span-y
    const w=Math.min(1,Math.max(0,1-distance/.102))
    if(!w)continue
    const j=i*3
    // One mesh starts at the elbow and the other ends there.
    const sense=lower?1:-1
    // Keep a rounded outline at the point of the elbow. The outside of
    // the sleeve needs a quarter arc, the crook needs room for a pleat.
    const outside=Math.min(1,Math.max(0,-p.getZ(i)/.043))
    const arc=Math.max(0,1-distance/.059)
    const full=w+(Math.max(0,1-(distance/.085)**2)-w)*outside
    const tuck=w+(arc**2.6-w)*outside
    axial[j+1]=sense*full*p.getZ(i)
    depth[j+2]=tuck*p.getZ(i)
    if(i>=hem&&i<hem+cuts){
      const r=Math.hypot(p.getX(i),p.getZ(i))
      n.setXYZ(i,p.getX(i)/r,0,p.getZ(i)/r)
    }
    const roll=w+(arc-w)*outside
    tangent[j+1]=sense*roll*n.getZ(i)
    normal[j+2]=roll*n.getZ(i)
  }
  const attribute=(data:Float32Array)=>new Float32BufferAttribute(data,3)
  g.morphTargetsRelative=true
  g.morphAttributes.position=[attribute(axial),attribute(depth),attribute(zeros)]
  g.morphAttributes.normal=[attribute(zeros),attribute(normal),attribute(tangent)]
  mesh.updateMorphTargets()
}

export function seam(upper:Mesh,lower:Mesh){
  hems(upper,false)
  hems(lower,true)
  const x=new Vector3(),u=new Vector3(),v=new Vector3(),z=new Vector3()
  const basis=new Matrix4()
  function turn(mesh:Mesh,at:Vector3,along:Vector3,length:number,sine:number,cosine:number){
    mesh.position.copy(at)
    const stretch=mesh.scale.y=Math.max(.3,length/span)
    z.crossVectors(x,along)
    mesh.quaternion.setFromRotationMatrix(basis.makeBasis(x,along,z))
    const w=mesh.morphTargetInfluences!
    // Positions transform with the stretch, normals with its inverse.
    w[0]=sine/stretch
    w[1]=cosine-1
    w[2]=sine*stretch
  }
  return (shoulder:Vector3,elbow:Vector3,wrist:Vector3)=>{
    u.subVectors(elbow,shoulder)
    v.subVectors(wrist,elbow)
    const a=u.length(),b=v.length()
    u.normalize()
    if(b<1e-7)v.copy(u)
    else v.normalize()
    x.crossVectors(u,v)
    if(x.lengthSq()<1e-12){
      if(Math.abs(u.x)<.9)x.set(1,0,0)
      else x.set(0,1,0)
      x.addScaledVector(u,-u.dot(x))
    }
    x.normalize()
    const cos=Math.min(1,Math.max(-1,u.dot(v)))
    // A tucked wrist can approach the elbow more closely than a sleeve's
    // diameter. Compress the inside fold in that pose.
    const room=Math.min(1,Math.max(.47,Math.min(a,b)/.16))
    const sine=room*Math.sqrt(.5-.5*cos),cosine=room*Math.sqrt(.5+.5*cos)
    turn(upper,shoulder,u,a,sine,cosine)
    turn(lower,elbow,v,b,sine,cosine)
  }
}
