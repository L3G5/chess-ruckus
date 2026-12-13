import {run} from './run.mjs'
import {experiment} from './variants.mjs'
import assert from 'node:assert/strict'
const flags=(process.env.FLAGS??(process.env.CURRENT?'':'mini,marks')).split(',').filter(Boolean)
const styles=process.argv.slice(2)
if(!styles.length)styles.push('modern','medieval','court','festival')
const size=process.env.PHONE?{viewport:{width:390,height:844},deviceScaleFactor:+process.env.PHONE}:{}
const photos=!!process.env.PHOTOS
const control=process.env.CONTROL
const probes=[experiment(flags)]
if(control==='single')probes.push({
  name:'single-sample',enforce:'pre',
  transform(src,id){
    if(id.endsWith('/art/stage.ts'))return src.replace('antialias:true','antialias:false')
  },
})
const samples=+(process.env.SAMPLES||7)
const cases=(process.env.CASES||'partner,main,capture,zoom,markers').split(',')
console.log({flags,styles,size,photos,samples,cases})
await run(async p=>{
  let bad=0
  for(const style of styles){
    for(const id of cases){
      const row=await p.evaluate(async({style,id,photos,samples,control})=>{
        const bug=id==='partner'||id==='awaycapture'||id==='switch'
        const cap=id==='capture'||id==='awaycapture'
        const moves=id==='markers'?undefined:cap?'exd5':id==='zoom'?'Nf3':'e4'
        const fen='rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
        const initial=(bug?[0,1]:[0]).map(i=>cap?rules.fromFen(fen,bug?'bughouse':'standard',i?'B':'A'):rules.createPosition(bug?'bughouse':'standard',518,i?'B':'A'))
        const swatch=document.createElement('canvas')
        swatch.width=swatch.height=96
        const c=swatch.getContext('2d')
        c.fillStyle='#39CC43'
        c.fillRect(0,0,96,96)
        c.fillStyle='#e89677'
        c.fillRect(24,28,64,52)
        const map=new Map()
        if(photos) for(const pos of initial){
          for(const sq of [1,4,6,12,28,35,59])if(pos.board[sq])map.set(pos.board[sq].id,swatch.toDataURL())
        }
        const shows=setup(style,bug,map,{zoomMoves:id==='zoom'},initial)
        const i=bug?1:0,show=shows[i],s=show.stage,r=s.renderer,gl=r.getContext()
        show.onLand=undefined
        s.paint.slow=true
        await raf()
        await raf()
        const images=[]
        s.scene.traverse(o=>{if(o.material?.map?.image?.decode)images.push(o.material.map.image.decode())})
        await Promise.all(images)
        if(id==='tilt')s.orient(.86,.53,1.62)
        const turn=moves?turnFor(i,moves):undefined
        if(turn&&!bug)s.markers.paint({current:turn.result.move.from,moves:new Map([[turn.result.move.to,[turn.result.move]]])})
        if(control==='raw')s.paint.render=()=>r.render(s.scene,s.camera)
        show.tick(0)
        if(control==='warm')r.render(s.scene,s.camera)
        flush(s)
        if(turn)s.markers.paint({last:turn.result.move})
        const duration=moves?show.move(turn,null,1000):900
        const deltas=[],ts=[],cpu=[],calls=[],tri=[]
        let scissored=false,n=0,changed=0
        const render=r.render
        r.render=function(...args){scissored=r.getScissorTest();return render.apply(this,args)}
        const steps=Array.from({length:samples},(_,i)=>(.025+.95*i/(samples-1)))
        if(turn)steps.push(1.01)
        for(const [j,step] of steps.entries()){
          await raf()
          if(!moves)s.markers.paint({hover:[28,27,26,25,33,42,51,60,59,52][j%10],focus:j===4?16:-1})
          if(id==='orbit')s.orient(j*.73,.51+(j%6)*.16,.98)
          if(id==='switch'&&j===3)show.resize()
          show.invalidate()
          scissored=false
          const before=performance.now()
          if(control==='full')s.paint.reset()
          show.tick(1000+duration*step)
          cpu.push(performance.now()-before)
          if(scissored)n++
          calls.push(r.info.render.calls)
          tri.push(r.info.render.triangles)
          flush(s);ts.push(performance.now()-before)
          const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
          const read=()=>{
            const buf=new Uint8Array(w*h*4)
            gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf)
            return buf
          }
          const a=read()
          render.call(r,s.scene,s.camera)
          const b=read()
          let count=0,max=0,peak=0,loX=w,loY=h,hiX=0,hiY=0
          for(let k=0;k<a.length;k++){
            const d=Math.abs(a[k]-b[k])
            if(!d)continue
            count++
            if(d>max){peak=k;max=d}
            const x=(k>>2)%w,y=Math.floor((k>>2)/w)
            loX=Math.min(loX,x);hiX=Math.max(hiX,x);loY=Math.min(loY,y);hiY=Math.max(hiY,y)
          }
          changed+=count
          if(count){
            const k=4*(peak>>2)
            const first=Array.from(a.subarray(k,k+4)),second=Array.from(b.subarray(k,k+4))
            render.call(r,s.scene,s.camera)
            const third=Array.from(read().subarray(k,k+4))
            deltas.push({j,count,max,loX,loY,hiX,hiY,scissored,first,second,third})
          }
          if(r.getScissorTest()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL state after draw')
        }
        r.render=render
        return {style,id,size:[gl.drawingBufferWidth,gl.drawingBufferHeight],n,count:steps.length,changed,deltas,ms:stats(ts),cpu:stats(cpu),calls,tri}
      },{style,id,photos,samples,control})
      console.log(JSON.stringify(row))
      bad+=row.changed
    }
  }
  assert.equal(bad,0,'Differing RGBA channels')
},probes,size)
