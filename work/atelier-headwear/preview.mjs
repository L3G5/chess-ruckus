import { createServer } from 'vite'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { browser } from '../qa/browser.mjs'

const base=resolve('work/atelier-headwear')
const [label='after',...jobs]=process.argv.slice(2)
const dir=base+'/screens/'+label+'/'
mkdirSync(dir,{recursive:true})
process.env.TMPDIR=base+'/drafts'
mkdirSync(process.env.TMPDIR,{recursive:true})
const want=job=>!jobs.length||jobs.includes(job)
const old=label==='before'?execFileSync('git',['show','1861a69aff6af153abd77fe0d9f6906769517286:work/wardrobe/millinery.ts'],{encoding:'utf8'}):null
const server=await createServer({configFile:false,cacheDir:base+'/drafts/cache',server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error',
  plugins:[{name:'millinery',enforce:'pre',transform(code,id) {
    if(id.endsWith('/work/wardrobe/index.ts'))return code.replace(/import \{ headwear \} from .+/, "import { headwear } from '../atelier-headwear'")
    if(id.endsWith('/work/atelier-headwear/index.ts')&&old)return old.replace("from './cut'","from '../wardrobe/cut'")
    if(id.endsWith('/src/art/player.ts')&&!code.includes('this.head.scale.setScalar(.91'))return code
      .replace('this.head.position.set(0,humanEyeY[role],.023)','this.head.position.set(0,humanEyeY[role]-.017,.031)')
      .replace('this.head.scale.setScalar(Math.min(1,scaleY/.6))',
        'this.head.scale.setScalar(.91*Math.min(1,scaleY/.6)); this.head.position.z+=.008;this.head.position.y-=.017*Math.min(1,scaleY)')
  }}]})
const angles=[[0,0],[-48,12],[90,1],[155,26],[15,49]]
const sheets={
  line:{roles:'prnbqk',angles:[[-23,8]],size:250},
  guard:{roles:'p',angles,size:316}, rook:{roles:'r',angles}, bishop:{roles:'b',angles}, knight:{roles:'n',angles},
  queen:{roles:'q',angles}, king:{roles:'k',angles},
  photos:{roles:'prnbqk',angles:[[-20,20]],photo:true,size:306},
  profile:{roles:'prnbqk',angles:[[92,-7]],size:302},
  high:{roles:'prnbqk',angles:[[7,45]],size:290},
  cameos:{roles:'prnbqk',angles:[[80,8]],photo:true,size:298},
}
const clips=[
  ['nell','who-nell',.54,[.13,-.17,1.38],'medieval'],
  ['crown','who-oswald',.46,[.4,-.17,1.38],'medieval'],
  ['courtesy','a-curtain-call',.47,[0,-.17,1.3],'medieval'],
  ['side','a-curtain-call',.68,[-.68,-.08,1.28],'modern'],
  ['mic','bxb',.48,[-.29,-.14,1.29],'modern'],
  ['rock','rival-brick-julep',.75,[.1,-.16,1.36],'medieval'],
  ['race','nxn',.542,[-.11,-.16,1.26],'modern',43],
  ['duck','kxp',.375,[0,-.12,1.12],'medieval'],
  ['grip','kxp',.592,[.11,-.16,1.18],'modern'],
  ['reach','rxr',.43,[.07,-.15,1.16],'modern'],
]
let session
try{
  if(jobs.includes('audit')){
    const {audit}=await server.ssrLoadModule('/work/atelier-headwear/audit.ts')
    const data=audit()
    console.log(data)
    writeFileSync(base+'/drafts/'+label+'-audit.json',JSON.stringify(data,null,2))
  }
  if(jobs.includes('photoTest')){
    process.env.FULL='1'
    await server.ssrLoadModule('/work/appearance/coverage.ts')
  }
  if(jobs.includes('test')){
    for(const t of ['ru-level/level.test','ru-crown-cover/cover.test','ru-mic-turn/mic-turn.test','ru-materials/materials.test','wardrobe/wardrobe.test','appearance/rig.test'])await server.ssrLoadModule('/work/'+t+'.ts')
  }
  const views=Object.keys(sheets).filter(want)
  if(views.length||clips.some(([job])=>want(job))||want('phone')||want('badge')){
    await new Promise((ok,fail)=>server.httpServer.once('error',fail).listen(0,'127.0.0.1',ok))
    const url='http://127.0.0.1:'+server.httpServer.address().port+'/'
    session=await browser()
    const p=await session.newPage({viewport:{width:1440,height:900},locale:'en-US',hasTouch:true})
    const errors=[]
    await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/i.test(m.text()))errors.push(m.text())})
    const check=()=>{if(errors.length)throw Error(errors.join('\n'))}
    p.setDefaultTimeout(60000)
    if(views.length){
      await p.goto(url+'work/atelier-headwear/studio.html')
      check()
      await p.waitForFunction(()=>window.render!==undefined)
      for(const name of views) {
        const {src}=await p.evaluate(data=>window.render(data),sheets[name])
        check()
        writeFileSync(dir+name+'.png',Buffer.from(src.split(',')[1],'base64'))
        console.log(name)
      }
      await p.evaluate(()=>window.release())
    }
    if(clips.some(([job])=>want(job))||want('phone')||want('badge')){
      await p.goto(url+'?lang=en')
      await p.waitForFunction(()=>window.game?.time>100)
      await p.evaluate(()=>document.fonts.ready)
      const result={}
      const snap=async(name,board=false)=>{
        await p.waitForTimeout(250)
        check()
        result[name]=await p.evaluate(async ({board,first})=>{
          const {renderer}=active
          const {calls,triangles}=renderer.info.render
          if(!calls||!triangles||renderer.getContext().getError()!==0)throw Error('Empty render or GL error')
          if(!board)return {calls,triangles}
          const {report}=await import('/work/critic-human/measure.mjs')
          const marks=report(active),sum=k=>marks.reduce((a,m)=>a+m[k],0)
          // Measure a second circle inside the rim. Return every transform
          // to the original pose before the next screenshot.
          const badges=Array.from(active.actors.values(),({model})=>[model.medallion,model.medallion.scale.clone()])
          for(const [disc] of badges)disc.scale.multiplyScalar(2/3)
          const inside=report(active)
          const inner=inside.reduce((a,m)=>a+m.cross,0)
          const innerHits=inside.filter(m=>m.cross>0).map(m=>[m.id,m.cross])
          for(const [disc,scale] of badges){disc.scale.copy(scale);disc.updateMatrixWorld(true)}
          const bands=[]
          if(active.style==='modern'){
            const canvas=document.createElement('canvas')
            const ctx=canvas.getContext('2d',{willReadFrequently:true})
            canvas.width=active.width
            canvas.height=active.height
            ctx.drawImage(renderer.domElement,0,0,active.width,active.height)
            for(const {model} of active.actors.values())if(model.piece.role==='b'){
              // Sample the top eleven directions against the hair, following
              // the geometry of each version, including the contrasting cut.
              const light=(x,y,z)=>{
                const v=active.project(model.head.localToWorld(active.camera.position.clone().set(x,y,z)))
                const [r,g,b]=ctx.getImageData(Math.floor(v.x),Math.floor(v.y),1,1).data
                return .213*r+.715*g+.072*b
              }
              let delta=0,count=0
              for(let i=-5;i<=5;i++){
                const sn=Math.sin(i*.16),cs=Math.cos(i*.16)
                const hair=light(.174*sn,.009+.175*cs,.066)
                const arc=z=>first?light(.183*sn,.009+.226*cs,z-.028):light(.201*sn,.001+.246*cs,z-.01)
                delta+=arc(0)-hair
                for(let j=-5;j<=5;j++)if(arc(.01*j)-hair>=50)count++
              }
              bands.push([model.piece.id,Math.round(delta/11),count])
            }
          }
          return {calls,triangles,eyes:sum('eyes'),brows:sum('brows'),blocked:sum('cross'),inner,innerHits,bands,trouble:marks.filter(m=>m.eyes<2||m.brows<2)}
        },{board,first:!!old})
        await p.screenshot({path:dir+name+'.png',clip:board?undefined:{x:210,y:85,width:1020,height:610}})
        console.log(name,result[name])
      }
      if(want('phone')||want('badge')){
        await p.setViewportSize({width:390,height:844})
        for(const style of ['modern','medieval']){
          await p.evaluate(style=>{
            game.begin({...game.options,players:'local',side:'w',style,variant:'standard',turnBoard:false,
              sound:false,speed:'reduced',frequency:'off'},new Map())
            window.active=game.main.stage
          },style)
          for(const seat of ['w','b']){
            await p.evaluate(seat=>{
              active.orient(seat==='w'?0:Math.PI)
              for(const {model} of active.actors.values())model.medallion.visible=true
              game.main.invalidate()
            },seat)
            await p.waitForFunction(()=>!game.main.dirty)
            if(want('phone'))await snap(style+'-'+seat,true)
            if(want('badge')){
              await p.evaluate(()=>{
                for(const actor of active.actors.values()){
                  actor.model.medallion.visible=false
                  actor.original=actor.square
                  actor.square=(actor.square<16?0:48)+(actor.square*5+3)%16
                }
                game.main.invalidate()
              })
              await p.waitForFunction(()=>!game.main.dirty)
              await snap(style+'-plain-'+seat,true)
              await p.evaluate(()=>{
                for(const actor of active.actors.values())actor.square=actor.original
              })
            }
          }
        }
      }
      if(clips.some(([job])=>want(job))){
        await p.setViewportSize({width:1440,height:900})
        await p.evaluate(()=>{game.options.frequency='normal'})
        await p.keyboard.press('l')
        await p.locator('#preview').waitFor()
        await p.evaluate(()=>{window.v=game.menu.library;v.pause();v.enlarge(true);window.active=v.theatre.stage})
        for(const [name,id,t,orbit,style,seed=42] of clips) if(want(name)) {
          await p.evaluate(({style,id,t,orbit,seed})=>{
            v.style=style
            document.querySelector('#try-style').value=style
            v.load(v.clips.find(c=>c.id===id),undefined,seed)
            v.pause()
            v.seek(t)
            v.theatre.orbit(...orbit)
          },{style,id,t,orbit,seed})
          await snap(name)
        }
      }
      writeFileSync(base+'/drafts/'+label+'.json',JSON.stringify(result,null,2))
    }
  }
}finally{await session?.close();await server.close()}
