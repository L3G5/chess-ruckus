import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const root='work/critic-friends/'
const prefix=process.argv[1].split('/').at(-1).replace('.mjs','')
const shots=root+'screens/'+prefix+'-'
mkdirSync(root+'screens',{recursive:true})
export const phone={width:390,height:844},tiny={width:320,height:568},desk={width:1280,height:800}
export const ready=p=>p.waitForFunction(()=>!game.menu.open&&!game.match.disconnected&&!game.match.waiting&&!game.main.busy&&!game.tween&&!game.handoff&&!game.main.dirty)
export const dlg=(p,a)=>p.locator('dialog [data-do="'+a+'"]').click()
export const nav=(p,a)=>p.locator('nav [data-do="'+a+'"]').click()
export const choose=(p,a,v)=>p.locator('[data-field="'+a+'"][data-value="'+v+'"]').click()
export const seat=p=>p.evaluate(()=>game.room?.frame?.you)
export async function snap(p,file) {
  await p.evaluate(()=>document.fonts.ready)
  await p.screenshot({path:shots+file+'.png'})
}
export async function desc(p){
  return await p.evaluate(()=>{
    const txt=id=>document.querySelector(id)?.innerText
    const tray=id=>Array.from(document.querySelectorAll(id+' :is(.take-token,.pocket-token)'),n=>n.getAttribute('aria-label'))
    const {match:m}=game
    return {lang:document.documentElement.lang,seat:game.room?.frame?.you,menu:game.menu.open&&game.menu.mode,
      board:m.view, turn:txt('#turn'),upper:[txt('#opponent'),txt('#them-pocket'),tray('#them-pocket')], lower:[txt('#player'),txt('#my-pocket'),tray('#my-pocket')],
      mini:txt('#partner'),miniTokens:tray('#b-reserve'),miniCheck:m.status(m.away).check, live:txt('#live'),
      selection:game.selection?.square??game.selection?.reserve?.id, history:m.turns.map(t=>(t.board?'B':'A')+t.result.san),
      blocked:game.main.busy||game.tween||m.waiting||m.disconnected,ended:m.outcome, error:game.room?.problem}
  })
}
export const summary=async(p,file)=>{await snap(p,file);console.log(file,JSON.stringify(await desc(p)))}
export async function hit(p,at) {
  const sq='abcdefgh'.indexOf(at[0])+8*(+at[1]-1)
  const {x,y,node}=await p.evaluate(s=>{
    const c=document.querySelector('#board').getBoundingClientRect(),pt=stage.where(s,0)
    const x=c.left+pt.x,y=c.top+pt.y
    return {x,y,node:document.elementFromPoint(x,y)?.id}
  },sq)
  assert.equal(node,'board',at+' not on board')
  if(process.env.TOUCH)await p.touchscreen.tap(x,y)
  else await p.mouse.click(x,y)
}
export async function play(p,from,to){
  await ready(p)
  const before=await p.evaluate(()=>game.match.moves(game.match.view).length)
  if(from.startsWith('@'))await p.locator('[data-drop="'+from.slice(1)+'"]').click()
  else if(from!=='*')await hit(p,from)
  await hit(p,to)
  await p.waitForFunction(n=>game.match.moves(game.match.view).length>n,before)
}
export async function sync(pages,n){
  await Promise.all(pages.map(p=>p.waitForFunction(n=>game.match.turns.length>=n,n)))
  await Promise.all(pages.map(ready))
  const history=await Promise.all(pages.map(p=>p.evaluate(()=>game.match.exportMoves())))
  assert.equal(new Set(history).size,1)
  console.log('Synced',pages.length,history[0].split('\n').at(-2))
}
export async function setup(p,players,lineup,side='w') {
  await nav(p,'new')
  await choose(p,'players',players)
  await choose(p,'variant','bughouse')
  if(players!=='cpu')await choose(p,'lineup',lineup)
  if(players==='online'||lineup==='team')await choose(p,'side',side)
  if(lineup==='team')await choose(p,'level','casual')
  await dlg(p,'apply')
}
export async function run(test,port,motion='reduce'){
  const vite=await createServer({server:{host:'127.0.0.1',port,strictPort:true,hmr:false},configFile:false,cacheDir:root+'vite-'+port,logLevel:'error'})
  await vite.listen()
  const origin=vite.resolvedUrls.local[0]
  const b=await browser(['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
  const pages=[],errors=[]
  try{
    const c=await b.newContext({hasTouch:!!process.env.TOUCH||process.env.RUCKUS_BROWSER!=='firefox',reducedMotion:motion,viewport:desk})
    await c.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort())
    await c.routeWebSocket(/.*/,ws=>ws.close())
    await c.addInitScript(()=>{Object.defineProperty(window,'RTCPeerConnection',{value:undefined})})
    const open=async (href=origin,lang='en',size=desk)=>{
      const url=new URL(href||origin)
      url.searchParams.set('lang',lang)
      const p=await c.newPage()
      p.setDefaultTimeout(18000)
      p.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)})
      pages.push(p)
      await p.setViewportSize(size)
      await p.goto(url.href)
      await p.waitForFunction(()=>window.game)
      return p
    }
    const room=async(lineup,side='w',sizes=[desk,phone,tiny,desk],beforeLaunch)=>{
      const h=await open(origin,'en',sizes[0])
      await setup(h,'online',lineup,side)
      const link=await h.locator('#manual-link').inputValue()
      for(let i=1;i<(lineup==='four'?4:2);i++){
        const guest=await open(link,i%2?'ru':'en',sizes[i])
        await dlg(guest,'apply')
        await guest.waitForFunction(n=>game.room?.frame?.online.length===n,i+1)
      }
      await h.waitForFunction(()=>game.room?.complete)
      const users=Object.fromEntries(await Promise.all(pages.map(async p=>[await seat(p),p])))
      console.log('Seats',Object.keys(users))
      await Promise.all([snap(h,'host-lobby'),snap(pages[1],'friend-lobby')])
      console.log('Full-room seat changes',await Promise.all(pages.map(p=>p.locator('[data-do^="seat-"]').count())))
      if(beforeLaunch)await beforeLaunch(users)
      await dlg(h,'launch')
      await Promise.all(pages.map(p=>p.waitForFunction(()=>game.match.online&&!game.menu.open)))
      return users
    }
    await test({open,pages,origin,room})
    assert.deepEqual(errors,[])
  }catch(error){
    for(const [i,p] of pages.entries())if(!p.isClosed()){
      await snap(p,'error-'+i).catch(()=>{})
      console.log('State',i,JSON.stringify(await desc(p).catch(()=>null)))
    }
    throw error
  }finally{await b.close();await vite.close()}
}
