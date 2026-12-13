import assert from 'node:assert/strict'
import test from 'node:test'
import {defaults} from '../../src/game/options'
import {ru} from '../../src/i18n'
import {availableClips,clipFromTurn,scriptsFor} from '../../src/library/catalogue'
import {findClips} from '../../src/library/find'
import {castleTrial} from '../russian-comedy/variant-positions'

const options=defaults()
const all=availableClips(options)
const studio=all.filter(c=>c.group==='specials')
const ids=(query:string)=>findClips(all,query,options).map(hit=>hit.clip.id)
const castles=['castle960','castle960-king','castle960-rook','castle960-cross']
const drops=['drop-p','drop-n','drop-b','drop-r','drop-q']
const under=['promote-r','promote-b','promote-n']

test('the same four studio routines cover both flanks in legal Chess960 replays',()=>{
  const opts={...options,variant:'chess960' as const}
  for(const side of ['king','queen'] as const){
    const short=side==='king'
    for(const color of ['w','b'] as const){
      const actual=new Set<string>()
      for(let i=0;i<960;i++){
        const turn=castleTrial(i,side,color).turns[0]
        const id=clipFromTurn(turn,opts,studio).id
        if(i===291)assert.equal(id,'castle960-rook')
        if(i===74&&!short)assert.equal(id,'castle960')
        actual.add(id)
      }
      assert.deepEqual(actual,new Set(castles))
    }
    const expected=[short?'castle':'castle-queen',...castles]
    const spellings=short?['O-O','О-О','0–0+','3. O-O']:['O-O-O','0–О–O+','О-О-О','8… 0-0-0']
    for(const q of spellings)assert.deepEqual(ids(q),expected,q)
    const names=short?['short castle','king-side castling','короткая рокировка']:
      ['castle long','queenside castling','длинная рокировка','рокировка на ферзевом фланге']
    for(const q of names)assert.deepEqual(ids(q).slice(0,5),expected,q)
  }
})

test('notation selects one animation for each result piece, including pasted scores',()=>{
  for(const [letter,initial] of [['P','П'],['N','К'],['B','С'],['R','Л'],['Q','Ф']]){
    const role=letter.toLowerCase()
    for(const q of [letter+'@',letter+'@f',initial+'@',initial+' @ f6#','B · 1… '+letter+'@e5'])
      assert.deepEqual(ids(q),['drop-'+role],q)
    if(role==='p')continue
    for(const q of ['='+letter,'='+initial,'bxa8='+letter,'b:a8'+initial,'5… bxc1='+letter,'g8='+letter+'#!'])
      assert.deepEqual(ids(q),['promote-'+role],q)
  }
  assert.deepEqual(ids('1… P@e5'),['drop-p'])
  assert.deepEqual(ids('@'),drops)
  assert.deepEqual(ids('='),['promote-q',...under])
  assert.deepEqual(ids('bxa8='),['promote-q',...under])
  for(const q of ['K@','Кр@','P@a1','=P','=K','N@e9'])assert.deepEqual(ids(q),[],q)
})

test('variant names put moves before the related sketches',()=>{
  const chess=ids('Chess960'),bughouse=ids('Bughouse')
  assert.deepEqual(chess.slice(0,5),[...castles,'shuffle'])
  assert.ok(chess.includes('v-house-swap'))
  assert.deepEqual(bughouse.slice(0,6),['parcel',...drops])
  assert.ok(bughouse.includes('bit-deliver')&&bughouse.includes('v-postcard-pawn'))
  for(const q of ['Fischer Random','шахматы Фишера'])assert.deepEqual(ids(q),chess,q)
  for(const q of ['шведки','шведские шахматы'])assert.deepEqual(ids(q),bughouse,q)
  // Fragments can also occur in dialogue (фише in афише).
  assert.deepEqual(ids('фише').slice(0,5),chess.slice(0,5))
  assert.deepEqual(ids('шведк').slice(0,6),bughouse.slice(0,6))
  for(const q of ['Chess960 castling','рокировка Фишера','Fischer random long castle'])
    assert.deepEqual(ids(q).slice(0,4),castles,q)
  for(const q of ['особые ходы','special moves'])assert.deepEqual(ids(q),studio.map(c=>c.id),q)
})

test('move descriptions work in either language even with dialogue off',()=>{
  const silent={...options,frequency:'off' as const,antics:false}
  const clips=availableClips(silent)
  for(const [id,...examples] of [
    ['castle960-king','king stays','король остаётся на месте','рокировка без хода короля','castling with stationary king'],
    ['castle960-rook','stationary rook','ладья на месте','Chess960 rook stays','рокировка с неподвижной ладьёй'],
    ['castle960','swap','обмен местами','король и ладья меняются местами'],['castle960-cross','crossing','пути пересеклись'],
    ['shuffle','shuffle','жеребьёвка'],
    ['parcel','delivery','шведки передача','передача','передача фигуры партнёру'],
    ['drop-n','knight drop','drop a knight','сброс коня','шведки вброс коня'],
    ['drop-p','пешка из резерва','вброс пешки','pawn from the pocket'],
    ['drop-q','ферзь из кармана','queen from reserve'],
    ['drop-r','drop rook','высадка ладьи'],['drop-b','высадка слона','bishop drop'],
    ['promote-n','promote to knight','underpromotion knight','превращение пешки в коня','пешка становится конём'],
    ['promote-r','rook underpromotion','превратить пешку в ладью','превращение в ладью со взятием'],
    ['promote-b','promote a pawn to a bishop','пешка превращается в слона'],
    ['promote-q','queen a pawn','пешка идёт в ферзи','превращение в королеву'],
  ]){
    for(const q of examples){
      const results=findClips(clips,q,silent)
      assert.equal(results[0]?.clip.id,id,q)
      assert.deepEqual(results.filter(r=>r.clip.group==='specials').map(r=>r.clip.id),[id],q)
      assert.ok(results.every(r=>r.line===undefined))
    }
  }
  for(const q of ['underpromotion','слабое превращение','недопревращение','превращение пешки не в ферзя']){
    assert.deepEqual(ids(q).filter(id=>id.startsWith('promote-')),under,q)
  }
  assert.deepEqual(ids('underpromotion knight'),['promote-n','f-hatch'])
  for(const q of ['promote','capture promotion','превращение со взятием'])
    assert.deepEqual(ids(q).slice(0,4),['promote-q',...under],q)
  for(const q of ['drop a piece','вброс','сброс фигуры из резерва'])assert.deepEqual(ids(q).slice(0,5),drops,q)
  for(const q of ['e.p.','е.п.','exd6 e.p.','en passant capture','capture en passant','взятие пешки на проходе','пешка берёт на проходе'])
    assert.deepEqual(ids(q),['pass','bit-pass'],q)
})

test('an exact line selects its exchange and a move search keeps the supplied catalogue',()=>{
  for(const style of ['court','medieval','modern'] as const){
    const opts={...options,style}
    for(const clip of studio){
      const lines=scriptsFor(clip,opts)
      for(const {line,reply} of lines)for(const text of [line,reply]){
        if(!text)continue
        for(const query of [text,ru(text)]){
          const hit=findClips([clip],query,opts)[0]
          assert.ok(hit?.line!==undefined,clip.id+' '+style)
          const selected=lines[hit.line]
          assert.ok(selected.line===text||selected.reply===text,clip.id+' '+style)
          assert.ok(findClips([clip],query,{...opts,frequency:'off'}).every(hit=>hit.line===undefined))
        }
      }
    }
  }
  assert.deepEqual(findClips(all.filter(c=>c.group==='stories'),'N@',options),[])
  assert.equal(ids('priority delivery')[0],'r7')
  assert.deepEqual(ids('Л:Ф'),['rxq','rxq-encore','rxq-story'])
  assert.deepEqual(ids('проходная'),['bit-race'])
})
