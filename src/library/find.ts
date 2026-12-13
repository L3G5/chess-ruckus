import type {Role} from '../../work/chess'
import { roleName, type Options } from '../game/options'
import { ru } from '../i18n'
import { partFor, personalTitle } from '../../work/russian-comedy/personal'
import { dialogue, endings } from '../../work/russian-comedy/serials'
import { stories } from '../../work/russian-comedy/stories'
import { curtains, finaleReasons } from '../../work/russian-comedy/finales'
import { isDelivery, previousVisit } from '../../work/russian-comedy/deliveries'
import { specialPlays } from '../../work/russian-comedy/variants'
import { plays } from '../../work/russian-comedy/trios'
import { moveWords } from '../../work/ru-move-words'
import { specialDescription, specialNotation } from '../../work/special-search'
import { featuredScripts, groups, scriptsFor, type Clip } from './catalogue'

export function billing(clip:Clip){
  if(!clip.partner)return roleName[clip.role]
  if(clip.third)return [clip.role,clip.partner,clip.third].map(r=>roleName[r]).join(', ')
  const link=clip.group==='captures'||clip.special==='enPassant'?' takes ':' & '
  return roleName[clip.role]+link+roleName[clip.partner]
}

export const fold=(s:string)=>s.toLowerCase().normalize('NFC').replace(/ё/g,'е').replace(/[’']/g,'')
  .replace(/×/g,'x').replace(/[^a-zа-я0-9]+/g,' ').trim()
const both=(s:string)=>s+' '+ru(s)
// People remember “two rooks” and “the whispering bishops” as
// readily as R×R. A number asks for partners of the same role.
const plurals:Record<string,Role>={
  пешки:'p',пешек:'p',pawns:'p',кони:'n',коней:'n',лошади:'n',knights:'n',horses:'n',
  слоны:'b',слонов:'b',bishops:'b',ладьи:'r',ладей:'r',rooks:'r',
  ферзи:'q',ферзей:'q',королевы:'q',королев:'q',queens:'q',короли:'k',королей:'k',kings:'k',
}
const afterNumber:Record<string,Role>={...plurals,коня:'n',слона:'b',ферзя:'q',короля:'k'}
const familiar:Record<string,Role>={
  ...plurals,лошадь:'n',лошадка:'n',horse:'n',королева:'q',королеву:'q',
  пешка:'p',пешку:'p',пешкой:'p',пешке:'p',конь:'n',коня:'n',коню:'n',конем:'n',
  слон:'b',слона:'b',слоном:'b',слону:'b',
  ладья:'r',ладью:'r',ладьей:'r',ладье:'r',ферзь:'q',ферзя:'q',ферзем:'q',ферзю:'q',
  королевой:'q',королеве:'q',король:'k',короля:'k',королем:'k',королю:'k',
}
const pieceKey:Record<string,string>={...familiar,п:'p',к:'n',с:'b',л:'r',ф:'q',кр:'k',
  pawn:'p',knight:'n',bishop:'b',rook:'r',queen:'q',king:'k'}
const terms=(query:string)=>fold(query).split(' ').filter(Boolean)

// Include visible props and gestures even with dialogue off. Keep short
// words exact so e.g. мат (mate) can't also match матрас (mattress).
const cues=new Map(Object.entries(moveWords).map(([id,list])=>[id,terms(list)]))
const connectors=new Set(['with','and','the','a','an','in','on','at','of','с','со','и','в','во','на','за','у'])
// The rest of the search accepts fragments. These short rule names also
// occur inside common unrelated words (шахматы, material, teammate).
const ruleWords:Record<string,RegExp>={
  'мат':/(^| )мат(а|у|ом|е|ы|ов)?( |$)/,
  'шах':/(^| )шах(а|у|ом|е|и|ов)?( |$)/,
  'пат':/(^| )пат(а|у|ом|е|ы|ов)?( |$)/,
  mate:/(^| )(check)?mate[ds]?( |$)/,
  check:/(^| )check(s|ed|ing)?( |$)/,
  draw:/(^| )draw(s|n)?( |$)/,
}
const has=(text:string,w:string)=>Object.hasOwn(ruleWords,w)?ruleWords[w].test(text):text.includes(w)
function remembered(clip:Clip,words:string[]){
  const keys=cues.get(clip.id)
  if(!keys)return false
  return words.length>0&&words.every(w=>keys.some(key=>w.length>=4?key.startsWith(w):key===w))
}

const bughouseNames='Bughouse шведки шведские шахматы'
const chess960Names='Chess960 Fischer Random шахматы Фишера'
function tags(clip:Clip) {
  if(clip.spectator)return 'front row spectator audience seats theatre first row первый ряд зрители зал театр партер'
  if(clip.specialPlay){
    const extra=specialPlays.get(clip.specialPlay)!.kind==='bughouse'?
      bughouseNames+' drop reserve сброс выброс высадка резерв':
      chess960Names+' castle castling рокировка'
    return 'variants варианты '+extra+(clip.specialPlay==='postcard-again'?' promotion превращение':'')
  }
  if(clip.finale){
    const id=clip.finale
    const extra=id==='rush'?bughouseNames+' drops reserve сброс выброс высадка':
      id==='castle'?'castle castling 960 рокировка':id==='hatch'?'underpromotion pawn превращение пешки':
      id==='repeat'||id==='fifty'||id==='quiet'||id==='bare'?'draw ничья':
      id==='resign'?'resign сдался сдаюсь':''
    const mate=clip.role!=='k'||id==='double'||id==='rush'?'checkmate мат':''
    return 'finales curtain call game over после партии финал '+finaleReasons[id].join(' ')+' '+extra+' '+mate
  }
  if(clip.trio){
    const mode=plays.get(clip.trio)!.mode
    const kind=mode==='chess960'?chess960Names:
      mode==='bughouse'?bughouseNames+' резерв передача':'classic классика'
    return 'trios three players sketches Russian anecdotes на троих трио анекдоты сценки '+kind+(clip.trio==='snooze'?' castle castling рокировка':'')
  }
  if(clip.serial)return 'stories three moves ending outcome serial recurring Russian три хода история финал истории сериал концовки'
  if(clip.sketch)return 'sketches stories anecdote anecdotes Russian skits байки истории русские анекдоты сценки'
  if(isDelivery(clip.table)){
    const cue=clip.table==='crownBack'?'promotion pawn demotion превращение пешка снова':
      clip.table.startsWith('entryCheck')?'check шах':previousVisit(clip.table)?
      'return repeat comeback опять возвращение снова':'first visit arrival встреча знакомство'
    return bughouseNames+' drop pocket delivery reserve courier резерв передача курьер высадка за доской '+cue
  }
  if(clip.table)return 'on the board banter реплики обмен разговоры за доской '+({
    castle:'castling рокировка',shuffle:chess960Names+' рокировка',pass:'en passant взятие на проходе',mock:'mock queen передразнить',
    rude:'cheeky gesture жест',
    check:'check шах',mate:'checkmate мат',repetition:'threefold repetition повторение',
    draw:'draw ничья',promotion:'promotion превращение',fork:'fork вилка',race:'last rank проходная',
    near:'pawns соседи пешки',reversal:'retreat назад',home:'return домой',
    twins:'doubled pawns file сдвоенные пешки вертикаль',chain:'pawn chain пешечная цепь',
    mirror:'mirror copy symmetry повтор зеркально симметрия',rim:'rim knight край конь на краю',
    stable:'mutual knights защита кони пара коней',fianchetto:'fianchetto фианкетто фианкеттирование слон',
    pin:'pin pinned knight связка связанный конь',battery:'battery diagonal батарея диагональ',
    connected:'connected rooks связь сдвоенные ладьи',openFile:'open file открытая линия вертикаль',
    opposition:'opposition kings оппозиция королей',early:'early queen development ранний выход ферзя',
  })[clip.table]
  if(clip.interlude)return 'stories Russian skits anecdote байки анекдоты русские сценки'
  if(clip.castle)return 'castle castling рокировка '+(clip.special==='castle960'?chess960Names:'')
  if(clip.react==='shuffle')return chess960Names
  if(clip.react==='slap')return 'slap slapstick dodge miss пощечина оплеуха промах'
  if(clip.react==='mock')return 'mock mimic queen caught передразнить ферзь королева'
  if(clip.react==='rude')return 'rude gesture caught неприличный жест'
  if(typeof clip.ensemble==='string'){
    const tag={
      stalemate:'валик краска пол маляр paint roller painting wet floor',
      threefold:'пластинка заело игла танец пропуск record skip dance needle',
      'fifty-move':'торт свечка юбилей пятьдесят cake birthday candle anniversary',
      insufficient:'кошелёк моль мех деньги moth wallet purse money',
    }[clip.ensemble]
    return 'вся доска хор ансамбль труппа все ничья whole board ensemble chorus draw '+tag
  }
  if(clip.ensemble!==undefined){
    const tag=[
      'поезд электричка метро станция train metro doors railway',
      'вода кран ванна tap bath shower',
      'школа учитель урок school teacher class',
      'фото фотограф снимок camera photo portrait',
      'блины кухня готовка pancakes kitchen cooking',
    ][clip.ensemble]
    return 'вся доска хор ансамбль труппа все whole board ensemble chorus '+
      (clip.answer==='mate'?'checkmate мат ':'check шах ')+tag
  }
  if(clip.id==='alarm')return 'check шах'
  if(clip.id==='mate')return 'checkmate мат'
  if(clip.id==='parcel')return bughouseNames+' transfer reserve передача резерв'
  if(clip.special==='drop')return bughouseNames+' reserve высадка резерв'
  if(clip.personal)return 'sketch characters voices friends with a friend stories actors cast сценки сюжеты персонажи друзья в паре актёры герои'
  if(clip.solo)return 'bio audition voice character биография голос персонаж'
  if(clip.duo)return 'conversation dialogue разговор диалог'
  return ''
}

export type Result={clip:Clip,line?:number}
/** Search the visible production only. A word from an exchange should open
 * that exchange even if random selection would have picked another line. */
export function findClips(clips:Clip[],query:string,options:Options):Result[]{
  const normalized=fold(query)
  if(['front row','первый ряд'].includes(normalized))return clips.filter(c=>c.spectator).map(clip=>({clip}))
  const move=specialNotation(query,normalized)
  if(move)return clips.filter(move).map(clip=>({clip}))
  if(['castle','castling','рокировка'].includes(normalized))
    return clips.filter(c=>c.castle||c.table==='castle'||c.table==='shuffle'||c.sketch==='short-or-long'||
      c.sketch==='office-hours'||c.trio==='snooze'||c.specialPlay?.startsWith('house-')).map(clip=>({clip}))
  const special=specialDescription(normalized,pieceKey)
  const words=terms(['шах и мат','шах мат'].includes(normalized)?'мат':
    ['check and mate','check mate'].includes(normalized)?'mate':query)
  const content=words.filter(w=>!connectors.has(w))
  // In Russian notation a colon between two pieces can mark a capture.
  // Leave punctuation in free-form dialogue alone.
  const notation=query.includes(':')?fold(query.trim().replace(/^([а-яёa-z]+)\s*:\s*([а-яёa-z]+)$/iu,'$1 x $2')):normalized
  const pair=/^([a-zа-я]+?) *(?:x|х|takes|берет|бьет) *([a-zа-я]+)$/.exec(notation)
  const a=pair&&(pieceKey[pair[1]]??pair[1]),b=pair&&(pieceKey[pair[2]]??pair[2])
  const known=(s:string|null)=>s&&/^(?:[pnbrqk]|pawn|knight|bishop|rook|queen|king)$/.test(s)
  const counted=/^(?:2|two|both|два|две|оба|обе) /.test(normalized)
  const roleIndex=counted?words.findIndex((word,i)=>i>0&&i<=3&&Object.hasOwn(afterNumber,word)):-1
  const same=roleIndex>0?afterNumber[words[roleIndex]]:undefined
  const many=Object.hasOwn(plurals,words[0])?plurals[words[0]]:undefined
  const moves:Result[]=[],pairs:Result[]=[],categories:Result[]=[]
  const required=same?words.filter((_,i)=>i>0&&i!==roleIndex):words
  const exact:Result[]=[],quotes:Result[]=[],names:Result[]=[],headings:Result[]=[],actions:Result[]=[],results:Result[]=[]
  for(const clip of clips){
    if(a&&b&&known(a)&&known(b)){
      if(clip.group==='captures'&&[clip.role,roleName[clip.role].toLowerCase()].includes(a)&&
          [clip.partner,roleName[clip.partner!].toLowerCase()].includes(b))results.push({clip})
      continue
    }
    // A quoted reply wins over separate word matches elsewhere in the same
    // routine. This matters for short replies such as “Ой! И я!”.
    const scripted=clip.table||clip.spectator||clip.group==='moves'||clip.group==='captures'||clip.group==='specials'
    const line=normalized&&scripted&&options.frequency!=='off'?scriptsFor(clip,options).findIndex(s=>
      [s.line,s.reply].some(text=>text&&[text,ru(text)].some(value=>fold(value)===normalized))):-1
    if(normalized&&clip.personal){
      const titles=personalTitle(clip.personal,options.style)
      const lines=partFor(clip.personal,options.style)
      if(titles.some(s=>fold(s)===normalized)){exact.push({clip});continue}
      if(options.frequency!=='off'&&lines.some(row=>row.some(s=>fold(s)===normalized))){quotes.push({clip});continue}
    }
    if(normalized&&!clip.personal&&!clip.solo&&[clip.name,ru(clip.name)].some(title=>fold(title)===normalized)){
      exact.push(line===-1?{clip}:{clip,line})
      continue
    }
    if(line!==-1){
      quotes.push({clip,line})
      continue
    }
    if(special&&clip.group==='specials'){
      if(special(clip))moves.push({clip})
      continue
    }
    if(same&&[clip.role,clip.partner,clip.third].filter(role=>role===same).length<2)continue
    const personal=clip.personal?personalTitle(clip.personal,options.style).join(' ')+' '+both(clip.friend!)+' ':''
    const printed=fold(personal+both(clip.name)+' '+both(groups[clip.group])+' '+both(billing(clip)))
    const title=printed+' '+fold(tags(clip))
    if(clip.personal&&words.length>1&&words.every(w=>fold(both(clip.name)+' '+both(clip.friend!)).split(' ').includes(w))){
      names.push({clip})
      continue
    }
    if(words.length&&words.every(w=>fold(both(clip.name)).split(' ').includes(w))){
      names.push({clip})
      continue
    }
    const unfamiliar=required.filter(word=>!(Object.hasOwn(familiar,word)&&
      [clip.role,clip.partner,clip.third].includes(familiar[word])))
    const remaining=unfamiliar.filter(word=>!has(title,word))
    const hints=remaining.filter(w=>!connectors.has(w))
    if(many&&clip.role===many&&clip.partner===many&&(!hints.length||remembered(clip,hints)))pairs.push({clip})
    // A specific on-stage prop (a curtain held by the rook) comes
    // before a general category like “curtain call” in compound queries.
    else if(!remaining.length||(!hints.length&&content.length>=2)){
      if(content.length>=2&&unfamiliar.some(w=>!connectors.has(w)&&!has(printed,w)))categories.push({clip})
      else headings.push({clip})
    }
    else if(remembered(clip,hints)) actions.push({clip})
    else if(options.frequency!=='off') {
      if(clip.personal){
        const text=fold(partFor(clip.personal,options.style).flat().join(' '))
        if(remaining.every(w=>has(text,w)))results.push({clip})
        continue
      }
      if(clip.serial){
        const id=clip.serial
        const shared=['setup','middle'].map(m=>both(dialogue(id,m as 'setup'|'middle')![1])).join(' ')
        const line=endings(id).findIndex(m=>{
          const text=fold(shared+' '+both(dialogue(id,m)![1]))
          return remaining.every(word=>has(text,word))
        })
        if(line!==-1)results.push({clip,line})
        continue
      }
      if(clip.sketch||clip.trio||clip.finale||clip.specialPlay){
        const story=clip.specialPlay?specialPlays.get(clip.specialPlay)!:
          clip.finale?curtains.get(clip.finale)!:clip.trio?plays.get(clip.trio)!:stories.get(clip.sketch!)!
        const text=fold(story.lines.map(([,,ru,en])=>ru+' '+en).join(' '))
        if(remaining.every(word=>has(text,word)))results.push({clip})
        continue
      }
      const line=scriptsFor(clip,options).findIndex(s=>{
        const exchange=fold(both(s.line)+' '+both(s.reply??''))
        return remaining.every(word=>has(exchange,word))
      })
      if(line!==-1)results.push({clip,line})
    }
  }
  // Some older numbers share a title. Respect its printed case when a
  // reader has typed or pasted the precise title from the programme.
  const spelled=(c:Clip)=>Number([c.name,ru(c.name)].includes(query.trim()))
  exact.sort((a,b)=>spelled(b.clip)-spelled(a.clip)||Number(!!b.clip.sketch)-Number(!!a.clip.sketch))
  return [...exact,...moves,...names,...quotes,...pairs,...headings,...actions,...categories,...results]
}

/** A shared URL may select a clean line even though another cast has a
 * different number of scripts, and cannot convey an opt-in setting. */
export function cleanLine(clip:Clip,options:Options,index:number,seed:number){
  if(clip.serial)return (index>>>0)%3
  if(options.frequency==='off') return
  const scripts=scriptsFor(clip,options)
  const chosen=scripts[(index>>>0)%scripts.length]
  if(!chosen||chosen.language||chosen.cheeky)return
  const clean=scripts.filter(s=>!s.language&&!s.cheeky)
  const line=clean.indexOf(chosen)
  if(featuredScripts(clip,options).length)return line
  return line===(seed>>>0)%clean.length?undefined:line
}

export type GuestReading = Result & {style:Options['style']}

/** Only consulted after an empty search. Index exact titles and complete
 * dialogue once per open library, using the player's allowed cast and rating.
 * The player can try the suggested set without changing the board. */
export function otherCasts(clips:readonly Clip[],options:Options){
  const index=new Map<string,GuestReading[]>()
  const add=(text:string,item:GuestReading)=>{
    const key=fold(text)
    const entries=index.get(key)
    if(!entries)index.set(key,[item])
    else if(!entries.some(e=>e.style===item.style))entries.push(item)
  }
  // Ebony and Fantasy play the same script.
  for(const style of ['court','medieval','modern'] as const){
    const opts={...options,style}
    for(const clip of clips){
      if(clip.personal){
        const entry={clip,style}
        for(const title of personalTitle(clip.personal,style))add(title,entry)
        if(options.frequency!=='off'){
          for(const pair of partFor(clip.personal,style))for(const text of pair)add(text,entry)
        }
        continue
      }
      if(options.frequency==='off'||clip.table||clip.spectator||clip.ensemble!==undefined)continue
      scriptsFor(clip,opts).forEach(({line,reply},i)=>{
        const entry={clip,style,line:i}
        for(const text of [line,reply])if(text){
          add(text,entry)
          add(ru(text),entry)
        }
      })
    }
  }
  return (query:string,current:Options['style'])=>{
    const active=current==='festival'?'court':current
    const hits=index.get(fold(query))
    return hits?.some(e=>e.style===active)?undefined:hits?.[0]
  }
}
