import {bestMove} from '../chess/search'
import type {Move} from '../chess'
import { encoreReadings } from './pairs'
import { first } from '../ru-pair-lines/first'
import { moveTranslations } from '../ru-quiet-lines'
import { clubPair } from '../writers-room/club'
import { clubTitles } from '../ru-club/titles'
import { Director } from '../writers-room'
import { Match } from '../../src/game/match'
import { defaults } from '../../src/game/options'
import { proposeDelivery } from '../../src/game/couriers'
import { proposePersonal } from '../../src/game/personal'
import { proposeChapter } from '../../src/game/serial'
import { nextGag } from '../../src/game/reactions'
import { record } from '../../src/game/remarks'
import { ended, latest } from './serials'

const openingLines=new Set<string>(Object.values(first).flat().map(row=>row[2]))
const secondLines=new Set(Object.keys(first).flatMap(key=>
  (['court','modern','medieval'] as const).flatMap(era=>encoreReadings(key,era).map(row=>row.line))))
const games=Number(process.argv[2]??72)
const depth=Number(process.argv[3]??1)
const makeSeed=(seed:number)=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const freq=['off','rare','normal','often'] as const
const totals=freq.map(()=>({turns:0,lines:0,scenes:0,personal:0,returns:0,runs:0,second:0,ended:0,long:0,exchanges:0,stunts:0,asides:0,paired:0,encore:0}))
const endings:Record<string,number>={}
const leads:Record<string,number>={}
const appearances:Record<string,number>={}
const recordLog:Record<string,string>={}
const club=new Map(Object.keys(clubTitles).map(id=>[id,{seen:0,off:0,rare:0,normal:0,often:0}]))
for(let game=1;game<=games;game++){
  const rng=makeSeed(3383+35*game)
  const o={...defaults(),variant:game%3===1?'chess960' as const:'standard' as const,index:Math.floor(rng()*960)}
  const m=new Match(o)
  const moves:{move:Move,seed:number}[]=[]
  while(m.turns.length<76&&!m.outcome){
    const seed=Math.floor(rng()*0x7fffffff)
    const move=bestMove(m.home,game%2?'casual':'intermediate',{depth,seed,timeMs:1000})!
    moves.push({move,seed})
    m.push(0,move,seed)
  }
  for(const [index,frequency] of freq.entries()){
    const opts={...o,frequency}
    const match=new Match(opts)
    const director=new Director(match.initial,makeSeed(game*331+172))
    const data=totals[index]
    director.opening(match.home,opts)
    let last=-100
    for(const [i,x] of moves.entries()){
      const turn=match.push(0,x.move,x.seed)
      const previous=match.turns.at(-2)?.result.move
      if(index===0){
        const possibility=clubPair(turn.before,turn.result,previous,sq=>match.initial[0].board[sq]?.id===turn.before.board[sq]?.id)
        if(possibility)club.get(possibility.situation)!.seen++
      }
      const proposal=proposeChapter(match.turns,turn,opts)
      const scene=director.afterMove(turn.before,turn.result,i+1,opts,{
        encore:!!turn.encore,
        draw:k=>nextGag(match.turns,k,turn.seed),
        interlude:turn.interlude,
        serial:proposal,
        previous,
        character:proposePersonal(match.turns,turn,opts,opts.style,p=>director.actor(p)),
        delivery:proposeDelivery(match.turns,turn,opts),
        routine:turn.routine,
        actedCapture:!!turn.result.captured,
      })
      data.turns++
      if(!scene)continue
      turn.scene=scene
      turn.remarks=record(scene,i+1,p=>director.actor(p))
      if(scene.stunt)data.stunts++
      if(!scene.lines.length)continue
      if(!turn.result.status.over&&i-last<[Infinity,5,3,1][index])throw Error('spacing violation')
      last=i
      data.scenes++
      if(openingLines.has(scene.lines[0].text))data.paired++
      if(secondLines.has(scene.lines[0].text))data.encore++
      if(Object.hasOwn(moveTranslations,scene.lines[0].text))data.asides++
      data.lines+=scene.lines.length
      if(scene.personal){
        if(scene.personal.returning)data.returns++
        else data.personal++
      }
      if(scene.exchange){
        data.exchanges++
        const tally=club.get(scene.exchange.key)
        if(tally)tally[frequency]++
      }
      if(!scene.serial)continue
      const {id,actor,steps}=scene.serial
      const cue=latest(scene.serial)
      if(cue.moment==='setup')data.runs++
      if(cue.moment==='middle')data.second++
      if(ended(cue)){
        data.ended++
        if(steps.length===3)data.long++
        if(frequency==='normal'){
          endings[cue.moment]=(endings[cue.moment]??0)+1
          leads[id]=(leads[id]??0)+1
          recordLog[id]??=match.turns.filter(t=>t.scene?.serial?.actor.id===actor.id)
            .map(t=>t.result.san+' '+t.scene!.lines[0].text).join(' → ')
        }
      }
      if(frequency==='normal')appearances[id]=(appearances[id]??0)+1
    }
  }
  if(game%20===0)console.log(game,'games')
}
console.table(Object.fromEntries(freq.map((f,i)=>[f,{...totals[i],speech:(100*totals[i].scenes/totals[i].turns).toFixed(1)+'%'}])))
console.table(Object.fromEntries(club))
console.log('Closers in normal play',endings,leads,'\nSpoken beats',appearances)
for(const [id,log] of Object.entries(recordLog))console.log(id,log)
