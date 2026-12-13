// node --import tsx work/ru-loading/trial.mjs ... produces the fixtures.
import {gzipSync} from 'node:zlib'
import {readdirSync,readFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {browser} from '../qa/browser.mjs'

const variants=process.argv.slice(2)
const app='/chess-ruckus/'
const mime={js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',svg:'image/svg+xml',webp:'image/webp',txt:'text/plain'}
function load(name){
  const dir='work/ru-loading/.cache/'+name
  const files=new Map()
  for(const path of readdirSync(dir,{recursive:true})){
    const ext=path.split('.').pop()
    if(!mime[ext])continue
    const content=readFileSync(dir+'/'+path)
    const compressed=['html','js','txt','css','svg'].includes(ext)
    const data=compressed?gzipSync(content,{level:6}):content
    const headers={
      'Content-Type':mime[ext],'Content-Length':data.length,
      'Cache-Control':ext==='html'?'no-store':'public,max-age=3600',
      ...(compressed?{'Content-Encoding':'gzip'}:{}),
    }
    files.set(app+path,{data,headers})
  }
  return files
}
let files,limited=false
const srv=createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname
  const file=files.get(path===app?app+'index.html':path)
  if(!file)return res.writeHead(404).end()
  const {data,headers}=file
  res.writeHead(200,headers)
  if(!limited)return res.end(data)
  // A separate 128KiB/s cap per response, plus 120 ms to first byte.
  let offset=0
  const send=()=>{
    if(res.destroyed)return
    if(data.length-offset<=4096)return res.end(data.subarray(offset))
    res.write(data.subarray(offset,offset+4096))
    offset+=4096
    setTimeout(send,31.25)
  }
  setTimeout(send,120)
})
srv.listen(0,'127.0.0.1')
await once(srv,'listening')
const url='http://127.0.0.1:'+srv.address().port+app+'?lang=ru'
const b=await browser()
try {
 for(const mode of ['per-request','shared']){
  limited=mode==='per-request'
  for(const key of variants){
    const p=await b.newPage({viewport:{width:390,height:844},locale:'ru-RU'})
    if(!limited){
      const session=await p.context().newCDPSession(p)
      await session.send('Network.enable')
      await session.send('Network.emulateNetworkConditions',{
        offline:false,latency:120,downloadThroughput:256*1024,uploadThroughput:512*1024,
      })
    }
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    for(const change of ['', 'changed']){
      files=load(key+change)
      await p.goto(url,{waitUntil:'commit'})
      await p.locator('nav [data-do=new]').waitFor()
      const report=await p.evaluate(()=>{
        const code=performance.getEntriesByType('resource').filter(x=>x.name.endsWith('.js')&&x.transferSize)
        return {
          time:Math.round(performance.now()),kb:Math.round(code.reduce((n,c)=>n+c.encodedBodySize,0)/1024),
          fetched:code.map(x=>x.name.split('/').pop().split('-')[0]).join(','),
        }
      })
      console.log(mode,key,change||'cold',report.time+'ms',report.kb+'KiB JS',report.fetched)
      assert.deepEqual(errors,[])
    }
    await p.close()
  }
 }
}finally{await b.close();srv.closeAllConnections();srv.close()}
