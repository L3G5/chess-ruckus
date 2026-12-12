import { stereo, levels } from '../ru-finale-foley/mix'
import { shows, db, median, reference } from './rehearsal'

const f = (v:number) => db(v).toFixed(2)
const full = process.argv.includes('--full')
const timings = full ? [3600,2300,2400,1800,2556,1633,7200,14400] : [3600,2300,1800,1633]
for (const voices of [true,false]) {
  const ref = median([42,43,44].flatMap(s=>reference(voices,s)))
  console.log(voices ? 'With voices' : 'Without voices','median reference RMS',f(ref))
  for (const ms of timings) {
    const readings: (ReturnType<typeof levels> & {id:string,seed:number,pan:number})[] = []
    for (const seed of full?[42,43,44,47,59,64,826,1213,8536]:[42,43,44]) {
      for (const pan of full?[-1,0,1]:[0]) for (const {id,mix} of shows(seed,ms)) {
        const s = mix(voices)
        const {peak,rms,tail} = levels(stereo(s,pan),ms)
        readings.push({id,seed,peak,rms,tail,pan})
        if(ms===3600 && pan===0 && seed===42)
          console.log(id.padEnd(12),s.hits.length,'hits   peak',f(peak),' RMS',f(rms),'tail',f(tail))
      }
    }
    const worst = (kind:'peak'|'tail'|'rms')=>{
      const w = readings.sort((a,b)=>b[kind]-a[kind])[0]
      return w.id+' '+f(w[kind])
    }
    const mid = median(readings.map(r=>r.rms))
    console.log(ms+' ms', readings.length,'renders   max peak',worst('peak'),'max tail',worst('tail'),'max RMS',worst('rms'),'median RMS',f(mid),'reference delta',f(mid/ref))
  }
}
