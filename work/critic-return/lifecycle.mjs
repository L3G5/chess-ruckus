// Local helper checks. No game, signaling call or WebRTC offer.
import {build,createServer,preview} from 'vite'
import {readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {browser} from '../qa/browser.mjs'
const env=process.env
const pw=await import(env.RUCKUS_DRIVER||'playwright')
const production=process.argv.includes('built')
const outDir='work/critic-return/.cache/lifecycle'
const options={
  cacheDir:'work/critic-return/.cache/vite',
  server:{host:'127.0.0.1',port:5652,watch:null,hmr:false},logLevel:'error',
  preview:{host:'127.0.0.1',port:5652},
  build:{outDir,emptyOutDir:true}
}
if(production)await build(options)
const server=production?await preview(options):await createServer(options)
if(!production)await server.listen()
const helper=production?'assets/'+readdirSync(outDir+'/assets').find(s=>s.startsWith('isolated-')&&s.endsWith('.js')):'work/critic-return/isolated.ts'
try{
  for(const engine of ['chromium','firefox','webkit']){
    const executablePath=engine==='firefox'?env.RUCKUS_EXECUTABLE:env.RUCKUS_WEBKIT_EXECUTABLE
    const b=engine==='chromium'?await browser():await pw[engine].launch({executablePath})
    try{
      const p=await b.newPage()
      const base=server.resolvedUrls.local[0]
      await p.route(base,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Check local helper</title><body>'}))
      await p.goto(base)
      const result=await p.evaluate(async src=>{
        const {load}=await import(src)
        const original=window.RTCPeerConnection
        const frame=await load()
        if(!frame)return {fallback:true}
        const owner=document.querySelector('[data-room-transport]').contentWindow
        const clone=frame.clone({events:[{round:1}]})
        const array=clone.events instanceof owner.Array&&clone instanceof owner.Object
        const counts=[owner.frames.length]
        const one=new owner.RTCPeerConnection()
        const two=new owner.RTCPeerConnection()
        counts.push(owner.frames.length)
        one.close()
        one.close()
        counts.push(owner.frames.length)
        two.close()
        counts.push(owner.frames.length)
        frame.dispose()
        frame.dispose()
        return {array,counts,original:window.RTCPeerConnection===original,remaining:window.frames.length}
      },base+helper)
      assert.deepEqual(result,{array:true,counts:[0,2,1,0],original:true,remaining:0})
      // Fail only the local helper script inside the new child document.
      await p.route(base+helper,route=>route.request().frame()===p.mainFrame()?route.continue():route.abort())
      const fallback=await p.evaluate(async src=>{
        const {load}=await import(src)
        const frame=await load()
        return {fallback:!frame,remaining:window.frames.length}
      },base+helper)
      assert.deepEqual(fallback,{fallback:true,remaining:0})
      console.log(engine,b.version(),'same-realm clone, close twice, dispose twice, startup fallback passed')
    }finally{await b.close()}
  }
}finally{
  if(production)server.httpServer.close()
  else await server.close()
}
