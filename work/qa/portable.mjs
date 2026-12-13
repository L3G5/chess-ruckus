import {browser} from './browser.mjs'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const url=pathToFileURL(resolve('offline/Chess-Ruckus.html'))
const label=process.env.RUCKUS_BROWSER||'chromium'
const b=await browser()
mkdirSync('work/qa/screens',{recursive:true})
try{
  // Playwright's WebKit offline flag blocks even the initial file: navigation.
  // Reject external requests explicitly there and count attempts on every engine.
  const context=await b.newContext({offline:label!=='webkit',viewport:{width:1280,height:800}})
  if(label==='webkit') await context.route(/^https?:/,route=>route.abort())
  const errors=[]
  context.on('request',request=>{
    if(/^https?:/.test(request.url())) errors.push('Network request '+request.url().slice(0,140))
  })
  await context.addInitScript(()=>{
    // A fallback search on the main thread could hide broken worker URLs.
    const seen=new WeakSet()
    const post=Worker.prototype.postMessage
    window.replies=[]
    Worker.prototype.postMessage=function(...args) {
      if(!seen.has(this)){
        seen.add(this)
        const index=window.replies.push(0)-1
        this.addEventListener('message',()=>window.replies[index]++)
      }
      return post.apply(this,args)
    }
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
      writeText:async text=>{window.shared=text},
    }})
  })
  const p=await context.newPage()
  p.setDefaultTimeout(24000)
  p.on('pageerror',e=>errors.push(e.message.slice(0,180)))
  const click=name=>p.getByRole('button',{name,exact:true}).click()
  const open=async()=>{
    await p.goto(url.href,{waitUntil:'domcontentloaded'})
    await p.locator('#board').waitFor()
    assert.equal(await p.locator('#turn').innerText(),'Your move')
  }
  const e4=async()=>{
    await p.locator('#board').focus()
    for(const key of ['Enter','ArrowUp','ArrowUp','Enter']) await p.keyboard.press(key)
    await p.waitForFunction(()=>document.querySelector('#last')?.textContent?.startsWith('1…')&&
      document.querySelector('#turn')?.textContent?.includes('Your move'))
    console.log(await p.locator('#format').innerText(),await p.locator('#last').innerText())
  }
  const checkCanvas=async id=>assert.ok(await p.locator(id).evaluate(canvas=>{
    const gl=canvas.getContext('webgl2')
    return gl&&!gl.isContextLost()&&gl.getError()===0
  }),id+' WebGL')
  await open()
  await e4()
  await checkCanvas('#board')
  const replies=await p.evaluate(()=>window.replies)
  assert.ok(replies.some(count=>count>0),'Worker did not respond in Classic')
  await click('New game')
  const decoded=await p.locator('.set .figure').evaluateAll(async figures=>{
    const urls=new Set(figures.map(el=>getComputedStyle(el).backgroundImage.slice(4,-1).replace(/["'\\]/g,'')))
    for(const src of urls){
      const img=new Image()
      img.src=src
      try{await img.decode()}catch{throw Error('Portrait failed to load '+src.slice(0,70))}
      if(img.naturalWidth!==1536||img.naturalHeight!==192||!src.startsWith('data:image/webp')) return false
    }
    return urls.size===1&&new Set(figures.map(el=>getComputedStyle(el).backgroundPosition)).size===8
  })
  assert.equal(decoded,true)
  await click('Bughouse')
  await click('21st century')
  await click('Start game')
  await p.locator('#other').waitFor()
  await e4()
  await p.waitForFunction(previous=>window.replies.filter((count,i)=>count>(previous[i]||0)).length>=2,replies)
  await checkCanvas('#other')
  console.log('Both Bughouse workers replied. All four sets decoded.')
  await p.screenshot({path:'work/qa/screens/portable-'+label+'.png'})
  url.search='?clip=slap-clap&set=court&take=42'
  await open()
  await p.locator('#preview').waitFor()
  assert.equal(await p.locator('#clip-name').innerText(),'The mosquito clap')
  await p.locator('#clip-id').click()
  await p.waitForFunction(()=>window.shared)
  const share=new URL(await p.evaluate(()=>window.shared))
  assert.equal(share.origin+share.pathname,'https://l3g5.github.io/chess-ruckus/')
  assert.equal(share.searchParams.get('clip'),'slap-clap')
  assert.equal(share.searchParams.get('lang'),'en')
  assert.ok([...share.searchParams.keys()].every(key=>['clip','set','take','line','lang'].includes(key)))
  assert.ok(!share.hash&&!decodeURIComponent(share.href).includes('file:'))
  await click('Enlarge preview')
  await p.locator('#try-style').selectOption('modern')
  await click('Compare routines')
  assert.notEqual(await p.locator('#clip-name').innerText(),'The mosquito clap')
  await checkCanvas('#preview')
  await click('Show animation list')
  await p.locator('#reel-list').waitFor()
  url.search='?lang=ru'
  await p.goto(url.href,{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>document.querySelector('#turn')?.textContent==='Ваш ход')
  await p.evaluate(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'д',code:'KeyL',bubbles:true})))
  await p.locator('#preview').waitFor()
  await checkCanvas('#preview')
  url.search='?clip=t-compartment&set=medieval&take=42&lang=ru'
  await p.goto(url.href,{waitUntil:'domcontentloaded'})
  await p.locator('#preview').waitFor()
  assert.equal(await p.locator('#clip-name').innerText(),'В купе')
  await p.locator('[data-film=locale]').click()
  await p.waitForFunction(()=>document.querySelector('#clip-name')?.textContent==='The Train Compartment')
  await checkCanvas('#preview')
  console.log('Russian keyboard and bilingual train sketch ready offline.')
  assert.deepEqual(errors,[])
  console.log(label,'file opened offline, copy link targets Pages, Compare works and no network requests.')
}finally{
  await b.close()
}
