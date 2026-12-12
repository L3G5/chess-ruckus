import { createPosition, repetitionKey } from './fen'
import { advance } from './game'
import { legalMoves } from './legal'
import { parseSquare } from './geometry'
import type { Move, Position } from './types'

/**
 * Short hand-written lines, indexed by the actual position. Shared prefixes
 * naturally weight common replies and transpositions can rejoin a line.
 */
const lines = [
  // Open games, from the Italian to the Scotch and a cheeky gambit.
  'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d4 e5d4',
  'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 e1g1 d7d6',
  'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7',
  'e2e4 e7e5 g1f3 b8c6 f1b5 g8f6 e1g1 f6e4 d2d4 e4d6',
  'e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6 b1c3 f8b4',
  'e2e4 e7e5 g1f3 g8f6 f3e5 d7d6 e5f3 f6e4 d2d4 d6d5',
  'e2e4 e7e5 b1c3 g8f6 f1c4 b8c6 d2d3 f8c5',
  'e2e4 e7e5 f2f4 e5f4 g1f3 g8f6 e4e5 f6h5',
  // Sicilian, Caro-Kann, French, Pirc and Scandinavian replies.
  'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6',
  'e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4 g8f6 b1c3 e7e5',
  'e2e4 c7c5 g1f3 e7e6 d2d4 c5d4 f3d4 b8c6 b1c3 d8c7',
  'e2e4 c7c5 c2c3 d7d5 e4d5 d8d5 d2d4 g8f6',
  'e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 g1f3 e7e6',
  'e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5',
  'e2e4 e7e6 d2d4 d7d5 e4e5 c7c5 c2c3 b8c6',
  'e2e4 e7e6 d2d4 d7d5 b1c3 f8b4 e4e5 c7c5',
  'e2e4 d7d6 d2d4 g8f6 b1c3 g7g6 g1f3 f8g7',
  'e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6',
  // Queen pawn games and Indian defenses.
  'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 g1f3 e8g8',
  'd2d4 d7d5 c2c4 d5c4 g1f3 g8f6 e2e3 e7e6 f1c4 c7c5',
  'd2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4',
  'd2d4 d7d5 g1f3 g8f6 c1f4 c7c5 e2e3 b8c6',
  'd2d4 d7d5 c1f4 g8f6 e2e3 e7e6 g1f3 c7c5',
  'd2d4 g8f6 c2c4 e7e6 b1c3 f8b4 e2e3 e8g8',
  'd2d4 g8f6 c2c4 e7e6 g1f3 b7b6 g2g3 c8a6',
  'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6',
  'd2d4 g8f6 c2c4 g7g6 b1c3 d7d5 c4d5 f6d5',
  'd2d4 g8f6 g1f3 e7e6 c1f4 d7d5 e2e3 c7c5',
  'd2d4 f7f5 g2g3 g8f6 f1g2 g7g6 c2c4 f8g7',
  // Flank openings.
  'c2c4 e7e5 b1c3 g8f6 g2g3 d7d5 c4d5 f6d5',
  'c2c4 c7c5 g1f3 g8f6 b1c3 b8c6 g2g3 g7g6',
  'c2c4 g8f6 b1c3 e7e6 g1f3 d7d5',
  'g1f3 d7d5 c2c4 e7e6 g2g3 g8f6 f1g2 f8e7',
  'g1f3 g8f6 g2g3 g7g6 f1g2 f8g7 e1g1 e8g8',
  'g2g3 d7d5 f1g2 e7e5 d2d3 g8f6',
]

let index: Map<string, Move[]> | undefined

function repertoire(): Map<string, Move[]> {
  const table = new Map<string, Move[]>()
  const initial = createPosition()
  for (const line of lines) {
    let pos = initial
    for (const text of line.split(' ')) {
      const key = repetitionKey(pos)
      const from = parseSquare(text.slice(0, 2))
      const to = parseSquare(text.slice(2))
      const variants = table.get(key) ?? []
      const matches = (move: Move) => move.from === from && move.to === to
      const move = variants.find(matches) ?? legalMoves(pos).find(matches)
      if (!move) throw new Error('Invalid opening move: ' + text + ' in ' + line)
      variants.push(move)
      table.set(key, variants)
      pos = advance(pos, move)
    }
  }
  return table
}

export function opening(pos: Position, random: () => number): Move | undefined {
  if (pos.variant === 'chess960' || pos.fullmove > 5) return
  // The first few plies are familiar on a bughouse board too. As soon as
  // either reserve exists, let the search account for possible drops.
  if (pos.variant === 'bughouse' && (pos.fullmove > 3 || pos.pockets.w.length || pos.pockets.b.length)) return
  const choices = (index ??= repertoire()).get(repetitionKey({ ...pos, variant: 'standard' }))
  if (!choices) return
  return { ...choices[Math.floor(random() * choices.length)] }
}
