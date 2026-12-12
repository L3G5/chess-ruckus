import { createPosition, type Piece } from '../chess'
import { companyFor } from '../writers-room/cast'

const boards = [createPosition('bughouse'),createPosition('bughouse',518,'B')]
const players=companyFor(boards)
export const cast=boards.flatMap(b=>b.board).filter((p):p is Piece=>!!p).map(piece=>({
  piece, name:players.get(piece.id)!.name,
}))
