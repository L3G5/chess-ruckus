import {browser} from '../qa/browser.mjs'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const tabs=process.env.LOCAL_ROOM==='tabs'
const base=process.env.LOCAL_ROOM?'http://127.0.0.1:5628/':'https://l3g5.github.io/chess-ruckus/'
const here=fileURLToPath(new URL('.',import.meta.url))
const screens=here+'screens/'
const started=Date.now(), players=new WeakMap()
export const log=(...args)=>console.log(((Date.now()-started)/1000).toFixed(1)+'s',...args)
export const name=p=>players.get(p).name
export const desk={width:1280,height:800},phone={width:390,height:844}
export const dlg=(p,a)=>p.locator('dialog [data-do="'+a+'"]').click()
export const nav=(p,a)=>p.locator('nav [data-do="'+a+'"]').click()
const field=(p,k,v)=>p.locator('dialog [data-field="'+k+'"][data-value="'+v+'"]').click()
const active=p=>p.locator('dialog[open]').waitFor({state:'hidden'})
const seat=p=>p.locator('.room-seat.self').getAttribute('data-chair')
export const val=(p,sel)=>p.locator(sel).textContent()
export const all=(ps,f)=>Promise.all(ps.map(f))
export const wait=(p,sel,re)=>p.locator(sel).filter({hasText:re}).waitFor({state:'attached'})
export const yours=p=>wait(p,'#turn',/Your move|Ваш ход/)
export const theirs=p=>wait(p,'#turn',/Their move|Ход соперника/)
export const stepDone=(p,san)=>wait(p,'#last:not([hidden]) span',new RegExp(' '+san.replace(/[+#]/g,'\\$&')+'$'))
export async function snap(p,file) {
 const x=players.get(p)
 const sensitive=p.locator('.invite strong:visible,#manual-link:visible,#join-code:visible,#pair-input:visible,#pair-output:visible')
 if(await sensitive.count()&&p.context().browser().browserType().name()!=='chromium')return
 await p.screenshot({path:screens+x.test+'-'+file+'.png',mask:[sensitive],
   style:'.invite strong,#manual-link,#join-code,#pair-input,#pair-output{visibility:hidden!important}'})
}
const allSeats=ps=>all(ps,seat)
async function swap(ps) {
 const [h,b,a]=ps
 const initial=['Aw','Bb','Ab','Bw']
 assert.deepEqual(await allSeats(ps),initial)
 assert.equal(await h.locator('dialog [data-do^=swap-]').count(),0)
 const proposal=async(p,s)=>{
   await dlg(p,'swap-'+s)
   await all(ps,x=>x.locator('.seat-change').waitFor())
   assert.deepEqual(await allSeats(ps),initial)
 }
 const answer=async(p,decision)=>{
   await p.locator('.seat-change [data-do^="'+decision+'-"]').click()
   await all(ps,x=>x.locator('.seat-change').waitFor({state:'hidden'}))
 }
 await proposal(b,'Ab')
 await answer(a,'decline')
 assert.deepEqual(await allSeats(ps),initial)
 await proposal(a,'Bb')
 log('Offer',await val(b,'.seat-change p'),await val(a,'.seat-change p'))
 await snap(b,'swap-request')
 await answer(b,'accept')
 assert.deepEqual(await allSeats(ps),['Aw','Ab','Bb','Bw'])
 await snap(b,'swapped')
 log('Guests declined then accepted exchange, now',await allSeats(ps))
}
const browserArgs=['--disable-http2','--disable-quic','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']
async function launch(engine) {
 if(engine==='chromium')return browser(browserArgs)
 const pw=await import(process.env.RUCKUS_DRIVER||'playwright')
 const path=process.env['RUCKUS_'+engine.toUpperCase()+'_EXECUTABLE']||process.env.RUCKUS_EXECUTABLE
 return pw[engine].launch({executablePath:path,headless:true})
}
const clean=x=>String(x).replace(/[A-Z2-9]{5}-[A-Z2-9]{5}-[A-Z2-9]{5}/g,'[room]')
const summary=p=>p.evaluate(()=>{
 const txt=s=>document.querySelector(s)?.innerText
 return [document.documentElement.lang,txt('#turn'),txt('#last:not([hidden])'),txt('#player'),txt('#my-pocket'),txt('#team-live'),txt('#b-turn'),txt('#live'),txt('dialog[open] #modal-title'),txt('.room-status'),txt('.room-title'),txt('.room-seat.self'),txt('#notice:not([hidden])'),document.querySelector('#board')?.getAttribute('aria-label')]
})
async function end(p) {
 if(!p||p.isClosed()||!new URL(p.url()).hash.startsWith('#room='))return
 if(await p.locator('dialog.result[open]').isVisible())await dlg(p,'room')
 else if(!await p.locator('dialog [data-do=leave]').isVisible()){
   await p.keyboard.press('Escape')
   await nav(p,'room')
 }
 await dlg(p,'leave')
 if(await p.locator('dialog [data-do=exit]').isVisible())await dlg(p,'exit')
 await p.locator('dialog [data-field=players]').first().waitFor()
 log('Host ended room')
}
export async function room({variant='bughouse',lineup='four',side='w',lang='en',test,engines=[],sizes=[],trade=false,replace=false},run) {
 await mkdir(screens,{recursive:true})
 if(process.env.LOCAL_ROOM==='wifi'){
   const {direct}=await import('../room-direct/rooms.mjs')
   return direct({variant,lineup,side,lang,test,engines,sizes,trade},run,{players,launch,field,active,swap,allSeats,end})
 }
 const n=variant==='bughouse'&&lineup==='four'?4:2
 const errors=[],ps=[],bs=new Map()
 const open=async(i,engine=engines[i]||'chromium')=>{
   if(!bs.has(engine))bs.set(engine,await launch(engine))
   const b=bs.get(engine)
   const ru=i%2?lang==='en':lang==='ru'
   const viewport=sizes[i]||(i===1||i===2?phone:desk)
   const context=tabs&&i?ps[0].context():await b.newContext({locale:ru?'ru-RU':'en-US',reducedMotion:'reduce',viewport})
   if(tabs&&!i){
     await context.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort())
     await context.routeWebSocket(/^wss?:\/\/(?!127\.0\.0\.1:5628\/)/,s=>s.close())
   }
   const p=ps[i]=await context.newPage()
   if(tabs&&i)await p.setViewportSize(viewport)
   p.setDefaultTimeout(45000)
   p.setDefaultNavigationTimeout(180000)
   players.set(p,{test,name:'P'+(i+1),lang:ru?'ru':'en'})
   p.on('pageerror',err=>{errors.push(err.message);log(name(p),'page error',clean(err.message))})
   p.on('requestfailed',r=>{if(r.resourceType()==='script'||r.resourceType()==='document')log(name(p),'load failure',r.resourceType(),clean(r.failure()?.errorText))})
   p.on('console',m=>{if(m.type()==='error')log(name(p),'browser error',clean(m.text().replace(/https?:[^ ]+|wss?:[^ ]+/g,'[url]').slice(0,140)))})
   const r=await p.goto(base,{waitUntil:'commit'})
   assert.equal(r.status(),200)
   await p.locator('nav [data-do=new]').waitFor({timeout:180000})
   const expected=players.get(p).lang
   if(await p.locator('html').getAttribute('lang')!==expected)await nav(p,'locale')
   assert.equal(await p.locator('html').getAttribute('lang'),expected)
   log(name(p),b.browserType().name(),b.version(),expected,await p.locator('script[src]').first().getAttribute('src'))
   return p
 }
 try {
   // By default each player has an independent profile. The local tabs option
   // isolates one browser from external requests and exercises BroadcastChannel.
   if(!tabs&&n===4&&engines.length===0){
     // Four cold visits can outlast a whole match if we wait for each in turn.
     bs.set('chromium',await launch('chromium'))
     await Promise.all(Array.from({length:n},(_,i)=>open(i)))
   }else{
     for(let i=0;i<n;i++)await open(i)
   }
   const h=ps[0]
   await nav(h,'new')
   await field(h,'players','online')
   await field(h,'variant',variant)
   if(variant==='bughouse'){
     await field(h,'lineup',lineup)
     if(lineup==='team')await field(h,'level','casual')
   }
   if(variant==='chess960')await h.locator('#scharnagl').fill('3')
   await field(h,'side',side)
   await dlg(h,'apply')
   if(tabs)await h.locator('.invite strong').waitFor()
   else await h.locator('.room-status').filter({hasText:/Waiting for players|Ждём игроков/})
     .waitFor({state:'attached',timeout:150000})
   const url=h.url()
   assert.equal(new URL(url).pathname,new URL(base).pathname)
   assert(new URL(url).hash.startsWith('#room='))
   const code=await val(h,'.invite strong')
   assert.equal(new URL(url).hash,'#room='+code)
   const fresh=async(p,engine,restart=false)=>{
     const i=ps.indexOf(p)
     assert(i>0,'Only a guest can be replaced in this test')
     await p.context().close()
     if(restart){
       const previous=bs.get(engine)
       assert.equal(previous.contexts().length,0)
       await previous.close()
       bs.delete(engine)
       log('Closed separate',engine,'process. Launching new process')
     }
     const replacement=await open(i,engine)
     await replacement.goto(url,{waitUntil:'commit'})
     await replacement.locator('#join-code').waitFor({timeout:180000})
     assert.equal(await replacement.locator('#join-code').inputValue(),code)
     return replacement
   }
   log('Created',await val(h,'.room-title h3'))
   for(let i=1;i<n;i++) {
     let p=ps[i]
     if(i===1) {
       await p.goto(url,{waitUntil:'commit'})
       await p.locator('#join-code').waitFor({timeout:180000})
       if(await p.locator('html').getAttribute('lang')!==players.get(p).lang)await dlg(p,'locale')
       assert.equal(await p.locator('#join-code').inputValue(),code)
     }else{
       await nav(p,'new')
       await field(p,'players','online')
       await field(p,'access','join')
       await p.locator('#join-code').fill(i===2?code:url)
     }
     log(name(p),'clicking Join room')
     await dlg(p,'apply')
     const retry=p.locator('dialog [data-do=retry]')
     const connected=p.locator('.room-title span')
     await retry.or(connected).first().waitFor({timeout:130000})
     if(await retry.isVisible()){
       log(name(p),'first Join showed',await val(p,'.room-status'),'clicking Reconnect')
       await retry.click()
       if(replace&&i===1){
         await retry.waitFor({state:'hidden'})
         await retry.or(connected).first().waitFor({timeout:130000})
         if(await retry.isVisible()){
           log(name(p),'retry failed, opening fresh profile in same browser')
           await dlg(p,'leave')
           p=await fresh(p)
           log(name(p),'fresh profile clicking Join room')
           await dlg(p,'apply')
         }
       }
     }
     await wait(p,'.room-title span',(i+1)+' / '+n)
     await wait(h,'.room-title span',(i+1)+' / '+n)
     log(name(p),'joined via',i===1?'address':i===2?'typed code':'pasted invitation',await seat(p),await val(p,'.room-status'))
   }
   await all(ps,p=>wait(p,'.room-title span',n+' / '+n))
   if(trade)await swap(ps)
   const seats=await allSeats(ps)
   const bySeat=Object.fromEntries(seats.map((s,i)=>[s,ps[i]]))
   assert.equal(seats[0],'A'+side)
   assert.equal(new Set(seats).size,n)
   await snap(h,'lobby')
   await dlg(h,'launch')
   await all(ps,async (p,i)=>{
     await active(p)
     await p.locator('nav [data-do=room]').waitFor()
     assert.equal(await p.locator('#player').getAttribute('data-color'),seats[i][1])
     if(variant==='bughouse')assert.equal((await val(p,'#turn'))[0],seats[i][0])
   })
   log('Launched',seats,await all(ps,p=>val(p,'#turn')))
   await run({ps,h,...bySeat,seats,fresh})
   assert.deepEqual(errors,[])
   log('Passed gameplay checks')
 }catch(e){
   log('FAILED',clean(e.stack))
   await all(ps,async(p,i)=>{
     if(!p||p.isClosed())return
     log(name(p),clean(JSON.stringify(await summary(p).catch(()=>null))))
     await snap(p,'error-'+i).catch(()=>{})
   })
   process.exitCode=1
 }finally{
   try{if(ps[0]){ps[0].setDefaultTimeout(3500);await end(ps[0])}}catch(e){log('Host exit fallback to closing browser',clean(e.message).slice(0,135))}
   await Promise.allSettled([...bs.values()].map(b=>b.close()))
   log('Browser profiles closed')
 }
}
