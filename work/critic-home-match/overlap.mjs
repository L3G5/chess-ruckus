import {run,play,load,waitTurn,tap} from './board.mjs'
import {writeFile} from 'node:fs/promises'
const layouts=[[390,844],[360,740],[375,667],[320,568],[844,390],[1280,720],[412,915]]
await run(async(page,shot)=>{
  await load(page)
  await page.evaluate(async()=>{
    const {legalMoves}=await import('/work/chess/index.ts')
    game.director.random=()=>[0,0,.28][window.dra=(window.dra??-1)+1]??.94
    game.bots[0].choose=async pos=>legalMoves(pos).find(m=>m.from===57&&m.to===42)
    const orig=game.perform
    game.perform=function(board,move,seed){return orig.call(this,board,move,seed??42)}
  })
  await play(page,'b1a3')
  await waitTurn(page,2)
  await page.waitForFunction(()=>game.voice.current&&!game.voice.current.remaining.length)
  // Hold this line while rotating through screen sizes. No layout or input overrides.
  await page.evaluate(()=>game.voice.current.end=game.time+500000)
  const data=[]
  for(const [width,height] of layouts){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(280)
    await page.waitForFunction(()=>game.main.stage.width===game.main.canvas.clientWidth)
    const cases=await page.evaluate(async()=>{
      const {squareName}=await import('/work/chess/index.ts')
      const bubble=document.querySelector('#bubble'),last=document.querySelector('#last')
      const {yaw,elevation}=stage.view
      const start=new Set(game.match.legal.map(x=>x.from)),destinations=new Set(game.match.legal.map(x=>x.to))
      const rows=[]
      for(const zoom of [1,1.12,1.2544]){
        stage.orient(yaw,elevation,zoom)
        for(const from of [undefined,...start]){
          const moves=game.match.legal.filter(x=>x.from===from).map(x=>x.to)
          game.voice.selecting(from===undefined?[]:[from,...moves])
          const b=bubble.getBoundingClientRect(),board=game.main.canvas.getBoundingClientRect()
          const centers=[],sources=[],ends=[],targets=[],touches=[]
          const within=(x,y,r=0)=>x>=b.left-r&&x<=b.right+r&&y>=b.top-r&&y<=b.bottom+r
          for(let sq=0;sq<64;sq++){
            const name=squareName(sq),c=stage.where(sq),x=board.x+c.x,y=board.y+c.y
            if(within(x,y)){
              centers.push(name)
              if(start.has(sq))sources.push(name)
              if(destinations.has(sq))ends.push(name)
              if(moves.includes(sq))targets.push(name)
            }
            if(within(x,y,14)&&(start.has(sq)||moves.includes(sq)))touches.push(name)
          }
          const rect=r=>[r.x,r.y,r.width,r.height].map(Math.round)
          rows.push({zoom,from:from===undefined?null:squareName(from),centers,sources,ends,targets,touches,rect:rect(b),last:rect(last.getBoundingClientRect()),pointer:getComputedStyle(bubble).pointerEvents})
        }
      }
      stage.orient(yaw,elevation,1)
      game.voice.selecting([])
      game.main.invalidate()
      return rows
    })
    data.push({width,height,cases})
    console.log(width,height,JSON.stringify(cases[0]),'live origins under caption',cases.filter(c=>c.sources.length).length,'target hits',cases.filter(c=>c.targets.length).length,'touch margins',cases.filter(c=>c.touches.length).length)
    await shot('overlap-'+width)
  }
  await writeFile(new URL('screens/overlap.json',import.meta.url),JSON.stringify(data,null,2))
  await page.setViewportSize({width:320,height:568})
  await page.waitForTimeout(500)
  await tap(page,'g1')
  await shot('overlap-g1')
  const point=await page.evaluate(()=>{
    const a=document.querySelector('#bubble').getBoundingClientRect()
    const board=game.main.canvas.getBoundingClientRect()
    const center=stage.where(21)
    const x=Math.round(board.x+center.x)
    for(let inset=5;inset>=1;inset--){
      const y=Math.floor(a.bottom-inset)
      if(stage.pick(x-board.x,y-board.y,false)===21)return {x,y,offset:Math.round(y-center.y-board.y),inset}
    }
  })
  console.log('point on f3',point)
  if(point){
    await page.touchscreen.tap(point.x,point.y)
    await shot('overlap-f3')
    console.log('landed',await page.evaluate(()=>game.match.turns.at(-1).result.san))
  }
})
