// Isolate a shot from the recorded game in a Playwright page on the Vite
// development server. Use a fresh context with the desired viewport and locale.
import {turns as baseline} from './baseline.mjs'

/** Rebuild the position immediately before a zero-based ply. Pass turns.length
 * to inspect the complete game record. The preceding plies do not animate. */
export async function prepare(page,index,patch={},turns=baseline) {
  if(!Number.isInteger(index)||index<0||index>turns.length)throw RangeError('Invalid ply index')
  await page.waitForFunction(()=>!!window.game)
  await page.evaluate(({index,patch,turns})=>{
    const {game}=window
    game.begin({...game.options,...patch},new Map())
    game.openingAt=0
    game.voice.hide()
    for(const t of turns.slice(0,index)){
      const item=game.match.push(0,t.move,t.seed)
      if(item.result.san!==t.san)throw Error(`Expected ${t.san}, played ${item.result.san}`)
      item.scene=t.scene
      item.routine=t.routine
      item.reaction=t.reaction
      item.remarks=t.scene?.lines.map(({speaker,text})=>({
        name:game.director.actor(speaker).name,text,piece:speaker,
        move:game.match.turns.length,language:false,cheeky:false
      }))??[]
    }
    game.voice.restore(game.match.turns)
    game.main.clear(game.match.home,game.options,game.photos)
    game.repaint()
  },{index,patch,turns})
  await page.waitForFunction(()=>!window.game.main.dirty)
}

/** Replay the recorded scene draw for this ply only. The CPU and the
 * director choose any later replies normally. Returns as the motion starts. */
export async function playOne(page,index,turns=baseline) {
  if(!Number.isInteger(index)||!turns[index])throw RangeError('Invalid ply index')
  return page.evaluate(t=>{
    const {game}=window
    const original=game.director.afterMove
    game.director.afterMove=()=>t.scene
    try{game.perform(0,t.move,t.seed)}
    finally{game.director.afterMove=original}
    const action=game.main.motion
    if(!action||action.turn.result.san!==t.san)throw Error(`Could not start ${t.san}`)
    return {
      san:action.turn.result.san,start:Math.round(game.time),
      duration:action.duration,dialogue:action.dialogue
    }
  },turns[index])
}
