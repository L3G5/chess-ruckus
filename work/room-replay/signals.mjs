import assert from 'node:assert/strict'
import {click,lab,log,nav,pause,signal,wait} from '../critic-bughouse-captain/lab.mjs'
import {inspect} from './four.mjs'

await lab('team','w',async({Aw,Bb})=>{
  // Let the B-White computer finish its opening before A opens the library.
  await wait(Bb,'#turn',/Ваш ход/)
  await wait(Aw,'#b-turn',/Ally/)
  await nav(Aw,'library')
  await pause(Aw)
  const position=await Aw.locator('#playhead').inputValue()
  await signal(Bb,'wait')
  assert.equal(await inspect(Aw,'wait',/Partner asks · Wait/),position)
  await click(Aw,'[data-film=locale]')
  assert.equal(await inspect(Aw,'wait-ru',/Просьба напарника · Подожди/),position)
  await Aw.locator('.live-return').focus()
  await signal(Bb,'withdraw')
  await Aw.locator('.live-return').waitFor({state:'hidden'})
  assert.equal(await Aw.locator('.modal-head .close').evaluate(el=>document.activeElement===el),true)
  await signal(Bb,'n')
  assert.equal(await inspect(Aw,'knight-ru',/Просьба напарника · Конь/),position)
  await Bb.context().close()
  assert.equal(await inspect(Aw,'paused-ru',/Пауза/),position)
  await click(Aw,'.live-return')
  await Aw.locator('dialog.room[open]').waitFor()
  log('Room controls available without losing a team signal or closing a replay by force')
},{sizes:[{width:360,height:680},{width:670,height:450}]})
