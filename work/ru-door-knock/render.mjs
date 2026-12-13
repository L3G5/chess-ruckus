/** Run from work/ru-door-knock. Only serves the project on loopback. */
import { browser } from '../qa/browser.mjs'
import { createServer } from 'vite'
import { resolve } from 'node:path'
import { writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'

process.env.TMPDIR = resolve('.cache')
const port = 5713
const server = await createServer({
  root:resolve('../..'), cacheDir:resolve('vite-probe'),
  base:'./', configFile:false,
  server:{host:'127.0.0.1', port, strictPort:true, hmr:false, watch:null},
})
await server.listen()
const br=await browser(['--enable-unsafe-swiftshader','--disable-background-networking'])
const origin = 'http://127.0.0.1:'+port
const styles=(process.env.STYLES||'court festival medieval modern').split(' ')
const modes=(process.env.MODES||'phone desktop').split(' ')
const sets=process.env.CASES?.split(' ') || ['theatre']
const times=(process.env.TIMES||'.21 .293 .339 .401 .446 .500 .543 .598 .632 .667 .738 .801').split(' ').map(Number)
const take=process.env.TAKE||'review'
const n=Number(process.env.N||3)
try{
 for(const mode of modes){
  const phone=mode==='phone'
  const page=await br.newPage(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}:{viewport:{width:1280,height:840},deviceScaleFactor:1})
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
  await page.goto(origin+'/work/ru-door-knock/probe.html')
  await page.waitForFunction(()=>window.poseAt)
  for(const style of styles)for(const scenario of sets){
    const name=['screens/'+take,mode,style,scenario].join('-')
    const seed=Number(process.env.SEED|| (phone?43:42))
    const stats=await page.evaluate(options=>window.loadClip(options),{style,scenario,seed,phone})
    console.log(name,seed,JSON.stringify(stats))
    for(const [i,t] of times.entries()){
      const url=await page.evaluate(t=>window.poseAt(t),t)
      await writeFile(name+'-'+i+'.png',Buffer.from(url.split(',')[1],'base64'))
    }
    execFileSync('ffmpeg',['-v','error','-y','-threads','1','-i',name+'-%d.png','-vf','tile='+n+'x'+Math.ceil(times.length/n)+':padding=2:margin=1','-frames:v','1',name+'.png'])
  }
  await page.close()
 }
}finally{await br.close();await server.close()}
