import { Mesh, Vector3 } from 'three'
import assert from 'node:assert/strict'
import { anecdotes } from '../anekdot'
import { sketchPose } from '../ru-acting'
import { Cast,mockCanvas } from './rehearse'
import { SketchProps } from './index'

/** Find the exact frame at each gesture change, then seek to either side.
 * This catches a hand-local socket following the instantaneous change of
 * grip, even if it happens during a fast continuous arm movement. */
mockCanvas()
const cast=new Cast(), props=new SketchProps()
let boundaries=0,worst=0
for(const scene of anecdotes)for(const seed of [42,43]){
  const {id}=scene
  const grip=(t:number)=>{
    const line=Math.min(Math.floor(t),scene.lines.length-1)
    const a=sketchPose(id,0,line,t-line,1,seed)
    const b=sketchPose(id,1,line,t-line,-1,seed)
    return [a.left,a.right,b.left,b.right].map(h=>h.gesture).join(' ')
  }
  const sample=(t:number)=>{
    const p=cast.take(id,t,seed===42?'modern':'medieval',seed)
    props.update(id,p.line,p.t,p.cast,p.poses,p.style)
    props.root.updateMatrixWorld(true)
    const frame=new Map<number,Vector3>()
    props.root.traverseVisible(m=>{
      if(m instanceof Mesh)frame.set(m.id,new Vector3().setFromMatrixPosition(m.matrixWorld))
    })
    return frame
  }
  let old=grip(0),peak=0,time=0
  for(let n=1;n<=scene.lines.length*60;n++){
    const next=grip(n/60)
    if(next!==old){
      ++boundaries
      let from=(n-1)/60,to=n/60
      for(let i=0;i<19;i++){
        const t=(from+to)/2
        if(grip(t)===old) from=t
        else to=t
      }
      const a=sample(from),b=sample(to)
      for(const [key,v] of a){
        const other=b.get(key)
        if(!other)continue
        const d=v.distanceTo(other)
        if(d>peak){peak=d;time=from}
      }
    }
    old=next
  }
  if(peak>1e-5)console.log(id,seed,time.toFixed(4),peak.toFixed(5))
  worst=Math.max(peak,worst)
}
console.log(boundaries,'boundaries, largest frame step',worst)
props.dispose()
cast.dispose()
assert.ok(worst<.00001,'A hand twist moved an object')
