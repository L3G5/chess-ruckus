import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
export const engine=process.argv[2]??'chromium'
export const path='work/critic-tables/'
mkdirSync(path+'screens',{recursive:true})
export const stamp=(...data)=>console.log(new Date().toISOString().slice(11,19),...data)
export async function shot(p,id){
  await p.waitForTimeout(270)
  return p.screenshot({path:path+'screens/'+engine+'-'+id+'.png',timeout:10000})
}
export const text=(p,s='dialog')=>p.locator(s).innerText()
export const click=(p,s)=>p.locator(s).click()
export const action=(p,a)=>click(p,'dialog [data-do="'+a+'"]')
export const nav=(p,a)=>click(p,'nav [data-do="'+a+'"]')
export const field=(p,key,value)=>click(p,'[data-field="'+key+'"][data-value="'+value+'"]')
export const key=(p,k)=>p.keyboard.press(k)
export const resize=(p,width,height)=>p.setViewportSize({width,height})
export const wait=async(p,fn,arg)=>p.waitForFunction(fn,arg,{polling:60})
export const ready=p=>wait(p,()=>!game.menu.open&&!game.main.busy&&!game.main.dirty&&!game.match.waiting&&!game.match.disconnected&&!game.tween&&!game.switching)
export const state=p=>p.evaluate(()=>({
  mode:game.menu.open&&game.menu.mode,lang:document.documentElement.lang,
  seat:game.room?.frame?.you,online:game.room?.frame?.online,held:game.room?.frame?.held,error:game.room?.problem,
  paused:game.match.disconnected,waiting:game.match.waiting,selection:game.selection,active:document.activeElement.id||document.activeElement.dataset.do||document.activeElement.tagName,
  view:game.match.view,side:game.match.options.side,turn:game.match.home.turn,
  bottom:Math.cos(stage.yaw)<0?'b':'w', label:document.querySelector('#turn')?.textContent,
  title:document.querySelector('#modal-title')?.textContent,partner:document.querySelector('#b-turn')?.textContent,
  round:game.room?.frame?.round,room:game.room?.record?.turns.length,busy:game.main.busy,
  plays:game.match.turns.map(t=>t.board+':'+t.result.san),done:game.match.outcome,
  bots:game.jobs.map(x=>!!x),status:document.querySelector('.room-status')?.textContent,
  spoken:document.querySelector('#live')?.textContent,cursor:document.querySelector('#board').getAttribute('aria-label')
}))
export async function tap(p,sq){
  const {x,y,touch}=await p.evaluate(sq=>{
    const r=document.querySelector('#board').getBoundingClientRect(),q=stage.where('abcdefgh'.indexOf(sq[0])+8*(+sq[1]-1),0)
    return {x:r.x+q.x,y:r.y+q.y,touch:navigator.maxTouchPoints>0}
  },sq)
  if(touch)await p.touchscreen.tap(x,y)
  else await p.mouse.click(x,y)
}
export const count=p=>p.evaluate(()=>game.match.moves(game.match.view).length)
export async function move(p,from,to,skip=false) {
  await ready(p)
  const n=await count(p)
  if(from.startsWith('@'))await click(p,'[data-drop="'+from.slice(1)+'"]')
  else await tap(p,from)
  await tap(p,to)
  if(!skip)await wait(p,n=>game.match.moves(game.match.view).length===n+1,n)
}
export const sync=(pages,n)=>Promise.all(pages.map(p=>wait(p,n=>game.match.turns.length===n&&!game.match.waiting,n)))
export async function start(p,mode,lineup='four',side='b',rotate=true,tag=''){
  await nav(p,'new'); await field(p,'players',mode); await field(p,'variant','bughouse'); await field(p,'lineup',lineup)
  if(await p.locator('[data-field=side]').count())await field(p,'side',side)
  if(await p.locator('[data-field=level]').count())await field(p,'level','casual')
  const toggle=p.locator('[name=turnBoard]')
  if(await toggle.count()&&await toggle.isChecked()!==rotate) await click(p,'label:has([name=turnBoard])')
  if(tag){stamp(await text(p));await shot(p,tag)}
  await action(p,'apply')
  if(mode==='local')await ready(p)
  else await p.locator('#manual-link').waitFor({state:'attached'})
}
export async function lab(fn,port=5562){
  process.env.RUCKUS_BROWSER=engine
  const b=await browser(['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
  const v=await createServer({cacheDir:path+'.cache/'+port,server:{host:'127.0.0.1',port,hmr:false,strictPort:true},logLevel:'error'})
  const pages=[],errors=[]
  try{
    await v.listen()
    const base=v.resolvedUrls.local[0]
    const ctx=await b.newContext({viewport:{width:1000,height:700},reducedMotion:'reduce',hasTouch:engine!=='firefox',isMobile:engine!=='firefox',locale:'ru-RU'})
    await ctx.route(/^https?:\/\//,r=>r.request().url().startsWith(base)?r.continue():r.abort())
    await ctx.routeWebSocket(/^wss?:\/\//,ws=>ws.close())
    const add=async(url=base+'?lang=ru',width=390,height=844,full=false)=>{
      const p=await ctx.newPage()
      pages.push(p)
      p.setDefaultTimeout(19000)
      await resize(p,width,height)
      if(full)await p.emulateMedia({reducedMotion:'no-preference'})
      p.on('pageerror',e=>{errors.push(e.message);stamp('Page error',e.message)})
      p.on('console',m=>{if(m.type()==='error'&&!/WebSocket|ERR_FAILED/.test(m.text()))stamp('Console error',m.text().slice(0,200))})
      await p.goto(url)
      await wait(p,()=>!!window.game||document.querySelector('.fatal'))
      assert.equal(await p.locator('.fatal').count(),0)
      return p
    }
    const join=async(host,w=390,h=844,full=false)=>{
      const p=await add(await host.locator('#manual-link').inputValue(),w,h,full)
      await action(p,'apply')
      await wait(p,()=>!!game.room?.frame)
      return p
    }
    const launch=async host=>{
      await action(host,'launch')
      await Promise.all(pages.filter(p=>!p.isClosed()).map(p=>wait(p,()=>game.match.online&&!game.menu.open)))
    }
    stamp(engine,b.version(),base)
    await fn({ctx,base,pages,add,join,launch})
    assert.deepEqual(errors,[])
    stamp('Completed')
  }catch(err){
    for(const [i,p] of pages.entries())if(!p.isClosed()){
      stamp(i,await state(p).catch(()=>null));await shot(p,'failure-'+port+'-'+i).catch(()=>{})
    }
    throw err
  }finally{await b.close();await v.close()}
}
