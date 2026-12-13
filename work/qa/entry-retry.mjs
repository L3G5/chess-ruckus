import {preview} from 'vite'
import {browser} from './browser.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// A module in the initial graph once got a 503 while all of its siblings
// loaded. Test each source of a startup error separately without a live
// connection or real invitation.
const files=[...readFileSync('dist/index.html','utf8').matchAll(/(?:src|href)="\.\/assets\/([\w-]+\.js)"/g)].map(m=>m[1])
assert.ok(files.length>=2)
const engine=process.env.RUCKUS_BROWSER||'chromium'
const srv=await preview({base:'/chess-ruckus/',preview:{host:'127.0.0.1',port:0},logLevel:'error'})
const url=srv.resolvedUrls.local[0]
const b=await browser()
try{
  for(const file of files){
    const p=await b.newPage({viewport:{width:360,height:780},reducedMotion:'reduce'})
    if(process.env.ONLY&&!file.startsWith(process.env.ONLY))continue
    const path=url+'?lang=ru&clip=pxp-story&line=2&set=modern&take=44'
    let n=0,reloads=0
    p.on('request',r=>{if(r.isNavigationRequest())reloads++})
    if(process.env.TRACE){
      p.on('pageerror',e=>console.log('page',e.message.slice(0,160)))
      p.on('console',m=>console.log('console',m.text().slice(0,160)))
      await p.addInitScript(()=>{
        for(const type of ['load','error'])addEventListener(type,e=>{
          const el=e.target
          if(type==='error'||el?.matches?.('script[src],link[rel=modulepreload]'))console.log(type,el?.tagName,e.message||'',el.src||el.href||'')
        },true)
      })
    }
    await p.route('**/assets/'+file+'*',async r=>{
      if(n++)return r.continue()
      return r.fulfill({status:503,contentType:'text/plain',body:'Temporary failure'})
    })
    await p.goto(path,{waitUntil:'commit'})
    try{await p.locator('#watch').waitFor({timeout:11000})}
    catch(e){
      console.error(engine,file,{n,reloads},await p.locator('body').innerText().then(t=>t.slice(0,150)))
      throw e
    }
    assert.equal(await p.locator('#clip-name').textContent(),'Я за вами')
    assert.match(await p.locator('#exchange').textContent(),/Подержите мне место/)
    assert.equal(p.url(),path)
    assert.ok(n>=2&&n<=4,file+' fetched '+n+' times')
    assert.ok(reloads>=1&&reloads<=2)
    assert.equal(await p.evaluate(()=>!!history.state?.ruckusBootRetry),false)
    console.log(engine,file,n,'requests,',reloads,'documents, intact shared exchange')
    await p.close()
  }
  for(const which of ['index','cast']){
    const pattern='**/assets/'+which+'-*.js*'
    const p=await b.newPage({locale:'en-US'})
    let tries=0,documents=0
    p.on('request',r=>{if(r.isNavigationRequest())documents++})
    await p.route(pattern,r=>{tries++;return r.abort()})
    await p.goto(url+'?lang=ru#direct=test-only',{waitUntil:'commit'})
    const button=p.locator('#welcome button')
    await button.waitFor({timeout:6500})
    await p.waitForTimeout(450)
    assert.equal(documents,2)
    assert.ok(tries>=2)
    assert.equal(await button.innerText(),'Попробовать ещё раз')
    assert.equal(await p.evaluate(()=>location.hash),'#direct=test-only')
    assert.equal(await p.evaluate(()=>!!history.state?.ruckusBootRetry),false)
    await p.unroute(pattern)
    await button.click()
    await p.locator('#join-error').waitFor({timeout:11000})
    assert.equal(await p.evaluate(()=>location.hash),'')
    assert.equal(documents,3)
    console.log(engine,which,'persistent failure stopped after a single refresh and left the invite for manual recovery')
    await p.close()
  }
  const p=await b.newPage()
  let documents=0
  p.on('request',r=>{if(r.isNavigationRequest())documents++})
  await p.goto(url,{waitUntil:'commit'})
  await p.locator('#turn').waitFor()
  await p.evaluate(()=>{
    const script=document.querySelector('script[data-board-entry]')
    script.dispatchEvent(new Event('error'))
  })
  await p.waitForTimeout(650)
  assert.equal(documents,1)
  assert.ok(await p.locator('#turn').isVisible())
  console.log(engine,'a late script error left the game running')
}finally{
  await b.close()
  await srv.close()
}
