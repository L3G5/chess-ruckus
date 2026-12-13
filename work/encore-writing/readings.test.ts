import test from 'node:test'
import assert from 'node:assert/strict'
import {Director} from '../writers-room'
import {encoreScripts} from './index'
import {encoreReadings} from '../russian-comedy/pairs'
import {exercise} from '../russian-comedy/capture-positions'
import {movement} from '../../src/art/show'
import {liveTake} from '../../src/game/capture'
import {defaults} from '../../src/game/options'
import {availableClips,firstReading,scriptsFor,linesFor,clipFromTurn} from '../../src/library/catalogue'
import {cleanLine,findClips} from '../../src/library/find'
import {previewLink,readScreening} from '../../src/library/links'
import {ru} from '../../src/i18n'

const styles=['court','festival','medieval','modern'] as const
const clean=defaults()
const library=availableClips(clean)
const clips=library.filter(c=>c.encore)

test('each second routine adds one shared and three company readings without renumbering the clean lines',()=>{
  const seen=new Set<string>()
  assert.equal(clips.length,30)
  for(const clip of clips){
    const key=clip.role+clip.partner
    const base=encoreScripts[clip.role][clip.partner as Exclude<typeof clip.role,'k'>]
    const editions=styles.map(s=>encoreReadings(key,s))
    assert.deepEqual(editions[0],editions[1])
    assert.equal(new Set(editions.map(([a])=>a)).size,1)
    assert.equal(new Set(editions.map(([,b])=>b)).size,3)
    for(const s of new Set(editions.flat()))for(const line of [s.line,s.reply!]){
      assert.match(ru(line),/[а-яё]/iu)
      for(const text of [line,ru(line)]){
        const code=text.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]/gu,'')
        assert.ok(code&&!seen.has(code),text)
        seen.add(code)
        assert.ok(text.length<=38,text)
      }
    }
    for(const style of styles){
      const plain={...clean,style}
      for(const opts of [plain,{...plain,language:true,cheeky:true}]){
        const list=scriptsFor(clip,opts)
        const original=base.filter(s=>opts.language||!s.language)
        assert.deepEqual(list.slice(0,-2),original)
        assert.equal(list.length,original.length+2)
        for(const [i,s] of encoreReadings(key,style).entries()){
          const seed=42+i
          const row=firstReading(clip,opts,seed)
          assert.equal(list[row],s)
          const number=cleanLine(clip,opts,row,seed)!
          const page=previewLink('https://example.org/?private=1#draft',clip,style,seed,number)!
          assert.equal(readScreening(page)?.line,number)
          assert.deepEqual(linesFor(clip,plain,number).map(r=>r.text),[s.line,s.reply])
          for(const q of [s.line,s.reply!])for(const text of [q,ru(q)]){
            assert.equal(findClips([clip],text,opts)[0]?.line,row,text)
            assert.equal(findClips([clip],text,{...opts,frequency:'off'})[0]?.line,undefined)
          }
        }
      }
    }
  }
  assert.equal(seen.size,480)
})

test('a legal second take can speak each new line at the right moment on all four boards',()=>{
  let n=0
  for(const clip of clips){
    const {turn,match}=exercise(clip.role,clip.partner!,'encore')
    const a=turn.result.piece,b=turn.result.captured!
    for(const style of styles){
      const opts={...clean,style}
      assert.equal(clipFromTurn(turn,opts,library),clip)
      const pool=scriptsFor(clip,opts)
      for(const s of encoreReadings(clip.role+clip.partner,style)){
        const draws=[0,(pool.indexOf(s)+.5)/pool.length]
        const d=new Director(match.initial,()=>draws.shift()??0,style)
        const scene=d.afterMove(turn.before,turn.result,1,opts,{encore:true,actedCapture:true})
        assert.ok(scene)
        assert.equal(!!scene.cheeky||!!scene.language,false)
        assert.deepEqual(scene.lines.map(l=>l.text),[s.line,s.reply])
        assert.deepEqual(scene.lines.map(l=>l.speaker.id),(s.lead==='actor'?[a,b]:[b,a]).map(p=>p.id))
        const cue=liveTake(turn,movement(turn,opts,scene),scene,opts)!
        assert.ok(cue&&cue.opening===Math.round(cue.duration/2))
        assert.ok(cue.reply>1500)
        n++
      }
    }
  }
  assert.equal(n,240)
})
