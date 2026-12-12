import {
  createPosition, legalMoves, opposite, play, status, toFen, transfer,
  type Color, type Move, type Piece, type Played, type Position, type Reason, type Role,
} from '../../work/chess/index'
import type { GameOptions } from './options'
import type { Scene } from '../../work/writers-room'
import type { Remark } from './remarks'
import type { PlayedReaction } from './reactions'
import { moveVariant, variantCount } from '../../work/choreography/routines'

export type BoardId = 0 | 1
export const otherBoard = (board:BoardId):BoardId => board===0?1:0
export type Selection = {square:number} | {reserve:Piece}
export type Turn = {
  board:BoardId
  before:Position
  result:Played
  positions:Position[]
  seed:number
  routine?:number
  encore?:boolean
  scene?:Scene|null
  remarks?:Remark[]
  reaction?:PlayedReaction
}
export type Outcome = { board:BoardId, winner?:Color, reason:Reason|'resign' }

/** Deal all the quiet routines for a role before repeating one. Derive the
 * remaining choices from the actual moves, so undo needs no second clock. */
function nextRoutine(turns:Turn[],board:BoardId,result:Played,seed:number) {
  const {piece:{role},move,captured}=result
  if(captured||move.castle||move.promotion||move.drop) return
  const count=variantCount(role)
  const history=turns.filter(t=>t.board===board&&t.routine!==undefined&&t.result.piece.role===role)
  const used=history.length%count
  const excluded=new Set(history.slice(-Math.max(used,1)).map(t=>t.routine))
  const drawn=moveVariant({role,seed,distance:1})
  if(!excluded.has(drawn)||count===1) return drawn
  const bag=Array.from({length:count},(_,i)=>i).filter(i=>!excluded.has(i))
  return bag[(seed>>>0)%bag.length]
}

/** Choose an opening sketch from both actors' identities and the take seed.
 * The next capture with these two roles on this board gets its other sketch. */
function nextCapture(turns:Turn[],board:BoardId,{piece,captured,move}:Played,seed:number) {
  if(!captured||move.promotion||move.capture!==move.to) return
  const previous=turns.findLast(turn=>turn.board===board&&turn.encore!==undefined&&
    turn.result.piece.role===piece.role&&turn.result.captured?.role===captured.role)
  if(previous) return !previous.encore
  let code=seed
  for(const char of piece.id+'/'+captured.id) code=Math.imul(code^char.charCodeAt(0),16777619)
  return code<0
}

export function startingBoards(options:GameOptions) {
  const first=createPosition(options.variant,options.index)
  if(options.variant!=='bughouse') return [first]
  return [first,createPosition('bughouse',518,'B')]
}

export function fromSelection(moves:Move[], selected:Selection|null) {
  if(!selected) return []
  if('square' in selected) return moves.filter(m=>m.from===selected.square)
  return moves.filter(m=>m.drop===selected.reserve.role).map(m=>({...m,dropId:selected.reserve.id}))
}

// Chess960 supports selecting a king and then its rook, including the cases
// where the king stays put or could take the same step without castling.
export function targets(moves:Move[]) {
  const out=new Map<number,Move[]>()
  function put(square:number,move:Move) {
    const entries=out.get(square)
    if(entries) entries.push(move)
    else out.set(square,[move])
  }
  for(const move of moves) {
    if(move.castle) {
      put(move.rookFrom!,move)
      if(move.to===move.from||move.to===move.rookFrom||moves.some(other=>!other.castle&&other.to===move.to)) continue
    }
    put(move.to,move)
  }
  return out
}

/** Immutable board snapshots keep undo atomic across a delivery and its drop. */
export class Match {
  readonly initial:Position[]
  readonly turns:Turn[]=[]
  readonly options:GameOptions
  outcome?:Outcome
  private future:Turn[][]=[]
  private available:Move[]
  constructor(options:GameOptions, initial=startingBoards(options)) {
    this.options={...options}
    this.initial=initial
    this.available=legalMoves(initial[0])
    for(let i=0;i<initial.length;i++) {
      const state=status(initial[i])
      if(state.over) this.outcome={board:i as BoardId,reason:state.reason!,winner:state.winner}
    }
  }

  get positions() {return this.turns.at(-1)?.positions??this.initial}
  get home() {return this.positions[0]}
  get legal(){return this.available}
  get playersTurn(){return !this.outcome&&this.home.turn===this.options.side}
  get canUndo(){return this.turns.some(t=>t.board===0&&t.before.turn===this.options.side)}
  get canRedo(){return this.future.length>0}
  get bughouse(){return this.initial.length===2}
  side(board:BoardId) {return board===0?this.options.side:opposite(this.options.side)}
  last(board:BoardId):Turn|undefined {
    for(let i=this.turns.length-1;i>=0;i--) if(this.turns[i].board===board) return this.turns[i]
  }
  moves(board:BoardId) {return this.turns.filter(t=>t.board===board)}
  status(board:BoardId) {
    const recent=this.last(board)
    return recent?.result.status??status(this.positions[board])
  }
  capturedBy(side:Color,board:BoardId=0) {
    return this.moves(board).flatMap(t=>t.before.turn===side&&t.result.captured?[t.result.captured]:[])
  }

  push(board:BoardId,move:Move,seed=Math.floor(Math.random()*2147483647)) {
    if(this.outcome) throw new Error('Game over')
    const positions=this.positions.slice()
    const before=positions[board]
    const result=play(before,move)
    positions[board]=result.position
    if(this.bughouse&&result.captured) {
      const partner=otherBoard(board)
      positions[partner]=transfer(positions[partner],result.captured)
    }
    const turn:Turn={board,before,result,positions,seed,
      routine:nextRoutine(this.turns,board,result,seed),encore:nextCapture(this.turns,board,result,seed)}
    this.turns.push(turn)
    if(board===0||result.captured) this.available=legalMoves(positions[0])
    this.future=[]
    if(result.status.over) this.outcome={board,winner:result.status.winner,reason:result.status.reason!}
    return turn
  }
  resign() {
    if(!this.outcome) this.outcome={board:0,winner:opposite(this.options.side),reason:'resign'}
  }

  undo() {
    const target=this.turns.findLastIndex(t=>t.board===0&&t.before.turn===this.options.side)
    if(target<0) return false
    this.future.push(this.turns.splice(target))
    this.outcome=undefined
    this.available=legalMoves(this.home)
    return true
  }
  redo() {
    const next=this.future.pop()
    if(!next) return false
    this.turns.push(...next)
    this.available=legalMoves(this.home)
    const {board,result}=next.at(-1)!
    this.outcome=result.status.over?{board,winner:result.status.winner,reason:result.status.reason!}:undefined
    return true
  }

  exportMoves() {
    const out=this.outcome
    const score=!out?'*':!out.winner?'1/2-1/2':out.winner===(out.board===0?'w':'b')?'1-0':'0-1'
    const tags=['[Event "Chess Ruckus"]','[Site "Browser"]', '[Date "'+new Date().toISOString().slice(0,10).replaceAll('-','.')+'"]','[Round "1"]',
      '[White "'+(this.options.side==='w'?'Player':'CPU')+'"]','[Black "'+(this.options.side==='b'?'Player':'CPU')+'"]','[Result "'+score+'"]']
    if(this.options.variant==='chess960') tags.push('[Variant "Chess960"]','[SetUp "1"]','[FEN "'+toFen(this.initial[0])+'"]')
    if(this.bughouse) tags.push('[Variant "Bughouse"]')
    const moves=this.turns.map(({board,before,result})=>{
      const label=this.bughouse ? before.fullmove+String.fromCharCode((before.turn==='w'?65:97)+board)+'. '
        :before.turn==='w'?before.fullmove+'. ':''
      return label+result.san
    })
    return tags.join('\n')+'\n\n'+[...moves,score].join(' ')+'\n'
  }
}

export const promotions:Role[]=['q','r','b','n']
