import type { Piece, Role } from '../../work/chess'
import type { Seat } from './table'

export const requests=['p','n','b','r','q','wait'] as const
export type Need=typeof requests[number]
export type Answer='yes'|'no'
export type Request={id:number,need:Need,answer?:Answer}
export type Signals={mine?:Request,partner?:Request}
export type SignalAction={type:'team',round:number}&(
  {ask:Need}|{withdraw:number}|{reply:Answer,id:number}
)

function validRequest(r:Request|undefined){
  return r===undefined||!!r&&Number.isSafeInteger(r.id)&&r.id>0&&requests.includes(r.need)&&
    (r.answer===undefined||r.answer==='yes'||r.answer==='no')
}
export function validSignals(s:Signals){
  return !!s&&validRequest(s.mine)&&validRequest(s.partner)
}

/** One request in each direction. Delivering the actual piece closes
 * a request, including the return of a promoted piece as a pawn. */
export class SignalsDesk {
  private by=new Map<Seat,Request>()
  private serial=0
  send(who:Seat,partner:Seat,action:SignalAction){
    if('ask' in action){
      if(!requests.includes(action.ask))return false
      this.by.set(who,{id:++this.serial,need:action.ask})
      return true
    }
    if('withdraw' in action){
      if(!this.by.has(who)||this.by.get(who)!.id!==action.withdraw)return false
      this.by.delete(who)
      return true
    }
    const note=this.by.get(partner)
    if(!note||action.id!==note.id||(action.reply!=='yes'&&action.reply!=='no'))return false
    this.by.set(partner,{...note,answer:action.reply})
    return true
  }
  move(who:Seat,partner:Seat,captured?:Piece){
    const delivery:Role|undefined=captured?.promoted?'p':captured?.role
    const request=this.by.get(partner)
    if(request&&(request.need==='wait'||request.need===delivery))this.by.delete(partner)
    if(this.by.get(who)?.need==='wait')this.by.delete(who)
  }
  for(who:Seat,partner:Seat):Signals{
    // PeerJS BinaryPack sends explicit undefined values as null. Leave
    // absent fields out so every recipient sees the same shape as a tab.
    const own=this.by.get(who),other=this.by.get(partner)
    return {...(own?{mine:own}:{}),...(other?{partner:other}:{})}
  }
  forget(...seats:Seat[]){
    for(const seat of seats)this.by.delete(seat)
  }
  reset(){this.by.clear()}
}
