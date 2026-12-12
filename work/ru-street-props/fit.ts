import { Mesh,Vector3 } from 'three'
import { mockCanvas } from '../ru-sketch-props/rehearse'
import { Cast } from './rehearse'
import { StreetProps } from './index'

mockCanvas()
const group=new Cast(),props=new StreetProps()
const tArgs=process.argv.slice(3).map(Number)
const angles=(process.env.ANGLES||'90').split(',').map(Number)
const style=process.env.STYLE as 'court'|'modern'|'festival'||'festival'
const id=process.argv[2]
const p=new Vector3()
console.log('bearing clock mesh | A hands and head B hands and head')
for(const degree of angles)for(const t of tArgs){
  const {cast,poses,side}=group.take(id,t,style,43,Math.PI*degree/180)
  props.update(id,t,cast,poses,style,0,side)
  props.root.updateMatrixWorld(true)
  const targets=cast.flatMap(a=>[a.handAnchor(side),a.handAnchor(side===1?-1:1),a.head]).map(o=>new Vector3().setFromMatrixPosition(o.matrixWorld))
  props.root.traverseVisible(o=>{
    if(!(o instanceof Mesh))return
    const hit=targets.map(()=>Infinity)
    for(let i=0;i<o.geometry.attributes.position.count;i++){
      o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld)
      targets.forEach((target,j)=>{hit[j]=Math.min(hit[j],p.distanceTo(target))})
    }
    const format=(p:Vector3)=>p.toArray().map(v=>v.toFixed(3)).join(' ')
    const details=process.env.POINTS?targets.slice(0,3).map(t=>format(o.worldToLocal(t.clone()))).join(' ; '):''
    console.log(degree,t.toFixed(3),(o.name||o.parent!.name).padEnd(19),...hit.map(v=>v.toFixed(3)),details)
  })
}
group.dispose();props.dispose()
