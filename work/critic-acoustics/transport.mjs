// Run with node work/critic-acoustics/transport.mjs from project root.
import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const base=resolve('work/critic-acoustics/.cache')
const platform=process.env.RUCKUS_BROWSER||'chromium'
mkdirSync(base,{recursive:true})
const server=await createServer({configFile:false,cacheDir:base+'/vite-'+platform,
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
let session
try{
  await server.listen()
  session=await browser()
  const p=await session.newPage({viewport:{width:740,height:550},locale:'ru-RU'})
  p.setDefaultTimeout(60000)
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await p.goto(server.resolvedUrls.local[0]+'?lang=ru&clip=nxn&set=court&take=42')
  await p.waitForFunction(()=>!!window.game?.menu.library)
  const here=()=>p.evaluate(()=>window.dump())
  const note=async id=>{
    const current=await here()
    console.log(id,current)
    return current
  }
  await p.evaluate(()=>{
    const f=game.sound
    window.reel=game.menu.library
    window.events=[]
    const plays=f.play
    f.play=function(score,...params){
      const before=performance.now()
      const stop=plays.call(this,score,...params)
      const active=Array.from(this.active).at(-1)
      const entry={clock:this.context.currentTime,wall:performance.now(),renderMs:performance.now()-before,
        channel:params[1]??'board',
        position:game.menu.library?.position,boardTime:game.time,kind:game.menu.library?.clip.id??'board',
        hits:score.hits.map(({sound,at})=>[sound,Math.round(1000*at)]),
        seconds:active?.source.buffer.duration}
      if(active)active.source.addEventListener('ended',()=>{entry.endedAt=f.context?.currentTime})
      events.push(entry)
      return stop
    }
    window.samples=[]
    window.dump=()=>({
      t:Math.round(game.time),ctx:f.context?.state,ctxTime:Math.round((f.context?.currentTime??0)*1000),
      mute:!game.options.sound,active:f.active.size,held:f.held?.size,played:events.length,last:events.at(-1)?.kind,
      lang:document.documentElement.lang,position:game.menu.library?.position,libraryPlaying:game.menu.library?.playing,
      board:game.main.motion&&Math.round(1000*(game.time-game.main.motion.start)/game.main.motion.duration)
    })
    window.meter=()=>{
      const ctx=f.context
      const analyser=ctx.createAnalyser()
      analyser.fftSize=4096
      f.master.connect(analyser)
      const block=new Float32Array(analyser.fftSize)
      window.timer=setInterval(()=>{
        analyser.getFloatTimeDomainData(block)
        let peak=0
        for(const x of block)peak=Math.max(peak,Math.abs(x))
        samples.push({...dump(),peak,wall:performance.now()})
      },22)
    }
    window.capture=()=>{
      game.begin({...game.options,players:'local',frequency:'off',speed:'normal',slowCaptures:true,autoZoom:true,sound:true},new Map())
      game.match.push(0,{from:12,to:28},43)
      game.match.push(0,{from:51,to:35},44)
      game.apply(game.options,new Map())
      game.perform(0,{from:28,to:35},36)
      return {ms:game.main.motion.duration,spec:game.main.motion.spec,hits:events.at(-1).hits}
    }
  })
  console.log(platform,session.version())
  const poster=await note('shared poster')
  await p.locator('#watch').click()
  await p.waitForFunction(()=>game.sound.context?.state==='running')
  await p.evaluate(()=>meter())
  await note('watch')
  await p.keyboard.press('m')
  await p.waitForTimeout(190)
  const inside=await note('M inside player')
  if(await p.evaluate(()=>!game.options.sound))await p.keyboard.press('m')
  await p.waitForFunction(()=>!reel.playing)
  console.log('end of toast',await p.evaluate(()=>({at:dump(),start:events[0]})))
  await p.evaluate(()=>{
    reel.load(reel.clips.find(c=>c.id==='a-farewell'),undefined,42,true)
    document.querySelector('#watch').click()
  })
  await p.waitForFunction(()=>reel.position>.05)
  const translation=await p.evaluate(()=>{
    const here=()=>[reel.position,events.length,document.querySelector('#exchange .current').textContent]
    const before=here()
    document.querySelector('[data-film=locale]').click()
    return [before,here()]
  })
  console.log('change language',translation)
  await p.locator('[data-film=script]').click()
  await p.waitForTimeout(200)
  const script=await note('script paused')
  const slot=await p.evaluate(()=>reel.theatre.sequence.beats.length-1)
  await p.locator('[data-line="'+slot+'"]').click()
  await p.waitForTimeout(180)
  console.log('last line',await p.evaluate(()=>({state:dump(),last:events.at(-1),text:document.querySelector('#exchange .current').textContent})))
  await p.evaluate(()=>reel.pause())
  await p.waitForTimeout(210)
  await p.selectOption('#play-rate','1.5')
  await p.evaluate(()=>{reel.load(reel.clips.find(c=>c.id==='n0'),undefined,42);reel.command('loop')})
  const before=await p.evaluate(()=>events.length)
  await p.waitForFunction(before=>events.length>before,before)
  const loop=await p.evaluate(()=>events.slice(-2))
  console.log('loop',loop)
  await p.evaluate(()=>game.menu.cancel())
  await p.waitForTimeout(400)
  await p.keyboard.press('m')
  await note('M on board')
  if(await p.evaluate(()=>game.options.sound))await p.keyboard.press('m')
  await p.keyboard.press('l')
  await p.waitForFunction(()=>!!game.menu.library)
  await p.evaluate(()=>{window.reel=game.menu.library;reel.load(reel.clips.find(c=>c.id==='nxn'),undefined,42)})
  await p.waitForTimeout(400)
  const muted=await note('muted preview')
  await p.evaluate(()=>game.menu.cancel())
  await p.keyboard.press('m')
  await p.waitForTimeout(250)
  console.log('capture',await p.evaluate(()=>capture()))
  await p.keyboard.press('h')
  await p.waitForFunction(()=>game.menu.open)
  const pre=await here()
  await p.waitForTimeout(3300)
  const post=await here()
  const peak=await p.evaluate(([a,b])=>Math.max(...samples.filter(x=>x.ctxTime>a+250 && x.ctxTime<b).map(x=>x.peak)),[pre.ctxTime,post.ctxTime])
  console.log('history', {pre,post,peak})
  await p.keyboard.press('Escape')
  // pauseBoard(false) runs in the first game frame after the key event.
  await p.waitForFunction(()=>!game.sound.held.size)
  const resumed=await here()
  await p.waitForFunction(()=>!game.main.busy)
  const landed=await here()
  const audible=await p.evaluate(a=>Math.max(...samples.filter(x=>x.ctxTime>a).map(x=>x.peak)),resumed.ctxTime)
  console.log('back from history',{resumed,landed,peak:audible})
  await p.evaluate(()=>clearInterval(timer))
  writeFileSync(base+'/'+platform+'-transport-'+(process.argv[2]||'current')+'.json',JSON.stringify(await p.evaluate(()=>({events,samples})),null,2))
  assert.deepEqual(errors,[])
  assert.ok(!poster.played&&!poster.libraryPlaying)
  assert.ok(inside.mute&&inside.libraryPlaying&&!inside.active)
  assert.deepEqual(translation[0].slice(0,2),translation[1].slice(0,2))
  assert.notEqual(translation[0][2],translation[1][2])
  assert.ok(!script.libraryPlaying&&!script.active)
  assert.ok(loop.length===2&&loop.every(e=>e.kind==='n0'&&e.position===0))
  assert.ok(muted.mute&&muted.libraryPlaying&&!muted.active)
  assert.equal(pre.t,post.t)
  assert.equal(post.held,1)
  assert.ok(Number.isFinite(peak)&&peak<.001)
  assert.ok(!resumed.held&&resumed.active>0&&audible>.005)
}finally{await session?.close();await server.close()}
