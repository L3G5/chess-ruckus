import {run,seat,ready,sync,play,snap,phone,tiny,desk,dlg} from './lab.mjs'
import assert from 'node:assert/strict'

await run(async({room,pages})=>{
  const who=()=>Promise.all(pages.map(seat))
  const {Aw,Ab,Bw,Bb}=await room('four','w',[desk,tiny,phone,phone],async people=>{
    assert.deepEqual(await who(),['Aw','Bb','Ab','Bw'])
    const proposal=p=>p.waitForFunction(()=>!!game.room.frame.swap)
    assert.equal(await people.Aw.locator('[data-do^="swap-"]').count(),0)
    assert.match(await people.Bb.locator('[data-do=swap-Ab]').getAttribute('aria-label'),/Обмен.*Доска A.*Чёрные/)
    await dlg(people.Bb,'swap-Ab')
    await Promise.all(pages.map(proposal))
    assert.deepEqual(await who(),['Aw','Bb','Ab','Bw'])
    assert.match(await people.Ab.locator('.seat-change').innerText(),/Swap seats/)
    await people.Ab.locator('[data-do^=decline-]').click()
    await Promise.all(pages.map(p=>p.waitForFunction(()=>!game.room.frame.swap)))
    assert.deepEqual(await who(),['Aw','Bb','Ab','Bw'])
    await dlg(people.Ab,'swap-Bb')
    await Promise.all(pages.map(proposal))
    for(const p of [people.Bb,people.Ab]){
      const visible=await p.locator('.seat-change').evaluate(el=>{
        const a=el.getBoundingClientRect(),b=el.closest('.contents').getBoundingClientRect()
        return a.top>=b.top-1&&a.bottom<=b.bottom+1
      })
      assert.ok(visible,'request must be visible without scrolling')
    }
    await snap(people.Bb,'approve')
    await snap(people.Ab,'asking')
    await people.Bb.locator('[data-do^=accept-]').click()
    await Promise.all(pages.map(p=>p.waitForFunction(()=>!game.room.frame.swap&&!game.room.pending)))
    assert.deepEqual(await who(),['Aw','Ab','Bb','Bw'])
    assert.match(await people.Bb.locator('.room-seat.self strong').innerText(),/Доска A.*Чёрные/)
    await snap(people.Bb,'swapped')
  })
  const a=Aw,b=Ab
  await Promise.all([play(a,'e2','e4'),play(Bw,'e2','e4')])
  await sync(pages,2)
  await Promise.all([play(Bb,'d7','d5'),play(b,'d7','d5')])
  await sync(pages,4)
  await a.locator('nav [data-do=resign]').click()
  await dlg(a,'giveup')
  await Promise.all(pages.map(p=>p.waitForSelector('dialog.result[open]')))
  await dlg(a,'again')
  await Bb.locator('[data-do=again]').filter({hasText:'1/4'}).waitFor()
  await snap(Bb,'vote')
  for(const p of [Bw,Bb,b])await dlg(p,'again')
  await Promise.all(pages.map(p=>p.waitForFunction(()=>game.room.frame.round===2&&!game.menu.open)))
  assert.deepEqual(await who(),['Aw','Ab','Bb','Bw'])
  await Promise.all(pages.map(ready))
  console.log('Two guests declined, then exchanged seats. Both boards played, all four saw the rematch votes and the swap survived the new round.')
},5485)
