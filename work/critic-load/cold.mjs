import { preview } from 'vite'
import { browser } from '../qa/browser.mjs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const path='work/critic-load/screens/'
const v=await preview({base:'/chess-ruckus/',build:{outDir:resolve(path,'dist')},preview:{host:'127.0.0.1',port:5381},logLevel:'warn'})
const b=await browser()
const root=v.resolvedUrls.local[0]
try{
 const p=await b.newPage({viewport:{width:390,height:844},locale:'ru-RU'})
 const faults=[]
 p.on('pageerror',e=>faults.push(e.message))
 p.on('requestfailed',r=>faults.push(r.url().slice(-60)))
 await p.route(/^https?:/,r=>r.request().url().startsWith(root)?r.continue():r.abort())
 const cdp=await p.context().newCDPSession(p)
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:100000})
 await p.addInitScript(()=>{
    window.times={}
    new MutationObserver(()=>{
      if(!times.board&&document.querySelector('#turn')?.innerText)times.board=Math.round(performance.now())
      if(!times.cast&&document.querySelector('.seat-grid'))times.cast=Math.round(performance.now())
    }).observe(document,{childList:true,subtree:true})
 })
 await p.goto(root+'?lang=ru',{waitUntil:'domcontentloaded'})
 await p.locator('#turn').waitFor()
 await p.keyboard.press('c')
 await p.locator('.seat-grid').waitFor()
 for(const step of ['open','after-1s','loaded']){
   if(step==='after-1s')await p.waitForTimeout(1000)
   if(step==='loaded')await p.waitForLoadState('networkidle')
   console.log(step,await p.evaluate(()=>[Math.round(performance.now()),times]))
   await p.screenshot({path:path+'cold-'+step+'.png'})
 }
 const details=await p.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('/art/')).map(e=>[e.name.split('/').at(-1),Math.round(e.startTime),Math.round(e.responseEnd),Math.round(e.responseEnd-times.cast)]))
 console.log(details)
 assert.deepEqual(faults,[])
}finally{await b.close();await v.close()}
