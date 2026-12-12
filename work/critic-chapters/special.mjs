import assert from 'node:assert/strict'
import {test,snap} from './launch.mjs'
await test('special',async(p,out)=>{
  await p.evaluate(()=>{
    window.path=(fen,steps,id,settings={})=>{
      const start=fromFen(fen+' w - - 0 1')
      const options={...defaults(),players:'local',frequency:'often',sound:false,...settings}
      game.begin(options,new Map(),[start])
      game.openingAt=0
      const moves=steps.map(s=>({from:parseSquare(s.slice(0,2)),to:parseSquare(s.slice(2,4)),...(s.length>4?{promotion:s[4]}:{})}))
      const trial=new Match(options,[start])
      const turn=trial.push(0,moves[0],0)
      while(turn.seed<2000&&proposeChapter(trial.turns,turn,options)?.id!==id)turn.seed++
      if(turn.seed===2000)throw Error('setup failed')
      const actor=turn.result.piece.id
      game.director.random=()=>0
      Object.assign(window,{actor,moves,seeds:moves.map((_,i)=>i?131*i:turn.seed)})
      window.positions=[]
      window.next=i=>{
        if(i)finishLine()
        const row=step(i)
        const piece=game.main.stage.actors.get(actor)?.model.piece
        positions.push({...row,actor,piece,pose:!!game.main.solo,caption:document.querySelector('#bubble').innerText})
      }
    }
    window.promotion=()=>path('7k/2p5/8/P7/8/8/8/4K3',['a5a6','c7c6','a6a7','c6c5','a7a8q','h8h7','a8a6'],'crumbs')
    window.pass=()=>path('7k/3p4/8/8/4P3/8/8/4K3',['e4e5','d7d5','e5d6'],'salt',{antics:false})
    window.early=()=>path('7k/r1p5/8/8/8/8/P7/4K3',['a2a3','a7a3'],'iron',{slowCaptures:false})
  })
  out.promotion=await p.evaluate(()=>{
    promotion()
    for(let i=0;i<moves.length;i++)next(i)
    const after=positions.slice()
    for(let i=0;i<3;i++)game.command('undo')
    const revert=game.main.stage.actors.get(actor)?.model.piece
    for(let i=0;i<3;i++)game.command('redo')
    const back=game.main.stage.actors.get(actor)?.model.piece
    const chapterCount=game.match.turns.filter(t=>recordedStory(t,game.options)).length
    return {after,revert,back,chapterCount}
  })
  await p.evaluate(()=>game.menu.show('moves'))
  await p.locator('[data-tab=banter]').click()
  await p.locator('[data-part=serial]').last().click()
  out.promotion.replay=await p.evaluate(()=>({actor:game.menu.library.theatre.cast.lead,steps:game.menu.library.theatre.sequence?.serial?.steps.length}))
  await p.keyboard.press('Escape')
  out.pass=await p.evaluate(()=>{
    pass()
    for(let i=0;i<moves.length;i++)next(i)
    return positions
  })
  out.early=await p.evaluate(()=>{
    early()
    for(let i=0;i<moves.length;i++)next(i)
    const before=positions.slice()
    const o=game.options
    const archive=()=>game.voice.archive.map(r=>r.piece.id)
    const variants=[]
    const save=()=>variants.push({frequency:game.options.frequency,style:game.options.style,archive:archive(),moments:game.match.turns.flatMap(t=>recordedStory(t,game.options)?.steps.at(-1)?.moment??[])})
    save()
    game.apply({...o,frequency:'off'},game.photos)
    save()
    game.apply({...o,frequency:'rare',style:'modern'},game.photos)
    save()
    return {before,variants}
  })
  await p.evaluate(()=>game.menu.show('moves'))
  await p.locator('[data-tab=banter]').click()
  await p.locator('[data-part=serial]').last().click()
  await p.locator('[data-film=script]').click()
  out.early.replay=await p.evaluate(()=>({actor:game.menu.library.theatre.cast.lead,steps:game.menu.library.theatre.sequence?.serial?.steps.length,script:document.querySelector('#script').innerText,disabled:document.querySelector('#clip-id').disabled}))
  await snap(p,'early')
  const {promotion,pass,early}=out
  assert.deepEqual(promotion.after.flatMap(s=>s.accepted??[]),['setup','middle'])
  assert.equal(promotion.revert.role,'p')
  assert.equal(promotion.back.role,'q')
  assert.equal(promotion.revert.id,promotion.back.id)
  assert.equal(promotion.replay.steps,2)
  assert.deepEqual(promotion.replay.actor,promotion.revert)
  assert.deepEqual(pass.flatMap(s=>s.accepted??[]),['setup','take'])
  assert.equal(pass.at(-1).san,'exd6')
  assert.deepEqual(early.before.map(s=>s.accepted),['setup','taken'])
  assert.equal(early.before.at(-1).piece,undefined)
  assert.equal(early.before.at(-1).pose,false)
  assert.ok(early.before.at(-1).caption)
  assert.deepEqual(early.variants.map(v=>v.archive.length),[2,0,2])
  assert.deepEqual(early.variants.map(v=>v.moments.length),[2,0,2])
  assert.equal(early.replay.steps,2)
  assert.equal(early.replay.disabled,true)
  assert.deepEqual(out.faults,[])
})
