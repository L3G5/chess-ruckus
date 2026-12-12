// Adapted from ../encore/check.ts to exercise the third take through production samplers.
/**
 * Development geometry probe. Run with
 * node --import tsx work/ru-staging/check.ts 12 43 44 --sweep
 *
 * Check clearance using the production actor matrices and actual mesh vertices.
 * Positive projected separation guarantees separation in 3D. A negative
 * result can be a false positive and is a cue to check the matching stills.
 */
import { Mesh, type Object3D } from 'three'
import { Puppet } from '../../src/art/puppet'
import { Player } from '../../src/art/player'
import { Carved, type Figure } from '../../src/art/carved'
import {
  captureName, sampleMove, sampleVictim,
} from '../choreography/index'
import type { MoveSpec, Pose, Role } from '../choreography/index'

const roles: Role[] = ['p', 'n', 'b', 'r', 'q', 'k']
const cache = new Map<string, Figure>()
const args = typeof window === 'undefined' ? process.argv.slice(2) : new URL(import.meta.url).searchParams.getAll('arg')
const era = args.includes('--modern') ? 'modern' : args.includes('--medieval') ? 'medieval' : undefined
const Rig = args.includes('--court') ? Carved : Puppet
function pose(role: Role, p: Pose, x: number, bearing: number, other = false) {
  const id = (other ? 'A:c' : 'A:f') + role
  let actor = cache.get(id)
  if (!actor) {
    const piece = { id, color: other ? 'b' as const : 'w' as const, role }
    actor = era ? new Player(piece, era) : new Rig(piece)
    cache.set(id, actor)
  }
  const theta = other ? (bearing > 0 ? bearing - Math.PI : bearing + Math.PI) : bearing
  actor.pose(p, -bearing + Math.PI / 2, elevation, theta, 1)
  actor.root.position.set(x, p.lift, (other ? 1 : -1) * p.side)
  actor.root.updateMatrixWorld(true)
  return actor
}

function interval(root: Object3D, axis: 0 | 1 | 2) {
  let lo = Infinity, hi = -Infinity
  root.traverseVisible(child => {
    if (!(child instanceof Mesh)) return
    const m = child.matrixWorld.elements
    const c = child.geometry.attributes.position.array
    const x = m[axis], y = m[4 + axis], z = m[8 + axis], d = m[12 + axis]
    for (let i = 0; i < c.length; i += 3) {
      const p = c[i] * x + c[i + 1] * y + c[i + 2] * z + d
      if (p < lo) lo = p
      if (p > hi) hi = p
    }
  })
  return { lo, hi }
}
function separation(a: Object3D, b: Object3D) {
  let distance = -Infinity
  for (const axis of [0, 1, 2] as const) {
    const aa = interval(a, axis), bb = interval(b, axis)
    distance = Math.max(distance, aa.lo - bb.hi, bb.lo - aa.hi)
  }
  return distance
}
type Finding = { clip: string, gap: number, t: number, angle: number }
const low = new Map<string, Finding>()
function record(clip: string, gap: number, t: number, angle: number) {
  const prior = low.get(clip)
  if (!prior || prior.gap > gap) low.set(clip, { clip, gap, t, angle })
}
function report(message: string) {
  const all = [...low.values()].sort((a, b) => a.gap - b.gap)
  const flagged = all.filter(f => f.gap < -1e-6)
  console.log(era ?? Rig.name, message, flagged.length, 'flagged of', all.length, 'minimum gap', all[0].gap.toFixed(4))
  for (const { clip, gap, t, angle } of flagged) {
    console.log(clip.padEnd(31), gap.toFixed(4), 'at', t.toFixed(3), 'bearing', angle)
  }
  low.clear()
}

const elevation = Number(args.find(arg => arg.startsWith('--elevation='))?.split('=')[1] ?? 34) * Math.PI / 180
const seeds = args.filter(arg => !arg.startsWith('--')).map(Number)
if (!seeds.length) seeds.push(43)
const frames = Array.from({ length: 101 }, (_, i) => i / 100)
const contact = args.includes('--sweep') ? frames.filter(t => t < .78 && t >= .1) : [.39, .441, .489, .531, .564, .59]
const distances = { p: Math.SQRT2, n: Math.sqrt(5), b: Math.SQRT2, r: 1, q: 1, k: 1 }

for (const seed of seeds) {
  const specs: MoveSpec[] = roles.flatMap(role => roles.slice(0, -1).map(captured =>
    ({ role, seed, captured, distance: distances[role], interlude: true })))
  for (const spec of specs) {
    const desc = captureName(spec)!
    for (const t of frames) {
      const a = pose(spec.role, sampleMove(spec, t), 0, Math.PI / 2)
      const b = pose(spec.captured!, sampleVictim(spec, t), 1, Math.PI / 2, true)
      record(desc + ' mover', interval(a.root, 1).lo, t, 90)
      record(desc + ' partner', interval(b.root, 1).lo, t, 90)
    }
  }
  report('board clearance, seed ' + seed)
  for (const spec of specs) for (const t of contact) {
    const mover = sampleMove(spec, t)
    const victim = sampleVictim(spec, t)
    if (victim.scale < .002) continue
    for (const angle of [-180, -135, -90, -45, 0, 45, 90, 135, 180]) {
      const dir = angle * Math.PI / 180
      const a = pose(spec.role, mover, spec.distance * mover.advance, dir)
      const b = pose(spec.captured!, victim, spec.distance, dir, true)
      record(captureName(spec)!, separation(a.head, b.head), t, angle)
    }
  }
  report('head separation, seed ' + seed)
}
