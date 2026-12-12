import assert from 'node:assert/strict'
import test from 'node:test'
import { createPosition, fromFen, kingSquare, legalMoves, parseSquare as sq } from '../chess'
import { ru } from '../../src/i18n'
import { castFor, catalogue, linesFor, shelfOf, staging } from '../../src/library/catalogue'
import { defaults } from '../../src/game/options'
import { Match } from '../../src/game/match'
import { findClips, billing } from '../../src/library/find'
import { readScreening, previewLink } from '../../src/library/links'
import { sequenceFor, storyPoster, storySound } from '../../src/library/stories'
import { variantStory } from '../../src/library/variants'
import { specialPlays, variantSequence } from './variants'
import { variantTrial,castleTrial } from './variant-positions'

const options=defaults()
const all=catalogue(),clips=all.filter(c=>c.specialPlay)
test('3,840 legal castles on cleared Chess960 ranks, including both colors, use the actual king and rook',()=>{
  const count=new Map<string,number>()
  for(let i=0;i<960;i++)for(const side of ['king','queen'] as const)for(const color of ['w','b'] as const){
    const match=castleTrial(i,side,color)
    const turn=match.turns[0],move=turn.result.move,layout=i+' '+side+' '+color
    const play=variantStory(match.turns,turn,options)!
    const clip=clips.find(c=>c.specialPlay===play)!
    assert.equal(clip.specialPlay,play,layout)
    const {lead,partner}=castFor(clip,match.initial,i,turn)
    assert.strictEqual(lead,turn.before.board[move.from!],layout)
    assert.strictEqual(partner,turn.before.board[move.rookFrom!],layout)
    assert.equal(lead.color,color)
    assert.equal(partner?.color,color)
    assert.equal(lead.id,turn.result.position.board[move.to]!.id)
    assert.equal(partner?.id,turn.result.position.board[move.rookTo!]!.id)
    count.set(play,(count.get(play)??0)+1)
  }
  assert.deepEqual(Object.fromEntries(count),{
    'house-king':552,'house-swap':324,'house-across':948,'house-standard':972,'house-rook':552,'house-long':492,
  })
  const normal=fromFen('4k3/8/8/8/8/8/8/4K2R w K - 0 1')
  const classic=new Match(options,[normal])
  assert.equal(variantStory(classic.turns,classic.push(0,legalMoves(normal).find(m=>m.castle)!),options),undefined)
})

test('all six letters follow the transferred person onto A and B, with a special fitting for every kind of promotion',()=>{
  for(const [id,scene] of specialPlays){
    if(scene.kind!=='bughouse')continue
    const clip=clips.find(c=>c.specialPlay===id)!
    for(const dest of [0,1] as const)for(const role of ['q','r','b','n'] as const){
      const match=variantTrial(id,dest,role)
      const {turns}=match,turn=turns.at(-1)!
      assert.equal(turn.board,dest)
      for(const earlier of turns.slice(0,-1))assert.equal(variantStory(turns,earlier,options),undefined)
      assert.equal(variantStory(turns,turn,options),id)
      const {lead,partner}=castFor(clip,match.initial,42,turn)
      assert.equal(lead.id,turns.at(-2)?.result.captured?.id)
      assert.equal(lead.role,scene.cast[0])
      assert.equal(lead.promoted,undefined)
      assert.strictEqual(partner,turn.result.position.board[kingSquare(turn.result.position,lead.color)])
      assert.equal(partner?.color,lead.color)
      assert.equal(partner?.id[0],dest?'B':'A')
      assert.notEqual(partner?.id[0],lead.id[0])
      if(id==='postcard-again')assert.equal(turns.at(-2)?.result.captured?.role,role)
    }
  }
})

test('a pawn making a second trip remembers only its most recent promotion status, including after undo',()=>{
  const a=fromFen('7k/8/8/8/8/8/p7/1R5K b - - 0 1','bughouse','A')
  const b=fromFen('7k/8/8/8/8/8/8/3R3K b - - 0 1','bughouse','B')
  const m=new Match({...options,variant:'bughouse',players:'local',lineup:'four'},[a,b])
  m.push(0,{from:sq('a2'),to:sq('a1'),promotion:'q'})
  m.push(0,{from:sq('b1'),to:sq('a1')})
  const first=m.push(1,{from:null,to:sq('d4'),drop:'p'})
  m.push(1,{from:sq('d1'),to:sq('d4')})
  const second=m.push(0,{from:null,to:sq('a5'),drop:'p'})
  assert.equal(first.result.piece.id,second.result.piece.id)
  assert.equal(variantStory(m.turns,first,options),'postcard-again')
  assert.equal(variantStory(m.turns,second,options),'postcard-pawn')
  assert.equal(m.undo(),true)
  assert.equal(m.turns.length,4)
  assert.equal(variantStory(m.turns,first,options),'postcard-again')
  assert.equal(m.redo(),true)
  assert.equal(variantStory(m.turns,m.turns.at(-1)!,options),'postcard-pawn')
})

test('twelve variant stories match their stage and replay, honor both switches and travel without private room data',()=>{
  assert.equal(clips.length,12)
  for(const clip of clips){
    const id=clip.specialPlay!,scene=specialPlays.get(id)!
    const match=variantTrial(id)
    const turn=match.turns.at(-1)!
    assert.equal(variantStory(match.turns,turn,options),id)
    assert.equal(variantStory(match.turns,turn,{...options,frequency:'off'}),undefined)
    assert.equal(variantStory(match.turns,turn,{...options,antics:false}),undefined)
    assert.equal(shelfOf(clip),'variant')
    const {from,to,other,spec}=staging(clip,42,turn)
    assert.deepEqual([from,to,other],[27,27,28])
    assert.equal(spec.captured,undefined)
    const {lead,partner}=castFor(clip,[createPosition('standard')],42)
    assert.deepEqual([lead.role,partner?.role],scene.cast)
    assert.equal(lead.color,partner?.color)
    assert.notEqual(ru(billing(clip)),billing(clip))
    const seq=variantSequence(id)
    assert.deepEqual(sequenceFor(clip,options,0),seq)
    assert.ok(storyPoster(seq)>0&&storyPoster(seq)<1)
    for(const voices of [true,false]){
      const sound=storySound(seq,42,[{role:lead.role,name:'Kit'},{role:partner!.role,name:'Len'}],voices)
      assert.ok(sound.hits.length>0,clip.id)
      assert.equal(sound.seconds,seq.duration/1000)
    }
    const link=previewLink('https://example.com/?session=private#room=moves',clip,'court',42)!
    assert.equal(readScreening(link)?.id,clip.id)
    assert.doesNotMatch(link,/private|room|session|moves/)
  }
})

test('titles, 67 spoken lines, both languages and variant names are searchable, and silent mode keeps scripts private',()=>{
  let n=0
  for(const clip of clips){
    const {title,lines}=specialPlays.get(clip.specialPlay!)!
    n+=lines.length
    assert.equal(ru(clip.name),title[0])
    assert.deepEqual(linesFor(clip,options,42).map(t=>t.text),lines.map(row=>row[3]))
    for(const [,,russian,english] of lines){
      assert.equal(ru(english),russian,english)
      for(const query of [russian,english]){
        assert.ok(findClips(clips,query,options).some(r=>r.clip.id===clip.id),query)
      }
    }
  }
  assert.equal(n,67)
  for(const q of ['960','Fischer Random','Фишера','шведки','Bughouse','высадка']){
    assert.equal(findClips(clips,q,options).length,6,q)
  }
  const quiet={...options,frequency:'off' as const}
  for(const q of ['от солнечного','Good. Now one for each ear','первым кота пускают']){
    assert.equal(findClips(clips,q,quiet).length,0)
  }
})
