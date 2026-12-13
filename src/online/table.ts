import {GuestLabels,type GuestList} from '../../work/room-seats/guests'
import {opposite,type Color,type Move} from '../../work/chess'
import { SignalsDesk, type Signals, type SignalAction } from './signals'
import {Match,type BoardId} from '../game/match'
import type {GameOptions,Lineup} from '../game/options'

export const seats=['Aw','Ab','Bw','Bb'] as const
export type Seat=typeof seats[number]
export const where=(who:Seat):BoardId=>who[0]==='A'?0:1
export const color=(who:Seat)=>who[1] as Color
export const seat=(board:BoardId,side:Color):Seat=>(board?'B':'A')+side as Seat
export const partner=(who:Seat)=>seat(where(who)?0:1,opposite(color(who)))

// This is the entire shared configuration. The render settings, camera,
// scripts, photos and a person's preference for stronger jokes stay local.
export type Rules=Pick<GameOptions,'level'|'index'|'variant'>&{lineup:Lineup,host:Seat}
export function rulesFor(o:GameOptions):Rules {
  return {level:o.level,index:o.index,variant:o.variant,lineup:o.lineup??'team',host:seat(0,o.side)}
}
export function validRules(r:Rules){
  return !!r&&['standard','chess960','bughouse'].includes(r.variant)&&
    ['casual','intermediate','strong'].includes(r.level)&&
    (r.lineup==='four'||r.lineup==='team')&&(r.host==='Aw'||r.host==='Ab')&&
    Number.isInteger(r.index)&&r.index>=0&&r.index<960
}
export function optionsFor(r:Rules,who:Seat):GameOptions{
  return {players:'online',lineup:r.lineup,seatBoard:where(who),side:color(who),
    level:r.level,index:r.index,variant:r.variant}
}
export function humans(r:Rules):readonly Seat[]{
  if(r.variant!=='bughouse')return ['Aw','Ab']
  if(r.lineup==='team')return [r.host,partner(r.host)]
  return seats
}
export type Action=
  |SignalAction
  |{type:'play',round:number,ply:number,move:Move}
  |{type:'resign'|'again',round:number}
  |{type:'seat'|'swap',seat:Seat}
  |{type:'accept'|'decline',id:number}
  |{type:'start'}
  |{type:'release',seat:Seat}
export type Decision='ok'|'unavailable'|'illegal'|'stale'
export type RecordEntry={board:BoardId,move:Move,seed:number}
export type Swap={from:Seat,to:Seat,id:number}
export type Frame={
  rules:Rules,round:number,you:Seat,online:Seat[],held:Seat[],votes:Seat[],
  swap?:Swap
  guests?:GuestList
  signals?:Signals
  offset:number,events:RecordEntry[],resigned?:Seat,
}
export type Save={rules:Rules,round:number,guests?:GuestList,members:[Seat,string][],events:RecordEntry[],resigned?:Seat}
export function validEntry(e:RecordEntry){
  return e&&(e.board===0||e.board===1)&&Number.isSafeInteger(e.seed)&&!!e.move&&
    typeof e.move==='object'&&Number.isInteger(e.move.to)&&
    (e.move.from===null||Number.isInteger(e.move.from))
}
function events(m:Match,offset:number){
  return m.turns.slice(offset).map(t=>({board:t.board,seed:t.seed,move:t.result.move}))
}

/** One authority for two independent turns. In Bughouse an action on A can
 * add a legal drop on B, but must never invalidate B's simultaneous move. */
export class Table {
  private members=new Map<Seat,string>()
  private labels=new GuestLabels()
  readonly online=new Set<Seat>()
  private votes=new Set<Seat>()
  private signals=new SignalsDesk()
  private swap?:Swap
  private proposal=0
  readonly people:readonly Seat[]
  match:Match
  round=0
  resigned?:Seat

  constructor(readonly rules:Rules) {
    if(!validRules(rules))throw new Error('Invalid game')
    this.people=humans(rules)
    this.match=new Match(optionsFor(rules,rules.host))
    this.members.set(rules.host,'host')
    this.online.add(rules.host)
  }

  get ready(){return this.people.every(s=>this.online.has(s))}
  get live(){return !!this.round&&this.ready&&!this.match.outcome}
  key(s:Seat){return this.members.get(s)}
  find(key:string){return [...this.members].find(([,id])=>id===key)?.[0]}
  arrive(key:string){
    if(!/^[a-z0-9]{20,48}$/.test(key))return
    const existing=this.find(key)
    if(existing){
      this.online.add(existing)
      return existing
    }
    const ally=partner(this.rules.host)
    const open=[ally,...this.people].find(s=>this.people.includes(s)&&!this.members.has(s))
    if(!open)return
    this.members.set(open,key)
    this.labels.assign(key)
    this.online.add(open)
    return open
  }
  depart(s:Seat,leaving=false){
    if(s===this.rules.host)return
    this.online.delete(s)
    this.swap=undefined
    this.votes.delete(s)
    // Four-seat guests may have switched boards or teams in the lobby.
    // Save that choice across a refresh until the host opens the seat.
    if(leaving||(!this.round&&this.people.length!==4)){
      const member=this.members.get(s)
      if(member)this.labels.forget(member)
      this.members.delete(s)
      this.signals.forget(s,partner(s))
    }
  }
  private start(){
    this.match=new Match({...optionsFor(this.rules,this.rules.host),round:this.round+1})
    this.resigned=undefined
    this.votes.clear()
    this.signals.reset()
    this.swap=undefined
    this.round++
  }
  act(s:Seat,action:Action):Decision{
    if(!this.online.has(s)||!action)return 'unavailable'
    switch(action.type) {
      case 'team':
        if(!this.live||this.round!==action.round||!this.match.bughouse)return 'stale'
        return this.signals.send(s,partner(s),action)?'ok':'stale'
      case 'swap':{
        if(this.round||this.swap||this.people.length!==4||!this.ready||
           this.rules.host===s||action.seat===this.rules.host||s===action.seat||
           !this.online.has(action.seat))return 'unavailable'
        this.swap={from:s,to:action.seat,id:++this.proposal}
        return 'ok'
      }
      case 'accept':case 'decline':{
        const offer=this.swap
        if(this.round||!this.ready||!offer||offer.id!==action.id)return 'stale'
        if(s!==offer.to&&!(action.type==='decline'&&s===offer.from))return 'unavailable'
        if(action.type==='accept'){
          const from=this.members.get(offer.from)!,to=this.members.get(offer.to)!
          this.members.set(offer.from,to)
          this.members.set(offer.to,from)
        }
        this.swap=undefined
        return 'ok'
      }
      case 'seat':{
        if(this.round||s===this.rules.host||!this.people.includes(action.seat)||this.members.has(action.seat))return 'unavailable'
        const key=this.members.get(s)!
        // Sliding into a vacant seat before play keeps the guest's number.
        this.members.delete(s)
        this.online.delete(s)
        this.members.set(action.seat,key)
        this.online.add(action.seat)
        return 'ok'
      }
      case 'release':
        if(s!==this.rules.host||!this.members.has(action.seat)||this.online.has(action.seat))return 'unavailable'
        this.depart(action.seat,true)
        return 'ok'
      case 'start':
        if(s!==this.rules.host||this.round||!this.ready)return 'unavailable'
        this.start()
        return 'ok'
      case 'play':
        return this.play(s,action)
      case 'resign':
        if(!this.round||this.match.outcome||action.round!==this.round)return 'stale'
        this.resigned=s
        this.match.resign(where(s),color(s))
        return 'ok'
      case 'again':
        if(!this.round||!this.match.outcome||action.round!==this.round)return 'stale'
        this.votes.add(s)
        if(this.ready&&this.people.every(who=>this.votes.has(who)))this.start()
        return 'ok'
      default:return 'unavailable'
    }
  }
  private play(s:Seat,action:Extract<Action,{type:'play'}>):Decision {
    const board=where(s)
    if(!this.live||this.round!==action.round||this.match.moves(board).length!==action.ply||
        this.match.positions[board]?.turn!==color(s))return 'stale'
    try {
      const turn=this.match.push(board,action.move)
      if(this.match.bughouse)this.signals.move(s,partner(s),turn.result.captured)
    } catch {return 'illegal'}
    return 'ok'
  }
  bot(board:BoardId,move:Move) {
    const who=seat(board,this.match.positions[board].turn)
    if(this.people.includes(who))return false
    return this.play(who,{type:'play',round:this.round,ply:this.match.moves(board).length,move})==='ok'
  }
  private roster(){
    return this.people.length===4?{guests:this.labels.publicList(this.members)}:{}
  }
  snapshot(you:Seat,offset=0):Frame {
    return {rules:this.rules,round:this.round,...this.roster(),you,online:[...this.online],votes:[...this.votes],
      held:[...this.members.keys()].filter(s=>!this.online.has(s)),
      ...(this.swap?{swap:this.swap}:{}),
      ...(this.round&&this.match.bughouse&&!this.match.outcome?{signals:this.signals.for(you,partner(you))}:{}),
      offset,events:events(this.match,offset),resigned:this.resigned}
  }
  save():Save {
    return {rules:this.rules,round:this.round,...this.roster(),members:[...this.members],events:events(this.match,0),resigned:this.resigned}
  }
  static restore(saved:Save){
    const table=new Table(saved.rules)
    if(!Number.isSafeInteger(saved.round)||saved.round<0)throw new Error('Invalid round')
    table.round=saved.round
    if(saved.round)table.match.options.round=saved.round
    for(const [s,key] of saved.members){
      if(s!==table.rules.host&&table.people.includes(s)&&/^[a-z0-9]{20,48}$/.test(key)){
        table.members.set(s,key)
        table.labels.assign(key,saved.guests?.[s])
      }
    }
    for(const event of saved.events){
      if(!validEntry(event))throw new Error('Invalid record')
      table.match.push(event.board,event.move,event.seed)
    }
    if(saved.resigned&&table.people.includes(saved.resigned)){
      table.resigned=saved.resigned
      table.match.resign(where(saved.resigned),color(saved.resigned))
    }
    return table
  }
}
