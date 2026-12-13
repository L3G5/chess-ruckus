import {run} from './review.mjs'
import {writeFileSync} from 'node:fs'
await run(async p=>{
  const all=[]
  for(const style of ['medieval','modern','court','festival']) {
    const samples=await p.evaluate(async style=>{
      const {geometry}=await import('/work/ru-royal-dip/mesh.js')
      const st=reel.stage
      st.renderArranged=()=>{}
      const rows=[]
      for(const seed of [42,49]){
        reel.load(clip,style,seed)
        for(const side of [1,-1]){
          reel.spec.cameraSide=side
          if(side===1){reel.facing=Math.PI;reel.angle=Math.PI;st.poseView.yaw=Math.PI}
          else{reel.facing=0;reel.angle=0;st.poseView.yaw=0}
          reel.spec.crowded=side===1
          for(let i=9;i<90;i++){
            const t=i*.01
            reel.draw(timing.clockTime(t,true))
            st.scene.updateMatrixWorld(true)
            const data=geometry(st,reel.cast,side)
            rows.push({seed,side,t,...data})
          }
        }
      }
      return rows
    },style)
    const maxima={}
    for(const row of samples)for(const [k,v] of Object.entries(row.hits)){
      if(v>(maxima[k]?.[0]??0))maxima[k]=[v,Math.round(100*row.t),row.side,row.seed]
    }
    const range=k=>[Math.min(...samples.map(r=>r[k])),Math.max(...samples.map(r=>r[k]).filter(Number.isFinite))]
    console.log(style,'q',range('qFloor'),'n',range('nFloor'),maxima)
    all.push({style,samples})
  }
  writeFileSync('work/ru-royal-dip/.cache/inspect.json',JSON.stringify(all))
})
