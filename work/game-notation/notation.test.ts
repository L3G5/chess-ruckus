import assert from 'node:assert/strict'
import test from 'node:test'
import {Match,type Turn} from '../../src/game/match'
import {fromFen,legalMoves,parseSquare,play,type Role,type Variant} from '../chess'
import {isNotationQuery,notationHits,parseNotation} from './index'

// Use turns with no script, archive or remarks.
function game(line:string,bughouse=false){
  const game=new Match({players:'local',lineup:'four',side:'w',level:'casual',
    index:518,variant:bughouse?'bughouse':'standard'})
  for(const token of line.split(' ')){
    const move=bughouse?token.slice(1):token
    const to=parseSquare(move.slice(2))
    game.push(token[0]==='B'?1:0,move[1]==='@'?{from:null,to,drop:move[0] as Role}:
      {from:parseSquare(move.slice(0,2)),to},1)
  }
  return game
}

// Get engine spelling for all alternatives from the same position.
function alternatives(fen:string,variant:Variant='standard'):Turn[]{
  const before=fromFen(fen,variant)
  return legalMoves(before).map(move=>{
    const result=play(before,move)
    return {before,result,positions:[result.position],board:0,seed:1}
  })
}

const labels=(turns:Turn[],query:string,bughouse=false)=>notationHits(turns,query,bughouse).map(h=>h.move)

test('silent repeat visits retain their own identity, newest first, across undo and redo',()=>{
  const match=game('g1f3 g8f6 f3g1 f6g8 g1f3')
  const {turns}=match
  const last=turns.at(-1)
  const search=()=>labels(turns,'Кf3')
  assert.deepEqual(search(),['3. Nf3','1. Nf3'])
  assert.deepEqual(labels(turns,'1.Nf3'),['1. Nf3'])
  assert.deepEqual(labels(turns,'1...Nf3'),[])
  assert.deepEqual(labels(turns,'1…'),['1… Nf6'])
  assert.deepEqual(labels(turns,'1.'),['1. Nf3'])
  assert.deepEqual(labels(turns,'A Nf3'),[])
  assert.deepEqual(labels(turns,'f3'),[])
  match.undo()
  assert.deepEqual(search(),['1. Nf3'])
  match.redo()
  assert.equal(notationHits(turns,'nf3',false)[0].turn,last)
})

test('Bughouse labels use the local board number and side, also for real transfers and drops',()=>{
  const {turns}=game('Ae2e4 Be2e4 Ad7d5 Ae4d5 Bp@e5 Ab8c6 Ad5c6 Ba2a4 Bn@d3',true)
  const hits=(query:string)=>labels(turns,query,true)
  assert.deepEqual(hits('e4'),['B · 1. e4','A · 1. e4'])
  assert.deepEqual(hits('a4'),['B · 2. a4'])
  assert.deepEqual(hits('A e4'),['A · 1. e4'])
  assert.deepEqual(hits('A 2 exd5'),['A · 2. exd5'])
  assert.deepEqual(hits('B · 1…'),['B · 1… P@e5'])
  assert.deepEqual(hits('1b. П@e5'),['B · 1… P@e5'])
  assert.deepEqual(hits('e5'),[])
  for(const query of ['N@','К@d3','B · 2… N@d3+','B 2... N@d3','2b. N@d3+'])
    assert.deepEqual(hits(query),['B · 2… N@d3+'],query)
  for(const query of ['A N@','B 2. N@d3','2B. N@d3','N@d3#','Nd3'])assert.deepEqual(hits(query),[],query)
})

test('Chess960 stationary king castle and opposite flank remain distinct',()=>{
  const turns=alternatives('3k4/8/8/8/8/8/8/R1K4R w HA - 0 7','chess960')
  assert.deepEqual(labels(turns,'O-O'),['7. O-O'])
  assert.deepEqual(labels(turns,'0-0'),['7. O-O'])
  assert.deepEqual(labels(turns,'0-0+'),[])
  assert.deepEqual(labels(turns,'O-O-O'),['7. O-O-O+'])
  assert.deepEqual(labels(turns,'7. О–О–О+'),['7. O-O-O+'])
})

test('capture, file, rank and full square disambiguation survive search',()=>{
  const moves=alternatives('7k/8/8/8/8/1N6/8/1N3N1K w - - 0 1')
  for(const name of ['Nb1d2','N3d2','Nfd2'])assert.deepEqual(labels(moves,name),['1. '+name])
  assert.deepEqual(labels(moves,'Nd2'),[])
  const capture=alternatives('7k/8/8/8/2r5/1P1B4/8/7K w - - 0 1')
  assert.deepEqual(labels(capture,'bxc4'),['1. bxc4'])
  assert.deepEqual(labels(capture,'Bxc4'),['1. Bxc4'])
  assert.deepEqual(labels(capture,'С:c4'),['1. Bxc4'])
})

test('promotion role search covers captures and quiet promotions without mixing roles',()=>{
  const turns=alternatives('r6k/1P6/8/8/8/8/8/7K w - - 0 8')
  assert.deepEqual(labels(turns,'=N').sort(),['8. b8=N','8. bxa8=N'])
  for(const query of ['bxa8=N','b:a8К','b×a8=n!'])assert.deepEqual(labels(turns,query),['8. bxa8=N'])
  assert.deepEqual(labels(turns,'b8Ф'),['8. b8=Q+'])
})

test('en passant and check or mate need only be specified to narrow a search',()=>{
  const turns=[...alternatives('7k/8/8/3pP3/8/8/8/K7 w - d6 0 3'),
    ...alternatives('7k/8/3p4/4P3/8/8/8/K7 w - - 0 4')]
  assert.deepEqual(labels(turns,'exd6'),['4. exd6','3. exd6'])
  assert.deepEqual(labels(turns,'eхd6 e.p.'),['3. exd6'])
  const mate=game('f2f3 e7e5 g2g4 d8h4').turns
  assert.deepEqual(labels(mate,'Фh4'),['2… Qh4#'])
  assert.deepEqual(labels(mate,'2...Qh4#'),['2… Qh4#'])
  assert.deepEqual(labels(mate,'Qh4+'),[])
})

test('text queries and incomplete moves remain outside exact notation search',()=>{
  for(const query of ['','A','B','N','Nf','Кр','a','1','960','O','0','@','=','+','#','1..','1. ?',
    'N@a','P@b1','K@d2','=P','e9','e4 e5','B · ','RxQ','queen','mate','шах','рокировка','конь на f3'])
    assert.equal(isNotationQuery(query),false,query)
  assert.equal(parseNotation('Крe2')?.san,'Ke2')
  assert.equal(parseNotation('Кс3')?.san,'Nc3')
  assert.equal(parseNotation('Сс3')?.san,'Bc3')
  assert.equal(parseNotation('с8=Ф')?.san,'c8=Q')
  assert.equal(parseNotation('П@е5')?.san,'P@e5')
  assert.equal(parseNotation('Л1:f2')?.san,'R1xf2')
})
