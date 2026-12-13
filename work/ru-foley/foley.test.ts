import assert from 'node:assert/strict'
import test from 'node:test'
import { moveDuration, type MoveSpec } from '../choreography'
import { isVoice } from '../foley/instruments'
import { render } from '../foley/render'
import { Score, scoreMove } from '../foley/score'
import { scoreInterlude } from './index'

const captured=['p','n','b','r','q'] as const
const movers=[...captured,'k'] as const
const distances={p:Math.SQRT2,n:Math.sqrt(5),b:Math.SQRT2,r:1,q:1,k:1}
const clips=movers.flatMap(role=>captured.map(victim=>({
  role, captured:victim, distance:distances[role], seed:43, interlude:true,
})))

test('thirty different scores. Voices can be removed without removing props',()=>{
  const seen=new Set<string>()
  for(const spec of clips){
    const extra=new Score(43,1)
    scoreInterlude(extra,spec.role,spec.captured,.143)
    const notes=extra.hits.map(h=>h.sound)
    seen.add(notes.join(','))
    assert.ok(notes.length>=3)
    assert.ok(notes.filter(sound=>!isVoice(sound)).length>=2)
    const score=scoreMove(spec,1000)
    assert.deepEqual(score.hits.slice(1,1+notes.length).map(h=>h.sound),notes)
    assert.deepEqual(score,scoreMove(spec,1000))
    if(spec.role==='p'&&spec.captured==='p') {
      assert.ok(score.hits.some(h=>h.sound==='velvetRope'&&h.at===.565))
      assert.ok(!score.hits.some(h=>h.sound==='knock'))
    }else assert.ok(score.hits.some(h=>h.sound==='knock'&&h.at===.5))
    const muted=scoreMove(spec,1000,false)
    assert.deepEqual(muted.hits.map(h=>h.sound),score.hits.map(h=>h.sound).filter(sound=>!isVoice(sound)))
    for(const encore of [true,false]) assert.notDeepEqual(score,scoreMove({...spec,interlude:false,encore},1000))
  }
  assert.equal(seen.size,30)
})

test('fixed pitches in the stretched clock. Reduced, special and cheeky actions bypass the score',()=>{
  for(const spec of clips) {
    const regular=scoreMove(spec,1000)
    const slow=scoreMove({...spec,slow:true},2420)
    assert.deepEqual(slow.hits.map(({at,...hit})=>hit),regular.hits.map(({at,...hit})=>hit))
    const reduced={...spec,reduced:true}
    assert.deepEqual(scoreMove(reduced,160),scoreMove({...reduced,interlude:false},160))
  }
  const special:MoveSpec[]=[
    {...clips[0],special:'enPassant'},
    {...clips[3],special:'promotion',promotion:'q'},
    {...clips[9],cheeky:true},
    {...clips[21],cheeky:true},
  ]
  for(const spec of special) assert.deepEqual(scoreMove(spec,1000),scoreMove({...spec,interlude:false},1000))
})

const offline={createBuffer(n:number,len:number){
  const tracks=Array.from({length:n},()=>new Float32Array(len))
  return {getChannelData:(i:number)=>tracks[i]}
}} as unknown as BaseAudioContext

test('offline stereo mix at every speed and across the board', t=>{
  let minRms=1, maxRms=0, maxPeak=0, count=0
  const db=(x:number)=>(20*Math.log10(x)).toFixed(1)
  for(const clip of clips) for(const [seed,pan] of [[12,-1],[43,0],[921,1]]) {
    for(const mode of ['normal','fast','slow']) for(const enabled of [true,false]) {
      const spec={...clip,seed,slow:mode==='slow'}
      const duration=moveDuration(spec)*(mode==='fast'?.55:1)
      const score=scoreMove(spec,duration,enabled)
      for(const hit of score.hits){
        assert.ok(hit.at>=0 && hit.at<=score.seconds)
        assert.ok(hit.rate>0 && hit.rate<=2.2)
        assert.ok(Math.abs(hit.offset)<.35 && hit.gain>0)
      }
      const audio=render(offline,score,pan)
      let peak=0, energy=0, samples=0
      for(const index of [0,1]){
        const channel=audio.getChannelData(index)
        samples+=channel.length
        for(const sample of channel){
          energy+=sample*sample
          peak=Math.max(peak,Math.abs(sample))
        }
        assert.equal(channel[0],0)
        assert.ok(channel.slice(-32).every(x=>Math.abs(x)<.0001))
      }
      const rms=Math.sqrt(energy/samples)
      assert.ok(rms>.002 && rms<.045 && peak>rms*4)
      assert.ok(peak>.045 && peak<.76)
      maxPeak=Math.max(maxPeak,peak)
      minRms=Math.min(minRms,rms)
      maxRms=Math.max(maxRms,rms)
      count++
    }
  }
  t.diagnostic(`${count} clips, highest peak ${db(maxPeak)} dBFS, RMS ${db(minRms)} to ${db(maxRms)} dBFS`)
})
