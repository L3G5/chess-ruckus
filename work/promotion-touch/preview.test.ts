import test from 'node:test'
import assert from 'node:assert/strict'
import {availableClips,staging} from '../../src/library/catalogue'
import {posterPose} from '../../src/library/pace'
import {defaults} from '../../src/game/options'
import {actionTime,promotionAt,sampleMove} from '../choreography'

test('all four promotion posters show the new figure at full size',()=>{
  const clips=availableClips(defaults()).filter(clip=>clip.special==='promotion')
  assert.deepEqual(clips.map(item=>item.promotion).sort(),['b','n','q','r'])
  for(const clip of clips)for(const seed of [0,1,18498,43097]){
    const {spec}=staging(clip,seed)
    for(const slow of [false,true]){
      const mark=actionTime(posterPose(clip,slow),slow)
      assert.ok(mark>promotionAt,clip.id)
      assert.ok(sampleMove({...spec,slow,captured:slow?'r':undefined},mark).scale>=.99,clip.id)
    }
  }
})
