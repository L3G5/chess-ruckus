import {run} from './run.mjs'
const styles=process.argv.slice(2)
if(!styles.length)styles.push('modern','court','medieval','festival')
const samples=+(process.env.SAMPLES||4)
await run(async p=>{
  for(const style of styles){
    const rows=await p.evaluate(({style,samples})=>{
      const shows=setup(style,true)
      const rows=[]
      function measure(show,label,step=0) {
        const s=show.stage,r=s.renderer,g=r.getContext()
        const ms=[],cpu=[],draw=[],tri=[],render=r.render
        let startDraw
        r.render=function(...args){startDraw=performance.now();return render.apply(r,args)}
        for(let i=0;i<=samples;i++){
          show.invalidate()
          const t=performance.now()
          show.tick(step)
          const after=performance.now()
          flush(s)
          if(i){ms.push(performance.now()-t);cpu.push(after-t);draw.push(after-startDraw);tri.push(r.info.render.triangles)}
        }
        r.render=render
        rows.push([style,label,g.drawingBufferWidth,g.drawingBufferHeight,r.info.render.calls,tri.at(-1),stats(ms).med,stats(cpu).med,stats(draw).med])
      }
      for(const [i,show] of shows.entries()){
        const s=show.stage,r=s.renderer
        const label=i?'B':'A'
        measure(show,label+'-wide')
        r.shadowMap.autoUpdate=false
        if(!i)measure(show,label+'-cachedShadows')
        for(const {model,shadow} of s.actors.values())model.root.visible=shadow.visible=false
        const actors=s.actors
        s.actors=new Map()
        measure(show,label+'-table')
        s.actors=actors
        r.shadowMap.autoUpdate=true
        measure(show,label+'-restored')
        const turn=turnFor(i,'e4'),d=show.move(turn,null,1000)
        s.markers.paint({last:turn.result.move})
        measure(show,label+'-e4',1000+d*.6)
      }
      const fen='rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
      const [main]=setup(style,false,new Map(),{},[rules.fromFen(fen,'standard','A')])
      const turn=turnFor(0,'exd5'),d=main.move(turn,null,1000)
      stage.markers.paint({last:turn.result.move})
      for(const step of [.04,.49,.76])measure(main,'exd5-'+step,1000+step*d)
      return rows
    },{style,samples})
    console.log('style view w h calls triangles ms through-tick through-render')
    rows.forEach(r=>console.log(...r))
  }
})
