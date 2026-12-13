import { browser } from '../qa/browser.mjs'
import { createServer } from 'vite'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { writeFileSync,mkdirSync } from 'node:fs'

const root=resolve('work/ru-hair')
const [tag='live',...jobs]=process.argv.slice(2)
const out=root+'/screens/'+tag
mkdirSync(out,{recursive:true})
process.env.TMPDIR=root+'/.cache'
mkdirSync(process.env.TMPDIR,{recursive:true})
const want=name=>jobs.length===0||jobs.includes(name)
// Keep the current eyes, costumes and camera in both renders.
const source=tag==='before'?execFileSync('git',['show','4d89989:work/portraits/hair.ts'],{encoding:'utf8'}):undefined
const server=await createServer({configFile:false,cacheDir:root+'/.cache/vite',
  plugins:[{name:'hair',enforce:'pre',transform(code,id){
    if(id.endsWith('/work/portraits/hair.ts'))return source
  }}],server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
const shots=[
  ['nell','who-nell',.54,[.13,-.17,1.38]],
  ['una','who-una',.63,[-.38,-.17,1.38]],
  ['dot','who-dot',.46,[.4,-.17,1.38]],
  ['oswald','who-oswald',.46,[.4,-.17,1.38]],
  ['queen','a-curtain-call',.47,[0,-.17,1.3]],
  ['side','a-curtain-call',.68,[-.68,-.08,1.28]],
  ['pawn','s-salt',.54,[.22,-.17,1.35],42],
  ['other','s-salt',.54,[-.53,-.17,1.38],46],
  ['bishop','bxb',.48,[-.29,-.14,1.29]],
  ['rook','rival-brick-julep',.75,[.1,-.16,1.36]],
  ['knight','nxn',.542,[-.11,-.16,1.26],43],
]
const sheets=[
  ['nellFace','role=p&era=modern&female=1&seed=1272644934&spin=30&yaw=-30&action=1&cols=3&rows=1&size=496'],
  ['unaFace','role=p&era=modern&female=1&seed=307234715&spin=30&yaw=-30&action=1&cols=3&rows=1&size=496'],
  ['white','role=q&era=medieval&seed=3350630065&spin=45&action=1&cols=4&rows=2&size=334'],
  ['black','role=q&era=medieval&seed=3849389480&spin=45&action=1&cols=4&rows=2&size=334'],
  ['bun','role=q&era=modern&seed=3849389480&spin=45&action=1&cols=4&rows=2&size=334'],
  ['curl','role=p&era=modern&female=1&seed=144711673&spin=45&action=1&cols=4&rows=2&size=334'],
  ['beard','role=k&era=medieval&female=0&seed=3599139289&spin=45&action=1&cols=4&rows=2&size=334'],
  ['short','role=p&era=modern&female=0&seed=1786611579&spin=45&action=1&cols=4&rows=2&size=334'],
  ['sweep','role=p&era=modern&female=1&seed=673071915&spin=45&action=1&cols=4&rows=2&size=334'],
  ...['modern','medieval'].flatMap(style=>[6,54].map(a=>[style+a,'cast&era='+style+'&cols=8&rows=4&size=184&action=1&angle='+a])),
]
let session
const eras=['modern','medieval'],result={},errors=[]
try{
  await new Promise((ok,fail)=>server.httpServer.once('error',fail).listen(0,'127.0.0.1',ok))
  const url='http://127.0.0.1:'+server.httpServer.address().port+'/'
  session=await browser()
  const p=await session.newPage({viewport:{width:1540,height:920},locale:'en-US',hasTouch:true})
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/i.test(m.text()))errors.push(m.text())})
  p.setDefaultTimeout(60000)
  for(const [name,args] of sheets)if(want(name)){
    await p.goto(url+'work/portraits/studio.html?'+args)
    await p.waitForSelector('body[data-done]')
    if(errors.length)throw Error(errors.join('\n'))
    await p.locator('canvas').screenshot({path:out+'/'+name+'.png'})
    console.log(name)
  }
  if(shots.some(([n])=>want(n))||want('board')||want('phone')){
    await p.setViewportSize({width:1440,height:900})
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
    const snap=async(name,board=false)=>{
      await p.waitForTimeout(280)
      if(errors.length)throw Error(errors.join('\n'))
      result[name]=await p.evaluate(async board=>{
        const {renderer,actors}=active
        const {calls,triangles}=renderer.info.render
        const gl=renderer.getContext()
        if(!calls||!triangles||gl.getError()||gl.isContextLost())throw Error('Empty render or WebGL error')
        const ids=[...actors.values()].map(({model:m})=>m.piece.id)
        if(!board)return {calls,triangles,ids}
        const {report}=await import('/work/critic-human/measure.mjs')
        const marks=report(active)
        const sum=k=>marks.reduce((a,m)=>a+m[k],0)
        return {calls,triangles,eyes:sum('eyes'),brows:sum('brows'),blocked:sum('cross')}
      },board)
      await p.screenshot({path:out+'/'+name+'.png'})
      console.log(name,result[name])
    }
    if(want('board')||want('phone'))for(const style of eras){
      await p.setViewportSize({width:1440,height:900})
      await p.evaluate(style=>{
        game.begin({...game.options,players:'local',side:'w',style,variant:'standard',
          turnBoard:false,sound:false,speed:'reduced',frequency:'off'},new Map())
        window.active=game.main.stage
      },style)
      for(const [width,height] of [[1440,900],[390,844]])if(want(width===390?'phone':'board')){
        await p.setViewportSize({width,height})
        for(const seat of ['w','b']){
          await p.evaluate(seat=>{active.orient(seat==='w'?0:Math.PI);game.main.invalidate()},seat)
          await p.waitForFunction(()=>!game.main.dirty)
          await snap(style+'-'+width+'-'+seat,true)
        }
      }
    }
    if(shots.some(([n])=>want(n))){
      await p.setViewportSize({width:1440,height:900})
      await p.evaluate(()=>{game.options.frequency='normal'})
      await p.keyboard.press('l')
      await p.locator('#preview').waitFor()
      await p.evaluate(()=>{window.v=game.menu.library;v.pause();v.enlarge(true);window.active=v.theatre.stage})
      for(const [name,id,t,orbit,seed=42] of shots)if(want(name))for(const style of eras){
        await p.evaluate(({style,id,t,orbit,seed})=>{
          v.style=style
          document.querySelector('#try-style').value=style
          v.load(v.clips.find(c=>c.id===id),undefined,seed)
          v.pause()
          v.seek(t)
          v.theatre.orbit(...orbit)
        },{style,id,t,orbit,seed})
        await snap(style+'-'+name)
      }
    }
    writeFileSync(out+'/info.json',JSON.stringify(result,null,2))
  }
}finally{await session?.close();await server.close()}
