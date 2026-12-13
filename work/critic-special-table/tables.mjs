import {visit,setup,play,seek,replay,state,screenshot,save} from './lab.mjs'
export const castle=['e2e4','e7e5','g1f3','b8c6','f1c4','g8f6']
export const promo=['b2b4','a7a5','b4a5','h7h6','a5a6','h6h5','a6b7','h5h4']
export const specialCases={
  short:{opening:castle,m:'e1g1'},
  swap:{variant:'chess960',index:3,m:'f1g1',lang:'ru',size:'phone',photo:['A:f1','A:g1']},
  post:{variant:'bughouse',opening:['e2e4','d7d5',[1,'e2e4']],m:'e4d5',lang:'ru',size:'phone',photo:['A:d7']},
  n:{opening:promo,m:'b7a8n',photo:['A:b2','A:a8'],lang:'ru'},
  r:{opening:promo,m:'b7a8r',size:'phone'},
  b:{opening:promo,m:'b7a8b',lang:'ru'},
  pass:{opening:['e2e4','g8f6','e4e5','d7d5'],m:'e5d6',lang:'ru',size:'phone'},
  stayKing:{variant:'chess960',index:96,opening:['f1g3','f8g6'],m:'g1h1',lang:'ru'},
  stayRook:{variant:'chess960',index:291,opening:['g1f3','b7b5'],m:'e1f1',size:'phone'},
  longSwap:{variant:'chess960',index:74,m:'d1c1',lang:'ru'},
  long:{opening:['d2d4','b7b5','c1f4','b5b4','d1d2','a7a6','b1c3','a6a5'],m:'e1c1'},
}
await visit(async({open,issues})=>{
  const runs=process.argv.slice(2)
  for(const [name,conf] of Object.entries(specialCases)){
    if(runs.length&&!runs.includes(name))continue
    console.log('Running',name)
    const p=await open(conf.lang,conf.size)
    const rec={}
    try{
      rec.prefix=await setup(p,{...conf,seed:18498})
      rec.move=await play(p,conf.m,name,conf.variant==='bughouse')
      console.log(rec.move.san,rec.move.duration,rec.move.remarks,'audio',rec.move.tracks.map(t=>t.hits.map(h=>h[1]).join(',')))
      const idx=rec.prefix.length
      rec.replay=await replay(p,idx,name,conf.m.length===5?900:460)
      const info=rec.replay.opened
      console.log(info.title,info.billing,info.extras,info.controls)
      if(conf.variant==='bughouse'){
        await p.keyboard.press('Escape')
        if(await p.locator('#modal[open]').count())await p.keyboard.press('Escape')
        await p.keyboard.press('b')
        await p.waitForFunction(()=>game.match.view===1)
        await screenshot(p,name+'-pocket')
        rec.drop=await play(p,'0@e5',name+'-drop')
        rec.dropReplay=await replay(p,idx+1,name+'-drop',317)
        console.log('Drop',rec.drop.san,rec.dropReplay.opened.billing,rec.dropReplay.opened.extras)
      }
      if(await p.isVisible('[data-film=variant]')){
        await p.locator('[data-film=variant]').click()
        await p.waitForTimeout(800)
        rec.variant=await state(p)
        await screenshot(p,name+'-sketch')
        await p.locator('[data-film=original]').click()
      }
      if(await p.isVisible('[data-film=vary]')){
        await p.locator('[data-film=vary]').click()
        await seek(p,conf.m.length===5?900:460)
        rec.variantTake=await state(p)
        await screenshot(p,name+'-vary')
      }
    }catch(e){
      rec.error=e.stack;console.log(e.stack)
      await screenshot(p,name+'-error')
    }
    rec.issues=issues.splice(0)
    save(name,rec)
    await p.close()
  }
})
