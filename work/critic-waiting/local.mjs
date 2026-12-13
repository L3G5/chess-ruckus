import {readFileSync, readdirSync, mkdirSync, writeFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {gzipSync} from 'node:zlib'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'

export const home=fileURLToPath(new URL('.',import.meta.url))
for(const part of ['cache','screens','logs'])mkdirSync(home+part,{recursive:true})
process.env.TMPDIR=home+'cache'
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1'
const {browser}=await import('../qa/browser.mjs')
export const openBrowser=()=>browser(['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND,EXCLUDE 127.0.0.1','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-quic'])
export const types={html:'text/html;charset=utf-8',css:'text/css',js:'application/javascript',woff2:'font/woff2',svg:'image/svg+xml',webp:'image/webp'}
export const basePath='/chess-ruckus/'
export const save=(id,obj)=>writeFileSync(home+'logs/'+id+'.json',JSON.stringify(obj,null,2)+'\n')
export async function server({dir,intercept,raw=false,perFileK=0,minDelay=0}={}){
  const root=resolve(dir??process.env.DIST??(home+'../../dist'))
  const docs=new Map()
  for(const file of readdirSync(root,{recursive:true})){
    const ext=file.split('.').at(-1)
    if(!types[ext])continue
    const original=readFileSync(resolve(root,file))
    const gzip=!raw&&['html','css','js','svg'].includes(ext)
    const data=gzip?gzipSync(original,{level:6}):original
    const headers={
      'Content-Type':types[ext],'Content-Length':data.byteLength,
      'Cache-Control':ext==='html'?'no-store':'public, max-age=600',
      'Content-Security-Policy':"default-src 'self' blob: data: 'unsafe-inline' 'unsafe-eval'; connect-src 'self'",
      ...(gzip?{'Content-Encoding':'gzip'}:{}),
    }
    docs.set(basePath+file,{original,data,headers})
  }
  const requests=[]
  const app=createServer(async(req,res)=>{
    const u=new URL(req.url,'http://127.0.0.1')
    const path=u.pathname===basePath?basePath+'index.html':u.pathname
    const doc=docs.get(path)
    if(!doc)return res.writeHead(404).end()
    const file=path.slice(basePath.length)
    const log={file,time:Date.now(),retry:u.searchParams.has('retry')}
    requests.push(log)
    res.on('close',()=>{log.status=res.statusCode;log.duration=Date.now()-log.time;log.complete=res.writableFinished})
    if(intercept&&await intercept({req,res,doc,file,log,requests}))return
    if(minDelay)await wait(minDelay)
    if(res.destroyed)return
    res.writeHead(200,doc.headers)
    if(perFileK){
      const size=4096
      for(let i=0;i<doc.data.byteLength;i+=size){
        if(res.destroyed)return
        if(i)await wait(size*1000/perFileK/1024)
        res.write(doc.data.subarray(i,i+size))
      }
      return res.end()
    }
    res.end(doc.data)
  })
  app.listen(0,'127.0.0.1')
  await once(app,'listening')
  return {url:'http://127.0.0.1:'+app.address().port+basePath,docs,requests,close(){app.closeAllConnections();app.close()}}
}
export const profiles={
  local:{}, fast:{cpu:1,latency:40,down:1500000}, slow:{cpu:4,latency:150,down:200000},
  slowCPU:{cpu:4}, network:{latency:150,down:200000}, crawl:{cpu:4,latency:400,down:50000},
  delayed:{cpu:4,perFileK:128,minDelay:120}, weak:{cpu:6,latency:180,down:123000}
}
export async function phone(b,srv,profile='local',extra={}){
  const {cpu=1,down,latency}=profiles[profile]
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'ru-RU',deviceScaleFactor:2,serviceWorkers:'block',...extra})
  p.setDefaultTimeout(60000)
  const errors=[],unwanted=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(!r.url().startsWith(srv.url)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))unwanted.push(r.resourceType())})
  await p.routeWebSocket('**',ws=>{unwanted.push('socket');ws.close()})
  const cdp=await p.context().newCDPSession(p)
  await cdp.send('Network.enable')
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu})
  if(down)await cdp.send('Network.emulateNetworkConditions',{offline:false,latency,downloadThroughput:down,uploadThroughput:100000})
  await p.addInitScript(()=>{
    const marks={},tasks=[],shifts=[],frames=[],fonts=[],draws=[],taps=[]
    let last=0
    const now=()=>Math.round(performance.now())
    const mark=n=>{if(!(n in marks))marks[n]=now()}
    const q=s=>document.querySelector(s)
    window.probe={marks,tasks,shifts,frames,fonts,draws,taps,mark}
    document.addEventListener('DOMContentLoaded',()=>mark('dcl'))
    addEventListener('load',()=>mark('load'))
    document.addEventListener('pointerdown',e=>taps.push([now(),e.target.id||e.target.nodeName,e.target.closest?.('button')?.dataset.do]),true)
    for(const type of ['longtask','layout-shift','largest-contentful-paint']){
      if(PerformanceObserver.supportedEntryTypes.includes(type))
        new PerformanceObserver(list=>{
          for(const e of list.getEntries()){
            if(type==='longtask')tasks.push([Math.round(e.startTime),Math.round(e.duration)])
            else if(type==='layout-shift')shifts.push({t:Math.round(e.startTime),value:e.value,user:e.hadRecentInput,items:e.sources?.map(s=>[s.node?.id||s.node?.className||s.node?.nodeName,s.previousRect.toJSON(),s.currentRect.toJSON()])})
            else marks.lcp=Math.round(e.startTime)
          }
        }).observe({type,buffered:true})
    }
    for(const name of ['loading','loadingdone','loadingerror'])document.fonts.addEventListener(name,e=>fonts.push([now(),name,...(e.fontfaces??[]).map(f=>f.family)]))
    const orig=document.fonts.load
    document.fonts.load=function(...args){mark('fontLoad');return orig.apply(this,args)}
    const context=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(...args){
      const gl=context.apply(this,args)
      if(args[0]==='webgl2'&&gl&&!gl.seen){
        gl.seen=true
        const id=this.id
        mark('context-'+id)
        const info=gl.getExtension('WEBGL_debug_renderer_info')
        if(info)window.probe.renderer=gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
        const oldClear=gl.clear
        gl.clear=function(...params){
          mark('gl-'+id)
          if(draws.length<500)draws.push([now(),id,gl.drawingBufferWidth,gl.drawingBufferHeight])
          if(!('next-'+id in marks))requestAnimationFrame(()=>mark('next-'+id))
          return oldClear.apply(this,params)
        }
      }
      return gl
    }
    const sample=()=>{
      const t=now()
      if(last&&t-last>50)frames.push([last,t-last])
      last=t
      if(!marks.welcome&&q('#welcome'))mark('welcome')
      if(!marks.error&&q('.load-error'))mark('error')
      if(!marks.hud&&q('#turn')?.textContent)mark('hud')
      if(!marks.watch&&q('#watch:not([hidden])'))mark('watch')
      if(!marks.join&&q('#join-code'))mark('join')
      if(!marks.selected&&q('#player.picked'))mark('selected')
      if(!marks.move&&q('#last')?.textContent.includes('e4'))mark('move')
      if(!marks.advance&&q('#watch[hidden]')&&+q('#playhead')?.value>0)mark('advance')
      if(!marks.end&&+q('#playhead')?.value>=999)mark('end')
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  return {p,cdp,errors,unwanted}
}
export async function snapshot(p){
  return p.evaluate(()=>{
    const get=type=>performance.getEntriesByType(type)
    const resources=get('resource').map(r=>({file:r.name.split('/').at(-1),start:Math.round(r.startTime),first:Math.round(r.responseStart),end:Math.round(r.responseEnd),encoded:r.encodedBodySize,transfer:r.transferSize,status:r.responseStatus}))
    const paints=Object.fromEntries(get('paint').map(e=>[e.name,Math.round(e.startTime)]))
    const css=resources.filter(r=>r.file.endsWith('.css'))
    const js=resources.filter(r=>r.file.endsWith('.js'))
    const first=probe.marks['next-board']
    const totals=arr=>arr.reduce((sum,r)=>sum+r.encoded,0)
    return {...probe,resources,paints,at:Math.round(performance.now()),summary:{
      fcp:paints['first-contentful-paint'],css:Math.max(0,...css.map(r=>r.end)),lastJS:Math.max(0,...js.map(r=>r.end)),
      fonts:probe.marks.fontLoad,hud:probe.marks.hud,draw:probe.marks['gl-board'],next:first,
      join:probe.marks.join,watch:probe.marks.watch,preview:probe.marks['next-preview'],selected:probe.marks.selected,move:probe.marks.move,
      cls:+probe.shifts.filter(s=>!s.user).reduce((sum,s)=>sum+s.value,0).toFixed(4),
      bytes:totals(resources.filter(r=>r.transfer)),js:totals(js.filter(r=>r.transfer)),cssBytes:totals(css.filter(r=>r.transfer)),
      blocking:probe.tasks.filter(t=>t[0]<first).reduce((sum,t)=>sum+t[1]-50,0)
    }}
  })
}
export const shot=(p,name)=>p.screenshot({path:home+'screens/'+name+'.png',scale:'css',timeout:18000})
export const paths={game:'?lang=ru',clip:'?lang=ru&clip=pxp-story&line=2&set=modern&take=44',room:'?lang=ru#room='+'X'.repeat(15),english:'?lang=en'}
export const prepared=(p,kind)=>p.waitForFunction(k=>k==='room'?probe.marks.join:k==='clip'?probe.marks.watch&&probe.marks['next-preview']:probe.marks.hud&&probe.marks['next-board'],kind)
