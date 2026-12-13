import {run} from './run.mjs'
import {experiment} from './variants.mjs'
const styles=process.argv.slice(2)
if(!styles.length)styles.push('modern','court')
const cases=(process.env.CASES||'both,bot,main,markers,capture').split(',')
const paths=process.env.CURRENT?['current']:(process.env.PATHS||'base,mini,mini+marks,mini+marks+part').split(',')
const rounds=+(process.env.ROUNDS||1)
const changed=experiment(['mini'])
const plugin={name:'alternate',enforce:'pre',transform(src,id){
  if(id.endsWith('/art/stage.ts'))return changed.transform(src,id)
  if(!id.includes('/art/repaint.ts?probe='))return
  const [name,key]=id.split('?probe=')
  return experiment(key.split('-')).transform(src,name)
}}
console.log({styles,cases,paths,rounds})
await run(async p=>{
  await p.evaluate(async paths=>{
    window.paths=new Map()
    for(const path of paths){
      const {Repaint}=await import('/src/art/repaint.ts?probe='+path.replaceAll('+','-'))
      window.paths.set(path,Repaint)
    }
    await raf()
    await raf()
  },paths)
  for(const style of styles) for(let r=0;r<rounds;r++)for(const id of cases){
    for(const path of r%2?[...paths].reverse():paths) {
      const row=await p.evaluate(async({style,id,path,r})=>{
        const bug=['both','bot','partner'].includes(id)
        const cap=id==='capture'
        const fen='rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
        game.disposed=true
        await raf()
        const shows=setup(style,bug,new Map(),{players:id==='bot'?'cpu':'local',level:'casual',zoomMoves:id==='zoom'},cap?[rules.fromFen(fen,'standard','A')]:undefined)
        await raf()
        for(const show of shows){
          const s=show.stage
          s.paint=new (paths.get(path))(s,s.paint.key)
          show.resize()
          show.tick(game.time)
          flush(s)
        }
        await raf()
        await raf()
        // Let the normal game loop time poses and run local bot jobs.
        // For a local Bughouse opening, queue both legal first moves at the same instant.
        game.previous=0
        game.disposed=false
        requestAnimationFrame(game.loop)
        await raf()
        if(id==='bot'){
          while(!game.partner.busy)await raf()
        }
        const durations=[],timings=[],actors=[],first=[],submitted=[],ends=[]
        const orig=shows.map(s=>s.stage.renderer.render)
        const state=[]
        for(const [i,show] of shows.entries()){
          const s=show.stage
          s.renderer.render=function(...args){
            const start=performance.now()
            const used=orig[i].apply(this,args)
            submitted.push(performance.now()-start)
            state[i]=this.info.render.triangles
            return used
          }
        }
        const begin=performance.now()
        let last=begin,idx=0
        const push=(i,san)=>{
          const pos=game.match.positions[i]
          const m=rules.legalMoves(pos).find(m=>rules.play(pos,m).san===san)
          game.perform(i,m,3747)
          durations.push(shows[i].motion.duration)
        }
        if(id==='both'||id==='partner')push(1,'d4')
        if(id!=='markers'&&id!=='partner')push(0,cap?'exd5':'e4')
        const setupMs=performance.now()-begin
        const squares=[28,27,26,25,33,42,51,60,59,52,45,36]
        while(id==='markers'?idx<squares.length:shows.some(s=>s.busy)){
          if(id==='markers')game.aim(squares[idx],false)
          const moving=shows.map(s=>s.busy)
          const next=await raf()
          const dt=+(next-last).toFixed(1)
          timings.push(dt)
          if(moving.every(Boolean))first.push(dt)
          actors.push([...state])
          state.length=0
          last=next
          idx++
          if(next-begin>9000)throw Error('Session timeout')
        }
        game.disposed=true
        for(const [i,show] of shows.entries()){
          const s=show.stage
          s.renderer.render=orig[i]
          flush(s)
          ends.push(+(performance.now()-last).toFixed(1))
        }
        const size=shows.map(s=>[s.stage.width,s.stage.height])
        return {style,id,path,r,size,durations,turns:game.match.turns.map(t=>t.result.san),setupMs:+setupMs.toFixed(1),
          ms:stats(timings),overlap:first.length?stats(first):null,submitted:stats(submitted),ends,
          fps:+(timings.length*1000/(last-begin)).toFixed(1),timings,actors}
      },{style,id,path,r})
      console.log(JSON.stringify(row))
    }
  }
},process.env.CURRENT?[]:[plugin])
