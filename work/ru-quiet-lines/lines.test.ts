import {ordinaryMoves} from '../../tests/expected'
import assert from 'node:assert/strict'
import test from 'node:test'
import {defaults, type SetStyle} from '../../src/game/options'
import {ru} from '../../src/i18n'
import {availableClips,firstReading,linesFor,scriptsFor} from '../../src/library/catalogue'
import {cleanLine,findClips} from '../../src/library/find'
import {previewLink,readScreening} from '../../src/library/links'
import {fromFen,parseSquare as sq,play,type Role} from '../chess'
import {Director} from '../writers-room'
import {Match} from '../../src/game/match'
import {proposePersonal,recordedPersonal} from '../../src/game/personal'
import {proposeChapter,recordedStory} from '../../src/game/serial'
import {record} from '../../src/game/remarks'
import {rehearsal} from '../russian-comedy/serial-positions'
import {step} from '../russian-comedy/personal-fixtures'
import {moveAsides,moveTranslations} from './index'

const plain=defaults()
const styles:SetStyle[]=['court','festival','medieval','modern']
const all=availableClips(plain)
const moves=all.filter(c=>c.group==='moves')
const normalized=(text:string)=>text.toLowerCase().replace(/ё/g,'е').replace(/[^\p{L}0-9]/gu,'')

test('every walk has a visual joke and one line for each of three companies',()=>{
  assert.equal(moves.length,ordinaryMoves)
  const seen=new Set<string>()
  for(const clip of moves){
    const lines=styles.map(style=>moveAsides(clip.role,clip.variant,style))
    for(const pair of lines){
      assert.equal(pair.length,2,clip.id)
      assert.equal(pair[0],lines[0][0])
    }
    assert.deepEqual(lines[0],lines[1])
    for(const {line,lead,language,cheeky,reply,callback} of [...lines[0],lines[2][1],lines[3][1]]){
      assert.equal(lead,'actor')
      assert.ok(!language&&!cheeky&&!reply&&!callback)
      assert.doesNotMatch(line,/\b(hell|damn|bastard|pissed|screwed|bloody|ass|arse|bitch|\w*shit\w*|fuck\w*)\b/i)
      const translated=ru(line)
      assert.equal(translated,moveTranslations[line])
      assert.match(translated,/[а-яё]/i)
      assert.ok(line.length<=44&&translated.length<=42,clip.id+' '+line+' / '+translated)
      for(const s of [line,translated]){
        assert.ok(s.trim()===s&&s.length>0&&!seen.has(normalized(s)),s)
        seen.add(normalized(s))
      }
    }
  }
  assert.equal(Object.keys(moveTranslations).length,ordinaryMoves*4)
  assert.equal(seen.size,ordinaryMoves*8)
})

test('the selected label survives a translation, a cast change and a clean link from either language setting',()=>{
  for(const clip of moves)for(const style of styles){
    const base={...plain,style}
    const pair=moveAsides(clip.role,clip.variant,style)
    for(const language of [true,false]){
      const options={...base,language}
      for(const seed of [0,43,0xfffffffe,0xffffffff]){
        const expected=pair[seed%2].line
        const start=firstReading(clip,options,seed)
        assert.equal(linesFor(clip,options,start)[0].text,expected)
        const line=cleanLine(clip,options,start,seed)
        const shared=previewLink('https://example.test/?room=old&language=1#private',clip,style,seed,line)!
        assert.deepEqual([...new URL(shared).searchParams.keys()],['clip','set','take','line'])
        const selected=readScreening(shared)!
        assert.equal(linesFor(clip,base,selected.line!)[0].text,expected)
        assert.equal(cleanLine(clip,{...options,frequency:'off'},start,seed),undefined)
      }
    }
  }
})

test('a quoted aside selects the exact line in either language, including at standard settings',()=>{
  for(const clip of moves)for(const style of ['court','medieval','modern'] as const){
    const opts={...plain,style}
    for(const {line} of moveAsides(clip.role,clip.variant,style).slice(style==='court'?0:1)){
      for(const query of [line,ru(line)]){
        const [hit]=findClips(moves,query,opts)
        assert.equal(hit?.clip.id,clip.id,query)
        assert.equal(scriptsFor(clip,opts)[hit.line!]?.line,line,query)
        assert.ok(findClips([clip],query,{...opts,frequency:'off'}).every(x=>x.line===undefined))
      }
    }
  }
})

function walk(role:Role){
  const square={p:'d4',b:'e4',n:'f4',r:'d4',q:'d4',k:'e2'}[role]
  const pos=fromFen('6k1/7p/8/8/8/'+(role==='k'?'8':'3'+role.toUpperCase()+'4')+'/8/4K3 w - - 0 1')
  const result=play(pos,{from:sq(role==='k'?'e1':'d3'),to:sq(square)})
  assert.ok(!result.status.over&&!result.status.check&&!result.captured)
  return {pos,result}
}

test('a real quiet move can name its prop, skip a turn and give the unseen line on a later visit',()=>{
  for(const clip of moves)for(const style of styles){
    const {pos,result}=walk(clip.role)
    const opts={...plain,style}
    const direction={routine:clip.variant}
    const speak=(d:Director,ply:number,settings=opts)=>d.afterMove(pos,result,ply,settings,direction)
    const d=new Director(pos,()=>0,style)
    const [common,cast]=moveAsides(clip.role,clip.variant,style)
    const first=speak(d,1)
    assert.equal(first?.lines[0].text,common.line,clip.id)
    assert.equal(first?.lines[0].speaker.id,result.piece.id)
    assert.equal(speak(d,2),null)
    assert.equal(speak(d,4)?.lines[0].text,cast.line,clip.id)
    assert.ok(!moveTranslations[speak(d,7)!.lines[0].text])
    assert.equal(speak(new Director(pos,()=>.999,style),1),null)
    assert.equal(speak(new Director(pos,()=>0,style),1,{...opts,frequency:'off'}),null)
    const noProps=speak(new Director(pos,()=>0,style),1,{...opts,antics:false})
    assert.ok(noProps&&!moveTranslations[noProps.lines[0].text])
    const reduced=new Director(pos,()=>0,style).afterMove(pos,result,1,opts)
    assert.ok(reduced&&!moveTranslations[reduced.lines[0].text])
  }
})

test('a prop can take an opening slot without starting a phantom callback',()=>{
  for(const serial of [true,false])for(const roll of [0,.87499,.875,.99999]){
    const fixture=serial?rehearsal('iron','move'):undefined
    const opts=fixture?.options??plain
    const m=new Match(opts,fixture?[fixture.start]:undefined)
    let draws=0
    const d=new Director(m.initial,()=>draws++===0?0:roll,opts.style)
    const turn=m.push(0,fixture?.moves[0]??step('a2a3'),fixture?.seeds[0]??37)
    const actor=d.actor.bind(d)
    const chapter=proposeChapter(m.turns,turn,opts)
    const character=proposePersonal(m.turns,turn,opts,opts.style,actor)
    const scene=d.afterMove(turn.before,turn.result,1,opts,{routine:turn.routine,serial:chapter,character})
    assert.ok(scene)
    turn.scene=scene
    turn.remarks=record(scene,1,actor)
    assert.equal(draws,2)
    assert.equal(!!recordedStory(turn,opts),serial&&roll<.875)
    assert.equal(!!recordedPersonal(turn,opts),!serial&&roll<.875)
    if(roll>=.875){
      const asides=moveAsides(turn.result.piece.role,turn.routine,opts.style)
      assert.equal(scene.lines.length,1)
      assert.equal(scene.lines[0].text,asides[roll===.875?0:1].line)
    }
  }
})

test('after the setup a story keeps its middle and ending even on a different prop',()=>{
  const {options,start,moves,seeds}=rehearsal('iron','move')
  const match=new Match(options,[start])
  let draws:number[]=[]
  const d=new Director(match.initial,()=>draws.shift()??0,options.style)
  for(const [i,move] of moves.entries()){
    const t=match.push(0,move,seeds[i])
    if(i%2)continue
    draws=[0,i===0?0:.999]
    const serial=proposeChapter(match.turns,t,options)
    const scene=d.afterMove(t.before,t.result,i+1,options,{serial,routine:t.routine})
    assert.ok(scene)
    t.scene=scene
    t.remarks=record(scene,i+1,d.actor.bind(d))
    assert.equal(recordedStory(t,options)?.steps.at(-1)?.moment,['setup','middle','move'][i/2])
  }
})
