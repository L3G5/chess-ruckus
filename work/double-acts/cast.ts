/* Common fixtures for contact sheets, geometry and the numerical tests. */
import { createPosition, type Piece } from '../chess/index'
import { companyFor } from '../writers-room/cast'
import { rivals } from '../writers-room/rivals'

const boards = [createPosition('bughouse'), createPosition('bughouse', 518, 'B')]
const people = companyFor(boards)
const byName = new Map<string, Piece>()
for (const { board } of boards) for (const piece of board) {
  if (piece) byName.set(people.get(piece.id)!.name, piece)
}

export const pairs = Object.entries(rivals).flatMap(([a, partners]) =>
  Object.keys(partners).map(b => ({
    a, b, left: byName.get(a)!, right: byName.get(b)!,
  })))
