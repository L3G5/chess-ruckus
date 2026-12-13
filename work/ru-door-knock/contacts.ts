/** Dense poses near the two impacts, in square units. */
import { models, gap, styles, studio } from './model'

const poses = [.25,.283,.293,.305,.316,.333,.372,.424,.44,.454,.467,.474,.482,.49,
  .495,.5,.505,.51,.515,.52,.535,.555]
studio(()=>{
  for (const style of styles) {
    let minBody = Infinity, minFist = Infinity, maxError = 0
    let bodyAt = 0, gloveAt = 0, count = 0
    for (const side of [-1,1] as const) {
      for (const seed of [42,43,44,45]) {
        const busy = seed > 43
        const { pawn, rook, draw, dispose } = models(style,seed,side,busy,busy ? .81 : .348,busy,process.argv.includes('--photo'))
        const fist = pawn.handAnchor(side)
        for (const t of poses) {
          draw(t)
          const contact = gap(fist,rook.root).dist
          const other = gap(pawn.root,rook.root,fist).dist
          if (t === .293 || t === .5) maxError = Math.max(maxError,Math.abs(contact))
          if (other < minBody) {minBody=other;bodyAt=t}
          if (contact < minFist) {minFist=contact;gloveAt=t}
          count++
        }
        dispose()
      }
    }
    console.log({style,count,minBody,bodyAt,minFist,gloveAt,maxError})
  }
})
