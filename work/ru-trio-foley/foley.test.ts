import assert from 'node:assert/strict'
import test from 'node:test'
import { Hz, isVoice, sample, type Sound } from '../foley/instruments'
import { personalLine } from '../foley/speech'
import { levels, programs, stereo } from '../ru-stage-foley/rehearsal'
import { trioOffset, trioPose } from '../ru-trio-acting'
import { scoreTrio } from './index'
import { shows } from './rehearsal'

const base = shows()
type Show = typeof base[number]
const scene = (id:string) => base.find(s => s.id === id)!
function cues(show: Show) {
  return show.mix().hits.map(hit => {
    const ms = hit.at*1000
    const i = show.beats.findIndex(b => ms >= b.start && ms < b.start+b.duration)
    const beat = show.beats[i]
    const t = (ms-beat.start)/beat.duration
    return {...hit,i,t,mark:Number((i+t).toFixed(5))}
  })
}

const sounds = (id:string,sound:Sound) => cues(scene(id)).filter(h => h.sound === sound)
const marks = (id:string,sound:Sound) => sounds(id,sound).map(h => h.mark)

test('all 70 lines track their named speaker across the stage', () => {
  let turns = 0
  for (const show of base) {
    const {id,beats,trio} = show
    const hits = cues(show)
    const heard = new Set<number>()
    for (const [i,{speaker}] of beats.entries()) {
      const {name,role} = trio[speaker]
      const part = personalLine(role,name)!
      const spoken = hits.filter(h => h.i === i && isVoice(h.sound))
      assert.ok(spoken.some(h => {
        const x = (speaker-1)*1.14+trioOffset(id,speaker,i,h.t,42)[0]
        return Math.abs(x*.4 - h.offset) < .00001 && part.some(([s]) => h.sound === s)
      }),id+' '+name)
      for (const hit of spoken) {
        const start = hit.at - (hit.attack ?? 0)
        const end = start + sample(hit.sound,hit.take).length/Hz/hit.rate
        assert.ok(start*1000 >= beats[i].start && end*1000 <= beats[i].start + beats[i].duration,id)
      }
      heard.add(speaker)
      turns++
    }
    assert.equal(heard.size,3)
  }
  assert.equal(turns,70)
})

test('retiming individual lines preserves accents and pitch, removing voices preserves props', () => {
  const changes = shows(42,.81,true)
  const rhythms = new Set<string>()
  for (const [i,show] of base.entries()) {
    const full = show.mix()
    assert.deepEqual(full,show.mix())
    assert.deepEqual(show.mix(false).hits,full.hits.filter(h => !isVoice(h.sound)))
    const notes = (s:Show) => cues(s).map(({at,t,...hit}) => hit)
    assert.deepEqual(notes(show),notes(changes[i]))
    const quiet = cues(show).filter(h => !isVoice(h.sound))
    rhythms.add(quiet.map(h => h.sound+'@'+h.mark).join(','))
  }
  assert.equal(rhythms.size,12)
})

test('luggage, book, shutter, crown, telephone, prescription and sundaes hit their prop marks', () => {
  assert.deepEqual(marks('compartment','wood').filter(m => m > 2.4 && m < 2.6),[2.431,2.563])
  assert.deepEqual(marks('textbook','knock').slice(-2),[5.37,5.61])
  assert.deepEqual(marks('portrait','shutter'),[4.224])
  assert.ok(cues(scene('portrait')).some(h => isVoice(h.sound) && h.mark === 4.224))
  assert.deepEqual(marks('promotion','glass'),[1.09,1.282])
  assert.deepEqual(marks('promotion','ratchet'),[5.438,5.693])
  assert.deepEqual(marks('cough','grunt'),[1.177,3.153,3.38])
  assert.deepEqual(marks('cough','knock'),[4.232,4.487])
  assert.deepEqual(marks('mirror','glass'),[6.485,6.57])
})

test('movement, mimicry and the missing sound have their own timing', () => {
  const steps = sounds('hide','wood')
  assert.equal(steps.length,7)
  assert.ok(steps.some(h => h.offset < -.3) && steps.some(h => h.offset > .3))
  for (const [id,actor,sound,contact] of [
    ['hitch',1,'wood',.531], ['witness',1,'wood',4.928], ['portrait',2,'wood',4.612],
    ['promotion',1,'wood',.86], ['pony',1,'wood',3.63], ['cough',2,'wood',2.959],
    ['shuttle',1,'wood',.91], ['mirror',2,'wood',6.448],
  ] as const) {
    const hit = sounds(id,sound).find(h => h.mark === contact)!
    const lift = (dt:number) => trioPose(id,actor,hit.i,hit.t+dt,42).lift
    assert.ok(lift(-.04) > lift(0) + .018,id)
  }
  const horse = sounds('pony','hic')
  assert.equal(horse[0].offset,0)
  assert.ok(horse.some(h => h.offset > .4 && h.i === 3))
  assert.ok(!cues(scene('hitch')).some(h => !isVoice(h.sound) && h.mark > 1.65 && h.mark < 4.243))
  const creak = sounds('snooze','hinge')[0]
  assert.ok(creak.mark === 3.04 && creak.offset < -.3)
  assert.deepEqual(marks('shuttle','wood'),[.91,2.96,4.81])
  assert.ok(cues(scene('shuttle')).every(h => h.mark <= 5.18))
  const rhythm = (line:number) => cues(scene('mirror')).filter(h => h.i === line)
    .map(h => [h.sound,Number(h.t.toFixed(4))])
  assert.deepEqual(rhythm(1),rhythm(2))
  assert.deepEqual(rhythm(3),rhythm(4))
  assert.notDeepEqual(rhythm(5),rhythm(6))
})

test('unknown stories and partial sequences cannot schedule stray sounds', () => {
  const {trio,beats,totalMs} = base[0]
  for (const id of ['not-a-scene','constructor','__proto__'])
    assert.equal(scoreTrio(id,42,beats,trio,totalMs).hits.length,0)
  assert.equal(scoreTrio('hide',42,[],trio,0).hits.length,0)
  const partial = scoreTrio('compartment',42,beats.slice(0,2),trio,totalMs)
  assert.ok(partial.hits.length && partial.hits.every(h => h.at < beats[2].start/1000))
})

const db = (x:number) => 20*Math.log10(x)
const median = (a:number[]) => a.sort((a,b) => a-b)[Math.floor(a.length/2)]

test('stereo mix matches the earlier sketches with room for simultaneous voices and props', t => {
  const reference = programs(42).filter(s => !s.id.includes('/'))
    .map(({mix,totalMs}) => levels(stereo(mix(),0),totalMs).rms)
  const ordinary: number[] = []
  let maxPeak = 0, maxTail = 0, count = 0
  for (const [seed,speed,pan,pauses] of [[42,1,0,false],[6,2,-1,false],[75,1.5,1,true],[29,.75,0,true]] as const) {
    for (const {id,mix,totalMs} of shows(seed,speed,pauses)) for (const voices of [true,false]) {
      const score = mix(voices)
      for (const hit of score.hits) {
        assert.ok(hit.at > 0 && hit.at < score.seconds,id)
        assert.ok(hit.gain > 0 && hit.rate > 0 && hit.rate < 2.2 && Math.abs(hit.offset) < .76,id)
      }
      const tracks = stereo(score,pan)
      for (const channel of tracks) {
        assert.equal(channel[0],0)
        assert.ok(channel.subarray(-32).every(v => Math.abs(v) < .0001), id)
      }
      const {peak,rms,tail} = levels(tracks,totalMs)
      assert.ok(peak > .038 && peak < .36 && rms > .001 && rms < .03 && tail < .01,id)
      maxPeak = Math.max(maxPeak,peak)
      maxTail = Math.max(maxTail,tail)
      if (voices && speed === 1) ordinary.push(rms)
      count++
    }
  }
  const delta = db(median(ordinary)/median(reference))
  assert.ok(Math.abs(delta) < 1)
  t.diagnostic(`${count} stereo mixes, peak ${db(maxPeak).toFixed(2)} dBFS and tail ${db(maxTail).toFixed(2)} dBFS`)
  t.diagnostic(`Difference in median RMS from the 28 duo sketches ${delta.toFixed(2)} dB`)
})
