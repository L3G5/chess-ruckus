import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {name,log,nav,dlg,all,wait,val,yours,stepDone} from './players.mjs'

const source=label=>label.match(/\b([a-h][1-8]),/)?.[1]
export async function aim(p,square) {
 const board=p.locator('#board')
 await board.focus()
 const label=()=>board.getAttribute('aria-label')
 const side=await p.locator('#player').getAttribute('data-color')
 for(let i=0;i<25;i++){
   const detail=await label(),at=source(detail)
   if(at===square)return detail
   let key='ArrowLeft'
   if(at) {
     const df=square.charCodeAt(0)-at.charCodeAt(0)
     const dr=Number(square[1])-Number(at[1])
     const d=(side==='w'?1:-1)*(df||dr)
     key=df?(d>0?'ArrowRight':'ArrowLeft'):(d>0?'ArrowUp':'ArrowDown')
   }
   await p.keyboard.press(key)
   if(at&&source(await label())===at)await p.waitForTimeout(100)
 }
 throw Error('Could not navigate to '+square+' from '+await label())
}
export async function choose(p,from){
 await yours(p)
 if(from.startsWith('@'))await p.locator('#my-pocket [data-drop="'+from.slice(1)+'"]').click()
 else{
   await aim(p,from)
   await p.keyboard.press('Enter')
 }
 await p.locator('#player.picked').waitFor()
 return p.locator('#player').getAttribute('aria-label')
}
export const legal=label=>/legal destination|можно ходить/.test(label)
export async function play(p,from,to,san){
 if(from!=='*')await choose(p,from)
 const before=await val(p,'#last span')
 const detail=await aim(p,to)
 assert(legal(detail),detail+' expected a legal destination for '+from+' to '+to)
 await p.keyboard.press('Enter')
 if(san)await stepDone(p,san)
 else await p.waitForFunction(before=>document.querySelector('#last span').textContent!==before,before)
 log(name(p),from+'-'+to,san||await val(p,'#last span'))
}
export const open=p=>p.locator('#ask-team').click()
export async function signal(p,code) {
 if(!await p.locator('#team-card').isVisible())await open(p)
 await p.locator('#team-card [data-signal="'+code+'"]').click()
 await p.locator('#team-card').waitFor({state:'hidden'})
 log(name(p),'pressed',code)
}
export async function privateUI(p) {
 assert.equal(await val(p,'#team-live'),'')
 assert.equal(await p.locator('#b-brief .signal-mark').count(),0)
 assert.match(await p.locator('#ask-team').getAttribute('aria-label'),/^(Team signals|Связь с напарником)$/)
 await open(p)
 await p.locator('#team-card').waitFor()
 assert.equal(await p.locator('#team-card .who-asks,#team-card .your-ask,#team-card .replies').count(),0)
 await p.locator('#team-card .pop-close').click()
}
export async function signalSeen(p,re){
 await wait(p,'#team-live',re)
 log(name(p),await val(p,'#team-live'))
}
export async function cleanSignal(p) {
 await p.waitForFunction(()=>!document.querySelector('#team-live').textContent)
}
export async function record(p) {
 if(await p.locator('dialog.result[open]').isVisible())await dlg(p,'moves')
 else await nav(p,'moves')
 const [d]=await Promise.all([p.waitForEvent('download'),dlg(p,'download')])
 const data=await readFile(await d.path(),'utf8')
 await d.delete()
 await p.locator('dialog .close[data-do=cancel]').click()
 return data
}
export async function compare(ps) {
 const records=await all(ps,record)
 assert.equal(new Set(records).size,1,records.join('\n---\n'))
 log('All',ps.length,'downloaded identical records',records[0].trim().split('\n').at(-1))
 return records[0]
}
export async function resign(p,ps) {
 await nav(p,'resign')
 await dlg(p,'giveup')
 await all(ps,x=>x.locator('dialog.result[open]').waitFor())
 const titles=await all(ps,x=>val(x,'#modal-title'))
 log('Results',titles)
 return titles
}
export async function rematch(ps,seats) {
 for(const [i,p] of ps.entries()){
   if(i>0)await wait(p,'dialog [data-do=again]',i+'/'+ps.length)
   await dlg(p,'again')
 }
 await all(ps,async(p,i)=>{
   await p.locator('dialog[open]').waitFor({state:'hidden'})
   assert.equal(await p.locator('#player').getAttribute('data-color'),seats[i][1])
   if(await p.locator('#partner').isVisible())assert.equal((await val(p,'#turn'))[0],seats[i][0])
 })
 log('All voted rematch, seats kept',seats)
}
