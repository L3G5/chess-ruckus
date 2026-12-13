import { fittingRoom } from './fitting-room.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const base=resolve('work/atelier-modern')
const [label='trial',...requests]=process.argv.slice(2)
const folder=base+'/screens/'+label+'/'
mkdirSync(folder,{recursive:true})
process.env.TMPDIR=base+'/drafts'
const plugin=fittingRoom(label)
const server=await createServer({configFile:false,cacheDir:base+'/drafts/cache',plugins:[plugin],
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
const jobs=[
  ['office','who-nell',.54,[.13,-.17,1.38]],
  ['king','who-oswald',.46,[.4,-.17,1.38]],
  ['queen','a-curtain-call',.68,[-.68,-.08,1.28]],
  ['bishop','bxb',.48,[-.29,-.14,1.29]],
  ['rook','rival-brick-julep',.75,[.1,-.16,1.36]],
  ['knight','nxn',.542,[-.11,-.16,1.26],43],
  ['slap','slap',.475],
  ['photo','bxb',.48,[-.29,-.14,1.29]],
]
const studio={
  front:{yaw:0},angle:{yaw:39},profile:{yaw:-89},back:{yaw:162},over:{yaw:-22,pitch:56},
  clear:{bare:true,yaw:17},reverse:{bare:true,yaw:-48},side:{bare:true,yaw:93},
  shirt:{bare:true,yaw:-10,roles:'pbk',size:780},stage:{bare:true,yaw:10,roles:'qrn',size:780},
  slim:{female:true,yaw:-6},broad:{female:false,yaw:6},
  sweep:{action:true,yaw:-5},bow:{action:true,yaw:44,pitch:24},
}
let app
const info={},errors=[]
const has=key=>requests.includes(key)
try {
  await new Promise((ok,err)=>server.httpServer.once('error',err).listen(0,'127.0.0.1',ok))
  const url='http://127.0.0.1:'+server.httpServer.address().port+'/'
  app=await browser()
  const p=await app.newPage({viewport:{width:1440,height:900},hasTouch:true,locale:'en-US'})
  p.setDefaultTimeout(60000)
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/i.test(m.text()))errors.push(m.text())})
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  const save=(key,data)=>{
    if(errors.length)throw Error(errors.join('\n'))
    info[key]=data
    console.log(key,JSON.stringify(data))
    writeFileSync(base+'/drafts/'+label+'-'+key+'.json',JSON.stringify(data,null,2))
  }
  const poses=Object.keys(studio).filter(has)
  if(poses.length) {
    await p.goto(url+'work/atelier-modern/studio.html')
    await p.waitForFunction(()=>!!window.render)
    for(const key of poses){
      const {src,...stats}=await p.evaluate(settings=>render(settings),studio[key])
      save(key,stats)
      writeFileSync(folder+key+'.png',Buffer.from(src.split(',')[1],'base64'))
    }
  }
  if(has('phone')||has('all')||jobs.some(([key])=>has(key))) {
    await p.goto(url+'?lang=en')
    await p.waitForFunction(()=>window.game?.time>100)
    await p.evaluate(()=>document.fonts.ready)
    const snap=async (key,phone=false)=>{
      await p.waitForTimeout(240)
      save(key,await p.evaluate(async phone=>{
        const {renderer}=active
        const {calls,triangles}=renderer.info.render
        if(!calls||!triangles||renderer.getContext().getError()!==0)throw Error('GL issue')
        if(!phone)return {calls,triangles}
        const {report}=await import('/work/critic-human/measure.mjs')
        const marks=report(active),sum=k=>marks.reduce((a,m)=>a+m[k],0)
        return {calls,triangles,eyes:sum('eyes'),brows:sum('brows'),blocked:sum('cross'),meanHeight:sum('range')/marks.length}
      },phone))
      await p.screenshot({path:folder+key+'.png',clip:phone?undefined:{x:210,y:85,width:1020,height:610}})
    }
    if(has('phone')||has('all')){
      await p.setViewportSize({width:390,height:844})
      await p.evaluate(()=>{
        game.begin({...game.options,players:'local',side:'w',style:'modern',variant:'standard',turnBoard:false,
          sound:false,speed:'reduced',frequency:'off'},new Map())
        window.active=game.main.stage
      })
      for(const seat of ['w','b']){
        await p.evaluate(seat=>{active.orient(seat==='w'?0:Math.PI);game.main.invalidate()},seat)
        await p.waitForFunction(()=>!game.main.dirty)
        await snap('phone-'+seat,true)
      }
    }
    if(has('all')||jobs.some(([key])=>has(key))){
      await p.setViewportSize({width:1440,height:900})
      await p.evaluate(()=>{game.options.frequency='normal'})
      await p.keyboard.press('l')
      await p.locator('#preview').waitFor()
      await p.evaluate(()=>{window.v=game.menu.library;v.pause();v.enlarge(true);window.active=v.theatre.stage})
      for(const [key,id,t,orbit,seed=42] of jobs.filter(([key])=>has('all')||has(key))){
        await p.evaluate(({key,id,t,orbit,seed})=>{
          v.style='modern'
          document.querySelector('#try-style').value='modern'
          v.load(v.clips.find(c=>c.id===id),undefined,seed)
          v.pause()
          if(key==='photo') for(const {model} of active.actors.values())model.setPhoto('/art/rivals.webp')
          v.seek(t)
          if(orbit)v.theatre.orbit(...orbit)
        },{key,id,t,orbit,seed})
        await snap(key)
      }
    }
  }
} finally { await app?.close(); await server.close() }
