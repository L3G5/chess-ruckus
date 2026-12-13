// Adapted from ../critic-repertory/audit.ts. Run with run.sh. Use live session methods with virtual time, actual chess moves, no rendering or audio.
import {readFileSync} from 'node:fs'
import {Session} from '../../src/game/session'
import {Match} from '../../src/game/match'
import {Show} from '../../src/art/show'
import {Director} from '../writers-room'
import {RecentLines} from '../writers-room/recent'
import {Bubbles} from '../../src/ui/bubbles'
import {defaults} from '../../src/game/options'
import {ru,changeLocale} from '../../src/i18n'
import {clubPair} from '../writers-room/club'
import {latest} from '../russian-comedy/serials'
import {companyFor} from '../writers-room/cast'
import {productionFor} from '../eras'

const rngFor=(seed:number)=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const nop=()=>{}
globalThis.document={querySelectorAll:()=>[],documentElement:{}} as any
import {first} from '../ru-pair-lines/first'
import {moveTranslations} from '../ru-quiet-lines'
const pairs=new Set(Object.values(first).flat().map(row=>row[2]))
let language='ru'
const fresh=process.env.LONG==='1'
const sessions=new Map<string,RecentLines>()


const sound={move:nop,cue:nop,line:nop}
function run({game,variant,index,moves},style='court',pace=3200,frequency='normal',extra={}) {
 const opts={...defaults(),variant,index,style,frequency,sound:false,...extra}
 const id=JSON.stringify([variant,style,pace,frequency,extra,language])
 const previous=sessions.get(id)??new RecentLines()
 if(process.env.REMATCH==='1')sessions.set(id,previous)
 const match=new Match(opts),director=new Director(match.initial,rngFor(game*331+172),style,previous)
 const actors=new Map(), stage={actors,where:(sq)=>({x:sq%8+.5,y:sq>>3}),width:8,wide:nop,street:{clear:nop},ensemble:{clear:nop},yaw:0,
  sync:(pos)=>{actors.clear();pos.board.forEach((p,square)=>{if(p)actors.set(p.id,{square})})},put:(p,square)=>actors.set(p.id,{square})}
 stage.sync(match.home)
 const show=Object.assign(Object.create(Show.prototype),{stage,canvas:{getBoundingClientRect:()=>({}),classList:{remove:nop}},sound,options:opts,
  photos:new Map(),bits:new Map(),props:{clear:nop},planView:nop,until:0})
 const voice=Object.assign(Object.create(Bubbles.prototype),{show,foley:sound,spoken:[],el:{style:{},classList:{remove:nop},
  replaceChildren:nop},place:nop,arrive:nop})
 voice.reset(p=>director.actor(p),opts,new Map())
 const g=Object.assign(Object.create(Session.prototype),{options:opts,match,recent:previous,director,voice,main:show,partner:{mini:true,gesture:nop,release:nop,canvas:show.canvas},time:850,sound,
   jobs:[],bots:[],plan(board,delay){this.jobs[board]={readyAt:this.time+delay}},activeMoves:new Map(),
   hud:{announce:nop,received:nop},input:{refreshCursor:nop},repaint:nop})
 show.onLand=(turn,scene)=>g.landed(turn,scene)
 const company=[...companyFor(match.initial).values()]
 const lead=new Map()
 const prod=productionFor(style)
 for(const a of company)for(const b of company){
   const line=prod.conversation(a.name,b.name)
   if(line)lead.set(line.line,a.name+'-'+b.name)
 }
 const outcomes=[]
 const durations=new Map()
 function record(scene,remarks,turn?,chance?,club?){
  const lines=scene?.lines??[]
  const two=lines.length===2
  const profile=lines.some(l=>{const a=director.actor(l.speaker);return [a.move,a.takes,a.sample,a.exits].includes(l.text)})
  const rivalry=lead.has(lines[0]?.text)
  const type=!lines.length?'none':rivalry?'rivalry':scene.chorus?'chorus':profile?'profile':scene.personal?'personal':scene.exchange?'exchange':scene.serial?'serial':scene.stunt?'stunt':
    turn?.interlude?'interlude':turn?.encore?'encore':turn?.result.captured?'capture':'book'
  const who=lines.map(l=>director.actor(l.speaker).name)
  const cap=turn?.result.captured
  const move=turn?.result.piece
  const keyed=cap?move.role+cap.role:''
  const mode=!cap?undefined:turn.interlude?'story':turn.encore?'encore':turn.encore===false?'first':'special'
  const main=(type==='none')?type:pairs.has(lines[0]?.text)?'paired':Object.hasOwn(moveTranslations,lines[0]?.text)?'aside':type
  const row={delivered:turn?.result.move.drop,wasPromoted:!!move?.promoted,promote:turn?.result.move.promotion,move:move&&director.actor(move).name,victim:cap&&director.actor(cap).name,roles:keyed,mode,flags:[!!scene?.language,!!scene?.cheeky],duet:main,
    routine:turn?.routine,offered:!!lines.length,live:!!show.motion?.dialogue,check:!!turn?.result.status.check,end:!!turn?.result.status.over,time:g.time,at:match.moves(0).length,san:turn?.result.san??'opening',reaction:turn?.reaction,proposal:chance,club,
    on:!!remarks?.length,type,actor:scene?.personal?.name,callback:scene?.personal?.returning,context:scene?.exchange?.key,which:scene?.exchange?.row,series:scene?.serial?.id,
    step:scene?.serial?latest(scene.serial).moment:undefined,who,lines:lines.map(l=>({ru:ru(l.text),en:l.text,ms:0}))}
  outcomes.push(row)
  lines.forEach((line,i)=>durations.set(line,row.lines[i]))
 }
 function until(t){
  while(g.time<t){
   const now=Math.min(t,g.time+20)
   const c=voice.current
   if(c&&voice.suspended===undefined&&durations.has(c.line))durations.get(c.line).ms+=now-g.time
   g.time=now
   if(show.motion&&now>=show.finalTime)show.finish(now,show.motion)
   if(show.prank&&now>=show.prank.start+show.prank.duration)show.stopPrank()
   voice.tick(now)
  }
 }
 const opening=director.opening(match.home,opts)
 record(opening,voice.say(opening,g.time,0))
 let chance
 const choose=director.choosePrompt.bind(director)
 director.choosePrompt=(...args)=>{const out=choose(...args);chance=out.situation;return out}
 for(const {board,move,seed} of moves){
   if(board){match.push(1,move,seed);continue}
   const prev=match.last(0)?.result.move
   if(match.home.turn==='w'){
     until(g.time+pace)
     g.select(move.drop?{reserve:match.home.pockets.w.find(p=>p.role===move.drop)}:{square:move.from})
     until(g.time+400)
   }else until(g.jobs[0].readyAt)
   g.perform(0,move,seed)
   const turn=match.last(0)
   const club=clubPair(turn.before,turn.result,prev)?.situation
   const final=show.finalTime
   record(turn.scene,turn.remarks,turn,chance,club)
   until(final)
   outcomes.at(-1).on=!!turn.remarks?.length
   outcomes.at(-1).reaction=turn.reaction
 }
 until(g.endingAt||g.time+8000)
 previous.finish(voice.spoken)
 console.log(JSON.stringify({game,variant,index,style,pace,frequency,language,extra,t:g.time,outcomes}))
}

for (const row of readFileSync(fresh?'.cache/fresh.jsonl':'.cache/short.jsonl','utf8').trim().split('\n')){
 const game=JSON.parse(row)
 for(language of ['ru','en']){
   changeLocale(language as 'ru'|'en')
   run(game)
   if (fresh) continue
   if(language==='ru'){
     for (const speed of [1000,6500]) run(game,'court',speed)
     for (const freq of ['rare','often']) run(game,'court',3200,freq)
     for (const style of ['medieval','modern']) run(game,style)
     run(game,'court',3200,'normal',{cheeky:true,language:true})
   }
 }
}
