import { Mesh, Matrix4, Vector3 } from 'three'
import { Carved, type Figure } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { Player } from '../../src/art/player'
import { restPose } from '../choreography'
import { player } from '../ru-acting/cast'
const pen = {beginPath() {},arc() {},fill() {},fillText() {},fillRect() {}}
Object.assign(globalThis, {document:{createElement:()=>({getContext:()=>pen})}})
for (const style of ['court','festival','medieval','modern'] as const) {
  console.log(style)
  for (const role of ['p','n','r','q','b','k'] as const) {
    const piece = player(role,false)
    const actor:Figure = style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
    actor.pose(restPose(),0,.279,0,1)
    actor.root.updateMatrixWorld(true)
    const inverse = new Matrix4().copy(actor.head.matrixWorld).invert()
    const point = new Vector3()
    const spans = [0,0,0,0,0]
    let height = 0
    actor.head.traverseVisible(child=>{
      if (!(child instanceof Mesh)) return
      const mat = new Matrix4().multiplyMatrices(inverse, child.matrixWorld)
      const pos = child.geometry.attributes.position
      for (let i=0;i<pos.count;i++) {
        point.fromBufferAttribute(pos,i).applyMatrix4(mat)
        height = Math.max(height,point.y)
        for (let j=0;j<spans.length;j++) {
          if (point.y>=(j-1)*.1) spans[j]=Math.max(spans[j], Math.hypot(point.x,point.z))
        }
      }
    })
    console.log(role, 'origin', actor.head.position.y.toFixed(2), 'top', height.toFixed(2), 'rad', spans.map(v=>v.toFixed(2)).join(' '))
    actor.dispose()
  }
}
