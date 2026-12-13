import {Mesh,Vector3} from 'three'
import {studio,stage,type Style} from './model'
import {inside} from '../ru-angle/contact'
const [variant,t,style,seed='42',at='1',photo='false']=process.argv.slice(2)
studio(()=>{
  const m=stage(style as Style,Number(at),photo==='true')
  const pose=m.draw(Number(variant),Number(t),Number(seed),.211)
  const map=new Map<number,number>()
  const p=new Vector3()
  if(process.env.NAME||(variant==='14'&&m.lead.piece.role==='n')){
    const mesh=m.locate(process.env.NAME??'Skipping rope'),attr=mesh.geometry.attributes.position
    for(let i=0;i<attr.count;i++){
      p.fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld)
      map.set(Math.round(p.x*56)+1024*Math.round(p.y*56)+1048576*Math.round(p.z*56),i)
    }
  }
  const head=m.lead.head
  m.lead.root.traverseVisible(o=>{
    if(!(o instanceof Mesh))return
    const attr=o.geometry.attributes.position
    const sum=new Set<number>()
    const shot=inside(m.lead,o,true)
    for(let i=0;i<attr.count;i++){
      p.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld)
      const j=map.get(Math.round(p.x*56)+1024*Math.round(p.y*56)+1048576*Math.round(p.z*56))
      if(j!==undefined)sum.add(Math.floor(j/8))
    }
    if(sum.size||shot){
      const index=m.lead.root.children[0].children.indexOf(o)
      const part=o===m.lead.handAnchor(-1)?'left hand':o===m.lead.handAnchor(1)?'right hand':
        o.parent===head?'head':index>=0?'body '+index:'child'
      console.log(part,o.name,attr.count,[...sum],+shot.toFixed(4),o.position.toArray().map(x=>+x.toFixed(3)))
    }
  })
  console.log('lift',pose.lift,'total',inside(m.lead,m.lead.root,true))
  m.dispose()
})
