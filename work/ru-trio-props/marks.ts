import { Box3, Matrix4, Mesh, Vector3 } from 'three'
import { trios } from '../ru-trios'
import { mockCanvas } from '../ru-sketch-props/rehearse'
import { Performer } from '../ru-sketch-props/marks-frame'
import { Cast, styles } from './rehearse'
mockCanvas()
const cast=new Cast(), p=new Performer(1)
const origin=new Vector3(), head=new Box3(), v=new Vector3(), m=new Matrix4(),inv=new Matrix4()
const round=(vec:Vector3)=>vec.toArray().map(x=>x.toFixed(3)).join(' ')
for(const [id,i,times] of [
  ['textbook',0,[0,.45,1.38,3.26,5.61,6]],
  ['compartment',0,[0,.45,1.38,3.26,4.61,5]],
  ['portrait',0,[.4,3.74,4.224]],
  ['promotion',1,[0,.51,.68,.97,5.67]],
  ['pony',1,[0,2.89,3.475]],
  ['cough',0,[3.9,4.125,4.233,4.486,5.33,6.48]],
  ['mirror',2,[6.45,6.6,7]]
] as const){
  console.log(id)
  const scene=trios.find(s=>s.id===id)!
  for(const style of styles)for(const seed of [42,43])for(const t of times){
    const f=cast.take(scene,t,style,seed).cast[i]
    f.root.updateWorldMatrix(true,true)
    p.set(origin,f,style)
    if(seed===43&&id!=='pony'&&id!=='promotion')continue
    head.makeEmpty()
    inv.copy(f.head.matrixWorld).invert()
    f.head.traverseVisible(o=>{
      if(!(o instanceof Mesh))return
      m.multiplyMatrices(inv,o.matrixWorld)
      const pos=o.geometry.attributes.position
      for(let j=0;j<pos.count;j++)head.expandByPoint(v.fromBufferAttribute(pos,j).applyMatrix4(m))
    })
    console.log([style,seed,t,round(p.outside),round(p.inside),round(p.middle),round(v.setFromMatrixPosition(p.head)),round(head.min),round(head.max)].join(' | '))
  }
}
cast.dispose()
