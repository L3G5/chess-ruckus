import test from 'node:test'
import assert from 'node:assert/strict'
import {Hz,isVoice,sample,type Sound} from '../foley/instruments'
import {scoreMove} from '../foley/score'
import {moveDuration} from '../choreography'
import {gestureTime} from '../choreography/motion'
import {levels,stereo} from '../ru-finale-foley/mix'
import {pawnSounds} from './props'

const marks={
  4:[['yap',.239],['squawk',.535]],
  5:[['pleats',.275],['ribbon',.402],['pleats',.63],['glove',.784]],
  8:[['teaBell',.325],['ironDrop',.719]],
  11:[['doorTrack',.208],['doorTrack',.499],['liftChime',.799]],
} as const

function strongestTenMs(signal:Float32Array) {
  let sum=0,peak=0,frame=0
  const n=Math.round(.01*Hz)
  for(let i=0;i<signal.length;i++){
    sum+=signal[i]**2
    if(i>=n)sum-=signal[i-n]**2
    if(sum>peak){peak=sum;frame=i}
  }
  return (frame-n/2)/Hz
}

test('the two takes of each pawn prop have short envelopes and share the instrument cache',()=>{
  for(const name of Object.keys(pawnSounds) as Sound[]){
    assert.equal(isVoice(name),false)
    const a=sample(name,0),b=sample(name,1)
    assert.equal(a,sample(name,2))
    assert.equal(b,sample(name,3))
    assert.notDeepEqual(a,b)
    for(const data of [a,b]){
      assert.ok(data.length<Hz*.25)
      assert.equal(Math.abs(data[0]),0)
      assert.equal(Math.abs(data.at(-1)!),0)
      assert.equal(data.reduce((peak,x)=>Math.max(peak,Math.abs(x)),0),1)
    }
  }
})

test('the horn, bow, two weights and doors follow the seeded gesture over each speed and distance',()=>{
  const peaks=new Map<Float32Array,number>()
  for(const seed of [0,7,11,42,43,291])for(const distance of [1,2])for(const variant of [4,5,8,11] as const){
    const spec={role:'p' as const,variant,distance,seed}
    for(const factor of [.55,1/1.5,1,2,4]){
      const ms=moveDuration(spec)*factor
      const score=scoreMove(spec,ms)
      let from=0
      for(const [name,mark] of marks[variant]){
        const i=score.hits.findIndex((h,k)=>k>=from&&h.sound===name)
        assert.ok(i>=0,name)
        from=i+1
        const hit=score.hits[i]
        const samples=sample(hit.sound,hit.take)
        if(!peaks.has(samples))peaks.set(samples,strongestTenMs(samples))
        const skew=peaks.get(samples)!/hit.rate-(hit.attack??0)
        const when=gestureTime(seed,hit.at/score.seconds)
        assert.ok(Math.abs(when-mark)<.00002,name+' at '+when+' vs '+mark)
        assert.ok(Math.abs(skew)<.009,name+' offset '+skew)
      }
      const level=levels(stereo(score,seed%2?-1:1),ms)
      assert.ok(level.peak>.12&&level.peak<.62&&level.rms>.001&&level.rms<.05,variant+' '+JSON.stringify(level))
    }
    for(const score of [scoreMove(spec,700,false),scoreMove({...spec,reduced:true},160)]){
      assert.ok(score.hits.some(h=>h.sound==='wood'))
      assert.ok(score.hits.every(h=>!(h.sound in pawnSounds)&&!isVoice(h.sound)))
    }
  }
})
