// Two players, no developer hooks, a real room and randomly drawn moves.
// Compare the same seats in both languages before and after a quick reply.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
process.env.LOCAL_ROOM='wifi'
process.env.DIRECT_ANIMATE='1'
const {room,all,nav,dlg,log,stepDone}=await import('../critic-publicroom/players.mjs')
const {play,compare}=await import('../critic-publicroom/controls.mjs')
const mode=process.env.DIRECT_PAGE??'dev'
const test='room-jokes'
const phone={width:390,height:844}
const screens='work/room-stage/screens/'
mkdirSync(screens,{recursive:true})
const tab=(p,id)=>p.locator('dialog [data-tab="'+id+'"]').click()
const words=p=>p.locator('dialog .voices .aside-play').evaluateAll(rows=>rows.map(el=>[
  el.dataset.replay,el.dataset.part||'move',el.innerText.replace(/\s+/g,' ')
]))
const open=async p=>{
  await nav(p,'moves')
  await tab(p,'banter')
  return words(p)
}
const close=async p=>{
  await p.locator('dialog .close[data-do=cancel]').click()
  await p.locator('#modal[open]').waitFor({state:'hidden'})
}
const shot=async(p,id)=>{
  assert.ok(await p.locator('dialog.moves[open],dialog.library[open],dialog:has(#cinema)[open]').count())
  await p.screenshot({path:screens+mode+'-'+id+'.png'})
}
const sequence='e2e4 e7e6 g1f3 g8e7 d2d4 g7g6 b1c3 b8c6 f1c4 d7d5 e4d5 e6d5 c3d5 e7d5 c4d5 d8d5'
await room({variant:'standard',test,sizes:[phone,phone]},async({ps,Aw,Ab})=>{
  await all(ps,async p=>{
    await nav(p,'settings')
    await tab(p,'comedy')
    await p.locator('dialog [data-field=frequency][data-value=often]').click()
    await dlg(p,'apply')
  })
  // Keep the game's own animation clock on one side. Skip a scene and
  // change the opposite seat's language on the other side.
  let skipped=false
  for(const [i,pair] of sequence.split(' ').entries()){
    const source=i%2?Ab:Aw
    await play(source,pair.slice(0,2),pair.slice(2))
    const san=(await source.locator('#last span').textContent()).trim().split(' ').at(-1)
    await all(ps,p=>stepDone(p,san))
    if(!skipped&&i>=10){
      const state=await Ab.locator('#turn').textContent()
      log('At capture',i,state)
      if(!/Ваш ход|Ход соперника/.test(state)){
        await Ab.keyboard.press('s')
        const after=await Ab.locator('#turn').textContent()
        log('After S',after)
        if(after!==state&&/Ваш ход|Ход соперника/.test(after))skipped=true
      }
    }
  }
  await all(ps,p=>p.locator('#turn').filter({hasText:/Your move|Ход соперника/}).waitFor({state:'attached'}))
  await compare(ps)
  const [en,ru]=await all(ps,open)
  log('Recorded',en.length,ru.length,'guest skipped a performance',skipped)
  assert.ok(skipped,'At least one capture must finish early on the guest screen')
  assert.ok(en.length>=2)
  assert.deepEqual(en.map(e=>e.slice(0,2)),ru.map(e=>e.slice(0,2)))
  assert.notDeepEqual(en,ru)
  await shot(Aw,'EN')
  await shot(Ab,'RU')
  await close(Ab)
  await Ab.locator('#locale').click()
  const same=await open(Ab)
  assert.deepEqual(same,en)
  log('Matched',en.length,'cast lists and dialogues after changing language')
  const index=en.find(e=>e[1]==='move'&&Number(e[0])>=10)?.[0]??en.at(-1)[0]
  await qa(index)
  async function qa(index){
    const rows=await all(ps,async p=>{
      await p.locator('.voices [data-replay="'+index+'"]').click()
      await p.locator('#billing').waitFor()
      const extract=q=>p.locator(q).allTextContents()
      return [await extract('#billing'),await extract('#clip-name'),await extract('#exchange p')]
    })
    assert.ok(rows[0][2].length)
    assert.deepEqual(rows[0],rows[1])
    await Ab.locator('[data-film=locale]').click()
    await all(ps,p=>p.locator('#playhead').evaluate(el=>{el.value='318';el.dispatchEvent(new Event('input',{bubbles:true}))}))
    await Aw.waitForTimeout(230)
    await shot(Aw,'scene-en')
    await shot(Ab,'scene-ru')
    log('The replay agrees in both profiles',rows[0][0],rows[0][1])
    await all(ps,close)
  }
})
