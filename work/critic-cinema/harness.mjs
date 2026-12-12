import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
export const dest='work/critic-cinema/'
mkdirSync(dest+'screens/',{recursive:true})
export const save=(s,obj)=>writeFileSync(dest+s,JSON.stringify(obj,null,2))
export const image=(s,base64)=>writeFileSync(dest+'screens/'+s+'.jpg',Buffer.from(base64.split(',')[1],'base64'))
export const shot=(p,s)=>p.screenshot({path:dest+'screens/'+s+'.jpg',quality:94,animations:'disabled'})
export async function start(check,opts={},plugins=[]){
 const v=await createServer({plugins,cacheDir:dest+'.cache/trials',optimizeDeps:{entries:['index.html']},server:{host:'127.0.0.1',port:5371,hmr:false,watch:null},logLevel:'warn'})
 await v.listen()
 let b
 try{
   b=await browser()
   const p=await b.newPage({viewport:{width:1280,height:800},...opts})
   p.setDefaultTimeout(60000)
   p.on('pageerror',e=>console.log('page error',e))
   p.on('console',m=>{if(['error'].includes(m.type()))console.log('Console',m.text().slice(0,400))})
   p.on("request",r=>{ if(r.url().includes(".mjs")||r.url().includes("critic-cinema"))console.log("mjs",r.url()) });await p.goto(v.resolvedUrls.local[0]+"index.html")
   await p.waitForFunction(()=>window.game?.time>30)
   await p.evaluate(async()=>{
    window.rules=await import('/work/chess/index.ts')
    window.library=await import('/src/library/catalogue.ts')
    window.choreo=await import('/work/choreography/index.ts')
    window.pace=await import('/src/library/pace.ts')
    window.setup=(style,o={},fen)=>{
      const options={...game.options,style,players:'local',sound:false,...o}
      const initial=fen?[rules.fromFen(fen,'standard','A')]:undefined
      if(initial)stage.sync({board:[]},new Map())
      game.begin(options,new Map(),initial)
      game.jobs=[];game.bots.forEach(b=>b.cancel())
      game.main.tick(game.time)
    }
    window.sheet=(rows,cols,src,w)=>{
      const h=Math.round(w*src.height/src.width)
      const dst=document.createElement('canvas')
      dst.width=w*cols;dst.height=(h+18)*rows
      const ctx=dst.getContext('2d')
      ctx.fillStyle='#18110e';ctx.fillRect(0,0,dst.width,dst.height)
      ctx.fillStyle='#ffcf91';ctx.font='13px sans-serif'
      return {put:(i,j,label)=>{const x=w*j,y=(h+18)*i;ctx.drawImage(src,x+1,y,w-2,h);ctx.fillText(label,x+4,y+h+13)},get:()=>dst.toDataURL('image/jpeg',.92)}
    }
   })
   await check(p)
 }finally{await b?.close();await v.close()}
}
export const styles=(process.env.STYLES??'court,modern,medieval,festival').split(',')
