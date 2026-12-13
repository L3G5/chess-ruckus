import {run,save} from './harness.mjs'
import assert from 'node:assert/strict'
await run(async p=>{
  const data=await p.evaluate(async()=>{
    const {gap}=await import('/work/critic-cuts/clearance.js')
    const {highFive,presentHighFive}=await import('/work/ru-staging/highFive.ts')
    const {sampleMove}=await import("/work/choreography/moves.ts")
    const {mirror}=await import("/work/choreography/motion.ts")
    const {Theatre}=await import('/src/library/theatre.ts')
    const {availableClips,clipFromTurn}=await import('/src/library/catalogue.ts')
    const clips=availableClips(game.options)
    const c=document.createElement('canvas')
    c.style.cssText='position:fixed;visibility:hidden;width:632px;height:236px'
    document.body.append(c)
    const replay=new Theatre(c,'court',game.match.initial,new Map())
    replay.stage.renderArranged=()=>{}
    replay.stage.resize()
    const results=[]
    const spec={seed:49,distance:Math.SQRT2,role:'p',captured:'p'}
    if(!highFive(spec))throw Error('ordinary pawn capture missed')
    for(const change of [{role:'q'},{captured:'q'},{special:'enPassant'},{special:'promotion'},{reduced:true},{encore:true},{interlude:true}]){
      if(highFive({...spec,...change}))throw Error('wrong act '+JSON.stringify(change))
    }
    for(const t of [.305,.5,.64]){
      const pose=sampleMove(spec,t),before=JSON.stringify(pose)
      const updated=presentHighFive(pose,t,1.57,spec.seed,false,'modern')
      if(JSON.stringify(pose)!==before||((t===.5)===(pose===updated)))throw Error('changed original pose or timing')
    }
    for(const style of ['court','festival','modern','medieval'])for(const side of ['w','b']){
      for(const [key,seeds] of [['scandi',[49,53]],['gambit',[43,49]],['dutch',[47,51]]])for(const seed of seeds){
        const meta=lab.start({key,style,side,seed,full:true})
        const {turn}=game.main.motion
        if(meta.id!=='pxp'||!meta.zoom)throw Error(JSON.stringify(meta))
        const cast={lead:turn.result.piece,partner:turn.result.captured}
        const clip=clipFromTurn(turn,game.options,clips)
        replay.load(clip,style,seed,turn)
        for(const t of [.35,.445,.49,.5,.51,.59]){
          lab.at(t)
          const live=gap(stage,seed,cast)
          replay.draw(t)
          replay.stage.scene.updateMatrixWorld(true)
          const repeat=gap(replay.stage,seed,replay.cast)
          results.push({style,side,key,seed,hand:mirror(seed),t,live,repeat})
        }
      }
    }
    replay.dispose()
    c.remove()
    return results
  })
  save('integrated-meet',data)
  const at=data.filter(x=>x.t===.5)
  assert.equal(at.length,48)
  for(const style of ['court','festival','modern','medieval']){
    const group=at.filter(x=>x.style===style)
    const span=values=>[Math.min(...values),Math.max(...values)]
    const values=k=>group.flatMap(x=>[x.live[k],x.repeat[k]])
    console.log(style,'contact',span(values('all')),'palm',span(values('palm')),'fingers',span(values('fingers')))
  }
  const failures=[]
  for(const row of data){
    const {t}=row
    for(const m of [row.live,row.repeat]){
      if(t===.5&&(m.all>.003||m.all<-.032||m.palm>.024))failures.push(row)
      if((t===.49||t===.51)&&m.all>.009)failures.push(row)
      if((t===.35||t===.59)&&m.all<.015)failures.push(row)
    }
  }
  if(failures.length)console.log('sample failures',failures.slice(0,3))
  assert.equal(failures.length,0)
  console.log('OK',data.length,'pairs in live and replay')
})
