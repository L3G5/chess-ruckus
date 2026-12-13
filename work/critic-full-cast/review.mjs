import {createServer} from 'vite'
import {resolve} from 'node:path'
import {writeFileSync,appendFileSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'
const base=resolve('work/critic-full-cast')
process.env.TMPDIR=base+'/.cache'
process.env.XDG_CACHE_HOME=base+'/.cache'
const server=await createServer({configFile:false,cacheDir:base+'/.cache/vite',
  optimizeDeps:{entries:['index.html']},server:{host:'127.0.0.1',port:5827,strictPort:true,hmr:false,watch:null},logLevel:'error'})
let b
const suite=[
 ['m','court','sicilian bird f7 spanish spanish-reply pin italian central queens dense-rr dense-rn dense-rb corner dense-rq dense-qb dense-kp dense-kr'],
 ['m','modern','sicilian bird spanish spanish-reply pin italian central queens loose-rr loose-rn loose-rb loose-br loose-rq loose-qb loose-kp loose-kr'],
 ['d','medieval','sicilian bird spanish spanish-reply pin italian central queens loose-rr loose-rn loose-rb loose-br loose-rq loose-qb loose-kp loose-kr'],
]
const times=[.29,.5,.602,.667,.721]
const close=process.env.LATE==='1'
const late={spanish:[.705,.779],pin:[.759],central:[.760],queens:[.688,.776],'loose-rr':[.740],'loose-rn':[.732,.765]}
if(!process.argv[2])writeFileSync(base+"/.cache/"+(close?"late":"runs")+".jsonl","")
try{
 await server.listen()
 b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking'])
 const page=await b.newPage({viewport:{width:390,height:844},locale:'ru-RU',deviceScaleFactor:1})
 page.on('pageerror',e=>console.log('PAGE ERROR',e))
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:5827/')?r.continue():r.abort())
 await page.goto('http://127.0.0.1:5827/?lang=ru')
 await page.waitForFunction(()=>window.game?.time>80)
 const records=await page.evaluate(async()=>{
   await document.fonts.ready
   Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
   window.study=await import('/work/critic-sight/live.js')
   const {createPosition,legalMoves,parseSquare,play,toFen}=await import('/work/chess/index.ts')
   const samples={
     bird:'e2e4 e7e5 g1f3 b8c6 f1b5 c6d4 d2d3 d4b5',
     pin:'e2e4 e7e5 g1f3 b8c6 f1c4 c6d4 c2c3 f8c5 c3d4',
     italian:'e2e4 e7e5 f1c4 b8c6 c4f7',
     central:'d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 g5f6 e7f6'
   }
   for(const [key,line] of Object.entries(samples)){
     const steps=line.split(' ')
     let p=createPosition()
     for(const move of steps){
       const m=legalMoves(p).find(x=>x.from===parseSquare(move.slice(0,2))&&x.to===parseSquare(move.slice(2)))
       if(!m)throw Error('illegal '+line+' '+move)
       const r=play(p,m)
       if(move===steps.at(-1))study.register([{key,group:'opening',positions:[p],side:0,m,index:518,line,move,
         pair:r.piece.role+r.captured.role,san:r.san,actors:p.board.filter(Boolean).length,color:r.piece.color,fen:toFen(p)}])
       p=r.position
     }
   }
   return study.describe()
 })
 writeFileSync(base+'/.cache/positions.json',JSON.stringify(records,null,2))
 for(const [mode,style,raw] of suite){
   const width=mode==='m'?390:1280,height=mode==='m'?844:840
   if(close&&style!=='modern')continue
   await page.setViewportSize({width,height})
   await page.waitForTimeout(150)
   await page.evaluate(()=>game.resize())
   for(const key of raw.split(' ')){
     if(process.argv[2]&&!key.match(process.argv[2]))continue
     if(close&&!late[key])continue
     const name=[mode,style,key].join('-')
     const before=await page.evaluate(arg=>study.start(arg),{key,style,lang:'ru',take:'first',trial:'current',draw:true})
     if(before.take!=='first')throw Error('wrong take '+name)
     const shots=[]
     for(const clock of (close?late[key]:times)){
       const post=await page.evaluate(({clock,before})=>{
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
         return {clock,lens:study.lens(),board:[x,y,width,height],lead:body(before.lead),victim:body(before.victim),
           caption:document.querySelector('#bubble').innerText}
       },{clock,before})
       await page.waitForTimeout(65)
       const file=name+'-'+Math.round(clock*1000)+'.png'
       await page.screenshot({path:base+'/screens/'+file,animations:'disabled'})
       shots.push({file,...post})
     }
     appendFileSync(base+'/.cache/'+(close?'late':'runs')+'.jsonl',JSON.stringify({name,before,shots})+'\n')
     console.log(name,before.pair,before.move,before.duration)
   }
 }
}finally{await b?.close();await server.close()}
