// The normal game and Russian UI. Replay the Bird variation from move one,
// retaining the identities of the other thirty players on the board.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'

const root=resolve('work/ru-blessing')
process.env.TMPDIR=root+'/.cache'
for(const sub of ['screens','.cache'])mkdirSync(root+'/'+sub,{recursive:true})
const server=await createServer({configFile:false,cacheDir:root+'/vite-live',logLevel:'error',
  optimizeDeps:{entries:['index.html']},server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
let chromium
const evidence=[]
try{
  await server.listen()
  const url=server.resolvedUrls.local[0]
  chromium=await browser(['--enable-unsafe-swiftshader','--disable-background-networking'])
  const page=await chromium.newPage({locale:'ru-RU',deviceScaleFactor:1,viewport:{width:390,height:844}})
  page.on('pageerror',e=>console.error(e.stack))
  await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  await page.goto(url+'?lang=ru')
  await page.waitForFunction(()=>window.game?.time>80)
  await page.evaluate(async()=>{
    await document.fonts.ready
    Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
    window.study=await import('/work/critic-sight/live.js')
    const {createPosition,play,legalMoves,parseSquare}=await import('/work/chess/index.ts')
    const line='e2e4 e7e5 g1f3 b8c6 f1b5 c6d4 d2d3 d4b5'
    let p=createPosition()
    for(const move of line.split(' ')){
      const m=legalMoves(p).find(m=>m.from===parseSquare(move.slice(0,2))&&m.to===parseSquare(move.slice(2)))
      if(!m)throw Error(move)
      const r=play(p,m)
      if(move==='d4b5')study.register([{key:'bird',group:'opening',positions:[p],side:0,m,index:518,
        line,move,pair:'nb',san:r.san,color:'b',actors:p.board.filter(Boolean).length}])
      p=r.position
    }
  })
  for(const [style,seat,autoZoom,desktop] of [
    ['court','w',true,false],['festival','b',true,false],['modern','b',false,false],
    ['medieval','w',true,true],['modern','b',true,true],['court','w',false,true]
  ]){
    const prefix='bird-'+style+'-'+seat+(autoZoom?'-close':'-wide')+(desktop?'-desk':'-phone')
    await page.setViewportSize(desktop?{width:1280,height:840}:{width:390,height:844})
    await page.waitForTimeout(150)
    await page.evaluate(()=>game.resize())
    const sample=await page.evaluate(options=>study.start(options),{
      key:'bird',style,seat,autoZoom,trial:'current',take:'first',draw:true,lang:'ru',
      frequency:process.env.DIALOGUE?'normal':'off'
    })
    assert.equal(sample.take,'first')
    assert.equal(sample.san,'Nxb5')
    assert.equal(sample.actors,32)
    const frames=[]
    for(const t of [.337,.468,.52,.61]){
      const data=await page.evaluate(t=>{
        const clock=study.beat(t)
        study.at(clock)
        stage.sharpen()
        const hoop=stage.props.root.getObjectByName('Halo')
        if(!hoop?.visible)throw Error('missing halo')
        const center=stage.project(hoop.getWorldPosition(hoop.position.clone()))
        return {t,clock,center:[center.x,center.y],text:document.querySelector('#bubble').innerText}
      },t)
      const file=prefix+'-'+Math.round(1000*t)+'.png'
      await page.screenshot({path:root+'/screens/'+file,animations:'disabled'})
      frames.push({file,...data})
    }
    evidence.push({sample,frames})
    console.log(prefix,sample.seed,sample.duration,frames.map(f=>f.text).join(' / '))
  }
  writeFileSync(root+'/.cache/live.json',JSON.stringify(evidence,null,2))
}finally{
  await chromium?.close()
  await server.close()
}
