// A real library visit, a simulated browser visibility event, and move
// history interrupt one actual capture. Observe each Web Audio source offset.
import assert from 'node:assert/strict'
import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
const engine=process.env.RUCKUS_BROWSER||'chromium'
const server=await createServer({configFile:false,cacheDir:'work/ru-resume-audio/vite-'+engine,
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
let b
try{
  await server.listen()
  b=await browser()
  const p=await b.newPage({viewport:{width:720,height:546},locale:'ru-RU'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(60000)
  await p.goto(server.resolvedUrls.local[0]+'?lang=ru')
  await p.waitForFunction(()=>window.game?.time>100)
  await p.keyboard.press('Shift')
  await p.waitForFunction(()=>game.sound.context?.state==='running')
  const result=await p.evaluate(async()=>{
    const f=game.sound
    const starts=[]
    const event=hidden=>{
      Object.defineProperty(document,'hidden',{value:hidden,configurable:true})
      document.dispatchEvent(new Event('visibilitychange'))
    }
    const sleep=ms=>new Promise(r=>setTimeout(r,ms))
    const frame=()=>new Promise(r=>requestAnimationFrame(r))
    const wait=async pred=>{
      const begin=performance.now()
      while(!pred()){
        if(performance.now()-begin>12000)throw Error('Waiting for '+pred)
        await frame()
      }
    }
    game.begin({...game.options,players:'local',sound:true,speed:'normal',slowCaptures:true,
      frequency:'off',autoZoom:false,style:'court'},new Map())
    game.match.push(0,{from:12,to:28},43)
    game.match.push(0,{from:51,to:35},44)
    game.apply(game.options,new Map())
    await frame()
    const start=f.start.bind(f)
    let reference
    f.start=(track,offset=0)=>{
      start(track,offset)
      if(track.channel!=='board')return
      reference??=track.buffer
      const source=Array.from(f.active).find(v=>v.track===track)?.source
      const active=source?.buffer===reference
      starts.push({ms:Math.round(offset*1000),t:Math.round(game.time),active})
    }
    game.perform(0,{from:28,to:35},36)
    const launch=game.time
    await wait(()=>game.time-launch>=155)
    const stops=[]
    for(const reason of ['library','hidden','history']){
      const stopped=game.time
      if(reason==='hidden')event(true)
      else game.command(reason==='library'?'library':'moves')
      if(reason==='library'){
        const l=game.menu.library
        l.load(l.clips.find(x=>x.id==='nxn'),undefined,42)
        await wait(()=>l.playing&&Array.from(f.active).some(v=>v.track.channel==='preview'))
        l.pause()
        await sleep(70)
      }
      await sleep(240)
      // Opening history can play a short menu click even with the board
      // frozen. Test board and preview isolation independently of onended.
      const live=Array.from(f.active).map(v=>v.track.channel)
      if(live.includes('ui'))await wait(()=>!Array.from(f.active).some(v=>v.track.channel==='ui'))
      stops.push({reason,ms:Math.round(stopped-launch),frozen:game.time===stopped,
        paused:f.paused,held:f.held.size,live,remaining:f.active.size})
      if(reason==='hidden')event(false)
      else game.menu.cancel()
      await wait(()=>!game.paused&&!f.paused)
      await wait(()=>game.time>stopped+75)
    }
    delete document.hidden
    await wait(()=>!game.main.busy)
    return {starts,stops,san:game.match.turns.map(t=>t.result.san),held:f.held.size}
  })
  console.log(engine,JSON.stringify(result))
  assert.deepEqual(errors,[])
  assert.deepEqual(result.san,['e4','d5','exd5'])
  assert.equal(result.starts.length,4)
  assert.equal(result.held,0)
  for(const [i,stop] of result.stops.entries()){
    assert.ok(stop.frozen&&stop.paused&&stop.held===1)
    assert.deepEqual(stop.live.filter(ch=>ch!=='ui'),[])
    assert.equal(stop.remaining,0)
    const restart=result.starts[i+1]
    assert.ok(restart.active)
    assert.equal(restart.ms,stop.ms)
  }
}finally{await b?.close();await server.close()}
