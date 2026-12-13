import {preview} from 'vite'
import {browser} from './browser.mjs'
import {mkdirSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const engine=process.env.RUCKUS_BROWSER||'chromium'
const base='/chess-ruckus/'
const live=process.argv.includes('--pages')
const srv=live?null:await preview({base,preview:{host:'127.0.0.1',port:5292},logLevel:'warn'})
const b=await browser(live?['--disable-http2','--disable-quic']:[])
const root=live?'https://l3g5.github.io'+base:srv.resolvedUrls.local[0]
const assets=readdirSync('public/art')
mkdirSync('work/qa/screens',{recursive:true})
try{
 const page=await b.newPage({viewport:{width:1152,height:800}})
 const issues=[],art=new Set()
 if(live) {
   // Slow connections to the public mirror should report which resource stalled.
   page.setDefaultTimeout(300000)
   page.on('requestfinished',r=>console.log('received',r.url().slice(0,100)))
   page.on('requestfailed',r=>console.log('failed',r.failure().errorText,r.url().slice(0,110)))
 }
 page.on('response',r=>{
   if(r.status()>=400)issues.push([r.status(),r.url()])
   if(r.request().resourceType()==='image')art.add(r.url().slice(0,110))
 })
 page.on('pageerror',e=>issues.push(e.message.slice(0,140)))
 page.on('requestfailed',r=>issues.push([r.failure().errorText,r.url().slice(0,130)]))
 await page.goto(root+(live?'?lang=ru&v='+Date.now():'?v=assets'),{waitUntil:live?'domcontentloaded':'networkidle',timeout:live?600000:90000})
 if(live)assert.equal(await page.locator('#turn').textContent(),'Ваш ход')
 await page.locator('[data-do=new]').first().click()
 await page.locator('.sets').waitFor()
 await page.waitForLoadState('networkidle')
 const sprites=await page.locator('.sets .figure').evaluateAll(els=>Promise.all(els.map(async el=>{
   const {width,height}=el.getBoundingClientRect()
   const css=getComputedStyle(el)
   const img=new Image()
   img.src=css.backgroundImage.slice(4,-1).replace(/["']/g,'')
   await img.decode()
   return {width,height,inline:img.src.startsWith('data:image/webp'),pos:css.backgroundPosition,
     size:css.backgroundSize,w:img.naturalWidth,h:img.naturalHeight}
 })))
 console.log(engine,root,'Set sampler',sprites[0],Array.from(art),issues)
 await page.screenshot({path:'work/qa/screens/'+engine+(live?'-pages-ru':'')+'-sets.png'})
 assert.equal(sprites.length,8)
 assert.ok(sprites.every(s=>s.width>20&&s.height>20&&s.inline&&s.w===1536&&s.h===192))
 assert.equal(new Set(sprites.map(s=>s.pos)).size,8)
 assert.ok(sprites.every(s=>s.size==='800% 100%'))
 assert.deepEqual(issues,[])
 await page.keyboard.press('Escape')
 await page.waitForFunction(()=>document.documentElement.classList.contains('art-players'))
 const badges=await page.locator('.person .portrait').evaluateAll(els=>els.map(el=>{
   const s=getComputedStyle(el)
   return {uri:s.backgroundImage.slice(5,-2),size:s.backgroundSize,pos:s.backgroundPosition}
 }))
 assert.equal(badges.length,2)
 assert.notEqual(badges[0].pos,badges[1].pos)
 assert.ok(badges.every(a=>a.uri===root+'art/players.webp'&&a.size==='200% 100%'),JSON.stringify(badges))
 const decoded=await page.evaluate(async files=>Promise.all(files.map(async f=>{
   const img=new Image()
   img.src=new URL('art/'+f,document.baseURI)
   await img.decode()
   return img.naturalWidth>0&&img.naturalHeight>0
 })),assets)
 assert.ok(decoded.every(Boolean))
 assert.ok([...art].every(x=>x.startsWith(root+'art/')))
 assert.deepEqual(issues,[])
 console.log('All '+assets.length+' game images decoded at '+base+'art/.')
}finally{await b.close();await srv?.close()}
