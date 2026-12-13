import {Mesh,Vector3,type Object3D} from 'three'
import {bounds} from '../ru-door-knock/model'

// The button is a shallow red disc with a rounded rim. Keep the probe
// inside the outer lip. A distant glove can overlap it in projection.
export function buttonGap(actor:Object3D,button:Mesh) {
  const centre=button.getWorldPosition(new Vector3())
  const radius=button.matrixWorld.getMaxScaleOnAxis()*.092
  const point=new Vector3()
  let y=Infinity
  actor.traverseVisible(mesh=>{
    if(!(mesh instanceof Mesh))return
    const p=mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld)
      if(Math.hypot(point.x-centre.x,point.z-centre.z)<=radius)y=Math.min(point.y,y)
    }
  })
  return y-bounds(button)[1]
}
