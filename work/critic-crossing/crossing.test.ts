import test from 'node:test'
import assert from 'node:assert/strict'
import { Match, fromSelection, otherBoard, type BoardId } from '../../src/game/match'
import { createPosition, kingSquare, legalMoves, parseSquare as sq, status, type Piece, type Position } from '../chess'
import { crossing, crowdedPocket, crownBack, entryCheck } from './fixtures'
import { inBlack, routes } from './routes'

const roles = ['p', 'n', 'b', 'r', 'q'] as const
const origins = { p: 'e2', n: 'g1', b: 'f1', r: 'a1', q: 'd1' }
const targets = [0, 1] as const
const letter = (target: BoardId) => target === 1 ? 'B' : 'A'

function roster(positions: Position[]) {
  return positions.flatMap(p => [...p.board, ...p.pockets.w, ...p.pockets.b])
    .filter((p): p is Piece => p !== null).map(p => p.id).sort()
}

function checkHistory(match: Match, checkAt = -1) {
  assert.deepEqual(match.initial, [createPosition('bughouse'), createPosition('bughouse', 518, 'B')])
  const starting = roster(match.initial)
  assert.equal(new Set(starting).size, 64)
  assert.equal(match.outcome, undefined)
  let previous = match.initial
  for (const [i, {board, before, result, positions}] of match.turns.entries()) {
    const other = otherBoard(board)
    assert.equal(before, previous[board])
    assert.equal(positions[board], result.position)
    assert.deepEqual(roster(positions), starting)
    assert.deepEqual(result.status, {check: i === checkAt, over: false})
    assert.deepEqual(status(positions[other]), {check: false, over: false})
    for (const index of targets) for (const side of ['w', 'b'] as const) {
      const position = positions[index]
      const king = position.board[kingSquare(position, side)]!
      assert.equal(king.id, letter(index) + (side === 'w' ? ':e1' : ':e8'))
    }
    const {captured, piece, move} = result
    if (captured) {
      assert.equal(before.board[move.capture!], captured)
      const received = positions[other].pockets[captured.color].at(-1)!
      assert.equal(received.id, captured.id)
      assert.equal(received.color, captured.color)
      assert.equal(received.role, captured.promoted ? 'p' : captured.role)
      assert.equal(received.promoted, undefined)
      assert.equal(positions[other].board, previous[other].board)
      assert.equal(positions[other].turn, previous[other].turn)
    } else {
      assert.equal(positions[other], previous[other])
    }
    if (move.drop) {
      assert.equal(piece.id, move.dropId)
      assert.equal(piece.role, move.drop)
      assert.equal(piece.color, before.turn)
      assert.ok(before.pockets[piece.color].includes(piece))
      assert.equal(positions[board].board[move.to], piece)
    }
    previous = positions
  }
  // Walk back and forward through every capture, pocket, drop and promotion.
  const record = match.turns.slice()
  for (let i = record.length - 1; i >= 0; i--) {
    assert.ok(match.undo())
    assert.equal(match.view, record[i].board)
    assert.equal(match.positions, i ? record[i - 1].positions : match.initial)
    assert.deepEqual(match.legal, legalMoves(match.home))
    assert.deepEqual(match.status(match.view), status(match.home))
  }
  assert.equal(match.undo(), false)
  for (const turn of record) {
    assert.ok(match.redo())
    assert.equal(match.positions, turn.positions)
    assert.equal(match.last(turn.board), turn)
    assert.deepEqual(match.legal, legalMoves(match.home))
  }
  assert.equal(match.redo(), false)
}

test('same actor visits the same king on three-drop routes for all five roles in both directions', () => {
  for (const role of roles) for (const target of targets) {
    const {match, id, kingId, first, middle, repeat} = crossing(role, target)
    const {turns} = match
    assert.deepEqual([first, middle, repeat], [4, 6, 14])
    assert.equal(id, letter(otherBoard(target)) + ':' + origins[role])
    assert.equal(kingId, letter(target) + ':e1')
    assert.deepEqual(turns.flatMap(({result}, i) => result.move.drop ? [i] : []), [first, middle, repeat])
    assert.deepEqual(turns.flatMap(({result}) => result.captured ? [result.captured.id] : []), [id, id, id])
    for (const i of [first, middle, repeat]) {
      const {board, result} = turns[i]
      assert.equal(board, i === middle ? otherBoard(target) : target)
      assert.equal(result.piece.id, id)
      assert.equal(result.piece.role, role)
      assert.equal(result.piece.promoted, undefined)
      const king = result.position.board[kingSquare(result.position, result.piece.color)]!
      assert.equal(king.id === kingId, i !== middle)
    }
    assert.equal(turns.slice(first + 1, repeat).filter(t => t.board === target).length, 7)
    assert.equal(match.home.board[sq('d2')]!.id, id)
    checkHistory(match)
  }
})

test('promotion and underpromotion followed by capture always return the same pawn', () => {
  for (const role of ['q', 'r', 'b', 'n'] as const) for (const target of targets) {
    const {match, id, kingId, first, promoted, captured} = crownBack(role, target)
    const {turns} = match
    assert.deepEqual([promoted, captured, first], [8, 9, 10])
    assert.equal(id, letter(otherBoard(target)) + ':a2')
    assert.equal(kingId, letter(target) + ':e1')
    assert.equal(turns[promoted].result.piece.id, id)
    assert.equal(turns[promoted].result.piece.role, 'p')
    assert.deepEqual(turns[promoted].result.position.board[sq('c8')], {id, role, color:'w', promoted:true})
    assert.equal(turns[captured].result.captured, turns[promoted].result.position.board[sq('c8')])
    assert.deepEqual(turns[first].result.piece, {id, color:'w', role:'p'})
    assert.equal(turns[first].result.san, 'P@e4')
    checkHistory(match)
  }
})

test('each checking entrance addresses the enemy king and leaves legal replies', () => {
  for (const role of roles) for (const target of targets) {
    const {match, id, kingId, first} = entryCheck(role, target)
    assert.equal(first, 6)
    assert.equal(match.turns[first].result.piece.id, id)
    assert.equal(kingId, letter(target) + ':e8')
    assert.equal(match.turns[first].result.move.drop, role)
    assert.ok(match.legal.length > 0)
    checkHistory(match, first)
  }
})

test('a selected reserve survives a second same-role delivery while its board waits', () => {
  for (const target of targets) {
    const {match, id, selected, repeat} = crowdedPocket(target)
    const prefix = letter(otherBoard(target)) + ':'
    const replay = new Match(match.options)
    for (const t of match.turns.slice(0, selected + 1)) replay.push(t.board, t.result.move, t.seed)
    const pocket = () => replay.home.pockets.w.map(p => p.id)
    assert.deepEqual(pocket(), [prefix + 'c2', id])
    const drop = fromSelection(replay.legal, {reserve: replay.home.pockets.w[1]}).find(m => m.to === sq('d2'))!
    const t = match.turns[selected + 1]
    replay.push(t.board, t.result.move, t.seed)
    assert.deepEqual(pocket(), [prefix + 'c2', id, prefix + 'a2'])
    const before = replay.positions
    assert.throws(() => replay.push(target, {...drop, dropId: prefix + 'g2'}), /No matching reserve piece/)
    assert.equal(replay.positions, before)
    assert.equal(replay.turns.length, repeat)
    assert.equal(replay.push(target, drop).result.piece.id, id)
    assert.deepEqual(pocket(), [prefix + 'c2', prefix + 'a2'])
    assert.deepEqual(replay.positions, match.positions)
    checkHistory(match)
  }
})

test('black visitors keep their roles and IDs with either board as the destination', () => {
  for (const original of routes()) {
    const mirror = inBlack(original)
    const guest = mirror.turns.find(t => t.result.move.drop)!.result.piece
    assert.equal(guest.color, 'b')
    assert.equal(guest.id[0], letter(original.away))
    for (const [i, t] of original.turns.entries()) {
      const {result} = mirror.turns[i + 2]
      assert.deepEqual(result.status, t.result.status)
      if (!t.result.move.drop) continue
      assert.equal(result.move.drop, t.result.move.drop)
      assert.equal(result.piece.id, guest.id)
      assert.equal(result.piece.color, guest.color)
    }
    const checkAt = mirror.turns.findIndex(t => t.result.status.check)
    checkHistory(mirror, checkAt)
  }
})
