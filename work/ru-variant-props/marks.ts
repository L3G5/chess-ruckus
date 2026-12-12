import { Box3, Matrix4, Mesh, Vector3 } from 'three'
import { specials } from '../ru-variants'
import { mockCanvas } from '../ru-sketch-props/rehearse'
import { Performer } from '../ru-sketch-props/marks-frame'
import { Cast, styles } from './rehearse'
mockCanvas()
const cast=new Cast(), p=new Performer(1)
const origin=new Vector3(), head=new Box3(), v=new Vector3(), m=new Matrix4(),inv=new Matrix4()
const round=(vec:Vector3)=>vec.toArray().map(x=>x.toFixed(3)).join(' ')
const [id,i,...times]=process.argv.slice(2)
const scene=specials.find(s=>s.id===id)!
console.log(id,i,'style | seed | t | left | right | mid | head | face | min | max')
for(const style of styles)for(const seed of [42,43])for(const t of times.map(Number)){
  const f=cast.take(scene,t,style,seed).cast[+i]
  f.root.updateWorldMatrix(true,true)
  p.set(origin,f,style)
  if(seed===42&&!process.env.BOTH)continue
  head.makeEmpty()
  inv.copy(f.head.matrixWorld).invert()
  f.head.traverseVisible(o=>{
    if(!(o instanceof Mesh))return
    m.multiplyMatrices(inv,o.matrixWorld)
    const pos=o.geometry.attributes.position
    for(let j=0;j<pos.count;j++)head.expandByPoint(v.fromBufferAttribute(pos,j).applyMatrix4(m))
  })
  console.log([style,seed,t,round(p.outside),round(p.inside),round(p.middle),round(v.setFromMatrixPosition(p.head)),round(v.setFromMatrixPosition(p.face)),round(head.min),round(head.max)].join(' | '))
}
cast.dispose()
