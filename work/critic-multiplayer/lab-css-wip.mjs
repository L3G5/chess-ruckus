import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
const here='work/critic-multiplayer/'
mkdirSync(here+'screens',{recursive:true})
export const shot=(p,label)=>p.screenshot({path:here+'screens/'+label+'.png'})
export const btn=(p,id)=>p.locator('dialog [data-do="'+id+'"]').click()
export const nav=(p,id)=>p.locator('nav [data-do="'+id+'"]').click()
export const field=(p,id,v)=>p.locator('[data-field="'+id+'"][data-value="'+v+'"]').click()
export const state=p=>p.evaluate(()=>({
  active:game.menu.open&&game.menu.mode,side:game.match.options.side,view:game.match.view,seat:game.room?.frame?.you,
  online:game.room?.frame?.online,held:game.room?.frame?.held,problem:game.room?.problem,
  paused:game.match.disconnected,signal:game.room?.signal,waiting:game.match.waiting,selection:game.selection,
  done:game.match.outcome,label:document.querySelector('#turn')?.textContent,activeSide:game.match.home.turn,
  round:game.room?.frame?.round,room:game.room?.record?.turns.map(t=>t.board+':'+t.result.san),
  plays:game.match.turns.map(t=>t.board+':'+t.result.san),result:game.match.resultTitle(),
  aside:document.querySelector('#b-turn')?.textContent,
  notices:document.querySelector('#notice')?.hidden?undefined:document.querySelector('#notice')?.textContent,
  bots:game.jobs.map(x=>!!x), heading:document.querySelector('#modal-title')?.textContent,
  status:document.querySelector('.room-status')?.textContent,
}))
export const ready=p=>p.waitForFunction(()=>!game.menu.open&&!game.main.busy&&!game.main.dirty&&!game.match.waiting&&!game.match.disconnected&&!game.tween)
export async function clickSquare(p,sq){
  const {x,y}=await p.evaluate(sq=>{
    const box=game.main.canvas.getBoundingClientRect()
    const target=stage.where('abcdefgh'.indexOf(sq[0])+8*(Number(sq[1])-1),0)
    return {x:box.x+target.x,y:box.y+target.y}
  },sq)
  if(await p.evaluate(()=>navigator.maxTouchPoints>0))await p.touchscreen.tap(x,y)
  else await p.mouse.click(x,y)
}
export async function move(p,from,to,promo=false){
  await ready(p)
  const n=await p.evaluate(()=>game.match.moves(game.match.view).length)
  await clickSquare(p,from)
  await clickSquare(p,to)
  if(promo)await p.locator('dialog.promote').waitFor()
  else await p.waitForFunction(n=>game.match.moves(game.match.view).length===n+1,n)
}
export async function start(p,players,variant='standard',lineup='team',side='w',id=3){
  await nav(p,'new')
  await field(p,'players',players)
  await field(p,'variant',variant)
  if(variant==='bughouse')await field(p,'lineup',lineup)
  if(variant==='chess960')await p.locator('#scharnagl').fill(String(id))
  if(await p.locator('[data-field=side]').count())await field(p,'side',side)
  if(await p.locator('[data-field=level]').count())await field(p,'level','casual')
  if(await p.locator('[name=turnBoard]').count())await p.locator('[name=turnBoard]').setChecked(true,{force:true})
  await btn(p,'apply')
  if(players==='local')await ready(p)
}
export const sync=(pages,count)=>Promise.all(pages.map(p=>p.waitForFunction(n=>game.match.turns.length===n&&!game.match.waiting,count)))
export const joined=(p,count)=>p.waitForFunction(n=>game.room?.frame?.online.length===n,count)
export const fit=(p,width,height)=>p.setViewportSize({width,height})
export async function lab(fn,port=5451){
  const v=await createServer({resolve:{alias:{'./ui/language.css':process.cwd()+'/work/critic-multiplayer/empty.css'}},cacheDir:here+'cache-'+port,server:{host:'127.0.0.1',port,hmr:false,strictPort:true},logLevel:'error'})
  await v.listen()
  const base=v.resolvedUrls.local[0]
  const b=await browser(['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
  const ctx=await b.newContext({viewport:{width:1080,height:730},reducedMotion:'reduce',hasTouch:true})
  await ctx.route('**://0.peerjs.com/**',r=>r.abort())
  if(ctx.routeWebSocket)await ctx.routeWebSocket('wss://0.peerjs.com/**',ws=>ws.close())
  const pages=[]
  async function add(url=base,w=1080,h=730,full=false){
    const p=await ctx.newPage()
    pages.push(p)
    p.setDefaultTimeout(15000)
    await fit(p,w,h)
    if(full)await p.emulateMedia({reducedMotion:'no-preference'})
    p.on('pageerror',error=>console.log('PAGE ERROR',error))
    await p.goto(url)
    await p.waitForFunction(()=>window.game)
    return p
  }
  async function join(h,w=1024,height=720){
    let url=await h.locator('#manual-link').inputValue()
    const p=await add(url,w,height)
    await btn(p,'apply')
    await p.waitForFunction(()=>game.room?.frame)
    return p
  }
  async function launch(h){
    await h.locator('[data-do=launch]:enabled').waitFor()
    await btn(h,'launch')
    await Promise.all(pages.filter(p=>!p.isClosed()).map(p=>p.waitForFunction(()=>game.match.online&&!game.menu.open)))
  }
  try{await fn({pages,add,join,launch})}
  catch(e){
    for(const [i,p] of pages.entries())if(!p.isClosed()){
      console.log(i,await state(p).catch(()=>null))
      await shot(p,'failed-'+port+'-'+i).catch(()=>{})
    }
    throw e
  }finally{await b.close();await v.close()}
}
