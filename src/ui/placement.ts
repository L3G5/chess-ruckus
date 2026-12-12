import type { Move } from '../../work/chess/types'
import type { Stage } from '../art/stage'
import { heights } from '../art/turning'

type Box={left:number,top:number,right:number,bottom:number,weight:number,path?:boolean}
type SpeechSpace={left?:number,right?:number,caption?:{top:number,live:boolean}}
const clamp=(x:number,low:number,high:number)=>Math.max(low,Math.min(high,x))

/** Avoid the speakers, the last move, then other occupied squares. Work in
 * projected pixels so the same rule also works on an orbiting board. */
export function placeSpeech(stage:Stage,square:number,width:number,height:number,stars:string[],last?:Move,
    space:SpeechSpace={},flight:{x:number,y:number}[]=[],keepClear:readonly number[]=[]) {
  const unit=Math.min(stage.width/9,stage.height/7.4)*stage.view.zoom
  const obstacles:Box[]=[]
  let anchor=stage.where(square,.95)
  const base=stage.where(square)
  for(const [id,{square:s,model}] of stage.actors) {
    const foot=stage.where(s)
    const crown=stage.where(s,heights[model.piece.role]+.07)
    if(s===square) anchor=crown
    const star=stars.includes(id)
    const radius=unit*(star?.54:.35)
    obstacles.push({left:foot.x-radius,right:foot.x+radius,
      top:crown.y-unit*(star?.29:.10),bottom:foot.y+radius*.72,
      weight:star?17:model.piece.role==='k'?6:1})
  }
  for(const {x,y} of flight){
    const r=unit*.65
    obstacles.push({left:x-r,right:x+r,top:y-r,bottom:y+r,weight:19,path:true})
  }
  for(const s of [last?.to,last?.from]) {
    if(s==null)continue
    const p=stage.where(s)
    const r=unit*.46
    obstacles.push({left:p.x-r,right:p.x+r,top:p.y-r,bottom:p.y+r,weight:10})
  }
  // Squares still need to be visible during a drop, a castle and promotion.
  // A visible corner of the board has priority over proximity to a speaker.
  for(const s of keepClear){
    const r=unit*.23
    const p=stage.where(s)
    obstacles.push({left:p.x-r,right:p.x+r,top:p.y-r,bottom:p.y+r,weight:240})
  }
  const x=anchor.x
  const w=stage.width,h=stage.height
  const {left:min=0,right:max=w,caption}=space
  const best={score:Infinity,left:0,top:0,below:false,stem:0,attached:false,crowded:false}
  const offsets=keepClear.length?[0,.36,-.36,.76,-.76,1,-1,1.36,-1.36,2,-2,4,-4]:[0,.36,-.36,.76,-.76,1,-1]
  const steps=keepClear.length?[0,-.2,.39,.83,1.27,1.77,2.3,3.1,4.2,5.7,11]:[0,-.2,.39,.83,1.27,1.77,2.3,3.1,4.2]
  for(const below of [false,true]){
    const near=below?base.y+.30*unit+12:anchor.y-height-.20*unit-12
    for(const shift of offsets){
      const left=clamp(x-width/2+shift*width,min+6,max-width-6)
      for(const travel of steps){
        const top=clamp(near+(below?1:-1)*travel*unit,4,h-height-4)
        const stem=clamp(x-left,19,width-19)
        const dx=Math.abs(left+stem-x),dy=Math.abs(top-near)
        let score=(dx+dy)/unit+Math.abs(left+width*.5-x)/width*.9+Number(below)*.11
        let crowded=false,occlusion=0
        for(const b of obstacles){
          const overlapX=Math.min(b.right,left+width)-Math.max(b.left,left)
          const overlapY=Math.min(b.bottom,top+height)-Math.max(b.top,top)
          if(overlapX>-8&&overlapY>-8) crowded=true
          if(overlapX<=0||overlapY<=0)continue
          const cost=b.weight*(3+8*overlapX*overlapY/(unit*unit))
          // A pause gives many samples of one head near the destination.
          // The worst obstruction matters, even if it lasts only a frame.
          if(b.path)occlusion=Math.max(occlusion,cost)
          else score+=cost
        }
        score+=occlusion*3
        if(score<best.score) Object.assign(best,{score,left,top,below,stem,crowded,attached:!flight.length&&dx<15&&dy<unit*.65})
      }
    }
  }
  // On tall phones there can be room between the player row and the
  // farthest crowns. Keep a clear, attached bubble close to its speaker.
  if(caption&&(!caption.live||!best.attached||best.crowded)) {
    const bottom=Math.max(0,Math.min(unit*.45,...obstacles.map(b=>b.top)))-4
    if(bottom-caption.top>=height) {
      return {...best,attached:false,left:(w-width)/2,top:(caption.top+bottom-height)/2}
    }
  }
  return best
}
