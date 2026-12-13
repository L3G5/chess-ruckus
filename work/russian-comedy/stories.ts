import type { Run } from './serials'
import type { VariantId } from './variants'
import type { FinaleId } from './finales'
import type { TrioId } from './trios'
import { anecdotes } from '../anekdot'
import { liveBits as originals } from '../ru-live'
import { courierBits } from '../ru-couriers'
import { courierTitles } from '../ru-couriers/titles'
import { clubBits } from '../ru-club'
import { clubTitles } from '../ru-club/titles'
import type { Role } from '../chess'
import type { Script } from '../writers-room/scripts'
import { dialogue, registerLines, type Exchange } from './pairs'

export type Sketch=typeof anecdotes[number]
export type StoryId=Sketch['id']
export const liveBits={...originals,...clubBits,...courierBits}
export type Situation=keyof typeof liveBits
export type Part=0|1
export type Beat<Seat extends Part|2=Part>={speaker:Seat,ru:string,en:string,start:number,duration:number}
type Timing={
  personal?:import('./personal').PersonalScene
  sketch?:StoryId
  table?:Situation
  serial?:Run
  finale?:FinaleId
  specialPlay?:VariantId
  row:number
  duration:number
}
export type PairSequence=Timing&{trio?:undefined,beats:Beat[]}
export type TrioSequence=Timing&{trio:TrioId,beats:Beat<Part|2>[]}
export type Sequence=PairSequence|TrioSequence
type TitleCard=readonly [string,string,Role,Role,boolean?]

// Write the Russian title first. A few words should set the stage without
// giving away the last line. The boolean means the two actors are teammates.
export const titles:Record<Situation,TitleCard>={
  castle:     ['В тапочках и с подушкой','Slippers and a Pillow','k','r',true],
  shuffle:    ['Рассадка на 960 мест','Seating for 960','k','r',true],
  pass:       ['На секундочку','Just a Second','p','p'],
  near:       ['Нос к носу','Nose to Nose','p','p'],
  mock:       ['Ах, как мы ходим!','A Very Royal Walk','p','q',true],
  rude:       ['Ой, вы здесь?','Oh, You’re Still Here?','p','q',true],
  deliver:    ['Привет с той доски','From the Other Board','p','k',true],
  check:      ['Вам шах, государь','Check, Your Majesty','r','k'],
  mate:       ['Последнее слово','The Last Word','q','k'],
  repetition: ['А я вас где-то видел','Haven’t We Met?','k','k'],
  draw:       ['Делим пополам','Fifty-Fifty','k','k'],
  promotion:  ['Теперь на «вы»','A Little Respect','q','k',true],
  fork:       ['На двоих','Table for Two','n','k'],
  race:       ['Одна клетка до счастья','One Square to Go','p','k'],
  reversal:   ['Задний ход','Backing Up','b','k',true],
  home:       ['Ну, как там за границей?','Home from Abroad','n','k',true],
  ...clubTitles,
  ...courierTitles,
}

// Ease the audience in with three chess-specific gags, end with a quiet
// promise. Store only IDs so search results and links survive reordering.
const opener:StoryId[]=['curtain-call','pas-de-deux','just-asking','quiet-hours','lights-out']
export const sketches=[
  ...opener.map(id=>anecdotes.find(a=>a.id===id)!),
  ...anecdotes.filter(a=>!opener.includes(a.id)&&a.id!=='farewell'),
  anecdotes.find(a=>a.id==='farewell')!,
]
export const stories=new Map<StoryId,Sketch>(anecdotes.map(a=>[a.id,a]))
export const situations=Object.keys(titles) as Situation[]
export const sceneTranslations:Record<string,string>={}
export const shortScripts={} as Record<Situation,Script[]>

for(const scene of anecdotes){
  sceneTranslations[scene.title[1]]=scene.title[0]
  for(const [,,ru,en] of scene.lines)sceneTranslations[en]=ru
}
for(const key of situations){
  const [ru,en]=titles[key]
  sceneTranslations[en]=ru
  registerLines(sceneTranslations,liveBits[key])
  shortScripts[key]=liveBits[key].map(dialogue)
}

export function friends(sketch?:StoryId,table?:Situation){
  if(table)return !!titles[table][4]
  return !!sketch&&['office-hours','kitchen-duty','short-or-long','pay-talk','after-dinner',
    'anybody-home','moving-day','pas-de-deux','work-party','farewell'].includes(sketch)
}

const longPauses:Partial<Record<StoryId,Record<number,number>>>={
  'lights-out':{1:280,2:420,3:260},
  'quiet-hours':{2:160,3:350},
  'curtain-call':{2:250,3:200},
  'pas-de-deux':{1:340,2:130,4:420},
  'eye-test':{3:370,4:130},
  'roof-leak':{4:420},
  'anybody-home':{2:410},
  'farewell':{2:360,3:420},
  'market-day':{3:440,4:320},
}
type Line=readonly [Part,string,string]

export function schedule(lines:readonly Line[],sketch?:StoryId,table?:Situation,row=0):PairSequence{
  let total=0
  const beats=lines.map(([speaker,ru,en],i)=>{
    const start=total
    // Relative mouth and gesture times stay put if the language is changed
    // while playing. Leave one breath after a short question.
    const chars=Math.max(ru.length,en.length)
    const pause=sketch?longPauses[sketch]?.[i]??0:0
    const answer=i===lines.length-1
    const duration=Math.max(1250,670+Math.round(chars*51))+pause+(answer?340:0)
    total+=duration
    return {speaker,ru,en,start,duration}
  })
  return {sketch,table,row,beats,duration:total}
}

export function sketchSequence(id:StoryId) {
  return schedule(stories.get(id)!.lines.map(([speaker,,ru,en])=>[speaker,ru,en]),id)
}

export function liveSequence(key:Situation,index:number){
  const rows:readonly Exchange[]=liveBits[key]
  const row=(index>>>0)%rows.length
  const [first,ru,en,replyRu,replyEn]=rows[row]
  return schedule([[first,ru,en],[first?0:1,replyRu,replyEn]],undefined,key,row)
}

/** Map either direction on the same clock. A pause, reverse step and seek
 * should put the mouth, prop, voice and caption on the same beat. */
export function atBeat({duration,beats}:Sequence,clock:number){
  const ms=Math.min(1,Math.max(0,clock))*duration
  let line=beats.length-1
  // atLine converts exact milliseconds to a fraction. Its inverse can fall
  // a few ulps early, in the preceding actor’s line.
  while(line&&beats[line].start>ms+1e-7)line--
  const beat=beats[line]
  return {line,t:Math.max(0,(ms-beat.start)/beat.duration),beat}
}
export function atLine({duration,beats}:Sequence,time:number) {
  const safe=Math.min(beats.length,Math.max(0,time))
  const i=Math.min(beats.length-1,Math.floor(safe))
  const beat=beats[i]
  return (beat.start+beat.duration*(safe-i))/duration
}
