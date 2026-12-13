import {test} from 'node:test'
import assert from 'node:assert/strict'
import {defaults} from '../../src/game/options'
import {Match, fromSelection} from '../../src/game/match'
import {parseSquare as sq, fromFen, type Color} from '../chess/index'

const move=(m:Match,from:string,to:string)=>m.push(m.view,{from:sq(from),to:sq(to)})
const local=()=>new Match({...defaults(),players:'local',variant:'bughouse',lineup:'four'})

test('Local Chess960 hands off immediately, undo and redo step one ply',()=>{
  const m=new Match({...defaults(),players:'local',variant:'chess960',index:0,side:'b'})
  assert.equal(m.movable,'w')
  move(m,'a2','a3')
  assert.equal(m.movable,'b')
  move(m,'a7','a5')
  assert.equal(m.undo(),true)
  assert.equal(m.turns.length,1)
  assert.equal(m.movable,'b')
  assert.equal(m.redo(),true)
  assert.match(m.exportMoves(),/\[Black "Black"\]/)
  assert.match(m.exportMoves(),/1\. a3 a5/)
  m.resign()
  assert.equal(m.resultTitle(),'Black wins')
})

test('Both sides on both boards get their reserve and undo restores the right identity',()=>{
  const m=local()
  move(m,'e2','e4')
  move(m,'d7','d5')
  move(m,'e4','d5')
  assert.ok(m.switchBoard())
  assert.equal(m.home.pockets.b[0].id,'A:d7')
  move(m,'e2','e4')
  const drop=fromSelection(m.legal,{reserve:m.home.pockets.b[0]}).find(move=>move.to===sq('d5'))!
  m.push(1,drop)
  assert.ok(m.playersTurn)
  move(m,'e4','d5')
  assert.ok(m.switchBoard())
  assert.equal(m.home.pockets.b[0].id,'A:d7')
  assert.equal(m.last(0)?.result.san,'exd5')
  assert.ok(m.undo())
  assert.equal(m.view,1)
  assert.equal(m.home.board[sq('d5')]?.id,'A:d7')
  assert.ok(m.redo())
  assert.equal(m.last(1)?.result.san,'exd5')
  assert.equal(m.switchBoard(),true)
  assert.ok(m.legal.some(move=>move.drop==='p'))
  assert.equal(m.home.pockets.b.length,1)
  assert.equal(m.positions[1].pockets.b.length,0)
  assert.match(m.exportMoves(),/\[WhiteB "B White"\]/)
})

test('A local duo has opposite colors and undo returns to the last human turn',()=>{
  for(const side of ['w','b'] as const){
    const m=new Match({...defaults(),players:'local',variant:'bughouse',lineup:'team',side})
    assert.equal(m.human(0,side),true)
    assert.equal(m.human(1,side),false)
    assert.equal(m.movable,side)
    assert.equal(m.playersTurn,side==='w')
    m.switchBoard()
    assert.equal(m.playersTurn,side!=='w')
    if(side==='w')m.switchBoard()
    move(m,'e2','e4')
    move(m,'e7','e5')
    m.switchBoard()
    move(m,'a2','a3')
    assert.ok(m.undo())
    assert.equal(m.turns.length,0)
    assert.ok(m.playersTurn)
    assert.equal(m.view,side==='w'?0:1)
    assert.ok(m.redo())
    assert.equal(m.turns.length,3)
  }
})

test('Checkmate on B wins both boards for White on B and Black on A',()=>{
  const m=local()
  m.switchBoard()
  for(const [a,b] of [['e2','e4'],['e7','e5'],['d1','h5'],['b8','c6'],['f1','c4'],['g8','f6'],['h5','f7']])move(m,a,b)
  assert.equal(m.outcome?.board,1)
  assert.equal(m.outcome?.winner,'w')
  assert.equal(m.resultTitle(),'White wins on B')
  assert.match(m.exportMoves(),/0-1\n$/)
  assert.ok(m.switchBoard())
  assert.equal(m.playersTurn,false)
  assert.ok(m.undo())
  assert.equal(m.view,1)
  assert.ok(m.playersTurn)
  assert.ok(m.redo())
  assert.equal(m.outcome?.reason,'checkmate')
})

test('Seat colors and online control stay relative to the assigned board',()=>{
  for(const b of [0,1] as const)for(const side of ['w','b'] as Color[]){
    const m=new Match({...defaults(),variant:'bughouse',players:'online',seatBoard:b,side,lineup:'four'})
    assert.equal(m.view,b)
    assert.equal(m.movable,side)
    assert.notEqual(m.side(m.away),side)
    assert.equal(m.switchBoard(),false)
    m.waiting=true
    assert.equal(m.playersTurn,false)
    move(m,'e2','e4')
    assert.equal(m.canUndo,false)
    assert.equal(m.undo(),false)
    m.waiting=false
    assert.equal(m.playersTurn,side==='b')
  }
})

test('Board B promotes an original B pawn without touching board A',()=>{
  const m=new Match({...defaults(),players:'local',lineup:'four',variant:'bughouse'},[
    fromFen('4k3/8/8/8/8/8/8/4K3 w - - 0 1','bughouse','A'),
    fromFen('7k/P7/8/8/8/8/8/4K3 w - - 0 1','bughouse','B'),
  ])
  m.switchBoard()
  m.push(m.view,{from:sq('a7'),to:sq('a8'),promotion:'n'})
  assert.equal(m.home.board[sq('a8')]?.role,'n')
  assert.equal(m.positions[0],m.initial[0])
})

test('Two teammates can restore successive moves before either computer replies',()=>{
  for(const side of ['w','b'] as const)for(const reverse of [true,false]){
    const m=new Match({...defaults(),players:'local',variant:'bughouse',lineup:'team',side})
    const [first,second]=side==='w'?[0,1] as const:[1,0] as const
    // One CPU opens. Then both partners move before either CPU answers.
    const push=(board:0|1,from:string,to:string,seed:number)=>m.push(board,{from:sq(from),to:sq(to)},seed)
    push(second,'e2','e4',1)
    const white=()=>push(first,'e2','e4',2)
    const black=()=>push(second,'d7','d5',3)
    if(reverse){black();white()}else{white();black()}
    push(first,'c7','c5',4)
    push(second,'e4','d5',5)
    const saved=m.exportMoves()
    const before=m.turns.slice()
    assert.equal(m.positions[first].pockets.b[0].id,second===0?'A:d7':'B:d7')
    assert.ok(m.undo())
    assert.ok(m.undo())
    assert.equal(m.turns.length,1)
    assert.ok(m.redo())
    assert.equal(m.turns.length,2)
    assert.ok(m.canRedo)
    assert.equal(m.view,reverse?first:second)
    assert.ok(m.playersTurn)
    assert.ok(m.redo())
    assert.equal(m.canRedo,false)
    assert.equal(m.exportMoves(),saved)
    before.forEach((t,i)=>assert.equal(m.turns[i],t))
  }
})

test('Four human players stay on the board they just restored',()=>{
  const m=local()
  move(m,'e2','e4')
  m.switchBoard()
  move(m,'d2','d4')
  assert.ok(m.undo()&&m.undo()&&m.redo())
  assert.equal(m.view,0)
  assert.ok(m.canRedo)
  assert.equal(m.last(0)?.result.san,'e4')
  assert.ok(m.redo())
  assert.equal(m.view,1)
})
