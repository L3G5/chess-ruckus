import { browser } from './browser.mjs'
import { createServer } from 'vite'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'

// A background image can finish long after the game is ready on a cold connection.
// Sample the projected centers of all 32 empty squares, opening a second
// WebGL renderer during the swap. The top and bottom halves of the same map supply both woods.
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
await server.listen()
const b=await browser()
const engine=process.env.RUCKUS_BROWSER||'chromium'
const dir='work/qa/screens'
const before=process.argv.includes('--before')
mkdirSync(dir,{recursive:true})
try{
  const p=await b.newPage({viewport:{width:900,height:702},reducedMotion:'reduce'})
  const faults=[]
  p.on('pageerror',e=>faults.push(e.message))
  p.on('console',m=>{if(/INVALID_|WebGL.*error|THREE\.WebGL/i.test(m.text()))faults.push(m.text().slice(0,150))})
  let send
  const pause=new Promise(r=>{send=r})
  await p.route('**/art/woods.webp',async route=>{await pause;await route.continue()})
  await p.goto(server.resolvedUrls.local[0]+'?lang=ru',{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>window.stage?.where(27).x>1)
  const read=async(tag)=>{
    await p.waitForTimeout(180)
    await p.screenshot({path:dir+'/'+engine+'-grain-'+tag+'.png'})
    const groups=await p.evaluate(()=>{
      const scene=window.stage
      const c=document.querySelector('#board')
      const tmp=document.createElement('canvas')
      tmp.width=c.width;tmp.height=c.height
      const ctx=tmp.getContext('2d')
      ctx.drawImage(c,0,0)
      const groups=[[],[]]
      for(let i=16;i<48;i++){
        const {x,y}=scene.where(i)
        const pixels=ctx.getImageData(Math.round(x*c.width/c.clientWidth)-3,Math.round(y*c.height/c.clientHeight)-3,7,7).data
        let luma=0
        for(let k=0;k<pixels.length;k+=4)luma+=.2126*pixels[k]+.7152*pixels[k+1]+.0722*pixels[k+2]
        groups[(i+(i>>3))%2].push(Math.round(luma/49))
      }
      return groups
    })
    const mean=groups.map(g=>Math.round(g.reduce((a,b)=>a+b)/g.length))
    console.log(engine,tag,mean,'brightest dark',Math.max(...groups[0]),'darkest light',Math.min(...groups[1]))
    return {mean,contrast:Math.min(...groups[1])-Math.max(...groups[0])}
  }
  const first=await read(before?'before':'pending')
  await p.keyboard.press('l')
  await p.locator('#preview').waitFor()
  const done=p.waitForEvent('requestfinished',r=>r.url().endsWith('woods.webp'))
  send()
  await done
  await p.waitForFunction(async()=>{const m=await import('/src/art/finish.ts');return m.woodMap().image?.width>1000})
  await p.waitForTimeout(300)
  await p.keyboard.press('Escape')
  await p.locator('#preview').waitFor({state:'hidden'})
  const last=await read('ready')
  assert.ok(last.contrast>25)
  if(!before){
    assert.ok(first.contrast>25)
    assert.ok(first.mean.every((v,i)=>Math.abs(v-last.mean[i])<20))
  }
  assert.deepEqual(faults,[])
}finally{await b.close();await server.close()}
