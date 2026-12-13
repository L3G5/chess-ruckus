// Offline geometry audit. Draw suppression is used only in this pass. No screenshots here.
export async function audit({style,seed}) {
 const {boardY}=await import('/src/art/table.ts')
 const {sequenceFor}=await import('/src/library/stories.ts')
 const theatre=v.theatre,stage=theatre.stage,render=stage.renderArranged
 const results=[]
 stage.renderArranged=()=>{}
 theatre.large=false
 try{
   for(const clip of v.clips){
     const seq=sequenceFor(clip,{...game.options,style},seed,undefined,seed)
     theatre.load(clip,style,seed,undefined,seq)
     for(let i=1;i<40;++i){
       const t=i/40
       theatre.draw(t)
       for(const {model} of stage.actors.values()){
         if(!model.root.visible||model.shell.scale.x<.48)continue
         model.root.updateMatrixWorld(true)
         const base=model.shell.children[0]
         const lowest=part=>{
           const pts=part.geometry.attributes.position.array
           const e=part.matrixWorld.elements
           let min=Infinity
           for(let k=0;k<pts.length;k+=3)min=Math.min(min,pts[k]*e[1]+pts[k+1]*e[5]+pts[k+2]*e[9]+e[13]-boardY)
           return min
         }
         const pos=o=>o.position.clone().setFromMatrixPosition(o.matrixWorld)
         const head=pos(model.head),l=model.handAnchor(-1),r=model.handAnchor(1)
         const hands=[l,r].filter(a=>a.visible)
         const samples=[clip.id,t,model.piece.id,lowest(base),Math.min(...hands.map(lowest),1)]
         if(model.dress){
           const [a,b,c,d,e,f]=model.dress.body.children.slice(1)
           samples.push(Math.max(a.scale.y,b.scale.y,d.scale.y,e.scale.y), Math.min(pos(c).distanceTo(head),pos(f).distanceTo(head)),pos(c).distanceTo(pos(f)))
         }
         results.push(samples.map(n=>typeof n==='number'?+n.toFixed(4):n))
       }
     }
   }
 }finally{stage.renderArranged=render}
 return results
}
