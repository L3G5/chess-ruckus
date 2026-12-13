import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'

export const root=resolve('work/critic-sight')
export const screen=root+'/screens/'
mkdirSync(screen,{recursive:true})
process.env.TMPDIR=root
export const save=(name,value)=>writeFileSync(root+'/'+name+'.log',JSON.stringify(value)+'\n')
export const load=name=>JSON.parse(readFileSync(root+'/'+name+'.log'))
export const styles=['court','festival','medieval','modern']
export const layouts={desktop:[1366,768],phone:[390,844],small:[320,568],landscape:[844,390]}
export async function run(callback) {
  const server=await createServer({configFile:false,cacheDir:root+'/vite',optimizeDeps:{entries:['index.html']},
    server:{host:'127.0.0.1',port:5555,strictPort:true,hmr:false,watch:null},logLevel:'error'})
  let b
  const errors=[]
  try {
    await server.listen()
    b=await browser()
    const p=await b.newPage({viewport:{width:1366,height:768},locale:'en-US',deviceScaleFactor:1,hasTouch:true})
    p.setDefaultTimeout(60000)
    p.on('pageerror',e=>errors.push(e.stack))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
    await p.route(/^https?:\/\/(?!127\.0\.0\.1:5555\/)/,r=>r.abort())
    await p.goto('http://127.0.0.1:5555/?lang=en')
    await p.waitForFunction(()=>window.game?.time>80)
    const bank=await p.evaluate(async()=>{
      await document.fonts.ready
      Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
      window.study=await import('/work/critic-sight/live.js')
      return study.describe()
    })
    save('fixtures',bank)
    async function fit(name){
      const [width,height]=layouts[name]
      await p.setViewportSize({width,height})
      await p.waitForTimeout(100)
      await p.evaluate(()=>game.resize())
    }
    async function shot(tag){
      await p.waitForTimeout(100)
      await p.screenshot({path:screen+tag+'.png',animations:'disabled'})
    }
    await callback({p,fit,shot,bank})
    if(errors.length)throw Error(JSON.stringify(errors))
  }finally{
    if(errors.length)save('errors',errors)
    await b?.close()
    await server.close()
  }
}
