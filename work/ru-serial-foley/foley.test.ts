import assert from 'node:assert/strict'
import test from 'node:test'
import { isVoice, type Sound } from '../foley/instruments'
import { personalLine } from '../foley/speech'
import { serialPose } from '../ru-serial-acting'
import { actors, levels, programs, stereo } from '../ru-stage-foley/rehearsal'
import { scoreSerial } from './index'
import { takes } from './rehearsal'

function cues(key: string) {
  const score = takes.find(t => t.key === key)!.mix()
  return score.hits.map(hit => ({...hit, mark:Number((hit.at / score.seconds).toFixed(4))}))
}
const marks = (key: string, sound: Sound) =>
  cues(key).filter(h => h.sound === sound).map(h => h.mark)

test('each of the 90 appearances has a distinct rhythm and deterministic prop mix', () => {
  const patterns = new Set<string>(), orders = new Set<string>()
  for (const {id,moment,key,mix,performer} of takes) {
    const score = mix()
    const {role,name} = performer(42)
    const line = personalLine(role,name)!
    assert.deepEqual(score,mix())
    assert.equal(score.seconds,2.1)
    assert.ok(score.hits.some(h => isVoice(h.sound) && line.some(([s]) => s === h.sound)),key)
    const quiet = mix(42,2100,false)
    assert.deepEqual(quiet.hits,score.hits.filter(h => !isVoice(h.sound)),key)
    assert.ok(quiet.hits.length,key)
    const props = cues(key).filter(h => !isVoice(h.sound))
    patterns.add(props.map(h => h.sound + '@' + h.mark).join(' '))
    orders.add(props.map(h => h.sound).join(' '))
    const changed = scoreSerial(id,moment,43,performer(42),2100)
    assert.deepEqual(changed.hits.map(h => h.at),score.hits.map(h => h.at))
    assert.notDeepEqual(changed.hits,score.hits)
    const longer = mix(42,3000)
    assert.deepEqual(longer.hits.map(({at,...h}) => h),score.hits.map(({at,...h}) => h))
  }
  assert.equal(takes.length,90)
  assert.equal(patterns.size,90)
  assert.ok(orders.size >= 80)
})

test('all 64 named performers keep distinct parts through their three stories', () => {
  const identities = new Set<string>()
  for (const actor of actors) {
    const parts = takes.filter(t => t.performer(42).role === actor.role)
    assert.equal(parts.length,15)
    const signature = parts.flatMap(({id,moment}) =>
      scoreSerial(id,moment,12,actor,1850).hits.filter(h => isVoice(h.sound))
        .map(h => [h.sound,h.gain,h.rate]))
    identities.add(JSON.stringify(signature))
  }
  assert.equal(identities.size,64)
})

test('the same objects lead to different physical outcomes', () => {
  assert.deepEqual(marks('iron/taken','stamp'),[.609])
  assert.deepEqual(marks('iron/move','glass'),[.55,.703])
  assert.deepEqual(marks('crumbs/middle','cork'),[.31,.412,.514,.616,.718])
  const path = (key:string) => cues(key).filter(h => h.sound === 'cork').map(h => h.offset)
  assert.deepEqual(path('crumbs/move'),path('crumbs/middle').reverse())
  for (const {key} of takes.filter(t => t.id === 'scales'))
    assert.deepEqual(marks(key,'glass'),[.391])
  assert.deepEqual(marks('ice/setup','ascend'),[.503])
  assert.deepEqual(marks('ice/take','clap'),[.674])
  assert.deepEqual(marks('elastic/middle','knock'),[.477])
  assert.deepEqual(marks('china/middle','glass'),[.209,.314])
  assert.deepEqual(marks('china/middle','knock'),[.524,.628,.733])
  assert.deepEqual(marks('barber/middle','felt'),[.733])
  assert.deepEqual(marks('dog/middle','grunt').slice(-2),[.482,.71])
  assert.deepEqual(marks('paint/middle','cork'),[.202,.353,.504])
  assert.deepEqual(marks('letter/move','cork'),[.622])
  assert.deepEqual(marks('disguise/take','knock'),[.319,.612])
  assert.deepEqual(marks('disguise/middle','knock'),[])
  assert.deepEqual(marks('parrot/middle','chirp'),[.381])
  assert.deepEqual(marks('parrot/check','chirp'),[])
  assert.deepEqual(marks('parrot/take','chirp'),[.25])
  assert.deepEqual(marks('crest/move','grunt'),[])
  assert.deepEqual(marks('tooth/move','wood'),[.635,.666,.697])
  assert.deepEqual(marks('tooth/move','stamp'),[.724,.755,.786])
})

test('landing cues follow the real descent, including the king surprised by his bird', () => {
  for (const [id,moment,sound] of [
    ['scales','setup','wood'], ['scales','middle','wood'], ['scales','move','stamp'],
    ['ice','setup','wood'], ['elastic','middle','knock'], ['dog','move','wood'], ['parrot','middle','wood'],
  ] as const) {
    const key = id + '/' + moment
    const [contact] = marks(key,sound)
    const height = (dt:number) => serialPose(id,moment,contact + dt,42).lift
    // A base rocking on its rim still has some center height at touchdown.
    assert.ok(height(-.04) > height(0) + .04,key)
    assert.ok(height(.008) >= height(0) - .002,key)
  }
})

test('unknown stories, impossible endings and missing time are silent', () => {
  const actor = actors[0]
  for (const id of ['unknown','constructor','__proto__'])
    assert.deepEqual(scoreSerial(id,'middle',23,actor,1500).hits,[])
  assert.deepEqual(scoreSerial('parrot','taken',42,actor,1500).hits,[])
  assert.deepEqual(scoreSerial('iron','check',42,actor,1500).hits,[])
  assert.deepEqual(scoreSerial('iron','take',42,actor,0).hits,[])
})

const db = (x: number) => 20*Math.log10(x)
function median(samples: number[]) {
  return samples.sort((a,b) => a-b)[Math.floor(samples.length/2)]
}

test('stereo renders at both ends of the board stay near the sketch reference level', t => {
  const baseline = median(programs(42).map(({mix,totalMs}) => levels(stereo(mix(),0),totalMs).rms))
  const normal: number[] = []
  let maxPeak = 0, maxTail = 0, count = 0
  for (const {key,mix} of takes) {
    for (const [seed,ms,pan] of [[42,2100,0],[221,1400,-1],[17,3000,1],[23,1400,0]]) {
      for (const voices of [true,false]) {
        const score = mix(seed,ms,voices)
        for (const h of score.hits) {
          assert.ok(h.at >= (h.attack ?? 0) && h.at < score.seconds,key)
          assert.ok(h.rate > 0 && h.rate < 2.2 && h.gain > 0 && Math.abs(h.offset) < .6,key)
        }
        const tracks = stereo(score,pan)
        for (const ch of tracks) {
          assert.equal(ch[0],0)
          assert.ok(ch.subarray(-32).every(x => Math.abs(x)<.0001),key)
        }
        const {peak,rms,tail} = levels(tracks,ms)
        assert.ok(peak > .028 && peak < .31 && rms > .0006 && rms < .024 && tail < .01,key)
        count++
        maxPeak = Math.max(maxPeak,peak)
        maxTail = Math.max(maxTail,tail)
        if (ms === 2100 && voices) normal.push(rms)
      }
    }
  }
  const delta = db(median(normal)/baseline)
  assert.ok(Math.abs(delta) < 1.5)
  t.diagnostic(`${count} stereo renders, peak ${db(maxPeak).toFixed(2)} dBFS, tail ${db(maxTail).toFixed(2)} dBFS`)
  t.diagnostic(`Median RMS difference from the 163 stage mixes ${delta.toFixed(2)} dB`)
})
