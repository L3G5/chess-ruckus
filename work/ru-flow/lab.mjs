// Alternate the regular and clipped draw in one renderer at each fixed pose.
// Both paths use the real Stage, camera, material, rig and resolution.
const reference={
  name:'toggle-covered-pixels',enforce:'pre',
  transform(text,id){
    if(!id.endsWith('/art/repaint.ts'))return
    const result=text.replace('if(!partial){','if(!partial&&!globalThis.unclipped){')
    if(text===result)throw Error('Check the reference path in Repaint.')
    return result
  }
}
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'

const cwd=resolve('work/ru-flow')
mkdirSync(cwd+'/screens',{recursive:true})
const styles=process.argv.slice(2)
if(!styles.length)styles.push('court','modern','medieval','festival')
const engine=process.env.RUCKUS_BROWSER||'chromium'
const config={
  paths:['full','clipped'],
  steps:(process.env.STEPS||'.04,.49,.76').split(',').map(Number),
  samples:Number(process.env.SAMPLES||6),
}
const server=await createServer({configFile:false,plugins:[reference],cacheDir:cwd+'/vite-'+engine,
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
let session
const errors=[]
try{
  await server.listen()
  session=await browser()
  const p=await session.newPage({viewport:{width:1280,height:800}})
  p.setDefaultTimeout(90000)
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/i.test(m.text()))errors.push(m.text())})
  await p.goto(server.resolvedUrls.local[0]+'?lang=en')
  await p.waitForFunction(()=>window.game?.time>100)
  console.log(await p.evaluate(async()=>{
    game.disposed=true
    window.rules=await import('/work/chess/index.ts')
    const gl=stage.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
    return [stage.width,stage.height,ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)]
  }))
  for(const style of styles){
    const rows=await p.evaluate(async({style,paths,steps,samples})=>{
      const fen='rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
      game.begin({...game.options,players:'local',side:'w',sound:false,speed:'normal',
        frequency:'off',style,slowCaptures:true,autoZoom:true,antics:true},new Map(),[rules.fromFen(fen,'standard','A')])
      stage.paint.slow=true
      const {main}=game,r=stage.renderer,gl=r.getContext()
      const flush=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
      const m=game.match.legal.find(m=>rules.play(game.match.home,m).san==='exd5')
      const turn=game.match.push(0,m,3747)
      stage.markers.paint({current:m.from,moves:new Map([[m.to,[m]]])})
      main.tick(0);flush()
      const duration=main.move(turn,null,1000)
      stage.markers.paint({last:m})
      const rows=[]
      for(const step of steps){
        const now=1000+duration*step
        const action=()=>{
          main.invalidate()
          main.tick(now)
          flush()
        }
        let path='full'
        const sizes=new Map(),timings=new Map()
        for(const round of Array.from({length:samples+1},(_,i)=>i)){
          for(path of round%2?paths.slice().reverse():paths){
            window.unclipped=path==='full'
            const start=performance.now()
            action()
            const ms=performance.now()-start
            sizes.set(path,[r.info.render.calls,r.info.render.triangles])
            if(!round){timings.set(path,[]);continue}
            timings.get(path).push(ms)
          }
        }
        for(const [name,ts] of timings){
          ts.sort((a,b)=>a-b)
          const med=(ts[Math.floor(ts.length/2)]+ts[Math.floor((ts.length-1)/2)])/2
          rows.push([style,step,name,...sizes.get(name),+med.toFixed(2),ts.map(x=>+x.toFixed(1)).join(',')])
        }
        window.unclipped=false
      }
      if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL error in lab')
      return rows
    },{style,...config})
    for(const row of rows)console.log(row.join(' '))
    assert.deepEqual(errors,[])
  }
}finally{await session?.close();await server.close()}
