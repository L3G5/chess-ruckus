// Drive the local application with a delayed optional module. Browser time
// advances by hand. No external setup, connection, or real room is needed.
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import assert from 'node:assert/strict'
const server=await createServer({
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},
  cacheDir:'work/ru-loading/.cache/vite-delay',logLevel:'error',
  optimizeDeps:{exclude:['peerjs']},
  plugins:[{name:'delayed-room-player',enforce:'pre',
    resolveId(id){if(id==='peerjs')return '\0delayed-player'},
    load(id){
      if(id!=='\0delayed-player')return
      return `
        await new Promise(resolve=>{window.readyToJoin=resolve})
        export class Peer{
          constructor(){
            this.event={}
            window.attempts.push(this)
          }
          on(key,f){this.event[key]=f}
          connect(){
            const channel=this.channel=new PeerChannel()
            return channel
          }
          destroy(){this.destroyed=true}
        }
        class PeerChannel{
          constructor(){this.open=false;this.event={}}
          on(key,f){this.event[key]=f}
          send(){}
          close(){this.open=false}
        }`
    },
  }]
})
await server.listen()
const base=server.resolvedUrls.local[0]
const b=await browser()
try{
  const p=await b.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort())
  await p.goto(base+'?lang=ru')
  await p.waitForFunction(()=>window.game)
  await p.clock.install({time:new Date(2030,1,1,9)})
  await p.clock.pauseAt(new Date(2030,1,1,9,0,1))
  await p.evaluate(async()=>{
    window.attempts=[]
    const {Room}=await import('/src/online/room.ts')
    const {roomMessage}=await import('/src/ui/rooms.ts')
    const {t}=await import('/src/i18n/index.ts')
    const r=window.player=Room.join('this-test-has-no-room')
    window.read=()=>[r.signal,r.retrying,attempts.length,t(roomMessage(r))]
    window.tryGuest=()=>r.pipe.connect()
    void tryGuest()
  })
  await p.waitForFunction(()=>window.readyToJoin!==undefined,undefined,{polling:35})
  const step=async (time,status,retry,count,words)=>{
    if(time)await p.clock.fastForward(time)
    const state=await p.evaluate(()=>read())
    assert.deepEqual(state.slice(0,3),[status,retry,count],JSON.stringify(state))
    if(words)assert.match(state[3],words)
  }
  await step(23000,'loading',false,0,/Загружаем/)
  await p.evaluate(()=>readyToJoin())
  await p.waitForFunction(()=>attempts.length===1,undefined,{polling:25})
  await step(19500,'service',false,1,/сервером/)
  await step(510,'unreachable',true,1,/Пробуем/)
  // The service recovers between the timeout and the first retry.
  await p.evaluate(()=>attempts[0].event.open())
  await step(19200,'connecting',false,1,/ведущ/)
  await p.evaluate(()=>{const c=attempts[0].channel;c.open=true;c.event.open()})
  await step(5100,'cloud',false,1)
  assert.equal(await p.evaluate(()=>!!attempts[0].destroyed),false)
  await p.evaluate(()=>player.close(false))
  await step(50000,'cloud',false,1)
  assert.equal(await p.evaluate(()=>attempts[0].destroyed),true)
  assert.deepEqual(errors,[])
  console.log('A 23s download, late registration and 19s negotiation all completed on the original guest. Closing cancelled the remaining timers.')
}finally{await b.close();await server.close()}
