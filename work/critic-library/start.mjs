import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import { mkdirSync } from 'node:fs'
export const dest='work/critic-library/screens/'
mkdirSync(dest,{recursive:true})
export const shot=(p,s)=>p.screenshot({path:dest+s+'.png',animations:'disabled'})
export async function start(check,opts={}){
 const v=await createServer({server:{host:'127.0.0.1',port:5312,hmr:false}, logLevel:'warn'})
 await v.listen()
 let b
 try{
   b=await browser()
   const p=await b.newPage({viewport:{width:1280,height:800},...opts})
   p.setDefaultTimeout(30000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e))
   p.on('console',m=>{if(['warning','error'].includes(m.type())&&!m.text().includes('stall due'))console.log('Console',m.text().slice(0,400))})
   await p.goto(v.resolvedUrls.local[0])
   await p.waitForFunction(()=>window.game?.time>30)
   await p.evaluate(async()=>{window.rules=await import('/work/chess/index.ts')})
   await check(p)
   if(errors.length) throw new AggregateError(errors,'Unexpected page errors')
 } finally {await b?.close();await v.close()}
}
export async function go(p,options={},fens){
 await p.evaluate(({options,fens})=>{
    const o={...game.options,variant:'standard',style:'court',side:'w',level:'casual',sound:false,speed:'reduced',frequency:'normal',...options}
    const positions=fens?.map((fen,i)=>rules.fromFen(fen,o.variant,i?'B':'A'))
    if(positions)stage.sync({board:[]},new Map())
    game.begin(o,new Map(),positions)
    game.jobs=[];game.bots.forEach(b=>b.cancel())
 },{options,fens})
 await p.waitForFunction(()=>!game.main.dirty)
}
