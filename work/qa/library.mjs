import {launch,go} from '../critic-play/lab.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('work/qa/screens',{recursive:true})
const sweep=process.argv.includes('sweep')
const large=process.argv.includes('--large')
const cases=process.argv.slice(2).filter(s=>s!=='sweep'&&s!=='--large')
await launch(async p=>{
  await go(p,{speed:'normal',sound:true,cheeky:false,frequency:'normal'})
  const button=label=>p.getByRole('button',{name:label,exact:true}).last()
  await button('Move library').click()
  const seedtime=await p.evaluate(()=>game.time)
  await button('Captures').click()
  await button('Knight').click()
  await p.locator('[data-clip=nxq]').click()
  assert.equal(await p.locator('#clip-name').textContent(),'Royal carriage')
  await p.locator('#play-rate').selectOption('.5')
  await button('Loop').click()
  assert.equal(await button('Loop').getAttribute('aria-pressed'),'true')
  await button('Replay').click()
  await p.waitForFunction(()=>Number(document.getElementById('playhead').value)>30)
  await button('Pause animation').click()
  assert.deepEqual(await p.evaluate(()=>[game.time,game.match.turns.length,game.menu.library.playing,game.menu.library.rate]),[seedtime,0,false,.5])
  await p.locator('#playhead').focus()
  await p.keyboard.press('End')
  assert.equal(await p.locator('#playhead').inputValue(),'1000')
  await button('Previous animation').click()
  assert.equal(await p.locator('#clip-name').textContent(),'Last orders')
  await button('Next animation').click()
  await p.locator('#try-style').selectOption('medieval')
  await button('Another take').click()
  const canvas=p.locator('#preview')
  const box=await canvas.boundingBox()
  await p.mouse.move(box.x+box.width*.4,box.y+box.height*.5)
  await p.mouse.down()
  await p.mouse.move(box.x+box.width*.6,box.y+box.height*.4)
  await p.mouse.up()
  await button('Reset preview camera').click()
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('dialog').isVisible(),false)
  assert.equal(await p.evaluate(()=>game.options.style),'court')
  await go(p,{speed:'reduced',sound:false,cheeky:true,frequency:'often'})
  await button('Move library').click()
  const clips=await p.evaluate(()=>game.menu.library.clips)
  console.log('Controls, modal pause, game isolation and set switch passed. Clips',clips.length)
  assert.equal(clips.length,373)
  if(large)await button('Enlarge preview').click()
  if(sweep){
    const errors=await p.evaluate(()=>{
      const lib=game.menu.library
      const issues=[]
      for (const clip of lib.clips){
        lib.load(clip,undefined,11)
        lib.seek(.53)
        if(!lib.theatre.stage.actors.size||!lib.theatre.stage.renderer.info.render.calls||lib.theatre.stage.renderer.getContext().getError()) issues.push(clip.id)
      }
      return issues
    })
    console.log('All '+clips.length+' clips rendered, errors',errors)
    assert.deepEqual(errors,[])
  }
  for(const arg of cases){
    const [key,style='court',tick='50',width='1280',height='800',seed='42']=arg.split(':')
    await p.setViewportSize({width:+width,height:+height})
    const report=await p.evaluate(({key,style,tick,seed})=>{
      const l=game.menu.library
      const clip=l.clips.find(c=>c.id===key||c.name===key.replaceAll('_',' '))
      if(!clip) throw Error('Missing clip '+key)
      l.style=style
      document.querySelector('#try-style').value=style
      l.load(clip,undefined,Number(seed))
      l.seek(Number(tick)/100)
      const tab=document.querySelector('[data-reel][aria-pressed=true]')
      if(tab?.dataset.reel!==clip.group)throw Error('Wrong tab for '+key)
      return {name:clip.name,feedback:document.querySelector('.patter').innerText,info:l.theatre.stage.renderer.info.render}
    },{key,style,tick,seed})
    console.log(key,report)
    await p.waitForTimeout(310)
    await p.screenshot({path:'work/qa/screens/'+(large?'enlarged-':'library-')+arg.replaceAll(':','-')+'.png'})
  }
  if(large)await button('Show animation list').click()
  await p.keyboard.press('Escape')
  await go(p,{speed:'reduced',frequency:'off'})
  await p.evaluate(()=>game.play(0,game.match.legal.find(m=>rules.play(game.match.home,m).san==='e4')))
  await p.waitForFunction(()=>game.match.turns.length===2&&!game.main.busy)
  await button('Moves').click()
  await button('Replay e4').click()
  assert.ok((await p.locator('#billing').textContent()).includes('Game replay · 1. e4'))
  assert.equal(await p.evaluate(()=>game.menu.library.seed===game.match.turns[0].seed),true)
  await button('Moves').click()
  await p.locator('.history-list').waitFor()
  console.log('e4 replay and return to moves verified.')
})
