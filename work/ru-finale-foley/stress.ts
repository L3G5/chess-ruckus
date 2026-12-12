import { sample, Hz, isVoice } from '../foley/instruments'
import { cues, shows } from './rehearsal'

const cases = new Map<string,number>()
let clips = 0, voices = 0, margin = Infinity
function issue(where:string, gap:number) {
  margin = Math.min(margin,gap)
  if(gap<19) cases.set(where,Math.min(gap,cases.get(where) ?? Infinity))
}
for(let seed=0;seed<256;seed++) {
  for(const show of shows(seed,2)){
    const hits=cues(show)
    clips++
    let prior = 0
    for (const hit of hits){
      const {start,duration} = show.beats[hit.i]
      const onset = (hit.at-(hit.attack ?? 0))*1000
      const ms = 1000*sample(hit.sound,hit.take).length/Hz/hit.rate
      const id = [show.id,hit.mark,hit.sound].join(' ')
      if(isVoice(hit.sound)) {
        voices++
        issue(id+' vocal before line',onset-start-3)
        issue(id+' vocal to end',start+duration-onset-ms)
        issue(id+' vocal gap',onset-prior)
        prior=onset+ms
      } else issue(id+' effect before line',onset-start-3)
    }
  }
}
console.log(clips,'scores at 2× with',voices,'vocal accents')
for(const [id,diff] of cases) console.log(id,diff.toFixed(2),'ms')
console.log('minimum clearance',margin.toFixed(2),'ms')
