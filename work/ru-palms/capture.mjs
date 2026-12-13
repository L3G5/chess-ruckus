import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {study} from './trial.mjs'

const [version='after',...tasks]=process.argv.slice(2)
const wanted=job=>!tasks.length||tasks.includes(job)
const root=resolve('work/ru-palms')
const out=root+'/screens/'+version
mkdirSync(out,{recursive:true})
process.env.TMPDIR=root+'/.cache'
mkdirSync(process.env.TMPDIR,{recursive:true})
const server=await createServer({configFile:false,plugins:[study(version)],cacheDir:root+'/.cache/vite-'+version,
  logLevel:'error',server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
const reports={},errors=[]
let app
try{
  await new Promise((ok,err)=>server.httpServer.once('error',err).listen(0,'127.0.0.1',ok))
  app=await browser(['--enable-unsafe-swiftshader'])
  const page=await app.newPage({viewport:{width:1440,height:900},hasTouch:true,locale:'en-US'})
  page.setDefaultTimeout(90000)
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/i.test(m.text()))errors.push(m.text())})
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?lang=en')
  await page.waitForFunction(()=>window.game?.time>100)
  await page.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all(['gallery','kingdom','skyline'].map(name=>{
      const bg=new Image()
      bg.src='/art/'+name+'.webp'
      return bg.decode()
    }))
  })
  const shot=async name=>{
    await page.waitForTimeout(240)
    if(errors.length)throw Error(errors.join('\n'))
    reports[name]=await page.evaluate(()=>{
      const {renderer,actors}=window.inspected
      const {calls,triangles}=renderer.info.render
      if(!calls||!triangles||renderer.getContext().getError()!==0)throw Error('Failed draw')
      return {calls,triangles,anchors:[...actors.values()].flatMap(({model})=>[-1,1].map(s=>model.handAnchor(s).matrixWorld.toArray()))}
    })
    await page.screenshot({path:out+'/'+name+'.png'})
    // The previous draw can be a partial repaint. Compare one complete
    // render of each frozen shot, after taking the actual game screenshot.
    reports[name].full=await page.evaluate(()=>{
      const {renderer,scene,camera,table}=window.inspected
      renderer.render(scene,camera)
      const {calls,triangles}=renderer.info.render
      const boardFrame=table.frame.geometry.index.count/3
      return {calls,triangles,boardFrame}
    })
    console.log(name,reports[name].full.calls,reports[name].full.triangles)
  }
  if(wanted('poses')){
    const data=await page.evaluate(async()=>{
      const [{fingers},{Clay},{lights},{complexion},{Scene,Mesh,OrthographicCamera,WebGLRenderer}]=await Promise.all([
        import('/work/wardrobe/limbs.ts'),import('/src/art/sculpt.ts'),import('/src/art/stage.ts'),
        import('/work/ru-materials/finish.ts'),import('/work/ru-palms/three.mjs')
      ])
      const scene=new Scene()
      const renderer=new WebGLRenderer({antialias:true})
      renderer.setClearColor(0x233242)
      const w=234,h=280
      renderer.setSize(w,h)
      lights(scene,false)
      const cam=new OrthographicCamera(-.117,.117,.14,-.14,.01,5)
      const poses=['relaxed','open','point','fist','handle','rude']
      const sheet=document.createElement('canvas')
      sheet.width=6*w
      sheet.height=4*h
      const ctx=sheet.getContext('2d')
      for(const [row,[side,dir]] of [[1,1],[1,-1],[-1,1],[-1,-1]].entries()){
        for(const [column,pose] of poses.entries()){
          const m=new Clay()
          fingers(m,side===1?'#d7916b':'#985e40',side,pose)
          const geo=m.geometry()
          const hand=new Mesh(geo,complexion.modern)
          scene.add(hand)
          const y=pose==='rude'||pose==='point'||pose==='open'?.054:.024
          cam.position.set(side*-.23,y+.17,dir*1.2)
          cam.lookAt(0,y,.01)
          renderer.render(scene,cam)
          ctx.drawImage(renderer.domElement,w*column,h*row)
          ctx.fillStyle='#e7d2a8'
          ctx.font='14px sans-serif'
          ctx.fillText(pose+' '+(side>0?'+':'−')+' '+(dir>0?'palm':'back'),w*column+8,h*(row+1)-8)
          scene.remove(hand)
          geo.dispose()
        }
      }
      renderer.dispose()
      return sheet.toDataURL().split(',')[1]
    })
    writeFileSync(out+'/poses.png',Buffer.from(data,'base64'))
  }
  const styles=['modern','medieval']
  if(wanted('board'))for(const style of styles) {
    await page.setViewportSize({width:1440,height:900})
    await page.evaluate(style=>{
      game.begin({...game.options,players:'local',side:'w',style,variant:'standard',turnBoard:false,sound:false,
        speed:'reduced',frequency:'off'},new Map())
      window.inspected=game.main.stage
    },style)
    for(const [width,height] of [[1440,900],[390,844]]){
      await page.setViewportSize({width,height})
      for(const seat of ['w','b']){
        await page.evaluate(seat=>{inspected.orient(seat==='w'?0:Math.PI);game.main.invalidate()},seat)
        await page.waitForFunction(()=>!game.main.dirty)
        await shot([style,width,seat].join('-'))
      }
    }
  }
  const jobs=[
    ['rook','rival-brick-julep',.75,[.1,-.16,1.36]],
    ['bishop','bxb',.48,[-.3,-.14,1.29]],
    ['salt','s-salt',.54,[-.53,-.17,1.38],46],
    ['grip','p8',.34,[-.17,-.15,1.25],43],
    ['shout','p4',.31,[.18,-.17,1.24]],
    ['slap','slap',.475],
  ]
  if(jobs.some(([n])=>wanted(n))){
    await page.setViewportSize({width:1440,height:900})
    await page.evaluate(()=>{game.options.frequency='normal'})
    await page.keyboard.press('l')
    await page.locator('#preview').waitFor()
    await page.evaluate(()=>{window.v=game.menu.library;v.pause();v.enlarge(true);window.inspected=v.theatre.stage})
    for(const [name,id,t,orbit,seed=42] of jobs)if(wanted(name))for(const style of styles){
      await page.evaluate(({style,id,t,orbit,seed})=>{
        v.style=style
        document.querySelector('#try-style').value=style
        const c=v.clips.find(c=>c.id===id)
        if(!c)throw Error(id+' missing')
        v.load(c,undefined,seed)
        v.pause()
        v.seek(t)
        if(orbit)v.theatre.orbit(...orbit)
      },{style,id,t,orbit,seed})
      await shot(style+'-'+name)
      if(name==='rook'){
        await page.setViewportSize({width:390,height:844})
        await shot(style+'-390-'+name)
        await page.setViewportSize({width:1440,height:900})
        await page.waitForTimeout(200)
      }
    }
  }
  if(errors.length)throw Error(errors.join('\n'))
  writeFileSync(out+'/frames'+(tasks.length?'-'+tasks.join('-'):'')+'.json',JSON.stringify(reports))
}finally{
  await app?.close()
  await server.close()
}
