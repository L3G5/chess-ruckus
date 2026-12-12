import type { Piece, Position } from '../chess'
import { trios } from '../ru-trios'
import type { TrioSequence } from './stories'

export type Trio=typeof trios[number]
export type TrioId=Trio['id']
export type Seat=0|1|2
export const plays=new Map<TrioId,Trio>(trios.map(play=>[play.id,play]))
export const trioTranslations:Record<string,string>={}

for(const {title,lines} of trios){
  trioTranslations[title[1]]=title[0]
  for(const [,,ru,en] of lines)trioTranslations[en]=ru
}

// Hold the double take before the tag. In Copycats the knights must take
// exactly as long to imitate one another, right up to the change of plan.
const pauses:Partial<Record<TrioId,Record<number,number>>>={
  compartment:{2:220,3:260},textbook:{3:165,4:320},hide:{1:95,2:95,4:240},
  hitch:{1:210,3:320},witness:{2:260,3:310},portrait:{3:120,4:350},
  promotion:{1:220,4:180},pony:{3:370},snooze:{2:650,3:200,4:370},
  cough:{3:160,5:225},shuttle:{2:110,3:150,4:220},mirror:{3:120,4:120,5:295},
}
export const trioStills:Record<TrioId,number>={
  compartment:2.34,textbook:1.30,hide:1.34,hitch:.41,witness:.34,portrait:.36,
  promotion:.32,pony:.47,snooze:2.09,cough:1.18,shuttle:.69,mirror:2.39,
}

export function trioSequence(id:TrioId):TrioSequence{
  const {lines}=plays.get(id)!
  let duration=0
  const beats=lines.map(([speaker,,ru,en],i)=>{
    const start=duration
    const time=Math.max(1250,670+Math.max(ru.length,en.length)*51)
    duration+=time+(pauses[id]?.[i]??0)+(i===lines.length-1?340:0)
    return {speaker,ru,en,start,duration:duration-start}
  })
  return {trio:id,row:0,beats,duration}
}

/** Keep the actual chess positions for identities. The three slots on
 * stage are independent marks. A Bughouse messenger can meet both teams. */
export function trioCast(id:TrioId,initial:Position[],seed:number){
  const {cast,teams,mode}=plays.get(id)!
  const used=new Set<string>()
  const pick=(seat:Seat):Piece=>{
    const role=cast[seat],color=teams[seat]
    const visitor=mode==='bughouse'&&seat===(id==='shuttle'?2:0)
    const {board}=initial[visitor&&initial[1]?1:0]
    const choices=board.filter((p,i):p is Piece=>!!p&&p.role===role&&p.color===color&&!used.has(p.id)&&
      !(id==='witness'&&role==='b'&&((i^(i>>3))&1)))
    // The two white rooks must straddle the king. Matched knights face
    // each other on the same file in a mirrored Chess960 starting lineup.
    const index=role==='r'&&mode==='chess960'?0:(seed>>>0)%choices.length
    const member=choices[index]??{id:'trio-'+id+seat,role,color}
    used.add(member.id)
    return member
  }
  return {lead:pick(0),partner:pick(1),third:pick(2)}
}
