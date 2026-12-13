import type { SetStyle } from '../game/options'
import { catalogue, type Clip } from './catalogue'
import { validated, type Billing } from './reprise'

export interface Screening extends Billing {
  id:string
  style:SetStyle
  seed:number
  line?:number
}

const styleNames:Set<SetStyle>=new Set(['court','medieval','modern','festival'])
export function shareable(clip:Clip) {
  return !clip.flirt&&clip.react!=='rude'&&clip.table!=='rude'
}

/** Build a clean, staged preview. Neither arbitrary query data nor any part
 * of a match, photo or consent setting belongs in the URL. A line is an
 * index into the clean edition. Optional credits reference only published
 * roles and dialogue, including callbacks from a previous move. */
export function previewLink(page:string,clip:Clip,style:SetStyle,seed:number,line?:number,billing:Billing={}) {
  if(!shareable(clip)) return
  const url=new URL(page)
  url.search=new URLSearchParams({clip:clip.id,set:style,take:String(seed>>>0)}).toString()
  if(line!==undefined&&Number.isInteger(line)&&line>=0&&line<1000)url.searchParams.set('line',String(line))
  const choices=validated(clip,billing)
  if(choices.cast)url.searchParams.set('cast',choices.cast)
  if(choices.aside&&line===undefined)url.searchParams.set('aside',choices.aside)
  if(choices.wordless&&line===undefined)url.searchParams.set('wordless','1')
  url.hash=''
  return url.href
}

export function readScreening(page:string):Screening|undefined {
  const query=new URL(page).searchParams
  const id=query.get('clip')
  const clip=id&&catalogue(false).find(c=>c.id===id)
  if(!id||!clip)return
  const set=query.get('set') as SetStyle
  const raw=query.get('take')??''
  const seed=/^\d{1,10}$/.test(raw)&&Number(raw)<=0xffffffff?Number(raw):43
  const chosen=query.get('line')??''
  const line=/^\d{1,3}$/.test(chosen)?{line:Number(chosen)}:{}
  const cast=query.get('cast')??undefined
  const aside=line.line===undefined?query.get('aside')??undefined:undefined
  const wordless=line.line===undefined&&query.get('wordless')==='1'?true:undefined
  return {id,style:styleNames.has(set)?set:'court',seed,...line,...validated(clip,{cast,aside,wordless})}
}
