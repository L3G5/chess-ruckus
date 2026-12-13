import {createServer} from 'vite'
import {experiment} from './proposal.mjs'
import {browser} from '../qa/browser.mjs'
import assert from 'node:assert/strict'

const start=Date.now(), log=(...args)=>console.log(((Date.now()-start)*.001).toFixed(1),...args)
const env=process.env
// Two independent profiles use the normal signaling path. Inspect only
// transitions, timings and public chess state, with no connection details.
const server=await createServer({plugins:[experiment(!!env.ASK)],cacheDir:'work/ru-return/vite',server:{host:'127.0.0.1',port:5590,hmr:false,watch:null},logLevel:'error'})
await server.listen()
const base=server.resolvedUrls.local[0]+'test.html'
const runner=await browser(['--disable-background-timer-throttling','--disable-renderer-backgrounding'])
const pw=await import(env.RUCKUS_DRIVER||'playwright')
const other=env.FIREFOX?await pw.firefox.launch({executablePath:env.FIREFOX}):runner
const reversed=!!env.REVERSE
const open=async(isHost)=>{
  const b=isHost!==reversed?runner:other
  const side=(isHost?'Host':'Guest')+' '+b.browserType().name()
  const p=await b.newPage()
  p.on('console',msg=>{if(msg.text().startsWith('test '))log(side,msg.text().slice(5))})
  p.on('pageerror',e=>log(side,e.name))
  await p.route(base,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Chess</title>'}))
  await p.addInitScript(pool=>{
    let number=0
    const trace=(...a)=>console.log('test',...a)
    const RTC=window.RTCPeerConnection
    window.RTCPeerConnection=class extends RTC{
      constructor(...args){
        super(...(pool?[{...args[0],iceCandidatePoolSize:pool}]:args))
        const n=++number
        trace(n,'new')
        this.addEventListener('icecandidate',e=>{if(e.candidate)trace(n,'path',e.candidate.type,e.candidate.protocol)})
        for(const name of ['iceConnectionState','connectionState','iceGatheringState']){
          this.addEventListener(name.toLowerCase()+'change',()=>trace(n,name,this[name]))
        }
      }
    }
    window.addEventListener('pagehide',e=>{if(!e.persisted)window.room?.close(false)})
  },isHost?Number(env.POOL||0):0)
  await p.goto(base) // Same document and local modules after a reload.
  return p
}

async function launch(p,code,restore=false){
  await p.evaluate(async ({code,restore})=>{
    const {Room}=await import('/src/online/room.ts')
    const room=window.room=restore?Room.restore(code):code?Room.join(code):Room.host({players:'online',variant:'standard',side:'w',index:518,level:'casual'})
    let last=''
    room.changed=()=>{
      const line=[room.signal,room.problem,room.frame?.round,room.frame?.online.length,room.record?.turns.length].join(' ')
      if(last!==line)console.log('test',last=line)
    }
    room.start()
  },{code,restore})
}
const ticks=Number(env.RELOADS||2)
const limit=Number(env.LIMIT||36000)
const wait=(p,fn,arg)=>p.waitForFunction(fn,arg,{timeout:limit})
let host,guest
try{
  host=await open(true)
  guest=await open(false)
  await launch(host)
  await wait(host,()=>room.signal==='cloud')
  const code=await host.evaluate(()=>room.code)
  await launch(guest,code)
  await wait(host,()=>room.complete)
  await host.evaluate(()=>room.act({type:'start'}))
  await wait(guest,()=>room.complete&&room.playing)
  await host.evaluate(()=>room.act({type:'play',round:1,ply:0,move:{from:12,to:28}}))
  await wait(guest,()=>room.record?.turns.length===1)
  const snapshot=p=>p.evaluate(()=>room.record?.turns.map(t=>[t.board,t.result.san,t.seed]))
  const record=await snapshot(host)
  for(let i=1;i<=ticks;++i){
    log('reload',i)
    await guest.reload()
    await wait(host,()=>!room.complete)
    if(env.HOST_RESET){
      log('host reset',env.HOST_RESET)
      if(env.HOST_RESET==='pipe')await host.evaluate(()=>room.close(false))
      else await host.reload()
      await launch(host,code,true)
      await wait(host,()=>room.signal==='cloud'||room.signal==='inuse')
      if(await host.evaluate(()=>room.signal==='inuse')){
        await host.evaluate(()=>room.reconnect())
        await wait(host,()=>room.signal==='cloud')
      }
    }
    await launch(guest,code)
    await wait(guest,()=>room.complete&&room.playing&&room.record?.turns.length===1)
    assert.equal(await guest.evaluate(()=>room.frame.you),'Ab')
    assert.deepEqual(await snapshot(guest),record)
    await wait(host,()=>room.complete)
  }
  await guest.evaluate(()=>room.act({type:'play',round:1,ply:1,move:{from:52,to:36}}))
  await wait(host,()=>room.record?.turns.length===2)
  await wait(guest,()=>room.record?.turns.length===2)
  assert.deepEqual(await snapshot(host),await snapshot(guest))
  log('Passed',ticks,'guest returns and 1. e4 e5')
}finally{
  for(const p of [host,guest])if(p)await p.evaluate(()=>window.room?.close()).catch(()=>{})
  if(runner!==other)await other.close()
  await runner.close()
  await server.close()
}
