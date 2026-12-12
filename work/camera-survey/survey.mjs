import {resolve, dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {mkdirSync, writeFileSync, existsSync, readFileSync} from 'node:fs'

const here=dirname(fileURLToPath(import.meta.url)), root=resolve(here,'../..'), out=resolve(here,'screens')
mkdirSync(out,{recursive:true})
for(const k of ['TMPDIR','TEMP','TMP','XDG_CACHE_HOME','XDG_CONFIG_HOME']) process.env[k]=here+(k.startsWith('XDG')?'/.cache':'')
const {createServer}=await import('vite')
const {browser}=await import('../qa/browser.mjs')
const names=new Set(process.argv.slice(2)), want=key=>!names.size||names.has(key)
const server=await createServer({root,configFile:false,cacheDir:here+'/vite',server:{host:'127.0.0.1',port:5354,hmr:false,watch:null},logLevel:'error'})
const save=(name,rows)=>writeFileSync(out+'/'+name+'.json',JSON.stringify(rows))
let b
try{
 await server.listen()
 b=await browser(['--disable-background-networking'])
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1,locale:'en-US'})
 p.on('pageerror',e=>console.error('page error',e))
 p.on('console',c=>{if(c.type()==='error') console.warn(c.text())})
 await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
 await p.goto(server.resolvedUrls.local[0]+'?lang=en')
 await p.waitForFunction(()=>window.game?.time>100)
 const plan=await p.evaluate(async()=>{
   window.survey=await import('/work/camera-survey/methods.js')
   return survey.describe()
 })
 console.log('Fixtures',plan)
 save('fixtures',plan)
 const size=async(width,height)=>{await p.setViewportSize({width,height});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))}
 const styles=['medieval','modern','court','festival']
 if(want('layout')||want('smoke')){
   const layout=[]
   for(const variant of ['standard','chess960','bughouse']){
     await p.evaluate(variant=>survey.begin('medieval',variant),variant)
     for(const [width,height] of [[320,568],[390,844],[844,390],[1366,768]]) {
       await size(width,height)
       const data=await p.evaluate(()=>survey.layout())
       console.log('Layout',variant,width,height,...data.main,data.partner||'')
       layout.push({width,height,variant,...data})
     }
   }
   save('layout',layout)
 }
 if(want('screens')||names.has('compare')){
   for(const [style,fixture,seat,width,height,angles] of [
     ['medieval','960-607','w',390,844,[[54],[60],[62],[60,-12],[58,26]]],
     ['modern','960-0','b',390,844,[[54],[60],[62]]],
     ['medieval','drops','b',844,390,[[54],[60],[62]]],
     ['modern','drops','w',320,568,[[54],[60],[62]]],
     ['festival','spanish','w',390,844,[[58],[54],[60],[62]]],
     ['court','classic','b',390,844,[[58],[54],[60],[62]]],
     ['medieval','classic','b',1366,768,[[54],[60],[62]]],
     ['modern','scandi','w',844,390,[[54],[60],[62]]],
   ]){
     await size(width,height)
     await p.evaluate(([style,fixture,seat])=>survey.begin(style,fixture,seat),[style,fixture,seat])
     await p.evaluate(()=>document.fonts.ready)
     for(const [angle,offset=0] of (names.has('compare')?angles.filter(([a])=>a===58):angles.concat([[64]]))){
       await p.evaluate(([angle,offset,seat])=>{survey.orient(angle,offset,seat);game.main.invalidate()},[angle,offset,seat])
       await p.waitForFunction(()=>!game.main.dirty)
       const name=[style,fixture,seat,width,angle,offset].join('_')
       await p.screenshot({path:out+'/'+name+'.png'})
       console.log('Saved',name)
     }
   }
 }
 if(want('touch')){
   await size(390,844)
   const events=[]
   for(const [fixture,s] of [['spanish',10],['scandi',21]]){
     for(const angle of [54,58]){
       await p.evaluate(([fixture,angle])=>{
         survey.begin('court',fixture,'b')
         survey.orient(angle,0,'b')
         game.main.invalidate()
       },[fixture,angle])
       await p.waitForFunction(()=>!game.main.dirty)
       const {x,y,predicted}=await p.evaluate(s=>{
         const m=[...stage.actors.values()].find(actor=>actor.square===s).model
         const h=stage.project(m.head.position.clone().set(0,0,0).applyMatrix4(m.head.matrixWorld))
         const r=stage.canvas.getBoundingClientRect()
         return {x:h.x+r.left,y:h.y+r.top,predicted:game.input.resolve(h.x,h.y)}
       },s)
       await p.touchscreen.tap(x,y)
       const selected=await p.evaluate(()=>game.selection?.square??null)
       events.push({fixture,s,angle,x,y,predicted,selected})
     }
   }
   console.log('Touch',events)
   save('touch',events)
 }
 if(want('detail')||want('exhaustive')||want('extra')||want('matrix')||want('smoke')||want('idle')||want('projection')){
   if(!existsSync(out+'/layout.json')) throw Error('Run the layout step first')
   const layout=JSON.parse(readFileSync(out+'/layout.json','utf8'))
   await size(390,844)
   await p.evaluate(()=>survey.begin('medieval','classic'))
   const smoke=names.has('smoke')
   for(const style of (smoke?['medieval']:styles)){
     for(const task of (smoke?['smoke']:['projection','matrix','idle','extra','exhaustive','detail'].filter(want))){
       if(task==='exhaustive'&&!['medieval','modern'].includes(style)) continue
       if(task==='idle'&&style==='court') continue
       const start=Date.now()
       const data=await p.evaluate(([task,style,layout])=>task==='detail'?survey.detail(style,layout):task==='exhaustive'?survey.exhaustive(style):task==='extra'?survey.extra(style,layout):survey.run(task,style,layout),[task,style,layout])
       console.log(task,style,data.length,((Date.now()-start)/1000).toFixed(1)+'s')
       save(task+'-'+style,data)
     }
   }
 }
}finally{await b?.close();await server.close()}
