import type {DataConnection,Peer} from 'peerjs'
import type {Frame} from '../../work/critic-return/isolated'
import {token} from './invite'

export interface Link {
  send(data:unknown):void
  close():void
  receive:(data:unknown)=>void
  ended:()=>void
}
export type Signal='wifi'|'connecting'|'loading'|'download'|'service'|'cloud'|'tab'|'unreachable'|'missing'|'inuse'|'webRTC'|'route'
type Hooks={linked:(link:Link)=>void,status:(s:Signal)=>void}
type ChannelPacket={from:string,to?:string,type:'ping'|'available'|'hello'|'send'|'bye',data?:unknown,locked?:boolean}
const noop=()=>{}

/** A second tab can stay wholly local. Remote guests each open one data
 * channel to the host. Neither channel carries media tracks or chat. */
export class Transport {
  private id=token()
  private locks?:LockManager
  private release?:()=>void
  private inUse=false
  private localOnly=false
  private bus?:BroadcastChannel
  private local=new Map<string,Link>()
  private remote=new Set<Link>()
  private peer?:Peer
  private hostFrame?:Frame
  private negotiating=new Set<Link>()
  private timer=0
  private retry=0
  private probe=0
  private seen=false
  private closed=false
  private epoch=0
  constructor(private code:string,private host:boolean,private hooks:Hooks){}

  private presence(id:string){return 'chess-ruckus-2-'+this.code+'-'+id}
  start(localOnly=false){
    this.localOnly=localOnly
    try{
      this.bus=new BroadcastChannel('chess-ruckus-2-'+this.code)
    }catch{this.bus=undefined}
    try{this.locks=navigator.locks}catch{ /* Storage can be restricted. */ }
    void this.claim()
  }
  private async claim(){
    this.inUse=false
    this.hooks.status('connecting')
    const locks=this.locks
    if(!this.bus||!locks){this.open();return}
    try{
      // Announce only after acquiring the lock. The browser releases it
      // even when a reloading tab loses its final "bye" broadcast.
      const hold=()=>locks.request(this.presence(this.id),()=>new Promise<void>(release=>{
        if(this.closed){release();return}
        this.release=release
        this.open()
      }))
      // A cloned host tab has the same saved game. Keep it from answering
      // new guests while the original is still authoritative.
      if(this.host)await locks.request(this.presence('host'),{ifAvailable:true},lock=>{
        if(this.closed)return
        if(lock)return hold()
        this.inUse=true
        this.hooks.status('inuse')
      })
      else await hold()
    }catch{if(!this.closed&&!this.release)this.open()}
  }
  private open(){
    // Keep the host lock even in direct mode. A copied tab must never
    // start an independent room with the same saved seats.
    if(this.localOnly){this.hooks.status('wifi');return}
    if(this.bus)this.bus.onmessage=event=>this.handle(event.data)
    if(this.host&&this.bus)this.send('available')
    if(this.host||!this.bus)void this.connect()
    else{
      // A reloading host might not be listening when the first probe went out.
      this.probe=window.setInterval(()=>{if(!this.seen)this.send('ping')},2300)
      this.send('ping')
      this.timer=window.setTimeout(()=>{if(!this.seen)void this.connect()},270)
    }
  }
  private send(type:ChannelPacket['type'],to?:string,data?:unknown){
    this.bus?.postMessage({type,from:this.id,to,data,locked:!!this.release})
  }
  private handle(packet:ChannelPacket){
    if(!packet||this.closed||(packet.to&&packet.to!==this.id))return
    const {from,type}=packet
    if(this.host&&type==='ping'){this.send('available',from);return}
    if(type==='send'){this.local.get(from)?.receive(packet.data);return}
    if(type==='bye'){this.local.get(from)?.close();return}
    if(this.host?type!=='hello':type!=='available'||this.seen)return
    if(this.local.has(from))return
    if(!this.host){
      this.seen=true
      this.stopCloud()
      this.send('hello',from)
      this.hooks.status('tab')
    }
    const watch=new AbortController()
    const link:Link={
      receive:noop,ended:noop,
      send:data=>this.send('send',from,data),
      close:()=>{
        if(this.local.get(from)!==link)return
        this.local.delete(from)
        watch.abort()
        this.send('bye',from)
        link.ended()
      },
    }
    this.local.set(from,link)
    // A hidden or busy peer keeps its lock without having to answer a timer.
    if(packet.locked&&this.locks){
      // Shared observers let all guests react independently to a host exit.
      void this.locks.request(this.presence(from),{mode:'shared',signal:watch.signal},()=>link.close()).catch(noop)
    }
    this.hooks.linked(link)
  }

  private attach(c:DataConnection,peer:Peer,failed?:()=>void){
    // A failed negotiation can end before PeerJS emits open or close.
    // Report that to the dialling guest without disturbing a live room.
    let live=false,ended=false,expiry=0
    const settled=()=>{
      this.negotiating.delete(link)
      if(expiry)window.clearTimeout(expiry)
      expiry=0
    }
    const rtc=c.peerConnection
    const state=()=>{if(rtc.connectionState==='failed')link.close()}
    const link:Link={
      receive:noop,ended:noop,
      send:data=>{
        if(!live||!c.open){link.close();return}
        try{void Promise.resolve(c.send(this.hostFrame?this.hostFrame.clone(data):data)).catch(()=>link.close())}catch{link.close()}
      },
      close:()=>{
        if(ended)return
        ended=true
        settled()
        rtc?.removeEventListener('connectionstatechange',state)
        const opened=this.remote.delete(link)
        live=false
        c.close()
        if(opened)link.ended()
        else if(!this.closed&&this.peer===peer&&!this.seen)failed?.()
      },
    }
    if(this.hostFrame){
      // Unfinished handshakes can hold a browser document even if the
      // channel never opens. Let only this attempt expire.
      this.negotiating.add(link)
      expiry=window.setTimeout(()=>link.close(),30000)
    }
    rtc?.addEventListener('connectionstatechange',state)
    c.on('error',()=>link.close())
    c.on('close',()=>link.close())
    c.on('data',d=>{if(live)link.receive(d)})
    c.on('open',()=>{
      settled()
      if(ended||this.closed||this.peer!==peer||(!this.host&&this.seen)){c.close();return}
      this.seen=true
      live=true
      this.remote.add(link)
      if(!this.host){
        window.clearTimeout(this.timer)
        this.hooks.status('cloud')
      }
      this.hooks.linked(link)
    })
  }

  private stopCloud(){
    window.clearTimeout(this.timer)
    window.clearTimeout(this.retry)
    this.epoch++
    const peer=this.peer
    this.peer=undefined
    for(const link of this.negotiating)link.close()
    try{peer?.destroy()}finally{
      this.hostFrame?.dispose()
      this.hostFrame=undefined
    }
  }
  private async connect(){
    const current=++this.epoch
    if(typeof RTCPeerConnection==='undefined'){this.hooks.status('webRTC');return}
    const fail=(issue:Signal)=>{
      if(this.closed||this.epoch!==current)return
      if(!this.host&&this.seen)return
      window.clearTimeout(this.timer)
      if(this.host&&issue!=='inuse'&&issue!=='webRTC'&&issue!=='download'){
        window.clearTimeout(this.retry)
        this.retry=window.setTimeout(()=>this.reconnect(),6500)
      }
      this.hooks.status(issue)
    }
    // Downloading the optional player, registering with the service and
    // finding a path to the host can each take a while on a cold visit.
    let failure:Signal='download'
    const wait=(phase:Signal,issue:Signal,ms=20000)=>{
      failure=issue
      window.clearTimeout(this.timer)
      this.timer=window.setTimeout(()=>fail(issue),ms)
      this.hooks.status(phase)
    }
    wait('loading','download',60000)
    try{
      const frame=this.host&&location.protocol!=='file:'
        ?await import('../../work/critic-return/isolated').then(m=>m.load()).catch(()=>undefined)
        :undefined
      if(this.closed||this.epoch!==current){frame?.dispose();return}
      this.hostFrame=frame
      const {Peer}=frame?.peer??await import('peerjs')
      if(this.closed||this.epoch!==current)return
      wait('service','unreachable')
      const destination='chess-ruckus-v2-'+this.code.toLowerCase()
      const peer=this.peer=new Peer(this.host?destination:'cr-guest-'+token(),{secure:true,debug:0})
      peer.on('open',()=>{
        if(peer!==this.peer)return
        window.clearTimeout(this.retry)
        if(this.host){
          window.clearTimeout(this.timer)
          this.hooks.status('cloud')
        }else if(!this.seen){
          wait('connecting','route')
          this.attach(peer.connect(destination,{serialization:'binary',reliable:true}),peer,()=>fail('route'))
        }
      })
      peer.on('connection',c=>{
        if(this.host&&peer===this.peer)this.attach(c,peer)
        else c.close()
      })
      peer.on('call',c=>c.close())
      peer.on('disconnected',()=>fail('unreachable'))
      peer.on('error',e=>{
        if(e.type==='peer-unavailable')fail('missing')
        else if(e.type==='unavailable-id')fail('inuse')
        else if(e.type==='browser-incompatible')fail('webRTC')
        else if(!this.host||peer.disconnected||peer.destroyed)fail('unreachable')
      })
    }catch{fail(failure)}
  }
  reconnect(){
    if(this.closed)return
    if(this.inUse){void this.claim();return}
    if(this.localOnly)return
    if(this.bus&&!this.bus.onmessage)return
    if(this.host&&this.peer&&!this.peer.destroyed){
      // Existing data channels can survive a signaling outage.
      if(this.peer.disconnected){
        try{this.peer.reconnect();return}catch{ /* replace a failed peer */ }
      }else if(this.peer.open){this.hooks.status('cloud');return}
    }
    this.stopCloud()
    this.seen=false
    this.hooks.status('connecting')
    if(this.host||!this.bus)void this.connect()
    else{
      this.send('ping')
      this.timer=window.setTimeout(()=>{if(!this.seen)void this.connect()},270)
    }
  }
  close(){
    if(this.closed)return
    this.closed=true
    window.clearInterval(this.probe)
    for(const link of [...this.local.values(),...this.remote])link.close()
    this.stopCloud()
    this.bus?.close()
    this.release?.()
    this.bus=undefined
  }
}
