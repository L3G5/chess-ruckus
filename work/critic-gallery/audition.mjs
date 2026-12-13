import {original} from '../atelier-fit/original.mjs'
import { browser } from '../qa/browser.mjs'
import { createServer } from 'vite'
import { resolve } from 'node:path'
import { mkdirSync,writeFileSync } from 'node:fs'
const base=resolve('work/critic-gallery')
const out=base+'/screens/'
process.env.TMPDIR=base+'/drafts'
mkdirSync(process.env.TMPDIR,{recursive:true})
const variant=process.argv[2]??'a'
mkdirSync(out,{recursive:true})
const server=await createServer({configFile:false,cacheDir:base+'/drafts/cache',
  plugins:[{name:'audition',enforce:'pre',transform(code,id) {
    // No source edits. The experiment scales each head about eye height,
    // brings it slightly forward, and lets the neck meet an inclined collar.
    const archived=original(id)
    if(variant==='a'||id.endsWith('/work/wardrobe/index.ts'))return archived
    if(archived)code=archived
    if(variant==='d') {
      if(id.endsWith('/src/art/player.ts'))return code
        .replace('this.head.scale.setScalar(Math.min(1,scaleY/.6))',
          'this.head.scale.setScalar(.91*Math.min(1,scaleY/.6)); this.head.position.z+=.008;this.head.position.y-=.017*Math.min(1,scaleY)')
      if(id.endsWith('/work/ru-tailoring/fit.ts'))return code
        .replace('feminine?.077:.091','feminine?.071:.082')
        .replace('[1,1,.94,.73,.46,.4]','[1,1,1.28,1.23,.76,.44]')
        .replace('r*.917,r*.917,.007','r*.97,r*.915,.009')
      if(id.endsWith('/work/wardrobe/tailor.ts'))return code
        .replace('[-.09,-.079,.079],[-.035,-.084,.084],[.02,-.086,.086]', '[-.09,-.079,.079],[-.052,-.083,.083]')
        .replace('[[.002,.172,.177],[.021,.17,.173],[.061,.13,.141],[.078,.112,.12]]', '[[.002,.174,.193],[.021,.173,.192],[.061,.139,.163],[.078,.112,.124]]')
        .replace('.012*i,.174,.179','.012*i,.176,.195')
        .replace('s-.054,.184','s-.054,.201')
        .replace('s+.036,.11,.104],[s+.066,.116,.111],[s+.117,.098,.098],[s+.117,.08,.08','s+.036,.11,.104],[s+.066,.116,.111],[s+.126,.098,.098],[s+.126,.08,.08')
        .replace('const crease=Math.max(0,1-(y-.175)*3.8)', 'const crease=Math.max(0,1-(y-.175)*3.8); if (!guard && f.modern && role==="p") { const front=Math.max(0,Math.cos(a)); const folds=.005*Math.cos(8*a+y*30)+.004*Math.sin(12*a-y*21); const dart=front*Math.min(1,Math.abs(x)*8)*Math.min(1,Math.max(0,(s+.01-y)*7)); z+=folds*dart }')
        .replace('w*.956,d*.95','w*.95,d*.96')
        .replace('w*1.063,d*1.075','w*1.063,d*1.091')
        .replace('s+.045,w*.972,d*.79','s+.044,w*.972,d*.79')
        .replace('s+.07,w*.722,d*.666','s+.075,w*.722,d*.666')
        .replace('s+.084,w*.504,d*.604','s+.088,w*.504,d*.604')
        .replace('s+.087,.063,.053','s+.093,.063,.053')
      if(id.endsWith('/work/wardrobe/limbs.ts'))return code
        .replace('-.058,.002','-.044,.002').replace('-.053,radius*.49','-.04,radius*.49')
        .replace('-.037,radius*.82','-.029,radius*.82')
      if(id.endsWith('/work/ru-materials/finish.ts'))return code
        .replace('1-.77*collar-.48*joint','1-.61*collar-.34*joint')
      return
    }
    const k=variant==='b'?.915:.86
    if(id.endsWith('/src/art/player.ts'))return code
      .replace('this.head.scale.setScalar(Math.min(1,scaleY/.6))',
        'this.head.scale.setScalar('+k+'*Math.min(1,scaleY/.6));this.head.position.z+=.01;this.head.position.y-=.006')
    if(id.endsWith('/work/wardrobe/cut.ts'))return code
      .replace('eye-.282','eye-.292')
      .replace('.18 : role===\'p\'?.19 : .204','.19 : role===\'p\'?.20 : .212')
    if(id.endsWith('/work/ru-tailoring/fit.ts'))return code
      .replace('feminine?.077:.091','feminine?.069:.081')
      .replace('[1,1,.94,.73,.46,.4]','[1,1,1.12,1.18,.61,.44]')
      .replace('r*.917,r*.917,.007','r*.96,r*.917,.011')
      .replace('i>1?.008:.002','i>1?.015:.005')
    if(id.endsWith('/work/wardrobe/tailor.ts'))return code
      .replace('w*.956,d*.95','w*.956,d*.966')
      .replace('w*1.063,d*1.075','w*1.063,d*1.112')
      .replace('w*1.047,d*.92','w*1.052,d*.93')
      .replace('s+.045,w*.972,d*.79','s+.048,w*.972,d*.79')
      .replace('s+.07,w*.722,d*.666','s+.083,w*.722,d*.666')
      .replace('s+.084,w*.504,d*.604','s+.106,w*.504,d*.604')
      .replace('s+.087,.063,.053','s+.111,.063,.053')
    if(id.endsWith('/work/wardrobe/limbs.ts'))return code
      .replace('-.058,.002','-.043,.002').replace('-.053,radius*.49','-.039,radius*.49')
      .replace('-.037,radius*.82','-.026,radius*.82')
    if(id.endsWith('/work/ru-materials/finish.ts'))return code
      .replace('1-.77*collar-.48*joint','1-.54*collar-.37*joint')
  }}],server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
let session
try{
  await new Promise((ok,fail)=>server.httpServer.once('error',fail).listen(0,'127.0.0.1',ok))
  const url='http://127.0.0.1:'+server.httpServer.address().port+'/'
  session=await browser()
  const p=await session.newPage({viewport:{width:1440,height:900},locale:'en-US',hasTouch:true})
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  p.on('pageerror',err=>console.error(err.message))
  p.setDefaultTimeout(30000)
  await p.goto(url+'?lang=en')
  await p.waitForFunction(()=>window.game?.time>100)
  await p.evaluate(()=>document.fonts.ready)
  const result={}
  const snap=async(name,board=false)=>{
    await p.waitForTimeout(280)
    if(board) result[name]=await p.evaluate(async ()=>{
      const {report}=await import('/work/critic-human/measure.mjs')
      const marks=report(active)
      const sum=k=>marks.reduce((a,m)=>a+m[k],0)
      return {eyes:sum('eyes'),brows:sum('brows'),blocked:sum('cross'),meanHeight:sum('range')/marks.length}
    })
    await p.screenshot({path:out+variant+'-'+name+'.png',clip:board?undefined:{x:210,y:85,width:1020,height:610}})
    console.log(name,result[name]??'')
  }
  await p.setViewportSize({width:390,height:844})
  for(const style of ['modern','medieval']){
    await p.evaluate(style=>{
      game.begin({...game.options,players:'local',side:'w',style,variant:'standard',turnBoard:false,
        sound:false,speed:'reduced',frequency:'off'},new Map())
      window.active=game.main.stage
      game.main.invalidate()
    },style)
    await p.waitForFunction(()=>!game.main.dirty)
    await snap(style+'-board',true)
  }
  await p.setViewportSize({width:1440,height:900})
  await p.evaluate(()=>{game.options.frequency='normal'})
  await p.keyboard.press('l')
  await p.locator('#preview').waitFor()
  await p.evaluate(()=>{window.v=game.menu.library;v.pause();v.enlarge(true);window.active=v.theatre.stage})
  for(const [name,id,t,orbit,style] of [
    ['office','who-nell',.54,[.13,-.17,1.38],'modern'],
    ['guard','who-nell',.54,[.13,-.17,1.38],'medieval'],
    ['court','a-curtain-call',.47,[0,-.17,1.30],'medieval'],
    ['queen','a-curtain-call',.68,[-.68,-.08,1.28],'modern'],
    ['bishop','bxb',.48,[-.29,-.14,1.29],'modern'],
    ['king','who-oswald',.46,[.4,-.17,1.38],'medieval'],
  ]) {
    await p.evaluate(({style,id,t,orbit})=>{
      v.style=style
      document.querySelector('#try-style').value=style
      v.load(v.clips.find(c=>c.id===id),undefined,42)
      v.pause()
      v.seek(t)
      v.theatre.orbit(...orbit)
    },{style,id,t,orbit})
    await snap(name)
  }
  writeFileSync(base+'/drafts/'+variant+'.json',JSON.stringify(result,null,2))
}finally{await session?.close();await server.close()}
