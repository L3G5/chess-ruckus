import { CASTLE_SIDES, COLORS, FILES, opposite, squareName } from './geometry'
import { repetitionKey } from './fen'
import { inCheck, legalMoves } from './legal'
import type { Move, Piece, Played, Position, Status } from './types'

function reservePiece(pos: Position, move: Move): Piece {
  const piece = pos.pockets[pos.turn].find(p =>
    p.role === move.drop && (move.dropId === undefined || p.id === move.dropId))
  if (!piece) throw new Error('No matching reserve piece')
  return piece
}

/**
 * Internal fast path for a known legal move, used by both play() and the CPU.
 * The public path handles repetition history once a move is actually played.
 */
export function advance(pos: Position, move: Move): Position {
  const { from, to, capture } = move
  const piece = from === null ? reservePiece(pos, move) : pos.board[from]!
  const board = pos.board.slice()
  let { pockets, castling } = pos
  if (from === null) {
    const remaining = pockets[pos.turn].filter(p => p.id !== piece.id)
    pockets = { ...pockets, [pos.turn]: remaining }
  } else {
    board[from] = null
    if (capture !== undefined) board[capture] = null
    if (move.castle) {
      const rook = pos.board[move.rookFrom!]!
      board[move.rookFrom!] = null
      board[move.rookTo!] = rook
    }
    for (const color of COLORS) {
      const rights = castling[color]
      for (const side of CASTLE_SIDES) {
        const square = rights[side]
        if (square === null) continue
        if ((piece.role === 'k' && color === pos.turn) || from === square || capture === square) {
          if (castling === pos.castling) castling = { w: { ...castling.w }, b: { ...castling.b } }
          castling[color][side] = null
        }
      }
    }
  }
  board[to] = move.promotion ? { ...piece, role: move.promotion, promoted: true } : piece
  return {
    variant: pos.variant,
    board,
    turn: opposite(pos.turn),
    castling,
    pockets,
    ep: from !== null && piece.role === 'p' && Math.abs(to - from) === 16 ? (to + from) / 2 : null,
    halfmove: capture !== undefined || piece.role === 'p' ? 0 : pos.halfmove + 1,
    fullmove: pos.fullmove + (pos.turn === 'b' ? 1 : 0),
    history: pos.history,
  }
}

export function insufficient(pos: Position): boolean {
  // A player with only a king can still receive a mating piece from a partner.
  if (pos.variant === 'bughouse') return false
  let knights = 0
  let bishopColor = -1
  for (let square = 0; square < 64; square++) {
    const piece = pos.board[square]
    if (!piece || piece.role === 'k') continue
    if (piece.role === 'n') {
      if (++knights > 1 || bishopColor !== -1) return false
    } else if (piece.role === 'b') {
      const color = ((square >> 3) + square) & 1
      if (knights || (bishopColor !== -1 && bishopColor !== color)) return false
      bishopColor = color
    } else {
      return false
    }
  }
  return true
}

function repeated(pos: Position): boolean {
  const history = pos.history
  let count = 1
  for (let i = history.length - 3; i >= 0; i -= 2) {
    if (history[i] === history[history.length - 1] && ++count === 3) return true
  }
  return false
}

/** Automatically accepts claimable draws in the single-player game. */
export function status(pos: Position, moves = legalMoves(pos)): Status {
  const check = inCheck(pos)
  if (moves.length === 0) {
    return check
      ? { check, over: true, winner: opposite(pos.turn), reason: 'checkmate' }
      : { check, over: true, reason: 'stalemate' }
  }
  if (pos.variant !== 'bughouse') {
    if (insufficient(pos)) return { check, over: true, reason: 'insufficient' }
    if (pos.halfmove >= 100) return { check, over: true, reason: 'fifty-move' }
    if (repeated(pos)) return { check, over: true, reason: 'threefold' }
  }
  return { check, over: false }
}

function notation(pos: Position, move: Move, piece: Piece, moves: Move[], result: Status): string {
  const suffix = result.reason === 'checkmate' ? '#' : result.check ? '+' : ''
  if (move.castle) return (move.castle === 'king' ? 'O-O' : 'O-O-O') + suffix
  if (move.from === null) return piece.role.toUpperCase() + '@' + squareName(move.to) + suffix
  const from = move.from
  const file = FILES[from & 7]
  const rank = String((from >> 3) + 1)
  const taking = move.capture !== undefined
  let label = ''
  if (piece.role === 'p') {
    if (taking) label = file
  } else {
    label = piece.role.toUpperCase()
    const alternatives = moves.filter(m => m.to === move.to && m.from !== null &&
      m.from !== from && !m.castle && pos.board[m.from]?.role === piece.role)
    if (alternatives.length) {
      const sharedFile = alternatives.some(m => (m.from! & 7) === (from & 7))
      const sharedRank = alternatives.some(m => (m.from! >> 3) === (from >> 3))
      label += !sharedFile ? file : !sharedRank ? rank : file + rank
    }
  }
  if (taking) label += 'x'
  label += squareName(move.to)
  if (move.promotion) label += '=' + move.promotion.toUpperCase()
  return label + suffix
}

/** Resolve public input against the current board, ignoring stale capture metadata. */
function resolve(pos: Position, input: Move, moves: Move[]): Move {
  const candidates = moves.filter(m =>
    m.from === input.from && m.to === input.to && m.promotion === input.promotion &&
    m.drop === input.drop && (!input.castle || m.castle === input.castle))
  // In Chess960 an ordinary king step and castling can have the same endpoint.
  const move = candidates.find(m => !m.castle) ?? candidates[0]
  if (!move) throw new Error('Illegal chess move')
  if (move.from !== null) return move
  const piece = reservePiece(pos, input)
  return { ...move, dropId: piece.id }
}

/** Play on one board. A bughouse capture is delivered separately via transfer(). */
export function play(pos: Position, input: Move): Played {
  const moves = legalMoves(pos)
  if (status(pos, moves).over) throw new Error('The game is over')
  const move = resolve(pos, input, moves)
  const piece = move.from === null ? reservePiece(pos, move) : pos.board[move.from]!
  const captured = move.capture === undefined ? undefined : pos.board[move.capture]!
  const position = advance(pos, move)
  const replies = legalMoves(position)
  const key = repetitionKey(position, replies)
  const irreversible = position.halfmove === 0 || pos.castling !== position.castling
  position.history = irreversible || pos.variant === 'bughouse' ? [key] : [...pos.history, key]
  const result = status(position, replies)
  return {
    position, san: notation(pos, move, piece, moves, result),
    piece, captured, move, status: result,
  }
}

/**
 * Append to the receiving board's current snapshot, even during its opponent's
 * turn. The captured piece already wears its new partner's color.
 */
export function transfer(pos: Position, captured: Piece): Position {
  if (pos.variant !== 'bughouse' || captured.role === 'k') throw new Error('Invalid transfer')
  const duplicate = (p: Piece | null) => p?.id === captured.id
  if (pos.board.some(duplicate) || pos.pockets.w.some(duplicate) || pos.pockets.b.some(duplicate)) {
    throw new Error('Duplicate piece ID. Use a different idPrefix for each board.')
  }
  const { color, id } = captured
  const piece: Piece = captured.promoted ? { id, color, role: 'p' } : captured
  const pockets = { ...pos.pockets, [color]: [...pos.pockets[color], piece] }
  const position = { ...pos, pockets }
  position.history = [repetitionKey(position)]
  return position
}
