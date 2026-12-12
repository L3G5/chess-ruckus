import { roleName, type Options } from '../game/options'
import { groups, scriptsFor, type Clip } from './catalogue'

export function billing(clip:Clip){
  if(!clip.partner)return roleName[clip.role]
  const link=clip.group==='captures'||clip.special==='enPassant'?' takes ':' & '
  return roleName[clip.role]+link+roleName[clip.partner]
}

const fold=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const terms=(query:string)=>fold(query).split(' ').filter(Boolean)

function tags(clip:Clip) {
  if(clip.castle)return 'castle castling'
  if(clip.react==='slap')return 'slap slapstick dodge miss'
  if(clip.react==='mock')return 'mock mimic queen caught'
  if(clip.react==='rude')return 'rude gesture caught'
  if(clip.id==='alarm')return 'check'
  if(clip.id==='mate')return 'checkmate'
  if(clip.id==='parcel')return 'transfer reserve'
  if(clip.special==='drop')return 'reserve'
  if(clip.solo)return 'bio audition voice character'
  if(clip.duo)return 'conversation dialogue'
  return ''
}

export type Result={clip:Clip,line?:number}
/** Search the visible production only. A word from an exchange should open
 * that exchange even if random selection would have picked another line. */
export function findClips(clips:Clip[],query:string,options:Options):Result[]{
  const normalized=fold(query)
  if(/^[o0] [o0]( [o0])?$/.test(normalized)){
    const file=normalized.length===3?6:2
    return clips.filter(c=>c.castle?.[1]===file).map(clip=>({clip}))
  }
  if(normalized==='castle'||normalized==='castling')return clips.filter(c=>c.castle).map(clip=>({clip}))
  if(['en passant','ep','e p'].includes(normalized))return clips.filter(c=>c.special==='enPassant').map(clip=>({clip}))
  const words=terms(query)
  const pair=/^([pnbrqk]|pawn|knight|bishop|rook|queen|king) *(?:x|takes) *([pnbrqk]|pawn|knight|bishop|rook|queen|king)$/.exec(normalized)
  const names:Result[]=[],headings:Result[]=[],results:Result[]=[]
  for(const clip of clips){
    if(pair){
      if(clip.group==='captures'&&[clip.role,roleName[clip.role].toLowerCase()].includes(pair[1])&&
          [clip.partner,roleName[clip.partner!].toLowerCase()].includes(pair[2]))results.push({clip})
      continue
    }
    const title=fold(clip.name+' '+groups[clip.group]+' '+billing(clip)+' '+tags(clip))
    if(words.length&&words.every(w=>fold(clip.name).split(' ').includes(w))){
      names.push({clip})
      continue
    }
    const remaining=words.filter(word=>!title.includes(word))
    if(!remaining.length) headings.push({clip})
    else if(options.frequency!=='off') {
      const line=scriptsFor(clip,options).findIndex(s=>{
        const exchange=fold(s.line+' '+(s.reply??''))
        return remaining.every(word=>exchange.includes(word))
      })
      if(line!==-1)results.push({clip,line})
    }
  }
  return [...names,...headings,...results]
}

/** A shared URL may select a clean line even though another cast has a
 * different number of scripts, and cannot convey an opt-in setting. */
export function cleanLine(clip:Clip,options:Options,index:number,seed:number){
  if(options.frequency==='off') return
  const scripts=scriptsFor(clip,options)
  const chosen=scripts[(index>>>0)%scripts.length]
  if(!chosen||chosen.language)return
  const clean=scripts.filter(s=>!s.language)
  const line=clean.indexOf(chosen)
  return line===(seed>>>0)%clean.length?undefined:line
}
