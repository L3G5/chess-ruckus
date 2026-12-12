/** Run from root with `node --import tsx work/chess/verification/differential.ts [gamesPerMode]`. */
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import {
  createPosition, fromFen, inCheck, legalMoves, play, squareName, toFen, transfer,
} from '../index'
import { insufficient } from '../game'
import type { Move, Position, Variant } from '../types'

function uci(pos: Position, move: Move): string {
  if (move.from === null) return move.drop!.toUpperCase() + '@' + squareName(move.to)
  const to = pos.variant === 'chess960' && move.castle ? move.rookFrom! : move.to
  return squareName(move.from) + squareName(to) + (move.promotion ?? '')
}

function canonical(fen: string): string {
  return fen.replace(/\[([a-z]*)\]/i, (_, pocket: string) => '[' + [...pocket].sort().join('') + ']')
}

function check(pos: Position, fen: string, expected: string[]) {
  const moves = legalMoves(pos)
  assert.equal(canonical(toFen(pos)), canonical(fen))
  assert.deepEqual(moves.map(m => uci(pos, m)).sort(), expected, fen)
  comparisons++
  moveCount += moves.length
  return moves
}

const python = spawn('python3', [
  fileURLToPath(new URL('reference.py', import.meta.url)), process.argv[2] || '32',
], { stdio: ['ignore', 'pipe', 'inherit'] })
const result = new Promise<number | null>(resolve => python.once('close', resolve))
let boards: Position[] = []
let comparisons = 0
let moveCount = 0
let plays = 0
const counts = { castles: 0, promotions: 0, ep: 0, transfers: 0, drops: 0, mates: 0 }

try {
  for await (const line of createInterface({ input: python.stdout })) {
    const row = JSON.parse(line)
    if (row[0] === 'start') {
      const variant: Variant = row[1]
      boards = [fromFen(row[2], variant, 'A'), fromFen(row[2], variant, 'B')]
    } else if (row[0] === 'verify') {
      const [, variant, index, fen, legal, checked, dead] = row
      const pos = index === null ? fromFen(fen, variant) : createPosition(variant, index)
      check(pos, fen, legal)
      assert.equal(inCheck(pos), checked, fen)
      assert.equal(insufficient(pos), dead, fen)
    } else {
      const [, index, fen, legal, choice, san] = row
      const pos = boards[index]
      const moves = check(pos, fen, legal)
      const move = moves.find(m => uci(pos, m) === choice)!
      const played = play(pos, move)
      assert.equal(played.san, san, fen + ' ' + choice)
      boards[index] = played.position
      plays++
      if (move.castle) counts.castles++
      if (move.promotion) counts.promotions++
      if (move.capture !== undefined && move.to !== move.capture) counts.ep++
      if (move.drop) counts.drops++
      if (played.status.reason === 'checkmate') counts.mates++
      if (pos.variant === 'bughouse' && played.captured) {
        counts.transfers++
        boards[1 - index] = transfer(boards[1 - index], played.captured)
        const pieces = boards.flatMap(b => [...b.board, ...b.pockets.w, ...b.pockets.b])
        assert.equal(new Set(pieces.flatMap(p => p ? [p.id] : [])).size, 64)
      }
    }
  }
} catch (error) {
  python.kill()
  throw error
}
assert.equal(await result, 0)
console.log({ comparisons, moveCount, plays, ...counts })
