import assert from 'node:assert/strict'
import test from 'node:test'
import {Match,type BoardId} from '../../src/game/match'
import {defaults} from '../../src/game/options'
import {parseSquare,type Color,type Variant} from '../chess'
import {liveNews} from './index'

function match(variant:Variant='bughouse',side:Color='b',seatBoard:BoardId=1,round=2){
  return new Match({...defaults(),variant,index:3,players:'online',round,lineup:'four',seatBoard,side})
}
function play(table:Match,board:BoardId,...moves:string[]){
  for(const move of moves)table.push(board,{from:parseSquare(move.slice(0,2)),to:parseSquare(move.slice(2))},45)
}

test('a waiting teammate sees a pawn while in check, even after the next capture goes to the other team',()=>{
  const film=match(),game=match()
  for(const m of [film,game]){
    play(m,0,'e2e4','d7d5')
    play(m,1,'e2e4','d7d5','f1b5')
  }
  const before=film.exportMoves()
  assert.equal(liveNews(film,game),undefined)
  play(game,0,'e4d5')
  const news=liveNews(film,game)!
  assert.equal(news.text,'B · Check! · Pawn ready')
  assert.equal(news.action,'board')
  play(game,0,'d8d5')
  assert.deepEqual(liveNews(film,game),news)
  assert.equal(film.home.pockets.b.length,0)
  assert.equal(film.exportMoves(),before)
  game.resign(0,'b')
  assert.deepEqual(liveNews(film,game),{text:'A · Your team wins!',action:'result'})
  film.disconnected=true
  assert.equal(liveNews(film,game)!.action,'result')
})

test('count only new deliveries to this seat, and retire the cue after a drop',()=>{
  const film=match(),game=match()
  for(const m of [film,game]){
    play(m,0,'e2e4','d7d5','e4d5')
    play(m,1,'e2e4')
  }
  const held=film.home.pockets.b[0].id
  play(game,0,'e7e6','d5e6','a7a6','e6f7')
  assert.equal(game.home.pockets.b[0].id,held)
  assert.equal(liveNews(film,game)!.text,'B · Pawn ready +1')
  for(let i=0;i<2;i++){
    const piece=game.home.pockets.b.at(-1)!
    game.push(1,{from:null,drop:'p',dropId:piece.id,to:parseSquare(i?'c6':'d5')},452)
    if(!i){
      assert.equal(liveNews(film,game)!.text,'B · Pawn ready')
      play(game,1,'g1f3')
    }
  }
  assert.equal(liveNews(film,game)!.text,'B · P@c6 · Their move')
})

test('both single-board variants give the player the new move and a result, including a resignation without a move',()=>{
  for(const mode of ['standard','chess960'] as const){
    const game=match(mode,'w',0),film=match(mode,'w',0)
    play(film,0,'e2e4')
    play(game,0,'e2e4','d7d5')
    assert.deepEqual(liveNews(film,game),{text:'d5 · Your move',action:'board'})
    game.resign(0,'w')
    assert.deepEqual(liveNews(film,game),{text:'Opponent wins',action:'result'})
    game.outcome=undefined
    film.disconnected=true
    assert.deepEqual(liveNews(film,game),{text:'Paused',action:'room'})
    film.roomClosed=true
    assert.equal(liveNews(film,game)?.text,'Room closed')
  }
})

test('a partner request leaves the existing replay alone, stale rounds, answered requests and local replays stay quiet',()=>{
  const game=match(),film=match()
  assert.equal(liveNews(film,game,{partner:{id:2,need:'n'}})?.text,'Partner asks · Knight')
  assert.equal(liveNews(film,game,{partner:{id:2,need:'wait'}})?.text,'Partner asks · Wait')
  assert.equal(liveNews(film,game,{partner:{id:2,need:'n',answer:'no'}}),undefined)
  play(game,0,'e2e4')
  assert.equal(liveNews(film,game)?.text,'A · e4 · New move')
  assert.equal(liveNews(game,film),undefined)
  assert.equal(liveNews(match('bughouse','b',1,1),game),undefined)
  assert.equal(liveNews(new Match(defaults()),game),undefined)
  assert.equal(liveNews(film),undefined)
})
