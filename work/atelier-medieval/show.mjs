import { browser } from '../qa/browser.mjs'
import { studio } from './studio.mjs'
import { resolve } from 'node:path'
import { mkdirSync, writeFileSync } from 'node:fs'
const base=resolve('work/atelier-medieval')
const [label='live',...samples]=process.argv.slice(2)
const out=base+'/screens/'
mkdirSync(out,{recursive:true})
const server=await studio(label)
const studies={
  posed:{},
  front:{hide:true,spacing:.72,height:.72,size:475,centre:.48,angle:0,pitch:.07},
  side:{hide:true,spacing:.68,height:.85,size:490,centre:.5,angle:1.26,pitch:.04},
  back:{hide:true,spacing:.68,height:.8,size:500,centre:.5,angle:2.72,pitch:.26},
  open:{hide:'all',spacing:.57,height:.57,size:572,centre:.415,angle:.33,pitch:.19},
  compare:{compare:true,hide:true,spacing:.67,height:.63,size:460,centre:.447,angle:-.18,pitch:.12,rows:['w','w','b','b']},
  guard:{compare:true,rows:['w','w','b','b'],roles:'pr',hide:true,spacing:.72,height:.57,size:670,centre:.422,angle:-.46},
  turn:{rows:['w','w','w','b','b','b'],shots:[{angle:-.7},{angle:-1.5},{angle:-2.7},{angle:.7},{angle:1.5},{angle:2.7}],size:300,height:1.18},
  act:{rows:['w','b','w','b'],shots:[{pose:'cheer',time:.36},{pose:'slap',time:.41},{pose:'dodge',time:.53,angle:-.33},{pose:'move',time:.7,angle:-1.07}],size:290,spacing:1.05,height:1.33},
  builds:{rows:['w','b','w','b'],shots:[{female:false},{female:false},{female:true},{female:true}],hide:true,spacing:.73,height:.74,size:420,centre:.47,angle:.36},
}
const clips=[
 ['guard','who-nell',.54,[.13,-.17,1.38]],
 ['court','a-curtain-call',.47,[0,-.17,1.30]],
 ['king','who-oswald',.46,[.4,-.17,1.38]],
 ['bishop','bxb',.48,[-.3,-.14,1.29]],
 ['rook','rival-brick-julep',.75,[.1,-.16,1.36]],
 ['knight','nxn',.542,[-.11,-.16,1.26],43],
]
let session
const errors=[],results={}
const log=(name,r)=>{results[name]=r;console.log(name,r)}
try {
  await new Promise((ok,fail)=>server.httpServer.once('error',fail).listen(0,'127.0.0.1',ok))
  const url='http://127.0.0.1:'+server.httpServer.address().port+'/'
  session=await browser()
  const p=await session.newPage({viewport:{width:1440,height:900},locale:'en-US',hasTouch:true})
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/i.test(m.text()))errors.push(m.text())})
  p.setDefaultTimeout(45000)
  if(samples.some(n=>studies[n])){
    await p.goto(url+'work/atelier-medieval/bench.html')
    await p.waitForFunction(()=>typeof window.show==='function')
    for(const name of samples.filter(n=>studies[n])) {
      const {stats,bytes}=await p.evaluate(options=>({stats:window.show(options),bytes:window.proof.toDataURL().split(',')[1]}),studies[name])
      writeFileSync(out+label+'-'+name+'.png',Buffer.from(bytes,'base64'))
      log(name,stats)
    }
  }
  if(samples.includes('phone')||samples.includes('clips')){
    await p.goto(url+'?lang=en')
    await p.waitForFunction(()=>window.game?.time>100)
    await p.evaluate(()=>document.fonts.ready)
    const snap=async(name,board=false)=>{
      await p.waitForTimeout(320)
      const data=await p.evaluate(async board=>{
        const {calls,triangles}=active.renderer.info.render
        if(!calls||!triangles||active.renderer.getContext().getError())throw Error('GL issue')
        if(!board)return {calls,triangles}
        const {report}=await import('/work/critic-human/measure.mjs')
        const marks=report(active)
        const sum=k=>marks.reduce((a,m)=>a+m[k],0)
        return {eyes:sum('eyes'),brows:sum('brows'),blocked:sum('cross'),meanHeight:sum('range')/marks.length,calls,triangles}
      },board)
      log(name,data)
      await p.screenshot({path:out+label+'-'+name+'.png',clip:board?undefined:{x:210,y:85,width:1020,height:610}})
    }
    await p.setViewportSize({width:390,height:844})
    await p.evaluate(()=>{
      game.begin({...game.options,players:'local',side:'w',style:'medieval',variant:'standard',turnBoard:false,
        sound:false,speed:'reduced',frequency:'off'},new Map())
      window.active=game.main.stage
      game.main.invalidate()
    })
    if(samples.includes('phone'))for(const seat of ['w','b']){
      await p.evaluate(seat=>{active.orient(seat==='w'?0:Math.PI);game.main.invalidate()},seat)
      await p.waitForFunction(()=>!game.main.dirty)
      await snap('phone-'+seat,true)
    }
    if(samples.includes('clips')){
      await p.setViewportSize({width:1440,height:900})
      await p.evaluate(()=>{game.options.frequency='normal'})
      await p.keyboard.press('l')
      await p.locator('#preview').waitFor()
      await p.evaluate(()=>{window.v=game.menu.library;v.pause();v.enlarge(true);window.active=v.theatre.stage})
      for(const [name,id,t,orbit,seed=42] of clips){
        await p.evaluate(({id,t,orbit,seed})=>{
          v.style='medieval'
          document.querySelector('#try-style').value='medieval'
          v.load(v.clips.find(c=>c.id===id),undefined,seed)
          v.pause()
          v.seek(t)
          v.theatre.orbit(...orbit)
        },{id,t,orbit,seed})
        await snap('clip-'+name)
      }
    }
  }
  if(errors.length)throw Error(errors.join('\n'))
  writeFileSync(base+'/drafts/'+label+'-'+samples.join('-')+'.json',JSON.stringify(results,null,2))
}finally{await session?.close();await server.close()}
