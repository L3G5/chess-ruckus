import {browser} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {preview,createServer} from 'vite'
import assert from 'node:assert/strict'

/** Run against the app UI without exposing the development-only game object. */
export async function withReel(folder,run){
  const mode=process.argv[2]
  const engine=process.env.RUCKUS_BROWSER||'chromium'
  const dir='work/russian-comedy/screens'
  mkdirSync(dir,{recursive:true})
  const prefix=dir+'/'+engine+'-'+(mode||'dev')+'-'+folder+'-'
  const server=mode==='pages'||mode==='file'?null:mode?await preview({base:'/chess-ruckus/',build:{outDir:resolve(mode)},
    preview:{host:'127.0.0.1',port:5850},logLevel:'error'}):
    await createServer({server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
  if(!mode)await server.listen()
  const url=mode==='pages'?'https://l3g5.github.io/chess-ruckus/':
    mode==='file'?'file://'+resolve('offline/Chess-Ruckus.html'):server.resolvedUrls.local[0]
  const b=await browser(mode==='pages'?['--disable-http2','--disable-quic']:[])
  try{
    const p=await b.newPage({viewport:{width:1216,height:798}})
    p.setDefaultTimeout(21000)
    if(mode==='pages')p.setDefaultNavigationTimeout(300000)
    const faults=[]
    p.on('pageerror',e=>faults.push(e.message))
    p.on('console',m=>{if(m.type()==='error'||/INVALID_OPERATION|INVALID_VALUE|OUT_OF_MEMORY|context lost/i.test(m.text()))faults.push(m.text().slice(0,145))})
    if(process.env.TRACE_REQUESTS){
      const start=Date.now()
      p.on('requestfinished',r=>console.log('received',Date.now()-start,r.url().split('/').at(-1)))
      p.on('requestfailed',r=>console.log('request failed',r.failure()?.errorText,r.url().slice(0,110)))
      p.on('response',r=>console.log('HTTP',r.status(),r.url().split('/').at(-1)))
    }
    p.on('request',r=>{
      if(!/^https?:/.test(r.url()))return
      if(mode==='file'||mode==='pages'&&!r.url().startsWith(url))faults.push(r.url().slice(0,100))
    })
    if(mode==='file')await p.route(/^https?:/,r=>r.abort())
    await p.addInitScript(()=>{
      window.buffers=[]
      const base=AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.buffer?.numberOfChannels===2)window.buffers.push(this.buffer.duration)
        return base.apply(this,args)
      }
    })
    const el=s=>p.locator(s)
    const click=s=>el(s).click()
    const film=key=>click('[data-film="'+key+'"]')
    const snap=async label=>{
      if(process.env.NO_SHOTS)return
      await p.waitForTimeout(170)
      await p.screenshot({path:prefix+label+'.png'})
    }
    const view=(width,height)=>p.setViewportSize({width,height})
    const seek=mark=>el('#playhead').evaluate((e,n)=>{
      e.value=String(n)
      e.dispatchEvent(new Event('input',{bubbles:true}))
    },Math.round(1000*mark))
    try{
      await run({p,engine,mode,el,film,click,snap,view,seek,url})
      assert.deepEqual(faults,[])
    }catch(e){
      console.error(faults.slice(0,3))
      await snap('fault').catch(()=>{})
      throw e
    }
  }finally{await b.close();await server?.close()}
}
