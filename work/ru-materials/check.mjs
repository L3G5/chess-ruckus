import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {resolve} from 'node:path'
import {writeFileSync,mkdirSync} from 'node:fs'

const root=resolve('work/ru-materials')
const out=root+'/screens/'
mkdirSync(out,{recursive:true})
process.env.TMPDIR=root
const tag=process.env.RUCKUS_BROWSER||'chromium', jobs=process.argv.slice(2)
const server=await createServer({configFile:false,cacheDir:root+'/vite-'+tag,
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
let browserSession
const shots=[
  ['m1','modern','rival-brick-julep',.75,[.1,-.16,1.36]],
  ['m2','medieval','s-salt',.54,[.22,-.17,1.35]],
  ['m3','medieval','a-curtain-call',.47,[0,-.17,1.3]],
  ['m4','modern','s-salt',.54,[.22,-.17,1.35]],
  ['m5','medieval','s-parrot',.30,[.1,-.18,1.28]],
  ['m6','modern','b3',.68,[.25,-.16,1.32]],
  ['m7','modern','slap',.475],
  ['m8','medieval','nxn',.423],
  ['m9','modern','a-curtain-call',.47,[0,-.17,1.3]],
  ['m10','medieval','rival-brick-julep',.75,[.1,-.16,1.36]],
  ['m11','modern','s-salt',.54,[-.53,-.17,1.38],46],
  ['m12','medieval','s-salt',.54,[.58,-.13,1.38],46],
  ['m13','modern','nxn',.542,[-.11,-.16,1.26],43],
  ['m14','medieval','nxn',.542,[-.51,.08,1.26],43],
  ['m15','modern','bxb',.48,[-.3,-.14,1.29],42],
  ['m16','medieval','bxb',.48,[.36,-.1,1.21],42],
  ['ebony','court','slap',.475],
  ['fantasy','festival','slap',.475],
  ['p1','modern','rival-brick-julep',.75],
  ['p2','medieval','s-salt',.54],
  ['p3','modern','qxq-story',.44],
  ['p4','medieval','a-curtain-call',.47],
  ['p5','modern','s-salt',.54,undefined,46],
  ['p6','medieval','nxn',.542,undefined,43],
]
function want(job){return jobs.includes('all')||jobs.includes(job)||jobs.length===0}
const results={}
try{
  await server.listen()
  browserSession=await browser()
  const p=await browserSession.newPage({viewport:{width:1440,height:900},hasTouch:true,locale:'en-US'})
  const failures=[]
  p.on('pageerror',err=>failures.push(err.message))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/i.test(m.text()))failures.push(m.text())})
  p.setDefaultTimeout(60000)
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await p.goto(server.resolvedUrls.local[0]+'?lang=en')
  await p.waitForFunction(()=>window.game?.time>100)
  await p.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all(['gallery','skyline','kingdom','woods'].map(name=>{
      const image=new Image()
      image.src='/art/'+name+'.webp'
      return image.decode()
    }))
  })
  const fit=async phone=>{
    const width=phone?390:1440,height=phone?844:900
    if(p.viewportSize().width===width)return
    await p.setViewportSize({width,height})
    await p.waitForTimeout(400)
  }
  const snap=async name=>{
    await p.waitForTimeout(name==='fantasy'?800:240)
    if(failures.length)throw Error(failures.join('\n'))
    await p.screenshot({path:out+name+'-'+tag+'.png'})
    console.log(name,results[name]??'board')
  }
  await p.keyboard.press('l')
  await p.locator('#preview').waitFor()
  await p.evaluate(()=>{window.v=game.menu.library;v.pause();v.enlarge(true);v.theatre.stage.renderer.debug.checkShaderErrors=true})
  for(const [name,style,id,t,orbit,seed=42] of shots)if(want(name)){
    await fit(name.startsWith('p'))
    results[name]=await p.evaluate(({style,id,t,orbit,seed})=>{
      const clip=v.clips.find(c=>c.id===id)
      if(!clip)throw Error('Missing clip '+id)
      v.style=style;document.querySelector('#try-style').value=style
      v.load(clip,undefined,seed)
      v.pause()
      v.seek(t)
      if(orbit)v.theatre.orbit(...orbit)
      const {renderer,actors}=v.theatre.stage
      const human=style==='modern'||style==='medieval'
      if(!actors.size)throw Error('No players')
      for (const {model} of actors.values()){
        const cloth=new Set()
        model.root.traverse(m=>{if(m.geometry?.attributes.weave)cloth.add(m.geometry)})
        if((cloth.size>0)!==human)throw Error('Incorrect material for '+style)
        if(human)for(const side of [-1,1]){
          if(model.handAnchor(side).material!==model.face.root.children[0].material)
            throw Error('Hand and head finishes differ')
        }
      }
      const gl=renderer.getContext()
      if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL error on '+style)
      for(const shader of renderer.info.programs){
        if(!gl.getProgramParameter(shader.program,gl.LINK_STATUS))
          throw Error('Shader failed to link on '+style+' '+gl.getProgramInfoLog(shader.program))
      }
      const {calls,triangles}=renderer.info.render
      if(!calls||!triangles)throw Error('Empty render')
      return {calls,triangles,programs:renderer.info.programs.length,actors:[...actors.keys()]}
    },{style,id,t,orbit,seed})
    await snap(name)
  }
  await p.evaluate(()=>v.enlarge(false))
  await p.keyboard.press('Escape')
  await p.locator('#preview').waitFor({state:'hidden'})
  for(const style of ['modern','medieval'])if(want('board')){
    await fit(true)
    await p.evaluate(style=>game.begin({...game.options,players:'local',side:'w',style,variant:'standard',
       turnBoard:false,sound:false,speed:'reduced',frequency:'off'},new Map()),style)
    await p.waitForFunction(()=>!game.main.dirty)
    await snap('phone-'+style)
    await fit(false)
    await snap('desktop-'+style)
  }
  if(failures.length)throw Error(failures.join('\n'))
  writeFileSync(out+'results-'+tag+'.json',JSON.stringify(results,null,2))
}finally{await browserSession?.close();await server.close()}
