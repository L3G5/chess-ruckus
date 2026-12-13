import {run} from './run.mjs'
import {experiment} from './variants.mjs'
const styles=process.argv.slice(2)
if(!styles.length)styles.push('modern','court')
const cases=(process.env.CASES||'partner,markers,main,capture').split(',')
const paths=process.env.CURRENT?['current']:(process.env.PATHS||'base,mini+marks,mini+marks+part').split(',')
const samples=+(process.env.SAMPLES||5)
const changed=experiment(['mini'])
const plugin={name:'alternate',enforce:'pre',transform(src,id){
  if(id.endsWith('/art/stage.ts'))return changed.transform(src,id)
  if(!id.includes('/art/repaint.ts?probe='))return
  const [name,key]=id.split('?probe=')
  return experiment(key.split('-')).transform(src,name)
}}
console.log({styles,cases,paths,samples})
await run(async p=>{
  await p.evaluate(async paths=>{
    window.paths=new Map()
    for(const path of paths){
      const {Repaint}=await import('/src/art/repaint.ts?probe='+path.replaceAll('+','-'))
      window.paths.set(path,Repaint)
    }
    await raf();await raf()
  },paths)
  for(const style of styles)for(const id of cases){
    const rows=await p.evaluate(async({style,id,samples})=>{
      const bug=id==='partner',cap=id==='capture',marks=id==='markers'
      const fen='rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
      const shows=setup(style,bug,new Map(),{},cap?[rules.fromFen(fen,'standard','A')]:undefined)
      await raf();await raf()
      const i=bug?1:0,show=shows[i],s=show.stage,r=s.renderer
      const paints=new Map(),rows=[]
      if(marks)s.markers.paint({hover:28})
      for(const [path,Repaint] of paths){
        s.paint=new Repaint(s,s.paint.key)
        paints.set(path,s.paint)
        show.resize()
        show.tick(0)
        flush(s)
      }
      const turn=marks?null:turnFor(i,cap?'exd5':'e4')
      const d=turn?show.move(turn,null,1000):1
      if(turn)s.markers.paint({last:turn.result.move})
      for(const step of cap?[.04,.49]:marks?[.5]:[.2,.7]){
        const data=new Map([...paths].map(([path])=>[path,{ts:[],cpu:[]}]))
        for(let j=0;j<=samples;j++){
          for(const path of j%2?[...paths.keys()].reverse():paths.keys()){
            s.paint=paints.get(path)
            if(marks)s.markers.paint({hover:j%2?28:27})
            const row=data.get(path)
            const t=performance.now()
            show.invalidate()
            show.tick(1000+step*d)
            const after=performance.now()
            flush(s)
            if(j){
              row.ts.push(+(performance.now()-t).toFixed(1))
              row.cpu.push(+(after-t).toFixed(1))
              row.tri=r.info.render.triangles
              row.calls=r.info.render.calls
            }
          }
        }
        for(const [path,row] of data)rows.push({style,id,step,path,ms:stats(row.ts),submit:stats(row.cpu),...row})
      }
      return rows
    },{style,id,samples})
    rows.forEach(r=>console.log(JSON.stringify(r)))
  }
},process.env.CURRENT?[]:[plugin])
