// Curtain rehearsal. Each row starts at a legal setup and ends on a playable last move.
// Resignation is a player decision, so its board deliberately stays live.
import { createPosition, fromFen, opposite, parseSquare, play, status, type Move, type Played, type Role } from '../chess'
import type { finales } from './index'

type Ending = typeof finales[number]['id']
export const positions: Record<Ending, readonly [string, string]> = {
  'mate-p': ['7k/5K1p/6P1/8/8/8/8/8 w - -', 'g6g7'],
  'mate-n': ['7k/5K1n/8/4N3/8/8/8/8 w - -', 'e5g6'],
  'mate-b': ['7k/5K1p/8/8/8/4B3/8/8 w - -', 'e3d4'],
  'mate-r': ['7k/5K2/8/8/8/8/8/R7 w - -', 'a1h1'],
  'mate-q': ['7k/5K2/8/8/8/8/Q7/8 w - -', 'a2h2'],
  smother: ['6rk/6pp/7N/8/8/8/8/K7 w - -', 'h6f7'],
  scholar: ['', 'e2e4 e7e5 d1h5 b8c6 f1c4 g8f6 h5f7'],
  fool: ['', 'f2f3 e7e5 g2g4 d8h4'],
  hatch: ['6bn/5P1k/5K1p/8/8/8/8/8 w - -', 'f7f8n'],
  castle: ['5k2/6pB/8/8/4R3/8/8/4K2R w K -', 'e1g1'],
  double: ['7k/5K1p/8/4N3/8/8/8/B7 w - -', 'e5g6'],
  rush: ['7k/5K2/8/8/8/8/8/8[R] w - -', 'R@h1'],
  quiet: ['7k/4Q3/6K1/8/8/8/8/8 w - -', 'e7f7'],
  repeat: ['', 'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8'],
  fifty: ['7k/8/8/8/8/8/8/KR6 w - - 99 71', 'b1c1'],
  bare: ['7k/6r1/8/5N2/8/8/8/K7 w - -', 'f5g7'],
  resign: ['', 'e2e4'],
}

export function rehearsal(id: Ending) {
  const [fen, moves] = positions[id]
  const start = fen ? fromFen(fen, id === 'rush' ? 'bughouse' : 'standard') : createPosition()
  const steps: Played[] = []
  let before = start
  for (const uci of moves.split(' ')) {
    const to = parseSquare(uci.slice(2, 4))
    const move: Move = uci[1] === '@'
      ? { from: null, to, drop: uci[0].toLowerCase() as Role }
      : { from: parseSquare(uci.slice(0, 2)), to, promotion: uci[4] as Role }
    const step = play(before, move)
    steps.push(step)
    before = step.position
  }
  const firstColor = opposite(before.turn)
  return { start, steps, position: before, firstColor, result: status(before) }
}
