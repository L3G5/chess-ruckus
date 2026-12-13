import { Box3, DynamicDrawUsage, Matrix4, Mesh, Vector3, type Object3D } from 'three'
import type { Stage } from '../art/stage'

const intervals=30
const smooth=(x:number)=>x*x*(3-2*x)
const opening=(clock:number)=>1-smooth(Math.min(1,clock/.48))
const middle=(a:number,b:number)=>(a+b)*.5
const ease=(clock:number,from:number,to:number)=>smooth(Math.min(1,Math.max(0,(clock-from)/(to-from))))
// Let the second actor clear the shot before closing in on the survivor.
const finish=(clock:number,from:number)=>ease(clock,from,.95)
const flight=(clock:number)=>ease(clock,.424,.697)*(1-ease(clock,.786,.996))

/** Follow part of the jump so the piece still travels through the frame.
 * Time a single smooth rise and fall from the crossings at half height.
 * Drops start in the air. Ignore little bounces and turns after landing. */
function arc(boxes:Box3[],pan:number[],angle:number,tilt:number,distance:number,
    focus:(clock:number,y:number)=>Vector3){
  const levels=boxes.map(b=>middle(b.min.y,b.max.y))
  const rest=levels[intervals],peak=Math.max(...levels)
  const high=(level:number)=>level>=middle(rest,peak)
  const rise=(levels.findIndex(high)-.5)/intervals
  const fall=(levels.findLastIndex(high)+.5)/intervals
  const span=rise<0?.21:.15
  const lift=(clock:number)=>{
    const up=rise<0?1:ease(clock,Math.max(0,rise-span),rise+span)
    return (peak-rest)*.64*up*(1-ease(clock,fall-span,fall+span))
  }

  // Express every pose relative to the travelling focus. A viewer may
  // orbit while paused, revealing the other ski or an upturned base.
  const full=new Box3(),shift=new Vector3()
  for(const [i,box] of boxes.entries())
    full.union(box.translate(shift.set(-pan[i],-lift(i/intervals),distance)))
  const y=middle(full.min.y,full.max.y)
  for(const box of boxes)box.translate(shift.set(0,-y,0))

  let previousAngle=NaN,previousTilt=NaN,height=0,width=0
  return (clock:number,aspect:number,yaw=angle,pitch=tilt)=>{
    // Refit only on an orbit. The aperture stays fixed through the take.
    if(yaw!==previousAngle||pitch!==previousTilt){
      previousAngle=yaw
      previousTilt=pitch
      // Undo the rehearsal tilt, rotate around the board, then tilt back.
      const turn=new Matrix4().makeRotationX(pitch)
        .multiply(new Matrix4().makeRotationY(angle-yaw))
        .multiply(new Matrix4().makeRotationX(-tilt))
      height=1.48
      width=1.5
      for(const {min,max} of boxes)for(let i=0;i<8;i++){
        const p=shift.set(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z).applyMatrix4(turn)
        const scale=2*distance/(distance-p.z)
        height=Math.max(height,scale*Math.abs(p.y))
        width=Math.max(width,scale*Math.abs(p.x))
      }
    }
    return {focus:focus(clock,y+lift(clock)),height:Math.max(height,width/aspect)*1.12}
  }
}

/** A rehearsal uses the geometry of the two actors and their stage props.
 * Measure in fixed camera axes. Moving the camera parallel to the image plane
 * leaves depth unchanged, so the nearest corner bounds the perspective scale. */
function bounds(stage:Stage,view:Matrix4,airborne:boolean) {
  const box=new Box3(),point=new Vector3(),matrix=new Matrix4()
  function measure(root:Object3D){
    root.updateMatrixWorld(true)
    root.traverseVisible(node=>{
      if(!(node instanceof Mesh))return
      // The paper horn unrolls in place, changing its vertices on each puff.
      if(!node.geometry.boundingBox||(airborne&&node.geometry.attributes.position.usage===DynamicDrawUsage))
        node.geometry.computeBoundingBox()
      const {min,max}=node.geometry.boundingBox!
      matrix.multiplyMatrices(view,node.matrixWorld)
      for(let i=0;i<8;i++){
        point.set(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z)
        box.expandByPoint(point.applyMatrix4(matrix))
      }
    })
  }
  for(const {model} of stage.actors.values())measure(model.root)
  measure(stage.props.root)
  measure(stage.street.root)
  measure(stage.ensemble.root)
  return box
}

/** Calculate once for a take, outside the render loop. No WebGL draw calls or
 * painted frames are required. A seek, reverse step or loop has the same lens. */
export function rehearse(stage:Stage,pivot:Vector3,angle:number,tilt:number,
    pose:(clock:number)=>void,follow:boolean,approach:boolean,launch=false,airborne=false) {
  stage.closeup(pivot,2,tilt,angle)
  const {camera}=stage
  const view=camera.matrixWorldInverse.clone()
  const right=new Vector3().setFromMatrixColumn(camera.matrixWorld,0)
  const up=new Vector3().setFromMatrixColumn(camera.matrixWorld,1)
  const distance=camera.position.distanceTo(pivot)
  const boxes=Array.from({length:intervals+1},(_,i)=>{
    pose(i/intervals)
    return bounds(stage,view,airborne)
  })
  const full=new Box3()
  for(const box of boxes)if(!box.isEmpty())full.union(box)
  if(full.isEmpty()||full.max.z>=-.1)return
  // A drop is invisible at the first sample. Start above the board.
  const first=airborne?boxes.find(b=>!b.isEmpty())!:full
  for(const box of boxes)if(box.isEmpty())box.copy(first)
  const centers=boxes.map(b=>middle(b.min.x,b.max.x))
  const y=middle(full.min.y,full.max.y)
  // Hold still for dialogue and short gestures. On long moves follow the
  // performers, filtering out little hand movements, steps and rotations.
  const pan=centers.map((_,i)=>{
    if(!follow)return middle(full.min.x,full.max.x)
    let sum=0,weight=0
    for(let offset=-7;offset<=7;offset++){
      const w=8-Math.abs(offset)
      sum+=w*centers[Math.max(0,Math.min(i+offset,intervals))]
      weight+=w
    }
    return sum/weight
  })
  const focus=(clock:number,y:number)=>{
    const step=clock*intervals
    const i=Math.min(intervals-1,Math.floor(step))
    const x=pan[i]+(pan[i+1]-pan[i])*(step-i)
    return pivot.clone().addScaledVector(right,x).addScaledVector(up,y)
  }
  if(airborne)return arc(boxes,pan,angle,tilt,distance,focus)
  let height=1.48
  const widths=boxes.map(({min,max},i)=>{
    const scale=2*distance/-max.z
    height=Math.max(height,scale*Math.max(y-min.y,max.y-y))
    return Math.max(1.5,scale*Math.max(pan[i]-min.x,max.x-pan[i]))
  })
  // In the high five both pawns stay low until the hands meet, and
  // only then does one spring upwards. Frame the hands first. Solve for
  // the nearest opening shot that still contains each pose on the way up.
  let startY=y,startHeight=height
  if(launch){
    const low=new Box3()
    for(const box of boxes.slice(0,intervals/2+1))low.union(box)
    startY=middle(low.min.y,low.max.y)
    startHeight=Math.max(1.26,.59*height)
    for(const [i,{min,max}] of boxes.entries()){
      const r=flight(i/intervals)
      if(r===1)continue
      const center=startY+(y-startY)*r
      const need=2*distance/-max.z*Math.max(center-min.y,max.y-center)
      startHeight=Math.max(startHeight,(need-r*height)/(1-r))
    }
    if(startHeight>=height){startHeight=height;startY=y}
  }
  // One gentle move in during an approach. Settle before the punchline.
  const end=Math.max(...widths.slice(approach?10:0))
  let extra=0
  if(approach) for(let i=0;i<10;i++) extra=Math.max(extra,(widths[i]-end)/opening(i/intervals))
  // A tall prop can be long gone by the last gesture. Find a single
  // gentle push towards the winner that still fits all the exit poses.
  // Solve the vertical and horizontal bounds separately so rotating a
  // phone cannot cut the key or the top of a parachute out of the shot.
  let finalY=y,finalHeight=height,finalWidth=end,begin=.684,shrink=.684
  if(approach&&!launch){
    const tail=new Box3()
    for(const box of boxes.slice(-5))tail.union(box)
    const center=middle(tail.min.y,tail.max.y)
    // Some exits last longer than others. Try a later start when the
    // first move would cut a performer out. A late move covers less ground.
    for(const start of [.684,.735,.78,.816]){
      const closest=Math.max(.56,1-(.95-start)*2.37)
      let high=Math.max(1.7,closest*height),wide=end*closest
      for(let i=0;i<=intervals;i++){
        const r=finish(i/intervals,start)
        if(!r)continue
        const {min,max}=boxes[i]
        const aim=y+(center-y)*r
        const needed=2*distance/-max.z*Math.max(aim-min.y,max.y-aim)
        // Keep 10% of the 12% padding even during the fastest exit.
        high=Math.max(high,(needed*.985-height*(1-r))/r)
        wide=Math.max(wide,(widths[i]*.985-end*(1-r))/r)
      }
      if(high<finalHeight*.96&&high<height*.9){
        finalHeight=high
        finalY=center
        begin=start
      }
      if(wide<finalWidth*.96&&wide<end*.9){finalWidth=wide;shrink=start}
    }
  }
  return (clock:number,aspect:number)=>{
    const close=finish(clock,begin)
    const width=end+extra*opening(clock)+(finalWidth-end)*finish(clock,shrink)
    const r=launch?flight(clock):1
    const aim=startY+(y-startY)*r+(finalY-y)*close
    const aperture=startHeight+(height-startHeight)*r+(finalHeight-height)*close
    return {
      focus:focus(clock,aim),
      height:Math.max(aperture*1.12,width*1.12/aspect),
    }
  }
}
