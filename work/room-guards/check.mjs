import {checkDismissal} from './interact.mjs'
import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import assert from 'node:assert/strict'

const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false},logLevel:'error'})
await server.listen()
const client=await browser()
try{
  const p=await client.newPage({hasTouch:true,reducedMotion:'reduce',viewport:{width:320,height:568}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(server.resolvedUrls.local[0]+'?lang=ru')
  if(process.env.TRACE_DISMISS){
    p.on('console',m=>{if(m.text().startsWith('event'))console.log(m.text())})
    p.setDefaultTimeout(6000)
    await p.evaluate(()=>['beforetoggle','pointerdown','pointerup','mousedown','mouseup','click','touchstart','touchend','pointercancel'].forEach(type=>
      document.addEventListener(type,e=>console.log('event',type,e.target.id||e.target.tagName,
        e.clientX|0,e.clientY|0,!!game.hud.rootPopover,game.match.view),true)))
  }
  await checkDismissal(p)
  assert.deepEqual(errors,[])
  console.log(client.browserType().name(),'320px reserve dismissal, partner, Undo, swipe, Escape and intentional second drop OK')
}finally{
  await client.close()
  await server.close()
}
