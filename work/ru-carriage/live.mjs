import {run} from './review.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const cases={
  crowd:['7k/8/3ppp2/3pqp2/2Nppp2/8/8/4K3 w - - 0 1','c4e5'],
  hats:['7k/8/3rbn2/3bqr2/2Nnnr2/8/8/K7 w - - 0 1','c4e5'],
  white:['7k/8/8/4q3/2N5/8/8/4K3 w - - 0 1','c4e5'],
  black:['4k3/8/8/5n2/3Q4/8/8/K7 b - - 0 1','f5d4'],
  edge:['q6k/8/1N6/8/8/8/8/7K w - - 0 1','b6a8'],
  back:['6k1/8/8/8/8/5N2/8/K5q1 w - - 0 1','f3g1'],
}
const all=[]
await run(async p=>{
  const styles=process.argv[2]?[process.argv[2]]:['court','festival','medieval','modern']
  const list=process.argv[3]?[process.argv[3]]:Object.keys(cases)
  for(const style of styles)for(const name of list){
    const data=await p.evaluate(async({style,name,fen,move,draw,dense,photo})=>{
      const [{Match},{defaults},{fromFen},{neighbors,mockPhotos,portraits}]=await Promise.all([
        import('/src/game/match.ts'),import('/src/game/options.ts'),import('/work/chess/index.ts'),import('/work/ru-carriage/mesh.js')
      ])
      const initial=fromFen(fen)
      const rows=[]
      const render=stage.renderArranged
      if(!draw)stage.renderArranged=()=>{}
      for(const side of ['w','b']){
        const o={...defaults(),players:'local',index:518,side,sound:false,style,frequency:'off'}
        const m=lab.lookup(initial,move)
        let seed=side==='w'?40:50
        for(;seed<140;seed++){
          const turn=new Match(o,[initial]).push(0,m,seed)
          if(!turn.encore&&!turn.interlude)break
        }
        const match=new Match(o,[initial])
        const turn=match.push(0,m,seed)
        game.main.clear(initial,o,photo?mockPhotos(initial):new Map())
        stage.orient(side==='b'?Math.PI:0)
        game.main.move(turn,null,1000)
        const clip=game.main.motion
        const {spec}=clip
        if(!spec||spec.role!=='n'||spec.captured!=='q'||spec.interlude||spec.encore)throw Error('Wrong act')
        const matchSeed=[0,1,2,3,4,5,6,7].find(s=>motion.mirror(s)===spec.cameraSide)
        const cast={lead:turn.result.piece,partner:turn.result.captured}
        const marks=dense?Array.from({length:85},(_,i)=>(i+10)/100):[.124,.164,.205,.264,.33,.354,.378,.402,.424,.439,.45,.47,.5,.544,.573,.61,.625,.645,.671,.695,.708,.722,.742,.812,.865]
        const checked=[]
        for(const t of marks){
          game.main.tick(1000+clip.duration*timing.clockTime(t,spec.slow))
          stage.scene.updateMatrixWorld(true)
          const gap=t>=.33&&t<=.439?measure.gap(stage,matchSeed,cast):undefined
          const collisions=spec.crowded?neighbors(stage,cast,spec.cameraSide):{}
          const frame=photo?portraits(stage,cast,spec.cameraSide):{}
          const img=draw&&[.264,.33,.354,.402,.5,.544,.573,.61,.645,.671,.742,.812].includes(t)?stage.renderer.domElement.toDataURL():undefined
          checked.push({t,gap,collisions,frame,img})
        }
        game.main.tick(1001+clip.duration)
        if(stage.actors.get(cast.lead.id)?.square!==m.to||stage.actors.has(cast.partner.id))throw Error('wrong landing')
        rows.push({style,name,seed,san:turn.result.san,crowded:spec.crowded,side,hand:spec.cameraSide,checked})
      }
      stage.renderArranged=render
      return rows
    },{style,name,fen:cases[name][0],move:cases[name][1],draw:!!process.env.SHOW,dense:!!process.env.DENSE,photo:!!process.env.PHOTO})
    for(const row of data){
      for(const frame of row.checked)if(frame.img){
        writeFileSync('work/ru-carriage/screens/'+(process.env.TAG||'live')+'-'+style+'-'+name+'-'+row.side+'-'+frame.t+'.png',Buffer.from(frame.img.split(',')[1],'base64'))
        delete frame.img
      }
      const held=row.checked.filter(f=>f.t>=.33&&f.t<=.439)
      const largest=Math.max(...held.map(f=>f.gap.all))
      const smallest=Math.min(...held.map(f=>f.gap.all))
      console.log(style,name,row.side,row.hand,row.san,'gap',smallest,largest,row.checked.filter(f=>Object.keys(f.collisions).length).map(f=>[f.t,f.collisions]))
      if(process.env.PHOTO) console.log('frame contacts',row.checked.filter(f=>Object.keys(f.frame).length).map(f=>[f.t,f.frame]))
      if(!process.env.PROBE)assert(row.checked.every(f=>!Object.keys(f.frame).length))
      assert(largest<.006&&smallest>-.035)
      if(!process.env.PROBE)assert(row.checked.every(f=>!Object.keys(f.collisions).length))
      all.push(row)
    }
  }
},!process.env.DESKTOP)
writeFileSync('work/ru-carriage/.cache/'+(process.env.TAG||'live')+'.json',JSON.stringify(all))
