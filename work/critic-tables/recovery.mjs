import {lab,start,shot,state,ready,nav,action,stamp,move,wait,text,sync} from './lab.mjs'
import assert from 'node:assert/strict'
const role=process.argv[3]||'guest'
const attempts=Number(process.argv[4]??3)
await lab(async({add,join,launch,pages})=>{
 let failures=0
 for(let i=1;i<=attempts;i++){
   const h=await add(undefined,640,450)
   await start(h,'online','team','w')
   const g=await join(h,360,640)
   await launch(h)
   await move(h,'e2','e4')
   await sync(pages,3)
   await Promise.all(pages.map(ready))
   const p=role==='host'?h:g,o=p===h?g:h
   await p.bringToFront()
   const t=Date.now()
   await p.reload()
   await wait(p,()=>!!window.game)
   const before=await state(o)
   await action(p,role==='host'?'resume':'apply')
   for(const after of [2200,4500,7200,9700]){
     if(Date.now()<t+after)await p.waitForTimeout(t+after-Date.now())
     if(await p.evaluate(()=>game.room?.complete)&&await o.evaluate(()=>game.room?.complete))break
   }
   const [fresh,uninterrupted]=await Promise.all([state(p),state(o)])
   stamp('Reloaded',role,i,'in',Date.now()-t,'ms, remaining tab previously',before.online,before.error,'now',uninterrupted.online,uninterrupted.error,'fresh tab',fresh.online,fresh.error)
   if(!(fresh.online?.length===2&&uninterrupted.online?.length===2&&!fresh.paused&&!uninterrupted.paused)){
     failures++
     for(const [who,tab] of [['host',h],['guest',g]]){
       if(!(await state(tab)).mode)await nav(tab,'room')
       await tab.waitForTimeout(400)
       await shot(tab,'reloaded-'+role+'-'+i+'-view-'+who)
       stamp(who,await text(tab))
     }
   }else{
     await sync(pages,3)
     await move(g,'e7','e5')
     await sync(pages,5)
   }
   await Promise.all(pages.map(tab=>tab.close()))
   pages.length=0
 }
 stamp('Failed',failures,'of',attempts)
 assert.equal(failures,0,'Reloaded tabs must rejoin without a long wait')
},5568)
