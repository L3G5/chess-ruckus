import {test,state,menu,choose,move,set} from './base.mjs'
await test('undo',async({open,record})=>{
  const p=await open('local')
  await p.keyboard.press('n')
  await set(p,'players','local')
  await choose(p,'apply')
  for(const uci of ['f2f3','e7e5','g2g4','d8h4'])await move(p,uci)
  await p.locator('#modal.result[open]').waitFor()
  await choose(p,'finale')
  await p.keyboard.press('Escape')
  await choose(p,'moves')
  await p.evaluate(()=>{
    window.steps=[]
    for(const action of ['takeBack','command']){
      const base=game[action].bind(game)
      game[action]=(...args)=>{
        window.steps.push([action,...args,game.match.turns.length])
        return base(...args)
      }
    }
  })
  await choose(p,'undo')
  record('undo',await state(p))
  await p.keyboard.press('y')
  record('redo',await state(p))
  record('steps',await p.evaluate(()=>window.steps))
})
