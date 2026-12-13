import { productionFor } from '../../work/eras'
import { streetScene } from '../../work/russian-comedy/street'
import type { Piece, Position } from '../../work/chess'
import { say, type Script } from '../../work/writers-room/scripts'
import type { Turn } from '../game/match'
import { defaults, type Options } from '../game/options'
import { audible, type Remark } from '../game/remarks'
import { catalogue, scriptsFor, type Clip } from './catalogue'
import { actorColor, auditions, performer } from './rivals'

export interface Billing {
  cast?:string
  aside?:string
  /** An accepted move with no lines still has choreography and sound. */
  wordless?:true
}
type Line = Pick<Remark,'name'|'text'>
type Players = {lead:Piece,partner?:Piece}
const roster=auditions()
const number=(name:string)=>roster.findIndex(c=>c.solo===name)
const actor=(index:number)=>roster[index]?.solo

// Never serialize a board square, a room participant or a photo. These
// numbers are the 64 stock actors in the order of the two Classic boards.
function code(names:string[]){
  const ids=names.map(number)
  if(!ids.length||ids.includes(-1))return
  return ids.map(n=>String(n).padStart(2,'0')).join('')
}
function fromCode(raw?:string){
  if(!raw||!/^(?:[0-5]\d|6[0-3]){1,2}$/.test(raw))return []
  return raw.match(/../g)!.map(n=>actor(Number(n))!)
}

export function castNames(clip:Clip,cast?:string){
  const names=fromCode(cast)
  if(names.length!==(clip.partner?2:1)||names[0]===names[1])return []
  if(roster[number(names[0])]?.role!==clip.role||
    clip.partner&&roster[number(names[1])]?.role!==clip.partner)return []
  if(clip.partner){
    const same=actorColor(names[0])===actorColor(names[1])
    if(same&&(clip.group==='captures'||clip.special==='enPassant'||clip.react==='slap'))return []
    if(!same&&(clip.castle||clip.react==='mock'))return []
  }
  return names
}
export function publicCast(clip:Clip,positions:Position[],cast?:string){
  const [first,second]=castNames(clip,cast)
  if(first)return {lead:performer(first,positions),partner:second?performer(second,positions):undefined}
}

// A content key stays put when the writers add new material at the top of
// a book. Only keys in the published clean edition can resolve to dialogue.
function key(first:string,second?:string){
  const value=first+'\n'+(second??'')
  let hash=2166136261
  for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619)
  return (hash>>>0).toString(16).padStart(8,'0')
}
let edition:Map<string,string[]>
function passages(){
  if(edition)return edition
  edition=new Map()
  const add=({line,reply,language,cheeky,callback}:Script)=>{
    if(language||cheeky)return
    const text=reply?[line,reply]:[line]
    const id=key(line,reply)
    const prior=edition.get(id)
    if(prior&&prior.join('\n')!==text.join('\n'))throw Error('Two readings need distinct keys')
    edition.set(id,text)
    if(callback)add(say(callback))
  }
  const clean=defaults()
  const clips=catalogue(false)
  for(const style of ['court','medieval','modern'] as const){
    const {book:b}=productionFor(style)
    // Includes all canonical readings, 64 profiles and their conversations.
    for(const clip of clips)for(const entry of scriptsFor(clip,{...clean,style}))add(entry)
    // Material with no single gallery slot. An interrupted duel can even
    // have a third, offstage pawn delivering the line.
    const extras=[b.earlyStride,b.atTheGate,b.recapture,b.standoff,b.blocked,
      b.rematch,b.interrupted,b.uncovered,b.doubleCheck,b.transfer,b.alarm,b.mate,
      ...Object.values(b.returns),...Object.values(b.moves),...Object.values(b.drop),
      ...Object.values(b.promotion),...Object.values(b.threats),...Object.values(b.curtains),
      ...Object.values(b.draw)]
    for(const entries of extras)for(const entry of entries)add(entry)
  }
  return edition
}

export function quoted(aside?:string):Line[]|undefined{
  if(!aside||!/^[0-9a-f]{8}\.\d{2}(?:\d{2})?$/.test(aside))return
  const names=fromCode(aside.slice(9))
  if(!names.length||names[0]===names[1])return
  const words=passages().get(aside.slice(0,8))
  if(words?.length===names.length)return words.map((text,i)=>({text,name:names[i]}))
}

function eligible(clip:Clip){
  return !clip.solo&&!clip.duo&&!clip.serial&&!clip.personal&&!clip.sketch&&!clip.trio&&!clip.finale&&
    !clip.specialPlay&&!clip.spectator&&!clip.flirt&&clip.table!=='rude'&&clip.react!=='rude'
}
export function validated(clip:Clip,{cast,aside,wordless}:Billing):Billing{
  if(!eligible(clip)&&!clip.serial)return {}
  const credit:Billing=cast&&castNames(clip,cast).length?{cast}:{}
  if(!clip.table&&!clip.serial){
    if(aside&&quoted(aside))credit.aside=aside
    else if(wordless===true)credit.wordless=true
  }
  return credit
}

/** A comparison can reuse the performers in the game and still have new lines. */
export function castCredit(clip:Clip,{lead,partner}:Players,name:(p:Piece)=>string){
  return validated(clip,{cast:code([name(lead),...(partner&&clip.partner?[name(partner)]:[])])})
}

/** In a multi-part replay, each line belongs to just one part. */
export function heardHere(turn:Turn,clip:Clip,opts:Options){
  const {scene}=turn
  const stunt=scene?.stunt
  if(scene?.personal&&!clip.personal||scene?.exchange&&!clip.table||scene?.serial&&!clip.serial||
      opts.antics&&!!turn.reaction&&!clip.react&&(scene?.chorus||!!streetScene(stunt?.kind,stunt?.variant))||
      clip.ensemble!==undefined&&!scene?.chorus)return []
  return audible(turn.remarks,opts)
}

export function reprise(clip:Clip,options:Options,players:Players,
  name:(p:Piece)=>string,heard:Remark[]):Billing & {line?:number,actionOnly?:boolean}{
  if(!eligible(clip)||heard.some(h=>h.cheeky||h.language))return {}
  if(!heard.length)return validated(clip,{...castCredit(clip,players,name),wordless:true})
  const voices=[name(players.lead),...(players.partner&&clip.partner?[name(players.partner)]:[])]
  const cast=validated(clip,{cast:code(voices)})
  const scripts=scriptsFor(clip,{...options,language:false,cheeky:false})
  const found=scripts.findIndex(s=>!s.language&&!s.cheeky&&
    s.line===heard[0].text&&s.reply===heard[1]?.text&&heard.length===(s.reply?2:1)&&
    heard.every((h,i)=>h.name===voices[s.lead==='actor'?i:1-i]))
  if(found>=0&&(cast.cast||clip.table)){
    return {...cast,line:found}
  }
  const castIds=code(heard.map(h=>h.name))
  const aside=castIds&&key(heard[0].text,heard[1]?.text)+'.'+castIds
  const checked=validated(clip,{...cast,aside})
  const lines=quoted(checked.aside)
  if(lines?.length===heard.length&&lines.every((l,i)=>l.text===heard[i].text&&l.name===heard[i].name))return checked
  return {actionOnly:true}
}
