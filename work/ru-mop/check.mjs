import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const root='work/ru-mop/'
const name=process.argv[2]??'baseline'
const split=(key,def)=>String(process.env[key]??def).split(',')
const styles=split('STYLES','court,festival,medieval,modern')
const keys=split('SELECT','corner')
const seats=split('SEATS','w,b')
const ranges=split('RANGES','normal')
const guard=process.argv.includes('--guard')
const signs=split('SIGNS','-1,1').map(Number)
const capture=!!process.env.IMAGES
const trials=JSON.parse(process.env.TRIALS||'[null]')
const times=process.env.TIMES?split('TIMES','').map(Number):
  process.env.LONG?Array.from({length:70},(_,i)=>(7+i)/100):[.12,.16,.22,.26,.34,.42,.50,.56,.62,.68]
const full=!!process.env.FULL,debug=!!process.env.DEBUG_MOP
const keep=!!process.env.EXTRA
const zoom=!process.env.NO_ZOOM,slow=!process.env.NO_SLOW
await mkdir(root+'screens',{recursive:true})
const server=await createServer({cacheDir:root+'vite',server:{host:'127.0.0.1',port:5588,hmr:false,watch:null},logLevel:'warn'})
await server.listen()
const b=await browser()
try{
 const faults=[]
 const [width,height]=split('SIZE','1120,784').map(Number)
 const page=await b.newPage({viewport:{width,height}})
 page.on('pageerror',e=>faults.push(e.stack))
 await page.goto(server.resolvedUrls.local[0]+'?lang=ru')
 await page.waitForFunction(()=>window.game?.time>50)
 await page.evaluate(async()=>{
   Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
   window.study=await import('/work/critic-sight/live.js')
   window.testMop=await import('/work/ru-mop/hall.js')
 })
 const all=[]
 for(const style of styles){
   for(const key of keys)for(const seat of seats)for(const sign of signs)for(const range of ranges)for(const [index,trial] of trials.entries()){
     const opts={style,key,seat,sign,range,trial,draw:capture,keep,slow,zoom}
     const value=await page.evaluate(({opts,times,full,debug,index})=>{
       const meta=testMop.setup(opts)
       const rows=times.map(q=>testMop.observe(q,{full,debug,masks:[.26,.34,.42,.5,.56,.62].includes(q)}))
       return {...meta,index,range:opts.range,sign:opts.sign,trial:opts.trial,rows}
     },{opts,times,full,debug,index})
     all.push(value)
     if(capture)for(const t of times){
       await page.evaluate(t=>study.at(t),t)
       await page.screenshot({path:root+'screens/'+[name,style,key,seat,sign,index,range,t].join('-')+'.png'})
     }
   }
   console.log(name,style,all.length,'shots')
   await writeFile(root+name+'.log',JSON.stringify(all))
 }
 assert.deepEqual(faults,[])
 if(guard){
   assert.ok(all.length)
   for(const s of all){
     const label=[s.style,s.key,s.seat,s.sign,s.range].join('/')
     assert.ok(s.rows.some(r=>r.visible),label)
     for(const row of s.rows){
       assert.ok(row.drift<1e-5,label+' lost the handle')
       assert.deepEqual(row.hits,[],label+' at '+row.t)
     }
   }
 }
}finally{await b.close();await server.close()}
