// Capture regular, in-game views for the README. Never load personal photos.
import {createServer} from 'vite'
import {browser} from './browser.mjs'
import {mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const staging='work/qa/screens/'
mkdirSync(staging,{recursive:true})
mkdirSync('docs',{recursive:true})
const v=await createServer({server:{host:'127.0.0.1',port:5344,hmr:false},logLevel:'warn'})
await v.listen()
const b=await browser()
try{
  const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.5})
  p.on('pageerror',e=>{throw e})
  const save=async name=>{
    const file=staging+'docs-'+name+'.png'
    await p.waitForTimeout(300)
    await p.screenshot({path:file,animations:'disabled'})
    execFileSync('ffmpeg',['-loglevel','error','-y','-i',file,'-c:v','libwebp','-quality','91',
      '-compression_level','6','-frames:v','1','docs/'+name+'.webp'])
    console.log('Captured',name)
  }
  await p.goto(v.resolvedUrls.local[0])
  await p.waitForFunction(()=>window.game?.time>75)
  await p.waitForLoadState('networkidle')
  const start=await p.evaluate(()=>{
    const g=window.game
    g.openingAt=0
    g.voice.hide()
    const pick=[12.5/32,.9999]
    const D=g.director.constructor
    const director=new D(g.match.initial,()=>pick.shift())
    const scene=director.opening(g.match.home,g.options)
    g.voice.say(scene,g.time,0,true)
    return {photos:g.photos.size,line:scene.lines[0].text}
  })
  assert.equal(start.photos,0)
  console.log(start.line)
  await save('board')
  await p.goto(v.resolvedUrls.local[0]+'?clip=rxq-encore&set=medieval&take=42')
  await p.waitForSelector('#preview')
  await p.waitForLoadState('networkidle')
  await p.evaluate(()=>{
    const head=document.querySelector('#playhead')
    head.value=463
    head.dispatchEvent(new Event('input'))
    document.activeElement.blur()
  })
  await save('library')
} finally {await b.close();await v.close()}
