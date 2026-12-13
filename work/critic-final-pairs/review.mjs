// Isolated rehearsals through the production board and legal game fixtures.
// Keep all browser and Vite state in this review directory.
import {createServer} from 'vite'
import {fileURLToPath} from 'node:url'
import {appendFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'
const base=fileURLToPath(new URL('.',import.meta.url))
for (const d of ['screens','.cache'])mkdirSync(base+d,{recursive:true})
for(const name of ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME'])process.env[name]=base+'.cache'
const server=await createServer({configFile:false,cacheDir:base+'vite-review',logLevel:'error',
 optimizeDeps:{entries:['index.html']},server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
let b
const ten='qb qr rn kb rq rb kr kn bq kp'
const six='nb bb br qq rr pn'
const suites=[
 ['court','dense',ten,'views','w b',[.33,.471,.534,.614,.675]],
 ['modern','loose',ten,'views','w b',[.33,.471,.534,.614,.675]],
 ['festival','dense',ten,'photo','w b',[.465,.545,.625]],
 ['medieval','dense',ten,'wide','w b',[.5,.57]],
 ['medieval','dense',ten,'photo','w b',[.465,.545,.625]],
 ['modern','dense',six,'refs','w b',[.335,.475,.535,.62,.67]]
]
try{
 await server.listen()
 const url=server.resolvedUrls.local[0]
 b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update'])
 const page=await b.newPage({locale:'ru-RU',deviceScaleFactor:1,viewport:{width:390,height:844}})
 page.on('pageerror',e=>console.error(e.stack))
 await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
 await page.goto(url+'?lang=ru')
 await page.waitForFunction(()=>window.game?.time>80)
 const records=await page.evaluate(async()=>{
   await document.fonts.ready
   Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
   window.study=await import('/work/critic-sight/live.js')
   window.masks=await import('/work/critic-sight/masks.js')
   window.poses=await import('/work/choreography/index.ts')
   return study.describe()
 })
 writeFileSync(base+'.cache/positions.json',JSON.stringify(records,null,2))
 for (const [style,density,keys,label,seats,times] of suites){
   if(process.argv[2] && ![style,label].some(x=>x.match(process.argv[2])))continue
   const target=base+'.cache/'+style+'-'+label+'.jsonl'
   writeFileSync(target,'')
   for (const pair of keys.split(' '))for (const seat of seats.split(' ')){
     if(process.argv[3]&&!pair.match(process.argv[3]))continue
     const key=density+'-'+pair
     const name=[style,label,pair,seat].join('-')
     const before=await page.evaluate(async({opts,photo})=>{
       let meta
       if(photo){
         const sheet=document.createElement('canvas')
         sheet.width=sheet.height=128
         const g=sheet.getContext('2d')
         g.fillStyle='#51d2c2';g.fillRect(0,0,128,128);g.fillStyle='#141b2d'
         for(const x of [40,88]){g.beginPath();g.arc(x,45,8,0,Math.PI*2);g.fill()}
         g.lineWidth=7;g.strokeStyle='#141b2d';g.beginPath();g.arc(64,68,29,.2,Math.PI-.2);g.stroke()
         const {positions,side,m}=study.item(opts.key)
         const board=positions[side].board
         const pics=new Map([m.from,m.to].map(i=>[board[i].id,sheet.toDataURL()]))
         const apply=game.apply
         game.apply=function(options,photos,orient){return apply.call(this,options,pics,orient)}
         try{meta=study.start(opts)}finally{game.apply=apply}
         if(!game.main.motion.spec.photo)throw Error('photo mode disabled')
         await new Promise(resolve=>setTimeout(resolve,50))
       }else meta=study.start(opts)
       return {...meta,angle:stage.yaw,observer:game.main.motion.audience,spec:game.main.motion.spec}
     },{opts:{key,style,seat,take:'first',autoZoom:label!=='wide',trial:'current',lang:'ru',draw:true},photo:label==='photo'})
     if(before.take!=='first')throw Error('wrong take '+name)
     const shots=[]
     for(const t of times){
       const post=await page.evaluate(({t,before})=>{
         const clock=study.beat(t)
         study.at(clock)
         const body=id=>{
           const a=stage.actors.get(id)?.model
           if(!a)return
           const pos=m=>{
             const world=m.getWorldPosition(m.position.clone())
             const {x,y}=stage.project(world)
             return [x,y,...world.toArray()].map(v=>+v.toFixed(3))
           }
           return {head:pos(a.head),base:pos(a.root),hands:[pos(a.handAnchor(-1)),pos(a.handAnchor(1))]}
         }
         const {x,y,width,height}=stage.canvas.getBoundingClientRect()
         return {t,clock,lens:study.lens(),board:[x,y,width,height],lead:body(before.lead),victim:body(before.victim),
           caption:document.querySelector('#bubble').innerText,metrics:masks.measure(100),victimScale:poses.sampleVictim(before.spec,t).scale}
       },{t,before})
       const file=name+'-'+Math.round(1000*t)+'.png'
       await page.screenshot({path:base+'screens/'+file,animations:'disabled'})
       shots.push({file,...post})
     }
     appendFileSync(target,JSON.stringify({name,before,shots})+'\n')
     console.log(name,before.move,before.actors,before.angle,before.duration)
   }
 }
}finally{await b?.close();await server.close()}
