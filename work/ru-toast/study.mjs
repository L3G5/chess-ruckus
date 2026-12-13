import { browser } from '../qa/browser.mjs'
import { createServer } from 'vite'
import { resolve } from 'node:path'
import { writeFileSync, mkdirSync } from 'node:fs'
import { clink } from '../critic-fidelity/clink.mjs'
import { board } from '../critic-fidelity/board.mjs'
const root=resolve('work/ru-toast')
const out=root+'/screens/'
mkdirSync(out,{recursive:true})
process.env.TMPDIR=root
const mode=process.argv[2]??'shots'
const server=await createServer({configFile:false,cacheDir:root+'/vite-'+mode,server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
let b
try{
 await server.listen()
 b=await browser()
 const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true,locale:'en-US'})
 p.on('pageerror',err=>console.error(err.message))
 p.setDefaultTimeout(30000)
 await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
 await p.goto(server.resolvedUrls.local[0]+'?lang=en')
 await p.waitForFunction(()=>window.game?.time>100)
 const fit=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(250)}
 const snap=async tag=>{await p.waitForTimeout(220);await p.screenshot({path:out+tag+'.png'});console.log(tag)}
 const begin=async(style,options={})=>{await p.evaluate(({style,options})=>{
   const o={...game.options,players:'local',side:'w',style,variant:'standard',turnBoard:false,sound:false,speed:'normal',frequency:'often',...options}
   game.begin(o,new Map())
 },{style,options});await p.waitForFunction(()=>!game.main.dirty)}
 const touch=async square=>{
   const {x,y}=await p.evaluate(s=>{
     const i=s.charCodeAt(0)-97+8*(Number(s[1])-1),pt=stage.where(i,.13),r=stage.canvas.getBoundingClientRect()
     return {x:r.left+pt.x,y:r.top+pt.y}
   },square);await p.touchscreen.tap(x,y)
 }
 const move=async(from,to,ply)=>{await touch(from);await touch(to);await p.waitForFunction(n=>game.match.turns.length>=n&&!game.main.busy,ply)}
 if(mode==='board')await board({p,begin,move,snap,fit})
 else{
   if(mode==='photo'){
     await fit(390,844)
     await begin('modern')
     await p.keyboard.press('c')
     for(const seat of [1,6,57,62]){
       if(seat===57)await p.locator('[data-field=color][data-value=b]').tap()
       await p.locator('[data-seat="'+seat+'"]').tap()
       await p.locator('#photo').setInputFiles('public/art/rivals.webp')
       const box=await p.locator('.crop canvas').boundingBox()
       await p.mouse.move(box.x+.15*box.width,box.y+.5*box.height)
       await p.mouse.down()
       await p.mouse.move(box.x+.65*box.width,box.y+.5*box.height)
       await p.mouse.up()
       await p.locator('[data-do=crop]').tap()
     }
     await p.locator('[data-do=apply]').tap()
     console.log(await p.evaluate(()=>[...game.photos.keys()]))
   }
   await p.keyboard.press('l')
   await p.locator('#preview').waitFor()
   await p.evaluate(()=>{window.v=game.menu.library;v.pause()})
   await p.keyboard.press('f')
   await p.waitForTimeout(240)
   const shot=async(style,t,seed,orbit)=>{
     await p.evaluate(async({style,t,seed,orbit})=>{
       const {clockTime}=await import('/work/choreography/index.ts')
       const clip=v.clips.find(c=>c.id==='nxn')
       v.style=style;document.querySelector('#try-style').value=style
       v.load(clip,undefined,seed);v.pause();v.seek(clockTime(t,true))
       if(orbit)v.theatre.orbit(...orbit)
     },{style,t,seed,orbit})
     await snap([mode,p.viewportSize().width,style,seed,Math.round(t*1000),...(orbit?[orbit[0]]:[])].join('-'))
   }
   if(mode==='scan'){
     const result=await p.evaluate(clink)
     writeFileSync(out+'clink.json',JSON.stringify(result))
     console.log(result.filter(a=>a.seed===42||a.seed===43))
     const visibility=await p.evaluate(async()=>{
       const {clockTime}=await import('/work/choreography/index.ts')
       const theatre=v.theatre,stage=theatre.stage,render=stage.renderArranged
       const clip=v.clips.find(c=>c.id==='nxn')
       const ray=new stage.ray.constructor()
       const rows=[]
       stage.renderArranged=()=>{}
       try {
         for(const style of ['modern','medieval'])for(const seed of [42,43,44,45,46,47,48,49])for(const flip of [false,true]){
           theatre.load(clip,style,seed)
           if(flip){
             theatre.facing+=Math.PI
             theatre.angle=stage.poseView.yaw=theatre.facing
             theatre.lens=undefined
           }
           const models=[...stage.actors.values()].map(a=>a.model)
           const blockers=models.flatMap(m=>m.dress.body.children.slice(1))
           const hidden=[]
           let minFacing=1
           for(let frame=455;frame<=540;frame++){
             theatre.draw(clockTime(frame/1000,true))
             stage.props.root.updateMatrixWorld(true)
             const cups=stage.props.root.getObjectsByProperty('name','Double toast').map(c=>c.children[0])
             for(const {head,piece} of models){
               const axis=head.position.clone().set(0,0,1).transformDirection(head.matrixWorld)
               const view=stage.camera.position.clone().sub(head.getWorldPosition(head.position.clone())).normalize()
               minFacing=Math.min(minFacing,axis.dot(view))
               for(const [x,y] of [[.052,0],[-.052,0],[0,-.088]]){
                 const to=head.position.clone().set(x,y,.14).applyMatrix4(head.matrixWorld).sub(stage.camera.position)
                 ray.far=to.length()
                 ray.set(stage.camera.position,to.normalize())
                 if(ray.intersectObjects([...blockers,...cups],false).length)hidden.push([piece.id,frame,x])
               }
             }
           }
           rows.push({style,flip,seed,minFacing,hidden})
         }
       }finally{stage.renderArranged=render}
       return rows
     })
     writeFileSync(out+'visibility.json',JSON.stringify(visibility))
     console.log('Face rays',visibility.length*86*6,'blocked',visibility.reduce((n,v)=>n+v.hidden.length,0))
   }
   if(mode==='shots'||mode==='photo'){
     if(mode==='photo')await fit(1440,900)
     for(const style of mode==='photo'?['modern','medieval']:['modern','medieval','festival','court'])for(const seed of [42,43])for(const t of [.468,.5,.525])await shot(style,t,seed)
     await fit(390,844)
     for(const style of mode==='photo'?['modern','medieval']:['modern','medieval','festival','court'])for(const seed of [42,43])for(const t of [.468,.525])await shot(style,t,seed)
   }
   if(mode==='orbit'){
     for(const seed of [42,43])for(const t of [.385,.456,.468,.501,.525,.545,.572,.612,.672,.705])await shot('modern',t,seed)
     for(const yaw of [.7,-.7,1.8,-1.8,3.14])for(const t of [.468,.525])await shot('medieval',t,42,[yaw,-.16,1.5])
   }
 }
}finally{await b?.close();await server.close()}
