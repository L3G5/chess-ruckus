import { Cast,mockCanvas,styles } from './rehearse'
import { Box3, Vector3 } from 'three'

mockCanvas()
const group=new Cast()
const times:Record<string,number[]>={
  'office-hours':[.3,.573,4.8],'quiet-hours':[2.15,2.4,3.226],'summer-guest':[1.51,4],
  'lights-out':[2.1,2.46],'anybody-home':[2.85],'to-let':[1.53,3.77],
  'lower-bunk':[.8,1.3],'curtain-call':[1.5,2.6],'pay-talk':[1.65,3.67],
  'moving-day':[2.12,2.65,3.95],'after-dinner':[.55,2.77],'roof-leak':[.723,5.51],
  'pastry-case':[4.55,5],'counting-pawns':[1.4,4.52],'anonymous':[1.5,4.92],
  'kitchen-duty':[.23,.59,1.32],'monument':[1.33,4.75],'screen-test':[.6,3.96],
  'eye-test':[.58,1.37,4.36],'work-party':[2.13,2.37,2.5,2.95],
  'market-day':[4.6,5.89],'knitting':[.45,1.5,2.5,4.9],
}
const hand=new Vector3(), box=new Box3()
const pos = (v:Vector3)=>v.toArray().map(x=>x.toFixed(2)).join(' ')
for(const id of process.argv.length>2?process.argv.slice(2):Object.keys(times)){
  console.log(id)
  for(const t of times[id]){
    console.log('at',t)
    for(const style of styles){
      const {cast}=group.take(id,t,style)
      const marks=cast.map(actor=>{
        actor.root.updateMatrixWorld(true)
        const p=[-1,1].map(s=>pos(hand.set(0,.016,.04).applyMatrix4(actor.handAnchor(s===-1?-1:1).matrixWorld)))
        box.setFromObject(actor.head,true)
        return p.join(' / ')+' | '+pos(box.getCenter(hand))+' top '+box.max.y.toFixed(2)
      })
      console.log(style.padEnd(9),marks.join('    '))
    }
  }
}
group.dispose()
