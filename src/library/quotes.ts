import type { Turn } from '../game/match'
import type { Options } from '../game/options'
import { audible, type Remark } from '../game/remarks'
import { ru } from '../i18n'
import { conversations, type Conversation } from '../ui/banter'
import { fold } from './find'

export type Quotation={
  turn:Turn,part:Conversation['part'],move:string,line:Remark
}

/** Search only accepted speech linked to a move that still exists in
 * this game. Opening chatter and undone or declined proposals stay out.
 * Match either translation independently of the current UI language. */
export function quotations(turns:Turn[],archive:Remark[],options:Options,query:string){
  const text=fold(query)
  const hits:Quotation[]=[]
  if(text.length<2||!turns.length||!archive.length||options.frequency==='off')return hits
  const words=text.split(' ')
  const plain=(s:string)=>fold(s+' '+ru(s))
  const seen=new Set<Turn>()
  const score=(s:string)=>words.reduce((n,w)=>n+Number(w.length<4?
    (' '+s+' ').includes(' '+w+' '):s.includes(w)),0)
  const said=conversations(turns,audible(archive,options),options)
  for(const {index,lines,part,move} of said){
    if(index===undefined||!move)continue
    const turn=turns[index]
    if(!turn||seen.has(turn))continue
    const entries=lines.map(line=>({line,keys:plain(line.name)+' '+plain(line.text)}))
    if(score(fold(move)+' '+entries.map(e=>e.keys).join(' '))!==words.length)continue
    const best=entries.reduce((a,b)=>score(b.keys)>score(a.keys)?b:a)
    hits.push({turn,move,part,line:best.line})
    seen.add(turn)
  }
  return hits.reverse()
}
