/** node preview.mjs in this folder checks real application panels on loopback. */
import { browser } from '../qa/browser.mjs'
import { createServer } from 'vite'
import { resolve } from 'node:path'
import { writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

process.env.TMPDIR=resolve('.cache')
const port=5714
const server=await createServer({
  root:resolve('../..'),cacheDir:resolve('.cache/vite-preview'),base:'./',configFile:false,
  server:{host:'127.0.0.1',port,strictPort:true,hmr:false,watch:null},
})
await server.listen()
const br=await browser(['--enable-unsafe-swiftshader','--disable-background-networking'])
const origin='http://127.0.0.1:'+port
const log=[]
const defaultClocks=[.133,.201,.246,.322,.392,.500,.585,.692,.765,.85]
try{
 for(const phone of [true,false]){
  const page=await br.newPage(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}:{viewport:{width:1280,height:840},deviceScaleFactor:1})
  page.setDefaultTimeout(18000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
  for(const style of (process.env.STYLES||'court festival medieval modern').split(' ')){
    const tag=(process.env.TAKE||'ui')+'-'+(phone?'phone':'desktop')+'-'+style
    const take=phone?43:42
    await page.goto(origin+'/?clip=pxr&set='+style+'&take='+take+'&lang=en')
    const panel=page.locator('#preview')
    const dial=page.locator('#playhead')
    await page.locator('#watch').waitFor({state:'visible'})
    assert.equal(await page.locator('#clip-name').innerText(),'Is anybody in?')
    assert.equal(await page.locator('#try-style').inputValue(),style)
    await page.locator('#watch').click()
    await page.waitForFunction(()=>+document.querySelector('#playhead').value>940)
    const rect=await panel.boundingBox()
    const frames=[]
    for(const [i,t] of defaultClocks.entries()){
      const at=Math.round(t*1000)
      await dial.evaluate((e,v)=>{
        e.value=v
        e.dispatchEvent(new Event('input',{bubbles:true}))
        e.dispatchEvent(new Event('change',{bubbles:true}))
      },at)
      await page.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res))))
      assert.equal(+await dial.inputValue(),at)
      const name='screens/'+tag+'-'+i+'.png'
      await page.screenshot({path:name,clip:rect})
      if(i===3)await page.screenshot({path:'screens/'+tag+'-full.png'})
      frames.push(at)
    }
    assert.deepEqual(errors,[])
    execFileSync('ffmpeg',['-v','error','-y','-threads','1','-i','screens/'+tag+'-%d.png','-vf','tile='+'2x5'+':padding=2:margin=1','-frames:v','1','screens/'+tag+'.png'])
    log.push({tag,take,rect,frames})
    console.log(JSON.stringify(log.at(-1)))
  }
  await page.close()
 }
}finally{
  await writeFile('.cache/preview.json',JSON.stringify(log,null,2))
  await br.close()
  await server.close()
}
