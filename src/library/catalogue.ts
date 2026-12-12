import { kingSquare, opposite, type Color, type Piece, type Position, type Role } from '../../work/chess'
import {
  captureName, moveName, moveVariant, variantCount,
  type MoveSpec, type Reaction, type Special,
} from '../../work/choreography'
import { productionFor } from '../../work/eras'
import { encoreScripts } from '../../work/encore-writing'
import type { Script } from '../../work/writers-room/scripts'
import type { Options } from '../game/options'
import type { Turn } from '../game/match'
import { movement } from '../art/show'

export const groups = {captures:'Captures', moves:'Moves', antics:'Antics', specials:'Specials'}
export type Category=keyof typeof groups
export const roles:Role[]=['p','n','b','r','q','k']
export type Clip={
  id:string
  name:string
  group:Category
  role:Role
  partner?:Role
  variant?:number
  special?:Special
  promotion?:Role
  react?:Reaction
  answer?:Reaction
  flirt?:boolean
  encore?:boolean
}
type Extras=Partial<Omit<Clip,'id'|'name'|'group'|'role'>>

export function catalogue(cheeky=false):Clip[] {
  const out:Clip[]=[]
  const show=(group:Category,id:string,name:string,role:Role,extras:Extras={})=>
    out.push({group,id,name,role,...extras})
  for(const role of roles) {
    const spec={role,distance:1,seed:0}
    for(let i=0;i<variantCount(role);i++) {
      show('moves',role+i,moveName({...spec,variant:i}),role,{variant:i})
    }
    for(const partner of roles) {
      if(partner==='k') continue
      const duet={...spec,captured:partner}
      show('captures',role+'x'+partner,captureName(duet)!,role,{partner})
      if(cheeky&&((role==='q'&&partner==='n')||(role==='n'&&partner==='q'))) {
        show('captures',role+'x'+partner+'-flirt',captureName({...duet,cheeky:true})!,role,{partner,flirt:true})
      }
    }
    for(const partner of roles) {
      if(partner==='k') continue
      show('captures',role+'x'+partner+'-encore',captureName({...spec,captured:partner,encore:true})!,role,{partner,encore:true})
    }
  }
  show('antics','slap','A swing and a miss','p',{partner:'p',react:'slap',answer:'dodge'})
  show('antics','mock','Behind her back','p',{partner:'q',react:'mock',answer:'glare'})
  if(cheeky) show('antics','rude','The royal apology','p',{partner:'q',react:'rude',answer:'glare'})
  show('antics','alarm','Sound the alarm','k',{partner:'n',react:'alarm',answer:'check'})
  show('antics','mate','Last rank standing','q',{partner:'k',react:'cheer',answer:'mate'})
  const turns:Record<Role,string>={
    p:'The union meeting',n:'One for the road',b:'In confidence',
    r:'Measure twice',q:'An audience',k:'The royal address',
  }
  for(const role of roles) show('antics','talk-'+role,turns[role],role,{react:'talk'})
  show('specials','castle','Castling','k',{partner:'r',special:'castle'})
  show('specials','castle960','Chess960 swap','k',{partner:'r',special:'castle960'})
  show('specials','shuffle','Chess960 shuffle','k',{partner:'b',react:'shuffle',answer:'shuffle'})
  show('specials','pass','En passant','p',{partner:'p',special:'enPassant'})
  for(const [promotion,name] of [['q','Queen'],['r','Rook'],['b','Bishop'],['n','Knight']] as const)
    show('specials','promote-'+promotion,'Promotion · '+name,'p',{special:'promotion',promotion})
  show('specials','parcel','Bughouse delivery','k',{react:'parcel'})
  for(const [role,name] of [['p','Pawn'],['n','Knight'],['b','Bishop'],['r','Rook'],['q','Queen']] as const)
    show('specials','drop-'+role,'Bughouse drop · '+name,role,{special:'drop'})
  return out
}

export function clipFromTurn(turn:Turn, options:Options, clips:Clip[]) {
  const spec=movement(turn,options,turn.scene??null)
  const id=spec.special==='drop'?'drop-'+spec.role:
    spec.special==='promotion'?'promote-'+turn.result.move.promotion:
    spec.special==='enPassant'?'pass':spec.special??
    (spec.captured?spec.role+'x'+spec.captured+(spec.cheeky?'-flirt':spec.encore?'-encore':''):spec.role+moveVariant(spec))
  return clips.find(c=>c.id===id)!
}

export function availableClips(options:Options) {
  const clips=catalogue(options.cheeky&&options.antics)
  return options.antics?clips:clips.filter(c=>c.group!=='antics'||c.react==='talk')
}

export function castFor(clip:Clip, initial:Position[], seed:number, turn?:Turn) {
  if(turn){
    const {move,piece,captured,position}=turn.result
    if(clip.react) {
      const stunt=turn.scene?.stunt
      if(stunt) return {lead:stunt.actor,partner:stunt.target}
      const king=position.board[kingSquare(position,position.turn)]!
      const attacker=position.board[move.to]!
      return clip.react==='alarm'?{lead:king,partner:attacker}:{lead:attacker,partner:king}
    }
    const partner=captured??(move.castle?turn.before.board[move.rookFrom!]!:undefined)
    return {lead:piece,partner}
  }
  const board=initial[0].board
  function select(role:Role,color:Color,offset=0):Piece {
    const choices=board.filter((p):p is Piece=>!!p&&p.role===role&&p.color===color)
    return choices[((seed+offset)>>>0)%choices.length]??{role,color,id:color==='w'?'A:d2':'A:d7'}
  }
  const lead=select(clip.role,'w')
  const same=clip.special==='castle'||clip.special==='castle960'||clip.react==='shuffle'
  return {lead,partner:clip.partner?select(clip.partner,same?lead.color:opposite(lead.color),3):undefined}
}

export function scriptsFor(clip:Clip,options:Options) {
  const {book,captures,flirt}=productionFor(options.style)
  let pool:Script[]=[]
  if(clip.flirt&&options.cheeky) pool=flirt[clip.role as 'n'|'q']
  else if(clip.encore) pool=encoreScripts[clip.role][clip.partner as Exclude<Role,'k'>]
  else if(clip.group==='captures') pool=captures[clip.role][clip.partner as Exclude<Role,'k'>]
  else if(clip.special==='promotion') pool=book.promotion[clip.promotion as 'q'|'n'|'b'|'r']
  else if(clip.special==='drop') pool=book.drop[clip.role]
  else if(clip.special==='castle960') pool=book.shuffledCastle
  else if(clip.special==='castle') pool=book.castle
  else if(clip.special==='enPassant') pool=book.enPassant
  else if(clip.react==='slap') pool=book.slap
  else if(clip.react==='mock') pool=book.mock
  else if(clip.react==='rude'&&options.cheeky) pool=book.rude
  else if(clip.react==='alarm') pool=book.alarm
  else if(clip.react==='cheer') pool=book.mate
  else if(clip.react==='shuffle') pool=book.openings.chess960.k??[]
  else if(clip.react==='parcel') pool=book.transfer
  else pool=book.moves[clip.role]
  return pool.filter(s=>(!s.language||options.language)&&(clip.partner||(s.lead==='actor'&&!s.reply)))
}

export function linesFor(clip:Clip,options:Options,seed:number) {
  const valid=scriptsFor(clip,options)
  const script=valid[(seed>>>0)%valid.length]
  if(!script) return []
  const partner=script.lead==='other'
  const lines=[{partner,text:script.line}]
  if(script.reply) lines.push({partner:!partner,text:script.reply})
  return lines
}

/** Place an example across the central files, preserving the chess geometry.
 * A replay keeps the actual squares, cast, variant, random seed and distance. */
export function staging(clip:Clip,seed:number,turn?:Turn){
  const {role,partner,special,variant}=clip
  const actual=clip.react?undefined:turn?.result.move
  const pairs: Record<Role,[number,number]>={
    p:[19,35],n:[26,36],b:[18,36],r:[26,29],q:[26,29],k:[27,28],
  }
  let [from,to]=pairs[role]
  let other=to,otherTo=to
  if(clip.react){from=to=27;other=otherTo=28}
  else if(special==='castle'){from=26;to=28;other=29;otherTo=27}
  else if(special==='castle960'){from=27;to=28;other=28;otherTo=27}
  else if(special==='drop'){from=to=27}
  else if(special==='enPassant'){from=27;to=36;other=otherTo=28}
  else if(special==='promotion'){from=27;to=35}
  else if(clip.group==='captures'&&role==='p'){from=27;to=36;other=otherTo=to}
  if(actual){
    from=actual.from??actual.to
    to=actual.to
    other=actual.rookFrom??actual.capture??to
    otherTo=actual.rookTo??other
  }
  const distance=Math.hypot((from&7)-(to&7),(from>>3)-(to>>3))
  const captured=clip.react?undefined:turn?.result.captured?.role??(clip.group==='captures'||special==='enPassant'?partner:undefined)
  const spec:MoveSpec={role,variant,seed,special,distance,captured,slow:!!captured,cheeky:clip.flirt,encore:clip.encore}
  return {spec,from,to,other,otherTo}
}
