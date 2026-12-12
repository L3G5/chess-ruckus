import {start,go} from './start.mjs'
import assert from 'node:assert/strict'
await start(async p=>{
 await go(p,{cheeky:true})
 await p.keyboard.press('l')
 await p.waitForSelector('#preview')
 const issues=await p.evaluate(()=>{
   const l=game.menu.library,t=l.theatre,s=t.stage
   const issues=[]
   function data(){
     const matrices=[]
     const read=o=>{if(o.isMesh)matrices.push(...o.matrixWorld.elements)}
     s.scene.updateMatrixWorld(true)
     for(const a of s.actors.values())a.model.root.traverseVisible(read)
     s.props.root.traverseVisible(read)
     return matrices
   }
   for(const style of ['court','medieval','modern','festival']){
     for(const id of ['slap','q2','n10','bxr','pxq','rxn','kxn','castle960','pass']){
       const clip=l.clips.find(c=>c.id===id)
       t.load(clip,style,43)
       t.draw(.455)
       const first=data(),before=s.camera.position.clone()
       t.orbit(1.45,.35,1.1)
       const after=data()
       if(before.distanceTo(s.camera.position)<1||first.length!==after.length||first.some((v,i)=>Math.abs(v-after[i])>1e-6)) issues.push({style,id})
     }
   }
   return issues
 })
 console.log('Unexpected camera or model movement',issues)
 assert.deepEqual(issues,[])
})
