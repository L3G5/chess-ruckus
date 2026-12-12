// Play through the positions behind five scenes with the game's own move rules.
import assert from 'node:assert/strict'
import { fromFen, parseSquare as sq, play, transfer } from '../chess'
import type { Played, Position, Role } from '../chess'

const move = (p: Position, from: string, to: string, promotion?: Role) =>
  play(p, {from: sq(from), to: sq(to), promotion})
const board = (id: string, fen: string) => fromFen(fen + ' - - 0 1', 'bughouse', id)
function deliver(p: Position, other: Played, drop: Role, square: string) {
  assert.ok(other.captured)
  const next = play(transfer(p, other.captured), {from: null, to: sq(square), drop})
  assert.equal(next.piece.id, other.captured.id)
  assert.equal(next.piece.color, other.captured.color)
  return next
}

// The pawn belongs to the photographer. It can uncover a check by its own rook.
const portrait = move(fromFen('7k/8/8/8/r1p4K/8/8/8 b - - 0 1'), 'c4', 'c3')
assert.equal(portrait.san, 'c3+')

// The right rook goes to f1 without waking the king.
const snooze = play(fromFen('4k3/8/8/8/8/8/8/R5KR w H - 0 1', 'chess960'),
  {from: sq('g1'), to: sq('g1'), castle: 'king'})
assert.equal(snooze.san, 'O-O')
assert.equal(snooze.position.board[sq('g1')]?.id, 'A:g1')
assert.equal(snooze.position.board[sq('f1')]?.id, 'A:h1')

// The hitchhiker ends up next to the king, blocking a rook check.
const knight = move(board('A', 'r6k/8/8/8/N7/8/8/7K b'), 'a8', 'a4')
const ride = deliver(board('B', '7k/8/8/8/8/8/8/r6K w'), knight, 'n', 'g1')
assert.equal(ride.san, 'N@g1')

// The promotion lasts for a single ply.
const crowned = move(board('A', '7k/8/8/8/8/8/p7/1R5K b'), 'a2', 'a1', 'q')
const caught = move(crowned.position, 'b1', 'a1')
const reset = deliver(board('B', '7k/8/8/8/8/8/8/7K b'), caught, 'p', 'a2')
assert.equal(caught.captured?.role, 'q')
assert.equal(reset.piece.role, 'p')

// Two opposing black rooks keep finding the same white pawn on separate boards.
const one = move(board('A', 'r6k/8/8/8/P7/8/8/7K b'), 'a8', 'a4')
const toB = deliver(board('B', 'r6k/8/8/8/8/8/8/7K w'), one, 'p', 'a4')
const two = move(toB.position, 'a8', 'a4')
const toA = deliver(one.position, two, 'p', 'a3')
const three = move(toA.position, 'a4', 'a3')
assert.equal(three.captured?.id, 'A:a4')

for (const [name, moves] of Object.entries({
  portrait: [portrait], snooze: [snooze], hitch: [knight, ride],
  promotion: [crowned, caught, reset], shuttle: [one, toB, two, toA, three],
})) console.log(name, moves.map(m => m.san).join(' '))
