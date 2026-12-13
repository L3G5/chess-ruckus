import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {createServer as ephemeral} from 'node:net'
import {execFileSync} from 'node:child_process'

export const folder=resolve('work/critic-fps')
const engine=process.env.RUCKUS_BROWSER||'chromium'
const cache=folder+'/.cache/'+engine
mkdirSync(cache,{recursive:true})
process.env.TMPDIR=cache
// Keep the reference path reproducible after integrating a rendering change.
// All figures, rigs, scene setup and timing use the working tree as usual.
const baseline='4d899893b9fabe798ceb7ffe5044321ac0f92cab'
const refs=new Map(process.env.CURRENT ? [] : ['art/stage','art/repaint','art/show','library/stories'].map(n=>{
  const file='src/'+n+'.ts'
  return [resolve(file),execFileSync('git',['show',baseline+':'+file],{encoding:'utf8'})]
}))
const reference={name:'render-reference',enforce:'pre',
  transform(src,id){return refs.get(id.split('?')[0])}}
export async function run(fn,plugins=[],size={}) {
  const port=await new Promise((res,rej)=>{
    const temp=ephemeral().on('error',rej)
    temp.listen(0,'127.0.0.1',()=>{const p=temp.address().port;temp.close(()=>res(p))})
  })
  const server=await createServer({configFile:false,plugins:process.env.CURRENT?plugins:[reference,...plugins],cacheDir:cache+'/vite',logLevel:'error',
    server:{host:'127.0.0.1',port,strictPort:true,hmr:false,watch:null}})
  let session
  try {
    await server.listen()
    session=await browser()
    const url=server.resolvedUrls.local[0]
    const p=await session.newPage({viewport:{width:1280,height:800},...size})
    const errors=[]
    p.on('pageerror',e=>{console.error(e);errors.push(e)})
    p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/i.test(m.text())){console.error(m.text());errors.push(m.text())}})
    await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
    await p.goto(url+'?lang=en')
    await p.waitForFunction(()=>window.game?.time>30)
    console.log(engine,await p.evaluate(async()=>{
      game.disposed=true
      window.rules=await import('/work/chess/index.ts')
      window.flush=s=>{
        const gl=s.renderer.getContext()
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
      }
      window.stats=v=>{
        const a=[...v].sort((x,y)=>x-y),i=a.length>>1
        return {med:+((a[i]+a[a.length-1-i])/2).toFixed(1),max:+a.at(-1).toFixed(1),n:a.length}
      }
      window.setup=(style,bug,photos=new Map(),options={},initial)=>{
        game.begin({...game.options,variant:bug?'bughouse':'standard',side:'w',players:'local',lineup:'four',sound:false,
          style,speed:'normal',frequency:'off',slowCaptures:true,autoZoom:true,zoomMoves:false,antics:true,...options},photos,initial)
        return [game.main,...(game.partner?[game.partner]:[])]
      }
      window.turnFor=(i,san,seed=3747)=>{
        const pos=game.match.positions[i]
        const move=rules.legalMoves(pos).find(m=>rules.play(pos,m).san===san)
        if(!move)throw Error('Missing '+san)
        return game.match.push(i,move,seed)
      }
      window.raf=()=>new Promise(r=>requestAnimationFrame(()=>r(performance.now())))
      const gl=stage.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
      return [stage.width,stage.height,ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)]
    }))
    await fn(p)
    if(errors.length)throw new AggregateError(errors)
  }finally{await session?.close();await server.close()}
}
