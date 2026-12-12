import assert from 'node:assert/strict'
import test from 'node:test'
import { Hz, isVoice, sample, type Sound } from '../foley/instruments'
import { excerpt } from '../foley/score'
import { personalLine } from '../foley/speech'
import { finaleOffset, finalePose } from '../ru-finale-acting'
import { actors, levels, reference, stereo } from './mix'
import { scoreFinale } from './index'
import { cues, db, median, shows } from './rehearsal'

const ordinary = shows()
type Show = (typeof ordinary)[number]
type Id = Show['id']
function get(id:Id) { return ordinary.find(s=>s.id===id)! }
function hits(id:Id,sound:Sound) { return cues(get(id)).filter(h=>h.sound===sound) }
function marks(id:Id,sound:Sound) { return hits(id,sound).map(h=>h.mark) }

test('88 turns follow named performers, including 32 possible promotions', () => {
  let count = 0
  for (const show of ordinary) {
    const {id,pair,beats,seed} = show
    for (const [line,{speaker}] of beats.entries()) {
      const {name,role} = pair[speaker]
      const notes = personalLine(role,name)!
      const part = cues(show).filter(h=>h.i === line && isVoice(h.sound))
      assert.ok(part.some(h=>{
        const x = (speaker ? .57 : -.57)+finaleOffset(id,speaker,line,h.t,seed)[0]
        return Math.abs(x*.56-h.offset)<.000001 && notes.some(([s])=>s===h.sound)
      }),id+' '+name)
      count++
    }
  }
  assert.equal(count,88)
  const {id,beats,pair,totalMs} = get('hatch')
  const pawns = actors.filter(a=>a.role==='p')
  assert.equal(pawns.length,32)
  for (const {name} of pawns) {
    const score = scoreFinale(id,9,beats,[{role:'n',name},pair[1]],totalMs)
    const lines = score.hits.filter(h=>h.offset<0 && isVoice(h.sound)).map(h=>h.sound)
    const initial = personalLine('p',name)![0][0]
    assert.deepEqual(lines,[initial,initial,'hic'])
  }
})

test('every turn at double speed leaves room around each wordless accent', () => {
  for (let seed=0;seed<32;seed++) for (const show of shows(seed,2)) {
    let prior = 0
    for (const h of cues(show)) {
      const {start,duration} = show.beats[h.i]
      const onset = 1000*(h.at-(h.attack ?? 0))
      assert.ok(onset>=start+3,show.id+' '+h.mark)
      if (isVoice(h.sound)) {
        const end = onset+sample(h.sound,h.take).length*1000/Hz/h.rate
        assert.ok(onset>=prior && end<=start+duration,show.id+' '+h.mark)
        prior = end
      }
    }
  }
})

test('replay, excerpt, muted dialogue and retimed captions preserve the same performance', () => {
  const slow = shows(42,.75,true)
  const rhythms = new Set<string>()
  for (const [i,show] of ordinary.entries()) {
    const score = show.mix()
    const effects = show.mix(false)
    assert.deepEqual(score,show.mix())
    assert.deepEqual(effects.hits,score.hits.filter(h => !isVoice(h.sound)))
    const stresses = (s:Show) => cues(s).map(({at,t,...h})=>h)
    assert.deepEqual(stresses(show),stresses(slow[i]))
    rhythms.add(effects.hits.map(h=>h.sound+'@'+h.at).join(','))
    const replay = show.beats.flatMap(({start,duration}) =>
      excerpt(score,start,duration).hits.map(h=>({...h,at:h.at+start/1000})))
    const round = (h:typeof score.hits[number]) => ({...h,at:Math.round(h.at*Hz)})
    assert.deepEqual(replay.map(round),score.hits.map(round))
  }
  assert.equal(rhythms.size,17)
})

test('the violin, three cuts, two coins and the king at her feet', () => {
  assert.deepEqual(marks('mate-p','string'),[4.31,4.49,4.65,4.81])
  assert.deepEqual(marks('mate-n','cork'),[4.27])
  assert.deepEqual(marks('mate-b','shutter'),[4.25,4.48,4.71])
  assert.deepEqual(marks('mate-r','glass'),[4.16,4.34])
  const chair = cues(get('mate-r')).filter(h=>h.sound==='stamp' || h.sound==='wood')
  assert.deepEqual(chair.map(h=>h.mark),[1.16,1.73,4.3,4.84])
  assert.deepEqual(chair.map(h=>Math.sign(h.offset)),[-1,1,1,-1])
  assert.deepEqual(marks('mate-q','stamp'),[5.52])
})

test('legs, hooves, wooden bases and hands make contact on the physical beat', () => {
  assert.deepEqual(marks('smother','glass'),[])
  assert.deepEqual(marks('scholar','knock'),[3.21])
  assert.deepEqual(marks('fool','knock'),[3.33,3.54,4.2,4.43,4.66])
  assert.deepEqual(marks('hatch','knock'),[4.32,4.56,4.8])
  assert.deepEqual(marks('castle','stamp'),[1.61,4.25])
  assert.deepEqual(marks('castle','knock'),[2.24,2.49,2.74,4.61])
  for (const [id,mark] of [
    ['mate-n',4.68],['smother',2.62],['scholar',1.54],['hatch',1.66],
    ['quiet',3.057],['quiet',4.328],
  ] as const) {
    const h = hits(id,'wood').find(h=>h.mark===mark)!
    const lift = (dt:number) => finalePose(id,0,h.i,h.t+dt,42).lift
    assert.ok(lift(-.04)>lift(0)+.01,id+' '+mark)
  }
})

test('the top of the scale shakes the fork, a parcel lands, only one coin reaches the hat', () => {
  const fork = hits('double','glass')
  assert.deepEqual(fork.map(h=>h.mark),[.25,2.25,4.45])
  assert.equal(new Set(fork.map(h=>h.rate)).size,1)
  const song = hits('double','aria')
  const bass = song[0].rate
  assert.deepEqual(song.map(h=>h.rate),[bass,2*bass,3*bass,4*bass])
  assert.equal(song.at(-1)!.mark,fork.at(-1)!.mark)
  assert.deepEqual(marks('rush','knock'),[1.31,3.27])
  assert.deepEqual(marks('quiet','glass'),[4.68])
})

test('old friends find a common pace, a scrap of silk becomes a waltz, the call gets louder', () => {
  const feet = hits('repeat','wood')
  const times = (side:number) => feet.filter(h=>Math.sign(h.offset)===side).map(h=>h.mark)
  assert.deepEqual(times(1),[.23,.61,.99,1.37,5.22,5.52,5.82])
  assert.deepEqual(times(-1),[.307,.687,1.067,1.447,5.22,5.52,5.82])
  assert.ok(feet.slice(-6).every(h=>h.gain<.07))
  assert.deepEqual(marks('fifty','clap'),[2.26])
  assert.deepEqual(marks('fifty','paper'),[4.723,4.781])
  assert.deepEqual(marks('bare','paper'),[4.18])
  assert.deepEqual(marks('bare','string'),[4.47,4.63,4.79])
  const call = (i:number) => cues(get('resign')).filter(h=>h.i===i && isVoice(h.sound))
  for(const [i,quiet] of call(0).entries()) {
    const loud = call(2)[i]
    assert.equal(loud.sound,quiet.sound)
    assert.ok(Math.abs(loud.t-quiet.t)<1e-6 && loud.gain>1.7*quiet.gain)
  }
})

test('unknown scenes, absent turns and an invalid length do not cause stray sounds', () => {
  const {id,pair,beats,totalMs} = get('mate-p')
  for (const other of ['unlisted','__proto__','constructor','toString'])
    assert.equal(scoreFinale(other,42,beats,pair,totalMs).hits.length,0)
  for (const duration of [0,-1,Infinity,NaN])
    assert.equal(scoreFinale(id,42,beats,pair,duration).hits.length,0)
  assert.equal(scoreFinale(id,42,[],pair,totalMs).hits.length,0)
  const partial = scoreFinale(id,42,beats.slice(0,2),pair,totalMs)
  assert.ok(partial.hits.length && partial.hits.every(h=>h.at<beats[2].start/1000))
})

test('stereo renders stay clear of clipping and match the two-person stage', t => {
  let count = 0, peak = 0, tail = 0
  for (const voices of [true,false]) {
    const ref = reference(voices)
    const normal = []
    for(const [seed,speed,pan,pauses] of [
      [42,1,0,false],[46,2,-1,false],[19,2,1,false],[12,1.5,1,true],[9,.75,0,true],
    ] as const) for(const {id,mix,totalMs} of shows(seed,speed,pauses)) {
      const score = mix(voices)
      for(const hit of score.hits) {
        assert.ok(hit.at>0 && hit.at<score.seconds && hit.rate>.4 && hit.rate<2.2,id)
        assert.ok(hit.gain>0 && Math.abs(hit.offset)<.7,id)
      }
      const output = stereo(score,pan)
      for(const channel of output) {
        assert.equal(channel[0],0)
        assert.ok(channel.subarray(-32).every(v=>Math.abs(v)<.0001),id)
      }
      const reading = levels(output,totalMs)
      assert.ok(reading.peak>.036 && reading.peak<.32 && reading.rms>.001 && reading.rms<.029,id)
      peak = Math.max(peak,reading.peak)
      tail = Math.max(tail,reading.tail)
      if(speed===1) normal.push(reading.rms)
      count++
    }
    const delta = db(median(normal)/median(ref))
    assert.ok(Math.abs(delta)<1)
    t.diagnostic('Median RMS '+(voices?'with':'without')+' voices vs 28 duo sketches '+delta.toFixed(2)+' dB')
  }
  assert.ok(tail<.01)
  t.diagnostic(count+' stereo renders, peak '+db(peak).toFixed(2)+' dBFS, tail '+db(tail).toFixed(2)+' dBFS')
})
