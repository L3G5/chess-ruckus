import { CASTLE_SIDES, COLORS, FILES, parseSquare, squareName } from './geometry'
import { kingSquare, legalMoves } from './legal'
import type { Color, Move, Piece, Position, Role, Variant } from './types'

/** Scharnagl numbering, with the orthodox starting position at index 518. */
export function backRank(index: number): Role[] {
  if (!Number.isInteger(index) || index < 0 || index > 959) {
    throw new RangeError('Chess960 index must be between 0 and 959')
  }
  const rank: (Role | null)[] = Array(8).fill(null)
  rank[2 * (index % 4) + 1] = 'b'
  rank[2 * ((index >> 2) % 4)] = 'b'
  const vacant = () => rank.flatMap((role, i) => role ? [] : [i])
  rank[vacant()[(index >> 4) % 6]] = 'q'
  const five = vacant()
  let pair = Math.floor(index / 96)
  let left = 0
  while (pair >= 4 - left) {
    pair -= 4 - left
    left++
  }
  rank[five[left]] = rank[five[left + 1 + pair]] = 'n'
  const [a, b, c] = vacant()
  rank[a] = rank[c] = 'r'
  rank[b] = 'k'
  return rank as Role[]
}

export function createPosition(
  variant: Variant = 'standard', index = 518, idPrefix = 'A',
): Position {
  const rank = backRank(variant === 'chess960' ? index : 518).join('')
  return fromFen(rank + '/pppppppp/8/8/8/8/PPPPPPPP/' + rank.toUpperCase() + ' w KQkq - 0 1', variant, idPrefix)
}

function readPiece(symbol: string, id: string): Piece {
  if (!/^[pnbrqk]$/i.test(symbol)) throw new Error('Invalid FEN piece')
  const color: Color = symbol === symbol.toUpperCase() ? 'w' : 'b'
  return { id, color, role: symbol.toLowerCase() as Role }
}

function printPiece(piece: Piece): string {
  return piece.color === 'w' ? piece.role.toUpperCase() : piece.role
}

function loadRights(pos: Position, rights: string) {
  if (rights === '-') return
  if (!/^[KQkqA-Ha-h]+$/.test(rights)) throw new Error('Invalid FEN castling')
  for (const symbol of rights) {
    const code = symbol.toLowerCase()
    const color = code === symbol ? 'b' : 'w'
    const home = color === 'w' ? 0 : 56
    const king = kingSquare(pos, color)
    if ((king & 56) !== home || (pos.variant !== 'chess960' && king !== home + 4)) {
      throw new Error('FEN castling king is out of place')
    }
    const isRook = (sq: number) => {
      const piece = pos.board[sq]
      return piece?.role === 'r' && piece.color === color && !piece.promoted
    }
    // X-FEN uses K/Q for the outermost rook. Shredder-FEN names the actual file.
    let rook = home + FILES.indexOf(code)
    if (code === 'k' || code === 'q') {
      rook = home + (code === 'k' ? 7 : 0)
      if (pos.variant === 'chess960') {
        while (rook !== king && !isRook(rook)) rook += code === 'k' ? -1 : 1
      }
    }
    const side = rook > king ? 'king' : 'queen'
    if (!isRook(rook) || pos.castling[color][side] !== null ||
        (pos.variant !== 'chess960' && rook !== home && rook !== home + 7)) {
      throw new Error('Invalid FEN castling rook')
    }
    pos.castling[color][side] = rook
  }
}

/** Reads FEN, X-FEN or Shredder-FEN. Bughouse accepts [pockets] and promoted ~ markers. */
export function fromFen(fen: string, variant: Variant = 'standard', idPrefix = 'A'): Position {
  const [placement, turn, rights, ep, halfmove = '0', fullmove = '1', ...extra] = fen.trim().split(/\s+/)
  const match = /^([^\[\]]+)(?:\[([pnbrqPNBRQ]*)\])?$/.exec(placement)
  if (!match || (match[2] && variant !== 'bughouse') || extra.length ||
      (turn !== 'w' && turn !== 'b') || !rights || !ep ||
      !/^\d+$/.test(halfmove) || !/^[1-9]\d*$/.test(fullmove) ||
      !Number.isSafeInteger(+halfmove) || !Number.isSafeInteger(+fullmove)) {
    throw new Error('Invalid FEN')
  }
  const ranks = match[1].split('/')
  if (ranks.length !== 8) throw new Error('Invalid FEN rank count')
  const pos: Position = {
    variant,
    board: Array(64).fill(null),
    turn,
    castling: { w: { king: null, queen: null }, b: { king: null, queen: null } },
    pockets: { w: [], b: [] },
    ep: ep === '-' ? null : parseSquare(ep),
    halfmove: +halfmove,
    fullmove: +fullmove,
    history: [],
  }
  for (let row = 0; row < 8; row++) {
    let file = 0
    const rank = ranks[row]
    for (let i = 0; i < rank.length; i++) {
      const symbol = rank[i]
      if (/^[1-8]$/.test(symbol)) {
        file += Number(symbol)
        continue
      }
      if (file >= 8) throw new Error('Invalid FEN rank')
      const square = (7 - row) * 8 + file++
      const piece = readPiece(symbol, idPrefix + ':' + squareName(square))
      if (piece.role === 'p' && (row === 0 || row === 7)) throw new Error('Unpromoted pawn on back rank')
      if (rank[i + 1] === '~') {
        if (piece.role === 'p' || piece.role === 'k') throw new Error('Invalid promotion marker')
        piece.promoted = true
        i++
      }
      pos.board[square] = piece
    }
    if (file !== 8) throw new Error('Invalid FEN rank width')
  }
  for (const color of COLORS) {
    if (pos.board.filter(p => p?.color === color && p.role === 'k').length !== 1) {
      throw new Error('FEN requires one king of each color')
    }
  }
  if (pos.ep !== null && ((pos.ep >> 3) !== (turn === 'w' ? 5 : 2) || pos.board[pos.ep])) {
    throw new Error('Invalid FEN en passant')
  }
  loadRights(pos, rights)
  const reserve = match[2] ?? ''
  for (let i = 0; i < reserve.length; i++) {
    const piece = readPiece(reserve[i], idPrefix + ':@' + i)
    pos.pockets[piece.color].push(piece)
  }
  pos.history.push(repetitionKey(pos))
  return pos
}

function printBoard(pos: Position): string {
  let out = ''
  for (let row = 7; row >= 0; row--) {
    let empty = 0
    for (let file = 0; file < 8; file++) {
      const piece = pos.board[8 * row + file]
      if (!piece) {
        empty++
        continue
      }
      if (empty) out += empty
      empty = 0
      out += printPiece(piece)
      if (piece.promoted && pos.variant === 'bughouse') out += '~'
    }
    if (empty) out += empty
    if (row > 0) out += '/'
  }
  if (pos.variant === 'bughouse') {
    out += '[' + pos.pockets.w.map(printPiece).join('') + pos.pockets.b.map(printPiece).join('') + ']'
  }
  return out
}

function printRights(pos: Position): string {
  let rights = ''
  for (const color of COLORS) {
    for (const side of CASTLE_SIDES) {
      const rook = pos.castling[color][side]
      if (rook === null) continue
      const letter = pos.variant === 'chess960' ? FILES[rook & 7] : side === 'king' ? 'k' : 'q'
      rights += color === 'w' ? letter.toUpperCase() : letter
    }
  }
  return rights || '-'
}

function partialFen(pos: Position, ep: number | null): string {
  return [printBoard(pos), pos.turn, printRights(pos), ep === null ? '-' : squareName(ep)].join(' ')
}

export function toFen(pos: Position): string {
  return [partialFen(pos, pos.ep), pos.halfmove, pos.fullmove].join(' ')
}

/** A non-capturable en passant square doesn't change the set of possible moves. */
export function repetitionKey(pos: Position, moves?: Move[]): string {
  const canTake = pos.ep !== null && (moves ?? legalMoves(pos)).some(
    move => move.capture !== undefined && move.to !== move.capture,
  )
  return partialFen(pos, canTake ? pos.ep : null)
}
