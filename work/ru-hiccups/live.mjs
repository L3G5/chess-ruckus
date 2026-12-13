import {run,root,sheet} from './review.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const cases={
  spanish:['e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5c6'],
  black:['d2d4 g8f6 c2c4 e7e6 b1c3 f8b4 a2a3 b4c3'],
  crowd:['4k3/8/3ppp2/3pnp2/3Bpp2/8/8/4K3 w - - 0 1','d4e5'],
  hats:['7k/8/3brn2/3rnb2/3Bnnr1/8/8/4K3 w - - 0 1','d4e5'],
  dark:['3k4/8/8/2pnb3/2pNp3/2ppp3/8/7K b - - 0 1','e5d4'],
  long:['7n/1k6/8/8/8/8/8/B6K w - - 0 1','a1h8'],
  edge:['4k3/8/8/8/8/8/1b6/N6K b - - 0 1','b2a1']
}
const all=[]
const tag=process.env.TAG||'live'
await run(async p=>{
  const styles=process.argv[2]?[process.argv[2]]:['court','festival','medieval','modern']
  const list=process.argv[3]?process.argv.slice(3):Object.keys(cases)
  for(const style of styles)for(const name of list){
    const data=await p.evaluate(async({style,name,fen,move,draw,dense,photo})=>{
      const [{Match},{defaults},{fromFen},{neighbors,portraits},{mockPhotos},{box}]=await Promise.all([
        import('/src/game/match.ts'),import('/src/game/options.ts'),import('/work/chess/index.ts'),import('/work/ru-carriage/mesh.js'),import('/work/ru-hiccups/photos.js'),import('/work/ru-hiccups/box.js')
      ])
      const initial=move?fromFen(fen):lab.pos(fen)[0]
      const rows=[]
      const render=stage.renderArranged
      if(!draw)stage.renderArranged=()=>{}
      for(const side of ['w','b']){
        const o={...defaults(),players:'local',index:518,side,sound:false,style,frequency:'off'}
        const m=lab.lookup(initial,move||fen.split(' ').at(-1))
        let seed=side==='w'?40:50
        for(;seed<140;seed++){
          const turn=new Match(o,[initial]).push(0,m,seed)
          if(!turn.encore&&!turn.interlude)break
        }
        const match=new Match(o,[initial])
        const turn=match.push(0,m,seed)
        game.main.clear(initial,o,photo?mockPhotos(initial):new Map())
        if(photo)await new Promise(resolve=>setTimeout(resolve,160))
        stage.orient(side==='b'?Math.PI:0)
        game.main.move(turn,null,1000)
        const clip=game.main.motion
        const {spec}=clip
        if(!spec||spec.role!=='b'||spec.captured!=='n'||spec.interlude||spec.encore)throw Error('Wrong act')
        const cast={lead:turn.result.piece,partner:turn.result.captured}
        const show=[.222,.387,.454,.5,.549,.58,.632,.679,.729,.799,.839,.875,.899,.913,.932,.957]
        const seq=[0,.091,.15,.195,.262,.307,.342,.419,.476,.488,.51,.521,.53,.56,.573,.6,.611,.657,.693,.711,.742,.77,.795,.82,.866,.884,.912,.948,.981]
        const marks=[...new Set([...seq,...show,...(dense?Array.from({length:99},(_,i)=>(i+1)/100):[])])].sort((a,b)=>a-b)
        const checked=[]
        for(const t of marks){
          game.main.tick(1000+clip.duration*timing.clockTime(t,spec.slow))
          stage.scene.updateMatrixWorld(true)
          const close={style,actors:new Map([...stage.actors].filter(([,v])=>[cast.lead,cast.partner].some(c=>stage.actors.get(c.id).model.root.position.distanceTo(v.model.root.position)<1.58)))}
          const collisions=spec.crowded?neighbors(close,cast,spec.cameraSide):{}
          const frame=photo?portraits(close,cast,spec.cameraSide):{}
          // The Ebony portrait sits inside the upper rim of the bishop's collar even at rest.
          if(style==='court')delete frame['b vs own body 0']
          const sizes=show.includes(t)?[cast.lead,cast.partner].map(c=>box(stage,c)):undefined
          const img=draw&&show.includes(t)?stage.renderer.domElement.toDataURL():undefined
          checked.push({t,collisions,frame,sizes,img})
        }
        game.main.tick(1001+clip.duration)
        if(stage.actors.get(cast.lead.id)?.square!==m.to||stage.actors.has(cast.partner.id))throw Error('wrong landing')
        rows.push({style,name,seed,san:turn.result.san,crowded:spec.crowded,side,hand:spec.cameraSide,checked})
      }
      stage.renderArranged=render
      return rows
    },{style,name,fen:cases[name][0],move:cases[name][1],draw:!!process.env.SHOW,dense:!!process.env.DENSE,photo:!!process.env.PHOTO})
    for(const row of data){
      const prefix=root+'/screens/'+tag+'-'+style+'-'+name+'-'+row.side
      let i=0
      for(const frame of row.checked)if(frame.img){
        writeFileSync(prefix+'-'+(i++)+'.png',Buffer.from(frame.img.split(',')[1],'base64'))
        delete frame.img
      }
      if(i)sheet(prefix,i,process.env.DESKTOP?430:308)
      const contacts=row.checked.filter(f=>Object.keys(f.collisions).length).map(f=>[f.t,f.collisions])
      const frame=row.checked.filter(f=>Object.keys(f.frame).length).map(f=>[f.t,f.frame])
      console.log(style,name,row.side,row.hand,row.san,'tip',JSON.stringify(row.checked.find(c=>c.t===.632).sizes[1]),'crowd',JSON.stringify(contacts),'photos',JSON.stringify(frame))
      all.push(row)
    }
  }
},!process.env.DESKTOP)
writeFileSync(root+'/.cache/'+tag+'.json',JSON.stringify(all))
if(!process.env.PROBE)assert(all.every(r=>r.checked.every(f=>!Object.keys(f.collisions).length&&!Object.keys(f.frame).length)))
