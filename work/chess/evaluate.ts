import { COLORS, PAWN, RAYS, opposite } from './geometry'
import type { Color, Position, Role, Square } from './types'

export const value: Record<Role, number> = { p: 100, n: 319, b: 336, r: 507, q: 940, k: 0 }
const phase: Record<Role, number> = { p: 0, n: 1, b: 1, r: 2, q: 4, k: 0 }

/** Symmetric centralization scores, indexed from the moving side's perspective. */
const tables = Array.from({ length: 64 }, (_, square) => {
  const rank = square >> 3
  const file = square & 7
  const x = Math.min(file, 7 - file)
  const y = Math.min(rank, 7 - rank)
  const center = x + y
  return {
    p: (rank - 1) * 6 + x * 3 + (x === 3 && rank >= 3 ? 13 : 0) + (x === 3 && rank === 2 ? 7 : 0),
    n: center * 11 - 43 - (rank === 0 ? 9 : 0) - (x === 0 ? 8 : 0),
    b: center * 4 - 14 + (rank === 0 ? -10 : 5),
    r: x * 2 + (rank === 6 ? 20 : 0),
    q: center * 3 - 7,
    k: (rank === 0 ? 12 : -rank * 13) + (x === 1 ? 24 : x === 2 ? 9 : 0),
    endKing: center * 11 - 34,
  }
})

export function placement(role: Role, square: Square, color: Color): number {
  return tables[color === 'w' ? square : square ^ 56][role]
}

function mobility(board: Position['board'], color: Color, from: number, role: 'b' | 'r'): number {
  let count = 0
  const first = role === 'b' ? 4 : 0
  for (let direction = first; direction < first + 4; direction++) {
    for (const square of RAYS[from][direction]) {
      const occupant = board[square]
      if (occupant) {
        if (occupant.color !== color) count++
        break
      }
      count++
    }
  }
  return role === 'b' ? (count - 5) * 3 : (count - 5) * 2
}

function kingScore(pos: Position, color: Color, square: Square, opening: number): number {
  const relative = color === 'w' ? square : square ^ 56
  const table = tables[relative]
  let shelter = table.k
  if ((relative & 7) === 3 || (relative & 7) === 4) {
    if (pos.castling[color].king === null && pos.castling[color].queen === null) shelter -= 25
  }
  const rank = relative >> 3
  if (rank <= 1) {
    for (let dx = -1; dx <= 1; dx++) {
      const file = (relative & 7) + dx
      if (file < 0 || file > 7) continue
      const forward = square + dx + (color === 'w' ? 8 : -8)
      const first = pos.board[forward]
      if (first?.role === 'p' && first.color === color) shelter += 9
      else {
        const second = pos.board[forward + (color === 'w' ? 8 : -8)]
        shelter -= second?.role === 'p' && second.color === color ? 2 : 10
      }
    }
  }
  return opening * shelter + (1 - opening) * table.endKing
}

/** Centipawn estimate, always in the current player's frame. */
export function evaluate(pos: Position): number {
  const { board } = pos
  let score = 0
  let material = 0
  let whiteBishops = 0
  let blackBishops = 0
  let totalPhase = 0
  let whiteKing = 0
  let blackKing = 0
  const pawnFiles = { w: new Uint8Array(8), b: new Uint8Array(8) }
  const pawns: number[] = []
  const rooks: number[] = []
  const bughouse = pos.variant === 'bughouse'
  for (let square = 0; square < 64; square++) {
    const piece = board[square]
    if (!piece) continue
    const { role, color } = piece
    const white = color === 'w'
    const sign = white ? 1 : -1
    if (role === 'k') {
      if (white) whiteKing = square
      else blackKing = square
      continue
    }
    material += sign * value[role]
    totalPhase += phase[role]
    score += sign * placement(role, square, color)
    if (role === 'p') {
      pawns.push(square)
      const file = square & 7
      if (pawnFiles[color][file]) score -= sign * 13
      pawnFiles[color][file] |= 1 << (square >> 3)
    } else if (role === 'b' || role === 'r') {
      score += sign * mobility(board, color, square, role)
      if (role === 'r') rooks.push(square)
      else if (white) whiteBishops++
      else blackBishops++
    }
    // An enemy pawn attacking an expensive piece is a practical warning
    // even when the search horizon falls just short of the capture.
    if (role !== 'p') {
      for (const from of PAWN[color][square]) {
        const p = board[from]
        if (p?.role === 'p' && p.color !== color) {
          score -= sign * (role === 'q' ? 26 : 17)
          break
        }
      }
    }
  }

  if (whiteBishops >= 2) score += 28
  if (blackBishops >= 2) score -= 28
  if (bughouse) {
    for (const color of COLORS) {
      const sign = color === 'w' ? 1 : -1
      for (const { role } of pos.pockets[color]) {
        material += sign * Math.round(value[role] * 0.87)
        totalPhase += phase[role]
      }
    }
  }
  const opening = Math.min(1, totalPhase / 24)
  for (const square of pawns) {
    const file = square & 7
    const rank = square >> 3
    const color = board[square]!.color
    const sign = color === 'w' ? 1 : -1
    const own = pawnFiles[color]
    const enemy = pawnFiles[opposite(color)]
    const neighbors = own[file - 1] | own[file + 1]
    if (!neighbors) score -= sign * 11
    else if (neighbors & (7 << (rank - 1))) score += sign * 6

    const blockers = enemy[file - 1] | enemy[file] | enemy[file + 1]
    const ahead = sign > 0 ? 255 << (rank + 1) : (1 << rank) - 1
    if (!(blockers & ahead)) {
      const progress = sign > 0 ? rank : 7 - rank
      const passed = (progress - 1) ** 2
      score += sign * passed * (bughouse ? 1.5 : 5 - 3 * opening)
    }
  }
  for (const square of rooks) {
    const file = square & 7
    const color = board[square]!.color
    if (pawnFiles[color][file]) continue
    score += (color === 'w' ? 1 : -1) * (pawnFiles[opposite(color)][file] ? 10 : 18)
  }

  score += kingScore(pos, 'w', whiteKing, opening) - kingScore(pos, 'b', blackKing, opening)
  if (!bughouse && totalPhase <= 6 && Math.abs(material) > 300) {
    // In simple conversions, driving the enemy king to the edge and bringing
    // our king closer is more productive than a series of aimless checks.
    const distance = Math.max(
      Math.abs((whiteKing & 7) - (blackKing & 7)), Math.abs((whiteKing >> 3) - (blackKing >> 3)),
    )
    score += Math.sign(material) * (7 - distance) * 12
    // With just a rook, reward shrinking the defending king's rectangle.
    // A seventh-rank bonus alone can keep the rook shuffling for 50 moves.
    if (totalPhase === 2 && rooks.length === 1 && !pawns.length) {
      const weaker = material > 0 ? blackKing : whiteKing
      const file = weaker & 7
      const rank = weaker >> 3
      const rx = rooks[0] & 7
      const ry = rooks[0] >> 3
      const area = (file < rx ? rx : 7 - rx) * (rank < ry ? ry : 7 - ry)
      const edge = Math.min(file, 7 - file, rank, 7 - rank)
      const apart = Math.abs((whiteKing & 7) - (blackKing & 7)) + Math.abs((whiteKing >> 3) - (blackKing >> 3))
      score += Math.sign(material) * (2 * (49 - area) + 24 * (10 - apart) - 14 * edge)
    }
  }
  return Math.round((material + score) * (pos.turn === 'w' ? 1 : -1)) + 8
}
