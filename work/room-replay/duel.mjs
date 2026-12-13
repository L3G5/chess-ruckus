import assert from 'node:assert/strict'
import {act,click,lab,last,log,move,nav,pause,save,wait} from '../critic-bughouse-captain/lab.mjs'
import {inspect} from './four.mjs'

const variant=process.argv[2]==='chess960'?'chess960':'standard'
await lab(variant,'w',async({Aw,Ab,ps})=>{
  await move(Aw,'e2','e4','e4')
  await last(Ab,'e4')
  await click(Aw,'#last')
  await pause(Aw)
  const mark=await Aw.locator('#playhead').inputValue()
  assert.equal(await Aw.locator('.live-return').isVisible(),false)
  await move(Ab,'d7','d5','d5')
  assert.equal(await inspect(Aw,variant+'-move',/d5 · Your move/),mark)
  await click(Aw,'[data-film=locale]')
  assert.equal(await inspect(Aw,variant+'-ru',/d5 · Ваш ход/),mark)
  await Aw.locator('.live-return').focus()
  await Aw.keyboard.press('Enter')
  await last(Aw,'d5')
  await move(Aw,'e4','d5','exd5')
  await last(Ab,'exd5')
  await nav(Ab,'library')
  await pause(Ab)
  await nav(Aw,'resign')
  await act(Aw,'giveup')
  await inspect(Ab,variant+'-result',/Вы победили!/)
  await click(Ab,'.live-return')
  const files=await Promise.all(ps.map(async p=>{
    await p.locator('dialog.result[open]').waitFor()
    await act(p,'moves')
    return save(p)
  }))
  assert.equal(new Set(files).size,1)
  assert.match(files[0],/exd5 0-1/)
  log(variant,'paused replay, keyboard return, result and shared score')
},{firefox:!!process.env.TRY_FIREFOX,sizes:[{width:360,height:650},{width:741,height:440}]})
