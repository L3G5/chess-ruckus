import {preview} from 'vite'
import {browser} from './browser.mjs'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

// The launch test deliberately holds the module (and thus the load event).
// WebKit and Firefox can keep document.fonts.ready pending until that event.
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1'
const engine=process.env.RUCKUS_BROWSER||'chromium'
const live=process.argv.includes('--pages')
const path=resolve(process.argv.includes('--trial')?'work/critic-load/screens/dist':'dist')
const site=live?null:await preview({base:'/chess-ruckus/',build:{outDir:path},preview:{host:'127.0.0.1',port:5528},logLevel:'warn'})
const url=live?'https://l3g5.github.io/chess-ruckus/':site.resolvedUrls.local[0]
const b=await browser(live?['--disable-http2','--disable-quic']:[])
const out='work/qa/screens/'
await mkdir(out,{recursive:true})

function deferred(){
  let done
  const wait=new Promise(resolve=>{done=resolve})
  return {wait,done}
}
const options={viewport:{width:360,height:800},reducedMotion:'reduce',locale:'ru-RU'}
const show=(p,label)=>p.screenshot({path:out+engine+'-delivery-'+label+'.png',scale:'css'})
const press=(p,selector)=>p.locator(selector).first().click()
const select=(p,f,k)=>press(p,'[data-field="'+f+'"][data-value="'+k+'"]')
const faults=[]
const errors=p=>p.on('pageerror',e=>faults.push(e.message))
async function check(p,head,full=false){
  const data=await p.locator('.seat .figure').evaluateAll(async els=>{
    const attrs=els.map(el=>{
      const css=getComputedStyle(el)
      return [el.dataset.head,css.backgroundImage.slice(5,-2),css.backgroundPosition,el.getBoundingClientRect().width]
    })
    const urls=[...new Set(attrs.map(a=>a[1]))],src=urls[0]
    const img=new Image()
    img.src=src
    await img.decode()
    return {tiles:attrs.length,head:[...new Set(attrs.map(a=>a[0]))],urls:urls.length,
      faces:new Set(attrs.map(a=>a[2])).size,w:img.naturalWidth,h:img.naturalHeight,
      bytesOrURL:src.startsWith('data:image/webp')?'inline':new URL(src,document.baseURI).pathname.split('/').at(-1),
      size:Math.min(...attrs.map(a=>a[3]))}
  })
  assert.ok(data.size>16)
  delete data.size
  assert.deepEqual(data,{tiles:16,head:[head],urls:1,faces:16,w:full?1536:320,h:full?768:160,bytesOrURL:full?head+'.webp':'inline'})
}
async function start(){
  const page=await b.newPage(options)
  errors(page)
  const held=deferred()
  await page.route('**/assets/*.js',async r=>{await held.wait;await r.continue()})
  await page.goto(url,{waitUntil:'commit'})
  await page.locator('#welcome .wait').waitFor()
  assert.equal(await page.locator('#welcome .wait').innerText(),'Расставляем фигуры…')
  await show(page,'start')
  held.done()
  await page.locator('#turn').waitFor()
  await page.close()
  for(const delay of [0,400]){
    const p=await b.newPage(options)
    errors(p)
    const seen=[]
    await p.route('**/assets/*.css*',async r=>{
      const file=new URL(r.request().url())
      seen.push(file.pathname+file.search)
      if(seen.length>1)return r.continue()
      if(delay)await new Promise(resolve=>setTimeout(resolve,delay))
      return r.fulfill({status:503,contentType:'text/plain',body:'Try again'})
    })
    await p.goto(url+'?lang=ru',{waitUntil:'commit'})
    await p.locator('#turn').waitFor()
    assert.deepEqual(seen,[seen[0],seen[0]+'?retry=1'])
    assert.equal(await p.locator('#turn').innerText(),'Ваш ход')
    assert.equal(await p.evaluate(()=>document.documentElement.classList.contains('load-error')),false)
    assert.equal(await p.locator('html').evaluate(el=>el.scrollWidth),360)
    await p.close()
  }
  for(const type of ['index-*.js','*.css*']){
    const p=await b.newPage(options)
    const script=type.endsWith('js')
    let failures=0
    await p.route('**/assets/'+type,r=>{failures++;return r.abort()})
    await p.goto(url+(script?'?lang=en':'?lang=ru#direct=test-only'),{waitUntil:'commit'})
    const retry=p.locator('#welcome button')
    await retry.waitFor({timeout:7000})
    assert.equal(await retry.innerText(),script?'Try again':'Попробовать ещё раз')
    if(!script){
      assert.equal(failures,2)
      assert.equal(await p.evaluate(()=>location.hash),'#direct=test-only')
    }
    await show(p,script?'js-error':'style-error')
    await p.unroute('**/assets/'+type)
    await retry.click()
    if(!script){
      await p.locator('#join-error').waitFor()
      assert.equal(await p.evaluate(()=>location.hash),'')
      assert.ok((await p.locator('#join-error').innerText()).length>0)
      await p.keyboard.press('Escape')
    }
    await p.locator('#turn').waitFor()
    assert.equal(await p.locator('#turn').innerText(),script?'Your move':'Ваш ход')
    await p.close()
  }
  console.log(engine,'Visible launch, script and stylesheet failures with retry in both languages')
}
try{
  if(!live)await start()
  const p=await b.newPage(options)
  errors(p)
  if(live)p.setDefaultTimeout(240000)
  const holdA=deferred(),holdB=deferred(),requests=[]
  await p.route(/^https?:/,async r=>{
    const href=r.request().url()
    if(!href.startsWith(url)){faults.push('external '+href);return r.abort()}
    if(href.endsWith('.webp')){
      const key=href.split('/').at(-1)
      requests.push(key)
      if(key==='modern.webp')await holdA.wait
      else if(key==='modern-b.webp')await holdB.wait
      else return r.abort()
    }
    return r.continue()
  })
  await p.goto(url+'?lang=ru',{waitUntil:'domcontentloaded',timeout:live?300000:30000})
  await p.locator('#turn').waitFor()
  assert.ok(!requests.includes('wordmark.webp'))
  const badges=async()=>p.locator('.portrait').evaluateAll(els=>els.map(el=>{
    const css=getComputedStyle(el)
    return [css.backgroundImage.startsWith('url("data:image/webp'),css.backgroundSize,css.backgroundPosition]
  }))
  const before=await badges()
  assert.equal(before.length,2)
  assert.ok(before.every(([i,size])=>i&&size==='800% 100%'))
  assert.notEqual(before[0][2],before[1][2])
  await show(p,'blocked')
  await press(p,'[data-do=new]')
  await select(p,'variant','bughouse')
  for(const key of ['court','medieval','festival','modern']){
    await select(p,'style',key)
    await press(p,'[data-tab=cast]')
    const both=['modern','medieval'].includes(key)
    for(const board of both?['0','1']:['0']){
      await select(p,'board',board)
      for(const side of ['w','b']){
        await select(p,'color',side)
        await check(p,key+(board==='1'?'-b':''))
      }
    }
    await show(p,key)
    if(key!=='modern')await press(p,'[data-tab=match]')
  }
  console.log(engine,'All 192 local previews visible while sheets are blocked or pending')
  holdA.done()
  await p.waitForFunction(()=>document.documentElement.classList.contains('art-modern'))
  await check(p,'modern-b')
  await select(p,'board','0')
  await check(p,'modern',true)
  await select(p,'board','1')
  await check(p,'modern-b')
  holdB.done()
  await p.waitForFunction(()=>document.documentElement.classList.contains('art-modern-b'))
  await check(p,'modern-b',true)
  await show(p,'loaded')
  await press(p,'[data-tab=match]')
  await select(p,'style','festival')
  await press(p,'[data-do=apply]')
  await p.waitForFunction(()=>document.body.dataset.style==='festival')
  await p.waitForTimeout(400)
  assert.ok(requests.includes('wordmark.webp'))
  assert.equal(await p.locator('#wordmark').isVisible(),false)
  assert.equal(await p.locator('#lettering').isVisible(),true)
  assert.ok((await badges()).every(([i])=>i))
  await show(p,'logo')
  assert.deepEqual(faults,[])
  console.log(engine,'Each board upgraded separately, Fantasy kept a text title and both emblems')
}finally{await b.close();await site?.close()}
