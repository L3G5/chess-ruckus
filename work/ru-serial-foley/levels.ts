import { levels, programs, stereo } from '../ru-stage-foley/rehearsal'
import { takes } from './rehearsal'

function report(name:string, rows:{key:string,peak:number,rms:number,tail:number}[]) {
  console.log(name,rows.length)
  for (const field of ['peak','rms','tail'] as const) {
    const sorted = rows.sort((a,b) => a[field] - b[field])
    const edges = [sorted[0], sorted[1], sorted[Math.floor(rows.length/2)], sorted[rows.length-2],sorted[rows.length-1]]
    console.log(field, ...edges.map(x => x.key + ' ' + (20*Math.log10(x[field])).toFixed(2)))
  }
}
for (const voices of [true,false]) {
  const name = voices ? 'full' : 'props'
  report('stage '+name,programs(42).map(({id,mix,totalMs}) =>
    ({key:id,...levels(stereo(mix(voices),0),totalMs)})))
  for (const [seed,ms,pan] of [[42,2100,0],[221,1400,-1],[17,3000,1],[23,1400,0]]) {
    report('serial '+name+' '+ms+'ms '+pan,takes.map(({key,mix}) =>
      ({key,...levels(stereo(mix(seed,ms,voices),pan),ms)})))
  }
}
