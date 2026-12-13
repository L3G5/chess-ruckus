// Play the same recordings under alternate staging and compare the two casts.
import {visit,setup,play,screenshot,state,seek,save} from './lab.mjs'
import assert from 'node:assert/strict'
const prefix='source'
await visit(async({open,issues})=>{
  const p=await open('ru','phone')
  const results=[]
  const audit=async(name,view)=>{
    const placed=await p.evaluate(()=>{
      const theatre=game.menu.library.theatre
      return {at:document.querySelector('#playhead').value,
        role:theatre.stage.actors.get(theatre.cast.lead.id).model.piece.role,
        photo:theatre.photos.has(theatre.cast.lead.id),
        history:game.match.turns.map(t=>t.result.san)}
    })
    const seen=view??(await state(p))
    results.push({name,...placed,...seen})
    save(prefix,{results,issues})
    await screenshot(p,prefix+'-'+name)
    console.log(name,placed.at,placed.role,placed.photo,seen.billing,seen.controls.recorded)
    assert.equal(placed.photo,true)
    return placed
  }
  const moves=['b2b4','a7a5','b4a5','h7h6','a5a6','h6h5','a6b7','h5h4']
  await setup(p,{opening:moves,photo:['A:b2','A:a8'],seed:18498})
  await play(p,'b7a8n')
  await p.locator('#last').tap()
  await seek(p,924)
  const first=await audit('initial')
  for(const target of ['q','r','b','n']){
    await p.locator('[data-film=compare]').tap()
    const next=await audit('to-'+target)
    assert.equal(next.role,target)
    const seen=results.at(-1)
    assert.equal(seen.cast.lead.id,'A:b2')
    assert.equal(seen.cast.partner.id,'A:a8')
    assert.equal(seen.places.to,56)
    assert.ok(seen.billing.includes('bxa8='+target.toUpperCase()),seen.billing)
    assert.equal(next.at,first.at)
    assert.deepEqual(next.history,first.history)
  }
  await p.locator('[data-film=vary]').tap()
  await seek(p,924)
  await audit('retake')
  await p.locator('[data-film=recorded]').tap()
  await audit('return')
  await p.keyboard.press('Escape')
  if(await p.locator('#modal[open]').count())await p.keyboard.press('Escape')
  await setup(p,{variant:'bughouse',opening:['e2e4','d7d5','e4d5',[1,'e2e4']],photo:['A:d7']})
  await p.locator('#switch-board').tap()
  await p.waitForFunction(()=>game.match.view===1)
  await play(p,'0@e5')
  await p.locator('#last').tap()
  await seek(p,390)
  await audit('drop')
  await p.locator('[data-film=vary]').tap()
  await seek(p,390)
  await audit('drop-retake')
  await p.locator('[data-film=recorded]').tap()
  await audit('drop-return')
  for(const result of results.slice(-3)){
    assert.equal(result.places.to,36)
    assert.equal(result.cast.lead.id,'A:d7')
    assert.equal(result.cast.lead.color,'b')
  }
  // Include a capture whose victim is not on the destination, and a
  // queenside swap that would otherwise change sides in a studio take.
  const pairs={
    longSwap:{variant:'chess960',index:74,m:'d1c1',photo:['A:d1','A:c1']},
    classicBlack:{opening:['g1f3','e7e6','a2a3','g8f6','b2b3','f8c5','b3b4'],m:'e8g8',photo:['A:e8','A:h8']},
    stillKing:{variant:'chess960',index:96,opening:['f1g3','f8g6'],m:'g1h1',photo:['A:g1','A:h1']},
    stillRook:{variant:'chess960',index:291,opening:['g1f3','b7b5'],m:'e1f1',photo:['A:e1','A:f1']},
    passant:{opening:['e2e4','g8f6','e4e5','d7d5'],m:'e5d6',photo:['A:e2','A:d7']},
  }
  for(const [name,conf] of Object.entries(pairs)){
    await p.keyboard.press('Escape')
    if(await p.locator('#modal[open]').count())await p.keyboard.press('Escape')
    await setup(p,{...conf,seed:18498})
    await play(p,conf.m)
    await p.locator('#last').tap()
    for(const [which,action] of [['first'],['again','vary'],['back','recorded']]){
      if(action)await p.locator('[data-film='+action+']').tap()
      await seek(p,465)
      await audit(name+'-'+which)
    }
    const [initial,again,back]=results.slice(-3)
    assert.deepEqual([initial.cast.lead.id,initial.cast.partner.id],conf.photo)
    for(const r of [again,back]){
      assert.deepEqual(r.cast,initial.cast)
      assert.deepEqual(r.history,initial.history)
      for(const key of ['from','to','other','otherTo'])assert.equal(r.places[key],initial.places[key])
    }
    assert.equal(back.seed,initial.seed)
  }
  assert.deepEqual(issues,[])
})
