// Run against the packaged app. Observe Web Audio source starts without
// accessing the game's development-only state.
import {preview} from 'vite'
import {browser} from '../qa/browser.mjs'
import assert from 'node:assert/strict'
const engine=process.env.RUCKUS_BROWSER||'chromium'
const live=process.argv.includes('--pages')
const base='/chess-ruckus/'
const srv=live?undefined:await preview({base,preview:{host:'127.0.0.1',port:0},logLevel:'error'})
const root=live?'https://l3g5.github.io'+base:srv.resolvedUrls.local[0]
let b
try {
  b=await browser(live?['--disable-http2','--disable-quic']:[])
  const p=await b.newPage({viewport:{width:944,height:634},locale:'en-US'})
  p.setDefaultTimeout(live?300000:30000)
  const issues=[]
  p.on('pageerror',e=>issues.push(e.message))
  p.on('response',r=>{if(r.status()>=400)issues.push(r.status())})
  await p.addInitScript(()=>{
    window.clips=[]
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer&&this.buffer.numberOfChannels===2&&this.buffer.duration>.35){
        window.clips.push({at:+document.querySelector('#playhead')?.value,
          length:Math.round(this.buffer.duration*1000)})
      }
      return start.apply(this,args)
    }
  })
  await p.goto(root+'?lang=ru&clip=n10&set=medieval&take=42&v='+Date.now(),{waitUntil:'domcontentloaded'})
  const film=x=>p.locator('[data-film="'+x+'"]')
  const label=()=>film('sound').getAttribute('aria-label')
  assert.equal(await label(),'Выключить звук')
  await film('sound').click()
  assert.equal(await label(),'Включить звук')
  await p.selectOption('#play-rate','.25')
  await p.locator('#watch').click()
  await p.waitForFunction(()=>+document.querySelector('#playhead').value>70)
  assert.equal(await p.evaluate(()=>window.clips.length),0)
  await p.evaluate(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'ь',code:'KeyM',bubbles:true})))
  assert.equal(await label(),'Выключить звук')
  const played=await p.evaluate(()=>window.clips)
  assert.ok(played.length===1&&played[0].at>70&&played[0].length>550,JSON.stringify(played))
  await p.keyboard.press('m')
  assert.equal(await label(),'Включить звук')
  await film('locale').click()
  assert.equal(await label(),'Enable sound')
  await p.keyboard.press('Escape')
  await p.locator('[data-do=sound]').first().waitFor()
  assert.equal(await p.locator('[data-do=sound]').first().getAttribute('aria-label'),'Enable sound')
  assert.deepEqual(issues,[])
  console.log(engine,root,'Muted poster, unmuted mid-scene, English menu, silent board',played)
} finally {await b?.close();await srv?.close()}
