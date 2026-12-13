import {withReel} from '../russian-comedy/preview.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

await withReel('skip',async({engine,p,url,mode,el,view})=>{
  await view(390,844)
  if(mode==='pages')p.setDefaultTimeout(420000)
  await p.goto(url+'?lang=en',{waitUntil:'domcontentloaded'})
  await el('#turn').waitFor()
  p.setDefaultTimeout(60000)
  // Each player starts on the e-pawn. The board stays facing White.
  await p.keyboard.press('n')
  const dialog=p.getByRole('dialog')
  await dialog.getByRole('button',{name:'Same device',exact:true}).click()
  await dialog.getByRole('button',{name:'Start game',exact:true}).click()
  await dialog.waitFor({state:'hidden'})
  const play=async keys=>{
    await el('#board').focus()
    for(const key of keys.split(' '))await p.keyboard.press(key==='choose'?'Enter':'Arrow'+key)
  }
  const turn=side=>p.waitForFunction(s=>document.querySelector('#turn').textContent===s+' to move',side)
  await turn('White')
  await play('choose Up Up choose')
  await turn('Black')
  await play('Left choose Down Down choose')
  await turn('White')
  await play('Up Up choose Left Up choose')
  await el('#skip').waitFor()
  assert.equal((await el('#last').innerText()).trim(),'2. exd5')
  const box=await el('#skip').boundingBox()
  await p.mouse.click(box.x+box.width/2,box.y+box.height/2)
  await turn('Black')
  assert.ok(await el('#skip').isHidden())
  await p.keyboard.press('v')
  await el('#billing').waitFor()
  const title=(await el('#billing').innerText()).trim()
  assert.ok(title.includes('2. exd5'),title)
  await p.keyboard.press('Escape')
  await turn('Black')
  mkdirSync('work/skip/screens',{recursive:true})
  await p.screenshot({path:'work/skip/screens/'+engine+'-'+(mode||'dev')+'-returned.png'})
  console.log(engine,mode||'dev','1. e4 d5 2. exd5, skip, full replay, return to Black')
})
