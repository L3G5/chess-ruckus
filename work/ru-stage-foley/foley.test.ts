import assert from 'node:assert/strict'
import test from 'node:test'
import { isVoice, type Sound } from '../foley/instruments'
import { personalLine } from '../foley/speech'
import { scoreLive, scoreSketch } from './index'
import { actors, levels, programs, stereo } from './rehearsal'

const shows = programs(42)
function cues(id: string, voices = false) {
  const {beats,mix} = shows.find(show => show.id === id)!
  return mix(voices).hits.map(hit => {
    const ms = hit.at * 1000
    const i = beats.findIndex(b => ms >= b.start && ms < b.start + b.duration)
    assert.ok(i >= 0, id)
    const mark = i + (ms - beats[i].start) / beats[i].duration
    return {...hit, mark:Number(mark.toFixed(4))}
  })
}

const marks = (id: string, sound: Sound) =>
  cues(id).filter(h => h.sound === sound).map(h => h.mark)

test('every turn keeps its speaker, every routine has an individual prop score', () => {
  const rhythms = new Set<string>(), textures = new Set<string>()
  for (const {id,beats,cast,mix,totalMs} of shows) {
    const score = mix()
    assert.equal(score.seconds,totalMs / 1000)
    assert.deepEqual(score,mix())
    const props = cues(id)
    assert.ok(props.length,id)
    assert.deepEqual(mix(false).hits,score.hits.filter(h => !isVoice(h.sound)),id)
    rhythms.add(props.map(h => h.sound + '@' + h.mark).join(','))
    textures.add(props.map(h => h.sound).join(','))
    for (const {start,duration,speaker} of beats) {
      const {role,name} = cast[speaker]
      const notes = personalLine(role,name)!
      assert.ok(score.hits.some(h => isVoice(h.sound) && h.at*1000 >= start && h.at*1000 < start+duration
        && Math.sign(h.offset) === (speaker ? 1 : -1) && notes.some(([s]) => s === h.sound)),id+' '+name)
    }
  }
  assert.equal(shows.length,28 + 135 + 72 + 104)
  assert.equal(rhythms.size,shows.length)
  assert.ok(textures.size >= 120 + 104)
})

test('the two companies have 64 distinct deliveries in the same role on stage', () => {
  const parts = new Set<string>()
  const beats = [{start:0,duration:1560,speaker:0},{start:1560,duration:2110,speaker:1}] as const
  for (const actor of actors) {
    const score = scoreLive('deliver',5,43,beats,[actor,{role:'k',name:'Edwin'}],3670)
    const first = score.hits.filter(h => isVoice(h.sound) && h.at < 1.56)
    assert.equal(first.length,2)
    parts.add(first.map(h => [h.sound,h.gain,h.rate].join(' ')).join(','))
  }
  assert.equal(parts.size,64)
})

test('late radiator, traveling tick, teaspoon after a pause and repeated dance count', () => {
  assert.deepEqual(marks('quiet-hours','knock'),[2.167,2.395,2.623,3.226])
  assert.deepEqual(marks('lights-out','shutter'),[2.461])
  const ticks = cues('lights-out').filter(h => h.sound === 'knock')
  assert.equal(ticks.length,20)
  for (const t of ticks) assert.equal(Math.sign(t.offset),t.mark < 2.461 ? -1 : 1)
  const spoon = cues('anybody-home',true)
  assert.ok(!spoon.some(h => h.mark > 2.56 && h.mark < 2.88))
  assert.deepEqual(marks('anybody-home','glass'),[2.88,2.949])
  const strings = cues('pas-de-deux').filter(h => h.sound === 'string')
  const chord = (mark:number) => strings.filter(h => h.mark === mark).map(h => h.rate)
  assert.deepEqual(chord(1.431),[1.25,1.5])
  assert.notDeepEqual(chord(1.431),chord(1.663))
  assert.deepEqual(chord(4.463),chord(4.711))
  assert.deepEqual(marks('pas-de-deux','glove'),[4.864])
})

test('prop impacts stay on the action across uneven line lengths', () => {
  assert.deepEqual(marks('moving-day','stamp'),[3.446])
  assert.deepEqual(marks('roof-leak','cork'),[.723,5.51])
  assert.deepEqual(marks('work-party','glass'),[2.121,2.197,2.278,2.355])
  assert.deepEqual(marks('market-day','cork'),[4.536,5.071,5.832])
  assert.deepEqual(marks('short-or-long','wood'),[2.397,2.876])
  assert.ok(!marks('knitting','knock').some(t => t > 2.195 && t < 2.987))
  assert.deepEqual(marks('castle/4','shutter'),[1.468])
  assert.deepEqual(marks('shuffle/5','knock'),[1.184,1.343])
  assert.deepEqual(marks('pass/4','spring'),[1.257])
  assert.deepEqual(marks('fork/5','wood'),[1.039,1.255,1.449])
  assert.deepEqual(marks('home/7','shutter'),[.531,1.066])
})

test('preview skips missing marks and rejects unknown scripts and rows', () => {
  const {beats,cast,totalMs} = shows[0]
  assert.equal(scoreSketch('__proto__',42,beats,cast,totalMs).hits.length,0)
  assert.equal(scoreLive('castle',-1,42,beats,cast,totalMs).hits.length,0)
  assert.equal(scoreSketch('market-day',42,[],cast,0).hits.length,0)
  const shorter = scoreSketch('lights-out',42,[{start:430,duration:1200,speaker:0}],cast,2140)
  assert.ok(shorter.hits.length && shorter.hits.every(h => h.at >= .43 && h.at < 1.63))
})

test('center and edge renders leave headroom with and without actors', t => {
  let maxPeak = 0, maxTail = 0, maxRms = 0, count = 0
  for (const [seed,speed,pan] of [[42,1,0],[321,1.6,1],[2026,2,-1]]) {
    for (const {id,mix,totalMs} of programs(seed,speed)) for (const voices of [true,false]) {
      const score = mix(voices)
      for (const hit of score.hits) {
        assert.ok(hit.at >= 0 && hit.at < score.seconds && Math.abs(hit.offset) < .75,id)
        assert.ok(hit.gain > 0 && hit.rate > 0 && hit.rate < 2.2,id)
      }
      const tracks = stereo(score,pan)
      for (const track of tracks) {
        assert.equal(track[0],0)
        assert.ok(track.subarray(-32).every(x => Math.abs(x)<.0001),id)
      }
      const {peak,tail,rms} = levels(tracks,totalMs)
      assert.ok(peak > .035 && peak < .4 && rms > .0007 && rms < .033 && tail < .03,id)
      maxPeak = Math.max(maxPeak,peak)
      maxTail = Math.max(maxTail,tail)
      maxRms = Math.max(maxRms,rms)
      count++
    }
  }
  const db = (x:number) => (20*Math.log10(x)).toFixed(2)
  t.diagnostic(`${count} renders, max peak ${db(maxPeak)} dBFS, RMS ${db(maxRms)} dBFS, tail ${db(maxTail)} dBFS`)
})
