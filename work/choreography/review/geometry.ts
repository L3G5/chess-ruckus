/**
 * Development geometry probe. Run with
 * node --import tsx work/choreography/review/geometry.ts
 *
 * Check clearance using the production actor matrices and actual mesh vertices.
 * Positive projected separation guarantees separation in 3D. A negative
 * result can be a false positive and is a cue to check the matching stills.
 */
import { Mesh, type Object3D } from 'three'
import { Puppet } from '../../../src/art/puppet'
import { Carved, type Figure } from '../../../src/art/carved'
import {
  captureName, moveName, sampleMove, samplePartner, sampleReaction, sampleVictim, variantCount,
} from '../index'
import type { MoveSpec, Pose, Reaction, Role } from '../index'

const roles: Role[] = ['p', 'n', 'b', 'r', 'q', 'k']
const cache = new Map<string, Figure>()
const Rig = process.argv.includes('--court') ? Carved : Puppet
function pose(role: Role, p: Pose, x: number, bearing: number, other = false) {
  const id = (other ? 'A:c' : 'A:f') + role
  let actor = cache.get(id)
  if (!actor) {
    actor = new Rig({ id, color: other ? 'b' : 'w', role })
    cache.set(id, actor)
  }
  const theta = other ? (bearing > 0 ? bearing - Math.PI : bearing + Math.PI) : bearing
  actor.pose(p, -bearing + Math.PI / 2, .59, theta, 1)
  actor.root.position.set(x, p.lift, -p.side)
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
function print(message: string) {
  console.log(message)
  const sorted = Array.from(low.values()).sort((a, b) => a.gap - b.gap).slice(0, 12)
  for (const { clip, gap, t, angle } of sorted) {
    console.log(clip.padEnd(31), gap.toFixed(4), 'at', t.toFixed(3), 'bearing', angle)
  }
  low.clear()
}

const frames = Array.from({ length: 101 }, (_, i) => i / 100)
const seed = Number(process.argv.slice(2).find(arg => !arg.startsWith('--')) || 43)
const sweep = process.argv.includes('--sweep')
const reactions: Reaction[] = ['slap', 'dodge', 'mock', 'glare', 'rude', 'cheer', 'check', 'alarm', 'mate', 'talk', 'parcel', 'shuffle']
for (const role of roles) {
  for (let variant = 0; variant < variantCount(role); variant++) {
    const spec = { role, seed, distance: 1, variant }
    for (const t of frames) {
      const p = pose(role, sampleMove(spec, t), 0, Math.PI / 2)
      record(moveName(spec), interval(p.root, 1).lo, t, 90)
    }
  }
  for (const kind of reactions) {
    if (['slap', 'dodge', 'mock', 'rude'].includes(kind) && role !== 'p') continue
    if (kind === 'glare' && role !== 'q') continue
    for (const t of frames) {
      const p = pose(role, sampleReaction(kind, role, seed, t), 0, Math.PI / 2)
      record(role + ' ' + kind, interval(p.root, 1).lo, t, 90)
    }
  }
}
print('Board clearance, quiet moves and reactions')
for (const role of roles) for (const captured of roles.slice(0, -1)) {
  const distance = role === 'n' ? Math.sqrt(5) : 1
  const spec = { role, seed, captured, distance }
  const desc = captureName(spec)!
  for (const t of frames) {
    const p = pose(role, sampleMove(spec, t), 0, Math.PI / 2)
    const v = pose(captured, sampleVictim(spec, t), 1, Math.PI / 2, true)
    record(desc + ' mover', interval(p.root, 1).lo, t, 90)
    record(desc + ' partner', interval(v.root, 1).lo, t, 90)
  }
}
print('Board clearance, captures')
for (const angle of [-180, -135, -90, -45, 0, 45, 90, 135, 180]) {
  const dir = angle * Math.PI / 180
  const s = angle < 0 ? -1 : 1
  for (const t of frames.filter(t => t >= .22 && t < .64)) {
    const a = pose('p', sampleReaction('slap', 'p', seed, t, s), 0, dir)
    const b = pose('p', sampleReaction('dodge', 'p', seed, t, -s as 1 | -1), 1, dir, true)
    const children = a.root.children[0].children
    const glove = children[children.length - (s > 0 ? 1 : 2)]
    record('Slap at ' + angle, separation(glove, b.root), t, angle)
  }
}
print('Failed slap, glove against actor')
for (const angle of [-180, -135, -90, -45, 0, 45, 90, 135, 180]) {
  const dir = angle * Math.PI / 180
  for (const role of roles) for (const captured of roles.slice(0, -1)) {
    const distance = role === 'n' ? Math.sqrt(5) : 1
    const spec: MoveSpec = { role, seed, captured, distance }
    for (const t of (sweep ? frames.filter(t => t < .74 && t >= .15) : [.39, .441, .489, .531, .564, .59])) {
      const p = sampleMove(spec, t)
      const a = pose(role, p, distance * p.advance, dir)
      const b = pose(captured, sampleVictim(spec, t), distance, dir, true)
      record(captureName(spec)!, separation(a.head, b.head), t, angle)
    }
  }
}
print('Capture duets, head against head')
for (const special of ['castle', 'castle960'] as const) for (const t of frames) {
  const spec: MoveSpec = { role: 'k', seed, distance: 1, special }
  const p = sampleMove(spec, t)
  const v = samplePartner(spec, t)
  const a = pose('k', p, p.advance, Math.PI / 2)
  const b = pose('r', v, 1 - v.advance, Math.PI / 2, true)
  record(special, separation(a.root, b.root), t, 90)
}
print('Castling clearance, crossing')
