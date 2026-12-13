import test from 'node:test'
import assert from 'node:assert/strict'
import {ru} from '../../src/i18n'
import {defaults} from '../../src/game/options'
import {Match} from '../../src/game/match'
import {alternatives,availableClips,castFor,linesFor} from '../../src/library/catalogue'
import {cleanLine,findClips} from '../../src/library/find'
import {previewLink,readScreening} from '../../src/library/links'
import {Director} from '../writers-room'
import {rehearsal} from '../ru-finales/positions'
import {tieBits} from '../ru-ties'
import {ties,chooseTie} from './ties'

const endings={stalemate:'quiet',threefold:'repeat','fifty-move':'fifty',insufficient:'bare'} as const

test('The last mover’s king leads each drawn game and the same pair returns for all four readings',()=>{
  for(const {key,id,name} of ties) {
    const {start,steps}=rehearsal(endings[key])
    const opt=defaults()
    const match=new Match(opt,[start])
    for(const step of steps)match.push(0,step.move,42)
    const turn=match.last(0)!
    assert.equal(turn.tie,key)
    assert.equal(match.outcome?.reason,key)
    assert.equal(match.outcome?.winner,undefined)
    const {before,result}=turn
    const {piece,position}=result
    const cast=[piece.color,position.turn].map(side=>position.board.find(p=>p?.role==='k'&&p.color===side)!.id)
    for(const style of ['court','festival','medieval','modern'] as const){
      const options={...opt,style}
      const clips=availableClips(options)
      const clip=clips.find(c=>c.id===id)!
      assert.equal(alternatives(clip,clips).length,4)
      assert.equal(clip.ensemble,key)
      const {lead,partner}=castFor(clip,[start],turn.seed,turn)
      assert.deepEqual([lead.id,partner!.id],cast)
      const book=tieBits[key]
      assert.equal(ru(name).endsWith(book.title[0]),true)
      const director=new Director([start],()=>0,style)
      for(const [i,[,a,b,c,d]] of book.lines.entries()){
        const played=director.afterMove(before,result,i+1,options,false,undefined,false,undefined,undefined,undefined,undefined,key)
        assert.ok(played?.chorus)
        assert.equal(played.exchange,undefined)
        assert.deepEqual(played.lines.map(line=>line.speaker.id),cast)
        assert.deepEqual(played.lines.map(line=>line.text),[b,d])
        assert.deepEqual(played.lines.map(line=>ru(line.text)),[a,c])
        assert.deepEqual(linesFor(clip,options,i),[{partner:false,text:b},{partner:true,text:d}])
        const url=previewLink('https://example.org/?lang=ru#private',clip,style,42,cleanLine(clip,options,i,42))!
        const saved=readScreening(url)!
        assert.equal(saved.id,id)
        assert.equal((saved.line??saved.seed)%4,i)
        if(style==='medieval')for(const text of [c,d]){
          const found=findClips(clips,text,options).find(hit=>hit.clip.id===id)
          assert.equal(found?.line,i,text)
        }
      }
    }
  }
})

test('A quiet draw can stay quiet, a final check can draw, a live check or checkmate never draws',()=>{
  for(const {key} of ties){
    const status={reason:key,over:true,check:false}
    assert.deepEqual([0,1024,2048,3072].map(seed=>chooseTie(status,seed)),[key,key,key,undefined])
    assert.equal(chooseTie({...status,check:true},3072),key)
  }
  assert.equal(chooseTie({reason:'checkmate',over:true,check:true,winner:'b'},42),undefined)
  assert.equal(chooseTie({over:false,check:true},42),undefined)
  const enabled=defaults()
  assert.equal(availableClips({...enabled,frequency:'off'}).filter(c=>c.react==='draw').length,4)
  assert.equal(availableClips({...enabled,antics:false}).filter(c=>c.react==='draw').length,0)
})
