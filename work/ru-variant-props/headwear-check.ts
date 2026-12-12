/** Both hats enclose the crown. Test the moving cross and its mount against
 * the inside of the turned profile, where a solid bounding box cannot help. */
import { Matrix4, Mesh, Vector3 } from 'three'
import { mockCanvas } from '../ru-sketch-props/rehearse'
import { specials } from '../ru-variants'
import { Cast,styles } from './rehearse'
import { VariantProps } from './index'
mockCanvas()
const troupe=new Cast(), props=new VariantProps()
const point=new Vector3(), mesh=new Matrix4(), local=new Matrix4()
const samples=Number(process.env.STEPS||180)
const shape=[[.244,.013],[.25,.04],[.25,.186],[.233,.297],[.19,.366],
  [.125,.428],[.06,.458],[0,.474]]
function clearance(v:Vector3,pail:boolean){
  const r=Math.hypot(v.x,v.z)
  if(pail)return v.y<-.237?Infinity:Math.min(.21-v.y,.226-.147*v.y-r)
  if(v.y<.013)return Infinity
  for(let i=1;i<shape.length;i++){
    const [r0,y0]=shape[i-1],[r1,y1]=shape[i]
    if(v.y<=y1)return r0+(r1-r0)*(v.y-y0)/(y1-y0)-r
  }
  return .474-v.y
}

for(const pail of [true,false]){
  const scene=specials.find(s=>s.id===(pail?'postcard-knight':'postcard-pawn'))!
  for(const style of styles)for(const seed of [42,43]){
    let hits=0,frames=0,min=Infinity,when=0
    for(let i=0;i<=samples;i++){
      const t=4+i/samples
      // Before the overhead pass the bucket is to the left of the king.
      if(t<(pail?4.17:4.037))continue
      const {line,t:frac,cast,poses}=troupe.take(scene,t,style,seed)
      props.update(scene.id,line,frac,cast,poses,style)
      props.root.updateMatrixWorld(true)
      local.copy(props.root.getObjectByName(pail?'Tin':'Ear flaps')!.matrixWorld).invert()
      let gap=Infinity
      cast[1].head.traverseVisible(o=>{
        if(!(o instanceof Mesh))return
        mesh.multiplyMatrices(local,o.matrixWorld)
        const pos=o.geometry.attributes.position
        for(let j=0;j<pos.count;j++){
          point.fromBufferAttribute(pos,j).applyMatrix4(mesh)
          gap=Math.min(gap,clearance(point,pail))
        }
      })
      if(gap<min){min=gap;when=t}
      if(gap<0){
        hits++
        if(process.env.DETAIL)console.log(scene.id,style,seed,t.toFixed(3),gap.toFixed(4))
      }
      frames++
    }
    console.log(scene.id,style,seed,hits,'protrusions in',frames,'poses, minimum clearance',min.toFixed(4),'at',when.toFixed(3))
    if(hits)process.exitCode=1
  }
}
troupe.dispose()
props.dispose()
