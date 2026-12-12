import {preview} from 'vite'
import {browser} from './browser.mjs'
import {mkdirSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const engine=process.env.RUCKUS_BROWSER||'chromium'
const base='/chess-ruckus/'
const srv=await preview({base,preview:{host:'127.0.0.1',port:5292},logLevel:'warn'})
const b=await browser()
const root=srv.resolvedUrls.local[0]
const assets=readdirSync('public/art')
mkdirSync('work/qa/screens',{recursive:true})
try{
 const page=await b.newPage({viewport:{width:1152,height:800}})
 const issues=[],art=new Set()
 page.on('response',r=>{
   if(r.status()>=400)issues.push([r.status(),r.url()])
   if(r.request().resourceType()==='image')art.add(r.url().slice(0,110))
 })
 page.on('pageerror',e=>issues.push(e.message.slice(0,140)))
 page.on('requestfailed',r=>issues.push([r.failure().errorText,r.url().slice(0,130)]))
 await page.goto(root+'?v=assets',{waitUntil:'networkidle'})
 await page.locator('[data-do=new]').first().click()
 await page.locator('.sets').waitFor()
 await page.waitForLoadState('networkidle')
 const sprites=await page.locator('.sets .figure').evaluateAll(els=>els.map(el=>{
   const {width,height}=el.getBoundingClientRect()
   const css=getComputedStyle(el)
   return {width,height,url:css.backgroundImage.slice(0,140),pos:css.backgroundPosition}
 }))
 console.log(engine,root,'Set sampler',sprites[0],Array.from(art),issues)
 await page.screenshot({path:'work/qa/screens/'+engine+'-sets.png'})
 assert.equal(sprites.length,8)
 assert.ok(sprites.every(s=>s.width>20&&s.height>20&&s.url!=='none'))
 assert.deepEqual(issues,[])
 for(const name of ['court','modern','medieval','festival']){
   assert.ok(art.has(root+'art/'+name+'.webp'),name+' missing')
 }
 await page.keyboard.press('Escape')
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
}finally{await b.close();await srv.close()}
