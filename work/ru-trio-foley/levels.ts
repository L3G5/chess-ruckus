import { programs, stereo, levels } from '../ru-stage-foley/rehearsal'
import { shows } from './rehearsal'

const db = (v:number) => (20*Math.log10(v)).toFixed(2)
const median = (a:number[]) => a.sort((a,b) => a-b)[Math.floor(a.length/2)]
for (const voices of [true,false]) {
  const reference = programs(42).filter(s => !s.id.includes('/'))
    .map(({mix,totalMs}) => levels(stereo(mix(voices),0),totalMs).rms)
  console.log('duo RMS median', db(median(reference)),voices ? 'with voices' : 'without voices')
  for (const [seed,speed,pan,pauses] of [[42,1,0,false],[6,2,-1,false],[75,1.5,1,true],[29,.75,0,true]] as const) {
    const clips = shows(seed,speed,pauses)
    console.log('seed',seed,'speed',speed,'pan',pan,'extra pauses',pauses)
    const measurements = clips.map(({id,mix,totalMs}) => {
      const score = mix(voices)
      const {peak,tail,rms} = levels(stereo(score,pan),totalMs)
      if (speed === 1) console.log(id,score.hits.length,'hits, peak',db(peak),'rms',db(rms),'tail',db(tail))
      return {peak,tail,rms}
    })
    console.log('max peak',db(Math.max(...measurements.map(m=>m.peak))),
      'median RMS',db(median(measurements.map(m=>m.rms))),
      'max tail',db(Math.max(...measurements.map(m=>m.tail))))
  }
}
