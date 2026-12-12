import type { SetStyle } from '../game/options'
import { catalogue, type Clip } from './catalogue'

export interface Screening {
  id:string
  style:SetStyle
  seed:number
}

const styleNames:Set<SetStyle>=new Set(['court','medieval','modern','festival'])
export function shareable(clip:Clip) {
  return !clip.flirt&&clip.react!=='rude'
}

/** Build a clean, staged preview. Neither arbitrary query data nor any part
 * of a match, photo, dialogue or consent setting belongs in the URL. */
export function previewLink(page:string,clip:Clip,style:SetStyle,seed:number) {
  if(!shareable(clip)) return
  const url=new URL(page)
  url.search=new URLSearchParams({clip:clip.id,set:style,take:String(seed>>>0)}).toString()
  url.hash=''
  return url.href
}

export function readScreening(page:string):Screening|undefined {
  const query=new URL(page).searchParams
  const id=query.get('clip')
  if(!id||!catalogue(false).some(clip=>clip.id===id)) return
  const set=query.get('set') as SetStyle
  const raw=query.get('take')??''
  const seed=/^\d{1,10}$/.test(raw)&&Number(raw)<=0xffffffff?Number(raw):43
  return {id,style:styleNames.has(set)?set:'court',seed}
}
