import {Direct, readDirect, directInvitation, DIRECT_LIMIT} from './index.ts'
import {pack, parse} from './clipboard.ts'
import {setImmediate as tick} from 'node:timers/promises'
function expect(value,why){if(!value)throw Error(why)}
const timers=new Map()
let sequence=0
globalThis.window=Object.assign(new EventTarget(),{
  setTimeout(fn,delay){const id=++sequence;timers.set(id,{fn,delay});return id},
  clearTimeout(id){timers.delete(id)},
})
function expire(delay) {
  expect(timers.size===1,'one expiry')
  const [item]=timers.values()
  expect(item.delay===delay,'expected deadline')
  item.fn()
}
const code='ABCDEFGHJKLMNPQ'
const fakeSdp='v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n'
let mode='ready',rtc,opens=0,ends=0,failed=[],received,link
class LocalRTC {
  constructor(options){
    expect(Object.keys(options).length===1&&options.iceServers?.length===0,'servers')
    this.iceGatheringState='new'
    this.closed=0
    rtc=this
  }
  createDataChannel(label){
    return this.channel={label,readyState:'connecting',send:data=>{this.outbound=data},close(){this.readyState='closed'}}
  }
  async setRemoteDescription(desc){
    if(mode==='invalid')throw Error()
    if(mode==='stalled')await new Promise(()=>{})
    this.remoteDescription=desc
  }
  async createOffer(){return {type:'offer',sdp:fakeSdp}}
  async createAnswer(){return {type:'answer',sdp:fakeSdp}}
  async setLocalDescription(desc){
    this.localDescription=desc
    this.iceGatheringState=mode==='stalled'?'gathering':'complete'
  }
  close(){this.closed++}
}
function make(){
  failed=[]
  received=undefined
  return new Direct(code,{
    linked:l=>{
      link=l
      opens++
      link.receive=message=>{received=message}
      link.ended=()=>ends++
      link.send({kind:'first'})
    },
    failed:reason=>failed.push(reason)
  })
}
expect((await make().offer()).reason==='webRTC','unsupported')
globalThis.RTCPeerConnection=LocalRTC
mode='stalled'
let peer=make()
let attempt=peer.offer()
expect((await peer.offer()).reason==='busy','busy')
await tick()
expect(rtc.iceGatheringState==='gathering','waits for completion')
expire(15000)
expect((await attempt).reason==='timeout'&&!failed.length,'early timeout')
expect(rtc.closed===1&&!timers.size,'expiry teardown')
peer=make()
attempt=peer.offer()
await tick()
window.dispatchEvent(new Event('pagehide'))
expect((await attempt).reason==='cancelled'&&!failed.length&&!timers.size&&rtc.closed===1,'pagehide')
peer=make()
mode='ready'
let result=await peer.offer()
expect(result.ok,'host generation')
const request=result.text
const info=parse(request)
expect(info.zipped,'native compression')
const url=directInvitation('http://localhost/?opt=1#placeholder',request,'ru')
expect(readDirect(url)?.kind==='offer'&&readDirect(request)?.code===code&&!readDirect(request.slice(0,-1)),'read')
expect(readDirect(' '.repeat(DIRECT_LIMIT)+request)===undefined,'bound')
expect(!readDirect(url+url),'double paste')
expect((await peer.finish(request)).reason==='wrongKind','wrong step')
expect((await peer.finish(request+'b')).reason==='invalid','copy error')
const stale=await pack('answer',code,(info.id.startsWith('1')?'0':'1')+info.id.slice(1),fakeSdp)
expect((await peer.finish(stale)).reason==='mismatch','stale reply')
const response=await pack('answer',code,info.id,fakeSdp)
mode='invalid'
expect((await peer.finish(response)).reason==='invalid','browser reject')
mode='ready'
expect((await peer.finish(response)).ok,'corrected reply')
expect((await peer.finish(response)).reason==='duplicate','one reply')
expect(opens===0,'no premature link')
rtc.channel.readyState='open'
rtc.channel.onopen()
rtc.channel.onopen()
expect(opens===1&&JSON.parse(rtc.outbound).kind==='first'&&!timers.size,'ready exactly once')
rtc.channel.onmessage({data:JSON.stringify({kind:'reply'})})
expect(received.kind==='reply','message')
rtc.channel.onclose()
rtc.channel.onerror()
link.close()
peer.close()
expect(ends===1&&!failed.length&&rtc.closed===1,'single close')
peer=make()
expect((await peer.offer()).ok,'offer')
expire(180000)
expect(failed.join()==='timeout'&&rtc.closed===1,'offer expires')
peer=make()
result=await peer.offer()
expect((await peer.finish(await pack('answer',code,parse(result.text).id,fakeSdp))).ok,'fresh')
expire(30000)
expect(failed.join()==='timeout'&&rtc.closed===1,'open expires')
peer=make()
mode='stalled'
attempt=peer.answer(request)
peer.close()
expect((await attempt).reason==='cancelled'&&!timers.size,'cancel decoding')
const decompress=globalThis.DecompressionStream
globalThis.DecompressionStream=undefined
peer=make()
expect((await peer.answer(request)).reason==='format','unsupported deflate')
const uncompressed=await pack('offer',code,info.id,fakeSdp)
expect(!parse(uncompressed).zipped,'raw fallback')
globalThis.DecompressionStream=decompress
mode='ready'
const answer=await peer.answer(uncompressed)
expect(answer.ok&&!parse(answer.text).zipped,'raw reply')
const channel=rtc.createDataChannel('chess-ruckus-1')
channel.readyState='open'
rtc.ondatachannel({channel})
channel.onopen()
expect(opens===2,'remote channel already open')
const next=rtc.createDataChannel('chess-ruckus-1')
rtc.ondatachannel({channel:next})
expect(next.readyState==='closed','duplicate channel')
window.dispatchEvent(new Event('pagehide'))
expect(ends===2&&!timers.size&&rtc.closed===1,'page close')
// Keep DOM and WebRTC shims isolated from other tests.
const {Nearby}=await import('../../src/online/nearby.ts')
let hooked=0
const table=new Nearby(code,true,()=>{hooked++},()=>{})
mode='stalled'
const pending=table.submit('')
table.reset()
mode='ready'
await table.submit('')
await pending
expect(table.step==='offer'&&table.output&&!table.input,'old attempt ignored')
const initial=table.output
for(const [bad,reason] of [[response,'mismatch'],[request,'wrongKind'],['123','invalid']]){
  await table.submit(bad)
  expect(table.step==='offer'&&table.output===initial&&table.message===reason&&!table.input,'offer remains reusable')
}
await table.submit(await pack('answer',code,parse(initial).id,fakeSdp))
expect(table.step==='connecting'&&!table.output,'one time')
rtc.channel.readyState='open'
rtc.channel.onopen()
expect(hooked===1&&!table.active&&!timers.size,'host back in lobby')
const guest=new Nearby(code,false,()=>{hooked++},()=>{})
guest.open()
expect(guest.step==='paste','paste on return')
await guest.submit(response)
expect(guest.step==='paste'&&guest.message==='wrongKind','guest needs offer')
await guest.submit(request)
expect(guest.step==='answer'&&guest.output,'reply generated')
expire(180000)
expect(guest.step==='failed'&&guest.message==='timeout'&&!guest.output,'remove expired reply')
table.close()
guest.close()
expect(!timers.size,'no timers')
console.log('lifecycle and clipboard checks passed')
