import {run,ready,play,summary,setup,desk,phone,tiny,nav,dlg} from './lab.mjs'
import assert from 'node:assert/strict'

await run(async({open})=>{
  const p=await open(null,'ru',phone)
  await setup(p,'local','four')
  const line='e2e4 d7d5 e4d5 d8d5 b1c3 d5g2 f1g2 c8g4 d1g4 b8c6 g2c6 b7c6 g4g7 e7e6 g7h8'.split(' ')
  for(const uci of line)await play(p,uci.slice(0,2),uci.slice(2))
  const scan=async name=>{
    await ready(p)
    await summary(p,name)
    console.log(name,await p.evaluate(()=>['#my-pocket','#them-pocket','#b-reserve'].map(s=>{
      const el=document.querySelector(s), bounds=el.getBoundingClientRect()
      return {s,w:el.clientWidth, full:el.scrollWidth, hidden:[...el.querySelectorAll('.take-token,.pocket-token')].filter(b=>b.getBoundingClientRect().right>bounds.right+1).map(b=>b.getAttribute('aria-label'))}
    })))
  }
  await p.setViewportSize(desk)
  await scan('desktop-summary')
  await p.setViewportSize(phone)
  await p.locator('#partner-expand').tap()
  await scan('phone-summary')
  await p.keyboard.press('b')
  await scan('white-turn')
  await play(p,'e2','e4')
  await scan('black-turn')
  await p.keyboard.press('f')
  await scan('black-turn-flipped')
  await p.setViewportSize(tiny)
  await scan('black-turn-tiny')
  await p.locator('#locale').tap()
  await scan('black-turn-tiny-en')
  await p.locator('[data-drop="5"]').focus()
  await p.keyboard.press('Enter')
  await scan('black-selected-keyboard')
  await play(p,'*','g6')
  await scan('white-turn-tiny-after-drop')
},5475)
