import assert from 'node:assert/strict'
import test from 'node:test'
import { inCheck, kingSquare, opposite, type Reason } from '../chess'
import { KING } from '../chess/geometry'
import { attacks } from '../chess/legal'
import { finales } from './index'
import { rehearsal } from './positions'

test('both actors can be found in a played example for each finale', () => {
  const draws: Record<string, Reason> = {
    quiet: 'stalemate', repeat: 'threefold', fifty: 'fifty-move', bare: 'insufficient',
  }
  for (const {id, cast} of finales) {
    const { start, position, steps, firstColor, result } = rehearsal(id)
    const last = steps[steps.length - 1]
    const { board, turn } = position
    const king = kingSquare(position)
    assert.equal(inCheck(start, opposite(start.turn)), false, id)
    assert.equal(board[king]?.role, cast[1], id)
    assert.equal(last.piece.color, firstColor, id)
    if (cast[0] === 'k') assert.equal(board[kingSquare(position, firstColor)]?.role, 'k', id)

    if (id === 'resign') {
      assert.equal(result.over, false, 'B chooses to resign in a live game')
      continue
    }
    if (draws[id]) {
      assert.equal(result.reason, draws[id], id)
      assert.equal(result.winner, undefined, id)
      continue
    }

    assert.equal(result.reason, 'checkmate', id)
    assert.equal(result.winner, firstColor, id)
    const checking = board.filter((p, sq) =>
      p?.color === firstColor && attacks(board, sq, p.role, firstColor, king))
    assert.equal(checking.length, id === 'double' ? 2 : 1, id)
    if (cast[0] !== 'k') assert.equal(checking[0]?.role, cast[0], id)

    if (id === 'smother') assert.ok(KING[king].every(sq => board[sq]?.color === turn))
    if (id === 'scholar') {
      assert.ok(board.some((p, sq) =>
        p?.role === 'b' && p.color === firstColor && attacks(board, sq, p.role, p.color, last.move.to)))
    }
    if (id === 'fool') assert.equal(steps.length, 4)
    if (id === 'hatch') assert.equal(last.move.promotion, 'n')
    if (id === 'castle') assert.equal(board[last.move.rookTo!], checking[0])
    if (id === 'rush') assert.ok(last.move.drop)
  }
})
