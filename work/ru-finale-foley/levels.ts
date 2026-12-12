import { Hz, isVoice, sample } from '../foley/instruments'
import { levels, reference, stereo } from './mix'
import { db, median, shows, cues } from './rehearsal'

const decibel = (v:number) => db(v).toFixed(2)
for (const voices of [true,false]) {
  const ref = reference(voices)
  console.log('Duo RMS reference',decibel(median(ref)),voices ? 'with voices' : 'without voices')
  for (const [seed,speed,pan,pause] of [[42,1,0,false],[46,2,-1,false],[19,2,1,false],[12,1.5,1,true],[9,.75,0,true]] as const) {
    console.log('seed',seed,'speed',speed,'pan',pan,'extra pauses',pause)
    const list = shows(seed,speed,pause).map(show => {
      const {id,mix,beats,totalMs} = show
      const score = mix(voices)
      const {peak,tail,rms} = levels(stereo(score,pan),totalMs)
      if (speed === 1) console.log(id,score.hits.length,'events, peak',decibel(peak),'rms',decibel(rms),'tail',decibel(tail))
      if (voices) {
        let lastEnd = 0
        for (const hit of cues(show).filter(h => isVoice(h.sound))) {
          const {start,duration} = beats[hit.i]
          const onset = (hit.at - (hit.attack ?? 0))*1000
          const end = onset+sample(hit.sound,hit.take).length*1000/Hz/hit.rate
          if (onset < start || end > start+duration) console.log(id,hit.mark,'out of line',Math.round(onset-start),Math.round(start+duration-end))
          if (onset<lastEnd) console.log(id,hit.mark,hit.sound,'overlap',Math.round(lastEnd-onset))
          lastEnd = end
        }
      }
      return {peak,tail,rms,id}
    })
    const peak = list.sort((a,b) => b.peak-a.peak)[0]
    const tail = list.sort((a,b) => b.tail-a.tail)[0]
    const avg = median(list.map(m=>m.rms))
    console.log('max peak',peak.id,decibel(peak.peak),'max tail',tail.id,decibel(tail.tail),
      'median RMS',decibel(avg),'delta',decibel(avg/median(ref)))
  }
}
