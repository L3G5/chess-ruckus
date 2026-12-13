import { browser } from '../qa/browser.mjs'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root='https://l3g5.github.io/chess-ruckus/'
const path=resolve('work/critic-entry')
const b=await browser(['--disable-http2','--disable-quic'])
try{
  const p=await b.newPage({viewport:{width:1216,height:798},locale:'ru-RU'})
  p.setDefaultTimeout(135000)
  const session=await p.context().newCDPSession(p)
  await session.send('Network.enable')
  const requests=new Map()
  const faults=[]
  const began=Date.now()
  const elapsed=()=>Date.now()-began
  const records=[]
  const note=(what)=>{records.push(what);console.log(...what)}
  session.on('Network.requestWillBeSent',r=>{
    if(!r.request.url.startsWith('https:'))return
    if(!r.request.url.startsWith(root)){faults.push('external');return}
    const item={name:r.request.url.slice(root.length),started:elapsed(),timestamp:r.timestamp}
    requests.set(r.requestId,item)
    note(['request',item.started,item.name])
  })
  session.on('Network.requestServedFromCache',r=>{const x=requests.get(r.requestId);if(x)x.memory=true})
  session.on('Network.responseReceived',r=>{
    const x=requests.get(r.requestId)
    if(!x)return
    const headers=Object.fromEntries(Object.entries(r.response.headers).filter(([k])=>/^(cache-control|content-(encoding|length)|etag|age|expires|last-modified|vary|date)$/i.test(k)))
    Object.assign(x,{disk:r.response.fromDiskCache,headers,status:r.response.status,msHeaders:Math.round(1000*(r.timestamp-x.timestamp))})
  })
  session.on('Network.loadingFinished',r=>{
    const x=requests.get(r.requestId)
    if(!x)return
    x.wire=r.encodedDataLength
    x.msDone=Math.round(1000*(r.timestamp-x.timestamp))
    note(['finish',elapsed(),x.name,x.msDone,x.status,x.wire,x.memory?'memory':x.disk?'disk':'',x.headers?.['cache-control']??x.headers?.['Cache-Control']])
  })
  p.on('pageerror',e=>faults.push(e.message))
  p.on('requestfailed',r=>faults.push(r.failure()?.errorText))
  p.on('requestfinished',r=>{if(r.url().startsWith(root))note(['playwright',elapsed(),r.url().slice(root.length)])})
  let timing=[]
  try{
    await p.goto(root+'?clip=draw-stalemate&set=medieval&take=42&line=0&lang=ru',{waitUntil:'domcontentloaded'})
    await p.locator('#watch').waitFor()
    await p.waitForLoadState('networkidle')
    note(['ready',elapsed()])
    const snap=label=>p.screenshot({path:path+'/screens/live-'+label+'.png'})
    await snap('entry')
    const views=[[1260,800],[390,844],[568,320],[320,568]]
    for(let round=0;round<3;round++){
      for(const [j,key] of ['medieval','modern','court','festival'].entries()){
        await p.setViewportSize({width:views[(j+round)%4][0],height:views[(j+round)%4][1]})
        note(['choose',elapsed(),round,key])
        await p.locator('#try-style').selectOption(key)
        if(round===0&&(j===1||j===3))await snap(key+'-initial')
        await p.waitForTimeout(320)
        await p.locator('[data-film=locale]').click()
        await p.waitForTimeout(270)
        if(round===0)await snap(key)
      }
    }
    await p.waitForLoadState('networkidle')
    await p.waitForTimeout(1400)
  }finally{
    timing=await p.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.startsWith('https:')).map(({name,transferSize,encodedBodySize,decodedBodySize,startTime,duration,initiatorType})=>({name:name.split('/').at(-1),transferSize,encodedBodySize,decodedBodySize,startTime,duration,initiatorType}))).catch(()=>[])
    writeFileSync(path+'/.cache/live.json',JSON.stringify({browser:b.version(),requests:[...requests.values()],records,timing,faults},null,2))
    console.log('details',timing.filter(e=>e.name.endsWith('.webp')),faults)
  }
}finally{await b.close()}
