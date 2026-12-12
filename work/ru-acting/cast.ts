import type { Piece, Role } from '../chess/types'

/** Small deterministic cast for the offline contact sheets and geometry checks. */
export function player(role: Role, white: boolean, alternate = false): Piece {
  const file = { p: 'bd', n: 'bg', b: 'cf', r: 'ah', q: 'dd', k: 'ee' }[role][Number(alternate)]
  const rank = role === 'p' ? (white ? '2' : '7') : (white ? '1' : '8')
  return { id: 'A:' + file + rank, color: white ? 'w' : 'b', role }
}
