import {createServer} from 'vite'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'
const base=resolve('work/ru-pawn-rush')
for (const d of ['screens','.cache'])mkdirSync(base+'/'+d,{recursive:true})
process.env.TMPDIR=base+'/.cache'
const server=await createServer({configFile:false,cacheDir:base+'/vite-probe',logLevel:'error',
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
let b
try {
  await server.listen()
  b=await browser()
  const p=await b.newPage({viewport:{width:720,height:640}})
  p.on('pageerror',e=>console.error(e))
  p.on('console',e=>e.type()==='error'&&console.error(e.text().slice(0,180)))
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await p.route('**/probe.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#43392c"><canvas style="width:720px;height:640px"></canvas></body>'}))
  await p.goto(server.resolvedUrls.local[0]+'probe.html')
  const playback=!!process.env.PLAYBACK
  if(playback)console.log(await p.evaluate(async()=>{
    const {checkPlayback}=await import('/work/ru-pawn-rush/playback.mjs')
    return checkPlayback()
  }))
  else await p.evaluate(async()=>{
    window.trial=await import('/work/ru-pawn-rush/rehearse.mjs')
  })
  const styles=(process.env.STYLES||'court,festival,medieval,modern').split(',')
  for(const style of playback?[]:styles){
    const view=process.env.VIEW||'close'
    const side=Number(process.env.SIDE||1),photo=!!process.env.PHOTO
    await p.evaluate(async params=>trial.start(...params),[style,side,view,photo])
    const name=[process.env.LABEL,style,view,side,photo&&'photo'].filter(Boolean).join('-')
    if(process.env.STEPS){
      const result=await p.evaluate(n=>trial.scan(n),Number(process.env.STEPS))
      console.log(JSON.stringify({style,side,view,result}))
      if(Object.values(result).some(entry=>Object.values(entry).some(([min])=>min<0)))process.exitCode=1
    }
    if(process.env.SCAN_ONLY)continue
    const data=await p.evaluate(args=>trial.frames(...args),[
      (process.env.TIMES||'.215,.45,.557,.652,.805').split(',').map(Number),Number(process.env.SEED||42),Number(process.env.DISTANCE||1)])
    writeFileSync(base+'/screens/'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'))
    console.log(name)
  }
}finally{await b?.close();await server.close()}
