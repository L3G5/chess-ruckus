import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
const base=resolve('work/ru-king-weather')
const {LABEL='',MODES='detail',STYLES='court,festival,medieval,modern',SEEDS='43',SEATS='w',ACTORS='w',
  VARIANTS='5,10',TIMES,ANGLE,PHOTO,SCAN,PACKED}=process.env
for(const d of ['screens','.cache'])mkdirSync(base+'/'+d,{recursive:true})
process.env.TMPDIR=base+'/.cache'
const server=await createServer({configFile:false,cacheDir:base+'/vite-probe',logLevel:'error',
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
let b
try{
  await server.listen()
  b=await browser(['--enable-unsafe-swiftshader'])
  const page=await b.newPage({viewport:{width:390,height:844}})
  page.on('pageerror',console.error)
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await page.route('**/probe',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas></body>'}))
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/probe')
  await page.evaluate(async()=>{window.qa=await import('/work/ru-king-weather/rehearse.mjs')})
  const list=csv=>csv.split(',')
  if(process.env.LENS)console.log(await page.evaluate(o=>qa.lens(o),{styles:list(STYLES),variants:list(VARIANTS).map(Number),seeds:list(SEEDS).map(Number),steps:Number(process.env.LENS),photo:!!PHOTO}))
  else if(SCAN)for(const packed of list(PACKED??''))for(const seat of list(SEATS))for(const actor of list(ACTORS))console.log(packed||'Ke2',seat,actor,'\n',await page.evaluate(o=>qa.inspect(o),{packed,styles:list(STYLES),seat,actor,variants:list(VARIANTS).map(Number),seeds:list(SEEDS).map(Number),scan:Number(SCAN),photo:!!PHOTO}))
  for(const mode of SCAN||process.env.LENS?[]:list(MODES))for(const actor of list(ACTORS))for(const seat of list(SEATS))for(const seed of list(SEEDS).map(Number)){
    if(mode==='phone'||mode==='zoom')await page.setViewportSize({width:390,height:844})
    else await page.setViewportSize({width:1280,height:820})
    const result=await page.evaluate(o=>qa.frames(o),{mode,seed,seat,actor,variants:list(VARIANTS).map(Number),styles:list(STYLES),
      times:TIMES&&list(TIMES).map(Number),angle:ANGLE&&Number(ANGLE),photo:!!PHOTO})
    const path=[LABEL,mode,seat+actor,seed,PHOTO&&'photo'].filter(Boolean).join('-')
    console.log(path,result.stats)
    if(result.image)writeFileSync(base+'/screens/'+path+'.jpg',Buffer.from(result.image,'base64'))
  }
  await page.evaluate(()=>qa.finish())
}finally{
  await b?.close()
  await server.close()
}
