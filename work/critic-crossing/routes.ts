import { Match } from '../../src/game/match'
import { parseSquare as sq, squareName } from '../chess'
import { crossing, crowdedPocket, crownBack, entryCheck, retryCrossing } from './fixtures'

/** Get a black guest for every route by reflecting ranks. White plays one
 * waiting move on each board so Black can start the reflected sequence.
 * Leave c4 clear for the opening bishop and c3 clear for the promotion line. */
export function inBlack(original: Match) {
  const mirrored = new Match({...original.options, side:'b'})
  const promotion = original.turns.some(t => t.result.move.promotion)
  for (const board of [0,1] as const) {
    const to = board === original.view || promotion ? 'c4' : 'c3'
    mirrored.push(board, {from:sq('c2'), to:sq(to)}, board)
  }
  for (const {board, result:{move}, seed} of original.turns) {
    const {from, to, drop, promotion, dropId} = move
    mirrored.push(board, {
      from:from === null ? null : from ^ 56, to:to ^ 56, drop, promotion,
      dropId:dropId && dropId.slice(0, 2) + squareName(sq(dropId.slice(2)) ^ 56),
    }, seed)
  }
  return mirrored
}

export function* routes() {
  for (const target of [0, 1] as const) {
    yield crowdedPocket(target).match
    for (const role of ['p', 'n', 'b', 'r', 'q'] as const) {
      yield crossing(role, target).match
      yield retryCrossing(role, target).match
      yield entryCheck(role, target).match
      if (role !== 'p') yield crownBack(role, target).match
    }
  }
}
