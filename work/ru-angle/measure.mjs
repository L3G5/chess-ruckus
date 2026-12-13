// Rehearse the real Show, including the camera eases. Measure each visible
// triangle at six points in the exchange, using the independent review tool.
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
const root='work/ru-angle/'
const port=5570
const name=process.argv[2]||'test'
const screenshots=process.argv.includes('--shots')
const layout=process.env.LAYOUT||'1366x768'
const [width,height]=layout.split('x').map(Number)
const picks=(x,arr)=>x?x.split(','):arr
const times=picks(process.env.TIMES,[.26,.34,.42,.50,.56,.62]).map(Number)
const takes=picks(process.env.TAKES,['story'])
const roles=picks(process.env.STYLES,['court','festival','medieval','modern'])
const seats=picks(process.env.SEATS,['w','b'])
const trials=picks(process.env.TRIALS,['current']).map(t=>t.includes('@')?t.split('@').map(Number):t)
const select=picks(process.env.SELECT,[])
const options={lang:process.env.LANG_BOARD||'en',slowCaptures:!process.env.UNSLOW}
await mkdir(root+'screens',{recursive:true})
const srv=await createServer({configFile:false,cacheDir:root+'vite',optimizeDeps:{entries:['index.html']},server:{host:'127.0.0.1',port,strictPort:true,watch:null,hmr:false},logLevel:'error'})
await srv.listen()
const b=await browser()
try{
  const p=await b.newPage({viewport:{width,height},locale:'en-US',deviceScaleFactor:1})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.stack))
  const base=srv.resolvedUrls.local[0]
  await p.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort())
  await p.goto(base+'?lang='+options.lang)
  await p.waitForFunction(()=>window.game?.time>100)
  const season=process.env.SEASON?String(await readFile('work/critic-repertory/games.log')).trim().split('\n')
    .map(row=>JSON.parse(row)).filter(g=>g.game<=Number(process.env.SEASON)):[]
  const keys=await p.evaluate(async season=>{
    Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
    window.study=await import('/work/critic-sight/live.js')
    window.masks=await import('/work/critic-sight/masks.js')
    window.moves=await import('/work/choreography/index.ts')
    window.squares=await import('/work/chess/index.ts')
    window.coords=await import('/src/art/stage.ts')
    if(!season.length)return study.describe().map(i=>i.key)
    const {Match}=await import('/src/game/match.ts')
    const {defaults}=await import('/src/game/options.ts')
    const bank=[]
    for(const {variant,index,game,moves} of season){
      const match=new Match({...defaults(),variant,index})
      for(const [n,{board:side,move:m,seed}] of moves.entries()){
        const positions=[...match.positions]
        const t=match.push(side,m,seed)
        if(!t.result.captured)continue
        bank.push({key:variant+'-'+game+'-'+n,positions,side,m,index,seed,group:'games',
          pair:t.result.piece.role+t.result.captured.role,san:t.result.san,move:JSON.stringify(m),
          actors:positions[side].board.filter(Boolean).length,color:t.result.piece.color})
      }
    }
    study.register(bank)
    return bank.map(s=>s.key)
  },season)
  await p.waitForLoadState('networkidle')
  const shots=[]
  const test=process.env.PICK?JSON.parse(await readFile(root+process.env.PICK+'.log','utf8')):null
  for(const style of roles)for(const take of takes)for(const trial of trials){
    const records=[]
    for(const key of (select.length?select:keys))for(const seat of seats){
      const probe=test?.[style+'/'+key+'/'+seat+'/'+take]
      if(test&&!probe)continue
      records.push({...options,key,seat,style,take,trial,probe,draw:screenshots})
    }
    const begin=Date.now()
    while(records.length){
      const batch=records.splice(0,screenshots?1:16)
      const more=await p.evaluate(({batch,times})=>batch.map(options=>{
        if(study.item(options.key).group==='games')options.seed=study.item(options.key).seed
        const fake=['left','right','unassisted'].includes(options.trial)
        const meta=study.start(fake?{...options,trial:'current'}:options)
        const clip=game.main.motion
        const {spec,angle,turn:{result:{piece,captured,move}}}=clip
        if(fake){
          delete clip.audience
          if(options.probe&&options.trial!=='unassisted'){
            const square=squares.parseSquare(options.probe)
            const id=clip.turn.before.board[square]?.id
            if(!id)throw Error('No observer on '+square)
            clip.audience={id,square,side:options.trial==='left'?-1:1}
          }
        }
        const a=coords.center(move.from),b=coords.center(move.to),v=coords.center(move.capture)
        const lead=a.clone().lerp(b,moves.sampleMove(spec,.5).advance)
        const extras=[]
        for(const [id,{model,square}] of stage.actors){
          if(id===piece.id||id===captured.id)continue
          const here=coords.center(square)
          const project=point=>{
            const x=here.x-point.x,z=here.z-point.z
            return [x*Math.cos(angle.yaw)-z*Math.sin(angle.yaw),x*Math.sin(angle.yaw)+z*Math.cos(angle.yaw)].map(n=>+n.toFixed(3))
          }
          const points=[project(lead),project(v),project(lead.clone().lerp(v,.5))]
          if(points.some(([x,z])=>Math.abs(x)<1&&z>.09&&z<2.2))
            extras.push({role:model.piece.role,square:squares.squareName(square),points})
        }
        const frames=times.map(q=>{
          study.at(q)
          const {own,alone,lost,all,crop,caption,block,marks}=masks.measure(100)
          return {q,own,alone,lost,all,crop,caption,block,aim:marks.map(m=>m.aim)}
        })
        return {...meta,trial:options.trial,extras,frames,audience:clip.audience}
      }),{batch,times})
      shots.push(...more)
      if(screenshots){
        const {key,seat}=more[0]
        for(const q of times){
          await p.evaluate(q=>study.at(q),q)
          await p.screenshot({path:root+'screens/'+[name,layout,trial,style,key,seat,take,q].join('-')+'.png'})
        }
      }
    }
    console.log(layout,style,take,trial,'scenes',shots.length,'in',(Date.now()-begin)/1000,'seconds')
    await writeFile(root+name+'.log',JSON.stringify(shots))
  }
  assert.deepEqual(errors,[])
}finally{await b.close();await srv.close()}
