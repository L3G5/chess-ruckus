import {preview} from 'vite'
import {browser} from './browser.mjs'
import assert from 'node:assert/strict'

// Opening a shared joke should always reach its player, even if the font
// requests stall (observed with Cyrillic and a space in WebKit).
const srv=await preview({base:'/chess-ruckus/',preview:{host:'127.0.0.1',port:5469},logLevel:'error'})
const b=await browser()
try {
  for(const mode of ['normal','fail','pending']){
    const page=await b.newPage({viewport:{width:800,height:690}})
    const faults=[]
    page.on('pageerror',e=>faults.push(e.message))
    await page.addInitScript(mode=>{
      window.typeTests=[]
      const load=document.fonts.load.bind(document.fonts)
      document.fonts.load=(face,sample)=>{
        window.typeTests.push(sample)
        return mode==='pending'?new Promise(()=>{}):
          mode==='fail'?Promise.reject(new Error('Unavailable')):load(face,sample)
      }
    },mode)
    const start=Date.now()
    await page.goto(srv.resolvedUrls.local[0]+'?clip=a-curtain-call&set=modern&take=42&lang=ru',
      {waitUntil:'domcontentloaded'})
    await page.locator('#watch').waitFor({timeout:9000})
    assert.equal(await page.locator('#clip-name').textContent(),'На бис')
    assert.deepEqual(faults,[])
    const samples=await page.evaluate(()=>window.typeTests)
    assert.ok(samples.includes('Ход')&&samples.includes('e4'))
    console.log(process.env.RUCKUS_BROWSER||'chromium',mode,'Russian clip opens in',Date.now()-start,'ms')
    await page.close()
  }
} finally {
  await b.close()
  await srv.close()
}
