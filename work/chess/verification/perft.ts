/** Optional deeper move-tree checks, separate from the fast test suite. */
import assert from 'node:assert/strict'
import { createPosition, fromFen, legalMoves } from '../index'
import { advance } from '../game'
import type { Position } from '../types'

function leaves(pos: Position, depth: number): number {
  const moves = legalMoves(pos)
  if (depth === 1) return moves.length
  let count = 0
  for (const move of moves) count += leaves(advance(pos, move), depth - 1)
  return count
}

const cases: [string, Position, number, number][] = [
  ['Initial', createPosition(), 6, 119060324],
  ['Kiwipete', fromFen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1'), 4, 4085603],
  ['Rook ending', fromFen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1'), 6, 11030083],
  ['Pinned promotions', fromFen('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1'), 5, 15833292],
  ['Underpromotions', fromFen('rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8'), 4, 2103487],
]
for (const [name, position, depth, expected] of cases) {
  const start = performance.now()
  const result = leaves(position, depth)
  assert.equal(result, expected, name)
  console.log({ name, depth, leaves: result, ms: Math.round(performance.now() - start) })
}
