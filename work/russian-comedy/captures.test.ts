import assert from 'node:assert/strict'
import test from 'node:test'
import { fromFen, type Role } from '../chess'
import { Director } from '../writers-room'
import { interludes } from '../ru-captures'
import { Match } from '../../src/game/match'
import { defaults } from '../../src/game/options'
import { ru } from '../../src/i18n'
import { movement } from '../../src/art/show'
import { alternatives, availableClips, castFor, clipFromTurn, linesFor, staging } from '../../src/library/catalogue'
import { findClips } from '../../src/library/find'
import { readScreening, previewLink } from '../../src/library/links'
import { storyBox } from './frame'

/** A legal position per pair, including pawn and king captures. Leave both
 * sides an extra pawn to prevent an immediate insufficient material draw. */
function exercise(role:Role,victim:Role) {
  const ranks=['k7','7p','8','3'+victim+'4','8','8','P7',role==='k'?'8':'7K']
  const square=role==='r'||role==='q'?19:role==='n'?18:26
  const file=square%8
  ranks[7-(square>>3)]=file+role.toUpperCase()+(7-file)
  const start=fromFen(ranks.join('/')+' w - - 0 1')
  const o=defaults()
  for(let seed=1;seed<200;seed++){
    const match=new Match(o,[start])
    const take=match.legal.find(m=>m.from===square&&m.to===35)
    assert.ok(take,role+victim)
    const turn=match.push(0,take,seed)
    if(turn.interlude)return {match,turn}
  }
  throw Error('No third take for '+role+victim)
}

test('all 30 Russian captures play in a legal match and the replay preserves actor, beat and words',()=>{
  const o=defaults()
  const clips=availableClips(o)
  const acts=clips.filter(c=>c.interlude)
  assert.equal(acts.length,30)
  for(const act of acts){
    const key=(act.role+act.partner) as keyof typeof interludes
    assert.ok(storyBox[key])
    const number=interludes[key]
    assert.equal(act.name,number.title[1])
    assert.equal(ru(act.name),number.title[0])
    const {match,turn}=exercise(act.role,act.partner!)
    assert.equal(clipFromTurn(turn,o,clips),act)
    assert.equal(movement(turn,o,null).interlude,true)
    assert.equal(!!turn.encore,false)
    assert.equal(alternatives(act,clips).length,3)
    const {lead,partner}=castFor(act,match.initial,turn.seed,turn)
    assert.equal(lead.id,turn.result.piece.id)
    assert.equal(partner?.id,turn.result.captured?.id)
    assert.equal(staging(act,turn.seed,turn).spec.interlude,true)
    for(const [i,[first,setup,setupEn,punch,punchEn]] of number.lines.entries()){
      const random=[0,(i+.125)/3]
      const director=new Director(match.initial,()=>random.shift()!)
      const scene=director.afterMove(turn.before,turn.result,1,o,false,undefined,true)
      assert.deepEqual(scene?.lines.map(l=>l.speaker.id),first?[partner!.id,lead.id]:[lead.id,partner!.id],key)
      assert.deepEqual(scene?.lines.map(l=>l.text),[setupEn,punchEn],key)
      assert.deepEqual(scene?.lines.map(l=>ru(l.text)),[setup,punch],key)
      assert.deepEqual(linesFor(act,o,i),[{partner:!!first,text:setupEn},{partner:!first,text:punchEn}])
      const shared=previewLink('https://example.org/',act,o.style,43,i)!
      assert.deepEqual(readScreening(shared),{id:act.id,style:o.style,seed:43,line:i})
    }
    const silent=new Director(match.initial,()=>0)
    assert.equal(silent.afterMove(turn.before,turn.result,1,{...o,frequency:'off'},false,undefined,true),null)
  }
})

test('a capture can be found by its Russian or English punch line without exposing the lines in silent play',()=>{
  const o=defaults(),clips=availableClips(o)
  for(const term of ['на всех станциях','on every station']){
    const list=findClips(clips,term,o)
    assert.ok(list.some(a=>a.clip.id==='bxq-story'&&a.line===0))
    assert.deepEqual(findClips(clips,term,{...o,frequency:'off'}),[])
  }
})
