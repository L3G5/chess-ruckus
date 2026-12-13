import {
  BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshPhongMaterial,
  SRGBColorSpace, TextureLoader,
} from 'three'
import {cast,halfPi,part,tau} from './sculpt'
import {brass} from './turning'
import {finish} from './finish'
import {changed} from './load'

const loader=new TextureLoader()

/** A shallow convex print. Map the complete circular crop straight on so a
 * face stays in the same proportions as the player's crop preview. */
function printSurface(){
  const points:number[]=[],normals:number[]=[],uv:number[]=[],triangles:number[]=[]
  const steps=56,rings=9,bow=.15
  for(let i=0;i<=rings;i++){
    const radius=i/rings
    for(let j=0;j<(i?steps:1);j++){
      const x=radius*Math.cos(tau*j/steps),y=radius*Math.sin(tau*j/steps)
      const nx=2*bow*x,ny=2*bow*y,scale=1/Math.hypot(nx,ny,1)
      points.push(x,y,bow*(1-radius*radius))
      normals.push(nx*scale,ny*scale,scale)
      uv.push(.5+x*.5,.5+y*.5)
      if(!i)continue
      const a=1+(i-1)*steps+j,b=1+(i-1)*steps+(j+1)%steps
      if(i===1)triangles.push(0,a,b)
      else triangles.push(a-steps,a,b, a-steps,b,b-steps)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(points,3))
  geo.setAttribute('normal',new Float32BufferAttribute(normals,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setIndex(triangles)
  geo.computeBoundingSphere()
  return geo
}
const print=printSurface()

/** Shared metalwork. The inset shoulder enters the head, and the reverse of
 * the frame stays closed and finished from any camera angle. */
function setting(){
  return part(cast('cameo-frame',m=>{
    m.lathe('#60472c',[[0,-.69],[.36,-.69],[.45,-.51],[.48,-.29],
      [.64,-.22],[.94,-.109],[1,-.083],[1,-.003],[0,-.003]],undefined,[halfPi,0,0],56)
    m.ring('#a47435',[0,0,-.082],.983,.047,[0,0,0],56)
    m.ring(brass,[0,0,-.016],1.01,.046,[0,0,0],56)
    m.ring('#f5ce84',[0,0,-.163],.75,.022,[0,0,0],48)
  }),finish('brass'),false)
}

/** The image is private to this actor. Neither the texture nor its URL is
 * retained in the geometry and material caches shared across boards. */
export class Cameo extends Group {
  readonly picture:Mesh<BufferGeometry,MeshPhongMaterial>
  constructor(url:string,radius:number){
    super()
    const map=loader.load(url,changed)
    map.colorSpace=SRGBColorSpace
    map.anisotropy=4
    const enamel=new MeshPhongMaterial({
      map,color:0xdad8d4,emissive:0x919395,emissiveMap:map,
      specular:0x22212a,shininess:38,
    })
    this.picture=new Mesh(print,enamel)
    this.add(setting(),this.picture)
    this.fit(radius)
  }

  /** A promotion can move the entire print, including an unfinished decode,
   * straight to its new head without retaining any game photos globally. */
  fit(radius:number){
    this.position.set(0,0,0)
    this.rotation.set(0,0,0)
    this.scale.setScalar(radius)
    return this
  }

  dispose(){
    const {material}=this.picture
    material.map?.dispose()
    material.dispose()
    this.removeFromParent()
  }
}
