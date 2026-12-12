import { moveName, sampleMove, variantCount, type Role } from '../choreography'

/** Compare the base tracks without using any angles, costumes, hands or props.
 * Fixed seed for every variant, one-square moves for the king and pawn.
 * A square spans 60–80 px on a desktop. Distances here are in 3D. */
export const roles: Role[] = ['p', 'n', 'b', 'r', 'q', 'k']
const travel = { p: 1, n: Math.sqrt(5), b: Math.sqrt(8), r: 3, q: 3, k: 1 }

export function compare(role: Role, seed = 43) {
  const distance = travel[role]
  const moves = Array.from({ length: variantCount(role) }, (_, variant) => {
    const spec = { role, seed, variant, distance }
    const samples = Array.from({ length: 81 }, (_, i) => sampleMove(spec, .08 + i / 100))
    return { name: moveName(spec), samples }
  })
  const distinct = (field:'advance'|'lift'|'side') =>
    new Set(moves.map(({samples}) => samples.map(p => p[field].toFixed(3)).join(' '))).size
  const pairs = moves.flatMap((a, i) => moves.slice(i + 1).map(b => {
    const squares = a.samples.map((p, j) => {
      const q = b.samples[j]
      return ((p.advance - q.advance) * distance) ** 2 + (p.lift - q.lift) ** 2 + (p.side - q.side) ** 2
    })
    return { names: [a.name, b.name].join(' / '), rms: Math.sqrt(squares.reduce((a,b)=>a+b) / squares.length),
      max: Math.sqrt(Math.max(...squares)) }
  })).sort((a,b)=>a.rms-b.rms)
  return { role, advance: distinct('advance'), lift: distinct('lift'), side: distinct('side'),
    min: pairs[0].rms, median: pairs[Math.floor(pairs.length/2)].rms,
    small: pairs.filter(p=>p.rms<.08).length, nearest: pairs[0].names, pairs }
}
if (process.argv[1]?.endsWith('/measure.ts')) {
  console.table(roles.map(role => {
    const {pairs, min, median, ...other} = compare(role)
    if (process.argv.includes('--pairs')) console.table(pairs.slice(0, 4))
    return { ...other, min: min.toFixed(3), median: median.toFixed(3) }
  }))
}
