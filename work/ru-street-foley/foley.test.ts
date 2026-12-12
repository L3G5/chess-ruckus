import assert from 'node:assert/strict'
import test from 'node:test'
import { Hz, isVoice, type Sound } from '../foley/instruments'
import { excerpt, type Score } from '../foley/score'
import { personalLine } from '../foley/speech'
import { actors, levels, stereo } from '../ru-finale-foley/mix'
import { streetPose } from '../ru-street-acting'
import { type Id, scoreStreet } from './index'
import { bounds, db, marks, median, reference, shows } from './rehearsal'

const scene = (id:Id,row=0)=>shows(42,3600,row).find(s=>s.id===id)!
const hits = (id:Id,sound:Sound,row=0) => marks(scene(id,row).mix(false)).filter(h=>h.sound===sound)
const times = (id:Id,sound:Sound,row=0) => hits(id,sound,row).map(h=>h.mark)

test('both speakers keep their personal wordless accents across all 42 exchanges', () => {
  let count = 0
  for (const row of [0,1,2]) for (const {id,pair,first,mix,ms} of shows(42,3600,row)) {
    const score = mix()
    for (const turn of [0,1]) {
      const seat = turn ? 1-first : first
      const {role,name} = pair[seat]
      const sound = personalLine(role,name)!.filter(([s])=>isVoice(s)).at(turn ? -1 : 0)![0]
      const part = excerpt(score,turn*ms/2,ms/2)
      assert.ok(part.hits.some(h=>h.sound===sound && h.offset===(seat ? .32 : -.32)),id+' '+name)
      count++
    }
    assert.deepEqual(mix(false).hits,score.hits.filter(h=>!isVoice(h.sound)))
    assert.deepEqual(score,scoreStreet(id,42,ms,pair,true,row+3))
    if (!row) assert.deepEqual(score,scoreStreet(id,42,ms,pair))
  }
  assert.equal(count,84)
})

test('a promoted queen can start in any of the 32 pawn voices and end in song', () => {
  const {id,pair} = scene('marks')
  const pawns = actors.filter(a=>a.role==='p')
  assert.equal(pawns.length,32)
  for (const {name} of pawns) {
    const queen = {role:'q',name} as const
    const line = (row:number) => scoreStreet(id,19,3600,[pair[0],queen],true,row).hits
      .filter(h=>isVoice(h.sound) && h.offset>0).map(h=>h.sound)
    assert.deepEqual(line(1),[personalLine('p',name)![0][0]])
    assert.deepEqual(line(0),['aria'])
  }
})

test('speed changes preserve all cues, pitches and takes, with space around every accent', () => {
  const signature = (score:Score) => marks(score).map(({at,...h})=>h)
  const patterns = new Set<string>()
  for (let seed=0;seed<32;seed++) for (const row of [0,1,2]) {
    for (const {id,mix,pair,ms} of shows(seed,1633,row)) {
      const fast = mix()
      assert.deepEqual(signature(fast),signature(scoreStreet(id,seed,3600,pair,true,row)))
      if (seed===0 && row===0) patterns.add(mix(false).hits.map(h=>h.sound+'@'+h.at).join(' '))
      let end = 0
      for (const h of marks(fast)) {
        assert.ok(h.rate>.4 && h.rate<2 && h.gain>0 && Math.abs(h.offset)<.6,id)
        const sample = bounds(h)
        assert.ok(sample.start>=3,id+' '+h.mark)
        if (h.vocal) {
          assert.ok(sample.start>end,id+' '+h.mark)
          assert.ok(h.mark<.5 ? sample.end<ms/2 : sample.start>ms/2 && sample.end<ms,id+' '+h.mark)
          end = sample.end
        }
      }
    }
  }
  assert.equal(patterns.size,14)
})

test('snow packs twice, the cuffs pull tighter, the keeper tests a hollow mask, the toy chimes', () => {
  assert.deepEqual(times('snowball','paper'),[.18,.29,.444,.68])
  assert.deepEqual(times('string','spring'),[.28,.5,.66])
  const cord = hits('string','string')
  assert.ok(cord[0].rate<cord[1].rate && cord[1].rate<cord[2].rate)
  assert.deepEqual(times('keeper','knock'),[.4,.63,.75])
  assert.deepEqual(times('keeper','clap'),[])
  assert.equal(new Set(hits('keeper','glass').map(h=>h.rate)).size,1)
  const bells = hits('rocker','glass')
  assert.deepEqual(bells.map(h=>h.mark),[.43,.55,.65])
  assert.ok(bells[0].gain>bells[1].gain && bells[1].gain>bells[2].gain)
  assert.deepEqual(times('rocker','descend'),[.79])
})

test('one feather comes back, three blinks count down and the rhyme ends on two heads', () => {
  assert.deepEqual(times('pillow','paper'),[.38,.81])
  assert.deepEqual(times('pillow','air'),[.45,.69])
  const gust = hits('blink','air')
  assert.ok(gust[0].offset>0 && gust[1].offset<0)
  assert.deepEqual(times('blink','knock'),[.56,.66,.76])
  for (const h of hits('blink','knock')) {
    assert.ok(streetPose('blink',0,h.mark,1,42).blink>.99)
  }
  assert.equal(times('blink','glass',0).length,3)
  assert.deepEqual(times('blink','glass',1),[])
  assert.deepEqual(times('ladushki','clap'),[.31,.43,.54])
  assert.deepEqual(times('ladushki','wood'),[.74,.752])
})

test('the mark improves, the ring is eaten, the kiss crosses the gap and the drummer lands inside', () => {
  const paddle = hits('marks','wood')
  assert.deepEqual(paddle.map(h=>h.mark),[.27,.62])
  assert.ok(paddle[0].rate<paddle[1].rate)
  assert.deepEqual(times('bublik','clap'),[.57,.69])
  assert.deepEqual(times('frog','hinge'),[.28,.41,.79])
  const kiss = hits('frog','air')
  assert.ok(kiss[0].offset>0 && kiss[1].offset<0)
  for (const [id,seat,sound] of [
    ['frog',0,'wood'],['drum',1,'knock'],['drum',0,'stamp'],['yawn',0,'wood'],
  ] as const) {
    for (const {mark:t,offset} of hits(id,sound)) {
      if (seat!==(offset>0 ? 1 : 0) || (id==='drum' && (seat===1 ? t>.4 : t<.6))) continue
      assert.ok(streetPose(id,seat,t-.038,1,42).lift>streetPose(id,seat,t,1,42).lift+.012,id+' '+t)
    }
  }
  assert.deepEqual(times('drum','stamp'),[.19,.35,.53,.677])
  assert.deepEqual(times('drum','knock',2).slice(-2),[.792,.826])
})

test('the sock gets cut off, the top turns twice and the yawn spreads downward', () => {
  assert.deepEqual(times('puppet','reverse'),[.235,.296,.357])
  assert.deepEqual(times('puppet','cork'),[.738])
  assert.deepEqual(times('whirligig','string'),[.28,.439])
  assert.deepEqual(times('whirligig','skid'),[.72])
  const air = hits('yawn','air')
  assert.deepEqual(air.map(h=>h.mark),[.14,.329,.78])
  assert.ok(air[0].rate>air[1].rate && air[1].rate>air[2].rate)
  assert.deepEqual(air.map(h=>Math.sign(h.offset)),[1,-1,1])
})

test('unknown scenes and invalid durations are silent', () => {
  const pair = scene('snowball').pair
  for (const id of ['missing','constructor','__proto__','toString'])
    assert.deepEqual(scoreStreet(id,42,3600,pair).hits,[])
  for (const ms of [-10,0,NaN,Infinity])
    assert.deepEqual(scoreStreet('snowball',42,ms,pair).hits,[])
})

test('board and library stereo mixes stay below the master knee and finish cleanly', t => {
  let renders = 0, peak = 0, tail = 0
  for (const voices of [false,true]) {
    const mix = []
    for (const [ms,seed,pan] of [
      [3600,42,0],[3600,43,0],[3600,44,0],[2300,47,0],[2400,11,1],[2556,6,-1],
      [1800,22,1],[1633,27,-1],[7200,28,0],[14400,19,0],
    ]) for (const s of shows(seed,ms)) {
      const score=s.mix(voices)
      const data=stereo(score,pan)
      for (const track of data) {
        assert.equal(track[0],0)
        assert.ok(track.subarray(-32).every(v=>Math.abs(v)<.0001),s.id)
        assert.ok(track.length<Hz*(score.seconds+.8),s.id)
      }
      const reading=levels(data,ms)
      assert.ok(reading.rms>.002 && reading.rms<.039 && reading.peak>.07,s.id)
      peak=Math.max(peak,reading.peak)
      tail=Math.max(tail,reading.tail)
      if (ms===3600) mix.push(reading.rms)
      renders++
    }
    const old = [42,43,44].flatMap(seed=>reference(voices,seed))
    const difference=db(median(mix)/median(old))
    assert.ok(Math.abs(difference)<2)
    t.diagnostic((voices?'With':'Without')+' voices, RMS vs earlier paired gags '+difference.toFixed(2)+' dB')
  }
  assert.ok(peak<.34 && tail<.01)
  t.diagnostic(renders+' renders, peak '+db(peak).toFixed(2)+' dBFS, tail '+db(tail).toFixed(2)+' dBFS')
})
