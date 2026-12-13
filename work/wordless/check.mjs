import {withReel} from '../russian-comedy/preview.mjs'
import {stage} from '../move-trail/play.mjs'
import {savedKey} from '../../src/library/saved.ts'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'

await withReel('wordless',async({engine,p,url,el,view,film,click,seek})=>{
  const root='work/wordless/screens'
  mkdirSync(root,{recursive:true})
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
    writeText:async value=>{window.copied=value},
  }}))
  const hit=key=>el('[data-film="'+key+'"]')
  const copy=async()=>{
    await p.evaluate(()=>window.copied='')
    await click('#clip-id')
    await p.waitForFunction(()=>window.copied)
    return new URL(await p.evaluate(()=>window.copied))
  }
  const exit=()=>p.keyboard.press('Escape')
  const shot=async name=>{
    await p.waitForTimeout(160)
    await p.screenshot({path:root+'/'+engine+'-'+name+'.png'})
    const overflow=await el('#cinema').evaluate(e=>e.scrollWidth-e.clientWidth)
    assert.ok(overflow<=2,name+' overflow '+overflow)
  }
  const first=async()=>{
    const text=await p.evaluate(key=>localStorage.getItem(key),savedKey)
    assert.doesNotMatch(text,/Nxe5|data:image|Brio|photo|invite|home|board|name|https?:/)
    return JSON.parse(text)[0]
  }
  const silent=async()=>{
    assert.equal(await el('#exchange p').count(),0)
    assert.ok(await el('.patter').isHidden())
    assert.ok(await hit('lines').isHidden())
    assert.ok(await hit('favorite').isEnabled())
  }
  const chapter=()=>p.evaluate(()=>{
    const v=game.menu.library.theatre.sequence
    return {steps:v.serial.steps.map(s=>[s.moment,s.seed]),line:v.beats.at(-1).ru,actor:game.menu.library.names[0]}
  })
  await view(390,844)
  await p.goto(url+'?lang=ru')
  await el('#turn').waitFor()
  const portrait='data:image/png;base64,'+(await el('#opponent .portrait').screenshot()).toString('base64')
  await stage(p)
  await p.evaluate(image=>{
    const who=game.match.turns[4].result.piece.id
    game.apply(game.options,new Map([[who,image]]),true)
    game.voice.restore(game.match.turns)
  },portrait)
  await click('nav [data-do=moves]')
  await click('[data-replay="4"]:not([data-part])')
  await silent()
  await seek(.446)
  await film('favorite')
  assert.match(await el('.film-notice').textContent(),/Без фото и реплик/)
  await shot('photo')
  const ticket=await first()
  assert.equal(ticket.wordless,true)
  assert.equal(ticket.line,undefined)
  const link=await copy()
  assert.equal(link.searchParams.get('wordless'),'1')
  assert.equal(link.searchParams.has('line'),false)
  assert.equal(link.hash,'')
  await p.goto(link.href)
  await el('#watch').waitFor()
  await silent()
  assert.equal(await hit('favorite').getAttribute('aria-pressed'),'true')
  await shot('link')
  await film('watch')
  await p.waitForFunction(()=>window.buffers.some(seconds=>seconds>1))
  await seek(.72)
  await film('saved')
  assert.match(await el('[data-saved]').first().textContent(),/Без реплик/)
  await click('[data-saved="0"]')
  await silent()
  await shot('saved')
  await film('locale')
  await film('with-lines')
  assert.ok(await el('#exchange p').count()>0)
  assert.equal(await hit('favorite').getAttribute('aria-pressed'),'false')
  assert.equal((await copy()).searchParams.has('wordless'),false)
  await shot('lines')
  await exit()
  for(const mode of ['jumps','early']){
    await stage(p,mode)
    await click('nav [data-do=moves]')
    const chapters=el('[data-part=serial]')
    await chapters.first().click()
    assert.ok(await hit('studio').isHidden())
    assert.ok(await hit('favorite').isDisabled())
    assert.equal((await chapter()).steps.length,1)
    await shot(mode+'-unfinished')
    await film('last-chapter')
    const seen=await chapter()
    assert.equal(seen.steps.length,mode==='jumps'?3:2)
    await shot(mode+'-finished')
    await film('studio')
    const out=await chapter()
    assert.equal(out.steps.length,3)
    assert.deepEqual(out.steps.at(-1),seen.steps.at(-1))
    assert.equal(out.line,seen.line)
    assert.equal(out.actor,seen.actor)
    const share=await copy()
    assert.equal(share.searchParams.get('clip'),'s-elastic')
    assert.match(share.searchParams.get('cast'),/^\d{2}$/)
    assert.equal(share.searchParams.get('line'),mode==='jumps'?'0':'2')
    await film('favorite')
    assert.equal((await first()).id,'s-elastic')
    await shot(mode+'-studio')
    await film('studio-back')
    assert.deepEqual(await chapter(),seen)
    await p.goto(share.href)
    await el('#watch').waitFor()
    assert.deepEqual(await chapter(),out)
    await exit()
  }
  console.log(engine,'photo privacy, wordless save, audio, reload, dialogue alternate and both story endings passed')
})
