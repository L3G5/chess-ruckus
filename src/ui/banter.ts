import type {Photos} from '../art/stage'
import type {Turn} from '../game/match'
import type {Options} from '../game/options'
import {audible,type Remark} from '../game/remarks'
import {moveLabel} from '../library/timeline'
import {recordedStory} from '../game/serial'
import {recordedPersonal} from '../game/personal'
import {recordedAct} from '../game/exchange'
import {personalTitle} from '../../work/russian-comedy/personal'
import {availableClips,clipFromTurn,type Clip} from '../library/catalogue'
import type {ReplayPart} from '../library/library'
import {either,pieceName,t} from '../i18n'
import {escapeHTML,icon} from './icons'
import {thumb} from './portraits'

export type Conversation={lines:Remark[],index?:number,part?:ReplayPart,title?:string,step?:number,move?:string}

/** Use the same performance for a line in the transcript and the shortcut
 * from the opponent's reply. The original production determines its title. */
export function recordedAside(turn:Turn,options:Options,find:(id:string)=>Clip|undefined){
  const story=recordedStory(turn,options)
  const personal=recordedPersonal(turn,options)
  const act=recordedAct(turn,options)
  const reaction=turn.reaction&&(turn.scene?.stunt||turn.scene?.chorus)&&audible(turn.remarks,options).length?turn.reaction:undefined
  const id=story?'s-'+story.id:personal?'who-'+personal.name.toLowerCase():act?'bit-'+act.key:reaction
  const clip=id?find(id):undefined
  if(!clip)return
  const part:ReplayPart=story?'serial':personal||act?'exchange':'reaction'
  const [ru,en]=personal?personalTitle(personal.name,personal.era):[]
  const title=ru&&en?either(en,ru):t(clip.name)
  return {part,clip,title,step:story?.steps.length}
}

/** A reply may finish after another turn, even on the other board. Match
 * by the actual recorded lines. Unplayed proposals and a pre-game greeting
 * are never substitutes for what the players heard. */
export function conversations(turns:Turn[],archive:Remark[],options:Options){
  const source=new Map<Remark,number>()
  turns.forEach((turn,index)=>turn.remarks?.forEach(line=>source.set(line,index)))
  const clips=availableClips(options)
  const byId=new Map(clips.map(c=>[c.id,c]))
  const groups:Conversation[]=[]
  for(const line of archive){
    const index=source.get(line)
    if(index===undefined){groups.push({lines:[line]});continue}
    const last=groups.at(-1)
    if(last?.index===index){last.lines.push(line);continue}
    const turn=turns[index]
    const move=moveLabel(turn,options.variant==='bughouse')
    const aside=recordedAside(turn,options,id=>byId.get(id))
    const item:Conversation={index,move,lines:[line]}
    if(aside){
      item.part=aside.part
      item.title=aside.title
      if(aside.step)item.step=aside.step
    }else item.title=t(clipFromTurn(turn,options,clips).name)
    groups.push(item)
  }
  return groups
}

/** A silent prank won't appear in Banter. Offer its actual take alongside
 * the chess notation. A failed proposal has no recorded reaction. */
export function silentTakes(options:Options,clips=availableClips(options)){
  const names=new Map(clips.filter(c=>c.react).map(c=>[c.id,c.name]))
  return (turn:Turn)=>{
    if(!turn.reaction||audible(turn.remarks,options).length)return
    const name=names.get(turn.reaction)
    return name?t(name):undefined
  }
}

export function banter(turns:Turn[],archive:Remark[],options:Options,photos:Photos){
  const say=(s:Remark)=>'<span class="quote">'+thumb(s.piece,options.style,photos.get(s.piece.id))+
    '<span><strong>'+escapeHTML(t(s.name))+' · '+pieceName(s.piece.color,s.piece.role)+'</strong>'+escapeHTML(t(s.text))+'</span></span>'
  return conversations(turns,archive,options).map(({index,lines,part,move,title,step})=>{
    const speech=lines.map(say).join('')
    if(index===undefined)return '<div class="opening-line">'+speech+'</div>'
    const label=part==='serial'?'Watch story':part==='reaction'?'Watch reaction':part==='exchange'?'Watch exchange':'Replay'
    const partKey=part?' data-part="'+part+'"':''
    const accessible=escapeHTML(t(label)+' · '+move+' · '+title)
    const name=escapeHTML(title!)
    const heading=step?'<small>'+name+' · '+step+'</small>':'<span>'+name+'</span>'
    return '<button type="button" class="aside-play" data-replay="'+index+'"'+partKey+' title="'+accessible+
      '" aria-label="'+accessible+'" aria-describedby="heard-'+index+'">'+
      '<span class="quote-title">'+icon('CirclePlay',20)+'<b>'+escapeHTML(move!)+'</b>'+heading+'</span>'+
      '<span id="heard-'+index+'">'+speech+'</span></button>'
  }).join('')
}
