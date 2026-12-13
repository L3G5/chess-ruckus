// Check at the production sound cues. Positive separation is a lower bound on
// the physical gap, measured along the line from one rim centre to the other.
export async function clink(){
 const {clockTime}=await import('/work/choreography/index.ts')
 const theatre=v.theatre,stage=theatre.stage,render=stage.renderArranged
 const results=[]
 stage.renderArranged=()=>{}
 try{
   for(const style of ['medieval','modern','court','festival'])for(const seed of [42,43,44,45,46,47,48,49]){
     const clip=v.clips.find(c=>c.id==='nxn')
     theatre.load(clip,style,seed)
     for(const beat of [.468,.525]){
       const t=clockTime(beat,true)
       theatre.draw(t)
       const live=stage.props.live
       stage.props.root.updateMatrixWorld(true)
       const [a,b]=[live.mover,live.victim].map(x=>x.cue.root.children[0])
       const rim=o=>o.position.clone().set(0,.196,0).applyMatrix4(o.matrixWorld)
       const axis=rim(b).sub(rim(a)).normalize()
       const stats=o=>{
         const dots=[],xs=[]
         const pts=o.geometry.attributes.position
         for(let i=0;i<pts.count;i++){
           const point=o.position.clone().fromBufferAttribute(pts,i).applyMatrix4(o.matrixWorld)
           dots.push(point.dot(axis)); xs.push(stage.project(point).x)
         }
         return [Math.min(...dots),Math.max(...dots),Math.min(...xs),Math.max(...xs)]
       }
       const [A,B]=[a,b].map(stats)
       const gap=B[0]-A[1]
       const screenGap=Math.max(B[2]-A[3],A[2]-B[3])
       results.push({style,seed,beat,clock:t,worldGap:+gap.toFixed(4),screenGap:+screenGap.toFixed(2),canvas:[stage.width,stage.height]})
     }
   }
 }finally{stage.renderArranged=render}
 return results
}
