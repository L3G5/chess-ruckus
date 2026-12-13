import { createPosition, fromFen, legalMoves, parseSquare as sq, play, transfer,
  type Move, type Position } from '../chess'
import { Director,type Scene } from '../writers-room'
import { defaults,type Options } from '../../src/game/options'
import { Match } from '../../src/game/match'
import { crossing, crownBack, entryCheck } from '../critic-crossing/fixtures'
import { isDelivery, previousVisit, type Guest } from './deliveries'
import { titles, type Situation } from './stories'

/** Rehearsal blocks that use the same legal moves and actor IDs as play. */
export function situation(key:Situation){
  const o:Options={...defaults(),frequency:'often',language:true,cheeky:key==='rude',players:'local',lineup:'four'}
  let initial:Position[]=[],match:Match,move:Move
  const step=(from:string,to:string):Move=>({from:sq(from),to:sq(to)})
  const set=(fen:string,turn:Move)=>{
    initial=[fromFen(fen,o.variant)]
    move=turn
  }
  const standard=(moves:string[])=>{
    const position=createPosition()
    initial=[position]
    const steps=moves.map(m=>step(m.slice(0,2),m.slice(2)))
    move=steps.pop()!
    match=new Match(o,initial)
    for(const m of steps)match.push(0,m,43)
  }
  // The speaker must really have crossed the board boundary. Recreate the
  // opening, and keep the final landing for the rehearsal itself.
  if(isDelivery(key)&&key!=='deliver'){
    o.variant='bughouse'
    const guest=titles[key][2] as Guest
    const route=key==='crownBack'?crownBack('n',0):
      key.startsWith('entryCheck')?entryCheck(guest,0):crossing(guest,0)
    const n='repeat' in route&&typeof route.repeat==='number'&&previousVisit(key)?route.repeat:route.first
    initial=route.match.initial
    match=new Match(o,initial)
    for(const turn of route.match.turns.slice(0,n))match.push(turn.board,turn.result.move,turn.seed)
    move=route.match.turns[n].result.move
  }
  switch(key){
    case 'castle': case 'shuffle': {
      if(key==='shuffle')o.variant='chess960'
      const board=fromFen('k7/7p/8/8/8/8/8/'+(key==='shuffle'?'6KR w H':'4K2R w K')+' - 0 1',o.variant)
      initial=[board]
      move=legalMoves(board).find(m=>m.castle)!
      break
    }
    case 'pass':set('7k/8/8/3pP3/8/8/8/K7 w - d6 0 1',step('e5','d6'));break
    case 'near':set('7k/8/8/3p4/8/8/4P3/K7 w - - 0 1',step('e2','e4'));break
    case 'rude':case 'mock':set('7k/8/8/8/8/8/3P4/3Q3K w - - 0 1',step('d1','e2'));break
    case 'deliver':{
      o.variant='bughouse'
      const partner=createPosition('bughouse',518,'B')
      const dropped=partner.board[sq('g1')]!
      partner.board[sq('g1')]=null
      initial=[transfer(createPosition('bughouse'),dropped),partner]
      move={from:null,to:sq('f5'),drop:'n',dropId:dropped.id}
      break
    }
    case 'check':set('7k/7p/8/8/8/8/8/R5K1 w - - 0 1',step('a1','a8'));break
    case 'mate':standard(['f2f3','e7e5','g2g4','d8h4']);break
    case 'repetition':standard([...Array(2).fill(['g1f3','g8f6','f3g1','f6g8']).flat()]);break
    case 'draw':set('7k/8/8/8/8/8/8/R5K1 w - - 99 1',step('a1','a5'));break
    case 'promotion':set('7k/P6p/8/8/8/8/8/K7 w - - 0 1',{...step('a7','a8'),promotion:'n'});break
    case 'fork':set('r3k3/8/8/1N6/8/8/8/7K w - - 0 1',step('b5','c7'));break
    case 'race':set('7k/8/P7/8/8/8/8/7K w - - 0 1',step('a6','a7'));break
    case 'reversal':set('7k/7p/8/2N5/8/8/8/K7 w - - 0 1',step('c5','d3'));break
    case 'home':standard(['g1f3','e7e5','f3g1']);break
    case 'twins':set('7k/8/8/3P4/8/8/3P4/7K w - - 0 1',step('d2','d3'));break
    case 'chain':standard(['c2c3','a7a6','d2d4']);break
    case 'mirror':standard(['d2d3','d7d6']);break
    case 'rim':standard(['b1a3']);break
    case 'stable':standard(['g1f3','e7e6','d2d3','g7g6','b1d2']);break
    case 'fianchetto':standard(['g2g3','a7a5','f1g2']);break
    case 'pin':standard(['e2e4','d7d6','f1c4','b8c6','c4b5']);break
    case 'battery':set('7k/8/8/8/8/8/4Q3/1B5K w - - 0 1',step('e2','e4'));break
    case 'connected':set('7k/7p/8/8/8/5KR1/8/R7 w - - 0 1',step('g3','g1'));break
    case 'openFile':set('7k/7p/8/8/8/8/8/R5K1 w - - 0 1',step('a1','d1'));break
    case 'opposition':set('8/7p/8/3k4/8/8/3K4/8 w - - 0 1',step('d2','d3'));break
    case 'early':set('6k1/p7/8/8/8/8/8/1N1Q3K w - - 0 1',step('d1','a4'));break
  }
  match??=new Match(o,initial)
  const before=match.home
  const result=play(before,move!)
  return {o,match,initial,before,result,move:move!}
}

export function choices(key:Situation,o:Options=currentOptions(key)){
  const {match,initial,before,result}=situation(key)
  const cases=new Map<number,{scene:Scene,draws:number[]}>()
  let size=0
  // A draw of zero selects the traditional first script. Keep all earlier
  // casting, stunt and talk rolls fixed as we explore the rest of the pool.
  for(let i=-1;i<96;i++){
    const draws:number[]=[]
    const director=new Director(initial,()=>{
      const roll=draws.length===size-1?(i+.5)/96:key==='near'&&draws.length===1?.8:0
      draws.push(roll)
      return roll
    },o.style)
    // Let every script compete here. couriers.test also checks the exact
    // row forced by a recorded first encounter in the real session.
    const scene=director.afterMove(before,result,match.turns.length+1,o,false,undefined,false,undefined,
      match.last(0)?.result.move,undefined,isDelivery(key)?{key}:undefined)
    size=draws.length
    if(scene?.exchange?.key===key)cases.set(scene.exchange.row,{scene,draws})
  }
  return cases
}
function currentOptions(key:Situation){return situation(key).o}
