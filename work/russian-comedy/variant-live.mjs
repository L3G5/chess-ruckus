// node --import tsx work/russian-comedy/variant-live.mjs
import assert from 'node:assert/strict'
import {atLine} from './stories.ts'
import {variantSequence,variantStills,specialPlays} from './variants.ts'
import {withReel} from './preview.mjs'

await withReel('scoresheet',async({p,engine,el,film,click,snap,view,seek,url})=>{
  await p.goto(url+'?lang=ru')
  await p.waitForFunction(()=>window.game)
  await p.evaluate(async()=>{
    const {variantTrial}=await import('/work/russian-comedy/variant-positions.ts')
    const {defaults}=await import('/src/game/options.ts')
    const {kingSquare}=await import('/work/chess/index.ts')
    const {russian,t}=await import('/src/i18n/index.ts')
    window.prepare=(id,dest,style,preferences={})=>{
      if(game.menu.open)game.menu.returnToGame()
      if(!russian())game.language()
      const m=variantTrial(id,dest)
      const photos=new Map()
      game.begin({...defaults(),...m.options,sound:false,style,frequency:'often',...preferences},photos,m.initial)
      game.director.random=()=>0
      for(const turn of m.turns){
        game.perform(turn.board,turn.result.move,turn.seed)
        game.time=Math.max(game.time,game.main.finalTime||0,game.partner?.finalTime||0)+5000
        game.main.tick(game.time)
        game.partner?.tick(game.time)
        game.voice.tick(game.time)
      }
      const last=game.match.turns.at(-1)
      game.match.view=last.board
      game.menu.show('moves')
      const {piece,move,position,san}=last.result
      const partner=move.castle?last.before.board[move.rookFrom]:position.board[kingSquare(position,piece.color)]
      return {actors:[piece,partner].map(p=>[p.id,p.role,p.color,t(game.director.actor(p).name)]),san,n:m.turns.length}
    }
    window.onStage=()=>{
      const lib=game.menu.library
      const {lead,partner}=lib.theatre.cast
      return [lead,partner].map((p,i)=>[p.id,p.role,p.color,t(lib.names[i])])
    }
  })
  const ticket='.history-list [data-part=variant]'
  const slots=[[1170,818],[320,568],[390,844],[720,390],[375,667],[844,390]]
  const prepare=(id,i,prefs={})=>p.evaluate(args=>window.prepare(...args),[id,i%2,['medieval','modern','festival','court'][i%4],prefs])
  for(const [i,[id,scene]] of Array.from(specialPlays).entries()){
    await view(...slots[i%slots.length])
    const {actors,san,n}=await prepare(id,i)
    assert.equal(await el(ticket).count(),1,id)
    assert.equal(await el(ticket).innerText(),scene.title[0])
    assert.equal(await el(ticket).getAttribute('data-replay'),String(n-1))
    if(i<2||id==='postcard-again'||id==='house-rook')await snap(id+'-moves')
    await click(ticket)
    assert.equal(await el('#clip-name').textContent(),scene.title[0])
    assert.match(await el('#billing').textContent(),/По мотивам хода/)
    await seek(atLine(variantSequence(id),variantStills[id]))
    assert.deepEqual(await p.evaluate(()=>window.onStage()),actors,id)
    assert.ok(await el('[data-film=original]').isVisible())
    assert.equal(await el('#script [data-line]').count(),scene.lines.length)
    if(i<2||id==='postcard-again'||id==='house-rook')await snap(id+'-play')
    await film('original')
    assert.ok((await el('#billing').textContent()).includes(san))
    assert.ok((await el('[data-film=variant]').innerText()).includes(scene.title[0]))
    if(i<2||id==='house-rook'||id==='postcard-queen')await snap(id+'-replay')
    await film('variant')
    assert.deepEqual(await p.evaluate(()=>window.onStage()),actors)
    await click('#cinema [data-do=moves]')
    assert.ok(await el(ticket).evaluate(b=>b===document.activeElement),id+' return focus')
    assert.equal(await p.evaluate(()=>game.match.turns.length),n)
    assert.equal(await p.evaluate(()=>game.match.view),id.startsWith('postcard')?i%2:0)
    if(id==='postcard-pawn'||id==='house-king'){
      await click('.history-list button:not([data-part])')
      await film('variant')
      assert.equal(await el('#clip-name').textContent(),scene.title[0])
      await film('locale')
      assert.equal(await el('#clip-name').textContent(),scene.title[1])
      await click('#cinema [data-do=moves]')
      assert.equal(await el(ticket).innerText(),scene.title[1])
    }
    console.log(id,san)
  }
  for(const [i,preferences] of [{frequency:'off'},{antics:false}].entries()){
    await prepare(i?'house-king':'postcard-queen',i,preferences)
    assert.equal(await el(ticket).count(),0)
    // Q@d4+ can still give a silent alarm when conversation is muted.
    // With physical comedy off the extra performance must be absent.
    assert.equal(await el('.history-list button[data-part=reaction]').count(),i?0:1)
    await click('.history-list button[data-replay]:not([data-part])')
    assert.equal(await el('[data-film=variant]').count(),0)
    assert.ok(await el('#clip-name').isVisible())
  }
  console.log(engine,'all 12 actual casts, record and move controls, locale, return focus, both boards and both switches')
})
