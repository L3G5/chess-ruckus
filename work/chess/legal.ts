import { CASTLE_SIDES, KING, KNIGHT, PAWN, PROMOTIONS, RAYS, opposite } from './geometry'
import type { CastleSide, Color, Move, Piece, Position, Role, Square } from './types'

type Board = Position['board']

export function kingSquare(position: Position, color = position.turn): Square {
  const king = position.board.findIndex(piece => piece?.role === 'k' && piece.color === color)
  if (king === -1) throw new Error('Missing king for ' + color)
  return king
}

/** Includes attacks by pinned pieces, as required for king movement and castling. */
export function attacked(board: Board, square: Square, by: Color): boolean {
  for (const from of PAWN[opposite(by)][square]) {
    const p = board[from]
    if (p?.role === 'p' && p.color === by) return true
  }
  for (const from of KNIGHT[square]) {
    const p = board[from]
    if (p?.role === 'n' && p.color === by) return true
  }
  for (const from of KING[square]) {
    const p = board[from]
    if (p?.role === 'k' && p.color === by) return true
  }
  const rays = RAYS[square]
  for (let i = 0; i < 8; i++) {
    for (const from of rays[i]) {
      const p = board[from]
      if (!p) continue
      if (p.color === by && (p.role === 'q' || p.role === (i < 4 ? 'r' : 'b'))) return true
      break
    }
  }
  return false
}

export function inCheck(position: Position, color = position.turn): boolean {
  return attacked(position.board, kingSquare(position, color), opposite(color))
}

/** Single-piece attacks. Useful for evaluating checks from potential drops. */
export function attacks(board: Board, from: Square, role: Role, color: Color, to: Square): boolean {
  if (role === 'p') return PAWN[color][from].includes(to)
  if (role === 'n') return KNIGHT[from].includes(to)
  if (role === 'k') return KING[from].includes(to)
  const dx = (to & 7) - (from & 7)
  const dy = (to >> 3) - (from >> 3)
  if (!dx && !dy) return false
  if (dx && dy ? role === 'r' || Math.abs(dx) !== Math.abs(dy) : role === 'b') return false
  const step = Math.sign(dx) + 8 * Math.sign(dy)
  for (let square = from + step; square !== to; square += step) {
    if (board[square]) return false
  }
  return true
}

/**
 * Castle by testing both journeys, then the new position. A Chess960 rook
 * might start on the king's destination, stay put, or expose a stationary
 * king to a horizontal check by moving away.
 */
function castle(
  pos: Position, board: Board, from: Square, side: CastleSide, moves: Move[],
) {
  const color = pos.turn
  const rookFrom = pos.castling[color][side]
  if (rookFrom === null) return
  const rook = board[rookFrom]
  if (rook?.role !== 'r' || rook.color !== color) return
  const home = color === 'w' ? 0 : 56
  const to = home + (side === 'king' ? 6 : 2)
  const rookTo = home + (side === 'king' ? 5 : 3)
  const first = Math.min(from, to, rookFrom, rookTo)
  const last = Math.max(from, to, rookFrom, rookTo)
  for (let square = first; square <= last; square++) {
    if (square !== from && square !== rookFrom && board[square]) return
  }

  const enemy = opposite(color)
  const king = board[from]
  board[from] = null
  const step = Math.sign(to - from)
  if (step) {
    for (let square = from + step; square !== to; square += step) {
      if (attacked(board, square, enemy)) {
        board[from] = king
        return
      }
    }
  }

  board[rookFrom] = null
  board[rookTo] = rook
  if (!attacked(board, to, enemy)) moves.push({ from, to, castle: side, rookFrom, rookTo })
  board[rookTo] = null
  board[rookFrom] = rook
  board[from] = king
}

/** Public rules entry point. The caller's snapshot is never temporarily modified. */
export function legalMoves(position: Position): Move[] {
  return generate(position, false)
}

/** The search can request just captures, promotions and checking drops when safe. */
export function generate(pos: Position, tactical: boolean): Move[] {
  const board = pos.board.slice()
  const color = pos.turn
  const enemy = opposite(color)
  const king = kingSquare(pos)
  const checked = attacked(board, king, enemy)
  if (checked) tactical = false
  const moves: Move[] = []

  function consider(from: Square, to: Square, piece: Piece, capture?: Square) {
    const promotes = piece.role === 'p' && (to < 8 || to >= 56)
    if (tactical && capture === undefined && !promotes) return
    if (capture !== undefined && board[capture]?.role === 'k') return
    // Only pieces on a line to their king can be pinned. En passant is
    // exceptional: it removes a second obstacle on a different square.
    const dx = Math.abs((from & 7) - (king & 7))
    const dy = Math.abs((from >> 3) - (king >> 3))
    const enPassant = capture !== undefined && capture !== to
    if (checked || enPassant || !dx || !dy || dx === dy) {
      const victim = capture !== undefined ? board[capture] : null
      board[from] = null
      if (enPassant) board[capture] = null
      board[to] = piece
      const exposed = attacked(board, from === king ? to : king, enemy)
      board[from] = piece
      board[to] = null
      if (capture !== undefined) board[capture] = victim
      if (exposed) return
    }
    const move: Move = capture === undefined ? { from, to } : { from, to, capture }
    if (promotes) {
      for (const promotion of PROMOTIONS) moves.push({ ...move, promotion })
    } else {
      moves.push(move)
    }
  }

  for (let from = 0; from < 64; from++) {
    const piece = board[from]
    if (piece?.color !== color) continue
    const role = piece.role
    if (role === 'p') {
      const step = color === 'w' ? 8 : -8
      const next = from + step
      if (board[next] === null) {
        consider(from, next, piece)
        if (!tactical && (from >> 3) === (color === 'w' ? 1 : 6) && !board[next + step]) {
          consider(from, next + step, piece)
        }
      }
      for (const to of PAWN[color][from]) {
        if (board[to]?.color === enemy) {
          consider(from, to, piece, to)
        } else if (to === pos.ep && !board[to]) {
          const skipped = board[to - step]
          if (skipped?.role === 'p' && skipped.color === enemy) consider(from, to, piece, to - step)
        }
      }
    } else if (role === 'n' || role === 'k') {
      for (const to of (role === 'n' ? KNIGHT : KING)[from]) {
        const target = board[to]
        if (!target) consider(from, to, piece)
        else if (target.color === enemy) consider(from, to, piece, to)
      }
      if (role === 'k' && !tactical && !checked) {
        for (const side of CASTLE_SIDES) castle(pos, board, from, side, moves)
      }
    } else {
      const end = role === 'r' ? 4 : 8
      for (let i = role === 'b' ? 4 : 0; i < end; i++) {
        for (const to of RAYS[from][i]) {
          const target = board[to]
          if (!target) {
            consider(from, to, piece)
          } else {
            if (target.color === enemy) consider(from, to, piece, to)
            break
          }
        }
      }
    }
  }

  if (pos.variant === 'bughouse' && pos.pockets[color].length) {
    const otherKing = kingSquare(pos, enemy)
    const seen = new Set<Role>()
    for (const piece of pos.pockets[color]) {
      const drop = piece.role
      if (seen.has(drop) || drop === 'k') continue
      seen.add(drop)
      for (let to = 0; to < 64; to++) {
        if (board[to] || (drop === 'p' && (to < 8 || to >= 56))) continue
        if (tactical && !attacks(board, to, drop, color, otherKing)) continue
        if (checked) {
          board[to] = piece
          const exposed = attacked(board, king, enemy)
          board[to] = null
          if (exposed) continue
        }
        moves.push({ from: null, to, drop })
      }
    }
  }
  return moves
}
