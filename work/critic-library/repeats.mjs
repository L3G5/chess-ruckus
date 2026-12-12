import assert from "node:assert/strict"
import {start,go,shot} from './start.mjs'
await start(async p=>{
 await go(p)
 await p.evaluate(()=>{
   window.losses=[]
   document.querySelector('#board').addEventListener('webglcontextlost',e=>losses.push(String(e.statusMessage)))
 })
 for(let i=1; i<=30; ++i) {
   const state=await p.evaluate(async i=>{
     game.command('library')
     const l=game.menu.library
     l.load(l.clips.find(c=>c.id===['nxq','slap','castle','qxb'][i%4]),undefined,234)
     l.seek(.52)
     game.menu.cancel()
     await new Promise(requestAnimationFrame)
     return [stage.renderer.getContext().isContextLost(),window.losses]
   },i)
   if(i%4===0||state[0]||state[1].length)console.log(i,state)
   if(state[0])break
 }
 await p.waitForTimeout(500)
 console.log("Final",await p.evaluate(()=>[stage.renderer.getContext().isContextLost(),window.losses]))
 await shot(p,'main-repeated')
 assert.deepEqual(await p.evaluate(()=>[stage.renderer.getContext().isContextLost(),window.losses]),[false,[]])
})
