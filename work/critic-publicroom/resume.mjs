import assert from 'node:assert/strict'
import {room,log,nav,dlg,wait,val,all,snap,yours,stepDone} from './players.mjs'
import {play,compare} from './controls.mjs'

const four=process.argv.includes('four')
const failed=process.argv.includes('failed')
const test='resume-'+(four?'four':'classic')+'-'+(failed?'failed':'proactive')
const variant=four?'bughouse':'standard'
const tokens=p=>p.locator('#my-pocket [data-drop]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label').split(', ').at(-1)))
const refresh=async p=>{
 const before=p.url()
 await p.reload({waitUntil:'commit'})
 await p.locator('#join-code').waitFor({timeout:180000})
 assert(p.url()===before,'Original invitation did not survive refresh')
}
const retry=p=>p.locator('dialog [data-do=retry]')
const arrived=p=>p.locator('#last:not([hidden])')
async function enter(p,act){
 log('Clicking',await val(p,'dialog [data-do='+act+']'))
 const since=Date.now()
 await dlg(p,act)
 if(act==='retry')await retry(p).waitFor({state:'hidden'})
 await retry(p).or(arrived(p)).first().waitFor({timeout:60000})
 const back=await arrived(p).isVisible()
 log('Guest after',Date.now()-since,'ms',back?await val(p,'#last span'):await val(p,'.room-status'))
 return back
}
await room({test,variant,engines:['chromium','firefox']},async({ps,Aw,Ab,Bw,Bb,seats})=>{
 const guest=ps[1]
 let names
 if(four){
   await nav(Ab,'locale')
   await Promise.all([play(Aw,'e2','e4','e4'),play(Bw,'c2','c4','c4')])
   await play(Ab,'d7','d5','d5')
   await play(Aw,'e4','d5','exd5')
   await play(Ab,'c7','c6','c6')
   await play(Aw,'d5','c6','dxc6')
   await Bb.locator('#tray-open').waitFor()
   await Promise.all([stepDone(Ab,'dxc6'),stepDone(Bw,'c4')])
   names=await tokens(Bb)
   assert.equal(new Set(names).size,2)
   log('Reserve before refresh',names)
 }else{
   await play(Aw,'e2','e4','e4')
   await play(Ab,'e7','e5','e5')
   await yours(Aw)
 }
 const before=await compare(ps)
 log('Refreshing guest tabs, keeping same profiles')
 await all(ps.slice(1),refresh)
 await wait(Aw,'#turn',/Paused/)
 log('Host sees Paused')
 let retryNeeded=false
 if(failed) {
   retryNeeded=!await enter(guest,'apply')
   if(!retryNeeded)await refresh(guest)
   else if(process.env.CHECK_HELP){
     await wait(guest,'.room-status',/Не удалось связаться с ведущим/)
     await wait(guest,'dialog .tip',/Вернуться ведущим/)
     await wait(guest,'dialog .tip',/Подключиться снова/)
     log('Guest saw recovery instructions in Russian')
   }
 }
 log('Refreshing host in original tab')
 await refresh(Aw)
 await Aw.locator('dialog [data-do=resume]').waitFor()
 log('Clicking Resume as host')
 await dlg(Aw,'resume')
 await wait(Aw,'#turn',/Paused/)
 await nav(Aw,'room')
 await wait(Aw,'.room-status',/Game paused until all players return/)
 for(const s of seats.slice(1))await Aw.locator('[data-do=release-'+s+']').waitFor()
 log('Host room shows all guest seats held',seats.slice(1))
 if(process.env.CHECK_HELP){
   await wait(Aw,'dialog .tip',/Resume as host/)
   await wait(Aw,'dialog .tip',/Local photos are cleared/)
   log('Host saw recovery instructions in English')
 }
 await snap(Aw,'held')
 await Aw.locator('dialog .close').click()
 const ok=await enter(guest,retryNeeded?'retry':'apply')
 if(!ok&&retryNeeded){
   log('Retry failed, refreshing original guest once more')
   await refresh(guest)
   assert(await enter(guest,'apply'))
 }else assert(ok,'Firefox did not recover')
 for(const p of ps.slice(2))assert(await enter(p,'apply'))
 await all(ps,async(p,i)=>{
   await wait(p,'#turn',/Your move|Their move|Ваш ход|Ход соперника/)
   await nav(p,'room')
   assert.equal(await p.locator('.room-seat.self').getAttribute('data-chair'),seats[i])
   await p.locator('dialog .close').click()
 })
 log('Same seats, all original tabs',seats)
 assert.equal(await compare(ps),before)
 if(four){
   assert.deepEqual(await tokens(Bb),names)
   await Bb.locator('#tray-open').click()
   await snap(Bb,'restored-pawns')
   await Bb.locator('[data-pick="1"]').click()
   assert.equal(await val(Bb,'#player h2'),names[1])
   await play(Bb,'*','d5','P@d5')
   await play(Bw,'c4','d5','cxd5')
   await Ab.locator('[data-drop="0"]').waitFor()
   assert.deepEqual(await tokens(Ab),[names[1]])
   await play(Ab,'@0','d3','P@d3')
   await play(Aw,'c2','d3','cxd3')
   await Bb.locator('#tray-open').waitFor()
   await stepDone(Ab,'cxd3')
   assert.deepEqual(await tokens(Bb),names)
   log('Both pawns back after second drop',names)
   assert.match(await compare(ps),/1b\. P@d5 2B\. cxd5 3a\. P@d3 4A\. cxd3 \*/)
 }else{
   await play(Aw,'g1','f3','Nf3')
   await play(Ab,'b8','c6','Nc6')
   await yours(Aw)
   assert.match(await compare(ps),/1\. e4 e5 2\. Nf3 Nc6 \*/)
 }
})
