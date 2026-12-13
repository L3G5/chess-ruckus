import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {resolve} from 'node:path'
import {writeFileSync,mkdirSync} from 'node:fs'
import {experiment} from './transform.mjs'

const base=resolve('work/ru-tailoring')
const [label='reference',...picks]=process.argv.slice(2)
const folder=base+'/screens/'+label
mkdirSync(folder,{recursive:true})
process.env.TMPDIR=base+'/.cache'
mkdirSync(process.env.TMPDIR,{recursive:true})
const server=await createServer({configFile:false,cacheDir:base+'/.cache/vite-'+label,
  plugins:label==='live'?[]:[experiment(label)],server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
const jobs=[
  ['bishop','bxb',.48,[-.3,-.14,1.29]],
  ['sleeve','bxb',.61,[.22,-.14,1.4]],
  ['bishop2','bxb',.48,[2.72,-.14,1.3]],
  ['rook','rival-brick-julep',.75,[.1,-.16,1.36]],
  ['pawn','s-salt',.54,[.22,-.17,1.35]],
  ['robe','a-curtain-call',.47,[0,-.17,1.3]],
  ['knight','nxn',.542,[-.11,-.16,1.26],43],
  ['royal','qxq-story',.44],
  ['action','slap',.475],
  ['zip','b1',.565],
  ['halo','b3',.525],
  ['punch','p9',.39],
]
const errors=[],info={}
let app
const styles=(process.env.STYLES||'modern,medieval').split(',')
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
    await Promise.all(['gallery','skyline','kingdom','woods','study','rivals'].map(name=>{
      const img=new Image()
      img.src='/art/'+name+'.webp'
      return img.decode()
    }))
  })
  const shot=async(name)=>{
    await p.waitForTimeout(220)
    if(errors.length)throw Error(errors.join('\n'))
    info[name]=await p.evaluate(()=>{
      const {renderer,actors}=window.nowStage
      const {calls,triangles}=renderer.info.render
      if(!calls||!triangles||renderer.getContext().getError()!==0)throw Error('GL issue')
      const cast=Array.from(actors.values(),({model})=>[model.piece.id,!!model.photo])
      return {calls,triangles,cast}
    })
    await p.screenshot({path:folder+'/'+name+'.png'})
    console.log(name,info[name].calls,info[name].triangles,info[name].cast.slice(0,3))
  }
  for(const style of styles)if(picks.includes('board')||picks.includes('phone')||picks.includes('perf')){
    await p.setViewportSize({width:1440,height:900})
    await p.evaluate(style=>{
      game.begin({...game.options,players:'local',side:'w',style,variant:'standard',
        turnBoard:false,sound:false,speed:'reduced',frequency:'off'},new Map())
      window.nowStage=game.main.stage
    },style)
    if(picks.includes('perf')){
      await p.waitForFunction(()=>!game.main.dirty)
      info[style]=await p.evaluate(async style=>{
        const {rehearse}=await import('/work/ru-tailoring/performance.mjs')
        return rehearse(nowStage,style)
      },style)
      console.log(style,info[style].stats,info[style].counts)
    }
    for(const [kind,width,height] of [['board',1440,900],['phone',390,844]]){
      if(!picks.includes(kind))continue
      await p.setViewportSize({width,height})
      for(const seat of ['w','b']){
        await p.evaluate(seat=>{nowStage.orient(seat==='w'?0:Math.PI);game.main.invalidate()},seat)
        await p.waitForFunction(()=>!game.main.dirty)
        await shot([style,width,seat].join('-'))
      }
    }
  }
  if(jobs.some(([n])=>picks.includes(n))||picks.includes('motion')){
    await p.setViewportSize({width:1440,height:900})
    await p.evaluate(()=>{game.options.frequency='normal'})
    await p.keyboard.press('l')
    await p.locator('#preview').waitFor()
    await p.evaluate(()=>{window.v=game.menu.library;v.pause();v.enlarge(true);window.nowStage=v.theatre.stage})
    const scenes=jobs.filter(([name])=>picks.includes(name))
    if(picks.includes('motion'))for(const t of [.19,.32,.45,.48,.54,.62,.77,.88])scenes.push(['motion-'+t,'bxb',t,[-.3,-.14,1.29]])
    for(const [name,id,t,orbit,seed=42] of scenes)for(const style of styles){
      await p.evaluate(({style,id,t,orbit,seed,photo})=>{
        v.style=style
        document.querySelector('#try-style').value=style
        const c=v.clips.find(c=>c.id===id)
        if(!c)throw Error(id)
        v.load(c,undefined,seed)
        v.pause()
        if(photo)for(const {model} of nowStage.actors.values())model.setPhoto('/art/rivals.webp')
        v.seek(t)
        if(orbit)v.theatre.orbit(...orbit)
      },{style,id,t,orbit,seed,photo:picks.includes('photo')})
      await shot(style+'-'+name+(picks.includes('photo')?'-photo':''))
    }
  }
  writeFileSync(folder+'/info-'+picks.join('-')+'.json',JSON.stringify(info,null,2))
} finally {await app?.close();await server.close()}
