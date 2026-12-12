import { createPosition, fromFen, legalMoves, parseSquare as sq, type CastleSide, type Color, type Move, type Role } from '../chess'
import { Match, otherBoard, type BoardId } from '../../src/game/match'
import { defaults } from '../../src/game/options'
import type { VariantId } from './variants'

const settings={...defaults(),style:'medieval' as const,players:'local' as const,lineup:'four' as const,side:'w' as const}

/** Keep the actual king, entitled rook and opposing king from each starting
 * position. A pawn shields the other king along the rook's open file. */
export function castleTrial(index:number,side:CastleSide,color:Color){
  const pos=createPosition('chess960',index)
  pos.turn=color
  const rook=pos.castling[color][side]!
  const other=color==='w'?'b':'w'
  pos.castling[other]={king:null,queen:null}
  pos.castling[color][side==='king'?'queen':'king']=null
  pos.board=pos.board.map((piece,i)=>
    piece?.role==='k'||i===rook||(piece?.color===other&&piece?.role==='p'&&i%8===rook%8)?piece:null)
  const move=legalMoves(pos).find(m=>m.castle===side)
  if(!move)throw new Error('No castling for '+[index,side,color])
  const game=new Match({...settings,variant:'chess960',index},[pos])
  game.push(0,move,42)
  return game
}

const castles={
  'house-king':'R5KR','house-rook':'R3KR2','house-swap':'R4KR1',
  'house-across':'R3K1R1','house-long':'RK5R','house-standard':'R3K2R',
}
const mail={
  'postcard-pawn':'p','postcard-knight':'n','postcard-bishop':'b','postcard-rook':'r','postcard-queen':'q',
} as const

/** Match the physical piece that moved between boards. The promotion
 * example is deliberately Black to check that White isn't hard-wired. */
export function variantTrial(id:VariantId,target:BoardId=1,promotion:Role='q'){
  if(id in castles){
    const rank=castles[id as keyof typeof castles]
    const right=rank.endsWith('KR2')?'F':rank.endsWith('R1')?'G':'H'
    const pos=fromFen('4k3/8/8/8/8/8/8/'+rank+' w '+right+' - 0 1','chess960')
    const game=new Match({...settings,variant:'chess960'},[pos])
    game.push(0,legalMoves(pos).find(m=>m.castle==='king')!,42)
    return game
  }
  const source=otherBoard(target)
  const returning=id==='postcard-again'
  const role=returning?'p':mail[id as keyof typeof mail]
  const a=returning?'7k/8/8/8/8/8/p7/1R5K b':'r5k1/8/8/8/'+role.toUpperCase()+'7/8/8/7K b'
  const b='7k/8/8/8/8/8/8/7K '+(returning?'b':'w')
  const pos=Array.from({length:2},(_,i)=>fromFen((i===source?a:b)+' - - 0 1','bughouse',i===0?'A':'B'))
  const game=new Match({...settings,variant:'bughouse',seatBoard:target},pos)
  const moves:Move[]=returning?
    [{from:sq('a2'),to:sq('a1'),promotion},{from:sq('b1'),to:sq('a1')}]:
    [{from:sq('a8'),to:sq('a4')}]
  for(const move of moves)game.push(source,move,240)
  game.push(target,{from:null,to:sq('d4'),drop:role},42)
  return game
}
