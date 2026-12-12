import test from 'node:test'
import assert from 'node:assert/strict'
import { Director } from '../writers-room'
import { afterDark } from '../ru-after-dark'
import { exercise } from './capture-positions'
import { movement } from '../../src/art/show'
import { audible, record } from '../../src/game/remarks'
import { defaults } from '../../src/game/options'
import { ru } from '../../src/i18n'
import { availableClips, linesFor, scriptsFor } from '../../src/library/catalogue'
import { cleanLine, findClips } from '../../src/library/find'

const clean=defaults()
const all=availableClips(clean)
const acts=all.filter(c=>c.interlude)
test('strong language and suggestive banter are independently opt-in for every pairing',()=>{
  assert.equal(clean.language||clean.cheeky,false)
  assert.equal(acts.length,30)
  for(const act of acts){
    const key=(act.role+act.partner) as keyof typeof afterDark
    const {match,turn}=exercise(act.role,act.partner!)
    const family=scriptsFor(act,clean)
    assert.equal(family.length,3)
    for(const language of [false,true])for(const cheeky of [false,true]){
      const opt={...clean,language,cheeky}
      const options=scriptsFor(act,opt)
      const expected=[...family,...(language?[afterDark[key].language]:[]),...(cheeky?[afterDark[key].cheeky]:[])]
      assert.equal(options.length,expected.length)
      assert.deepEqual(options.slice(0,3),family)
      for(const [i,item] of options.entries()){
        const draws=[0,(i+.5)/options.length]
        const cast=new Director(match.initial,()=>draws.shift()!)
        const scene=cast.afterMove(turn.before,turn.result,1,opt,false,undefined,true)!
        assert.equal(!!scene.flirt,false)
        assert.equal(movement(turn,opt,scene).interlude,true)
        const spoken=scene.lines.map(row=>row.text)
        assert.deepEqual(spoken,[item.line,item.reply])
        assert.deepEqual(linesFor(act,opt,i).map(s=>s.text),spoken)
        assert.deepEqual([!!scene.language,!!scene.cheeky],[!!item.language,!!item.cheeky])
        const accepted=record(scene,1,p=>cast.actor(p))
        assert.equal(audible(accepted,opt).length,2)
        assert.equal(audible(accepted,{...opt,frequency:'off'}).length,0)
        if(i<3){
          assert.equal(audible(accepted,clean).length,2)
          assert.equal(cleanLine(act,opt,i,1),i===1?undefined:i)
          continue
        }
        const row=expected[i]
        assert.ok(Array.isArray(row))
        const [first,setup,setupEn,punch,punchEn]=row
        assert.deepEqual(spoken,[setupEn,punchEn])
        assert.deepEqual(spoken.map(ru),[setup,punch])
        assert.equal(scene.lines[0].speaker.id,(first?turn.result.captured!:turn.result.piece).id)
        assert.equal(cleanLine(act,opt,i,1),undefined)
        assert.notEqual(!!item.language,!!item.cheeky)
        assert.equal(audible(accepted,clean).length,0)
        assert.equal(audible(accepted,{...opt,[item.language?'language':'cheeky']:false}).length,0)
        assert.equal(audible(accepted,{...opt,[item.language?'cheeky':'language']:false}).length,2)
      }
    }
  }
})

test('library search never indexes a disabled line, even through its other translation',()=>{
  for(const [term,gate,id] of [
    ['Ни хрена не видно','language','pxn-story'],
    ['I can’t see shit','language','pxn-story'],
    ['В какой из шуб','cheeky','qxp-story'],
    ['Which fur coat','cheeky','qxp-story'],
  ] as const){
    for(const language of [false,true])for(const cheeky of [false,true]){
      const opt={...clean,language,cheeky}
      const has=(frequency:'off'|'normal')=>findClips(acts,term,{...opt,frequency}).filter(result=>result.clip.id===id)
      assert.deepEqual(has('off'),[])
      const matches=has('normal')
      assert.equal(matches.length,Number(opt[gate]),term)
      if(opt[gate])assert.equal(matches[0].line,3+Number(gate==='cheeky'&&language))
    }
  }
})
