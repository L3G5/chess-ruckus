import {run,reelFrames} from './review.mjs'
import {writeFileSync} from 'node:fs'
await run(async p=>{
  await p.evaluate(async()=>{
    const {mockPhotos}=await import('/work/ru-carriage/mesh.js')
    reel.photos=mockPhotos(game.match.initial[0])
  })
  const styles=process.argv.length>2?process.argv.slice(2):['festival','court','medieval','modern']
  const reports=[]
  for(const style of styles){
    const rows=await p.evaluate(async style=>{
      const {portraits}=await import('/work/ru-carriage/mesh.js')
      const st=reel.stage
      const render=st.renderArranged
      st.renderArranged=()=>{}
      const rows=[]
      for(const seed of [41,42])for(const side of [1,-1])for(const crowded of [true,false]){
        reel.load(clip,style,seed)
        reel.spec.cameraSide=side
        if(side===1){reel.facing=Math.PI;reel.angle=Math.PI;st.poseView.yaw=Math.PI}
        reel.spec.crowded=crowded
        if(!reel.spec.photo)throw Error('No portrait')
        for(let i=9;i<90;i++){
          const t=i/100
          reel.draw(timing.clockTime(t,true))
          st.scene.updateMatrixWorld(true)
          const contacts=portraits(st,reel.cast,side)
          if(Object.keys(contacts).length)rows.push({seed,side,t,crowded,contacts})
        }
      }
      st.renderArranged=render
      return rows
    },style)
    reports.push({style,rows})
    const summary={}
    for(const row of rows)for(const [key,depth] of Object.entries(row.contacts)){
      if(depth>(summary[key]?.depth??0))summary[key]={depth,t:row.t,side:row.side,seed:row.seed,crowded:row.crowded}
    }
    console.log(style,summary)
    if(process.env.SHOW)await reelFrames(p,style,41,'mock',[.171,.242,.33,.354,.398,.436,.476,.50,.54,.598,.621,.663,.701,.749,.816,.88],{zoom:true,crowded:!!process.env.CROWD,reverse:!!process.env.REVERSE})
  }
  writeFileSync('work/ru-carriage/.cache/portraits.json',JSON.stringify(reports))
},false)
