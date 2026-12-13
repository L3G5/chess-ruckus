import assert from 'node:assert/strict'
import {room,log,nav,dlg,wait,val,yours} from './players.mjs'
import {play,compare} from './controls.mjs'
const restart=process.argv.includes('restart')
const guest=restart||process.argv.includes('firefox')?'firefox':'chromium'
const test='rejoin-'+guest+(restart?'-restart':'')
await room({test,variant:'standard',engines:['chromium',guest]},async({ps,Aw,Ab,fresh})=>{
 await play(Aw,'e2','e4','e4')
 await play(Ab,'e7','e5','e5')
 await yours(Aw)
 log('Guest clicked Reload')
 const paused=wait(Aw,'#turn',/Paused/).then(()=>{log('Host sees Paused');return Date.now()})
 await Ab.reload({waitUntil:'commit'})
 await Ab.locator('#join-code').waitFor({timeout:180000})
 log('Guest sees Join room')
 const t=await paused
 log('Clicking Join room',Date.now()-t,'ms after pause')
 await dlg(Ab,'apply')
 const retry=Ab.locator('dialog [data-do=retry]')
 const arrived=Ab.locator('#last:not([hidden])')
 await retry.or(arrived).first().waitFor()
 const failed=await retry.isVisible()
 if(failed||restart){
   if(failed)log('Guest failed to return',await val(Ab,'.room-status'))
   else{
     log('Guest rejoined, guest leaving voluntarily before restart')
     await nav(Ab,'room')
   }
   await dlg(Ab,'leave')
   if(await Ab.locator('dialog [data-do=exit]').isVisible())await dlg(Ab,'exit')
   await nav(Aw,'room')
   if(failed)await dlg(Aw,'release-Ab')
   await wait(Aw,'.room-seat[data-chair=Ab] small',/Open/)
   const engine=restart?'firefox':'chromium'
   log('Black released. Using same invite in',engine)
   await Aw.locator('dialog .close').click()
   Ab=await fresh(Ab,engine,restart)
   log('New',engine,'guest clicking Join')
   await dlg(Ab,'apply')
   const again=Ab.locator('dialog [data-do=retry]')
   await again.or(Ab.locator('#last:not([hidden])')).first().waitFor()
   if(await again.isVisible()){
     log('Fresh process saw',await val(Ab,'.room-status'),'clicking Reconnect')
     await again.click()
   }
 }else log('Original guest rejoined')
 await yours(Aw)
 assert.match(await compare(ps),/1\. e4 e5 \*/)
 await play(Aw,'g1','f3','Nf3')
 await play(Ab,'b8','c6','Nc6')
 await yours(Aw)
 assert.match(await compare(ps),/1\. e4 e5 2\. Nf3 Nc6 \*/)
})
