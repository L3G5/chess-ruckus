// Compare the actual Game -> Show path for the serials with a full draw
// of the same pose. Keep the selected soloist centered on the playing board.
import assert from 'node:assert/strict'
import {run} from '../critic-fps/run.mjs'

const size=process.env.PHONE?{viewport:{width:390,height:844},deviceScaleFactor:Number(process.env.PHONE)}:{}
const names=process.argv.slice(2)
const steps=(process.env.STEPS||'.12 .25 .4 .54 .72 .87 .95 1.03').split(' ').map(Number)
const moments=(process.env.MOMENTS||'setup middle move take taken').split(' ')
await run(async p=>{
  p.setDefaultTimeout(300000)
  for(const style of (process.env.STYLES||'modern').split(' ')){
    let changed=0,frames=0,scissored=0
    const chosen=await p.evaluate(async({names,style})=>{
      const {serials}=await import('/work/ru-serials/index.ts')
      const [show]=window.setup(style,false,new Map(),{zoomAntics:false})
      const s=show.stage
      s.paint.slow=true
      s.orient(.12,s.view.elevation,1.62)
      window.actorShow=show
      window.cast=new Map(game.match.positions[0].board.filter(Boolean).map(x=>[x.role,x]))
      const paths=[]
      s.scene.traverse(o=>{if(o.material?.map?.image?.decode)paths.push(o.material.map.image.decode())})
      await Promise.all(paths)
      return serials.filter(({id})=>!names.length||names.includes(id)).map(({id,role})=>[id,role])
    },{names,style})
    for(const [id,role] of chosen){
      const result=await p.evaluate(async({id,role,steps,moments})=>{
        const show=window.actorShow,s=show.stage,r=s.renderer,gl=r.getContext()
        const piece=window.cast.get(role),sq=27
        const board=Array(64).fill(null)
        board[sq]=piece
        s.sync({board},new Map())
        show.onLand=undefined
        show.invalidate()
        show.tick(0)
        flush(s)
        const all=[]
        let scissored=0
        const render=r.render
        r.render=function(...args){
          if(r.getScissorTest())scissored++
          return render.apply(this,args)
        }
        const pixels=()=>{
          const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
          const a=new Uint8Array(w*h*4)
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)
          return a
        }
        for(const [i,m] of moments.entries()){
          const moment=role==='k'&&m==='taken'?'check':m
          const start=i*2500+1000
          show.monologue({id,actor:piece,steps:[{moment,seed:42}]},start,1000,'artist',sq)
          for(const step of steps){
            show.tick(start+1000*step)
            const a=pixels()
            render.call(r,s.scene,s.camera)
            const b=pixels()
            let count=0,max=0
            for(let j=0;j<a.length;j++){
              const d=Math.abs(a[j]-b[j])
              if(d){count++;max=Math.max(max,d)}
            }
            if(count)all.push({moment,step,count,max})
            if(r.getScissorTest()||gl.getError()!==gl.NO_ERROR)throw Error('Unexpected draw state')
          }
          show.endSpeech()
          show.tick(start+1500)
        }
        r.render=render
        return {bad:all,scissored}
      },{id,role,steps,moments})
      frames+=steps.length*moments.length
      scissored+=result.scissored
      if(result.bad.length){
        console.log(id,result.bad.length,JSON.stringify(result.bad.slice(0,3)))
        changed+=result.bad.length
      }
    }
    console.log(style,{frames,scissored,changed})
    assert.ok(scissored>0)
    if(!process.env.INSPECT)assert.equal(changed,0)
  }
},[],size)
