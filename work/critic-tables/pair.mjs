import {lab,start,shot,state,ready,nav,action,stamp,move,key,wait,text,sync} from './lab.mjs'
import assert from 'node:assert/strict'
const role=process.argv[3]||'guest'
await lab(async({add,join,launch,pages})=>{
 const host=await add(undefined,800,600,true)
 await start(host,'online','team','b',false)
 const guest=await join(host,390,844,false)
 await launch(host)
 await move(guest,'d2','d4')
 await sync(pages,3)
 await move(host,'e7','e5')
 await sync(pages,5)
 await Promise.all(pages.map(ready))
 stamp('Team plays',await state(host),await state(guest))
 const old=role==='guest'?guest:host
 const other=role==='guest'?host:guest
 await old.bringToFront()
 const t=Date.now()
 await old.reload()
 await wait(old,()=>!!window.game)
 stamp('After '+role+' refresh',await state(other))
 await action(old,role==='host'?'resume':'apply')
 await wait(old,()=>game.room&&(game.room.problem||game.room.frame))
 await old.waitForTimeout(1800)
 stamp('After '+role+' clicked resume',await state(old),await state(other))
 const online=async()=>await old.evaluate(()=>!!game.room?.complete)&&await other.evaluate(()=>!!game.room?.complete)
 if(!await online()){
   await nav(other,'room')
   stamp('Other room immediately',await text(other))
   await shot(other,role+'-room-other')
   if(!(await state(old)).mode)await nav(old,'room')
   await shot(old,role+'-room-self')
   stamp('Self room immediately',await text(old))
   if(await old.locator('[data-do=retry]').isVisible()){
     await action(old,'retry')
     await old.waitForTimeout(1000)
     stamp('First retry',await state(old), await state(other))
   }
   if(!await online()){
     await other.bringToFront()
     for(const after of [10000,20000,40000,60000,80000,95000,100000,107000,115000]){
        const remain=t+after-Date.now()
        if(remain>0)await other.waitForTimeout(remain)
        if(await online())break
        const own=await state(old),their=await state(other)
        stamp('Still reconnecting',Date.now()-t,own.error,own.status,own.online,their.error,their.status,their.online)
        if(their.paused&&await old.locator('dialog [data-do=retry]').isVisible()){
          await action(old,'retry'); await old.waitForTimeout(1000)
        }
     }
   }
   for(const p of pages)if((await state(p)).mode==='room')await key(p,'Escape')
 }
 stamp('Final recovery',Date.now()-t,await online())
 assert.equal(await online(),true)
 await sync(pages,5)
 await Promise.all(pages.map(ready))
 await move(guest,'g1','f3')
 await sync(pages,7)
 await nav(host,'resign')
 await action(host,'giveup')
 await Promise.all(pages.map(p=>p.locator('dialog.result[open]').waitFor()))
 for(const p of pages)stamp('Final result',(await state(p)).seat,await text(p))
 for(const p of pages)await action(p,'again')
 await Promise.all(pages.map(p=>wait(p,()=>game.room.frame.round===2&&!game.menu.open)))
 await sync(pages,1)
 stamp('Rematch with bots',await state(host))
},role==='guest'?5565:5566)
