import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const baseline=process.argv.includes('--baseline')
const check=process.argv.includes('--check')
const styles=process.argv.slice(2).filter(x=>!x.startsWith('--'))
assert(!(baseline&&check),'Run the visual check against the optimized build.')
if(!styles.length) styles.push('court','medieval','modern')
for(const style of styles)assert(['court','medieval','modern'].includes(style))

const cache=resolve('work/performance/.cache')
mkdirSync(cache,{recursive:true})
process.env.TMPDIR=cache
// Exercise the current figures and choreography in both paths. The reference
// uses original solid panels and native-resolution full frames on every draw.
const reference={
  name:'full-board-reference',
  enforce:'pre',
  transform(code,id) {
    if(id.includes('/art/parquet.ts') && (baseline||id.includes('?solid'))) {
      const solid=code.replace(/,\s*undefined,\s*y\s*<\s*0\)/,')')
      if(solid===code && !baseline) throw Error('Board construction changed. Update the reference geometry.')
      return solid.replace("cast('marquetry',","cast('solidCasework',")
    }
    if(baseline && id.endsWith('/art/stage.ts')){
      const full=code.replace(/preserveDrawingBuffer:\s*!mini,\s*/,'')
        .replace('this.paint.time(seconds,acting)','seconds')
        .replace('this.paint.render(acting,tracking)','this.renderer.render(this.scene,this.camera)')
      if(!full.includes('this.renderer.render(this.scene,this.camera)'))throw Error('Stage rendering changed. Update the reference pass.')
      return full
    }
  }
}
const server=await createServer({cacheDir:cache+'/vite',plugins:[reference],logLevel:'error',
  server:{host:'127.0.0.1',port:5274,hmr:false,watch:null}})
let chromium
try {
  await server.listen()
  chromium=await browser()
  const page=await chromium.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(e)})
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForFunction(()=>window.game?.time>30)
  console.log(check?'Pixel comparison':baseline?'Full board':'Adaptive board',await page.evaluate(async check=>{
    // Own the clock for this test. Keep the same Show, camera, shaders and actors.
    game.disposed=true
    window.rules=await import('/work/chess/index.ts')
    if(check)window.solid=(await import('/src/art/parquet.ts?solid')).courtTable().frame.geometry
    const gl=stage.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
    return {width:stage.width,height:stage.height,renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)}
  },check))
  for(const style of styles) {
    const kinds=check?['hover','tilt','capture',...(style==='court'?['orbit','low']:[])]:['move','capture']
    for(const kind of kinds) {
      const stats=await page.evaluate(async({style,kind,check})=>{
        const capture=kind==='capture', san=capture?'exd5':kind==='hover'?'Nf3':'e4'
        const fen='rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
        game.begin({...game.options,side:'w',sound:false,speed:'normal',frequency:'off',style,
          slowCaptures:true,autoZoom:true},new Map(),capture?[rules.fromFen(fen,'standard','A')]:undefined)
        const {main}=game, r=stage.renderer, gl=r.getContext()
        const raf=()=>new Promise(done=>requestAnimationFrame(()=>done(performance.now())))
        const flush=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
        const move=game.match.legal.find(m=>rules.play(game.match.home,m).san===san)
        const turn=game.match.push(0,move,3747)
        stage.markers.paint({current:move.from,moves:new Map([[move.to,[move]]])})
        if(kind==='tilt')stage.orient(.76,.60,1.5)
        if(check)stage.paint.slow=true
        main.tick(0)
        flush()
        await raf()
        const native=r.getPixelRatio()
        const duration=main.move(turn,null,1000)
        stage.markers.paint({last:move})
        if(check) {
          const frame=stage.table.root.children[0], geometry=frame.geometry
          if(geometry.index.count+42!==solid.index.count)throw Error('Expected 14 buried triangles in the original board.')
          let changed=0,largest=0
          for(let i=0;i<6;i++) {
            if(kind==='orbit')stage.orient(i*1.1,.51+i*.16,.92)
            if(kind==='low')stage.closeup(stage.actors.values().next().value.model.root.position.clone().set(0,.57,0),7.25,.12,i*.5)
            if(kind==='hover')stage.markers.paint({last:move,hover:(9*i)%64})
            main.tick(1000+duration*(.10+.15*i))
            const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
            const a=new Uint8Array(w*h*4),b=new Uint8Array(a.length)
            gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)
            frame.geometry=solid
            r.render(stage.scene,stage.camera)
            frame.geometry=geometry
            gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b)
            for(let j=0;j<a.length;j++){
              const delta=Math.abs(a[j]-b[j])
              if(delta)changed++
              largest=Math.max(largest,delta)
            }
            await raf()
          }
          return {frames:6,changed,largest}
        }
        const begin=await raf(),intervals=[],ratios=new Set()
        let when=begin
        while(when-begin<duration) {
          main.tick(1000+when-begin)
          const next=await raf()
          intervals.push(Math.round(next-when))
          ratios.add(+r.getPixelRatio().toFixed(3))
          when=next
        }
        main.tick(1000+duration+5)
        flush()
        if(r.getPixelRatio()!==native)throw Error('The landing did not restore native resolution.')
        const landingMs=Math.round(performance.now()-when)
        const sorted=intervals.slice().sort((a,b)=>a-b)
        return {san,duration,frames:intervals.length,fps:+(intervals.length*1000/(when-begin)).toFixed(1),
          medianMs:sorted[sorted.length>>1],maxMs:sorted.at(-1),ratios:[...ratios],landingMs}
      },{style,kind,check})
      console.log(style,kind,JSON.stringify(stats))
      if(check)assert.equal(stats.changed,0,'Different RGBA values in the comparison frame')
    }
  }
  if(errors.length)throw new AggregateError(errors)
} finally {
  await chromium?.close()
  await server.close()
}
