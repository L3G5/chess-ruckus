import {createServer} from 'vite'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'
const base=resolve('work/ru-rook-lift')
for (const d of ['screens','.cache'])mkdirSync(base+'/'+d,{recursive:true})
process.env.TMPDIR=base+'/.cache'
const server=await createServer({configFile:false,cacheDir:base+'/vite-probe',logLevel:'error',
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
let b
try {
  await server.listen()
  b=await browser(['--enable-unsafe-swiftshader'])
  const p=await b.newPage({viewport:{width:720,height:640}})
  p.on('pageerror',e=>console.error(e))
  p.on('console',e=>e.type()==='error'&&console.error(e.text().slice(0,180)))
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await p.route('**/probe.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><canvas style="width:720px;height:640px"></canvas></body>'}))
  await p.goto(server.resolvedUrls.local[0]+'probe.html')
  await p.evaluate(async()=>{window.trial=await import('/work/ru-rook-lift/rehearse.mjs')})
  const styles=(process.env.STYLES||'court,festival,medieval,modern').split(',')
  const times=process.env.TIMES?.split(',').map(Number),photo=!!process.env.PHOTO
  for(const view of (process.env.VIEW||'close').split(','))for(const seed of (process.env.SEED||'42').split(',').map(Number)){
    const name=[process.env.LABEL,view,seed,photo&&'photo'].filter(Boolean).join('-')
    const result=await p.evaluate(args=>trial.run(args),{view,styles,seed,times,photo})
    if(typeof result==='string'){
      writeFileSync(base+'/screens/'+name+'.jpg',Buffer.from(result.split(',')[1],'base64'))
      console.log(name)
    }else console.log(name,JSON.stringify(result))
  }
  await p.evaluate(()=>trial.finish())
}finally{await b?.close();await server.close()}
