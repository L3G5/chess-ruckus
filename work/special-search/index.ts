import type {Clip} from '../../src/library/catalogue'
import {parseNotation} from '../game-notation'

type Match=(clip:Clip)=>boolean

// The studio demonstrates just one set of squares. All four Chess960
// routines also play on the other flank when replaying a real castle.
const castle960:Match=c=>c.special==='castle960'
const flank=(file:number):Match=>c=>castle960(c)||c.castle?.[1]===file
const pass:Match=c=>c.special==='enPassant'||c.table==='pass'
const reserve:Match=c=>c.special==='drop'||c.react==='parcel'
const drops=(role?:string):Match=>c=>c.special==='drop'&&(!role||c.role===role)
const promote=(role?:string,under=false):Match=>c=>c.special==='promotion'&&
  (!role||c.promotion===role)&&(!under||c.promotion!=='q')

/** Recognize notation before free-text search loses @ or =. A pasted
 * move selects a studio routine. A replay still uses the actual squares. */
export function specialNotation(query:string,normalized:string):Match|undefined{
  const action=normalized.replace(/(^| )(?:pawn|пешк[аиу]|пешкой)(?= |$)/g,'').trim()
  if(/^(?:captures? |takes )?(?:en ?passant|[eе] ?[pп]|е р|[аэе]н ?пассан)(?: capture)?$/.test(action)||
     /^(?:(?:взятие|взять|взял[аи]?|берет|бьет|бить) )?на проходе$/.test(action))return pass
  // A file without its rank is still a useful prefix while typing N@f6.
  const move=parseNotation(query.replace(/@\s*[a-h]\s*$/i,'@'))
  if(move){
    const {san}=move
    if(move.enPassant)return pass
    if(san==='O-O'||san==='O-O-O')return flank(san==='O-O'?6:2)
    if(san.includes('@'))return drops(san[0].toLowerCase())
    if(san.includes('='))return promote(san.at(-1)!.toLowerCase())
  }
  if(/^[oо0] [oо0]( [oо0])?$/.test(normalized))return flank(normalized.length===3?6:2)
  const text=query.trim()
  if(text==='@')return drops()
  if(text==='='||(text.endsWith('=')&&parseNotation(text+'Q')))return promote()
  // Invalid piece letters (K@ or =P) mustn't search for a single letter.
  if(/^([a-zа-я]{0,2}\s*@|=)/i.test(text))return ()=>false
}

const fischer=/(^| )(?:(?:chess ?|шахматы ?)?960|fischer(?: ?random)?(?: chess)?|(?:шахматы |в шахматах )?фишера?|фишеровская|фишеровские шахматы)(?= |$)/
const bughouse=/(^| )(?:bug ?house|tandem chess|шведки|шведские шахматы|багхау[сз])(?= |$)/
const stationary=[
  'stays','stays put','doesnt move','does not move','stationary','with stationary','without moving',
  'стоит','остается','на месте','стоит на месте','остается на месте','не ходит','не двигается',
  'без хода','без движения','неподвижным','неподвижной',
]

function castleDescription(request:string,action:string,roles:string[],random:boolean):Match|undefined{
  const castle=request.replace(/(^| )(?:castle|castling|рокировка|рокироваться)(?= |$)/,'').trim()
  if(random&&(!castle||/^[oо0] [oо0]( [oо0])?$/.test(castle)))return castle960
  const short=['kingside','k side'],long=['queenside','q side']
  if(castle!==request||random){
    short.push('short','короткая','на королевском фланге')
    long.push('long','длинная','на ферзевом фланге')
  }
  if(short.includes(castle))return random?castle960:flank(6)
  if(long.includes(castle))return random?castle960:flank(2)

  const motion=action.replace(/(^| )(?:castle|castling|рокировка|рокироваться|и|and)(?= |$)/g,'').trim()
  if(roles.length===1&&['k','r'].includes(roles[0])&&stationary.includes(motion))
    return c=>c.id===(roles[0]==='k'?'castle960-king':'castle960-rook')
  if(!roles.length||roles.includes('k')&&roles.includes('r')){
    if(['swap','swap places','обмен местами','меняются местами'].includes(motion))return c=>c.id==='castle960'
    if(['crossing','пересечение','пути пересеклись'].includes(motion))return c=>c.id==='castle960-cross'
  }
  if(['shuffle','жеребьевка','расстановка','перемешивание'].includes(request))return c=>c.react==='shuffle'
}

function reserveDescription(action:string,role?:string):Match|undefined{
  const cue=action.replace(/(^| )(?:pieces?|фигур[аыу])(?= |$)/,'').trim()
  if(/^(?:reserve|pocket|резерв|карман|резервная)$/.test(cue))return role?drops(role):reserve
  if(/^(?:delivery|transfer|передача|доставка)(?: to partner| партнеру)?$/.test(cue))return c=>c.react==='parcel'
  const verb=cue.replace(/(^| )(?:из (?:резерва|кармана)|from (?:reserve|pocket))$/,'')
  if(cue!==verb&&['','ход','ходы','place'].includes(verb))return drops(role)
  if(/^(?:(?:reserve |pocket )?drops?|сброс|сбросить|вброс|выброс|высадка|дроп|выставить|выставление)$/.test(verb))
    return drops(role)
}

/** Only a complete move description gets priority over a word in an
 * unrelated title or script. Leave other queries to the regular search. */
export function specialDescription(text:string,piece:Record<string,string>):Match|undefined{
  if(/^(?:special moves?|specials|особые(?: ходы)?|особый ход|специальные ходы)$/.test(text))
    return c=>c.group==='specials'
  const random=fischer.test(text)
  const tandem=bughouse.test(text)
  const phrase=text.replace(fischer,'').replace(bughouse,'').trim()
  if(!phrase){
    if(random)return c=>castle960(c)||c.react==='shuffle'
    if(tandem)return reserve
    return
  }
  const words=phrase.replace(/(^| )с (?=неподвижн)/,'$1').split(' ').filter(w=>!['a','an','the'].includes(w))
    .map(w=>Object.hasOwn(piece,w)?piece[w]:w)
  const request=words.join(' ')
  const roles=words.filter(w=>/^[pnbrqk]$/.test(w))
  const action=words.filter(w=>!roles.includes(w)).join(' ')

  if(!tandem){
    const castling=castleDescription(request,action,roles,random)
    if(castling||random)return castling
  }
  if(roles.length<=1){
    if(tandem&&!action&&roles.length)return drops(roles[0])
    const pocket=reserveDescription(action,roles[0])
    if(pocket)return pocket
  }
  if(tandem||roles.length>2||roles.filter(r=>r!=='p').length>1)return
  // A promotion always starts with a pawn. The named piece is its new role.
  const target=roles.find(r=>r!=='p')
  if(/^(?:queening|queen a pawn)$/.test(text))return promote('q')
  const cue=action.replace(/(^| )(?:(?:with )?capture|со взятием|без взятия)(?= |$)/,'').trim()
  if(/^(?:under ?promot(?:e|ions?)|слабое превращение|недопревращение)(?: to| into| в)?$/.test(cue))
    return promote(target,true)
  if((cue==='превращение не в'&&target==='q')||cue==='превращение в слабую фигуру')return promote(undefined,true)
  if(/^(?:promot(?:e|es|ions?)|превращение|превратить|превращается|провести)(?: to| into| в)?$/.test(cue)||
      /^p (?:to|into|becomes|в|идет в|проходит в|становится|стала) [nbrq]$/.test(request)||/^[nbrq] из p$/.test(request))
    return promote(target)
}
