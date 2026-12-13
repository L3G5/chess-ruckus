import test from 'node:test'
import assert from 'node:assert/strict'
import {sample,Hz,isVoice} from '../foley/instruments'
import {scoreEnsemble} from '../ru-ensemble-foley'
import {levels,stereo} from '../ru-finale-foley/mix'
import {reactionDuration} from '../choreography'
import {ties} from '../russian-comedy/ties'
import {tieSounds} from './props'

test('The six draw sounds are finite, normalized, nonverbal and bounded to two takes',()=>{
  for(const sound of Object.keys(tieSounds) as (keyof typeof tieSounds)[]){
    assert.ok(!isVoice(sound))
    const a=sample(sound,0),b=sample(sound,1)
    assert.equal(a,sample(sound,2))
    assert.equal(b,sample(sound,3))
    assert.notDeepEqual(a,b)
    for(const data of [a,b]){
      assert.ok(data.length<Hz*.32)
      assert.equal(Math.abs(data[0]),0)
      assert.equal(Math.abs(data.at(-1)!),0)
      assert.equal(data.reduce((peak,s)=>Math.max(peak,Math.abs(s)),0),1)
    }
  }
})

test('Each draw can be heard without obscuring the landing, including the fast game and library speeds',()=>{
  const live=reactionDuration('draw')
  for(const {key} of ties)for(const ms of [live,live*.71,3440/1.5,3440,3650/.5,4890/.25]){
    for(const seed of [0,1,42,292]){
      const score=scoreEnsemble(key,false,seed,ms)
      const {peak,tail,rms}=levels(stereo(score,0),ms)
      assert.ok(peak>.055&&peak<.3&&rms>.001,`${key} ${seed} at ${ms} ms, peak ${peak}, rms ${rms}`)
      assert.ok(tail<.001,key+' cut off at '+ms)
    }
  }
})

test('The record repeats exactly, a shake of an empty purse stays silent and the relight follows the puff',()=>{
  const hits=(reason:'threefold'|'insufficient'|'fifty-move')=>scoreEnsemble(reason,false,42,1800).hits
  const record=hits('threefold')
  assert.deepEqual(record.map(h=>Math.round(h.at*1000)),[324,792,1260])
  for(const hit of record.slice(1))assert.deepEqual({...hit,at:record[0].at},record[0])
  assert.ok(!hits('insufficient').some(h=>h.at>.31*1.8&&h.at<.6*1.8))
  const candle=hits('fifty-move')
  assert.equal(candle.at(-1)!.sound,'wick')
  assert.equal(candle.at(-1)!.at,.73*1.8)
})
