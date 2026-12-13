import { Hz, sample } from './instruments'
import type { Score } from './score'

// A sampled instrument can mark a complete number of cycles after the
// hammer strike. Loop just that region so a stretched shot does not
// play the attack twice or bend the pitch. Damp in the last 18 ms.
function held(data:Float32Array,seconds:number,start:number,period:number,rate:number){
  const first=Math.round(start*Hz),cycle=Math.round(period*Hz)
  if(seconds<=0||cycle<1||first<0||first+cycle>data.length)return data
  const length=Math.round(seconds*rate*Hz),note=new Float32Array(length)
  const release=Math.max(1,Math.round(.018*rate*Hz))
  // Let the final damping stay audible at quarter-speed in a long take.
  const decay=Math.min(1.18,2.45/seconds)
  for(let i=0;i<length;i++){
    const pos=i<first?i:first+(i-first)%cycle
    const elapsed=Math.max(0,i-first)/(Hz*rate)
    const envelope=Math.exp(-decay*elapsed)*Math.min(1,(length-i-1)/release)
    note[i]=data[pos]*envelope
  }
  return note
}

/** One stereo buffer per action. Scheduling an entire performance in one go
 * keeps sync through dropped frames and means stop() also silences reflections. */
export function render(context: BaseAudioContext, score: Score, pan: number) {
  const parts = score.hits.map(hit => ({
    ...hit,
    start: Math.round(Hz * (hit.at - (hit.attack ?? 0))),
    data: sample(hit.sound, hit.take),
  }))
  for(const part of parts)if(part.sustain){
    const {until,start,period}=part.sustain
    const stop=parts.find(other=>other.sound===until&&other.at>part.at)
    if(stop)part.data=held(part.data,stop.at-part.start/Hz,start,period,part.rate)
  }
  const end = Math.max(0, ...parts.map(p => p.start + Math.ceil(p.data.length / p.rate)))
  const clip = context.createBuffer(2, end + Math.round(.105 * Hz), Hz)
  const left = clip.getChannelData(0), right = clip.getChannelData(1)
  const center = Number.isFinite(pan) ? Math.max(-1, Math.min(1, pan)) * .61 : 0
  for (const { start, data, rate, gain, offset } of parts) {
    const angle = (Math.max(-.92, Math.min(.92, center + offset)) + 1) * Math.PI / 4
    const l = Math.cos(angle) * gain, r = Math.sin(angle) * gain
    // Seeking into an attack skips the elapsed samples. Restarting the
    // whoosh here would put the audible slap after the glove had passed.
    const skipped=Math.max(0,-start)
    for (let i = start+skipped, pos = skipped*rate; pos < data.length - 1; i++, pos += rate) {
      const ix = Math.floor(pos)
      const fade=skipped?Math.min(1,i/(Hz*.003)):1
      const value = (data[ix] + (pos - ix) * (data[ix + 1] - data[ix])) * fade
      left[i] += l * value
      right[i] += r * value
    }
  }

  // Short, dark, asymmetric reflections from the study. No hanging reverb.
  let l = 0, r = 0
  for (let at = 231; at < left.length; at++) {
    l += .37 * (.14 * right[at - 231] + (at >= 732 ? .075 * left[at - 732] : 0) - l)
    r += .37 * ((at >= 337 ? .12 * left[at - 337] : 0) + (at >= 886 ? .08 * right[at - 886] : 0) - r)
    left[at] += l
    right[at] += r
  }
  return clip
}
