import assert from 'node:assert/strict'
import {lab,snap,click,esc,phone} from './lab.mjs'
const pick=(p,field,value)=>p.locator('[data-field='+field+'][data-value='+value+']').click()
const enter=async p=>{
  await p.locator('#board').focus()
  for(const key of ['Enter','ArrowUp','ArrowUp','Enter'])await p.keyboard.press(key)
}
await lab(async page=>{
  for(const type of process.argv.length>2?process.argv.slice(2):['team','four']){
    const host=await page({width:900,height:645}),players=[host]
    await click(host,'new')
    await pick(host,'players','online')
    await pick(host,'variant','bughouse')
    await pick(host,'lineup',type)
    await snap(host,'create-'+type)
    await click(host,'apply')
    const code=await host.locator('.invite strong').innerText()
    await snap(host,'host-'+type)
    for(let i=1;i<(type==='team'?2:4);i++){
      const p=await page(phone,'?lang=ru#room='+code)
      players.push(p)
      if(i===1)await snap(p,'join-'+type)
      await click(p,'apply')
      await p.locator('.room-seat.self').waitFor()
      if(i===1){
        await snap(p,'guest-'+type)
        if(type==='four') {
          const choices=await p.locator('.room-seat button').evaluateAll(buttons=>buttons.map(item=>item.getAttribute('aria-label')))
          assert.equal(new Set(choices).size,2)
          for(const text of choices)assert.match(text,/^Сесть сюда · Доска [AB] · (Чёрные|Белые)$/)
          console.log('Seats offered',choices)
          await click(p,'seat-Ab')
          await p.locator('.room-seat.self[data-chair=Ab]').waitFor()
          await snap(p,'choose-'+type)
          await click(p,'seat-Bb')
          await p.locator('.room-seat.self[data-chair=Bb]').waitFor()
          await snap(p,'swap-'+type)
        }
      }
    }
    await host.bringToFront()
    await snap(host,'ready-'+type)
    await click(host,'launch')
    await host.locator('dialog').waitFor({state:'hidden'})
    await enter(host)
    await host.locator('#last').waitFor({timeout:20000})
    await snap(host,'live-'+type)
    const teammate=players[1]
    await teammate.bringToFront()
    await teammate.locator('dialog').waitFor({state:'hidden'})
    if(type==='team')await teammate.locator('#last').waitFor({timeout:20000})
    await snap(teammate,'live-guest-'+type)
    await click(teammate,'moves')
    await snap(teammate,'guest-history-'+type)
    await esc(teammate)
    await click(teammate,'resign')
    await snap(teammate,'resign-'+type)
    assert.equal(await teammate.locator('#modal-title').innerText(),'Сдать партию за команду?')
    assert.equal(await teammate.locator('dialog .empty').innerText(),'Игра на обеих досках закончится. Победит другая команда.')
    await click(teammate,'giveup')
    await teammate.locator('dialog .ending').waitFor({timeout:28000})
    await snap(teammate,'result-guest-'+type)
    await host.bringToFront()
    await host.locator('dialog .ending').waitFor({timeout:28000})
    await snap(host,'result-host-'+type)
    for(const tab of players.reverse())await tab.close()
  }
})
