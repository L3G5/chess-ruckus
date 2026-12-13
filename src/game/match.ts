import {
  createPosition, legalMoves, opposite, play, status, toFen, transfer,
  type Color, type Move, type Piece, type Played, type Position, type Reason, type Role,
} from '../../work/chess/index'
import type { GameOptions } from './options'
import type { Scene } from '../../work/writers-room'
import type { Remark } from './remarks'
import type { PlayedReaction } from './reactions'
import { chooseTie,type Tie } from '../../work/russian-comedy/ties'
import { ensembleTakes } from '../../work/ru-ensemble'
import { moveVariant, rotationSize } from '../../work/choreography/routines'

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
  ensemble?:number
  tie?:Tie
  encore?:boolean
  interlude?:boolean
  scene?:Scene|null
  remarks?:Remark[]
  reaction?:PlayedReaction
}
export type Outcome = { board:BoardId, winner?:Color, reason:Reason|'resign' }

/** Everyone on this board gets one direction. Keep the original reaction
 * in the rotation and avoid a repeat when a fresh set of six starts. */
export function nextEnsemble(turns:readonly Turn[],board:BoardId,result:Played,seed:number){
  if(!result.status.check||result.status.over&&result.status.reason!=='checkmate')return
  const choices=[undefined,...ensembleTakes.map((_,i)=>i)]
  const history=turns.filter(t=>t.board===board&&t.result.status.check&&!t.result.status.over)
  const recent=history.slice(-Math.max(1,history.length%choices.length))
  const available=choices.filter(take=>!recent.some(t=>t.ensemble===take))
  return available[(seed>>>0)%available.length]
}

/** Deal all the quiet routines for a role before repeating one. Derive the
 * remaining choices from the actual moves, so undo needs no second clock. */
function nextRoutine(turns:Turn[],board:BoardId,result:Played,seed:number) {
  const {piece:{role},move,captured}=result
  if(captured||move.castle||move.promotion||move.drop) return
  const count=rotationSize(role)
  const history=turns.filter(t=>t.board===board&&t.routine!==undefined&&t.routine<count&&t.result.piece.role===role)
  const used=history.length%count
  const excluded=new Set(history.slice(-Math.max(used,1)).map(t=>t.routine))
  const drawn=moveVariant({role,seed,distance:1})
  if(!excluded.has(drawn)||count===1) return drawn
  const bag=Array.from({length:count},(_,i)=>i).filter(i=>!excluded.has(i))
  return bag[(seed>>>0)%bag.length]
}

/** The two actor identities and match seed choose the first take. Deal
 * each pair's three routines before repeating, including across an undo. */
function nextCapture(turns:Turn[],board:BoardId,{piece,captured,move}:Played,seed:number) {
  if(!captured||move.promotion||move.capture!==move.to)return {}
  const history=turns.filter(turn=>turn.board===board&&turn.encore!==undefined&&
    turn.result.piece.role===piece.role&&turn.result.captured?.role===captured.role)
  const used:number[]=history.slice(-Math.max(1,history.length%3)).map(t=>t.interlude?2:t.encore?1:0)
  const bag=[0,1,2].filter(n=>!used.includes(n))
  let code=seed
  for(const char of piece.id+'/'+captured.id)code=Math.imul(code^char.charCodeAt(0),16777619)
  const choice=bag[(code>>>0)%bag.length]
  return {encore:choice===1,interlude:choice===2}
}

export function startingBoards(options:GameOptions,includePartner=false) {
  const first=createPosition(options.variant,options.index)
  if(options.variant!=='bughouse'&&!includePartner) return [first]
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
  private available:Move[][]
  view:BoardId
  /** While an online move awaits host confirmation no second move can start. */
  waiting=false
  disconnected=false
  roomClosed=false
  constructor(options:GameOptions, initial=startingBoards(options)) {
    this.options={...options}
    this.initial=initial
    this.available=initial.map(pos=>legalMoves(pos))
    this.view=initial.length===2?options.seatBoard??0:0
    for(let i=0;i<initial.length;i++) {
      const state=status(initial[i])
      if(state.over) this.outcome={board:i as BoardId,reason:state.reason!,winner:state.winner}
    }
  }

  get positions() {return this.turns.at(-1)?.positions??this.initial}
  get home() {return this.positions[this.view]}
  get away(){return otherBoard(this.view)}
  get legal(){return this.available[this.view]}
  get local(){return this.options.players==='local'}
  get online(){return this.options.players==='online'}
  get bothSides(){return this.local&&(!this.bughouse||this.options.lineup==='four')}
  get movable(){return this.bothSides?this.home.turn:this.side(this.view)}
  get playersTurn(){return !this.waiting&&!this.disconnected&&!this.outcome&&this.home.turn===this.movable}
  get canUndo(){return !this.online&&this.turns.some(t=>this.human(t.board,t.before.turn))}
  get canRedo(){return !this.online&&this.future.length>0}
  get bughouse(){return this.initial.length===2}
  side(board:BoardId) {return board===(this.bughouse?this.options.seatBoard??0:0)?this.options.side:opposite(this.options.side)}
  human(board:BoardId,color:Color){
    if(this.local||this.online)return !this.bughouse||this.options.lineup==='four'||color===this.side(board)
    return board===0&&color===this.options.side
  }
  switchBoard(){
    if(!this.bughouse||!this.local)return false
    this.view=this.away
    return true
  }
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
      ensemble:nextEnsemble(this.turns,board,result,seed),
      tie:chooseTie(result.status,seed),
      routine:nextRoutine(this.turns,board,result,seed),...nextCapture(this.turns,board,result,seed)}
    this.turns.push(turn)
    this.available[board]=legalMoves(positions[board])
    if(this.bughouse&&result.captured)this.available[otherBoard(board)]=legalMoves(positions[otherBoard(board)])
    this.future=[]
    if(result.status.over) this.outcome={board,winner:result.status.winner,reason:result.status.reason!}
    return turn
  }
  resign(board:BoardId=this.view,side:Color=this.movable) {
    if(!this.outcome) this.outcome={board,winner:opposite(side),reason:'resign'}
  }

  undo() {
    if(this.online)return false
    const target=this.turns.findLastIndex(t=>this.human(t.board,t.before.turn))
    if(target<0) return false
    if(this.local)this.view=this.turns[target].board
    this.future.push(this.turns.splice(target))
    this.outcome=undefined
    this.available=this.positions.map(pos=>legalMoves(pos))
    return true
  }
  redo() {
    if(this.online)return false
    const next=this.future.pop()
    if(!next) return false
    if(this.local) {
      // Teammates can move in succession before either computer replies.
      // Stay on the next human turn so a new bot reply cannot erase a pending redo.
      const pending=this.future.at(-1)
      this.view=pending&&!this.bothSides?pending[0].board:next[0].board
    }
    this.turns.push(...next)
    this.available=this.positions.map(pos=>legalMoves(pos))
    const {board,result}=next.at(-1)!
    this.outcome=result.status.over?{board,winner:result.status.winner,reason:result.status.reason!}:undefined
    return true
  }

  resultTitle() {
    const o=this.outcome
    if(!o?.winner)return 'Draw'
    if(this.bothSides){
      const winner=o.winner==='w'?'White wins':'Black wins'
      return this.bughouse?winner+' on '+(o.board?'B':'A'):winner
    }
    if(o.winner===this.side(o.board))return this.bughouse&&(this.local||this.online)?'Your team wins!':'You win!'
    if(this.bughouse)return 'Rivals win'
    if(this.online)return 'Opponent wins'
    return o.winner==='b'?'Oswald wins':'Edwin wins'
  }

  exportMoves() {
    const out=this.outcome
    const score=!out?'*':!out.winner?'1/2-1/2':out.winner===(out.board===0?'w':'b')?'1-0':'0-1'
    const who=(board:BoardId,color:Color)=>this.human(board,color)?
      (this.local||this.online?(this.bughouse?(board?'B ':'A '):'')+(color==='w'?'White':'Black'):'Player'):'CPU'
    const tags=['[Event "Chess Ruckus"]','[Site "Browser"]', '[Date "'+new Date().toISOString().slice(0,10).replaceAll('-','.')+'"]','[Round "'+(this.online?this.options.round??1:1)+'"]',
      '[White "'+who(0,'w')+'"]','[Black "'+who(0,'b')+'"]','[Result "'+score+'"]']
    if(this.options.variant==='chess960') tags.push('[Variant "Chess960"]','[SetUp "1"]','[FEN "'+toFen(this.initial[0])+'"]')
    if(this.bughouse) tags.push('[Variant "Bughouse"]','[WhiteB "'+who(1,'w')+'"]','[BlackB "'+who(1,'b')+'"]')
    const moves=this.turns.map(({board,before,result})=>{
      const label=this.bughouse ? before.fullmove+String.fromCharCode((before.turn==='w'?65:97)+board)+'. '
        :before.turn==='w'?before.fullmove+'. ':''
      return label+result.san
    })
    return tags.join('\n')+'\n\n'+[...moves,score].join(' ')+'\n'
  }
}

export const promotions:Role[]=['q','r','b','n']
