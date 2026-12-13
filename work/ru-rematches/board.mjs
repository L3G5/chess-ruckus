import assert from 'node:assert/strict'
import {withReel} from '../russian-comedy/preview.mjs'

await withReel('rematches',async({p,url,engine})=>{
  await p.goto(url+'?lang=ru')
  await p.waitForFunction(()=>!!window.game)
  const run=()=>p.evaluate(async()=>{
    const {exercise}=await import('/work/russian-comedy/capture-positions.ts')
    const {pairReadings}=await import('/work/russian-comedy/pairs.ts')
    const {ru}=await import('/src/i18n/index.ts')
    const game=window.game
    if(game.menu.open)game.menu.close()
    Object.defineProperty(game,'paused',{configurable:true,get(){return true}})
    const {match,turn}=exercise('b','r','first')
    const options={...game.options,players:'local',turnBoard:false,style:'court',
      frequency:'normal',slowCaptures:true,sound:false,antics:true,speed:'normal'}
    const readings=pairReadings('br','court')
    const begin=()=>game.begin({...options},new Map(),match.initial)
    function take(decline=false){
      game.director.random=()=>0
      if(decline)game.voice.cooldown=game.time+18000
      game.perform(0,turn.result.move,turn.seed)
      game.time=game.main.finalTime+1
      game.main.tick(game.time)
      game.voice.tick(game.time)
      return game.voice.spoken.map(s=>s.text)
    }
    begin()
    const initial=take()
    game.takeBack()
    const erased=game.voice.spoken.length
    begin()
    const fresh=take()
    game.takeBack()
    game.takeBack(true)
    const restored=game.voice.spoken.map(s=>s.text)
    game.command('replay')
    await new Promise(ready=>requestAnimationFrame(()=>requestAnimationFrame(ready)))
    const replay=document.querySelector('#exchange').textContent
    if(!initial.every(line=>replay.includes(ru(line))))throw Error([replay,...initial.map(ru)].join(' / '))
    game.menu.close()
    game.language()
    begin()
    const skipped=take(true)
    begin()
    const second=take()
    begin()
    game.apply({...options,style:'modern'},new Map())
    game.apply(options,new Map())
    const third=take()
    begin()
    const fourth=take()
    const read=s=>readings.findIndex(line=>s[0]===line.line&&s[1]===line.reply)
    return {first:read(initial),erased,again:read(fresh),restored:read(restored),
      replayed:initial.every(line=>replay.includes(ru(line))),skipped,
      second:read(second),third:read(third),fourth:read(fourth),
      saved:Object.values(localStorage).some(s=>initial.some(t=>s.includes(t)))||
        Object.values(sessionStorage).some(s=>initial.some(t=>s.includes(t)))}
  })
  for(let i=0;i<2;i++){
    if(i){
      await p.goto(url+'?lang=ru')
      await p.waitForFunction(()=>!!window.game)
    }
    const result=await run()
    assert.deepEqual(result,{first:0,erased:0,again:0,restored:0,replayed:true,skipped:[],
      second:1,third:2,fourth:3,saved:false})
    console.log(engine,i?'new document':'first visit','undo, redo, replay, language, silence, recasting and four different exchanges')
  }
})
