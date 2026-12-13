import {run} from './run.mjs'
import {experiment} from './variants.mjs'
import assert from 'node:assert/strict'
const styles=process.argv.slice(2)
if(!styles.length)styles.push('modern','court','medieval','festival')
const size=process.env.PHONE?{viewport:{width:390,height:844},deviceScaleFactor:+process.env.PHONE}:{}
const flags=(process.env.FLAGS??(process.env.CURRENT?'':'mini,marks')).split(',').filter(Boolean)
console.log({styles,size,flags})
await run(async p=>{
  let bad=0
  for(const style of styles) {
    const row=await p.evaluate(async style=>{
      const show=game.main,s=show.stage,r=s.renderer,gl=r.getContext(),canvas=show.canvas
      await raf();await raf()
      setup(style,false)
      await raf();await raf()
      show.tick(250)
      flush(s)
      const pointer=sq=>{
        if(sq<0){canvas.dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'}));return}
        const {left,top}=canvas.getBoundingClientRect(),{x,y}=s.where(sq)
        canvas.dispatchEvent(new PointerEvent('pointermove',{clientX:left+x,clientY:top+y,pointerType:'mouse'}))
      }
      const key=k=>canvas.dispatchEvent(new KeyboardEvent('keydown',{key:k,cancelable:true}))
      const data=[],diffs=[],actions=[],idle=[],displaced=[]
      let changed=0
      for(const ref of [false,true]){
        // The capture FEN at the end of the first pass replaces two actors.
        // Recreate the starting cast in board order on both passes, including
        // same-depth transparent foot decals that can round differently.
        s.sync({board:[]},new Map())
        setup(style,false)
        await raf();await raf()
        game.disposed=false
        s.paint.slow=true
        game.input.keyboard=false
        let j=0,first
        const draw=async(label,at,action)=>{
          await raf()
          game.time=at
          action()
          show.tick(at)
          if(ref)r.render(s.scene,s.camera)
          const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
          const bytes=new Uint8Array(w*h*4)
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
          if(!ref){
            data.push(bytes)
            idle.push(s.paint.idle)
            actions.push([label,game.hover,game.focus,[...s.markers.marked]])
            const poses=[]
            for(const {model} of s.actors.values())model.root.traverseVisible(o=>{
              if(o.isMesh)poses.push(...o.matrixWorld.elements,...(o.morphTargetInfluences||[]))
            })
            if(!first)first=poses
            displaced.push(first.length===poses.length?poses.reduce((v,x,i)=>Math.max(v,Math.abs(x-first[i])),0):null)
          }else{
            const a=data[j]
            let count=0,max=0
            for(let k=0;k<a.length;k++){
              const d=Math.abs(a[k]-bytes[k])
              if(!d)continue
              count++
              max=Math.max(d,max)
            }
            if(count){diffs.push([label,count,max]);changed+=count}
          }
          if(r.getScissorTest()||gl.getError()!==gl.NO_ERROR)throw Error('State after '+label)
          j++
        }
        await draw('initial',300,()=>{})
        const seq=[12,28,27,-1,58,-1,12,-1]
        for(const [i,sq] of seq.entries())await draw('hover'+sq,800+1150*i,()=>pointer(sq))
        await draw('select',10000,()=>key('Enter'))
        await draw('step',10120,()=>key('ArrowUp'))
        await draw('e4',10350,()=>key('ArrowUp'))
        await draw('settle',11500,()=>{})
        await draw('cancel',12500,()=>key('Escape'))
        await draw('blur',13300,()=>canvas.dispatchEvent(new FocusEvent('blur')))
        await draw('again',14100,()=>pointer(25))
        await draw('exit',15100,()=>pointer(-1))
        await draw('flip',16500,()=>{s.orient(Math.PI,.7,1.29);show.invalidate()})
        await draw('flip-enter',17800,()=>pointer(12))
        await draw('flip-exit',18800,()=>pointer(-1))
        await draw('restore',19400,()=>{s.orient(0,1.11,1);show.invalidate()})
        await draw('ring',19900,()=>game.select({square:6}))
        await draw('ring-landing',21000,()=>{})
        await draw('ring-hover',21400,()=>pointer(21))
        await draw('ring-exit',22700,()=>pointer(-1))
        await draw('ring-clear',23500,()=>game.select(null))
        const fen='rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
        await draw('capture-ready',24500,()=>setup(style,false,new Map(),{},[rules.fromFen(fen,'standard','A')]))
        await draw('capture-select',25000,()=>game.select({square:28}))
        await draw('capture-settle',26200,()=>{})
        await draw('capture-hover',27500,()=>pointer(35))
        await draw('capture-exit',28000,()=>pointer(-1))
        await draw('capture-clear',29000,()=>game.select(null))
        game.disposed=true
      }
      const atExit=data[8],start=data[0]
      return {style,w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,frames:data.length,changed,diffs,
        exitVsStart:atExit.reduce((n,x,i)=>n+(x!==start[i]?1:0),0),idle,displaced,actions}
    },style)
    console.log(JSON.stringify(row))
    bad+=row.changed
  }
  assert.equal(bad,0,'Differing RGBA channels')
},[experiment(flags)],size)
