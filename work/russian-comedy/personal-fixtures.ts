import { parseSquare as sq, type Move } from '../chess'
import { Director } from '../writers-room'
import { Match } from '../../src/game/match'
import { defaults, type Options } from '../../src/game/options'
import { record } from '../../src/game/remarks'
import { proposeChapter } from '../../src/game/serial'
import { proposePersonal } from '../../src/game/personal'

export const step=(a:string):Move=>({from:sq(a.slice(0,2)),to:sq(a.slice(2,4))})
export const moves=['a2a3','b7b6','h2h3','h7h6','a3a4']
export const chances=[.2,.995,.995,.995,.2]
export const seedList=[37,17,26,35,21]

export function example(overrides:Partial<Options>={},accept=true){
  const opts:Options={...defaults(),players:'local',variant:'standard',frequency:'normal',...overrides}
  const match=new Match(opts)
  let chance=0
  const board=opts.variant==='bughouse'?1:0
  const director=new Director(match.initial,()=>chance,opts.style)
  for(const [i,m] of moves.entries()){
    chance=chances[i]
    const previous=match.last(board)?.result.move
    const turn=match.push(board,step(m),seedList[i])
    const actor=director.actor.bind(director)
    const chapter=proposeChapter(match.turns,turn,opts)
    const part=proposePersonal(match.turns,turn,opts,opts.style,actor)
    turn.scene=director.afterMove(turn.before,turn.result,i+1,opts,false,undefined,false,chapter,previous,part)
    if(turn.scene&&(i!==0||accept))turn.remarks=record(turn.scene,i+1,actor)
  }
  return {opts,match,director}
}
