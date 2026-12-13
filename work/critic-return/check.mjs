import {createServer,build,preview} from 'vite'
import assert from 'node:assert/strict'
import {browser} from '../qa/browser.mjs'
import {dlg,nav,wait,yours,stepDone,log} from '../critic-publicroom/players.mjs'
import {aim,choose,legal,record} from '../critic-publicroom/controls.mjs'
import {trial} from './trial.mjs'


const env=process.env
const pw=await import(env.RUCKUS_DRIVER||'playwright')
const mode=process.argv[2]||'isolated'
const deployed=process.argv.includes('pages')
if(deployed)assert.equal(mode,'isolated')
assert(['baseline','trial','isolated'].includes(mode))
assert(mode!=='trial'||!process.argv.includes('built'),'The first prototype runs only under Vite dev')
const options={
  plugins:mode==='isolated'?[]:[trial(mode==='trial')],
  cacheDir:'work/critic-return/.cache/vite',
  server:{host:'127.0.0.1',port:5652,watch:null,hmr:false},logLevel:'error'
}
const production=!deployed&&process.argv.includes('built')
const buildOptions={...options,build:{outDir:'work/critic-return/.cache/build',emptyOutDir:true},preview:{host:'127.0.0.1',port:5652}}
if(production)await build(buildOptions)
const server=deployed?null:production?await preview(buildOptions):await createServer(options)
if(!production)await server?.listen()
const url=deployed?'https://l3g5.github.io/chess-ruckus/':server.resolvedUrls.local[0]
const browsers=new Set()
const four=process.argv.includes('four')
const errors=[]
async function open(b,who) {
  browsers.add(b)
  log(who,b.browserType().name(),b.version())
  const p=await b.newPage({locale:'en-US',reducedMotion:'reduce',viewport:{width:1280,height:800}})
  p.setDefaultTimeout(43000)
  if(deployed)p.setDefaultNavigationTimeout(220000)
  p.on('pageerror',e=>{errors.push(e.name);log(who,'Page error',e.name)})
  p.on('console',msg=>{
    if(msg.text().startsWith('state:'))log(who,msg.text().slice(6))
    else if(msg.type()==='error'&&msg.text().includes('ICE failed'))log(who,'ICE failed')
  })
  if(env.TRACE)await p.addInitScript(()=>{
    const RTC=window.RTCPeerConnection
    window.RTCPeerConnection=class extends RTC{
      constructor(...args){
        super(...args)
        const trace=(...a)=>console.log('state:',window===window.top?'page':'frame',...a)
        for(const k of ['iceConnectionState','connectionState'])this.addEventListener(k.toLowerCase()+'change',()=>trace(k,this[k]))
        this.addEventListener('icegatheringstatechange',()=>{
          if(this.iceGatheringState==='complete')trace('gathered')
        })
      }
    }
  })
  await p.goto(url)
  await p.locator('nav [data-do=new]').waitFor()
  return p
}
const move=async(p,from,to,san)=>{
  if(from!=='*')await choose(p,from)
  assert(legal(await aim(p,to)))
  await p.keyboard.press('Enter')
  await stepDone(p,san)
  log('Played',san)
}
const field=(p,k,v)=>p.locator('dialog [data-field="'+k+'"][data-value="'+v+'"]').click()
let host,guest
try{
  const chromium=()=>browser(['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-http2','--disable-quic'])
  const firefox=()=>pw.firefox.launch({executablePath:env.RUCKUS_EXECUTABLE})
  const webkit=()=>pw.webkit.launch({executablePath:env.RUCKUS_WEBKIT_EXECUTABLE})
  const hosts={chromium,firefox,webkit}
  host=await open(await hosts[env.HOST_ENGINE||'chromium'](),'Host')
  guest=await open(await hosts[env.GUEST_ENGINE||'firefox'](),'Guest')
  const ps=[host,guest]
  if(four)for(const name of ['Third','Fourth'])ps.push(await open([...browsers][0],name))
  const n=ps.length
  await nav(host,'new')
  await field(host,'players','online')
  await field(host,'variant',four?'bughouse':'standard')
  if(four)await field(host,'lineup','four')
  await field(host,'side','w')
  await dlg(host,'apply')
  await wait(host,'.room-status',/Waiting for players/)
  log('Host ready')
  const signalFrame=host.mainFrame().childFrames()[0]
  for(const [i,p] of ps.entries())if(i){
    await p.goto(host.url())
    await p.locator('#join-code').waitFor()
    await dlg(p,'apply')
    await wait(host,'.room-title span',(i+1)+' / '+n)
    await wait(p,'.room-title span',(i+1)+' / '+n)
    log('Guest',i,'ready')
  }
  const seat=p=>p.locator('.room-seat.self').getAttribute('data-chair')
  const seats=await Promise.all(ps.map(seat))
  assert.deepEqual(seats,four?['Aw','Bb','Ab','Bw']:['Aw','Ab'])
  const [Aw,Bb,Ab,Bw]=ps
  const beforeFrames=signalFrame?.childFrames().slice(1)??[]
  const checkFrames=async expected=>{
    const frames=host.frames().length-1
    log('Host subframes',frames)
    if(mode==='isolated'){
      assert.equal(frames,expected)
      assert(host.mainFrame().childFrames()[0]===signalFrame)
      for(const stable of beforeFrames)assert(signalFrame.childFrames().includes(stable))
    }
  }
  await checkFrames(n)
  await dlg(host,'launch')
  const reserve=p=>p.locator('#my-pocket [data-drop]').evaluateAll(nodes=>nodes.map(x=>x.getAttribute('aria-label').split(', ').at(-1)))
  let names
  if(four){
    await move(Aw,'e2','e4','e4')
    await move(Bw,'c2','c4','c4')
    await move(Ab,'d7','d5','d5')
    await move(Aw,'e4','d5','exd5')
    await move(Ab,'c7','c6','c6')
    await move(Aw,'d5','c6','dxc6')
    await Bb.locator('#tray-open').waitFor()
    await stepDone(Ab,'dxc6')
    names=await reserve(Bb)
    assert.equal(new Set(names).size,2)
  }else{
    await move(host,'e2','e4','e4')
    await move(guest,'e7','e5','e5')
    await yours(host)
  }
  const compare=async()=>{
    const records=await Promise.all(ps.map(p=>record(p)))
    assert.equal(new Set(records).size,1)
    log(n,four?'BPGNs':'PGNs','match',records[0].trim().split('\n').at(-1))
    return records[0]
  }
  const before=await compare()
  for(let i=1;i<=Number(env.RELOADS||1);i++){
    log('Reloading guest',i)
    await guest.reload({waitUntil:'commit'})
    await wait(host,'#turn',/Paused/)
    log('Host paused')
    await checkFrames(n-1)
    await guest.locator('#join-code').waitFor()
    const start=Date.now()
    log('Guest clicking Join')
    await dlg(guest,'apply')
    const retry=guest.locator('dialog [data-do=retry]')
    const arrived=guest.locator('#last:not([hidden])')
    await retry.or(arrived).first().waitFor()
    if(await retry.isVisible()){
      log('Guest failed to return',await guest.locator('.room-status').textContent())
      throw new Error('Rejoin failed')
    }
    log('Guest rejoined after',Date.now()-start,'ms')
    await checkFrames(n)
    assert.equal(await guest.locator('#player').getAttribute('data-color'),'b')
    await Promise.all(ps.map(async(p,i)=>{
      await wait(p,'#turn',/Your move|Their move/)
      await nav(p,'room')
      assert.equal(await seat(p),seats[i])
      await p.locator('dialog .close').click()
    }))
    log('Same seats',seats)
    assert(await compare()===before)
  }
  if(four){
    assert.deepEqual(await reserve(Bb),names)
    await Bb.locator('#tray-open').click()
    await Bb.locator('[data-pick="1"]').click()
    await move(Bb,'*','d5','P@d5')
    await move(Bw,'c4','d5','cxd5')
    await Ab.locator('[data-drop="0"]').waitFor()
    assert.deepEqual(await reserve(Ab),[names[1]])
    await move(Ab,'@0','d3','P@d3')
    await move(Aw,'c2','d3','cxd3')
    await Bb.locator('#tray-open').waitFor()
    await stepDone(Ab,'cxd3')
    assert.deepEqual(await reserve(Bb),names)
    log('Second named pawn transferred twice, order preserved')
    assert(/1b\. P@d5 2B\. cxd5 3a\. P@d3 4A\. cxd3 \*/.test(await compare()))
  }else{
    await move(host,'g1','f3','Nf3')
    await move(guest,'b8','c6','Nc6')
    await yours(host)
    assert(/1\. e4 e5 2\. Nf3 Nc6 \*/.test(await compare()))
  }
  assert.deepEqual(errors,[])
  log('Passed')
}catch(e){
  log('Failed',e.name,e.message.split('\n')[0].replace(/(?:https?|wss?):\S+/g,'[url]'))
  process.exitCode=1
}finally{
  if(host){
    host.setDefaultTimeout(2500)
    try{
      if(!await host.locator('dialog [data-do=leave]').isVisible())await nav(host,'room')
      await dlg(host,'leave')
      if(await host.locator('dialog [data-do=exit]').isVisible())await dlg(host,'exit')
      await host.locator('[data-room-transport]').waitFor({state:'detached'})
      log('Host ended room, remaining frames',host.frames().length-1)
    }catch{log('Closing host profile')}
  }
  await Promise.allSettled([...browsers].map(b=>b.close()))
  if(production)server.httpServer.close()
  else await server?.close()
}
