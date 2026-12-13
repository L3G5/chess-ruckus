import { Hz, sample } from './instruments'
import type { Score } from './score'

/** One stereo buffer per action. Scheduling an entire performance in one go
 * keeps sync through dropped frames and means stop() also silences reflections. */
export function render(context: BaseAudioContext, score: Score, pan: number) {
  const parts = score.hits.map(hit => ({
    ...hit,
    start: Math.round(Hz * (hit.at - (hit.attack ?? 0))),
    data: sample(hit.sound, hit.take),
  }))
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
