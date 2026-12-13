import {createServer} from 'vite'
import {createServer as serve} from 'node:http'
import {mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {browser} from '../qa/browser.mjs'
import assert from 'node:assert/strict'
const dir=fileURLToPath(new URL('.',import.meta.url))
process.env.TMPDIR=dir+'.cache'
mkdirSync(dir+'.cache',{recursive:true})
mkdirSync(dir+'screens',{recursive:true})
// Local tabs communicate through the real BroadcastChannel transport.
// This fake registration never opens a socket or a WebRTC connection.
const mock=`
export class Peer {
  constructor() {
    this.events={}
    this.disconnected=false
    this.open=false
    this.destroyed=false
    this.fail=()=>{
      this.destroyed=true
      this.events.error({type:'network'})
    }
    this.up=()=>{
      this.open=true
      this.events.open()
    }
    const mode=top.__cloud||'up'
    if(mode==='up')setTimeout(this.up,20)
    if(mode==='out')setTimeout(this.fail,80)
  }
  on(event,fn){this.events[event]=fn}
  connect(){
    const events={}
    const channel={on(k,f){events[k]=f},close(){},send(){}}
    setTimeout(()=>events.error?.(),100)
    return channel
  }
  destroy(){this.destroyed=true}
}
`
export async function lab(run){
  const vite=await createServer({
    configFile:false,cacheDir:dir+'.cache/vite',logLevel:'error',
    server:{host:'127.0.0.1',middlewareMode:true,ws:false,hmr:false,watch:null},
    optimizeDeps:{exclude:['peerjs']},
    plugins:[{name:'local-only-room',enforce:'pre',
      resolveId(id){if(id==='peerjs')return '\0fake-room'},
      load(id){if(id==='\0fake-room')return mock}
    }]
  })
  const server=serve(vite.middlewares)
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const base='http://127.0.0.1:'+server.address().port+'/'
  console.log('Loopback only. PeerJS is simulated.')
  let client
  const errors=[]
  try{
    client=await browser(['--disable-background-networking','--enable-unsafe-swiftshader','--disable-renderer-backgrounding','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
    const c=await client.newContext({hasTouch:true,isMobile:true,viewport:portrait,reducedMotion:'reduce'})
    await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
    await c.routeWebSocket('**/*',()=>{})
    const open=async(lang='ru',size=portrait,href=base,cloud='up')=>{
      const url=new URL(href)
      url.searchParams.set('lang',lang)
      const p=await c.newPage()
      p.on('pageerror',e=>{errors.push(e.name)})
      p.setDefaultTimeout(14000)
      await p.addInitScript(v=>{window.__cloud=v},cloud)
      await p.setViewportSize(size)
      await p.goto(url.href)
      await p.waitForFunction(()=>!!window.game)
      return p
    }
    await run({open})
    assert.deepEqual(errors,[])
  }finally{
    await client?.close()
    server.close()
    await vite.close()
  }
}
export const portrait={width:320,height:568},land={width:568,height:320},tall={width:375,height:667}
export const tap=(p,s)=>p.locator(s).first().tap()
export const press=(p,x)=>tap(p,'dialog [data-do='+x+']')
export const nav=(p,x)=>tap(p,'nav [data-do='+x+']')
export const pick=(p,f,v)=>tap(p,'[data-field='+f+'][data-value="'+v+'"]')
export const wait=(p,c,a)=>p.waitForFunction(c,a)
export const ready=(p,n)=>wait(p,n=>game.room?.frame?.online.length===n,n)
export const seat=(p,s)=>wait(p,s=>game.room?.frame?.you===s,s)
export const playing=p=>wait(p,()=>game.room?.playing&&!game.menu.open)
export const create=async(p,variant='standard',lineup='team',side='w')=>{
  await nav(p,'new')
  await pick(p,'players','online')
  await pick(p,'variant',variant)
  if(variant==='bughouse')await pick(p,'lineup',lineup)
  if(variant==='chess960')await p.locator('#scharnagl').fill('3')
  await pick(p,'side',side)
  await press(p,'apply')
  await ready(p,1)
  return p.locator('#manual-link').inputValue()
}
export async function shot(p,file){
  file=(process.env.ROOM_SHOT_PREFIX||'').replace(/[^a-z0-9_-]/gi,'')+file
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForTimeout(250)
  // A native dialog can paint above Playwright's screenshot masks.
  await p.screenshot({
    path:dir+'screens/'+file+'.png',
    style:'.invite strong,#join-code,#manual-link{-webkit-text-security:disc!important;color:transparent!important;text-shadow:none!important}'
  })
}
export async function square(p,sq,above=0){
  const pos=await p.evaluate(({sq,above})=>{
    const {stage,canvas}=game.main
    const n=sq.charCodeAt(0)-97+(Number(sq[1])-1)*8
    const xy=stage.where(n,above),r=canvas.getBoundingClientRect(),x=r.x+xy.x,y=r.y+xy.y
    return {x,y,id:document.elementFromPoint(x,y)?.id}
  },{sq,above})
  assert.equal(pos.id,'board',sq+' hidden by '+pos.id)
  await p.touchscreen.tap(pos.x,pos.y)
}
export async function play(p,from,to){
  await wait(p,()=>game.match.playersTurn&&!game.main.busy&&!game.tween&&!game.menu.open)
  const n=await p.evaluate(()=>game.match.moves(game.match.view).length)
  await square(p,from,.25)
  await square(p,to)
  await wait(p,n=>game.match.moves(game.match.view).length>n,n)
  console.log('play',from,to)
}
