import { Mesh, type Object3D } from 'three'
import { Carved, type Figure } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { Player } from '../../src/art/player'
import { liveBits } from '../ru-live'
import { pair } from './pairs'
import { player } from '../ru-acting/cast'
import { livePose } from './index'
import {boardPose} from '../../src/game/exchange'

// The medallion can be unpainted during a geometry-only rehearsal.
const pen = { beginPath() {}, arc() {}, fill() {}, fillText() {}, fillRect() {} }
Object.assign(globalThis, {document: {createElement: () => ({getContext: () => pen})}})
const frames = Number(process.env.FRAMES ?? 25)
const onBoard = !!process.env.ON_BOARD
const spacing = Number(process.env.SPACING ?? (onBoard ? 1 : 1.14))
const seeds = process.argv.slice(2).map(Number)
if (!seeds.length) seeds.push(43)

function extent(obj: Object3D) {
  let left = Infinity, right = -Infinity, top = -Infinity, bottom = Infinity
  let front = -Infinity, back = Infinity
  obj.traverseVisible(mesh => {
    if (!(mesh instanceof Mesh)) return
    const m = mesh.matrixWorld.elements, xyz = mesh.geometry.attributes.position.array
    for (let i = 0; i < xyz.length; i += 3) {
      const x = xyz[i], y = xyz[i + 1], z = xyz[i + 2]
      const u = m[0] * x + m[4] * y + m[8] * z + m[12]
      const v = m[1] * x + m[5] * y + m[9] * z + m[13]
      const w = m[2] * x + m[6] * y + m[10] * z + m[14]
      left = Math.min(left, u)
      right = Math.max(right, u)
      bottom = Math.min(bottom, v)
      top = Math.max(top, v)
      front = Math.max(front, w)
      back = Math.min(back, w)
    }
  })
  return { left, right, top, bottom, front, back }
}

function measure(figure: Figure) {
  const head = extent(figure.head)
  const a = extent(figure.handAnchor(-1)), b = extent(figure.handAnchor(1))
  const hands = {
    left: Math.min(a.left, b.left), right: Math.max(a.right, b.right),
    top: Math.max(a.top, b.top), bottom: Math.min(a.bottom, b.bottom),
  }
  const self = Math.max(a.left - b.right, b.left - a.right, a.bottom - b.top,
    b.bottom - a.top, a.back - b.front, b.back - a.front)
  return {head, hands, self}
}

console.log('Frames per line', frames + 1, 'Mark spacing', spacing, 'Seeds', seeds)
for (const style of ['festival', 'court', 'medieval', 'modern'] as const) {
  const cast = new Map<string, Figure>()
  const actor = (piece: ReturnType<typeof player>) => {
    if (!cast.has(piece.id)) {
      const figure = style === 'court' ? new Carved(piece)
        : style === 'festival' ? new Puppet(piece) : new Player(piece, style)
      cast.set(piece.id, figure)
    }
    return cast.get(piece.id)!
  }
  const minimum = new Map<string, {value: number, mark: string}>()
  let mark = '', count = 0
  function record(label: string, value: number) {
    if ((minimum.get(label)?.value ?? Infinity) > value) minimum.set(label, { value, mark })
    if (process.env.DETAIL && label === (process.env.METRIC || 'hands gap') && value < .03) record(mark.split(' ')[0], value)
  }
  for (const key of Object.keys(liveBits) as (keyof typeof liveBits)[]) for (const seed of seeds) for(const exchange of liveBits[key].keys()) {
    const roles = pair(key, exchange, seed)
    const reversed = seed % 2 === 0
    const left = actor(player(roles[0], !reversed, seed % 3 !== 0))
    const right = actor(player(roles[1], reversed, seed % 3 === 0))
    for (const line of [0,1] as const) for (let f = 0; f <= frames; f++) {
      const t = f / frames
      mark = [key+"-"+exchange, line, t.toFixed(3), seed].join(' ')
      for (const [index, model] of [left, right].entries()) {
        const s = index ? -1 : 1
        const {pose,reveal}=onBoard?boardPose(key,exchange,index?1:0,line,t,s,seed):
          {pose:livePose(key,exchange,index?1:0,line,t,s,seed),reveal:1}
        model.pose(pose, 0, .348 * .63 + .016, s * Math.PI / 2, reveal)
        model.root.position.set(-spacing * s / 2, pose.lift, 0)
        model.root.updateMatrixWorld(true)
      }
      const a = measure(left), b = measure(right)
      record('hands gap', b.hands.left - a.hands.right)
      record('hands to opposite head', Math.min(b.head.left - a.hands.right, b.hands.left - a.head.right))
      record('heads gap', b.head.left - a.head.right)
      record('hands above board', Math.min(a.hands.bottom, b.hands.bottom))
      record('self hands AABB', Math.min(a.self, b.self))
      record('negative top', -Math.max(a.hands.top, b.hands.top, a.head.top, b.head.top))
      record('negative half width', -Math.max(b.hands.right, b.head.right, -a.hands.left, -a.head.left))
      ++count
    }
  }
  console.log(style, count, 'paired frames')
  for (const [key, result] of minimum) console.log(key.padEnd(26), result.value.toFixed(4), result.mark)
  for (const figure of cast.values()) figure.dispose()
}
