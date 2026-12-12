import type { Color, Square } from './types'

export const FILES = 'abcdefgh'
export const COLORS = ['w', 'b'] as const
export const CASTLE_SIDES = ['king', 'queen'] as const
export const PROMOTIONS = ['q', 'r', 'b', 'n'] as const

export function opposite(color: Color): Color {
  return color === 'w' ? 'b' : 'w'
}

export function squareName(square: Square): string {
  if (!Number.isInteger(square) || square < 0 || square > 63) throw new RangeError('Invalid square')
  return FILES[square & 7] + String((square >> 3) + 1)
}

export function parseSquare(name: string): Square {
  if (!/^[a-h][1-8]$/.test(name)) throw new RangeError('Invalid square: ' + name)
  return FILES.indexOf(name[0]) + 8 * (Number(name[1]) - 1)
}

const directions = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [1, 1], [1, -1], [-1, 1], [-1, -1],
]
const knights = [
  [1, 2], [2, 1], [2, -1], [1, -2],
  [-1, -2], [-2, -1], [-2, 1], [-1, 2],
]

function path(from: Square, [dx, dy]: number[]): Square[] {
  let x = (from & 7) + dx
  let y = (from >> 3) + dy
  const squares = []
  while (x >= 0 && x < 8 && y >= 0 && y < 8) {
    squares.push(x + y * 8)
    x += dx
    y += dy
  }
  return squares
}

function jumps(offsets: number[][]) {
  return Array.from({ length: 64 }, (_, square) =>
    offsets.map(offset => path(square, offset)[0]).filter(target => target !== undefined),
  )
}

export const KING = jumps(directions)
export const KNIGHT = jumps(knights)
export const PAWN = { w: jumps([[-1, 1], [1, 1]]), b: jumps([[-1, -1], [1, -1]]) }
/** Rook directions come first, then bishop directions. */
export const RAYS = Array.from({ length: 64 }, (_, square) =>
  directions.map(offset => path(square, offset)),
)
