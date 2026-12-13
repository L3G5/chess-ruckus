import assert from 'node:assert/strict'
import { test } from 'node:test'
import { reactionDuration } from '../choreography'
import { Hz, isVoice, sample } from '../foley/instruments'
import { scoreCue } from '../foley/score'
import { ensembleTakes } from '../ru-ensemble'
import { levels, stereo } from '../ru-finale-foley/mix'
import { scoreEnsemble } from './index'
import { props } from './props'

test('the prop bank makes two normalized takes with clean ends and a bounded cache', () => {
  for (const name of Object.keys(props) as (keyof typeof props)[]) {
    const a = sample(name, 0), b = sample(name, 1)
    assert.notDeepEqual(a, b)
    assert.equal(a, sample(name, 42))
    assert.equal(b, sample(name, 43))
    for (const data of [a,b]) {
      assert.ok(data.length < .18 * Hz)
      assert.ok(data[0] === 0 && data.at(-1) === 0)
      assert.equal(data.reduce((m,x) => Math.max(m, Math.abs(x)), 0), 1)
    }
  }
})

test('all ten performances repeat exactly and follow the three gestures without extra voices', () => {
  const rhythms = new Set<string>()
  for (const [take, {cues}] of ensembleTakes.entries()) for (const mate of [false,true]) {
    const ms = reactionDuration(mate ? 'mate' : 'check')
    const score = scoreEnsemble(take, mate, 68, ms)
    const repeat = scoreEnsemble(take, mate, 68, ms)
    const tracks = stereo(score, 0)
    assert.deepEqual(score, repeat)
    assert.deepEqual(tracks, stereo(repeat, 0))
    assert.notDeepEqual(score.hits, scoreEnsemble(take, mate, 69, ms).hits)
    assert.equal(score.seconds, ms / 1000)
    assert.ok(score.hits.every(h => !isVoice(h.sound) && h.at < score.seconds * .8))
    assert.ok(score.hits.some(h => h.offset < 0) && score.hits.some(h => h.offset > 0))
    rhythms.add(score.hits.map(h => [h.sound,h.at / score.seconds,h.rate].join('/')).join(' '))
    for (const cue of cues) {
      const at = score.seconds * cue
      assert.ok(score.hits.some(h => h.at === at))
      const slice = tracks.map(x => x.subarray((at - .018) * Hz, (at + .025) * Hz))
      assert.ok(levels(slice, 43).peak > .015)
    }
  }
  assert.equal(rhythms.size, 10)
})

test('the chess cue stays in front on both board clocks and the library clears on time', () => {
  for (const take of ensembleTakes.keys()) for (const kind of ['check','win','mate'] as const) {
    const mate = kind !== 'check'
    const duration = reactionDuration(mate ? 'mate' : 'check')
    for (const rate of [1, 1 / .71, 1.5, 2]) {
      const seed = take + 713
      const ms = duration / rate
      const score = scoreEnsemble(take, mate, seed, ms)
      const cue = scoreCue(kind, 'k', seed + 73, false, true, 1 / rate)
      const old = levels(stereo(cue, 0), ms)
      const props = levels(stereo(score, 0), ms)
      assert.ok(props.peak > .045 && props.peak < .24 && props.tail < .01)
      assert.ok(props.rms > .003 && props.rms < old.rms)
      cue.hits.push(...score.hits)
      const mixed = levels(stereo(cue, 0), ms)
      assert.ok(mixed.peak < .38 && mixed.rms < 1.3 * old.rms)
    }
  }
})

test('the pancake has a silent flight and no return after the splat', () => {
  for (const mate of [false,true]) {
    const ms = reactionDuration(mate ? 'mate' : 'check')
    const score = scoreEnsemble(ensembleTakes.findIndex(s => s.id === 'pancake'), mate, 17, ms)
    const impact = score.hits.find(h => h.sound === 'splat')!
    const gap = stereo(score, 0).map(x => x.subarray((impact.at - .072) * Hz, (impact.at - .012) * Hz))
    assert.ok(levels(gap, 60).peak < .001)
    assert.ok(!score.hits.some(h => h.at > impact.at))
  }
})

test('unknown takes and unusable durations stay silent', () => {
  for (const take of [-1, .5, ensembleTakes.length, NaN]) {
    assert.equal(scoreEnsemble(take, false, 0, 830).hits.length, 0)
  }
  for (const ms of [-1,0,NaN,Infinity]) {
    const score = scoreEnsemble(0, false, 1, ms)
    assert.equal(score.hits.length, 0)
    assert.equal(score.seconds, 0)
  }
})
