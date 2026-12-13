import { preview } from 'vite'
import { browser } from '../qa/browser.mjs'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import {pathToFileURL} from 'node:url'

const engine=process.env.RUCKUS_BROWSER||'chromium'
const mode=process.argv[2]||'normal'
const [width,height]= (process.argv[3]||'390x844').split('x').map(Number)
const variant=process.argv[4]||'game'
const path='work/critic-load/screens/'
const name=[engine,mode,width+'x'+height,variant].join('-')
const v=await preview({base:'/chess-ruckus/',build:{outDir:resolve(path,'dist')},preview:{host:'127.0.0.1',port:5376},logLevel:'warn'})
const b=await browser()
let release
try {
 const ctx=await b.newContext({viewport:{width,height},offline:mode==='file'&&engine!=='webkit',locale:'ru-RU',deviceScaleFactor:width<460?2:1})
 const root=v.resolvedUrls.local[0]
 const external=[],fail=[],faults=[]
 const gate=new Promise(done=>release=done)
 await ctx.route(/^https?:/,async route=>{
  const u=route.request().url()
  if(mode==='file'||!u.startsWith(root)){ external.push(u.slice(0,100));return route.abort() }
  if(u.includes('/art/')){
   if(mode==='delay')await gate
   if(mode==='broken')return route.abort()
  }
  if(mode==='js'&&u.includes('/assets/index-')&&u.endsWith('.js'))await gate
  if(mode==='stale'&&u.includes('/assets/index-')&&u.endsWith('.js'))return route.fulfill({status:404,body:'Not found'})
  return route.continue()
 })
 await ctx.routeWebSocket('**',ws=>{external.push(ws.url());ws.close()})
 const p=await ctx.newPage()
 p.setDefaultTimeout(18000)
 p.on('pageerror',err=>faults.push(err.message))
 p.on('requestfailed',r=>fail.push([r.url().slice(-42),r.failure()?.errorText]))
 p.on('console',e=>{if(e.type()==='error'&&!/Failed to load resource/.test(e.text())) console.error(e.text().slice(0,180))})
 await p.addInitScript(()=>{
   const stamp=()=>Math.round(performance.now())
   const audit=window.audit={long:[],ticks:[],marks:{},demos:[]}
   if(PerformanceObserver.supportedEntryTypes.includes('longtask'))new PerformanceObserver(list=>{for(const e of list.getEntries())audit.long.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({entryTypes:['longtask']})
   const sample=()=>{
    const now=stamp(),q=s=>document.querySelector(s)
    const marks=audit.marks
    audit.ticks.push(now)
    if(!marks.board&&q('#turn')?.textContent) marks.board=now
    if(!marks.bubble&&q('#bubble:not([hidden])')) marks.bubble=now
    if(!marks.watch&&q('#watch:not([hidden])')) marks.watch=now
    const t=q('#playhead')
    if(t&&audit.playStart&&audit.demos.at(-1)?.[1]!==t.value)audit.demos.push([now,t.value])
    requestAnimationFrame(sample)
   }
   requestAnimationFrame(sample)
   document.addEventListener('click',e=>{ if(e.target.closest('#watch'))audit.playStart=stamp() },true)
 })
 if(mode==='slow'||mode==='cpu'){
  const cdp=await p.context().newCDPSession(p)
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
  if(mode==='slow')await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:100000})
 }
 const save=async label=>p.screenshot({path:path+name+'-'+label+'.png',scale:'css',timeout:13000})
 const u=mode==='file'?pathToFileURL(resolve('offline/Chess-Ruckus.html')).href:root
 await p.goto(u+(variant==='toast'?'?clip=nxn&set=medieval&take=42&lang=ru':'?lang=ru'),{waitUntil:'commit'})
 if(['slow','js','stale'].includes(mode)){
   await p.waitForTimeout(2300)
   await save('early')
   console.log('Early paint',await p.evaluate(()=>[Math.round(performance.now()),document.body?.innerText,document.querySelector('#board')!==null]))
   release()
 }
 if(mode==='stale'){
   await p.waitForTimeout(2000);await save('late')
   console.log('After failure',await p.evaluate(()=>[document.body?.innerText,document.querySelector('#board')!==null]))
 }else{
  await p.locator(variant==='toast'?'#watch':'#board').waitFor()
  const marks=await p.evaluate(()=>({t:Math.round(performance.now()),entries:performance.getEntriesByType('resource').map(e=>[e.name.split('/').at(-1).slice(-34),Math.round(e.startTime),Math.round(e.responseEnd),e.encodedBodySize]),paint:performance.getEntriesByType('paint').map(e=>[e.name,Math.round(e.startTime)]),times:audit.marks}))
  console.log('At launch',JSON.stringify(marks))
  const button=async s=>p.locator(s).first().click()
  if(variant==='toast'){
   await save('poster')
   await button('#watch')
   await p.waitForFunction(()=>+document.querySelector('#playhead')?.value>=340)
   await save('toast')
   release()
   await p.waitForFunction(()=>+document.querySelector('#playhead')?.value>=999)
   await p.waitForTimeout(450)
   await save('end')
   console.log('Playback',await p.evaluate(()=>[audit.playStart,audit.demos.length,audit.demos[0],audit.demos.at(-1),Math.max(...audit.demos.slice(1).map((d,i)=>d[0]-audit.demos[i][0]))]))
  }else{
   await p.waitForTimeout(1400)
   await save('first')
   await p.locator('#board').focus()
   for(const key of ['Enter','ArrowUp','ArrowUp','Enter']) await p.keyboard.press(key)
   await p.waitForFunction(()=>document.querySelector('#last')?.textContent.startsWith('1…')&&document.querySelector('#turn')?.textContent.includes('Ваш ход'))
   const last=await p.locator('#last').innerText()
   console.log('Last move',last)
   for(const style of ['modern','festival','medieval','court']){
    await button('[data-do=cast]')
    await p.locator('.seat-grid').waitFor()
    if(style==='modern')await save('cast-court')
    await button('[data-tab=sets]')
    if(style==='modern')await save('picker')
    await button('[data-value='+style+']')
    if(['modern','medieval'].includes(style)){
      await button('[data-tab=cast]')
      await p.waitForTimeout(350)
      await save('cast-'+style)
    }
    const t=Date.now()
    await button('[data-do=apply]')
    await p.waitForFunction(style=>document.body.dataset.style===style&&document.querySelector('dialog')?.open===false,style)
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    console.log('Set applied',style,Date.now()-t,'ms')
    await save(style)
    if(style==='festival'&&mode==='delay'){
       release()
       await p.waitForTimeout(650)
       await save('festival-restored')
    }
    assert.equal(await p.locator('#last').innerText(),last)
   }
  }
  console.log('Performance',JSON.stringify(await p.evaluate(()=>[audit.marks,audit.long,performance.getEntriesByType('resource').filter(e=>e.name.includes('/art/')).map(e=>[e.name.split('/').at(-1),Math.round(e.startTime),Math.round(e.responseEnd)])])))
 }
 console.log('Problems',JSON.stringify({external,fail,faults}))
 assert.deepEqual(external,[])
 assert.deepEqual(faults,[])
}finally{release?.();await b.close();await v.close()}
