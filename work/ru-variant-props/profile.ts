import { Matrix4, Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import { player } from '../ru-acting/cast'
import { mockCanvas } from '../ru-sketch-props/rehearse'
import { restPose } from '../choreography/model'
import { Performer } from '../ru-sketch-props/marks-frame'
mockCanvas()
const origin=new Vector3(), hand=new Performer(1)
const v=new Vector3(),m=new Matrix4(),inv=new Matrix4()
for(const role of ['k','p','r'] as const)for(const style of ['court','festival','modern','medieval'] as const){
  const piece=player(role,true,true)
  const f=style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
  f.pose(restPose(),0,.235,0,1)
  f.root.updateWorldMatrix(true,true)
  hand.set(origin,f,style)
  const target=(role==='k'?f.head:f.head.parent!)
  inv.copy(target.matrixWorld).invert()
  console.log(role,style,'head position',f.head.position.toArray(),'hand',hand.inside.clone().applyMatrix4(inv).toArray())
  const h=new Map<number,number[]>()
  target.traverseVisible(o=>{
    if(!(o instanceof Mesh))return
    m.multiplyMatrices(inv,o.matrixWorld)
    const pos=o.geometry.attributes.position
    for(let j=0;j<pos.count;j++){
      v.fromBufferAttribute(pos,j).applyMatrix4(m)
      const y=Math.floor(v.y*20)/20
      if(y<-.1)continue
      const point=[Math.abs(v.x),v.z,-v.z,Math.hypot(v.x,v.z)]
      const old=h.get(y)
      h.set(y,old?old.map((n,i)=>Math.max(n,point[i])):point)
    }
  })
  console.log('minY | width | front | back | radius')
  for(const [y,p] of [...h.entries()].sort((a,b)=>a[0]-b[0]))console.log([y,...p].map(x=>x.toFixed(3)).join(' '))
  f.dispose()
}
