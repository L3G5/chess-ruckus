import type {Link} from '../../src/online/transport'
import {readCode,token} from '../../src/online/invite'
import {parse,pack,unpack} from './clipboard'
export {DIRECT_LIMIT,directInvitation,readDirect} from './clipboard'

export type DirectReason='invalid'|'wrongKind'|'mismatch'|'busy'|'duplicate'|'cancelled'|'webRTC'|'format'|'timeout'|'route'
export type DirectResult={ok:true,text:string}|{ok:false,reason:DirectReason}
type Hooks={linked:(link:Link)=>void,failed:(reason:DirectReason)=>void}
type Step='offer'|'answer'|'finish'
const label='chess-ruckus-1'
const failure=(reason:DirectReason):DirectResult=>({ok:false,reason})

/** One manual exchange per guest. Keep it alive until its Link closes. */
export class Direct {
  private pc?:RTCPeerConnection
  private channel?:RTCDataChannel
  private id=''
  private offered=false
  private done=false
  private link?:Link
  private timer=0
  private cancel?:(result:DirectResult)=>void

  constructor(private code:string,private hooks:Hooks){}
  offer(){return this.exchange('offer')}
  answer(input:string){return this.exchange('answer',input)}
  finish(input:string){return this.exchange('finish',input)}
  close=()=>this.stop('cancelled')

  private stop(reason:DirectReason){
    if(this.done)return
    this.done=true
    window.removeEventListener('pagehide',this.close)
    window.clearTimeout(this.timer)
    this.cancel?.(failure(reason))
    this.pc?.close()
    const link=this.link
    this.link=undefined
    this.channel=undefined
    this.pc=undefined
    if(link)link.ended()
    else if(!this.cancel&&reason!=='cancelled')this.hooks.failed(reason)
  }
  private expire(ms:number){
    window.clearTimeout(this.timer)
    this.timer=window.setTimeout(()=>this.stop('timeout'),ms)
  }

  private async exchange(step:Step,input=''):Promise<DirectResult>{
    if(this.done)return failure('cancelled')
    if(this.cancel)return failure('busy')
    if(step==='finish'){
      if(!this.pc)return failure('wrongKind')
      if(!this.offered)return failure('duplicate')
    }else if(this.pc)return failure('duplicate')
    if(readCode(this.code)!==this.code)return failure('invalid')
    const packet=step==='offer'?undefined:parse(input)
    if(step!=='offer'&&!packet)return failure('invalid')
    if(packet){
      if(packet.kind!==(step==='answer'?'offer':'answer'))return failure('wrongKind')
      if(packet.code!==this.code||step==='finish'&&packet.id!==this.id)return failure('mismatch')
      if(packet.zipped&&typeof DecompressionStream==='undefined')return failure('format')
    }

    // Some WebRTC promises never settle if the document or connection closes.
    const cancelled=new Promise<DirectResult>(resolve=>{this.cancel=resolve})
    window.addEventListener('pagehide',this.close)
    this.expire(15_000)
    const run=async():Promise<DirectResult>=>{
      let remote=''
      if(packet)try{remote=await unpack(packet)}catch{return failure('invalid')}
      if(this.done)return failure('cancelled')
      if(!this.pc){
        try{this.pc=this.connect()}catch{return failure('webRTC')}
        this.id=packet?.id??token()
      }
      const pc=this.pc
      if(step==='offer')this.attach(pc.createDataChannel(label))
      else{
        try{await pc.setRemoteDescription({type:packet!.kind,sdp:remote})}
        catch{return failure('invalid')}
        if(step==='finish')return {ok:true,text:''}
      }
      await pc.setLocalDescription(step==='offer'?await pc.createOffer():await pc.createAnswer())
      // Each clipboard message must include all candidates. No trickling.
      if(pc.iceGatheringState!=='complete')await new Promise<void>(resolve=>{
        pc.onicegatheringstatechange=()=>{
          if(pc.iceGatheringState==='complete'){
            pc.onicegatheringstatechange=null
            resolve()
          }
        }
      })
      // A raw offer may come from a browser without decompression support.
      return {ok:true,text:await pack(step,this.code,this.id,pc.localDescription!.sdp,packet?.zipped)}
    }
    const result=await Promise.race([cancelled,run()]).catch(()=>failure('route'))
    this.cancel=undefined
    if(this.done)return result.ok?failure('cancelled'):result
    if(!result.ok){
      if(step==='finish'&&result.reason==='invalid')this.expire(180_000)
      else this.close()
    }else{
      this.offered=step==='offer'
      if(!this.link)this.expire(step==='finish'?30_000:180_000)
    }
    return result
  }

  private connect(){
    const pc=new RTCPeerConnection({iceServers:[]})
    pc.ondatachannel=event=>this.attach(event.channel)
    pc.onconnectionstatechange=pc.oniceconnectionstatechange=()=>{
      if(pc.connectionState==='failed'||pc.iceConnectionState==='failed')this.stop('route')
    }
    return pc
  }
  private attach(ch:RTCDataChannel){
    if(this.done||this.channel||ch.label!==label){ch.close();return}
    this.channel=ch
    const fail=()=>this.stop('route')
    ch.onclose=ch.onerror=fail
    const open=()=>{
      if(this.link||this.done||ch.readyState!=='open')return
      window.clearTimeout(this.timer)
      this.link={
        receive:()=>{},ended:()=>{},close:this.close,
        send:data=>{
          if(this.done)return
          if(ch.readyState!=='open'){fail();return}
          try{ch.send(JSON.stringify(data))}catch{fail()}
        },
      }
      this.hooks.linked(this.link)
    }
    ch.onopen=open
    ch.onmessage=event=>{
      let message:unknown
      try{message=JSON.parse(event.data)}catch{fail();return}
      open()
      this.link?.receive(message)
    }
    if(ch.readyState==='open')open()
  }
}
