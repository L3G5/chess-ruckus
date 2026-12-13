import {Matrix4,Mesh,type Object3D} from 'three'
import type {MoveSpec} from '../../work/choreography/model'
import {beat} from '../../work/choreography/motion'
import type {Frame,Stage} from './stage'
import type {Figure} from './carved'

/** Open the frame once, hold through the arc, then return to the original
 * board. A little more time on the way down lets the eye follow the landing. */
export function jumpWeight(t:number,promotion=false){
  // A promoted knight only leaves the ground after the cut at .78.
  return promotion?beat(t,.406,.79,.888,1):beat(t,0,.235,.714,1)
}

// The pawn is still on stage when we choose this shot. Approximate the
// highest point of the new figure by its projected height over the square.
// The knight leans forward and the queen raises one hand at the back rank.
export function promotionRoom(stage:Pick<Stage,'where'|'height'|'mini'>,to:number,role:NonNullable<MoveSpec['promotion']>){
  if(role!=='n'&&role!=='q')return 0
  const knight=stage.mini?2.79:2.51
  const y=stage.where(to,role==='n'?knight:2.06).y
  return Math.min(.105,Math.max(0,.007-y/stage.height))
}

/** Rehearse the moving figure just before the first real pose. A turn of
 * the head, a bottle or an inverted base can become the highest point.
 * Measure in fractions of the canvas so a narrow phone often needs zero. */
export function jumpRoom(stage:Stage,model:Figure,spec:MoveSpec,sample:(t:number)=>Frame,props:boolean){
  const {camera,heading}=stage
  const vp=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const m=new Matrix4()
  function edge(root:Object3D){
    root.updateMatrixWorld(true)
    let high=-1
    root.traverseVisible(mesh=>{
      if(!(mesh instanceof Mesh))return
      const v=m.multiplyMatrices(vp,mesh.matrixWorld).elements
      const p=mesh.geometry.attributes.position.array
      for(let i=0;i<p.length;i+=3){
        const x=p[i],y=p[i+1],z=p[i+2]
        const yClip=v[1]*x+v[5]*y+v[9]*z+v[13]
        const w=v[3]*x+v[7]*y+v[11]*z+v[15]
        if(yClip>high*w)high=yClip/w
      }
    })
    return (high-1)/2
  }
  const look=Math.min(stage.view.elevation*.63,.9)
  let room=0
  for(let i=0;i<=18;i++){
    const t=.11+i*.0375
    const {at,pose,bearing,reveal}=sample(t)
    model.root.position.copy(at)
    model.root.position.y+=pose.lift
    model.pose(pose,heading,look+(at.x*Math.sin(heading)+at.z*Math.cos(heading))*.032,bearing,reveal)
    let cut=edge(model.root)
    if(props){
      stage.props.clear()
      stage.props.update(spec,t,model,pose,stage.style,false,heading)
      cut=Math.max(cut,edge(stage.props.root))
    }
    room=Math.max(room,(cut+.01)/jumpWeight(t))
  }
  return Math.min(.16,room)
}
