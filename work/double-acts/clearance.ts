/**
 * Development geometry probe. A positive horizontal gap guarantees clearance.
 * A negative gap can also indicate depth separation. Inspect flagged frames
 * with render.mjs before changing the performance.
 */
import { Mesh, type Object3D } from 'three'
import type { Piece } from '../chess/types'
import { Puppet } from '../../src/art/puppet'
import { Carved, type Figure } from '../../src/art/carved'
import { Player } from '../../src/art/player'
import { sampleConversation } from './index'
import { pairs } from './cast'

// Skip drawing the flat printed chess symbol. Keep the medallion geometry.
const pen = { beginPath() {}, arc() {}, fill() {}, fillText() {}, fillRect() {} }
Object.assign(globalThis, { document: { createElement: () => ({ getContext: () => pen }) } })

function extent(node: Object3D) {
  let lo = Infinity, hi = -Infinity, low = Infinity, high = -Infinity
  node.traverseVisible(child => {
    if (!(child instanceof Mesh)) return
    const m = child.matrixWorld.elements
    const c = child.geometry.attributes.position.array
    for (let i = 0; i < c.length; i += 3) {
      const x = m[0] * c[i] + m[4] * c[i+1] + m[8] * c[i+2] + m[12]
      const y = m[1] * c[i] + m[5] * c[i+1] + m[9] * c[i+2] + m[13]
      lo = Math.min(lo, x)
      hi = Math.max(hi, x)
      low = Math.min(low, y)
      high = Math.max(high, y)
    }
  })
  return { lo, hi, low, high }
}

const seeds = process.argv.slice(2).map(Number)
if (!seeds.length) seeds.push(43)
for (const style of ['festival', 'court', 'medieval', 'modern'] as const) {
  const cast = new Map<string, Figure>()
  const make = (piece: Piece) => {
    if (!cast.has(piece.id)) {
      cast.set(piece.id, style === 'court' ? new Carved(piece) :
        style === 'festival' ? new Puppet(piece) : new Player(piece, style))
    }
    return cast.get(piece.id)!
  }
  const min = new Map<string, {value:number, pair:string, t:number, seed:number}>()
  for (const {a, b, left, right} of pairs) {
    const A = make(left), B = make(right)
    for (const seed of seeds) for (let frame = 0; frame <= 100; frame++) {
      const t = frame / 100
      function record(label:string, value:number) {
        if (value < (min.get(label)?.value ?? Infinity)) {
          min.set(label, {value, pair: a + '/' + b, t, seed})
        }
      }
      for (const model of [A, B]) {
        const reply = model === B
        const s = reply ? -1 : 1
        const pose = sampleConversation(model.piece.role, reply ? left.role : right.role, seed, t, reply, s, reply ? b : a)
        model.pose(pose, 0, .348 * .63 + .5 * .032, s * Math.PI / 2, 1)
        model.root.position.set(-.5 * s, pose.lift, 0)
        model.root.updateMatrixWorld(true)
      }
      const lh = extent(A.head), rh = extent(B.head)
      const l = [extent(A.handAnchor(-1)), extent(A.handAnchor(1))]
      const r = [extent(B.handAnchor(-1)), extent(B.handAnchor(1))]
      const xmax = Math.max(l[0].hi, l[1].hi), xmin = Math.min(r[0].lo, r[1].lo)
      record('hands to heads', Math.min(rh.lo - xmax, xmin - lh.hi))
      record('heads', rh.lo - lh.hi)
      record('hands', xmin - xmax)
      record('hands above floor', Math.min(...[...l, ...r].map(e => e.low)))
      record('negative height', -Math.max(lh.high, rh.high))
      record('negative half width', -Math.max(-lh.lo, rh.hi, ...l.map(e => -e.lo), ...r.map(e => e.hi)))
    }
  }
  console.log(style)
  for (const [label, {value, pair, t, seed}] of min) console.log(label, value.toFixed(4), pair, t, seed)
  for (const figure of cast.values()) figure.dispose()
}
