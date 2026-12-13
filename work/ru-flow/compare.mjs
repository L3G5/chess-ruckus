// Compare exact pixels with and without the covered wood and empty hints.
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import assert from 'node:assert/strict'
const styles=process.argv.slice(2)
if(!styles.length)styles.push('court','festival','modern','medieval')
const engine=process.env.RUCKUS_BROWSER||'chromium'
const draws=Number(process.env.POSES||12)
const near=Number(process.env.NEAR||.1)
const server=await createServer({configFile:false,cacheDir:'work/ru-flow/vite-test-'+engine,
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
let b
try{
  await server.listen()
  b=await browser()
  const p=await b.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.goto(server.resolvedUrls.local[0]+'?lang=en')
  await p.waitForFunction(()=>window.game?.time>100)
  await p.evaluate(()=>{game.disposed=true})
  let max=0
  for(const style of styles){
    const data=await p.evaluate(async({style,draws,near})=>{
      const {clipFrame,clipHints}=await import('/src/art/scissors.ts')
      game.begin({...game.options,players:'local',sound:false,style,frequency:'off'},new Map())
      const {Vector4}=await import('/node_modules/three/build/three.module.js')
      const r=stage.renderer,gl=r.getContext(),frame=stage.table.frame
      for(const {model,shadow} of stage.actors.values())model.root.visible=shadow.visible=false
      stage.camera.near=near
      const sum={frameClips:0,hintClips:0,compared:0,changed:0,alpha:0,frames:0,max:0,worst:null,reasons:{},deltas:Array(8).fill(0)}
      const compare=()=>{
        const sq=(sum.frames*11+25)%64
        stage.markers.paint(sum.frames%13===9?{}:
          sum.frames%4===0?{last:{from:27,to:28}}:sum.frames%4===1?{check:sq}:
            sum.frames%4===2?{moves:new Map([[sq,[{}]]]),current:sq^15,hover:sq^3}:
            {focus:sq,check:sq^1})
        const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
        const a=new Uint8Array(w*h*4),b=new Uint8Array(a.length)
        const read=(clipped,buf)=>{
          const before=[frame,stage.markers.mesh].map(m=>[m.onBeforeRender,m.onAfterRender,m.visible])
          const prior=r.getScissor(new Vector4())
          const reset=clipped&&clipHints(r,stage.markers,stage.camera)
          const clear=clipped&&clipFrame(r,frame,stage.camera)
          if(clear)sum.frameClips++
          if(reset)sum.hintClips++
          r.render(stage.scene,stage.camera)
          if(clear)clear()
          if(reset)reset()
          if(r.getScissorTest()||!r.getScissor(prior.clone()).equals(prior))throw Error('Scissor state left behind')
          for(const [i,m] of [frame,stage.markers.mesh].entries()){
            if(m.onBeforeRender!==before[i][0]||m.onAfterRender!==before[i][1]||m.visible!==before[i][2])
              throw Error('Clipping callbacks or visibility left behind')
          }
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf)
        }
        read(false,a)
        read(true,b)
        for(let j=0;j<a.length;j++){
          const delta=Math.abs(a[j]-b[j])
          if(!delta)continue
          sum.deltas[Math.min(delta,7)]++
          sum.changed++
          if(j%4===3)sum.alpha++
          if(delta>5&&j%4!==3){
            const ray=stage.ray
            ray.setFromCamera({x:(Math.floor(j/4)%w+.5)*2/w-1,y:(Math.floor(j/(w*4))+.5)*2/h-1},stage.camera)
            const hits=ray.intersectObjects(stage.table.root.children,true).slice(0,3)
            const key=hits.map(h=>(h.object===frame?'f':h.object===stage.table.lid?'s':'i')+h.point.y.toFixed(3)).join('/')
            sum.reasons[key]=(sum.reasons[key]||0)+1
          }
          if(delta>sum.max){
            sum.max=delta
            sum.worst=[sum.frames,w,h,Math.floor(j/4)%w,h-1-Math.floor(j/(w*4)),a[j],b[j],j%4]
          }
        }
        sum.frames++
        sum.compared+=a.length
      }
      for(const [ratio,w,h] of [[.48,896,683],[1,896,683],[1.375,371,522]]){
        Object.assign(stage,{width:w,height:h})
        r.setDrawingBufferSize(w,h,ratio)
        r.setScissor(3,4,5,6)
        for(let i=0;i<draws;i++){
          const yaw=2*Math.PI*i/draws
          stage.orient(yaw,(.505+.96*((i*7)%draws)/Math.max(1,draws-1)),[1,.71,1.65][i%3])
          compare()
          const at=stage.camera.position.clone().set(Math.sin(i*1.7)*3.5,.54,Math.cos(i*.7)*3.5)
          stage.closeup(at,[2.1,3.7,7.25][i%3],.12,yaw)
          compare()
        }
      }
      if(gl.getError()!==gl.NO_ERROR)throw Error('Unexpected WebGL error')
      sum.reasons=Object.fromEntries(Object.entries(sum.reasons).sort((a,b)=>b[1]-a[1]).slice(0,8))
      return sum
    },{style,draws,near})
    assert.ok(data.frameClips>0&&data.hintClips>0)
    console.log(style,JSON.stringify(data))
    max=Math.max(max,data.max)
  }
  assert.deepEqual(errors,[])
  assert.equal(max,0,'A channel changed')
}finally{await b?.close();await server.close()}
