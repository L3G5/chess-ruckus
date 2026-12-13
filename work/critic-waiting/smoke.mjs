// Run from the project root with node work/critic-waiting/smoke.mjs dist
// No remote game or signaling service. All test links use synthetic data.
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import {server,openBrowser,paths} from './local.mjs'

const dir=process.argv[2]||'dist'
const modes=process.argv.slice(3)
const deadline=Number(process.env.REPLY_MS||18000)
const browser=await openBrowser()
async function check(mode){
  let docs=0,styles=0,cast=0,workers=0,art=0
  let resume
  const faults=[]
  const srv=await server({dir,intercept:async({file,res,doc})=>{
    if(file==='index.html')docs++
    if(mode==='style'&&docs===1&&file.endsWith('.css')){
      styles++
      res.writeHead(503,{'Content-Type':'text/plain'}).end('Unavailable')
      return true
    }
    const script=/^assets\/cast-.*\.js$/.test(file)
    const worker=/^assets\/worker-.*\.js$/.test(file)
    const image=file.endsWith('.webp')
    if((mode==='style'||mode==='slow')&&docs===1&&script)cast++
    else if(mode==='clip'&&script&&cast===0)cast++
    else if(mode==='worker'&&worker)workers++
    else if(mode==='worker'&&image)art++
    else return false
    // Cast on the first error screen and worker responses never finish.
    // A broken clip dependency and cut-off WebPs close halfway through.
    res.writeHead(200,doc.headers)
    res.write(doc.data.subarray(0,Math.floor(doc.data.length/2)))
    if(mode==='slow')resume=()=>res.end(doc.data.subarray(Math.floor(doc.data.length/2)))
    else if(mode==='clip'||image){await wait(80);res.destroy()}
    return true
  }})
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,
    locale:'ru-RU',reducedMotion:'reduce',serviceWorkers:'block'})
  p.setDefaultTimeout(14000)
  p.on('pageerror',e=>faults.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(srv.url))faults.push('External request')})
  await p.routeWebSocket('**',ws=>{faults.push('Unexpected socket');ws.close()})
  try{
    const suffix=mode==='style'?'?lang=ru#direct=test-only':mode==='worker'?paths.game:paths.clip
    await p.goto(srv.url+suffix,{waitUntil:'commit'})
    if(mode==='style'){
      const button=p.locator('#welcome button')
      await button.waitFor()
      assert.ok(styles>=2&&cast>0&&docs===1,'The stylesheet must fail twice while cast is pending')
      assert.equal(await p.evaluate(()=>location.hash),'#direct=test-only')
      await button.tap()
      await p.waitForFunction(()=>!!document.querySelector('#join-error')?.textContent,undefined,{timeout:8000})
      assert.equal(docs,2,'One tap should reload exactly once')
      assert.equal(await p.evaluate(()=>location.hash),'')
      console.log('PASS style | one tap recovered the private prompt before cast finished')
    }else if(mode==='clip'||mode==='slow'){
      if(mode==='slow'){
        await p.locator('#welcome button').waitFor({timeout:18000})
        assert.equal(await p.locator('#welcome .wait').isVisible(),true)
        assert.equal(await p.locator('#welcome .problem:visible').count(),0)
        assert.equal(docs,1)
        resume()
      }
      await p.locator('#watch').waitFor()
      assert.match(await p.locator('#exchange').textContent(),/Подержите мне место/)
      assert.equal(p.url(),srv.url+suffix)
      assert.ok(cast===1&&docs<=(mode==='slow'?1:2))
      console.log('PASS',mode,'| recovered the shared exchange')
    }else{
      await p.locator('#turn').waitFor()
      await p.touchscreen.tap(215,455)
      await p.locator('#player.picked').waitFor()
      const start=Date.now()
      await p.touchscreen.tap(215,390)
      await p.waitForFunction(()=>document.querySelector('#last')?.textContent.includes('e4'))
      await p.waitForFunction(()=>document.querySelector('#last')?.textContent.startsWith('1…')
        &&document.querySelector('#turn')?.textContent.includes('Ваш ход'),undefined,{timeout:deadline})
      const elapsed=Date.now()-start
      assert.ok(workers>0||![...srv.docs.keys()].some(k=>/\/worker-.*\.js$/.test(k)),'Worker fault did not run')
      assert.ok(art>0&&docs===1)
      await p.locator('[data-do=cast]').first().tap()
      await p.locator('.seat-grid').waitFor()
      const tiles=await p.locator('.seat .figure').evaluateAll(els=>els.filter(e=>getComputedStyle(e).backgroundImage.includes('data:image/webp')).length)
      assert.equal(tiles,16)
      console.log('PASS worker | reply after',elapsed,'ms,',workers,'stalled script(s), 16 fallback portraits')
    }
    assert.deepEqual(faults,[])
  }finally{await p.close();srv.close()}
}
try{
  for(const mode of modes.length?modes:['style','clip','worker']){
    assert.ok(['style','clip','worker','slow'].includes(mode))
    try{await check(mode)}catch(e){process.exitCode=1;console.error('FAIL',mode,e.message)}
  }
}finally{await browser.close()}
