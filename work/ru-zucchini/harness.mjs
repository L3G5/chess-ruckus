import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
export const root=resolve('work/ru-zucchini')
export const screen=root+'/screens/'
mkdirSync(screen,{recursive:true})
process.env.TMPDIR=root
export const save=(name,data)=>writeFileSync(root+'/'+name+'.log',JSON.stringify(data)+'\n')
export const load=name=>JSON.parse(readFileSync(root+'/'+name+'.log','utf8'))
export const styles=(process.env.STYLES??'court,festival,medieval,modern').split(',')
export const layouts={desktop:[1366,768],phone:[390,844],small:[320,568],landscape:[844,390]}
export const plan=process.env.PLAN??'current'
function variant(){
  return {name:'zucchini',enforce:'pre',transform(code,id){
    // Measure on the theatre stage with the same mask code as the live board.
    if(id.endsWith('/critic-sight/masks.js?theatre')){
      return code.replace('const clip=game.main.motion','const {stage,actors}=game.menu.library.theatre')
        .replace('const {piece,captured}=clip.turn.result','const {lead:piece,partner:captured}=actors')
        .replace('const bubbleRect=bubble(stage)','const bubbleRect=null')
    }
    for(const [folder,tag,marker]of [['ru-staging','pose',"  q: act('pq'"],['ru-props','props','const firstSquash:']]){
      if(!id.endsWith('/work/'+folder+'/pawns.ts')||plan==='current')continue
      const index=code.indexOf(marker)
      if(index<0)throw Error(marker)
      const file=root+'/drafts/'+tag+'.'+plan+'.txt'
      const draft=readFileSync(existsSync(file)?file:root+'/drafts/'+tag+'.before.txt','utf8')
      if(!draft.startsWith(marker))throw Error('Missing original '+marker)
      return code.slice(0,index)+draft
    }
  }}
}
export async function run(callback) {
  const server=await createServer({configFile:false,plugins:[variant()],cacheDir:root+'/vite',optimizeDeps:{entries:['index.html']},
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
    await p.evaluate(async()=>{
      await document.fonts.ready
      Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
      window.study=await import('/work/critic-sight/live.js')
      window.lab=await import('/work/ru-zucchini/inspect.js')
    })
    async function fit(name){
      const [width,height]=layouts[name]
      await p.setViewportSize({width,height})
      await p.waitForTimeout(80)
      await p.evaluate(()=>game.resize())
    }
    async function shot(tag){
      await p.waitForTimeout(80)
      await p.screenshot({path:screen+tag+'.png',animations:'disabled'})
    }
    await callback({p,fit,shot})
    if(errors.length)throw Error(JSON.stringify(errors))
  }finally{
    if(errors.length)save('errors',errors)
    await b?.close()
    await server.close()
  }
}
