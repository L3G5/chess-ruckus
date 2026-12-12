import { fromFen, parseSquare as sq, type Variant, type Move } from '../chess'
import { Match } from '../../src/game/match'
import { defaults } from '../../src/game/options'
import type { TrioId } from './trios'

const direct=(text:string):Move=>({from:sq(text.slice(0,2)),to:sq(text.slice(2,4))})
function play(fen:string,moves:(string|Move)[],variant:Variant='standard',second?:string){
  const options={...defaults(),variant,players:'local' as const,style:'medieval' as const}
  const positions=[fromFen(fen+' - 0 1',variant,'A')]
  if(second)positions.push(fromFen(second+' - 0 1',variant,'B'))
  const m=new Match(options,positions)
  for(const move of moves){
    const b=typeof move==='string'&&move.startsWith('B')?1:typeof move!=='string'&&move.drop?1:0
    const step=typeof move==='string'?direct(move.replace('B','')):move
    m.push(b,step,42)
  }
  return m
}

/** Each sketch is associated with a real position or sequence. The
 * performance is an optional retelling from the replay controls. */
export function inspiration(id:TrioId){
  const home='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq'
  const black='r6k/8/8/8/P7/8/8/7K b -'
  switch(id){
    case 'compartment':return play('8/8/8/8/3Pk3/2K5/8/8 w -',['c3c4'])
    case 'textbook':return play('7k/8/8/8/6p1/8/3N4/1K6 w -',['d2f3','g4f3'])
    case 'hide':return play(home,['e2e4'],'chess960')
    case 'hitch':return play('r6k/8/8/8/N7/8/8/7K b -',['a8a4',{from:null,drop:'n',to:sq('g1')}],
      'bughouse','7k/8/8/8/8/8/8/r6K w -')
    case 'witness':return play('5k2/7p/8/8/8/8/1r6/2B4K w -',['c1b2'])
    case 'portrait':return play('7k/8/8/8/r1p4K/8/8/8 b -',['c4c3'])
    case 'promotion':return play('7k/8/8/8/8/8/p7/1R5K b -',[{...direct('a2a1'),promotion:'q'},'b1a1'],
      'bughouse','7k/8/8/8/8/8/8/7K b -')
    case 'pony':return play('7k/P6p/8/8/8/8/8/4K3 w -',[{...direct('a7a8'),promotion:'n'}])
    case 'snooze':return play('4k3/8/8/8/8/8/8/R5KR w H',[{...direct('g1g1'),castle:'king'}],'chess960')
    case 'cough':return play('7k/6p1/8/8/8/8/8/4K3 w -',['e1f1','g7g6','f1e1'])
    case 'shuttle':return play(black,['a8a4',{from:null,drop:'p',to:sq('a4')},'Ba8a4'],
      'bughouse','r6k/8/8/8/8/8/8/7K w -')
    case 'mirror':return play(home,['g1f3','g8f6'],'chess960')
  }
}
