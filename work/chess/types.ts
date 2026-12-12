/** Plain, structured-cloneable game state. Squares run a1=0, b1=1, ... h8=63. */
export type Square = number
export type Color = 'w' | 'b'
export type Role = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
export type CastleSide = 'king' | 'queen'
export type Variant = 'standard' | 'chess960' | 'bughouse'
export type Level = 'casual' | 'intermediate' | 'strong'

export interface Piece {
  /** Stable through promotion, partner transfer and re-entry. For example, 'A:a2'. */
  id: string
  color: Color
  role: Role
  promoted?: boolean
}

export interface Move {
  /** Null for a drop. */
  from: Square | null
  /** King's final square for castling. Can equal from in Chess960. */
  to: Square
  promotion?: Role
  drop?: Role
  /** Optional choice among same-role pocket pieces. Defaults to the first one. */
  dropId?: string
  castle?: CastleSide
  rookFrom?: Square
  rookTo?: Square
  /** Square of the captured piece. Differs from to on en passant. */
  capture?: Square
}

export interface Position {
  variant: Variant
  board: (Piece | null)[]
  turn: Color
  pockets: Record<Color, Piece[]>
  /** Starting rook squares still entitled to castle. */
  castling: Record<Color, Record<CastleSide, Square | null>>
  /** En passant target, even if there is no pawn that can take. */
  ep: Square | null
  halfmove: number
  fullmove: number
  /** Repetition keys since the last irreversible move, including this position. */
  history: string[]
}

export type Reason = 'checkmate' | 'stalemate' | 'insufficient' | 'threefold' | 'fifty-move'
export interface Status {
  check: boolean
  over: boolean
  winner?: Color
  reason?: Reason
}

export interface Played {
  position: Position
  san: string
  /** Mover before the move. */
  piece: Piece
  captured?: Piece
  /** Canonical move, including castling, capture and chosen drop information. */
  move: Move
  status: Status
}

export interface SearchOptions {
  /** Approximate thinking budget in milliseconds. */
  timeMs?: number
  /** Optional depth cap, in plies. */
  depth?: number
  /** Reproducible move variety when combined with a fixed search depth. */
  seed?: number
  /** Optional current partner board, used to prioritize useful transfers. */
  partner?: Position
  /** Set false to bypass the opening repertoire. */
  book?: boolean
}

export interface Bot {
  /** Cancels any pending search on this bot. Null means cancelled or game over. */
  choose(position: Position, level: Level, options?: SearchOptions): Promise<Move | null>
  cancel(): void
  dispose(): void
}
