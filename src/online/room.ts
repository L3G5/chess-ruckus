import {createBot,legalMoves,type Bot,type Position} from '../../work/chess'
import {Match,otherBoard,type BoardId} from '../game/match'
import type {GameOptions} from '../game/options'
import {newCode,roomMemory,token} from './invite'
import {Table,optionsFor,rulesFor,validRules,humans,where,color,validEntry,type Frame,
  type Seat,type Decision,type Action,type Save} from './table'
import { validGuestList } from '../../work/room-seats/guests'
import { validSignals } from './signals'
import {Transport,type Signal,type Link} from './transport'
import {Nearby} from './nearby'

type Participant={link:Link,key:string,round:number,sent:number,last:number}
type Packet=
  |{kind:'join',code:string,key:string}
  |{kind:'do',serial:number,action:Action}
  |{kind:'frame',frame:Frame,serial?:number,decision?:Decision}
  |{kind:'denied',reason:'full'|'duplicate'|'closed'}
  |{kind:'ping'|'pong'|'leave'}
export type Problem=Exclude<Decision,'ok'>|'closed'|'full'|'duplicate'|'invalid'|'lost'
type Task={at:Position,bot:Bot,timer:number}
type Hook=()=>void

/** A room never has a reference to Session, a painted board or local files.
 * The host keeps the official match. Guests check the ordered deltas against
 * their own rules engine before notifying the UI. */
export class Room {
  private table?:Table
  private guests=new Map<Link,Participant>()
  private uplink?:Link
  private key=''
  private pipe:Transport
  readonly nearby:Nearby
  private closed=false
  private switching=false
  private timer=0
  private reconnectAt=0
  private serial=0
  private jobs:[Task?,Task?]=[]
  private last=0
  private sentAt=0
  private retry=0
  pending=0
  signal:Signal='connecting'
  problem?:Problem
  frame?:Frame
  record?:Match
  changed:Hook=()=>{}

  private constructor(readonly code:string,table?:Table,public wifiOnly=false){
    this.table=table
    this.nearby=new Nearby(code,!!table,link=>table?this.accept(link):this.identify(link),()=>{
      if(!this.closed)this.changed()
    })
    if(!table){
      this.key=roomMemory(code,'guest')||token()
      roomMemory(code,'guest',this.key)
    }
    this.pipe=this.transport()
  }
  private transport(){
    const table=this.table
    return new Transport(this.code,!!table,{
      linked:link=>table?this.accept(link):this.identify(link),
      status:s=>{
        if(this.closed)return
        this.signal=s
        if(!table&&!this.uplink&&!this.problemLost){
          // A returning tab has no frame until the host sends the record.
          // Give a failed guest connection one fresh route even then.
          if(s==='route')this.autoRetry(this.playing?3:1)
          else if(s==='unreachable')this.autoRetry(this.playing?3:2)
          else if(this.playing&&(s==='missing'||s==='inuse'))this.autoRetry()
          else if(s==='connecting'&&this.reconnectAt){
            // Registration succeeded just after the timeout. Keep the
            // working connection for the whole negotiation with the host.
            window.clearTimeout(this.reconnectAt)
            this.reconnectAt=0
          }
        }
        if(table&&s==='cloud'&&this.problem==='lost')this.problem=undefined
        this.changed()
      },
    })
  }
  static host(options:GameOptions,wifi=false){return new Room(newCode(),new Table(rulesFor(options)),wifi)}
  static join(code:string,wifi=false){return new Room(code,undefined,wifi)}
  static restore(code:string){
    const data=roomMemory(code,'host')
    if(data)try{return new Room(code,Table.restore(JSON.parse(data) as Save),!!roomMemory(code,'wifiHost'))}catch{roomMemory(code,'host',null)}
  }
  start(){
    if(this.table)this.broadcast()
    this.timer=window.setInterval(()=>this.pulse(),6500)
    roomMemory(this.code,this.host?'wifiHost':'wifiGuest',this.wifiOnly?'1':null)
    this.pipe.start(this.wifiOnly)
  }
  pair(invitation=''){
    if(this.closed||this.complete||this.signal==='inuse'||this.problem==='closed'||this.host&&this.signal==='connecting')return
    if(!this.host){
      if(this.connected||this.uplink)return
      if(!this.wifiOnly){
        window.clearTimeout(this.reconnectAt)
        this.reconnectAt=0
        this.pipe.close()
        this.switching=true
        this.wifiOnly=true
        this.signal='wifi'
      }
      this.problem=undefined
    }
    this.nearby.open(invitation)
  }
  stopPairing(){
    this.nearby.reset()
    if(this.switching){
      this.wifiOnly=this.switching=false
      this.pipe=this.transport()
      this.pipe.start()
    }
    this.changed()
  }
  get host(){return !!this.table}
  get retrying(){return !!this.reconnectAt}
  get connected(){return this.host||!!this.uplink&&!this.problemLost}
  get problemLost(){return this.problem==='closed'||this.problem==='lost'||this.problem==='invalid'||
    this.problem==='full'||this.problem==='duplicate'}
  get complete(){
    const f=this.frame
    return !!f&&this.connected&&humans(f.rules).every(w=>f.online.includes(w))
  }
  get playing(){return !!this.frame?.round}
  get blocked(){return !this.complete||!!this.pending}
  get mayRestore(){
    // A tab can run out of space after a successful save. Only suggest
    // a refresh when the browser still holds the current position.
    return this.table?roomMemory(this.code,'host')===JSON.stringify(this.table.save()):
      roomMemory(this.code,'guest')===this.key
  }

  private accept(link:Link){
    const t=this.table!
    const timeout=window.setTimeout(()=>{if(!this.guests.has(link))link.close()},12000)
    link.ended=()=>{
      window.clearTimeout(timeout)
      const p=this.guests.get(link)
      if(!p||this.closed)return
      this.guests.delete(link)
      const s=t.find(p.key)
      if(s)t.depart(s)
      this.broadcast()
    }
    link.receive=(value)=>{
      const message=value as Packet
      if(!message||this.closed)return
      const p=this.guests.get(link)
      if(!p){
        if(message.kind!=='join'||message.code!==this.code||typeof message.key!=='string'){link.close();return}
        const old=t.find(message.key)
        const duplicate=old&&t.online.has(old)
        const seat=!duplicate&&t.arrive(message.key)
        if(!seat){
          link.send({kind:'denied',reason:duplicate?'duplicate':'full'})
          window.setTimeout(()=>link.close(),450)
          return
        }
        window.clearTimeout(timeout)
        this.guests.set(link,{link,key:message.key,sent:0,round:0,last:Date.now()})
        this.broadcast()
        return
      }
      p.last=Date.now()
      const who=t.find(p.key)
      if(!who)return
      if(message.kind==='leave'){
        this.guests.delete(link)
        t.depart(who,true)
        link.close()
        this.broadcast()
      }else if(message.kind==='do'){
        const decision=t.act(who,message.action)
        this.broadcast(p,message.serial,decision)
      }
    }
  }

  private identify(link:Link){
    if(this.closed||this.uplink){link.close();return}
    this.uplink=link
    if(this.switching){
      this.switching=false
      roomMemory(this.code,'wifiGuest','1')
    }
    window.clearTimeout(this.reconnectAt)
    this.reconnectAt=0
    this.last=Date.now()
    link.ended=()=>{
      if(this.closed||link!==this.uplink)return
      this.uplink=undefined
      this.pending=0
      if(this.problemLost)return
      this.problem='lost'
      this.autoRetry()
      this.changed()
    }
    link.receive=(value)=>{
      if(this.closed||link!==this.uplink)return
      const msg=value as Packet
      if(!msg)return
      this.last=Date.now()
      if(msg.kind==='ping'){link.send({kind:'pong'});return}
      if(msg.kind==='denied'){
        this.problem=msg.reason==='duplicate'?'duplicate':msg.reason==='full'?'full':'closed'
        this.pending=0
        this.changed()
        link.close()
        return
      }
      if(msg.kind!=='frame')return
      try{this.update(msg.frame)}catch{
        this.problem='invalid'
        this.pending=0
        link.close()
        this.changed()
        return
      }
      this.retry=0
      this.problem=undefined
      if(msg.serial&&msg.serial===this.pending){
        if(msg.decision&&msg.decision!=='ok')this.problem=msg.decision
        this.pending=0
      }
      this.changed()
    }
    link.send({kind:'join',key:this.key,code:this.code})
  }

  private update(f:Frame){
    if(!validRules(f.rules)||!Number.isSafeInteger(f.round)||f.round<0||
      !Array.isArray(f.events)||!Array.isArray(f.held)||!Array.isArray(f.online)||!Array.isArray(f.votes))
      throw new Error('Invalid state')
    const people=humans(f.rules)
    if(!people.includes(f.you)||!f.online.includes(f.you)||f.you===f.rules.host||
      ![...f.online,...f.held,...f.votes].every(who=>people.includes(who)))throw new Error('Invalid seat')
    if(!validGuestList(f.guests,f.rules.host,[...f.online,...f.held]))throw new Error('Invalid guest list')
    if(f.swap&&(f.round||people.length!==4||!Number.isSafeInteger(f.swap.id)||f.swap.from===f.swap.to||
       ![f.swap.from,f.swap.to].every(s=>s!==f.rules.host&&people.includes(s))))throw new Error('Invalid seat change')
    if(f.signals!==undefined&&(f.rules.variant!=='bughouse'||!validSignals(f.signals)))throw new Error('Invalid request')
    let match=this.record
    if(f.offset===0){
      match=new Match({...optionsFor(f.rules,f.you),round:f.round})
    }else if(!match||f.offset!==match.turns.length||f.round!==this.frame?.round||f.you!==this.frame?.you){
      throw new Error('Missing moves')
    }
    for(const e of f.events){
      if(!validEntry(e))throw new Error('Invalid ply')
      match.push(e.board,e.move,e.seed)
    }
    if(f.resigned){
      if(!people.includes(f.resigned))throw new Error('Invalid result')
      match.resign(where(f.resigned),color(f.resigned))
    }
    this.record=match
    this.frame=f
  }

  private broadcast(reply?:Participant,serial?:number,decision?:Decision){
    const t=this.table!
    if(this.closed)return
    this.record=t.match
    this.frame=t.snapshot(t.rules.host,t.match.turns.length)
    if(this.complete&&this.nearby.active)this.nearby.reset()
    for(const p of this.guests.values()){
      const who=t.find(p.key)
      if(!who)continue
      const frame=t.snapshot(who,t.round===p.round?p.sent:0)
      p.round=t.round
      p.sent=t.match.turns.length
      p.link.send(p===reply?{kind:'frame',frame,serial,decision}:{kind:'frame',frame})
    }
    roomMemory(this.code,'host',JSON.stringify(t.save()))
    this.bots()
    this.changed()
  }

  private bots(){
    const t=this.table!
    for(const board of [0,1] as const){
      const position=t.match.positions[board],job=this.jobs[board]
      if(t.live&&position&&!t.match.human(board,position.turn)){
        if(job?.at===position)continue
        this.cancelBot(board)
        const bot=createBot(),began=Date.now()
        const next=this.jobs[board]={at:position,bot,timer:0}
        void bot.choose(position,t.rules.level,{partner:t.match.positions[otherBoard(board)]})
          .catch(()=>legalMoves(position)[0]).then(move=>{
            if(!move||this.closed||this.jobs[board]!==next)return
            next.timer=window.setTimeout(()=>{
              if(this.closed||this.jobs[board]!==next||!t.live)return
              this.cancelBot(board)
              if(t.bot(board,move))this.broadcast()
              else this.bots()
            },Math.max(0,1150-(Date.now()-began)))
          })
      }else this.cancelBot(board)
    }
  }

  private cancelBot(board:BoardId){
    const job=this.jobs[board]
    if(job){this.jobs[board]=undefined;window.clearTimeout(job.timer);job.bot.dispose()}
  }
  act(action:Action){
    // A partner cue can travel alongside a move. It must never reserve a
    // turn, clear a move confirmation or dull either board while in flight.
    if(action.type==='team'){
      if(this.closed||!this.complete||!this.frame?.signals)return
      if(this.table){
        if(this.table.act(this.table.rules.host,action)==='ok')this.broadcast()
      }else this.uplink?.send({kind:'do',action,serial:0})
      return
    }
    if(this.closed||this.pending||!this.table&&!this.uplink||this.problem==='closed')return
    this.problem=undefined
    if(this.table){
      const outcome=this.table.act(this.table.rules.host,action)
      if(outcome!=='ok')this.problem=outcome
      this.broadcast()
    }else if(this.uplink){
      this.sentAt=Date.now()
      this.pending=++this.serial
      this.uplink.send({kind:'do',action,serial:this.pending})
      this.changed()
    }
  }
  private pulse(){
    if(this.closed)return
    const now=Date.now()
    for(const p of this.guests.values()){
      if(now-p.last>95000)p.link.close()
      else p.link.send({kind:'ping'})
    }
    if(this.uplink&&(now-this.last>95000||this.pending&&now-this.sentAt>18000))this.uplink.close()
  }
  private autoRetry(limit=3){
    if(this.host||this.wifiOnly||this.reconnectAt||this.retry>=limit)return
    this.reconnectAt=window.setTimeout(()=>this.reconnect(),1500*++this.retry)
  }
  reconnect(fresh=false){
    if(this.closed)return
    window.clearTimeout(this.reconnectAt)
    this.reconnectAt=0
    if(!this.host&&fresh){
      this.key=token()
      roomMemory(this.code,'guest',this.key)
    }
    const link=this.uplink
    this.uplink=undefined
    link?.close()
    this.pending=0
    this.problem=undefined
    if(this.wifiOnly&&!this.host)this.pair()
    else this.pipe.reconnect()
  }
  close(forget=true){
    if(this.closed)return
    this.closed=true
    window.clearInterval(this.timer)
    window.clearTimeout(this.reconnectAt)
    this.cancelBot(0)
    this.cancelBot(1)
    if(forget){
      for(const p of this.guests.values())p.link.send({kind:'denied',reason:'closed'})
      this.uplink?.send({kind:'leave'})
      roomMemory(this.code,this.host?'host':'guest',null)
      roomMemory(this.code,this.host?'wifiHost':'wifiGuest',null)
      window.setTimeout(()=>{this.pipe.close();this.nearby.close()},180)
    }else {
      this.pipe.close()
      this.nearby.close()
    }
  }
}
