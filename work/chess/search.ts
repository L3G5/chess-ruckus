import { evaluate, placement, value } from './evaluate'
import { repetitionKey } from './fen'
import { advance, insufficient, status } from './game'
import { opposite } from './geometry'
import { attacks, generate, inCheck, kingSquare, legalMoves } from './legal'
import { opening } from './openings'
import type { Level, Move, Position, Role, SearchOptions } from './types'

const MATE = 30000
const MATING_DELIVERY = 1200
const INFINITY = 40000
const STOP = Symbol('time budget exhausted')

const levels = {
  casual:       { timeMs: 55,  depth: 2, tactical: 1, variety: 105 },
  intermediate: { timeMs: 180, depth: 4, tactical: 4, variety: 19 },
  strong:       { timeMs: 500, depth: 8, tactical: 6, variety: 3 },
}

export interface Analysis {
  move: Move | null
  source: 'finished' | 'forced' | 'opening' | 'search'
  depth: number
  nodes: number
  score: number
  ms: number
}

type Entry = { move: Move, depth: number, score: number, bound: 'exact' | 'upper' | 'lower' }
type Candidate = { move: Move, child: Position, score: number, preference: number }

function seeded(seed?: number): () => number {
  if (seed === undefined) return Math.random
  let state = seed | 0
  return () => {
    state = (state + 0x9e3779b9) | 0
    let mixed = Math.imul(state ^ (state >>> 16), 0x21f0aaad)
    mixed = Math.imul(mixed ^ (mixed >>> 15), 0x735a2d97)
    return ((mixed ^ (mixed >>> 15)) >>> 0) / 4294967296
  }
}

function same(a: Move, b?: Move): boolean {
  return !!b && a.from === b.from && a.to === b.to && a.drop === b.drop &&
    a.castle === b.castle && a.promotion === b.promotion
}

/**
 * A capture on this board also supplies material to the opposite color on
 * the other board. Prefer helpful deliveries, especially a ready mating drop.
 */
function partnerValues(pos: Position, moves: Move[], partner?: Position): Partial<Record<Role, number>> {
  const weights: Partial<Record<Role, number>> = {}
  if (pos.variant !== 'bughouse') return weights
  const color = opposite(pos.turn)
  for (const move of moves) {
    if (move.capture === undefined) continue
    const victim = pos.board[move.capture]!
    const role = victim.promoted ? 'p' : victim.role
    if (weights[role] !== undefined) continue
    let bonus = Math.round(value[role] * 0.12)
    if (partner?.variant === 'bughouse' && partner.turn === color &&
        !partner.pockets[color].some(p => p.role === role)) {
      const pockets = { ...partner.pockets, [color]: [{ id: '_preview', color, role }] }
      const preview = { ...partner, pockets }
      const king = kingSquare(preview, opposite(color))
      const drops = legalMoves(preview).filter(m => m.drop === role)
      if (drops.length && inCheck(preview)) bonus += 65
      for (const drop of drops) {
        if (!attacks(preview.board, drop.to, role, color, king)) continue
        if (!legalMoves(advance(preview, drop)).length) {
          bonus += MATING_DELIVERY
          break
        }
      }
    }
    weights[role] = bonus
  }
  return weights
}

class Search {
  nodes = 0
  table = new Map<string, Entry>()
  killers: Move[] = []
  path: string[]
  deadline: number
  tactical: number

  constructor(pos: Position, deadline: number, tactical: number) {
    this.path = pos.history.slice()
    this.deadline = deadline
    this.tactical = tactical
  }

  visit() {
    this.nodes++
    if ((this.nodes & 63) === 0 && performance.now() >= this.deadline) throw STOP
  }

  order(pos: Position, moves: Move[], ply: number, best?: Move) {
    const enemy = kingSquare(pos, opposite(pos.turn))
    const killer = this.killers[ply]
    const priority = (move: Move) => {
      if (same(move, best)) return 1_000_000
      const role = move.from === null ? move.drop! : pos.board[move.from]!.role
      let score = 0
      if (move.capture !== undefined) score += 8000 + value[pos.board[move.capture]!.role] * 10 - value[role]
      if (move.promotion) score += 7000 + value[move.promotion]
      if (same(move, killer)) score += 3500
      if (move.castle) score += 200
      if (move.drop && attacks(pos.board, move.to, role, pos.turn, enemy)) score += 6000
      score += placement(role, move.to, pos.turn)
      if (move.from !== null) score -= placement(role, move.from, pos.turn)
      return score
    }
    return moves.map(move => ({ move, rank: priority(move) })).sort((a, b) => b.rank - a.rank)
  }

  /** Resolve forcing captures, promotions, checking drops and check evasions. */
  quiesce(pos: Position, alpha: number, beta: number, ply: number, remaining: number): number {
    this.visit()
    const checked = inCheck(pos)
    const moves = generate(pos, true)
    if (checked && !moves.length) return ply - MATE
    if (pos.variant !== 'bughouse' && (pos.halfmove >= 100 || insufficient(pos))) return 0
    if (!checked && !moves.length && !legalMoves(pos).length) return 0
    const standing = evaluate(pos)
    if (remaining < 0) return standing
    if (!checked) {
      if (standing >= beta || !remaining || !moves.length) return standing
      alpha = Math.max(alpha, standing)
    }
    for (const { move } of this.order(pos, moves, ply)) {
      const next = advance(pos, move)
      if (!checked && move.capture !== undefined && !move.promotion &&
          standing + value[pos.board[move.capture]!.role] + 140 < alpha && !inCheck(next)) continue
      const score = -this.quiesce(next, -beta, -alpha, ply + 1, remaining - 1)
      if (score >= beta) return score
      if (score > alpha) alpha = score
    }
    return alpha
  }

  negamax(pos: Position, depth: number, alpha: number, beta: number, ply: number): number {
    // A third occurrence at the horizon must also be scored as a draw.
    const couldRepeat = pos.variant !== 'bughouse' && pos.halfmove >= 8
    if (depth <= 0 && !couldRepeat) return this.quiesce(pos, alpha, beta, ply, this.tactical)
    const key = repetitionKey(pos)
    if (couldRepeat) {
      let count = 0
      for (let i = this.path.length - 2; i >= 0 && i >= this.path.length - pos.halfmove; i -= 2) {
        if (this.path[i] === key && ++count === 2) return 0
      }
    }
    if (depth <= 0) return this.quiesce(pos, alpha, beta, ply, this.tactical)
    this.visit()
    const hash = pos.halfmove > 80 ? key + ' ' + pos.halfmove : key
    const entry = this.table.get(hash)
    if (entry && entry.depth >= depth) {
      const score = Math.abs(entry.score) > MATE - 100 ? entry.score - Math.sign(entry.score) * ply : entry.score
      if (entry.bound === 'exact' || (entry.bound === 'lower' && score >= beta) ||
          (entry.bound === 'upper' && score <= alpha)) return score
    }
    const moves = legalMoves(pos)
    if (!moves.length) return inCheck(pos) ? ply - MATE : 0
    if (pos.variant !== 'bughouse' && (pos.halfmove >= 100 || insufficient(pos))) return 0
    const start = alpha
    let best = -INFINITY
    let chosen = moves[0]
    let first = true
    this.path.push(key)
    for (const { move } of this.order(pos, moves, ply, entry?.move)) {
      const child = advance(pos, move)
      // Probe alternatives in a narrow window, then verify improvements.
      let score = first
        ? -this.negamax(child, depth - 1, -beta, -alpha, ply + 1)
        : -this.negamax(child, depth - 1, -alpha - 1, -alpha, ply + 1)
      if (!first && score > alpha && score < beta) {
        score = -this.negamax(child, depth - 1, -beta, -alpha, ply + 1)
      }
      first = false
      if (score > best) {
        chosen = move
        best = score
      }
      alpha = Math.max(alpha, best)
      if (alpha >= beta) {
        if (move.capture === undefined && !move.promotion) this.killers[ply] = move
        break
      }
    }
    this.path.pop()
    const bound = best >= beta ? 'lower' : best <= start ? 'upper' : 'exact'
    const score = Math.abs(best) > MATE - 100 ? best + Math.sign(best) * ply : best
    if (this.table.size < 50000) this.table.set(hash, { move: chosen, depth, score, bound })
    return best
  }
}

/** Iterative deepening always leaves a complete legal answer when time expires. */
export function analyze(pos: Position, level: Level, options: SearchOptions = {}): Analysis {
  const start = performance.now()
  const random = seeded(options.seed)
  const config = levels[level]
  const deadline = start + Math.max(0, options.timeMs ?? config.timeMs)
  const maxDepth = Math.min(24, Math.max(1, options.depth ?? config.depth))
  // Forcing drop chains can branch much faster than orthodox captures.
  const tactical = pos.variant === 'bughouse' && pos.pockets.w.length + pos.pockets.b.length > 3
    ? Math.min(config.tactical, 3) : config.tactical
  const search = new Search(pos, deadline, tactical)
  function result(move: Move | null, source: Analysis['source'], score = 0, depth = 0): Analysis {
    return { move, source, score, depth, nodes: search.nodes, ms: performance.now() - start }
  }
  const moves = legalMoves(pos)
  if (status(pos, moves).over) return result(null, 'finished')
  if (moves.length === 1) return result(moves[0], 'forced')
  // Empty pockets can hide a mating drop that one opening capture supplies.
  const supplies = partnerValues(pos, moves, options.partner)
  const book = options.book === false ? undefined : opening(pos, random)
  if (book && Object.values(supplies).every(n => n < MATING_DELIVERY)) return result(book, 'opening')

  let variety = config.variety
  if (pos.variant === 'chess960' && pos.fullmove <= 2) variety = Math.max(variety, 23)
  if (pos.variant !== 'bughouse' && pos.board.filter(Boolean).length <= 5) variety *= 0.25
  const candidates: Candidate[] = []
  for (const move of moves) {
    const child = advance(pos, move)
    const check = inCheck(child)
    if (check && !legalMoves(child).length) return result(move, 'search', MATE - 1, 1)
    let preference = Math.round((random() * 2 - 1) * variety)
    if (move.capture !== undefined) {
      const victim = pos.board[move.capture]!
      preference += supplies[victim.promoted ? 'p' : victim.role] ?? 0
    }
    const score = -evaluate(child) + preference + (check ? 16 : 0)
    candidates.push({ move, child, preference, score })
  }
  candidates.sort((a, b) => b.score - a.score)
  let chosen = candidates[0].move
  let score = candidates[0].score
  let completed = 0
  for (let depth = 1; depth <= maxDepth && performance.now() < deadline; depth++) {
    let best = -INFINITY
    let selected = chosen
    try {
      for (const candidate of candidates) {
        const { child, preference } = candidate
        // Mate scores ignore the preference below. A negative preference must
        // not tighten their window or a bound can outrank a proved mate.
        const raw = -search.negamax(child, depth - 1, -INFINITY, -best + Math.max(0, preference), 1)
        candidate.score = raw + (Math.abs(raw) > MATE - 100 ? 0 : preference)
        if (candidate.score > best) {
          best = candidate.score
          selected = candidate.move
        }
      }
    } catch (error) {
      if (error === STOP) break
      throw error
    }
    chosen = selected
    score = best
    completed = depth
    if (Math.abs(best) > MATE - 100) break
    candidates.sort((a, b) => b.score - a.score)
  }
  // Crowded bughouse pockets can exhaust the clock after just one ply.
  // Quiescence misses quiet mating moves such as a rook sliding to c8.
  if (pos.variant === 'bughouse' && completed < 2) {
    const safe = ({ child }: Candidate) => !legalMoves(child).some(move => {
      const reply = advance(child, move)
      return inCheck(reply) && !legalMoves(reply).length
    })
    const first = candidates.find(c => c.move === chosen)!
    if (!safe(first)) {
      const backup = candidates.find(c => c !== first && safe(c))
      if (backup) return result(backup.move, 'search', -evaluate(backup.child) + backup.preference)
    }
  }
  return result(chosen, 'search', score, completed)
}

export function bestMove(pos: Position, level: Level, options?: SearchOptions): Move | null {
  return analyze(pos, level, options).move
}
