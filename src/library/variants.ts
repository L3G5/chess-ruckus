import type { VariantId } from '../../work/russian-comedy/variants'
import type { Move, Role } from '../../work/chess'
import type { Turn } from '../game/match'
import type { Options } from '../game/options'

const mail:Partial<Record<Role,VariantId>>={
  p:'postcard-pawn',n:'postcard-knight',b:'postcard-bishop',r:'postcard-rook',q:'postcard-queen',
}

// Use actual endpoints, including stationary partners and both back ranks.
// One shared square makes a crossing. Two make a literal swap of bedrooms.
export function houseMove({from,to,rookFrom,rookTo}:Move):VariantId{
  if(from===null||rookFrom===undefined||rookTo===undefined)throw Error('Expected castling endpoints')
  if(from===to)return 'house-king'
  if(rookFrom===rookTo)return 'house-rook'
  if(to===rookFrom&&from===rookTo)return 'house-swap'
  if(to===rookFrom||from===rookTo)return 'house-across'
  if(Math.max(Math.abs(from-to),Math.abs(rookFrom-rookTo))>=4)return 'house-long'
  return 'house-standard'
}

/** A sketch the players may open from their scoresheet or the replay of
 * the move. These are separate from anything said on the clock. */
export function variantStory(turns:readonly Turn[],turn:Turn,options:Pick<Options,'frequency'|'antics'>):VariantId|undefined {
  if(!options.antics||options.frequency==='off')return
  const {piece,move}=turn.result
  if(move.castle&&turn.before.variant==='chess960')return houseMove(move)
  if(move.drop&&turn.before.variant==='bughouse'){
    if(move.drop==='p'){
      // Look up this individual pawn's latest trip at the time it landed.
      // Earlier promotions and captures in the future do not count.
      for(let i=turns.indexOf(turn)-1;i>=0;i--){
        const capture=turns[i].result.captured
        if(capture?.id!==piece.id)continue
        if(capture.promoted)return 'postcard-again'
        break
      }
    }
    return mail[move.drop]
  }
}
