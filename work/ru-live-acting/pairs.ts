import type { Role } from '../choreography/model'
import type { Context } from './scenes'

/** Choose test casts for geometric and photographic rehearsals. */
const pairs: Record<Context,readonly [Role | '*', Role]> = {
  castle:['k','r'],shuffle:['k','r'],pass:['p','p'],near:['p','p'],
  mock:['p','q'],rude:['p','q'],deliver:['*','k'],check:['*','k'],
  mate:['*','k'],repetition:['k','k'],draw:['k','k'],promotion:['*','k'],
  fork:['n','k'],race:['p','k'],reversal:['*','k'],home:['*','k'],
}

export function pair(key: Context, row: number, seed: number): [Role,Role] {
  const [a,b] = pairs[key]
  const roles:Role[] = key==='promotion'||key==='home'||key==='reversal' ? ['n','q','r','b'] : ['p','q','r','b','n']
  return [a==='*' ? roles[(seed+row)%roles.length] : a,b]
}
