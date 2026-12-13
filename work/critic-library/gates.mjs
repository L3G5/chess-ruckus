import assert from 'node:assert/strict'
import {start,go} from './start.mjs'

// A 1px fixture goes through the same file picker and crop dialog as user photos.
const fixture=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')
await start(async p=>{
  const remote=[],uploads=[]
  const local=new URL(p.url()).origin
  p.on('request',r=>{
    const u=new URL(r.url())
    if(u.origin!==local&&u.protocol!=='data:')remote.push(u.origin)
    if(r.method()!=='GET')uploads.push(r.method())
  })
  // Avoid a nearer friend or a continuing story taking priority over the
  // early-stride line. Keep e2 as the same named pawn with its photograph.
  await go(p,{cheeky:true,language:true,frequency:'often'},['4k3/8/8/8/8/8/4P3/4K3 w - - 0 1'])
  await p.keyboard.press('c')
  await p.locator('#photo').setInputFiles({name:'dummy-private-image.png',mimeType:'image/png',buffer:fixture})
  await p.locator('[data-do=crop]').click()
  await p.locator('[data-do=apply]').click()
  assert.deepEqual(await p.evaluate(()=>[...game.photos.keys()]),['A:e2'])
  await p.evaluate(()=>{
    // Select the existing strong early-stride line deterministically.
    const seq=[.01,.01,.995]
    game.director.random=()=>seq.shift()??.99
    game.voice.hide()
    game.voice.cooldown=0
    game.voice.spoken.length=0
    game.director.ply=-1
    game.director.spoke=-Infinity
    game.perform(0,{from:12,to:28},42)
    game.jobs=[]
    game.bots.forEach(b=>b.cancel())
  })
  await p.waitForFunction(()=>!game.main.busy)
  assert.equal(await p.evaluate(()=>game.match.turns[0].remarks[0].language),true)

  const settings=async frequency=>{
    await p.evaluate(()=>game.command('settings'))
    await p.locator('[data-tab=comedy]').click()
    for(const opt of ['language','cheeky','antics'])await p.locator('[name='+opt+']').uncheck()
    await p.locator('[data-field=frequency][data-value='+frequency+']').click()
    await p.locator('[data-do=apply]').click()
  }
  for(const frequency of ['normal','off']){
    await settings(frequency)
    await p.keyboard.press('h')
    await p.locator('[data-tab=banter]').click()
    assert.equal(await p.evaluate(()=>document.querySelector('.remarks').textContent.includes(game.match.turns[0].remarks[0].text)),false)
    await p.locator('[data-tab=moves]').click()
    await p.locator('[data-replay="0"]:not([data-part])').click()
    await p.waitForSelector('#preview')
    const state=await p.evaluate(()=>{
      const l=game.menu.library,turn=game.match.turns[0],id=turn.result.piece.id
      const pgn=game.match.exportMoves()
      return {
        visible:document.querySelector('.patter').checkVisibility(),
        lines:document.querySelector('#exchange').textContent.trim(),
        clips:l.clips.filter(c=>c.flirt||c.id==='rude'),
        hasPhoto:!!l.theatre.stage.actors.get(id).model.photo,
        exported:['base64',game.photos.get(id),'dummy-private',turn.remarks[0].text].some(value=>pgn.includes(value)),
        saved:localStorage.length||sessionStorage.length
      }
    })
    assert.deepEqual(state,{visible:false,lines:'',clips:[],hasPhoto:true,exported:false,saved:0})
    await p.keyboard.press('Escape')
  }

  await p.keyboard.press('l')
  assert.equal(await p.evaluate(()=>game.menu.library.clip.id),'p0')
  await p.keyboard.press('Escape')
  await p.keyboard.press('c')
  await p.locator('[data-do=remove]').click()
  await p.locator('[data-do=apply]').click()
  await p.keyboard.press('h')
  await p.locator('[data-replay="0"]:not([data-part])').click()
  const after=await p.evaluate(()=>{
    const l=game.menu.library,id=game.match.turns[0].result.piece.id
    return {photos:game.photos.size,replay:!!l.theatre.stage.actors.get(id).model.photo,lingering:document.querySelectorAll('img[src^="data:"]').length}
  })
  assert.deepEqual(after,{photos:0,replay:false,lingering:0})
  assert.deepEqual({remote,uploads},{remote:[],uploads:[]})
  console.log('Banter, opt-out replay and dummy photo checks passed')
})
