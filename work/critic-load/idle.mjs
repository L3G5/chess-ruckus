import { preview } from 'vite'
import { browser } from '../qa/browser.mjs'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'

const path='work/critic-load/screens/'
const v=await preview({base:'/chess-ruckus/',build:{outDir:resolve(path,'dist')},preview:{host:'127.0.0.1',port:5378},logLevel:'warn'})
const b=await browser()
const root=v.resolvedUrls.local[0]
const [width,height]=(process.argv[2]||'390x844').split('x').map(Number)
const dpr=+(process.argv[3]||2)
try{
 for(const mode of process.argv.includes('--historical')?['stock','trial']:['current']){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr})
  await p.route(/^https?:/,async r=>{
   if(!r.request().url().startsWith(root))return r.abort()
   if(mode==='trial'&&r.request().url().match(/\/index-[\w-]+\.js$/)){
      const res=await r.fetch()
      const s=await res.text()
      // Test only, standing actors on the renderer's existing slow path.
      const from='this.stage.reduced||this.mini||this.stage.style==="court"'
      assert.equal(s.split(from).length,2)
      return r.fulfill({response:res,body:s.replace(from,from+'||this.stage.paint.slow')})
   }
   return r.continue()
  })
  const faults=[]
  p.on('pageerror',e=>faults.push(e.message))
  await p.addInitScript(()=>{
    window.tasks=[]
    if(PerformanceObserver.supportedEntryTypes.includes('longtask'))
       new PerformanceObserver(l=>tasks.push(...l.getEntries().map(e=>[e.startTime,e.duration]))).observe({entryTypes:['longtask']})
  })
  await p.goto(root+'?lang=ru',{waitUntil:'domcontentloaded'})
  await p.locator('#turn').waitFor()
  await p.keyboard.press('c')
  const render=await p.evaluate(()=>{
    const gl=document.querySelector('#board').getContext('webgl2')
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null
  })
  console.log({mode,render,width,height,dpr})
  for(const style of ['modern','festival','medieval','court']){
    await p.locator('[data-tab=sets]').click()
    await p.locator('[data-value='+style+']').click()
    await p.locator('[data-do=apply]').click()
    await p.waitForTimeout(1300)
    const measure=await p.evaluate(async()=>{
      const begin=performance.now()
      let last=begin
      const frames=[]
      await new Promise(resolve=>{
        const step=()=>{const t=performance.now();frames.push(t-last);last=t
        if(t-begin<2800)requestAnimationFrame(step);else resolve()}
        requestAnimationFrame(step)
      })
      frames.sort((a,b)=>a-b)
      const chunk=tasks.filter(([t])=>t>=begin)
      return {frames:frames.length,medianMs:Math.round(frames[Math.floor(frames.length/2)]),longestMs:Math.round(frames.at(-1)),
        longTasks:chunk.length,mainThreadBlockedMs:Math.round(chunk.reduce((sum,[t,duration])=>sum+duration,0)),intervalMs:Math.round(last-begin)}
    })
    const start=Date.now()
    await p.keyboard.press('c')
    await p.locator('.seat-grid').waitFor()
    console.log(style,JSON.stringify({...measure,menuOpenMs:Date.now()-start}))
    assert.deepEqual(faults,[])
  }
  await p.close()
 }
}finally{await b.close();await v.close()}
