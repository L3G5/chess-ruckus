import { actors } from '../ru-finale-foley/mix'
import { shows, cues } from './rehearsal'
import { scoreLive } from '../ru-stage-foley'
import type { Role } from '../chess'

// Guest voices follow the cast of both Bughouse boards. Try every pawn in
// expanded roles too, so a long aria or a slow mumble still has room.
const min = new Map<string,[number,string]>()
const guests = (['p','r','n','b','q'] as Role[]).flatMap(role=>actors
  .filter(actor=>actor.role===role || actor.role==='p')
  .map(({name})=>({role,name})))
const royalty = actors.filter(p=>p.role==='k')
let count=0, accents=0

for (const show of shows(42,2)) {
  const { id, key, row, beats, ms } = show
  for (const guest of guests) {
    if(key!=='deliverAgain'&&guest.role!==show.pair[0].role)continue
    for(let seed=0;seed<32;seed++){
      const king=royalty[seed%royalty.length]
      const pair=[guest,king] as const
      const mix=(voices=true)=>scoreLive(key,row,seed,beats,pair,ms,voices)
      let last=0
      for(const note of cues({...show,mix})) {
        const {start,duration}=beats[note.i]
        const gap=Math.min(note.onset-start-3,note.vocal ? Math.min(note.onset-last,start+duration-note.end) : Infinity)
        if(gap < (min.get(id)?.[0]??Infinity)) min.set(id,[gap,[guest.role,guest.name,king.name,seed,note.sound,note.mark].join(' ')])
        if(note.vocal) {
          last=note.end
          accents++
        }
      }
      count++
    }
  }
}
console.log(count+' scenes, '+accents+' voice cues at 2x.')
for(const [id,[gap,part]] of [...min].sort((a,b)=>a[1][0]-b[1][0])) console.log(id,gap.toFixed(2)+' ms',part)
