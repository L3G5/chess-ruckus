import type { Piece } from '../../work/chess'
import type { Era } from '../../work/eras'
import { character, partFor, sameBook, type PersonalAct } from '../../work/russian-comedy/personal'
import type { Actor, BanterSettings } from '../../work/writers-room'
import type { Turn } from './match'
import { audible } from './remarks'

/** A direction is provisional. Only a dialogue accepted by the speech
 * channel is eligible for a replay or a callback later in the same game. */
function performed(turn:Turn){
  const part=turn.scene?.personal,lines=turn.remarks
  if(!part||!lines||lines.length!==(part.returning?1:2))return
  const script=partFor(part.name,part.era)
  if(lines.every((l,i)=>l.piece.id===part.cast[i].id&&l.text===script[part.returning?2:i][1]))return part
}

export function recordedPersonal(turn:Turn|undefined,settings:BanterSettings){
  return turn&&audible(turn.remarks,settings).length?performed(turn):undefined
}

function distance(a:number,b:number){
  return Math.max(Math.abs((a&7)-(b&7)),Math.abs((a>>3)-(b>>3)))
}

/** An actor brings a friend into the first two lines. The friend can be
 * captured before the third. A new owner, role or production ends the bit. */
export function proposePersonal(turns:readonly Turn[],turn:Turn,settings:BanterSettings,era:Era,
  actor:(piece:Piece)=>Actor):PersonalAct|undefined {
  const {result:{piece,position,move,captured,status},seed}=turn
  if(settings.frequency==='off'||status.check||status.over||captured||
      move.castle||move.promotion||move.drop)return
  let last=-Infinity,at=0
  const actors=new Set<string>()
  let waiting:PersonalAct|undefined
  for(const earlier of turns){
    if(earlier===turn)break
    if(earlier.board!==turn.board)continue
    const {piece:mover,move:m,captured:taken}=earlier.result
    const lead=waiting?.cast[0].id
    if(lead&&(taken?.id===lead||mover.id===lead&&(m.promotion||m.drop)))waiting=undefined
    const part=performed(earlier)
    if(part){
      actors.add(part.cast[0].id)
      if(!part.returning)last=at
      waiting=part.returning?undefined:part
    }
    at++
  }
  const age=at-last
  if(waiting&&age<=15&&sameBook(era,waiting.era)){
    const hero=waiting.cast[0]
    if(age<4||hero.id!==piece.id&&age<6)return
    const here=position.board.find(p=>p?.id===hero.id)
    if(here&&here.color===hero.color&&here.role===hero.role&&!here.promoted){
      return {...waiting,returning:true}
    }
  }
  if(age<13||piece.promoted||actors.has(piece.id))return
  const name=actor(piece).name
  if(!character(name))return
  // Aim the reply at an actual neighbour. Prefer the nearest rank of
  // listeners, mixing files and roles when several are in earshot.
  const near:Piece[]=[]
  let range=2
  for(const [i,ally] of position.board.entries()){
    if(!ally||ally.id===piece.id||ally.color!==piece.color)continue
    const dist=distance(move.to,i)
    if(dist>range)continue
    if(dist<range){near.length=0;range=dist}
    near.push(ally)
  }
  if(!near.length)return
  return {name,cast:[piece,near[(seed>>>9)%near.length]],era,seed,returning:false}
}
