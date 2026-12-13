import {fromFen,type Role} from '../chess'
import {Match} from '../../src/game/match'
import {defaults} from '../../src/game/options'

/** A legal position per pair, including pawn and king captures. Leave both
 * sides an extra pawn to prevent an immediate insufficient material draw. */
export function exercise(role:Role,victim:Role,act:'first'|'encore'|'interlude'='interlude') {
  const ranks=['1k6','7p','8','3'+victim+'4','8','8','P7',role==='k'?'8':'7K']
  const square=role==='r'||role==='q'?19:role==='n'?18:26
  const file=square%8
  ranks[7-(square>>3)]=file+role.toUpperCase()+(7-file)
  const start=fromFen(ranks.join('/')+' w - - 0 1')
  const o=defaults()
  for(let seed=1;seed<200;seed++){
    const match=new Match(o,[start])
    const take=match.legal.find(m=>m.from===square&&m.to===35)
    if(!take)throw Error('Missing legal capture for '+role+victim)
    const turn=match.push(0,take,seed)
    if((turn.interlude?'interlude':turn.encore?'encore':'first')===act)return {match,turn}
  }
  throw Error('Missing '+act+' take for '+role+victim)
}
