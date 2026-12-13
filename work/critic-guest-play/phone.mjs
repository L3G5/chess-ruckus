import {fileURLToPath} from 'node:url'
import {mkdirSync} from 'node:fs'
import {createServer as http} from 'node:http'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const dir=fileURLToPath(new URL('.',import.meta.url))
mkdirSync(dir+'.cache',{recursive:true})
mkdirSync(dir+'screens',{recursive:true})
process.env.TMPDIR=dir+'.cache'

// The game connects tabs via its normal BroadcastChannel path. The registration
// stub never contacts PeerJS, including in the host's registration frame.
const registration=`
export class Peer {
  open=false
  listeners={}
  constructor(){setTimeout(()=>{this.open=true;this.listeners.open?.()},20)}
  on(type,cb){this.listeners[type]=cb}
  destroy(){this.destroyed=true}
  connect(){
    const callbacks={}
    setTimeout(()=>callbacks.error?.(),100)
    return {on(type,cb){callbacks[type]=cb},send(){},close(){}}
  }
}`
export async function phones(test,cache='vite') {
  const vite=await createServer({
    configFile:false,cacheDir:dir+'.cache/'+cache,logLevel:'silent',
    server:{port:0,host:'127.0.0.1',middlewareMode:true,ws:false,hmr:false,watch:null},
    optimizeDeps:{exclude:['peerjs']},
    plugins:[{name:'loopback-rooms',enforce:'pre',
      resolveId(id){if(id==='peerjs')return '\0registration'},
      load(id){if(id==='\0registration')return registration},
    }],
  })
  const local=http(vite.middlewares)
  await new Promise(resolve=>local.listen(0,'127.0.0.1',resolve))
  const base='http://127.0.0.1:'+local.address().port+'/'
  const errors=[]
  let client
  try {
    client=await browser(['--disable-background-networking','--disable-renderer-backgrounding',
      '--enable-unsafe-swiftshader','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
    const context=await client.newContext({viewport:narrow,hasTouch:true,isMobile:true,
      reducedMotion:'reduce',serviceWorkers:'block',acceptDownloads:false})
    await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
    await context.routeWebSocket('**/*',()=>{})
    await context.addInitScript(()=>{
      let copy=''
      Object.defineProperty(navigator,'clipboard',{value:{
        writeText:async text=>{copy=text},readText:async()=>copy,
      }})
    })
    const open=async(href=base+'?lang=en',size=narrow)=>{
      assert.equal(new URL(href).origin,new URL(base).origin)
      const p=await context.newPage()
      p.setDefaultTimeout(30000)
      p.on('pageerror',e=>{
        errors.push(e.name)
        const frame=(e.stack||'').match(/\/(?:src|work)\/[-a-z/.]+\.ts[:?][^\n )]*/i)?.[0].split('?')[0]
        console.log('Page error',e.name,frame)
      })
      await p.setViewportSize(size)
      await p.goto(href)
      await p.locator('nav [data-do=new]').waitFor()
      return p
    }
    console.log('Chromium',client.version())
    await test(open)
    assert.deepEqual(errors,[])
  }catch(e){
    // Keep all private invitation contents out of any diagnostic messages.
    console.error(e.name,e.message.split('\n')[0].replace(/https?:\S+|[A-Z2-9]{5}(?:-?[A-Z2-9]{5}){2}/g,'[redacted]'))
    console.error((e.stack||'').split('\n').filter(line=>line.includes('/critic-guest-play/') && line.startsWith('    at ')).join('\n'))
    process.exitCode=1
  }finally{
    await client?.close()
    local.close()
    await vite.close()
  }
}

export const narrow={width:320,height:568},land={width:568,height:320}
export const tap=(p,s)=>p.locator(s).first().tap()
export const act=(p,a)=>tap(p,'dialog [data-do='+a+']')
export const nav=(p,a)=>tap(p,'nav [data-do='+a+']')
export const choice=(p,k,v)=>tap(p,'[data-field='+k+'][data-value="'+v+'"]')
export const wait=(p,f,a)=>p.waitForFunction(f,a)
export const ready=(p,n)=>wait(p,n=>window.game?.room?.frame?.online.length===n,n)
export const read=(p,s)=>p.locator(s).first().innerText()
export const seat=p=>p.locator('.room-seat.self').getAttribute('data-chair')
export const signal=async(p,need)=>{
  await tap(p,'#ask-team')
  await tap(p,'#team-card [data-signal='+need+']')
}
export const paused=p=>wait(p,()=>game.match.disconnected)
export const live=p=>wait(p,()=>game.match.online&&!game.menu.open&&!game.match.disconnected)
export const settled=p=>wait(p,()=>!game.main.busy&&!game.tween&&!game.match.waiting&&!game.menu.open)
export const turn=p=>wait(p,()=>game.match.playersTurn&&!game.main.busy&&!game.tween&&!game.menu.open)
export async function lang(p,code){
  if(await p.locator('html').getAttribute('lang')!==code)
    await (await p.locator('dialog[open]').count()?act(p,'locale'):nav(p,'locale'))
}
export async function shot(p,name){
  await p.evaluate(()=>document.fonts.ready)
  // Use a temporary style inside the modal as screenshot masks can be behind
  // a dialog. No address bar or room/invitation text in the captures.
  await p.screenshot({path:dir+'screens/'+name+'.png',style:
    '.invite strong,#join-code,#manual-link,#pair-output,#pair-input{visibility:hidden!important}'})
}
export async function setup(h,players,lineup='four',side='w'){
  await nav(h,'new')
  await choice(h,'players',players)
  await choice(h,'variant','bughouse')
  await choice(h,'lineup',lineup)
  if(players==='online'||lineup==='team')await choice(h,'side',side)
  if(lineup==='team')await choice(h,'level','casual')
  await act(h,'apply')
  if(players==='online'){
    await ready(h,1)
    await act(h,'invite')
    const link=await h.evaluate(()=>navigator.clipboard.readText())
    assert.ok(!!link)
    return link
  }
}
export async function join(p,code='ru'){
  await p.locator('#join-code').waitFor()
  if((await p.locator('html').getAttribute('lang'))!==code)await act(p,'locale')
  await act(p,'apply')
  await p.locator('.room-seat.self, #game.tandem nav [data-do=room]:visible').first().waitFor()
  return p
}
export async function square(p,sq,elevation=0){
  const {x,y,ok}=await p.evaluate(({sq,elevation})=>{
    const {canvas,stage}=game.main
    const n=sq.charCodeAt(0)-97+(Number(sq[1])-1)*8
    const pt=stage.where(n,elevation),r=canvas.getBoundingClientRect(),x=r.x+pt.x,y=r.y+pt.y
    return {x,y,ok:document.elementFromPoint(x,y)===canvas}
  },{sq,elevation})
  assert.ok(ok,sq+' is covered')
  await p.touchscreen.tap(x,y)
}
export async function move(p,a,b){
  await turn(p)
  const count=await p.evaluate(()=>game.match.moves(game.match.view).length)
  if(a[0]==='@')await tap(p,'.playable [data-drop="'+a.slice(1)+'"]')
  else await square(p,a,.25)
  await square(p,b)
  await wait(p,n=>game.match.moves(game.match.view).length>n,count)
  console.log('Played',await read(p,'#last span'))
}
