// Isolate one observed move for inspecting a specific composition. This is
// separate from the original uninterrupted sessions in inspect.mjs.
import {turns as original} from './baseline.mjs'
export async function prepare(page,index,patch={},turns=original) {
  await page.evaluate(({index,patch,turns})=>{
    game.begin({...game.options,...patch},new Map())
    game.openingAt=0
    game.voice.hide()
    for (const t of turns.slice(0,index)){
      const item=game.match.push(0,t.move,t.seed)
      if(item.result.san!==t.san)throw Error(t.san+' vs '+item.result.san)
      item.scene=t.scene
      item.routine=t.routine
      item.reaction=t.reaction
      item.remarks=t.scene?.lines.map(l=>({name:game.director.actor(l.speaker).name,text:l.text,piece:l.speaker,move:game.match.turns.length,language:false,cheeky:false}))||[]
    }
    game.voice.restore(game.match.turns)
    game.main.clear(game.match.home,game.options,game.photos)
    game.repaint()
  },{index,patch,turns})
  await page.waitForFunction(()=>!game.main.dirty)
}
export async function playOne(page,index,turns=original) {
  return await page.evaluate(t=>{
    const original=game.director.afterMove
    game.director.afterMove=()=>t.scene
    try{game.perform(0,t.move,t.seed)}
    finally{game.director.afterMove=original}
    const action=game.main.motion
    return {san:action.turn.result.san,start:Math.round(game.time),duration:action.duration,dialogue:action.dialogue}
  },turns[index])
}
