import { defaults, type Options } from '../game/options'
import { catalogue, firstReading, linesFor, scriptsFor, type Clip } from './catalogue'
import { shareable, type Screening } from './links'
import { quoted, validated } from './reprise'

export const savedKey='chess-ruckus.saved.v1'
export type Bookmark={clip:Clip,take:Screening}
type Store=Pick<Storage,'getItem'|'setItem'>
const clean=defaults()
let index:Map<string,Clip>
function edition(id:string){
  index??=new Map(catalogue(false).filter(shareable).map(c=>[c.id,c]))
  return index.get(id)
}

/** Strip all data except a known performance, its take and public credits.
 * Number lines against the all-ages edition, even in a match with opt-ins. */
export function canonical(value:unknown):Screening|undefined{
  if(!value||typeof value!=='object')return
  const {id,seed,style,line,cast,aside,wordless}=value as Screening
  const clip=typeof id==='string'&&edition(id)
  if(!clip||!Number.isInteger(seed)||seed<0||seed>0xffffffff||
    !['court','modern','medieval','festival'].includes(style))return
  if(cast!==undefined&&typeof cast!=='string'||aside!==undefined&&(typeof aside!=='string'||line!==undefined))return
  if(wordless!==undefined&&(wordless!==true||line!==undefined||aside!==undefined))return
  const credits=validated(clip,{cast,aside,wordless})
  if(credits.cast!==cast||credits.aside!==aside||credits.wordless!==wordless)return
  const ticket={id,style,seed,...credits}
  if(aside||wordless)return ticket
  const options={...clean,style}
  const count=clip.serial?3:scriptsFor(clip,options).length
  if(line!==undefined&&(!Number.isInteger(line)||line<0||line>=count))return
  return count?{...ticket,line:line??(firstReading(clip,options,seed)>>>0)%count}:ticket
}

export function sameTake(a:Screening,b:Screening){
  return a.id===b.id&&a.style===b.style&&a.seed===b.seed&&a.line===b.line&&a.cast===b.cast&&a.aside===b.aside&&a.wordless===b.wordless
}

export function readingFor({clip,take}:Bookmark,current:Options){
  if(take.line===undefined||clip.serial||!current.language&&!current.cheeky)return take.line
  const chosen=scriptsFor(clip,{...clean,style:take.style})[take.line]
  const index=scriptsFor(clip,{...current,style:take.style}).findIndex(s=>!s.language&&!s.cheeky&&
    s.line===chosen.line&&s.reply===chosen.reply&&s.lead===chosen.lead)
  if(index>=0)return index
}

export function excerpt({clip,take}:Bookmark){
  if(take.wordless)return
  const lines=quoted(take.aside)??linesFor(clip,{...clean,style:take.style},take.line??take.seed)
  return (clip.serial?lines.at(-1):lines[0])?.text
}

export class SavedScenes {
  private current:Screening[]=[]
  temporary=false
  constructor(private storage:()=>Store=()=>localStorage){}
  refresh(){
    if(this.temporary)return
    let raw:string|null
    try{raw=this.storage().getItem(savedKey)}
    catch{this.temporary=true;return}
    let data:unknown
    try{data=JSON.parse(raw??'[]')}catch{data=[]}
    this.current=[]
    const known=new Set<string>()
    if(Array.isArray(data))for(const item of data){
      const take=canonical(item)
      if(!take)continue
      const key=JSON.stringify(take)
      if(known.has(key))continue
      known.add(key)
      this.current.push(take)
    }
  }
  has(take:Screening){return this.current.some(t=>sameTake(take,t))}
  get size(){return this.current.length}
  allowed(clips:Clip[]):Bookmark[]{
    const map=new Map(clips.map(c=>[c.id,c]))
    return this.current.flatMap(take=>{
      const clip=map.get(take.id)
      return clip?[{clip,take}]:[]
    })
  }
  toggle(value:Screening){
    const take=canonical(value)
    if(!take)return
    // Another library window can have saved a different line in the meantime.
    this.refresh()
    if(this.has(take))this.current=this.current.filter(t=>!sameTake(take,t))
    else this.current.unshift(take)
    if(!this.temporary)try{this.storage().setItem(savedKey,JSON.stringify(this.current))}
    catch{this.temporary=true}
    return this.has(take)
  }
}

export const favorites=new SavedScenes()
