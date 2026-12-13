// Choose legal White moves for an unscripted opening without modifying any game state.
import {run,play,waitTurn} from './board.mjs'
await run(async(page,shot,save)=>{
  const wanted=['e2e4','g1f3','d2d4','b1c3','f1c4','c1g5','d1d3','h2h3','a2a3','a1d1','g2g3','b2b3']
  try{
    for(let i=1;i<=8;i++){
      const uci=await page.evaluate(async wanted=>{
        const {squareName}=await import('/work/chess/index.ts')
        const field=game.match.home.board
        const cost={k:20,q:9,r:5,b:3,n:3,p:1}
        return game.match.legal.filter(m=>!m.promotion&&!m.castle).map(m=>{
          const text=squareName(m.from)+squareName(m.to)
          const idx=wanted.indexOf(text)
          const score=m.capture!==undefined?80+10*cost[field[m.capture].role]-cost[field[m.from].role]:(idx<0?0:50-idx)
          return {text,score}
        }).sort((a,b)=>b.score-a.score)[0]?.text
      },wanted)
      if(!uci)break
      const n=await play(page,uci)
      await page.waitForFunction(n=>game.match.outcome||game.match.turns.length>n,n)
      if(await page.evaluate(()=>!!game.match.outcome))break
      if(i===4||i===7){
        await page.waitForTimeout(420)
        await shot('live-motion-'+i)
      }
      await waitTurn(page,n+1)
      if(i%2===0)await shot('live-'+i)
      console.log(await page.evaluate(()=>game.match.turns.slice(-2).map(t=>[t.result.san,t.routine,t.reaction,t.remarks?.length])))
    }
    await page.locator('.minor-actions [data-do="moves"]').tap()
    await shot('live-moves')
    await page.locator('dialog [data-replay="0"]:not([data-part])').tap()
    await shot('live-back')
  }finally{
    await save('live')
  }
})
