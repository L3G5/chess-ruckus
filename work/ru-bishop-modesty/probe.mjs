import { localPort } from './rehearsal.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
const base=resolve('work/ru-bishop-modesty')
const {LABEL='',MODES='detail',STYLES='court,festival,medieval,modern',SEEDS='43',SEATS='w',ACTORS='w',
  VARIANTS='8,11',CASTFILE='f',TIMES,ANGLE,PHOTO,SCAN,PACKED}=process.env
for(const d of ['screens','.cache'])mkdirSync(base+'/'+d,{recursive:true})
process.env.TMPDIR=base+'/.cache'
const server=await createServer({configFile:false,cacheDir:base+'/.cache/vite',logLevel:'error',
  server:{host:'127.0.0.1',port:await localPort(),strictPort:true,hmr:false,watch:null}})
let b
try{
  await server.listen()
  b=await browser(['--enable-unsafe-swiftshader'])
  const page=await b.newPage({viewport:{width:390,height:844}})
  page.on('pageerror',console.error)
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await page.route('**/probe',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas></body>'}))
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/probe')
  await page.evaluate(async()=>{window.qa=await import('/work/ru-bishop-modesty/rehearse.mjs')})
  const list=csv=>csv.split(',')
  const options={
    file:CASTFILE,styles:list(STYLES),variants:list(VARIANTS).map(Number),
    seeds:list(SEEDS).map(Number),scan:Number(SCAN),photo:!!PHOTO,
  }
  if(MODES==='lens'||MODES==='playback'){
    if(MODES==='lens'&&!SCAN)throw Error('Set SCAN for lens measurements')
    console.log(await page.evaluate(o=>qa[o.mode](o),{mode:MODES,...options}))
  }else if(SCAN){
    for(const packed of list(PACKED??''))for(const seat of list(SEATS))for(const actor of list(ACTORS)){
      const report=await page.evaluate(o=>qa.inspect(o),{...options,packed,seat,actor})
      console.log(packed||'audit',seat,actor,'\n',report)
      if(!process.env.CHECKALL&&report.split('\n').some(line=>/^\w+ \d+ [a-zA-Z ]*?-\d+\.\d+ /.test(line)))
        throw Error('Check measured clearances')
    }
  }else{
    for(const mode of list(MODES))for(const actor of list(ACTORS))for(const seat of list(SEATS))for(const seed of options.seeds){
      if(['phone','full','zoom'].includes(mode))await page.setViewportSize({width:390,height:844})
      else await page.setViewportSize({width:1280,height:820})
      const result=await page.evaluate(o=>qa.frames(o),{mode,seed,seat,actor,...options,
        times:TIMES&&list(TIMES).map(Number),angle:ANGLE&&Number(ANGLE)})
      const path=[LABEL,mode,seat+actor,seed,CASTFILE==='c'&&'c',PHOTO&&'photo'].filter(Boolean).join('-')
      console.log(path,result.stats)
      if(result.image)writeFileSync(base+'/screens/'+path+'.png',Buffer.from(result.image,'base64'))
    }
  }
  if(MODES!=='playback')await page.evaluate(()=>qa.finish())
}finally{
  await b?.close()
  await server.close()
}
