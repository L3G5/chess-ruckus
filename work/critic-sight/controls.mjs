import {run,styles,save} from './harness.mjs'
const variants=(process.env.VARIANTS??'current').split(',')
const cases=[
  ['scandi','story'],['toast','first'],['corner','story'],
  ['packed-e3d4','story'],['shuffled','encore'],['dense-rn','story'],['ep','first'],
]
const all=[]
await run(async({p,fit})=>{
  await p.evaluate(async()=>{window.masks=await import('/work/critic-sight/masks.js')})
  for(const trial of variants)for(const size of ['desktop','phone']){
    await fit(size)
    for(const style of styles){
      const options=[]
      for(const [key,take] of cases)for(const seat of ['w','b'])for(const slowCaptures of [true,false])for(const autoZoom of [true,false]){
        options.push({style,key,take,seat,slowCaptures,autoZoom,trial})
      }
      const result=await p.evaluate(options=>options.map(opt=>{
        const t=study.start(opt),m=game.main.motion
        const matrix=()=>[...stage.camera.projectionMatrix.elements,...stage.camera.matrixWorld.elements]
        const before=matrix()
        const pos=JSON.stringify(stage.view)
        const opened=m.zoom
        const slowed=m.spec.slow
        const at=[]
        let peak=0,maxTilt=0,turn=0,prev
        for(const q of [0,.08,.16,.24,.32,.42,.5,.56,.62,.76,.83,.88,.90,.92,.94,.96,.98,.999]){
          study.at(q)
          const l=study.lens()
          if(prev){
            const f=1000/(t.duration*(q-prev.q))
            peak=Math.max(peak,f*Math.abs(l.yaw-prev.yaw))
            maxTilt=Math.max(maxTilt,f*Math.abs(l.elev-prev.elev))
          }
          turn=Math.max(turn,Math.abs(l.yaw))
          prev=l
          if(q===.5){
            const sample=masks.measure(100)
            at.push({dims:sample.dims,own:sample.own,all:sample.all,angle:l,scale:sample.scale})
          }
        }
        study.at(1.001)
        const dr=Math.max(...matrix().map((v,i)=>Math.abs(v-before[i])))
        const landed=!game.main.busy&&game.match.home.board[m.turn.result.move.to]?.id===m.turn.result.piece.id
        return {...t,opened,slowed,landed,returnError:dr,selectionRestored:JSON.stringify(stage.view)===pos,turn,peak,maxTilt,at}
      }),options)
      all.push(...result.map(t=>({...t,size,trial})))
      console.log(size,trial,style,result.length,'complete')
      save(process.env.NAME??'controls',all)
      await p.waitForTimeout(180)
    }
  }
})
const errors=all.filter(t=>!t.landed||t.returnError>1e-8||!t.selectionRestored||t.slowed!==t.slowCaptures||t.opened!==t.autoZoom||(!t.autoZoom&&t.turn))
console.log('Mismatches',errors.length,'of',all.length)
const med=a=>Math.round(a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)])
for(const size of ['desktop','phone'])for(const slow of [true,false])for(const zoom of [true,false]){
  const rows=all.filter(v=>v.size===size&&v.autoZoom===zoom&&v.slowCaptures===slow)
  console.log({size,slow,zoom,n:rows.length,captioned:rows.filter(v=>v.dialogue).length,ms:med(rows.map(v=>v.duration)),
    smaller:med(rows.map(v=>Math.min(...v.at[0].dims.slice(0,2).map(r=>r[1])))),maxYawRate:Math.round(Math.max(...rows.map(v=>v.peak)))})
}
