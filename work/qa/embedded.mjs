import {browser} from './browser.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {preview} from 'vite'

// Limit this pass to the menu under slow network conditions. The separate
// art test decodes the full-size sheets and checks the rest of public/art.
const base='/chess-ruckus/'
const live=process.argv.includes('--pages')
const srv=live?null:await preview({base,preview:{host:'127.0.0.1',port:5276},logLevel:'warn'})
const url=live?'https://l3g5.github.io'+base:srv.resolvedUrls.local[0]
const engine=await browser(['--disable-http2','--disable-quic'])
mkdirSync('work/qa/screens',{recursive:true})
try{
  const p=await engine.newPage({viewport:{width:390,height:844}})
  p.setDefaultTimeout(live?600000:40000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>console.log('incomplete',r.url().slice(0,110),r.failure()?.errorText))
  if(live)p.on('requestfinished',r=>console.log('received',r.url().slice(0,110)))
  if(!live)await p.route('**/art/*',route=>route.abort())
  await p.goto(url+'?lang=ru&v='+Date.now(),{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>document.querySelector('#turn')?.textContent==='Ваш ход')
  await p.locator('[data-do=new]').first().click()
  await p.locator('.sets').waitFor()
  const stamp=await p.locator('.sets .figure').evaluateAll(async els=>{
    const faces=els.map(x=>getComputedStyle(x))
    const images=new Set(faces.map(css=>css.backgroundImage.slice(4,-1).replace(/["']/g,'')))
    const sheet=new Image()
    sheet.src=Array.from(images)[0]
    await sheet.decode()
    return [els.length,new Set(faces.map(css=>css.backgroundPosition)).size,
      images.size,sheet.src.startsWith('data:image/webp'),sheet.width,sheet.height]
  })
  assert.deepEqual(stamp,[8,8,1,true,1536,192])
  assert.deepEqual(errors,[])
  console.log('Eight embedded portraits at '+url,stamp)
  await p.waitForTimeout(420)
  await p.screenshot({path:'work/qa/screens/'+(live?'pages':'blocked')+'-menu.png',timeout:live?180000:12000})
}finally{
  await engine.close()
  await srv?.close()
}
