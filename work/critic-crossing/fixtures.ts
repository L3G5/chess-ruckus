import { parseSquare, type Role } from '../chess'
import { Match, otherBoard, type BoardId } from '../../src/game/match'

type Traveller = Exclude<Role, 'k'>
type Promotion = Exclude<Traveller, 'p'>

// White's original actor is taken on Black's second move. No other
// capture, promotion or check is needed for any of these five openings.
const openings = {
  p: ['e2', 'e2e4 g8f6 d2d4 f6e4'],
  n: ['g1', 'g1f3 e7e5 f3d4 e5d4'],
  b: ['f1', 'e2e4 d7d5 f1c4 d5c4'],
  r: ['a1', 'a2a4 e7e5 a1a3 f8a3'],
  q: ['d1', 'e2e4 g8f6 d1h5 f6h5'],
} as const

function stage(target: BoardId, origin: string) {
  const source = otherBoard(target)
  const match = new Match({
    variant: 'bughouse', players: 'local', lineup: 'four',
    side: 'w', seatBoard: target, index: 518, level: 'intermediate',
  })
  const id = match.initial[source].board[parseSquare(origin)]!.id
  const kingId = match.initial[target].board[parseSquare('e1')]!.id

  // Return a zero-based index into match.turns, including the other board.
  function line(board: BoardId, text: string) {
    for (const step of text.split(' ')) {
      const from = parseSquare(step.slice(0, 2))
      const to = parseSquare(step.slice(2, 4))
      const promotion = step[4] as Promotion | undefined
      match.push(board, { from, to, promotion }, 100 + match.turns.length)
    }
    return match.turns.length - 1
  }
  function drop(board: BoardId, role: Traveller, square: string) {
    match.push(board, { from: null, to: parseSquare(square), drop: role, dropId: id }, 100 + match.turns.length)
    return match.turns.length - 1
  }
  return { match, source, id, kingId, line, drop }
}

function visits(role: Traveller, target: BoardId) {
  const [origin, opening] = openings[role]
  const { match, source, id, kingId, line, drop } = stage(target, origin)
  line(source, opening)
  const first = drop(target, role, 'e6')
  line(target, 'd7e6')
  const middle = drop(source, role, 'b6')
  line(source, 'a7b6')
  line(target, 'e2e4 b8c6 d2d4 g8f6 b1c3 g7g6')
  return { match, id, kingId, first, middle, source, line, drop }
}

/** Three drops of the same white actor. The first and third are visits to
 * the target's white king, eight plies apart on that board. */
export function crossing(role: Traveller, target: BoardId = 1) {
  const { match, id, kingId, first, middle, drop } = visits(role, target)
  const repeat = drop(target, role, 'd2')
  return { match, id, kingId, first, middle, repeat }
}

/** A fifth drop gives the same pair another chance at a reply lost to
 * the speech cooldown. All three visits to the target are non-checks. */
export function retryCrossing(role: Traveller = 'p', target: BoardId = 1) {
  const { match, id, kingId, first, middle, source, line, drop } = visits(role, target)
  const repeat = drop(target, role, 'a6')
  line(target, 'b7a6')
  drop(source, role, 'g6')
  line(source, 'h7g6')
  line(target, 'h2h3 f8g7 a2a3 e8g8 g1f3 h7h6')
  const retry = drop(target, role, 'd2')
  return { match, id, kingId, first, middle, repeat, retry }
}

/** White's original a-pawn takes the bishop on c8, promotes, is captured
 * by the queen, and crosses to the other board as a pawn. */
export function crownBack(promotion: Promotion = 'q', target: BoardId = 1) {
  const { match, source, id, kingId, line, drop } = stage(target, 'a2')
  line(source, 'a2a4 e7e5 a4a5 d7d5 a5a6 g8f6 a6b7 b8c6')
  const promoted = line(source, 'b7c8' + promotion)
  const captured = line(source, 'd8c8')
  const first = drop(target, 'p', 'e4')
  return { match, id, kingId, promoted, captured, first }
}

/** Same opening captures as crossing(). Here the first drop addresses
 * the opposing king, who has at least one legal reply to the check. */
export function entryCheck(role: Traveller, target: BoardId = 1) {
  const [origin, opening] = openings[role]
  const { match, source, id, line, drop } = stage(target, origin)
  line(source, opening)
  line(target, role === 'r' ? 'e2e4 e7e5' : 'e2e4 d7d5')
  const first = drop(target, role, role === 'n' ? 'd6' : role === 'r' ? 'e7' : 'd7')
  const kingId = match.initial[target].board[parseSquare('e8')]!.id
  return { match, id, kingId, first }
}

/** A same-role reserve on each side of the selected pawn. Its second
 * neighbour arrives just before a previously chosen drop goes through. */
export function crowdedPocket(target: BoardId = 1) {
  const [origin, opening] = openings.p
  const { match, source, id, kingId, line, drop } = stage(target, origin)
  line(source, opening)
  const first = drop(target, 'p', 'e6')
  line(target, 'd7e6')
  line(source, 'c2c3 e4c3')
  const middle = drop(source, 'p', 'b6')
  line(source, 'a7b6')
  line(target, 'e2e4 b8c6 d2d4 g8f6 b1c3 g7g6')
  const selected = line(source, 'd4d5')
  line(source, 'c3a2')
  const repeat = drop(target, 'p', 'd2')
  return { match, id, kingId, first, middle, selected, repeat }
}
