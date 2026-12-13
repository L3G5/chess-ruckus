import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {resolve} from 'node:path'
import {writeFileSync,mkdirSync} from 'node:fs'

const base=resolve('work/critic-human')
const label=process.argv[2]||'reference'
const target=base+'/screens/'+label
mkdirSync(target,{recursive:true})
mkdirSync(base+'/.cache',{recursive:true})
process.env.TMPDIR=base+'/.cache'
const kinds=process.argv.slice(3)
const check=(n)=>!kinds.length||kinds.includes(n)
const server=await createServer({configFile:false,cacheDir:base+'/.cache/vite-'+label,
  plugins:[(await import('./transform.mjs')).experiment(label)],
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
const jobs=[
  ['pawn','s-salt',.54,[.22,-.17,1.35]],
  ['robe','a-curtain-call',.47,[0,-.17,1.3]],
  ['rook','rival-brick-julep',.75,[.1,-.16,1.36]],
  ['hands','s-salt',.54,[-.53,-.17,1.38],46],
  ['knight','nxn',.542,[-.11,-.16,1.26],43],
  ['bishop','bxb',.48,[-.3,-.14,1.29]],
  ['royal','qxq-story',.44],
  ['action','slap',.475],
]
const errors=[],info={}
let app
try{
  await new Promise((ok,err)=>server.httpServer.once('error',err).listen(0,'127.0.0.1',ok))
  const url='http://127.0.0.1:'+server.httpServer.address().port+'/'
  app=await browser()
  const p=await app.newPage({viewport:{width:1440,height:900},hasTouch:true,locale:'en-US'})
  p.setDefaultTimeout(60000)
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/i.test(m.text()))errors.push(m.text())})
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await p.goto(url+'?lang=en')
  await p.waitForFunction(()=>window.game?.time>100)
  await p.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all(['gallery','skyline','kingdom','woods','study'].map(name=>{
      const img=new Image()
      img.src='/art/'+name+'.webp'
      return img.decode()
    }))
  })
  const shot=async(name)=>{
    await p.waitForTimeout(280)
    if(errors.length)throw Error(errors.join('\n'))
    info[name]=await p.evaluate(()=>{
      const stage=window.nowStage
      const {renderer,actors}=stage
      const {calls,triangles}=renderer.info.render
      if(!calls||!triangles||renderer.getContext().getError()!==0)throw Error('GL issue')
      const sizes=[...actors.values()].map(({model:m})=>{
        const point=x=>stage.project(m.head.localToWorld(stage.camera.position.clone().set(x,0,.12)))
        return[m.piece.id,Math.round(Math.abs(point(.14).x-point(-.14).x))]
      })
      return {calls,triangles,sizes}
    })
    if(name.includes('-1440-')&&['medieval','modern'].includes(name.split('-')[0]))info[name].report=await p.evaluate(async()=>{const {report}=await import('/work/critic-human/measure.mjs');return report(nowStage)})
    await p.screenshot({path:target+'/'+name+'.png'})
    console.log(name,info[name].calls,info[name].triangles,info[name].sizes.slice(0,4))
  }
  const humans=['modern','medieval']
  const all=[...humans,'court','festival']
  if(kinds.includes('perf')) {
    for(const style of humans) {
      await p.evaluate(style=>{
        game.begin({...game.options,players:'local',side:'w',style,variant:'standard',
          turnBoard:false,sound:false,speed:'reduced',frequency:'off'},new Map())
        window.nowStage=game.main.stage
      },style)
      await p.waitForFunction(()=>!game.main.dirty)
      info[style]=await p.evaluate(async()=>{
        const {rehearse}=await import('/work/critic-human/rehearse.mjs')
        return rehearse(nowStage)
      })
      console.log(style,info[style].angles,info[style].render)
    }
  }
  if(kinds.includes('game')) {
    for(const style of humans) {
      await p.evaluate(style=>{
        game.begin({...game.options,players:'local',side:'w',style,variant:'standard',
          turnBoard:false,sound:false,speed:'reduced',frequency:'off'},new Map())
        window.nowStage=game.main.stage
      },style)
      for(const step of ['e2e4','e7e5','g1f3','b8c6','f1b5','a7a6']){
        await p.waitForFunction(()=>!game.main.busy)
        await p.evaluate(step=>{
          const square=(offset)=>step.charCodeAt(offset)-97+8*(Number(step[offset+1])-1)
          const m=game.match.legal.find(m=>m.from===square(0)&&m.to===square(2))
          if(!m)throw Error('Illegal move '+step)
          game.perform(0,m,48)
        },step)
      }
      await p.waitForFunction(()=>!game.main.busy)
      for(const seat of ['w','b']){
        await p.evaluate(seat=>{nowStage.orient(seat==='w'?0:Math.PI);game.main.invalidate()},seat)
        await p.waitForFunction(()=>!game.main.dirty)
        await shot(style+'-1440-mid-'+seat)
      }
    }
  }
  if(check('board')||check('phone'))for(const style of kinds.includes('human')?humans:all){
    await p.setViewportSize({width:1440,height:900})
    await p.evaluate(style=>{
      game.begin({...game.options,players:'local',side:'w',style,variant:'standard',
         turnBoard:false,sound:false,speed:'reduced',frequency:'off'},new Map())
      window.nowStage=game.main.stage
    },style)
    for(const [width,height] of [[1440,900],[390,844]]){
      if(!check(width===390?'phone':'board'))continue
      await p.setViewportSize({width,height})
      for(const seat of ['w','b']){
        await p.evaluate(seat=>{
          nowStage.orient(seat==='w'?0:Math.PI)
          game.main.invalidate()
        },seat)
        await p.waitForFunction(()=>!game.main.dirty)
        await shot([style,width,seat].join('-'))
      }
    }
  }
  if(jobs.some(([n])=>check(n))){
    await p.setViewportSize({width:1440,height:900})
    await p.evaluate(()=>{game.options.frequency='normal'})
    await p.keyboard.press('l')
    await p.locator('#preview').waitFor()
    await p.evaluate(()=>{window.v=game.menu.library;v.pause();v.enlarge(true);window.nowStage=v.theatre.stage})
    for(const [name,id,t,orbit,seed=42] of jobs)if(check(name)){
      for(const style of (name==='action'?all:humans)){
        await p.evaluate(({style,id,t,orbit,seed})=>{
          v.style=style
          document.querySelector('#try-style').value=style
          const c=v.clips.find(c=>c.id===id)
          if(!c)throw Error(id+" missing. Found "+v.clips.filter(c=>c.group==="rivals").map(c=>c.id))
          v.load(c,undefined,seed)
          v.pause()
          v.seek(t)
          if(orbit)v.theatre.orbit(...orbit)
        },{style,id,t,orbit,seed})
        await shot(style+'-'+name)
      }
    }
  }
  writeFileSync(target+'/info-'+kinds.join('-')+'.json',JSON.stringify(info,null,2))
} finally {await app?.close();await server.close()}
