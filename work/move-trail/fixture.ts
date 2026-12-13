import {Match,type Turn} from '../../src/game/match'
import {defaults} from '../../src/game/options'
import {record} from '../../src/game/remarks'
import {parseSquare} from '../chess'
import {Director} from '../writers-room'
import {dialogue,type Cue,type Moment} from '../russian-comedy/serials'

// Replay the moves from the phone playtest. Pin only the three spoken
// chapters so the exercise continues to work as the writing pool grows.
export function jumps(early=false){
  const options={...defaults(),players:'local' as const,turnBoard:false}
  const match=new Match(options)
  const cast=new Director(match.initial)
  const line=early?'g1f3 e7e5 f3e5 d7d6 e5f7 e8f7':
    'e2e4 e7e5 g1f3 g8f6 f3e5 d7d6 e5f3 f6e4 d1e2 d8e7 d2d3 e4f6 e2e7 f8e7 f3g5 h7h6 g5f3 c8d7'
  const cues:Cue[]=[]
  const speech=(turn:Turn,moment:Moment)=>{
    cues.push({moment,seed:turn.seed})
    const actor=moment==='taken'?turn.result.captured!:turn.result.piece
    const square=turn.result.move.to
    const line=dialogue('elastic',moment)!
    turn.scene={serial:{actor,id:'elastic',steps:[...cues]},lines:[{speaker:actor,square,text:line[1]}]}
    turn.remarks=record(turn.scene,match.turns.length,p=>cast.actor(p))
  }
  for(const [i,s] of line.split(' ').entries()){
    const move=match.legal.find(m=>m.from===parseSquare(s.slice(0,2))&&m.to===parseSquare(s.slice(2)))
    if(!move)throw Error('Invalid move '+s)
    const turn=match.push(0,move,1248+i*73)
    if(early){
      if(i===0)speech(turn,'setup')
      if(i===5)speech(turn,'taken')
    }else if(i===2||i===6||i===16)speech(turn,i===2?'setup':i===6?'middle':'move')
  }
  return {match,options}
}

export function tandem(){
  const options={...defaults(),players:'local' as const,lineup:'four' as const,variant:'bughouse' as const,turnBoard:false}
  const match=new Match(options)
  for(const [board,from,to] of [[0,12,28],[1,11,27],[1,52,36],[0,51,35],[0,28,35],[1,27,36]] as const)
    match.push(board,{from,to},627+match.turns.length)
  return {match,options}
}
