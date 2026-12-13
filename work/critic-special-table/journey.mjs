import {visit,square,seek,state,screenshot,save} from './lab.mjs'
import assert from 'node:assert/strict'
const games={
  visits:{variant:'bughouse',moves:['e2e4','d7d5','e4d5','switch','e2e4','0@d5','e4d5','switch','0@e6','d5e6','switch','0@c6'],
    queries:['P@c6','P@d5','P@e6','exd5','dxe6','шведки','шведки передача']},
  under:{variant:'standard',moves:['b2b4','a7a5','b4a5','h7h6','a5a6','h6h5','a6b7','h5h4','b7a8n'],
    queries:['bxa8=N','bxa8=R','underpromotion','превращение в коня']},
  reverse:{variant:'standard',moves:['h2h3','b7b5','a2a4','b5a4','h3h4','a4a3','h4h5','a3b2','h5h6','b2c1b'],
    queries:['bxc1=B','=B','превращение в слона']},
  swap74:{variant:'chess960',index:74,moves:['d1c1'],
    queries:['O-O-O','O-O','0-0-0','fischer random','Шахматы Фишера']},
}
const wanted=process.argv.slice(2)
await visit(async({open,issues})=>{
  const results={}
  for(const [name,conf] of Object.entries(games)){
    if(wanted.length&&!wanted.includes(name))continue
    const q=await open('en','phone')
    const touch=sel=>q.locator(sel).tap()
    const report={game:conf,moves:[],views:{},search:{}}
    results[name]=report
    try{
      await touch('nav [data-do=new]')
      await touch('[data-field=players][data-value=local]')
      await touch('[data-field=variant][data-value='+conf.variant+']')
      if(conf.index!==undefined)await q.locator('#scharnagl').fill(String(conf.index))
      if(conf.variant==='bughouse')await touch('[data-field=lineup][data-value=four]')
      await touch('[data-tab=comedy]')
      await touch('[data-field=frequency][data-value=often]')
      await touch('#modal [data-do=apply]')
      for(const m of conf.moves){
        await q.waitForTimeout(180)
        await q.waitForFunction(()=>!game.main.busy&&!game.main.tracking&&!game.tween&&game.match.playersTurn)
        if(m==='switch'){
          const previous=await q.evaluate(()=>game.match.view)
          await touch('#switch-board')
          await q.waitForFunction(i=>game.match.view!==i,previous)
          await q.waitForTimeout(300)
          continue
        }
        const n=report.moves.length
        if(m[1]==='@')await touch('[data-drop="0"]')
        else await square(q,m.slice(0,2))
        await square(q,m.slice(2,4))
        if(m[4]){
          await q.waitForTimeout(350)
          assert.equal(await q.locator('#modal.promote[open]').count(),1)
          await screenshot(q,'journey-'+name+'-choice')
          await touch('[data-do=promote-'+m[4]+']')
        }
        await q.waitForFunction(n=>game.match.turns.length===n+1&&!game.main.busy,n)
        const turn=await q.evaluate(()=>{
          const t=game.match.turns.at(-1)
          return {san:t.result.san,board:t.board,id:t.result.piece.id,captured:t.result.captured?.id,seed:t.seed,
            lines:t.remarks?.map(r=>({actor:r.name,text:r.text})),exchange:t.scene?.exchange?.key}
        })
        report.moves.push(turn)
        console.log(name,n,turn.board,turn.san,turn.exchange,turn.lines?.length)
        if(m[1]==='@'||m[4]||name==='swap74'){
          await q.waitForTimeout(500)
          await screenshot(q,'journey-'+name+'-'+n+'-land')
          if(turn.lines?.length===2){
            await q.waitForTimeout(2650)
            await screenshot(q,'journey-'+name+'-'+n+'-reply')
          }
        }
      }
      await touch('#last')
      await seek(q,conf.variant==='standard'?916:402)
      report.views.replay=await state(q)
      await screenshot(q,'journey-'+name+'-replay')
      const before=report.views.replay
      await touch('[data-film=locale]')
      report.views.translated=await state(q)
      assert.equal(report.views.translated.clip,before.clip)
      assert.deepEqual(report.views.translated.cast,before.cast)
      await screenshot(q,'journey-'+name+'-translated')
      if(await q.isVisible('[data-film=exchange]')){
        await touch('[data-film=exchange]')
        await seek(q,286)
        report.views.exchange=await state(q)
        await screenshot(q,'journey-'+name+'-exchange')
        await seek(q,795)
        await screenshot(q,'journey-'+name+'-answer')
        if(await q.isVisible('[data-film=visit]')){
          await touch('[data-film=visit]')
          await seek(q,300)
          report.views.first=await state(q)
          await screenshot(q,'journey-'+name+'-first')
        }
      }
      await touch('[data-film=search]')
      const query=q.locator('#query')
      const actual=report.moves.at(-1)?.lines?.map(r=>r.text)??[]
      for(const term of [...conf.queries,...actual]){
        await query.fill(term)
        const results=await q.locator('#reel-list').evaluate(el=>({
          game:Array.from(el.querySelectorAll('[data-quote]'),e=>e.innerText),
          top:Array.from(el.querySelectorAll('[data-clip]'),e=>e.dataset.clip).slice(0,5)
        }))
        report.search[term]=results
        if(term===conf.queries[0]||term===actual[0])await screenshot(q,'journey-'+name+'-'+(term===conf.queries[0]?'san':'quote'))
      }
      if(actual.length&&await q.locator('[data-quote]').count()>0){
        await touch('[data-quote="0"]')
        report.views.fromQuote=await state(q)
      }
      report.movesAfterSearch=await q.evaluate(()=>game.match.turns.map(t=>t.result.san))
      assert.deepEqual(report.movesAfterSearch,report.moves.map(t=>t.san))
      console.log('search',name,JSON.stringify(report.search))
    }catch(e){
      report.error=e.stack
      await screenshot(q,'journey-'+name+'-error')
      console.error(name,e.stack)
    }
    report.issues=issues.splice(0)
    save('journeys'+(wanted.length?'-'+wanted.join('-'):''),results)
    await q.close()
  }
})
