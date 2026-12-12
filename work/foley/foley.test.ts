import assert from 'node:assert/strict'
import { test } from 'node:test'
import { contactAt, dropAt, moveDuration, promotionAt, variantCount } from '../choreography/index'
import type { MoveSpec, Role } from '../choreography/index'
import { Foley } from './index'
import type { Cue } from './index'
import { Hz, isVoice } from './instruments'
import { render } from './render'
import { scoreConversation, scoreCue, scoreMove } from './score'
import type { Score } from './score'

// Exercise the same stereo mixer in CI without requiring an audio device.
const offline = {
  createBuffer(channels: number, length: number) {
    const data = Array.from({ length: channels }, () => new Float32Array(length))
    return { getChannelData: (i: number) => data[i] }
  },
} as unknown as BaseAudioContext

const roles: Role[] = ['p','n','b','r','q','k']
const cues: Cue[] = ['select','place','ui','slap','mock','rude','parcel','shuffle','check','mate','win','draw','talk']

function peak(data: Float32Array) {
  return data.reduce((max, x) => Math.max(max, Math.abs(x)), 0)
}

function measure(s: Score, pan = 0) {
  const clip = render(offline, s, pan)
  const left = clip.getChannelData(0), right = clip.getChannelData(1)
  const crest = Math.max(peak(left), peak(right))
  const rms = Math.sqrt(left.reduce((sum, l, i) => sum + l * l + right[i] ** 2, 0) / (2 * left.length))
  assert.ok(crest > .045 && crest < .76, 'peak ' + crest)
  // A sustained vowel occupies more of the clip than a single impact,
  // particularly at fast speed. Allow a 3:1 crest factor for voiced clips.
  const ratio = s.hits.some(h => isVoice(h.sound)) ? 3 : 4
  assert.ok(rms > .002 && rms < .045 && crest > rms * ratio, 'RMS ' + rms)
  for (const track of [left, right]) {
    assert.ok(track[0] === 0 && peak(track.subarray(-32)) < .0001)
  }
  return [crest, rms]
}

test('render every routine, capture, special and cue at full volume', t => {
  const measurements: number[][] = []
  const play = (s: Score, pan: number) => measurements.push(measure(s, pan))
  for (const fast of [false,true]) for (const seed of [71, 921, -789]) {
    const pan = seed === 71 ? -1 : seed === 921 ? 0 : 1
    const move = (spec: MoveSpec) => play(scoreMove(spec, moveDuration(spec) * (fast ? .55 : 1)), pan)
    for (const role of roles) {
      const spec = { role, seed, distance: 2.4 }
      for (let variant = 0; variant < variantCount(role); variant++) move({ ...spec, variant })
      for (const captured of roles) {
        if (captured !== 'k') {
          move({ ...spec, captured })
          move({ ...spec, captured, encore:true })
          move({ ...spec, captured, encore:true, slow:true })
        }
      }
      move({ ...spec, reduced: true })
      if (role !== 'k') move({ ...spec, special: 'drop' })
      play(scoreCue('talk', role, seed, fast), pan)
    }
    move({ role:'n', seed, distance:2, captured:'q', cheeky:true })
    move({ role:'q', seed, distance:4, captured:'n', cheeky:true })
    move({ role:'k', seed, distance:2, special:'castle' })
    move({ role:'k', seed, distance:1, special:'castle960' })
    move({ role:'k', seed, distance:0, special:'castle960', stationary:'king' })
    move({ role:'k', seed, distance:2, special:'castle960', stationary:'rook' })
    for(const promotion of ['q','n','b','r'] as const) {
      move({ role:'p', seed, distance:1, special:'promotion', promotion })
      move({ role:'p', seed, distance:1.4, special:'promotion', promotion, captured:'r' })
    }
    if(!fast)for(const role of roles)for(const partner of roles)
      play(scoreConversation(role,partner,seed,3750),pan)
    move({ role:'p', seed, distance:1.4, special:'enPassant', captured:'p' })
    for (const cue of cues) play(scoreCue(cue, 'p', seed, fast), pan)
  }
  const db = (n: number) => (20 * Math.log10(n)).toFixed(1)
  const peaks = measurements.map(m => m[0]), rms = measurements.map(m => m[1])
  t.diagnostic(measurements.length + ' clips, peak ' + db(Math.max(...peaks)) +
    ' dBFS, RMS ' + db(Math.min(...rms)) + ' to ' + db(Math.max(...rms)) + ' dBFS')
})

test('turning off antics preserves physical movement and separately enabled dialogue', () => {
  const spec = { role:'n' as const, seed:7, variant:6, distance:2.24 }
  assert.ok(scoreMove(spec, 822).hits.some(h => h.sound === 'hic'))
  const muted = scoreMove(spec, 822, false)
  assert.ok(muted.hits.every(h => !isVoice(h.sound)))
  assert.ok(muted.hits.some(h => h.sound === 'wood'))
  assert.ok(scoreCue('talk', 'n', 93, false, false).hits.some(h => h.sound === 'hic'))
  for (const fast of [false, true]) {
    const s = scoreCue('slap', 'p', 92, fast)
    const swing = s.hits.find(h => h.sound === 'glove')!
    assert.ok(Math.abs((swing.at + .123) / s.seconds - .422) < .001)
  }
})

test('all 60 duets differ and align at contact even at fast speed', () => {
  const exchanges = new Set<string>()
  for (const role of roles) {
    for (const captured of roles) for (const encore of [false,true]) {
      if (captured === 'k') continue
      const spec = { role, captured, distance: 2, seed: 8, encore }
      const { hits } = scoreMove(spec, 453)
      assert.ok(hits.some(h => h.sound === 'knock' && h.at === contactAt * .453))
      exchanges.add(JSON.stringify(hits.slice(1,3).map(h => [h.sound,h.at,h.rate])))
    }
  }
  assert.equal(exchanges.size, 60)
  const pawn = { role:'p' as const, distance:1, seed:8 }
  assert.ok(scoreMove({ ...pawn, special:'drop' }, 1000).hits.some(h => h.at === dropAt))
  assert.ok(scoreMove({ ...pawn, special:'promotion' }, 1000).hits.some(h => h.at === promotionAt))
})

test('missed swing leaves an audible gap, pan mirrors, seeds repeat and vary', () => {
  const score = scoreCue('slap', 'p', 482)
  const left = render(offline, score, -1).getChannelData(0)
  const right = render(offline, score, 1).getChannelData(0)
  assert.ok(peak(left) > peak(right) * 1.5)
  assert.ok(peak(left.subarray(Hz * .9, Hz * 1.18)) < .0001)
  assert.ok(peak(left.subarray(Hz * 1.2)) > .03)
  assert.deepEqual(scoreCue('slap','p',482), score)
  assert.notDeepEqual(scoreCue('slap','p',483), score)
})

test('headless, locked, muted, disposed and unavailable audio all leave play alone', () => {
  const foley = new Foley()
  for (const volume of [1, 0, Number.NaN, 1]) {
    foley.configure(true, volume)
    foley.unlock()
    foley.cue('parcel')
    foley.move({ role:'n', distance:2, seed:2 }, 800)
    foley.stop()
  }
  foley.dispose()
  foley.unlock()
  foley.dispose()
})
