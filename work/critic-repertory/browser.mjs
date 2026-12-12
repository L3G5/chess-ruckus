import {readFileSync,mkdirSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
const dir='work/critic-repertory'
mkdirSync(dir+'/screens',{recursive:true})
const fixture=JSON.parse(readFileSync(dir+'/games.log','utf8').split('\n')[13])
const vite=await createServer({configFile:false,cacheDir:dir+'/vite',server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
await vite.listen()
const b=await browser()
try{
 const page=await b.newPage({viewport:{width:1080,height:800}})
 page.on('pageerror',e=>console.log('Browser error',e.message))
 await page.goto(vite.resolvedUrls.local[0]+'?lang=ru&view=modern')
 await page.waitForFunction(()=>!!window.game)
 const setup=await page.evaluate(async ({game,moves})=>{
   const g=window.game
   Object.defineProperty(g,'paused',{configurable:true,get:()=>true})
   g.plan=(board,delay)=>g.jobs[board]={readyAt:g.time+delay}
   g.begin({...g.options,speed:'normal',sound:false,style:'modern'})
   g.openingAt=0
   let seed=game*331+172
   g.director.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   const bubble=document.getElementById('bubble')
   const read=()=>({hidden:bubble.hidden,text:bubble.innerText,archive:g.voice.archive.length})
   const tick=(t)=>{g.time=t;g.main.tick(t);g.voice.tick(t);return read()}
   g.voice.say(g.director.opening(g.match.home,g.options),g.time,0)
   const trace=[]
   for(const {move,seed,san} of moves.slice(0,10)){
     if(g.match.home.turn==='w'){
       tick(g.time+3200)
       g.select({square:move.from})
       tick(g.time+400)
     }else tick(g.jobs[0].readyAt)
     g.perform(0,move,seed)
     tick(g.main.finalTime+1)
     const {remarks}=g.match.last(0)
     trace.push({san,lines:remarks?.map(r=>r.text),bubble:read()})
   }
   const start=g.time
   window.goto=(ms)=>tick(start+ms)
   window.pick=()=>{g.select({square:moves[10].move.from});return read()}
   return trace
 },fixture)
 console.log(JSON.stringify(setup))
 for(const ms of [1200,2579,2580,3100,3200]){
   console.log(ms,await page.evaluate(ms=>window.goto(ms),ms))
   if([1200,3100].includes(ms)){
     await page.waitForTimeout(350)
     await page.screenshot({path:dir+'/screens/after-stable-'+ms+'.png'})
   }
 }
 console.log('after select',await page.evaluate(()=>window.pick()))
 await page.waitForTimeout(300)
 await page.screenshot({path:dir+'/screens/after-stable-selected.png'})
}finally{await b.close();await vite.close()}
