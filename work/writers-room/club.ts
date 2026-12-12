import type { Move, Played, Position, Role } from '../chess'
import { attacks, kingSquare } from '../chess/legal'
import type { clubBits } from '../ru-club'

export type Club = keyof typeof clubBits
type Pair = {situation:Club, actor:number, other:number}

/** Read only the board and its last two moves. A pose can describe what
 * happened. The performers never consult the engine for an idea. */
export function clubPair(
  before:Position, result:Played, previous?:Move, atHome?:(square:number)=>boolean,
):Pair|undefined{
  const {move:{from,to,castle,promotion},piece:{role,color},captured,status,position}=result
  if(from===null||castle||promotion||captured||status.check||status.over)return
  const board=position.board,rank=to>>3,file=to&7
  const own=(i:number,r:Role)=>board[i]?.color===color&&board[i]?.role===r
  const match=(situation:Club,other:number,actor=to)=>({situation,actor,other})
  const forward=color==='w'?8:-8
  const homeRank=color==='w'?0:7
  const lane=(square:number,kind:'b'|'r')=>
    attacks(board,to,kind,color,square)&&!attacks(before.board,from,kind,color,square)

  if(role==='p'){
    if(rank===(color==='w'?6:1))return
    // Require the exact reflection, including a single versus double step.
    if(previous&&previous.from!==null&&previous.from===(from^56)&&previous.to===(to^56)&&
        board[previous.to]?.role==='p'&&board[previous.to]?.color!==color)
      return match('mirror',previous.to)
    for(let square=file;square<64;square+=8)if(square!==to&&own(square,'p'))return match('twins',square)
    // A genuine advance with another pawn already out of the starting row.
    for(const dx of [-1,1]){
      const back=to-forward+dx
      if(file+dx>=0&&file+dx<=7&&own(back,'p')&&(back>>3)!==(color==='w'?1:6))return match('chain',back)
    }
  }

  if(role==='n'){
    const friend=board.findIndex((_,sq)=>own(sq,'n')&&attacks(board,to,'n',color,sq))
    if(friend!==-1)return match('stable',friend)
    if((file===0||file===7)&&(from&7)!==file)return match('rim',kingSquare(position,color))
  }
  if(role==='b'){
    const king=kingSquare(position,position.turn)
    // Removing this one knight must uncover the actual line of check.
    for(let sq=0;sq<64;sq++){
      if(board[sq]?.role!=='n'||board[sq]?.color===color||!attacks(board,to,'b',color,sq))continue
      const without=board.slice()
      without[sq]=null
      if(attacks(without,to,'b',color,king))return match('pin',sq)
    }
    if((file===1||file===6)&&rank===(color==='w'?1:6)&&own(to+forward,'p'))return match('fianchetto',to+forward)
  }
  if(role==='b'||role==='q'){
    const ally=board.findIndex((_,sq)=>own(sq,role==='b'?'q':'b')&&lane(sq,'b'))
    if(ally!==-1)return role==='b'?match('battery',ally):match('battery',to,ally)
    if(role==='q'&&!result.piece.promoted&&before.fullmove<=7&&(from>>3)===homeRank&&rank!==homeRank){
      const knight=board.findIndex((p,sq)=>own(sq,'n')&&!p?.promoted&&(sq>>3)===homeRank&&(!atHome||atHome(sq)))
      if(knight!==-1)return match('early',knight)
    }
  }
  if(role==='k'){
    const foe=kingSquare(position,position.turn)
    if(((rank===(foe>>3)&&Math.abs(file-(foe&7))===2)||(file===(foe&7)&&Math.abs(rank-(foe>>3))===2))
        &&!board[(to+foe)/2])return match('opposition',foe)
  }

  // A quiet move out of the way can open the same line as moving a rook.
  const rooks:number[]=[]
  for(let sq=0;sq<64;sq++)if(own(sq,'r'))rooks.push(sq)
  for(const [i,left] of rooks.entries())for(const right of rooks.slice(i+1)){
    if(!attacks(board,left,'r',color,right))continue
    if(attacks(before.board,left===to?from:left,'r',color,right===to?from:right))continue
    return right===to?match('connected',left):match('connected',right,left)
  }
  if(role==='r'&&(from&7)!==file&&!board.some((p,i)=>p?.role==='p'&&(i&7)===file))
    return match('openFile',kingSquare(position,color))
}
