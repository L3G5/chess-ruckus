import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
const root=resolve(process.env.ART_STUDY||'work/critic-appearance')
process.env.TMPDIR=root
const server=await createServer({configFile:false,cacheDir:root+'/vite',server:{host:'127.0.0.1',port:5262,hmr:false,watch:null},logLevel:'error'})
const run=process.argv.slice(2),need=name=>!run.length||run.includes(name)
let b
try{
 await server.listen()
 b=await browser()
 const p=await b.newPage({viewport:{width:1366,height:768},hasTouch:true,locale:'en-US'})
 p.on('pageerror',e=>console.error('error',e))
 p.on('requestfailed',r=>console.warn('failed',r.url().slice(0,120)))
 p.setDefaultTimeout(24000)
 await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
 await p.goto(server.resolvedUrls.local[0]+'?lang=en')
 await p.waitForFunction(()=>window.game?.time>100)
 await p.evaluate(async()=>{window.rules=await import('/work/chess/index.ts')})
 const fit=async(width=1366,height=768)=>{await p.setViewportSize({width,height});await p.waitForTimeout(350)}
 const snap=async tag=>{await p.waitForTimeout(280);await p.screenshot({path:root+'/screens/'+tag+'.png'});console.log('saved',tag)}
 const tap=async sq=>{const {x,y}=await p.evaluate(s=>{let i='abcdefgh'.indexOf(s[0])+8*(Number(s[1])-1),a=stage.where(i,.12),r=stage.canvas.getBoundingClientRect();return {x:r.left+a.x,y:r.top+a.y}},sq);await p.touchscreen.tap(x,y)}
 const play=async (style,options={},position)=>{await p.evaluate(({style,options,position})=>{
   const o={...game.options,players:'local',side:'w',style,variant:'standard',turnBoard:false,sound:false,speed:'reduced',frequency:'off',...options}
   game.begin(o,new Map(),position?[rules.fromFen(position,o.variant,'A')]:undefined)
 },{style,options,position});await p.waitForFunction(()=>!game.main.dirty)}
 const lib=async()=>{await p.keyboard.press('l');await p.locator('#preview').waitFor();const clips=await p.evaluate(()=>{window.viewer=game.menu.library;viewer.pause();return viewer.clips.map(c=>[c.id,c.role,c.name,c.group])});writeFileSync(root+'/screens/clips.json',JSON.stringify(clips,null,1))}
 const large=async enabled=>p.evaluate(enabled=>{viewer.enlarge(enabled)},enabled)
 const roll=async(key,style,t=.4,seed=42,orbit)=>{console.log('clip',key,style,await p.evaluate(({key,style,t,seed,orbit})=>{
   const clip=viewer.clips.find(c=>c.id===key);if(!clip)return 'no clip '+key
   viewer.style=style
   document.querySelector('#try-style').value=style
   viewer.load(clip,undefined,seed)
   viewer.pause()
   viewer.seek(t)
   if(orbit)viewer.theatre.orbit(...orbit)
   return [viewer.theatre.cast,viewer.theatre.framing,viewer.theatre.stage.renderer.info.render.triangles]
 },{key,style,t,seed,orbit}))}
 const exit=async()=>{await large(false);await p.keyboard.press('Escape');await p.locator('#preview').waitFor({state:'hidden'})}
 const styles=['court','modern','medieval','festival']
 if(need('metrics')||need('angles')){
   const angles=run.includes('angles')
   const measures=[]
   for(const [width,height] of (angles?[[390,844]]:[[1366,768],[390,844],[320,568],[844,390]])){
     await fit(width,height)
     for(const style of ['modern','medieval']){
       for(const variant of (angles?['chess960']:['standard','chess960','bughouse'])){
         await play(style,{variant,index:607})
         for(const degrees of (angles?[54,56,58,60,62,64]:[54])){
         if(angles){
           await p.evaluate(degrees=>{stage.orient(0,degrees*Math.PI/180,1);game.main.invalidate()},degrees)
           await snap('test-angle-'+style+'-'+degrees)
         }
         const summary=await p.evaluate(()=>{
           const actors=[...stage.actors.values()]
           const roots=actors.map(a=>a.model.root)
           const role=[]
           for(const {model,square} of actors){
             const {color,role:part,id}=model.piece
             const projection=model.medallion.position.clone()
             const pt=(obj,x=0,y=0,z=0)=>projection.clone().set(x,y,z).applyMatrix4(obj.matrixWorld)
             const diam=(obj,r,z=0)=>Math.abs(stage.project(pt(obj,r,0,z)).x-stage.project(pt(obj,-r,0,z)).x)
             const medal=diam(model.medallion,.135),head=diam(model.head,.125,.138),iris=diam(model.head,.01,.138)
             const hidden=new Map()
             const check=(item,point)=>{
               stage.ray.setFromCamera(point.clone().project(stage.camera),stage.camera)
               const hit=stage.ray.intersectObjects(roots,true)[0]
               if(!hit)return
               let o=hit.object
               while(o&&!roots.includes(o))o=o.parent
               const other=actors[roots.indexOf(o)]?.model
               if(other!==model)hidden.set(item,other?.piece.id)
             }
             check('medal',pt(model.medallion));check('left',pt(model.head,-.052,0,.139));check('right',pt(model.head,.052,0,.139))
             role.push({id,square,color,part,medal,head,iris,hidden:[...hidden]})
           }
           const range=k=>[Math.min(...role.map(r=>r[k])),Math.max(...role.map(r=>r[k]))].map(x=>+x.toFixed(1))
           return {width:stage.width,height:stage.height,medal:range('medal'),head:range('head'),iris:range('iris'),obscured:role.filter(r=>r.hidden.length).map(r=>[r.id,r.hidden])}
         })
         measures.push({viewport:[width,height],style,variant,degrees,...summary})
         console.log(JSON.stringify(measures.at(-1)))
         }
       }
     }
   }
   writeFileSync(root+'/screens/'+(angles?'angles':'metrics')+'.json',JSON.stringify(measures,null,2))
 }
 if(need('game')||need('home')){
   const tests=[
     ['open','rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2','e4','d5'],
     ['knight','r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3','f3','e5'],
     ['home','r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4','b5','c6'],
   ]
   for(const [tag,pos,from,to] of tests){
     if(!need('game')&&tag!=='home')continue
     for(const style of ['modern',tag==='open'?'court':'medieval']){
       for(const [width,height] of (style==='modern'?[[1366,768],[390,844]]:[[1366,768]])){
         await fit(width,height)
         await play(style,{speed:'normal',frequency:'often'},pos)
         if(tag==='home')await snap([tag,'setup',style,width].join('-'))
         console.log(await p.evaluate(({from,to})=>{
           const sq=s=>'abcdefgh'.indexOf(s[0])+8*(Number(s[1])-1)
           Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
           game.director.random=()=>0
           game.perform(0,game.match.legal.find(m=>m.from===sq(from)&&m.to===sq(to)),42)
           const {start,duration,scene,zoom,spec}=game.main.motion
           window.freeze=t=>{
             game.time=start+duration*t
             game.main.tick(game.time);game.voice.tick(game.time)
             return [stage.width,stage.height,stage.canvas.width,stage.canvas.height,stage.renderer.info.render.triangles,stage.paint.slow,stage.heading,stage.shotAngle]
           }
           return {duration,scene,zoom,spec}
         },{from,to}))
         for(const t of [.35,.51,.66]){
           console.log(await p.evaluate(t=>freeze(t),t))
           await snap([tag,style,width,Math.round(t*100)].join('-'))
           if(tag==='open'&&style==='modern'&&t===.51&&width===1366){
             await p.evaluate(()=>stage.sharpen());await snap('open-modern-1366-51-full')
           }
         }
         await p.evaluate(()=>{delete game.paused})
       }
     }
   }
 }
 if(need('detail')){
   await fit(1440,900);await play('medieval',{frequency:'often'});await lib();await large(true)
   for(const [style,key,t,orbit] of [
     ['modern','s-iron',.3,[.1,-.17,1.25]],['modern','s-salt',.54,[.22,-.17,1.35]],
     ['medieval','s-salt',.54,[.22,-.17,1.35]],['medieval','a-curtain-call',.47,[0,-.17,1.3]],
     ['modern','rival-len-oswald',.49,[0,-.17,1.35]],['modern','slap',.48,[0,-.14,1.1]],
     ['medieval','slap',.48,[0,-.14,1.1]],['court','slap',.48,[0,-.14,1.1]],
     ['modern','t-compartment',.43],['medieval','t-compartment',.43],['court','a-curtain-call',.5],
     ['modern','s-parrot',.3,[.1,-.18,1.25]],['medieval','s-parrot',.3,[.1,-.18,1.25]],
   ]){
     await roll(key,style,t,42,orbit);await snap('detail-'+style+'-'+key)
   }
   await exit()
 }
 if(need('board')){
   for(const style of styles){
     await play(style)
     await snap('start-'+style)
     if(style==='modern'||style==='medieval') {
       await p.evaluate(()=>{stage.orient(.04,.52,1.5);game.main.invalidate()})
       await snap('angle-'+style)
     }
   }
   await fit(390,844)
   for(const style of styles.slice(0,3)){
     await play(style,{variant:'chess960',index:607})
     await snap('phone-960-'+style)
     await tap('d2');await tap('d4')
     await p.waitForFunction(()=>game.match.turns.length===1&&!game.main.busy)
     await snap('phone-play-'+style)
   }
   await fit(320,568);await play('modern',{variant:'bughouse'});await snap('tiny-bug')
   await fit(844,390);await snap('wide-bug')
   await fit(768,1024);await snap('tablet-bug')
 }
 if(need('lib')){
   await fit();await play('modern');await lib()
   await roll('slap','modern',.35);await snap('small-stage')
   await large(true)
   for(const style of styles){
     for(const [key,t] of [['slap',.35],['nxq',.47],['a-curtain-call',.4],['p0',.4],['bit-near',.6]]){
       await roll(key,style,t);await snap('large-'+style+'-'+key)
     }
   }
   await fit(390,844)
   await roll('slap','medieval',.43);await snap('mobile-slap')
   await roll('a-curtain-call','modern',.4);await snap('mobile-queen')
   await large(false);await snap('mobile-library')
   await exit()
 }
 if(need('photo')||need('photo-acts')||need('photo-game')){
   await fit(390,844);await play('modern')
   await p.locator('[data-do="cast"]').first().tap()
   await p.locator('#photo').setInputFiles('public/art/rivals.webp')
   const c=p.locator('.crop canvas'),box=await c.boundingBox()
   await p.mouse.move(box.x+box.width*.15,box.y+box.height*.5);await p.mouse.down();await p.mouse.move(box.x+box.width*.65,box.y+box.height*.5);await p.mouse.up()
   await snap('photo-crop');await p.locator('[data-do=crop]').tap();await snap('photo-fit');await p.locator('[data-do=apply]').tap()
   await snap('photo-board')
   await tap('e2');await tap('e4')
   await p.waitForFunction(()=>game.match.turns.length===1&&!game.main.busy)
   await snap('photo-e4')
   console.log('photo IDs',await p.evaluate(()=>[...game.photos.keys()]))
   await fit()
   if(need('photo-game')){
       await tap('d7');await tap('d5')
       await p.waitForFunction(()=>game.match.turns.length===2&&!game.main.busy)
       await p.evaluate(()=>{
         game.apply({...game.options,speed:'normal',frequency:'often'},game.photos)
         game.director.random=()=>0
         Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
         game.perform(0,game.match.legal.find(m=>m.from===28&&m.to===35),42)
         const {start,duration,scene,spec}=game.main.motion
         window.live=t=>{game.time=start+duration*t;game.main.tick(game.time);game.voice.tick(game.time)}
       })
       for(const clock of [.25,.42,.51,.66,.77,.92]){
         await p.evaluate(t=>live(t),clock);await snap('photo-live-'+Math.round(clock*100))
       }
       await p.evaluate(()=>{delete game.paused})
       await p.waitForFunction(()=>!game.main.busy)
       await snap('photo-live-landing')
   }
   await lib();await large(true)
   if(need('photo-acts'))for(const style of styles){
     await roll('slap',style,.35,44)
     await snap('photo-slap-'+style)
     await roll('pxp-story',style,.48,44)
     await snap('photo-capture-'+style)
     await roll('p10',style,.49,44)
     await snap('photo-step-'+style)
   }
   if(need('photo'))for(const style of styles) {
     await p.evaluate(async style=>{const {clipFromTurn}=await import('/src/library/catalogue.ts'); const turn=game.match.turns[0];viewer.style=style;document.querySelector('#try-style').value=style;viewer.load(clipFromTurn(turn,game.options,viewer.clips),turn);viewer.pause();viewer.seek(.6)},style)
     console.log('photo',style,await p.evaluate(()=>[viewer.clip.id,viewer.theatre.cast,viewer.theatre.stage.style]))
     await snap('photo-'+style)
     await p.evaluate(()=>viewer.theatre.orbit(.95,-.14,1.4));await snap('photo-side-'+style)
     await p.evaluate(()=>viewer.theatre.orbit(1.5,0,1));await snap('photo-back-'+style)
   }
   await exit()
 }
}finally{await b?.close();await server.close()}
