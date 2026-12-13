// Run the 26-piece Qxd2 position in the game, including speech bubbles.
// The masks count actual visible triangles behind the front rank.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'

const root=resolve('work/ru-tuning-fork')
for(const sub of ['screens','.cache'])mkdirSync(root+'/'+sub,{recursive:true})
for(const name of ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME'])process.env[name]=root+'/.cache'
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
    window.mask=await import('/work/critic-sight/masks.js')
  })
  for(const desktop of [false,true]){
    await page.setViewportSize(desktop?{width:1280,height:840}:{width:390,height:844})
    await page.waitForTimeout(150)
    await page.evaluate(()=>game.resize())
    for(const style of ['court','festival','modern','medieval'])for(const seat of ['w','b']){
      const prefix='live-'+style+'-'+seat+(desktop?'-desk':'-phone')
      const sample=await page.evaluate(options=>study.start(options),{
        key:'dense-qb',style,seat,autoZoom:true,trial:'current',take:'first',draw:true,
        lang:'ru',frequency:'normal',row:0
      })
      assert.equal(sample.take,'first')
      assert.equal(sample.san,'Qxd2')
      assert.equal(sample.actors,26)
      const frames=[]
      for(const t of [.318,.355,.371,.397,.434,.493,.519,.532,.557,.594,.624]){
        const data=await page.evaluate(t=>{
          study.at(study.beat(t))
          stage.sharpen()
          const fork=stage.props.root.getObjectByName('Tuning fork')
          if(!fork?.visible)throw Error('Missing fork')
          const metrics=mask.measure()
          return {t,text:document.querySelector('#bubble').innerText,metrics}
        },t)
        const {all,crop,caption}=data.metrics
        assert.ok(!crop.some(Boolean)&&!caption.some(Boolean),prefix+' clipped '+t)
        assert.ok(all[8]>0,prefix+' hidden fork '+t)
        if(!desktop&&((style==='court'&&t===.355)||(style==='modern'&&t===.532))||desktop&&style==='medieval'&&t===.557){
          const file=prefix+'-'+Math.round(1000*t)+'.png'
          await page.screenshot({path:root+'/screens/'+file,animations:'disabled'})
          data.file=file
        }
        frames.push(data)
      }
      if(style==='court'){
        assert.ok(frames[0].text.includes('Ну как, в ноту?'))
        assert.ok(frames.at(-1).text.includes('В меня. Два раза.'))
      }
      evidence.push({sample,frames})
      const least=Math.min(...frames.map(({metrics:m})=>m.all[8]/m.own[8]))
      console.log(prefix,sample.duration,least.toFixed(3),[...new Set(frames.map(f=>f.text))].join(' / '))
    }
  }
  writeFileSync(root+'/.cache/live.json',JSON.stringify(evidence,null,2))
}finally{
  await chromium?.close()
  await server.close()
}
