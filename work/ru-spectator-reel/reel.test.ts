import assert from 'node:assert/strict'
import test from 'node:test'
import { createPosition } from '../chess'
import { restPose } from '../choreography/model'
import { isVoice } from '../foley/instruments'
import { spectatorPose } from '../ru-spectators'
import { defaults } from '../../src/game/options'
import { ru } from '../../src/i18n'
import { availableClips, castFor, linesFor, roles, staging } from '../../src/library/catalogue'
import { findClips } from '../../src/library/find'
import { previewLink, readScreening } from '../../src/library/links'
import { backRowPose, frontRowPose, rowTiming } from './index'
import { rowSound } from './sound'

const styles=['court','medieval','modern','festival'] as const
const o=defaults()
const all=availableClips(o)
const clips=all.filter(c=>c.spectator)

test('Front row belongs to Antics and also works as silent mime',()=>{
  assert.deepEqual(clips.map(c=>c.id),roles.map(r=>'front-'+r))
  assert.ok(clips.every(c=>c.group==='antics'&&c.partner==='p'&&!c.react))
  assert.ok(!availableClips({...o,antics:false}).some(c=>c.spectator))
  const silent={...o,frequency:'off' as const}
  assert.deepEqual(availableClips(silent).filter(c=>c.spectator),clips)
  assert.ok(!findClips(all,'республику',silent).some(hit=>hit.clip.spectator))
  for(const title of ['Front row','Первый ряд']){
    assert.deepEqual(findClips(all,title,o).map(hit=>hit.clip),clips)
  }
})

test('Two timed speakers, bilingual titles and lines, and portable clean links',()=>{
  for(const clip of clips){
    const lines=linesFor(clip,o,42)
    assert.deepEqual(lines.map(line=>line.partner),[true,false])
    for(const en of [clip.name,...lines.map(l=>l.text)]){
      assert.match(ru(en),/[а-яё]/iu)
      for(const query of [en,ru(en)])assert.equal(findClips(all,query,o)[0]?.clip,clip,query)
    }
    for(const style of styles){
      assert.deepEqual(linesFor(clip,{...o,style},27),lines)
      const url=previewLink('https://example.org/?game=private#cameos',clip,style,42)!
      assert.deepEqual(readScreening(url),{id:clip.id,style,seed:42})
      assert.ok(!/private|cameos/.test(url))
    }
  }
  assert.equal(rowTiming.opening+rowTiming.reply,rowTiming.duration)
})

test('Comparing neighbours keeps the same ticket holder and photo on their original mark',()=>{
  for(const initial of [[createPosition()],[createPosition('chess960',29)]]){
    for(const seed of [0,1,42,0xffffffff]){
      const patron=castFor(clips[0],initial,seed).partner!
      assert.ok(initial[0].board.includes(patron))
      for(const clip of clips){
        const {lead,partner}=castFor(clip,initial,seed)
        assert.equal(partner,patron)
        assert.notEqual(lead.id,patron.id)
        assert.ok(initial[0].board.includes(lead))
        const {from,to,other,otherTo,spec}=staging(clip,seed)
        assert.equal(from,to)
        assert.equal(other,otherTo)
        assert.equal(other,from+8)
        assert.equal(spec.distance,0)
        assert.equal(spec.captured,undefined)
      }
    }
  }
})

test('The foreground uses the live gesture, with a separate response behind each role',()=>{
  const cue=rowTiming.opening/rowTiming.duration
  for(const style of styles){
    const replies=new Set<string>()
    for(const role of roles){
      for(const t of [0,1]){
        assert.deepEqual(frontRowPose(role,style,t,888),restPose())
        assert.deepEqual(backRowPose(role,style,t),restPose())
      }
      const yaw=style==='court'&&role==='n'?1.09:0
      const front=frontRowPose(role,style,cue,43,yaw)
      assert.deepEqual(front,spectatorPose(role,style,(cue-.206)/(.972-.206),-1,43,yaw))
      assert.ok(front.roll>0||yaw>0)
      replies.add(JSON.stringify(backRowPose(role,style,.603)))
      let prior=restPose()
      for(let i=0;i<=500;i++){
        const p=backRowPose(role,style,i/500)
        assert.equal(p.advance,0)
        assert.equal(p.side,0)
        assert.ok(p.lift>=0&&p.lift<.15)
        assert.equal(p.scale,1)
        assert.equal(p.stretch,1)
        if(style==='court')assert.equal(Math.abs(p.headPitch)+Math.abs(p.headRoll)+Math.abs(p.headYaw),0)
        for(const k of ['roll','pitch','headRoll','headYaw','yaw','lift'] as const){
          assert.ok(Math.abs(p[k]-prior[k])<.046,role+' '+k+' at '+i)
        }
        for(const arm of ['left','right'] as const)for(const axis of ['x','y','z'] as const){
          assert.ok(Math.abs(p[arm][axis]-prior[arm][axis])<.024)
        }
        prior=p
      }
    }
    assert.equal(replies.size,6)
  }
})

test('Foley follows each visible exchange and leaves only physical sounds with banter off',()=>{
  const signatures=new Set<string>()
  for(const role of roles){
    const score=rowSound(role,52,true)
    signatures.add(score.hits.map(c=>c.sound).join(' '))
    assert.equal(score.seconds*1000,rowTiming.duration)
    for(const dir of [-1,1])assert.ok(score.hits.some(h=>isVoice(h.sound)&&Math.sign(h.offset)===dir))
    let last=-1
    for(const h of score.hits){
      assert.ok(h.at>=last&&h.at<score.seconds)
      assert.ok(h.rate>0&&h.gain>0&&h.gain<.36)
      last=h.at
    }
    const silent=rowSound(role,52,false).hits
    assert.ok(silent.length>=2&&silent.every(h=>!isVoice(h.sound)))
    assert.deepEqual(silent.map(h=>h.at),score.hits.filter(h=>!isVoice(h.sound)).map(h=>h.at))
  }
  assert.equal(signatures.size,6)
})
