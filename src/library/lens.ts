import { Box3, Matrix4, Mesh, Vector3, type Object3D } from 'three'
import type { Stage } from '../art/stage'

const intervals=30
const smooth=(x:number)=>x*x*(3-2*x)
const opening=(clock:number)=>1-smooth(Math.min(1,clock/.48))
const middle=(a:number,b:number)=>(a+b)*.5
const ease=(clock:number,from:number,to:number)=>smooth(Math.min(1,Math.max(0,(clock-from)/(to-from))))
// Let the second actor clear the shot before closing in on the survivor.
const finish=(clock:number,from:number)=>ease(clock,from,.95)
const flight=(clock:number)=>ease(clock,.424,.697)*(1-ease(clock,.786,.996))

/** A rehearsal uses the geometry of the two actors and their stage props.
 * Measure in fixed camera axes. Moving the camera parallel to the image plane
 * leaves depth unchanged, so the nearest corner bounds the perspective scale. */
function bounds(stage:Stage,view:Matrix4) {
  const box=new Box3(),point=new Vector3(),matrix=new Matrix4()
  function measure(root:Object3D){
    root.updateMatrixWorld(true)
    root.traverseVisible(node=>{
      if(!(node instanceof Mesh))return
      if(!node.geometry.boundingBox)node.geometry.computeBoundingBox()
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
    pose:(clock:number)=>void,follow:boolean,approach:boolean,launch=false) {
  stage.closeup(pivot,2,tilt,angle)
  const {camera}=stage
  const view=camera.matrixWorldInverse.clone()
  const right=new Vector3().setFromMatrixColumn(camera.matrixWorld,0)
  const up=new Vector3().setFromMatrixColumn(camera.matrixWorld,1)
  const distance=camera.position.distanceTo(pivot)
  const boxes=Array.from({length:intervals+1},(_,i)=>{
    pose(i/intervals)
    return bounds(stage,view)
  })
  const full=new Box3()
  for(const box of boxes)if(!box.isEmpty())full.union(box)
  if(full.isEmpty()||full.max.z>=-.1)return
  for(const box of boxes)if(box.isEmpty())box.copy(full)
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
    const step=clock*intervals
    const i=Math.min(intervals-1,Math.floor(step))
    const x=pan[i]+(pan[i+1]-pan[i])*(step-i)
    const close=finish(clock,begin)
    const width=end+extra*opening(clock)+(finalWidth-end)*finish(clock,shrink)
    const r=launch?flight(clock):1
    const aim=startY+(y-startY)*r+(finalY-y)*close
    const aperture=startHeight+(height-startHeight)*r+(finalHeight-height)*close
    return {
      focus:pivot.clone().addScaledVector(right,x).addScaledVector(up,aim),
      height:Math.max(aperture*1.12,width*1.12/aspect),
    }
  }
}
