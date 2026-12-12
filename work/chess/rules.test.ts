import assert from 'node:assert/strict'
import test from 'node:test'
import {
  backRank, createPosition, fromFen, inCheck, legalMoves, parseSquare as sq, play,
  squareName, status, toFen, transfer,
} from './index'
import { advance } from './game'
import type { Move, Position, Role } from './types'

function perft(pos: Position, depth: number): number {
  const moves = legalMoves(pos)
  if (depth === 1) return moves.length
  return moves.reduce((sum, m) => sum + perft(advance(pos, m), depth - 1), 0)
}

function line(pos: Position, moves: string) {
  const san: string[] = []
  for (const text of moves.split(' ')) {
    const move: Move = { from: sq(text.slice(0, 2)), to: sq(text.slice(2, 4)), promotion: text[4] as Role }
    const played = play(pos, move)
    san.push(played.san)
    pos = played.position
  }
  return { position: pos, san }
}

test('known legal move trees including pins, castling, en passant and underpromotions', () => {
  const cases: [Position, number[]][] = [
    [createPosition(), [20, 400, 8902, 197281]],
    [fromFen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1'), [48, 2039, 97862]],
    [fromFen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1'), [14, 191, 2812, 43238]],
    [fromFen('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1'), [6, 264, 9467]],
    [fromFen('rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8'), [44, 1486, 62379]],
  ]
  for (const [pos, expected] of cases) {
    const frozen = structuredClone(pos)
    for (let i = 0; i < expected.length; i++) assert.equal(perft(pos, i + 1), expected[i])
    assert.deepEqual(pos, frozen)
  }
})

test('all 960 distinct Scharnagl starts round-trip with both pairs of castling rights', () => {
  const ranks = new Set<string>()
  for (let i = 0; i < 960; i++) {
    const rank = backRank(i).join('')
    ranks.add(rank)
    assert.equal(Math.abs(rank.indexOf('b') - rank.lastIndexOf('b')) % 2, 1)
    assert.ok(rank.indexOf('r') < rank.indexOf('k') && rank.lastIndexOf('r') > rank.indexOf('k'))
    const pos = createPosition('chess960', i)
    assert.deepEqual(fromFen(toFen(pos), 'chess960'), pos)
  }
  assert.equal(ranks.size, 960)
  assert.equal(backRank(0).join(''), 'bbqnnrkr')
  assert.equal(backRank(518).join(''), 'rnbqkbnr')
  assert.equal(backRank(959).join(''), 'rkrnnqbb')
  for (const i of [-1, 0.25, NaN, 960]) assert.throws(() => backRank(i))
})

test('ordinary and unusual Chess960 castling moves preserve both identities', () => {
  for (const rank of ['4K2R', '5KR1', '6KR', '4KR2', '5K1R', '1K5R']) {
    const pos = fromFen('4k3/8/8/8/8/8/8/' + rank + ' w K - 0 1', 'chess960')
    const move = legalMoves(pos).find(m => m.castle === 'king')!
    const played = play(pos, move)
    assert.equal(played.san, 'O-O')
    assert.equal(played.position.board[sq('g1')], pos.board[move.from!])
    assert.equal(played.position.board[sq('f1')], pos.board[move.rookFrom!])
    assert.equal(played.position.board.filter(Boolean).length, 3)
    assert.deepEqual(played.position.castling.w, { king: null, queen: null })
    if (rank === '5K1R') {
      assert.equal(legalMoves(pos).filter(m => m.to === sq('g1') && m.from === sq('f1')).length, 2)
      assert.equal(play(pos, { from: sq('f1'), to: sq('g1') }).san, 'Kg1')
    }
  }
  const pos = fromFen('4k3/8/8/8/8/8/8/rRK5 w B - 0 1', 'chess960')
  assert.equal(inCheck(pos), false)
  assert.equal(legalMoves(pos).some(m => m.castle), false, 'rook cannot expose a stationary king')
  const transit = fromFen('4kr2/8/8/8/8/8/8/1K5R w H - 0 1', 'chess960')
  assert.equal(legalMoves(transit).some(m => m.castle), false, 'king cannot cross an attacked file')
})

test('notation disambiguation uses only other legal movers', () => {
  const both = fromFen('7k/8/8/8/8/1N6/8/1N3N1K w - - 0 1')
  assert.equal(line(both, 'b1d2').san[0], 'Nb1d2')
  assert.equal(line(both, 'b3d2').san[0], 'N3d2')
  assert.equal(line(both, 'f1d2').san[0], 'Nfd2')
  const pinned = fromFen('1r5k/8/8/8/8/1N6/8/1K3N2 w - - 0 1')
  assert.equal(line(pinned, 'f1d2').san[0], 'Nd2')
})

test('en passant records the actual victim and cannot expose the king', () => {
  const pos = line(createPosition(), 'e2e4 a7a6 e4e5 d7d5').position
  const played = play(pos, { from: sq('e5'), to: sq('d6') })
  assert.equal(played.move.capture, sq('d5'))
  assert.equal(played.captured?.id, 'A:d7')
  assert.equal(played.san, 'exd6')
  assert.equal(played.position.board[sq('d5')], null)
  assert.equal(played.position.ep, null)
  const pinned = fromFen('4k3/8/8/r4pPK/8/8/8/8 w - f6 0 1')
  assert.equal(legalMoves(pinned).some(m => m.to === sq('f6')), false)
  assert.equal(pinned.history[0], fromFen(toFen(pinned).replace('f6', '-')).history[0])
  assert.notEqual(pos.history[0], fromFen(toFen(pos).replace('d6', '-')).history[0])
})

test('checkmate, stalemate and automatic single-player draws', () => {
  const fool = line(createPosition(), 'f2f3 e7e5 g2g4 d8h4')
  assert.deepEqual(fool.san, ['f3', 'e5', 'g4', 'Qh4#'])
  assert.deepEqual(status(fool.position), { over: true, check: true, winner: 'b', reason: 'checkmate' })
  assert.throws(() => play(fool.position, { from: sq('e2'), to: sq('e3') }))
  assert.equal(status(fromFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')).reason, 'stalemate')
  assert.equal(status(fromFen('7k/6b1/8/8/8/8/8/KB6 w - - 0 1')).over, false)
  assert.equal(status(fromFen('7k/6b1/8/8/8/8/8/K1B5 w - - 0 1')).reason, 'insufficient')
  assert.equal(status(fromFen('7k/8/8/8/8/8/8/KNN5 w - - 0 1')).over, false)
  const quiet = fromFen('7k/8/8/8/8/8/8/KR6 w - - 99 71')
  assert.equal(status(line(quiet, 'b1c1').position).reason, 'fifty-move')
  const two = line(createPosition(), 'g1f3 g8f6 f3g1 f6g8').position
  assert.equal(status(two).over, false)
  const three = line(two, 'g1f3 g8f6 f3g1 f6g8').position
  assert.equal(status(three).reason, 'threefold')
})

test('two-board bughouse transfer, role filtering and exact drop identity', () => {
  const a = line(createPosition('bughouse'), 'e2e4 d7d5').position
  const b = createPosition('bughouse', 518, 'B')
  const taken = play(a, { from: sq('e4'), to: sq('d5') })
  assert.equal(taken.captured?.id, 'A:d7')
  const one = transfer(b, taken.captured!)
  assert.equal(one.turn, 'w')
  assert.equal(one.pockets.b.length, 1)
  assert.equal(b.pockets.b.length, 0)
  assert.equal(legalMoves(one).some(m => m.drop), false)
  assert.throws(() => transfer(one, taken.captured!))
  const afterMove = line(one, 'e2e4').position
  const two = transfer(afterMove, { id: 'A:c7', color: 'b', role: 'p' })
  const drops = legalMoves(two).filter(m => m.drop === 'p')
  assert.equal(drops.length, 32)
  assert.ok(drops.every(m => m.to >= 8 && m.to < 56))
  const drop = { from: null, to: sq('e5'), drop: 'p' } as const
  assert.throws(() => play(two, { ...drop, dropId: 'A:g7' }))
  const played = play(two, { ...drop, dropId: 'A:c7' })
  assert.equal(played.position.board[sq('e5')]?.id, 'A:c7')
  assert.equal(played.position.pockets.b[0].id, 'A:d7')
  assert.equal(played.san, 'P@e5')
  assert.equal(two.pockets.b.length, 2)
  assert.equal(play(two, drop).piece.id, 'A:d7', 'first reserve piece by default')
})

test('promoted bughouse pieces revert to their original pawn on transfer', () => {
  const pos = fromFen('1r5k/P7/8/8/8/8/8/7K w - - 0 1', 'bughouse')
  for (const promotion of ['q', 'r', 'b', 'n'] as const) {
    const promoted = play(pos, { from: sq('a7'), to: sq('a8'), promotion })
    assert.equal(promoted.position.board[sq('a8')]?.promoted, true)
    assert.match(toFen(promoted.position), /~/)
    const taken = play(promoted.position, { from: sq('b8'), to: sq('a8') })
    const other = transfer(createPosition('bughouse', 518, 'B'), taken.captured!)
    assert.deepEqual(other.pockets.w, [{ id: 'A:a7', color: 'w', role: 'p' }])
    assert.equal(taken.captured?.role, promotion)
  }
})

test('bughouse drops can block check or give mate and bare kings can receive pieces', () => {
  const defense = fromFen('k3r3/8/8/8/8/8/8/4K3[N] w - - 0 1', 'bughouse')
  assert.equal(inCheck(defense), true)
  const squares = legalMoves(defense).filter(m => m.drop).map(m => squareName(m.to))
  assert.deepEqual(squares, ['e2', 'e3', 'e4', 'e5', 'e6', 'e7'])
  const attack = fromFen('7k/8/5K2/8/8/8/8/8[Q] w - - 111 80', 'bughouse')
  assert.equal(status(attack).over, false)
  const mate = play(attack, { from: null, drop: 'q', to: sq('g7') })
  assert.equal(mate.san, 'Q@g7#')
  assert.equal(mate.status.reason, 'checkmate')
})

test('fixtures reject malformed inputs and ignore untrusted capture metadata', () => {
  assert.throws(() => fromFen('8/8/8/8/8/8/8/8 w - - 0 1'))
  assert.throws(() => fromFen('k7/8/8/8/8/8/8/7K w K - 0 1'))
  assert.throws(() => sq('z4'))
  assert.throws(() => squareName(-1))
  const pos = createPosition()
  assert.throws(() => play(pos, { from: sq('e2'), to: sq('e5') }))
  const played = play(pos, { from: sq('e2'), to: sq('e4'), capture: sq('e8') })
  assert.equal(played.captured, undefined)
  assert.equal(played.position.board[sq('e8')]?.role, 'k')
})
