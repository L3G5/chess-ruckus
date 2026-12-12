import { Vector3 } from 'three'
import { mockCanvas } from '../ru-sketch-props/rehearse'
import { VariantProps } from '../ru-variant-props'
import { Cast, styles } from '../ru-variant-props/rehearse'
import { specialPlays, type VariantId } from '../russian-comedy/variants'
import { cues, shows } from './rehearsal'

// The stage units are board squares. Compare contacts to the prop or
// moving glove, including the blades of the shears and the three columns.
const checks:Record<VariantId,[point:string,marks:number[],x?:number,y?:number][]> = {
  'postcard-pawn':[['A−',[.28,.53]],['B−',[1.3,1.59]],['Winter cap',[4.19,4.67]]],
  'postcard-knight':[['Oat bucket',[4.291,4.39,4.62]],['Wooden grip',[4.745]]],
  'postcard-bishop':[['Evening edition',[3.18,5.26],-.469,.083],['Evening edition',[3.44,5.45],-.282,-.011],
    ['Evening edition',[3.73,5.64],-.087,-.097]],
  'postcard-rook':[['B−',[.31]],['A−',[5.25,5.45]]],
  'postcard-queen':[['A+',[1.32,3.22,3.42,5.21]]],
  'postcard-again':[['Belt buckle',[4.34]]],
  'house-king':[['Tumbler',[.32,2.32,4.391,4.56]],['Spray',[4.44]]],
  'house-rook':[['Sunflower',[3.235,3.365,3.515,3.665,3.815,3.983]]],
  'house-swap':[['Bedtime rabbit',[.29,5.5]],['Sleeping bear',[2.42,5.661]]],
  'house-across':[['Dressmaking scissors',[4.13]],['Dressmaking scissors',[5.31,5.53],0,.11]],
  'house-long':[['Puff',[2.724,2.84]]],
  'house-standard':[['Whiskers',[5.41,5.77]]],
}

mockCanvas()
const cast = new Cast(), props = new VariantProps()
const f = (x:number) => x.toFixed(3)
let count = 0, miss = 0
for(const show of shows()){
  const notes = cues(show)
  for(const [point,marks,x=0,y=0] of checks[show.id])for(const mark of marks) {
    const sound = notes.find(h=>!h.vocal&&h.mark===mark)!
    const pan = sound.offset/.56
    const measured:number[]=[]
    for(const style of styles)for(const seed of [42,43]){
      const take=cast.take(specialPlays.get(show.id)!,mark,style,seed)
      let ref
      if(point.length===2){
        const player=take.cast[point[0]==='A'?0:1]
        player.root.updateMatrixWorld(true)
        ref=player.handAnchor(point[1]==='+'?1:-1)
      }else{
        props.update(show.id,take.line,take.t,take.cast,take.poses,style)
        props.root.updateMatrixWorld(true)
        ref=props.root.getObjectByName(point)!
      }
      const pos=new Vector3(x,y,0).applyMatrix4(ref.matrixWorld)
      measured.push(pos.x)
      miss=Math.max(miss,Math.abs(pos.x-pan))
      count++
    }
    console.log(show.id.padEnd(16),mark,point,'sound',f(pan),'observed',f(Math.min(...measured)),f(Math.max(...measured)))
  }
}
console.log(count,'poses, largest difference in stage X',f(miss))
props.dispose()
cast.dispose()
