import {run,root,frames} from './review.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const tag=process.env.TAG||'portraits'
const all=[]
await run(async p=>{
  for(const style of process.argv.length>2?process.argv.slice(2):['court','festival','modern','medieval']){
    const result=await p.evaluate(async style=>{
      const {portraits}=await import('/work/ru-carriage/mesh.js')
      const {mockPhotos}=await import('/work/ru-hiccups/photos.js')
      const st=reel.stage
      const render=st.renderArranged
      st.renderArranged=()=>{}
      const rows=[]
      let samples=0
      for(const mode of ['b','n','both'])for(const seed of [42,43])for(const side of [-1,1]){
        const init=game.match.initial[0]
        const photos=mockPhotos(init)
        for(const person of init.board)if(person&&mode!=='both'&&person.role!==mode)photos.delete(person.id)
        reel.photos=photos
        reel.load(clip,style,seed)
        if(!reel.spec.photo)throw Error('missing synthetic portrait')
        reel.spec.cameraSide=side
        if(side===1){reel.facing+=Math.PI;reel.angle=reel.facing;st.poseView.yaw=reel.facing}
        for(let i=0;i<101;i++){
          const t=i/100
          reel.draw(timing.clockTime(t,true))
          st.scene.updateMatrixWorld(true)
          const hits=portraits(st,reel.cast,side)
          if(style==='court')delete hits['b vs own body 0']
          if(Object.keys(hits).length)rows.push({mode,seed,side,t,hits})
          samples++
        }
      }
      st.renderArranged=render
      return {style,rows,samples}
    },style)
    const summary={}
    for(const row of result.rows)for(const [key,v] of Object.entries(row.hits)){
      if(!summary[key]||summary[key].v<v)summary[key]={v,...row}
    }
    console.log(style,result.samples,result.rows.length,summary)
    all.push(result)
    if(process.env.SHOW)await frames(p,style,42,tag,[.222,.4,.475,.5,.58,.632,.664,.718,.795,.839,.875,.91],{zoom:true,photo:true})
  }
},false)
writeFileSync(root+'/.cache/'+tag+'.json',JSON.stringify(all))
if(!process.env.PROBE)assert(all.every(d=>d.rows.length===0))
