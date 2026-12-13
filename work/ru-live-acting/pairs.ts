import type { Role } from '../choreography/model'
import type { Context } from './scenes'
import { clubTitles } from '../ru-club/titles'
import { courierTitles } from '../ru-couriers/titles'

const cards={...clubTitles,...courierTitles}
type Card=keyof typeof cards
type Situation=Context|Card
const onCard=(key:Situation):key is Card=>Object.hasOwn(cards,key)

/** Choose test casts for geometric and photographic rehearsals. */
const pairs: Record<Context,readonly [Role | '*', Role]> = {
  castle:['k','r'],shuffle:['k','r'],pass:['p','p'],near:['p','p'],
  mock:['p','q'],rude:['p','q'],deliver:['*','k'],check:['*','k'],
  mate:['*','k'],repetition:['k','k'],draw:['k','k'],promotion:['*','k'],
  fork:['n','k'],race:['p','k'],reversal:['*','k'],home:['*','k'],
}

export function pair(key: Situation, row: number, seed: number): [Role,Role] {
  if(onCard(key)){
    if(key==='deliverAgain')return pair('deliver',row,seed)
    const [,,a,b]=cards[key]
    return [a,b]
  }
  const [a,b] = pairs[key]
  const roles:Role[] = key==='promotion'||key==='home'||key==='reversal' ? ['n','q','r','b'] : ['p','q','r','b','n']
  return [a==='*' ? roles[(seed+row)%roles.length] : a,b]
}
