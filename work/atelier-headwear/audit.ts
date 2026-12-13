// Run with preview.mjs before audit and preview.mjs after audit.
import { Box3, type BufferGeometry, Matrix4, Ray, Triangle, Vector3 } from 'three'
import { appearance } from '../../src/art/player'
import { Clay } from '../../src/art/sculpt'
import { createPosition, type Piece } from '../chess'
import { likeness } from '../portraits/likeness'
import { sculpt } from '../portraits/sculpt'
import { Surface } from '../portraits/surface'
import { fitting, sides } from '../wardrobe/cut'
import { headwear } from './index'

const epsilon=.0003
const ray=new Ray(), hit=new Vector3()
const copies={p:16,n:4,b:4,r:4,q:2,k:2}
function plate(g:BufferGeometry,transform=new Matrix4()){
  const v=g.attributes.position, index=g.index
  const triangles=Array.from({length:(index?.count??v.count)/3},(_,i)=>{
    const vertex=(j:number)=>new Vector3().fromBufferAttribute(v,index?index.getX(3*i+j):3*i+j).applyMatrix4(transform)
    const tri=new Triangle(vertex(0),vertex(1),vertex(2))
    const bounds=new Box3().setFromPoints([tri.a,tri.b,tri.c]).expandByScalar(epsilon)
    return {tri,bounds}
  })
  const bounds=new Box3()
  for(const triangle of triangles)bounds.union(triangle.bounds)
  return {triangles,bounds}
}
type Plate=ReturnType<typeof plate>
function crosses(a:Triangle,b:Triangle){
  for(const [v,w] of [[a.a,a.b],[a.b,a.c],[a.c,a.a]]){
    if(v.distanceToSquared(b.closestPointToPoint(v,hit))<=epsilon**2)return true
    ray.origin.copy(v)
    ray.direction.subVectors(w,v).normalize()
    if(ray.intersectTriangle(b.a,b.b,b.c,false,hit)&&hit.distanceTo(v)<=v.distanceTo(w)+epsilon)return true
  }
  return false
}
function overlaps(a:Plate,b:Plate){
  return a.bounds.intersectsBox(b.bounds)&&a.triangles.some(x=>b.bounds.intersectsBox(x.bounds)&&
    b.triangles.some(y=>x.bounds.intersectsBox(y.bounds)&&(crosses(x.tri,y.tri)||crosses(y.tri,x.tri))))
}
class Stamps extends Clay {
  pieces:BufferGeometry[]=[]
  override stamp(...args:Parameters<Clay['stamp']>){
    this.pieces.push(new Clay().stamp(...args).geometry())
    return super.stamp(...args)
  }
}
function clusters(shapes:Plate[]){
  const ids=shapes.map((_,i)=>i)
  for(let i=0;i<shapes.length;i++)for(let j=0;j<i;j++){
    if(ids[i]===ids[j]||!overlaps(shapes[i],shapes[j]))continue
    const old=ids[i]
    for(let k=0;k<shapes.length;k++)if(ids[k]===old)ids[k]=ids[j]
  }
  return new Set(ids).size
}
// Isolate the two ear patches of the production sculpt. Exclude the skull,
// hair, neck and the portrait backing from the attachment measurement.
class Ears extends Surface {
  override patch(...args:Parameters<Surface['patch']>){
    if(args[0]===11&&args[1]===8)super.patch(...args)
  }
}
function earrings(mesh:Stamps,photo:boolean){
  const hat=photo?new Matrix4().makeRotationX(-.19).scale(new Vector3(1,1,.953)):new Matrix4()
  const face=photo?new Matrix4().makeTranslation(0,0,-.006).scale(new Vector3(1,1,.924)):new Matrix4()
  const parts=mesh.pieces.map(g=>plate(g,hat)).filter(p=>p.bounds.max.y<.045)
  const missed={left:0,right:0}
  let count=0
  for(const board of ['A','B'] as const)for(const p of createPosition('bughouse',518,board).board) {
    if(p?.role!=='q'&&p?.role!=='p')continue
    const piece:Piece={...p,role:'q',promoted:p.role==='p'}
    const ears=new Ears()
    sculpt(ears,likeness(appearance(piece,'modern')))
    const g=ears.bake()
    if(g.attributes.position.count!==198)throw Error('Ear topology changed')
    const ear=plate(g,face)
    count++
    for(const side of sides)if(!parts.some(t=>side*t.bounds.getCenter(hit).x>0&&overlaps(t,ear))){
      missed[side===1?'right':'left']++
    }
    g.dispose()
  }
  return {count,missed}
}
export function audit(){
  const result:Record<string,object>={}
  for(const era of ['modern','medieval'] as const) {
    let roster=0
    for(const role of ['p','r','n','b','q','k'] as const){
      const mesh=new Stamps()
      headwear(mesh,fitting({piece:{role,color:'w',id:'A:h1'},era,feminine:role==='q',seed:5}))
      const model=mesh.geometry()
      const cost=model.index!.count/3
      const parts=mesh.pieces.map(g=>plate(g))
      model.computeBoundingBox()
      result[era+'-'+role]={cost,clusters:clusters(parts),top:cost?+model.boundingBox!.max.y.toFixed(5):0}
      roster+=cost*copies[role]
      if(era==='modern'&&role==='q'){
        result.ear=earrings(mesh,false)
        result.mask=earrings(mesh,true)
      }
    }
    result[era]={roster}
  }
  return result
}
