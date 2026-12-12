// Characterize latency and energy over both seeded takes.
import { sample, Hz } from '../foley/instruments.ts'
const instruments='wood knock stamp cork glass string glove clap paper whisper air felt ratchet reel shutter ascend descend spring reverse skid hinge yap chirp mutter ask hic gasp grunt aria squeak hum'
console.log('instrument  duration   peaks (ms)    centroid (ms)  integrated RMS (dB over 1s)')
for(const name of instruments.split(' ')){
  const stats = [0,1].map(take=>{
    const clip=sample(name,take)
    let peak=0,energy=0,centroid=0
    for(const [i,x] of clip.entries()){
      if(Math.abs(x)>Math.abs(clip[peak]))peak=i
      energy+=x*x
      centroid+=i*x*x
    }
    return [clip.length*1000/Hz,peak*1000/Hz,centroid/energy*1000/Hz,10*Math.log10(energy/Hz)]
  })
  console.log(name.padEnd(12), String(stats[0][0]).padStart(4),...[1,2,3].map(i=>stats.map(t=>t[i].toFixed(i===3?1:0).padStart(6)).join(' ')))
}
