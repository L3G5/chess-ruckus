import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
export const root=resolve('work/critic-cuts')
process.env.TMPDIR=root
export const save=(tag,obj)=>writeFileSync(root+'/'+tag+'.log',JSON.stringify(obj)+'\n')
export async function run(fn){
  const srv=await createServer({configFile:false,cacheDir:root+'/vite-probe',optimizeDeps:{entries:['index.html']},server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
  let b
  try{
    await srv.listen()
    const url=srv.resolvedUrls.local[0]
    b=await browser(['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    const p=await b.newPage({viewport:{width:1024,height:660},locale:'en-US',deviceScaleFactor:1})
    p.setDefaultTimeout(60000)
    p.on('pageerror',e=>console.log('error',e.stack))
    p.on('console',m=>{if(m.type()==='error')console.log('error',m.text().slice(0,240))})
    await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
    await p.goto(url+'?lang=en')
    await p.waitForFunction(()=>window.game?.time>100)
    const info=await p.evaluate(async()=>{
      await document.fonts.ready
      Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
      window.lab=await import('/work/critic-cuts/study.js')
      const gl=stage.renderer.getContext()
      return {renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),canvas:[stage.width,stage.height]}
    })
    console.log(url,info)
    const snap=async tag=>{await p.screenshot({path:root+'/screens/'+tag+'.png',animations:'disabled'});console.log(tag)}
    await fn(p,snap)
  }finally{
    await b?.close()
    await srv.close()
  }
}
