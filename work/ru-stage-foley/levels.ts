import { levels, programs, stereo } from './rehearsal'

const db = (x: number) => (20*Math.log10(x)).toFixed(2)
for (const [seed,speed,pan] of [[42,1,0],[2026,2,-1],[321,1.6,1],[3,.85,0]]) {
  console.log('seed',seed,'speed',speed,'pan',pan)
  for (const voices of [true,false]) {
    const clips = programs(seed,speed).map(({id,mix,totalMs}) => {
      const score = mix(voices)
      return {id, ...levels(stereo(score,pan),totalMs)}
    })
    console.log(clips.length, voices ? 'full':'props')
    for (const which of ['peak','rms','tail'] as const) {
      const sorted = clips.sort((a,b)=>a[which]-b[which])
      const edges = [sorted[0],sorted[1],sorted[Math.floor(sorted.length/2)],sorted[sorted.length-2],sorted[sorted.length-1]]
      console.log(which,...edges.map(c=>c.id+' '+db(c[which])))
    }
  }
}
