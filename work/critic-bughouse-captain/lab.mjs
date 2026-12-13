import {systemBrowser} from '../qa/browser.mjs'
import {fileURLToPath} from 'node:url'
import {mkdirSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {chromium} from 'playwright'
const {firefox}=await import(process.env.RUCKUS_DRIVER||'playwright')
import assert from 'node:assert/strict'
export const here=fileURLToPath(new URL('.',import.meta.url))
for(const d of ['.cache','screens'])mkdirSync(here+d,{recursive:true})
process.env.TMPDIR=here+'.cache'
const start=Date.now()
export const log=(...args)=>console.log(((Date.now()-start)/1000).toFixed(1),...args)
export const click=(p,s)=>p.locator(s).click()
export const nav=(p,key)=>click(p,'nav [data-do="'+key+'"]')
export const act=(p,key)=>click(p,'dialog [data-do="'+key+'"]')
export const tab=(p,key)=>click(p,'dialog [data-tab="'+key+'"]')
export const field=(p,key,value)=>click(p,'dialog [data-field="'+key+'"][data-value="'+value+'"]')
export const txt=(p,s)=>p.locator(s).textContent()
export const wait=(p,s,re)=>p.locator(s).filter({hasText:re}).waitFor({state:'attached'})
export const signal=async(p,key)=>{
 await click(p,'#ask-team')
 await click(p,'#team-card [data-signal="'+key+'"]')
}
export const shot=async(p,file)=>{
 await p.evaluate(()=>document.fonts.ready)
 assert.equal(await p.locator('dialog.room[open],#pair-input,#pair-output,#join-code,.invite strong').count(),0)
 await p.screenshot({path:here+'screens/'+file+'.png'})
}
export async function pause(p) {
 const btn=p.locator('[data-film="play"]')
 await btn.waitFor()
 if(/Pause|Пауза|Приостанов/.test(await btn.getAttribute('aria-label')))await btn.click()
 log('Player now offers',await btn.getAttribute('aria-label'))
}
export async function photo(p,board,square){
 const image=await p.locator('#opponent .medallion').screenshot()
 await nav(p,'cast')
 await field(p,'board',board)
 await field(p,'color',square[1]>4?'b':'w')
 await click(p,'[data-seat="'+((square[1]-1)*8+square.charCodeAt(0)-97)+'"]')
 await p.locator('#photo').setInputFiles({name:'friend.png',mimeType:'image/png',buffer:image})
 await act(p,'crop')
 await act(p,'apply')
 log('Fitted browser-local portrait to',board?'B':'A',square)
}
export const last=(p,san)=>wait(p,'#last:not([hidden]) span',new RegExp(' '+san.replace(/[+#]/g,'\\$&')+'$'))
export const state=p=>p.evaluate(()=>['#turn','#b-turn','#last:not([hidden])','#player','#team-live','#reserve-live','dialog[open] #modal-title','.record-news:not([hidden])','#notice:not([hidden])'].map(s=>document.querySelector(s)?.textContent).filter(Boolean).join(' / '))
export async function aim(p,to) {
 const board=p.locator('#board')
 await board.focus()
 const side=await p.locator('#player').getAttribute('data-color')
 for(let i=0;i<35;i++){
   const desc=await board.getAttribute('aria-label')
   const sq=desc.match(/([a-h][1-8]),/)?.[1]
   if(sq===to)return desc
   const df=sq?to.charCodeAt(0)-sq.charCodeAt(0):1
   const dr=sq?to[1]-sq[1]:0
   const delta=(df||dr)*(side==='w'?1:-1)
   await p.keyboard.press(df?delta>0?'ArrowRight':'ArrowLeft':delta>0?'ArrowUp':'ArrowDown')
   if(desc===await board.getAttribute('aria-label'))await p.waitForTimeout(100)
 }
 throw Error('Navigation missed '+to)
}
export const ready=p=>wait(p,'#turn',/Your move|Ваш ход|White to move|Black to move|Ход белых|Ход чёрных/)
export async function pick(p,from){
 await ready(p)
 if(from.startsWith('@'))await click(p,'.playable [data-drop="'+from.slice(1)+'"]')
 else{await aim(p,from);await p.keyboard.press('Enter')}
 await p.locator('.picked').first().waitFor()
}
export async function move(p,from,to,san){
 if(from!=='*')await pick(p,from)
 const desc=await aim(p,to)
 assert.match(desc,/legal destination|можно ходить/)
 await p.keyboard.press('Enter')
 await last(p,san)
 log((await txt(p,'#turn'))[0],from,to,san)
}
export async function save(p) {
 const [download]=await Promise.all([p.waitForEvent('download'),act(p,'download')])
 const file=await readFile(await download.path(),'utf8')
 await download.delete()
 return file
}
export async function setup(p,lineup,side,direct=true) {
 await nav(p,'new')
 await field(p,'players',direct?'online':'local')
 if(direct)await field(p,'access','wifi')
 if(lineup==='standard'||lineup==='chess960'){
   await field(p,'variant',lineup)
   if(lineup==='chess960')await p.locator('#scharnagl').fill('3')
 }else{
   await field(p,'variant','bughouse')
   await field(p,'lineup',lineup)
 }
 if(direct||lineup==='team')await field(p,'side',side)
 if(lineup==='team')await field(p,'level','casual')
 await field(p,'style','medieval')
 await act(p,'apply')
}
async function pair(host,guest,total,n) {
 const copy=async p=>{
   await act(p,'pair-copy')
   const text=await p.evaluate(()=>window.clipCopy)
   assert.ok(text&&text.length>45)
   return text
 }
 await act(host,'pair')
 await host.locator('.pairing[data-step=offer]').waitFor()
 await nav(guest,'new')
 await field(guest,'players','online')
 await field(guest,'access','join')
 await guest.locator('#join-code').fill(await copy(host))
 await wait(guest,'dialog [data-do=apply]',/Reply to host|Ответить ведущему/)
 await act(guest,'apply')
 await guest.locator('.pairing[data-step=answer]').waitFor()
 await host.locator('#pair-input').fill(await copy(guest))
 await act(host,'pair-submit')
 await wait(host,'.room-title span',n+' / '+total)
 await wait(guest,'.room-title span',n+' / '+total)
}
export async function lab(lineup,side,run,options={}){
 const n=lineup==='same'?1:lineup==='four'?4:2
 const site=await createServer({configFile:false,cacheDir:here+'.cache/vite-'+process.pid,logLevel:'error',server:{watch:null,hmr:false,host:'127.0.0.1',port:0}})
 await site.listen()
 const base=site.resolvedUrls.local[0]
 const browsers={},ps=[],errors=[]
 let phase='open'
 try{
   for(let i=0;i<n;i++){
     const engine=i===1&&options.firefox?'firefox':'chromium'
     browsers[engine]??=await (engine==='firefox'?firefox.launch({executablePath:process.env.RUCKUS_FIREFOX_EXECUTABLE}):chromium.launch({executablePath:systemBrowser(),args:['--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']}))
     const locale=i%2?'ru-RU':'en-US'
     const viewport=options.sizes?.[i]??(i===1?{width:390,height:844}:{width:1000,height:720})
     const ctx=await browsers[engine].newContext({viewport,locale,reducedMotion:options.full?.includes(i)?'no-preference':'reduce'})
     await ctx.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.clipCopy=text}}}))
     await ctx.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort())
     await ctx.routeWebSocket(/^wss?:/,ws=>ws.close())
     const p=await ctx.newPage()
     ps.push(p)
     p.setDefaultTimeout(26000)
     p.on('pageerror',e=>errors.push(e.name))
     await p.goto(base)
     await p.locator('nav [data-do=new]').waitFor()
     log('Ready',i+1,engine,browsers[engine].version(),await p.locator('html').getAttribute('lang'))
   }
   const [host]=ps
   const seats=[]
   if(n>1){
     phase='pair'
     await setup(host,lineup,side)
     await wait(host,'.room-status',/Waiting for players/)
     for(let i=1;i<n;i++)await pair(host,ps[i],n,i+1)
     for(const p of ps)seats.push(await p.locator('.room-seat.self').getAttribute('data-chair'))
     log('Direct seats',seats)
     phase='launch'
     await act(host,'launch')
     await Promise.all(ps.map(p=>p.locator('nav [data-do=room]').waitFor()))
   }
   phase='game'
   await run({ps,host,...Object.fromEntries(seats.map((s,i)=>[s,ps[i]]))})
   assert.deepEqual(errors,[])
   log('Complete')
 }catch(e){
   process.exitCode=1
   log(phase,e.name,errors);if(phase==='open')log(e.message.split('\n')[0].slice(0,90))
   log((e.stack||'').split('\n').filter(l=>l.includes('/critic-bughouse-captain/')).map(l=>l.split('/critic-bughouse-captain/')[1]))
   if(phase==='game'){
     log(e.message.split('\n')[0].slice(0,100))
     for(const [i,p] of ps.entries()){
       log(await state(p).catch(()=>null))
       await shot(p,'error-'+lineup+'-'+i).catch(()=>{})
     }
   }
 }finally{
   await Promise.all(Object.values(browsers).map(b=>b.close()))
   await site.close()
 }
}
