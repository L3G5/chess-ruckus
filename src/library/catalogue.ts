import { kingSquare, opposite, type Color, type Piece, type Position, type Role } from '../../work/chess'
import {
  captureName, moveName, moveVariant, variantCount,
  type MoveSpec, type Reaction, type Special,
} from '../../work/choreography'
import { moveAsides } from '../../work/ru-quiet-lines'
import { productionFor } from '../../work/eras'
import { friends, sketches, shortScripts, situations, stories, titles, type Situation, type StoryId } from '../../work/russian-comedy/stories'
import { partFor,type Character } from '../../work/russian-comedy/personal'
import { excerptFor, serialSequence, series, type SerialId } from '../../work/russian-comedy/serials'
import { curtains, type FinaleId } from '../../work/russian-comedy/finales'
import { isDelivery } from '../../work/russian-comedy/deliveries'
import { specialPlays, type VariantId } from '../../work/russian-comedy/variants'
import type { Curtain } from '../game/finale'
import { plays, trioCast, type TrioId } from '../../work/russian-comedy/trios'
import { tied,ties,type GroupTake } from '../../work/russian-comedy/ties'
import { chorus, company } from '../../work/russian-comedy/chorus'
import { frontRow } from '../../work/ru-spectator-reel/lines'
import { captureDialogue, encoreReadings, pairReadings } from '../../work/russian-comedy/pairs'
import { encoreFor } from '../../work/encore-writing'
import { gagLines } from '../../work/gag-lines'
import type { Script } from '../../work/writers-room/scripts'
import type { Options } from '../game/options'
import type { Turn } from '../game/match'
import { movement } from '../art/show'
import { doubleActs, scenePartners, performer, auditions, audition, personalPlays } from './rivals'
import { gags, type Variation } from '../game/reactions'

export const groups = {captures:'Captures', stories:'Sketches', moves:'Moves', antics:'Antics', rivals:'Rivals', solos:'Cast', specials:'Specials'}
export type Category=keyof typeof groups
export const roles:Role[]=['p','n','b','r','q','k']
export type Clip={
  id:string
  name:string
  group:Category
  role:Role
  partner?:Role
  third?:Role
  variant?:number
  special?:Special
  promotion?:MoveSpec['promotion']
  castle?:[number,number,number,number]
  duo?:[string,string]
  solo?:string
  personal?:Character
  friend?:string
  gag?:Variation
  ensemble?:GroupTake
  spectator?:boolean
  react?:Reaction
  answer?:Reaction
  flirt?:boolean
  encore?:boolean
  interlude?:boolean
  sketch?:StoryId
  table?:Situation
  serial?:SerialId
  trio?:TrioId
  specialPlay?:VariantId
  finale?:FinaleId
}
export type Shelf='long'|'short'|'delivery'|'serial'|'trio'|'variant'|'finale'
export function shelfOf(clip:Clip):Shelf{
  if(isDelivery(clip.table))return 'delivery'
  return clip.specialPlay?'variant':clip.finale?'finale':clip.trio?'trio':clip.serial?'serial':clip.table?'short':'long'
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
    for(const partner of roles) {
      if(partner==='k') continue
      show('captures',role+'x'+partner+'-story',captureName({...spec,captured:partner,interlude:true})!,role,{partner,interlude:true})
    }
  }
  for(const react of ['slap','mock'] as const){
    for(const [i,{id,title}] of gags[react].entries()){
      show('antics',id,title,'p',{partner:react==='slap'?'p':'q',react,answer:react==='slap'?'dodge':'glare',
        gag:i?i as Variation:undefined})
    }
  }
  if(cheeky) show('antics','rude','The royal apology','p',{partner:'q',react:'rude',answer:'glare'})
  show('antics','alarm','Sound the alarm','k',{partner:'n',react:'alarm',answer:'check'})
  show('antics','mate','Last rank standing','q',{partner:'k',react:'cheer',answer:'mate'})
  for(const {take,check} of chorus)
    show('antics',check.id,check.name,'n',{partner:'k',react:'check',answer:'alarm',ensemble:take})
  for(const {take,mate} of chorus)
    show('antics',mate.id,mate.name,'q',{partner:'k',react:'cheer',answer:'mate',ensemble:take})
  for(const {key,id,name} of ties)
    show('antics',id,name,'k',{partner:'k',react:'draw',answer:'draw',ensemble:key})
  const turns:Record<Role,string>={
    p:'The union meeting',n:'One for the road',b:'In confidence',
    r:'Measure twice',q:'An audience',k:'The royal address',
  }
  for(const role of roles) show('antics','talk-'+role,turns[role],role,{react:'talk'})
  for(const role of roles) show('antics','front-'+role,frontRow[role].name,role,{partner:'p',spectator:true})
  out.push(...doubleActs(),...auditions(),...personalPlays())
  show('specials','castle','Kingside castling','k',{partner:'r',special:'castle',castle:[4,6,7,5]})
  show('specials','castle-queen','Queenside castling','k',{partner:'r',special:'castle',castle:[4,2,0,3]})
  show('specials','castle960','Chess960 swap','k',{partner:'r',special:'castle960',castle:[5,6,6,5]})
  show('specials','castle960-king','Chess960 · king stays','k',{partner:'r',special:'castle960',castle:[6,6,7,5]})
  show('specials','castle960-rook','Chess960 · rook stays','k',{partner:'r',special:'castle960',castle:[4,6,5,5]})
  show('specials','castle960-cross','Chess960 · crossing','k',{partner:'r',special:'castle960',castle:[1,6,7,5]})
  show('specials','shuffle','Chess960 shuffle','k',{partner:'b',react:'shuffle',answer:'shuffle'})
  show('specials','pass','En passant','p',{partner:'p',special:'enPassant'})
  for(const [promotion,name] of [['q','Queen'],['r','Rook'],['b','Bishop'],['n','Knight']] as const)
    show('specials','promote-'+promotion,'Promotion · '+name,'p',{special:'promotion',promotion})
  show('specials','parcel','Bughouse delivery','k',{react:'parcel'})
  for(const [role,name] of [['p','Pawn'],['n','Knight'],['b','Bishop'],['r','Rook'],['q','Queen']] as const)
    show('specials','drop-'+role,'Bughouse drop · '+name,role,{special:'drop'})
  for(const {id,title,pair} of sketches){
    show('stories','a-'+id,title[1],pair[0],{partner:pair[1],sketch:id})
  }
  for(const key of situations){
    if(key==='rude'&&!cheeky)continue
    const [,title,role,partner]=titles[key]
    show('stories','bit-'+key,title,role,{partner,table:key})
  }
  for(const {id,title,role} of series.values())show('stories','s-'+id,title[1],role,{serial:id})
  for(const {id,title,cast} of plays.values()){
    show('stories','t-'+id,title[1],cast[0],{trio:id,partner:cast[1],third:cast[2]})
  }
  for(const {id,title,cast} of specialPlays.values()){
    show('stories','v-'+id,title[1],cast[0],{partner:cast[1],specialPlay:id})
  }
  for(const {id,title,cast} of curtains.values()){
    show('stories','f-'+id,title[1],cast[0],{partner:cast[1],finale:id})
  }
  return out
}

export function clipFromTurn(turn:Turn, options:Options, clips:Clip[]) {
  const spec=movement(turn,options,turn.scene??null)
  const {move}=turn.result
  const id=spec.special==='castle'&&move.castle==='queen'?'castle-queen':
    spec.stationary?'castle960-'+spec.stationary:
    spec.special==='castle960'&&(move.from!==move.rookTo||move.to!==move.rookFrom)?'castle960-cross':
    spec.special==='drop'?'drop-'+spec.role:
    spec.special==='promotion'?'promote-'+turn.result.move.promotion:
    spec.special==='enPassant'?'pass':spec.special??
    (spec.captured?spec.role+'x'+spec.captured+(spec.cheeky?'-flirt':spec.interlude?'-story':spec.encore?'-encore':''):spec.role+moveVariant(spec))
  return clips.find(c=>c.id===id)!
}

export function availableClips(options:Options) {
  return catalogue(options.cheeky&&options.antics).filter(clip=>{
    if(clip.react==='talk'||clip.personal)return options.frequency!=='off'
    return clip.group!=='antics'||options.antics
  })
}

/** Keep both actors on the same marks when comparing different performances. */
export function alternatives(clip:Clip,clips:Clip[]):Clip[]{
  if(clip.promotion)return clips.filter(c=>c.promotion)
  if(clip.group==='moves')return clips.filter(c=>c.group==='moves'&&c.role===clip.role)
  if(clip.group==='captures')return clips.filter(c=>c.group==='captures'&&c.role===clip.role&&c.partner===clip.partner)
  if(clip.ensemble!==undefined)return clips.filter(c=>c.ensemble!==undefined&&c.react===clip.react)
  if(clip.react==='slap'||clip.react==='mock')return clips.filter(c=>c.react===clip.react)
  return []
}

export function castFor(clip:Clip, initial:Position[], seed:number, turn?:Turn, curtain?:Curtain):{lead:Piece,partner?:Piece,third?:Piece} {
  if(curtain&&clip.finale===curtain.id)return {lead:curtain.lead,partner:curtain.partner}
  if(clip.trio)return trioCast(clip.trio,initial,seed)
  if(clip.personal){
    const part=turn?.scene?.personal
    if(part?.name===clip.personal)return {lead:part.cast[0],partner:part.cast[1]}
    return scenePartners([clip.personal,clip.friend!],initial)
  }
  if(turn&&!clip.sketch&&!clip.finale){
    const {move,piece,captured,position}=turn.result
    if(clip.specialPlay){
      const square=move.castle?move.rookFrom!:kingSquare(position,piece.color)
      return {lead:piece,partner:(move.castle?turn.before:position).board[square]!}
    }
    if(clip.serial&&turn.scene?.serial?.id===clip.serial)return {lead:turn.scene.serial.actor,partner:undefined}
    const act=turn.scene?.exchange
    if(act&&clip.table===act.key)return {lead:act.cast[0],partner:act.cast[1]}
    if(clip.react) {
      const stunt=turn.scene?.stunt
      if(stunt) return {lead:stunt.actor,partner:stunt.target}
      const king=position.board[kingSquare(position,position.turn)]!
      if(clip.react==='draw')return {lead:position.board[kingSquare(position,piece.color)]!,partner:king}
      const attacker=position.board[move.to]!
      return clip.react==='alarm'?{lead:king,partner:attacker}:{lead:attacker,partner:king}
    }
    const partner=captured??(move.castle?turn.before.board[move.rookFrom!]!:undefined)
    return {lead:piece,partner}
  }
  if(clip.duo) return scenePartners(clip.duo,initial)
  if(clip.solo) return {lead:performer(clip.solo,initial),partner:undefined}
  const board=initial[0].board
  function select(role:Role,color:Color,offset=0):Piece {
    const choices=board.filter((p):p is Piece=>!!p&&p.role===role&&p.color===color)
    return choices[((seed+offset)>>>0)%choices.length]??{role,color,id:color==='w'?'A:d2':'A:d7'}
  }
  const same=!!clip.specialPlay||!!clip.castle||clip.react==='shuffle'||clip.react==='mock'||clip.react==='rude'||friends(clip.sketch,clip.table)
  // The pawn with the lower bunk is travelling towards rank eight. The two
  // bishops who talk about their square color need the dark-squared actor,
  // including in a Chess960 seating plan.
  const lead=select(clip.role,clip.sketch==='lower-bunk'||clip.serial&&((seed>>>4)&1)?'b':'w')
  const color=same?lead.color:opposite(lead.color)
  const dark=clip.sketch==='solemn-oath'||clip.sketch==='kitchen-duty'
  const bishop=dark?board.find((p,i):p is Piece=>!!p&&p.role==='b'&&p.color===color&&((i^(i>>3))&1)===0):undefined
  const partner=bishop??(clip.partner?select(clip.partner,color,3):undefined)
  return {lead,partner}
}

/** These new readings are appended to keep earlier numbered links stable. */
export function featuredScripts(clip:Clip,options:Options) {
  if(clip.group==='moves')return moveAsides(clip.role,clip.variant,options.style)
  if(clip.encore)return encoreReadings(clip.role+clip.partner,options.style)
  if(clip.group==='captures'&&!clip.interlude&&!clip.flirt){
    return pairReadings(clip.role+clip.partner,options.style)
  }
  return []
}

export function scriptsFor(clip:Clip,options:Options) {
  const {book,captures,flirt,conversation}=productionFor(options.style)
  let pool:Script[]=[]
  if(clip.sketch||clip.serial||clip.personal||clip.trio||clip.finale||clip.specialPlay)return []
  if(clip.spectator)pool=frontRow[clip.role].scripts
  else if(typeof clip.ensemble==='string')pool=tied(clip.ensemble).scripts
  else if(clip.ensemble!==undefined)pool=company(clip.ensemble,clip.react==='cheer').scripts
  else if(clip.table)pool=clip.table==='rude'&&(!options.antics||!options.cheeky)?[]:shortScripts[clip.table]
  else if(clip.duo) pool=[conversation(...clip.duo)!]
  else if(clip.solo) pool=audition(clip.solo,options.style).lines
  else if(clip.flirt&&options.cheeky) pool=flirt[clip.role as 'n'|'q']
  else if(clip.interlude) pool=captureDialogue[clip.role+clip.partner]
  else if(clip.encore) pool=encoreFor(clip.role,clip.partner as Exclude<Role,'k'>,options.style)
  else if(clip.group==='captures') pool=[...captures[clip.role][clip.partner as Exclude<Role,'k'>],...featuredScripts(clip,options)]
  else if(clip.special==='promotion') pool=book.promotion[clip.promotion as 'q'|'n'|'b'|'r']
  else if(clip.special==='drop') pool=book.drop[clip.role]
  else if(clip.id==='castle960-king') pool=book.standingKing
  else if(clip.id==='castle960-rook') pool=book.standingRook
  else if(clip.special==='castle960') pool=book.shuffledCastle
  else if(clip.special==='castle') pool=book.castle
  else if(clip.special==='enPassant') pool=book.enPassant
  else if(clip.gag&&(clip.react==='slap'||clip.react==='mock'))pool=gagLines(clip.react,clip.gag,options.style)
  else if(clip.react==='slap') pool=book.slap
  else if(clip.react==='mock') pool=book.mock
  else if(clip.react==='rude'&&options.cheeky) pool=book.rude
  else if(clip.react==='alarm') pool=book.alarm
  else if(clip.react==='cheer') pool=book.mate
  else if(clip.react==='shuffle') pool=book.openings.chess960.k??[]
  else if(clip.react==='parcel') pool=book.transfer
  else pool=[...book.moves[clip.role],...featuredScripts(clip,options)]
  return pool.filter(s=>(!s.language||options.language)&&(!s.cheeky||options.cheeky)&&(clip.partner||(s.lead==='actor'&&!s.reply)))
}

/** Open featured moves and captures with the physical joke or a cast line.
 * A quotation, a saved line or an actual replay always takes precedence. */
export function firstReading(clip:Clip,options:Options,seed:number){
  const extra=featuredScripts(clip,options).length
  return extra?scriptsFor(clip,options).length-extra+((seed>>>0)+2)%extra:seed
}

export function linesFor(clip:Clip,options:Options,seed:number) {
  if(clip.personal)return partFor(clip.personal,options.style).map(([,text],i)=>({partner:i===1,text}))
  if(clip.specialPlay)return specialPlays.get(clip.specialPlay)!.lines.map(([part,,,text])=>({partner:!!part,text}))
  if(clip.finale)return curtains.get(clip.finale)!.lines.map(([part,,,text])=>({partner:!!part,text}))
  if(clip.trio)return plays.get(clip.trio)!.lines.map(([part,,,text])=>({partner:!!part,text}))
  if(clip.serial)return serialSequence(excerptFor(clip.serial,0,seed)).beats.map(b=>({partner:false,text:b.en}))
  if(clip.sketch)return stories.get(clip.sketch)!.lines.map(([part,,,text])=>({partner:!!part,text}))
  const valid=scriptsFor(clip,options)
  const script=valid[(seed>>>0)%valid.length]
  if(!script) return []
  const partner=script.lead==='other'
  const lines=[{partner,text:script.line}]
  if(script.reply) lines.push({partner:!partner,text:script.reply})
  return lines
}

/** Place examples on legal ranks, including the back rank for castling.
 * A replay keeps the actual squares, cast, variant, random seed and distance. */
export function staging(clip:Clip,seed:number,turn?:Turn,color:Color='w'){
  const {role,partner,special,variant}=clip
  const staged=clip.group==='stories'||!!clip.personal||!!clip.react||!!clip.spectator
  const actual=staged?undefined:turn?.result.move
  const pairs: Record<Role,[number,number]>={
    p:[11,27],n:[26,36],b:[18,36],r:[26,29],q:[26,29],k:[27,28],
  }
  let [from,to]=pairs[role]
  let other=to,otherTo=to
  if(staged){
    // In the two bishop sketches the actor on the right must physically
    // stand on a dark square. Keep the pair together on d5/e5 for these.
    const dark=clip.sketch==='solemn-oath'||clip.sketch==='kitchen-duty'
    from=to=clip.trio?26:dark?35:27
    other=otherTo=from+(clip.spectator?8:1)
  }
  else if(clip.castle){[from,to,other,otherTo]=clip.castle}
  else if(special==='drop'){from=to=other=otherTo=27}
  else if(special==='enPassant'){from=35;to=44;other=otherTo=36}
  else if(special==='promotion'){from=51;to=other=otherTo=59}
  else if(clip.group==='captures'&&role==='p'){from=27;to=36;other=otherTo=to}
  // Public casting can ask Black to lead a pawn move, a drop or a
  // castle. Keep the same files and mirror the ranks of the studio move.
  if(!staged&&!actual&&color==='b'){
    from^=56
    to^=56
    other^=56
    otherTo^=56
  }
  if(actual){
    from=actual.from??actual.to
    to=actual.to
    other=actual.rookFrom??actual.capture??to
    otherTo=actual.rookTo??other
  }
  const distance=Math.hypot((from&7)-(to&7),(from>>3)-(to>>3))
  const captured=staged?undefined:turn?.result.captured?.role??(clip.group==='captures'||special==='enPassant'?partner:undefined)
  const stationary=clip.castle?(from===to?'king':other===otherTo?'rook':undefined):undefined
  const spec:MoveSpec={role,variant,seed,special,distance,captured,stationary,promotion:clip.promotion,
    slow:!!captured,cheeky:clip.flirt,encore:clip.encore,interlude:clip.interlude}
  return {spec,from,to,other,otherTo}
}
