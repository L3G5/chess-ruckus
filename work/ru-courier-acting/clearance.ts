import { Mesh, Vector3, type Object3D } from 'three'
import { Carved, type Figure } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { Player } from '../../src/art/player'
import { courierBits } from '../ru-couriers'
import { courierPose } from './index'
import { courierTitles } from '../ru-couriers/titles'
import { player } from '../ru-acting/cast'
import {boardPose} from '../../src/game/exchange'

// The medallion can be unpainted during a geometry-only rehearsal.
const pen = { beginPath() {}, arc() {}, fill() {}, fillText() {}, fillRect() {} }
Object.assign(globalThis, {document: {createElement: () => ({getContext: () => pen})}})
const frames = Number(process.env.FRAMES ?? 25)
const onBoard = !!process.env.ON_BOARD
const spacing = Number(process.env.SPACING ?? (onBoard ? 1 : 1.14))
const seeds = process.argv.slice(2).map(Number)
if (!seeds.length) seeds.push(43)

function extent(obj: Object3D,eyes?:Vector3[]) {
  let distance=Infinity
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
      if(eyes) for(const eye of eyes){
        const dx=eye.x-u,dy=eye.y-v,dz=eye.z-w
        distance=Math.min(distance,dx*dx+dy*dy+dz*dz)
      }
      left = Math.min(left, u)
      right = Math.max(right, u)
      bottom = Math.min(bottom, v)
      top = Math.max(top, v)
      front = Math.max(front, w)
      back = Math.min(back, w)
    }
  })
  return { left, right, top, bottom, front, back, eye:Math.sqrt(distance) }
}

function measure(figure: Figure) {
  const head = extent(figure.head)
  const role=figure.piece.role
  const eyes= [-1,1].map(side=>{
    const horse=role==='n'
    if(figure instanceof Puppet) {
      const z=horse?.321:role==='r'?.296:role==='p'?.263:.27
      return new Vector3((horse?.11:.086)*side,horse?.049:.013,z).applyMatrix4(figure.head.matrixWorld)
    }
    if(figure.mask)return new Vector3(side*.067,.006,.042).applyMatrix4(figure.mask.matrixWorld)
    return new Vector3(side*.066,0,.139).applyMatrix4(figure.head.matrixWorld)
  })
  const a = extent(figure.handAnchor(-1),eyes), b = extent(figure.handAnchor(1),eyes)
  const hands = {
    left: Math.min(a.left, b.left), right: Math.max(a.right, b.right),
    top: Math.max(a.top, b.top), bottom: Math.min(a.bottom, b.bottom),
  }
  const self = Math.max(a.left - b.right, b.left - a.right, a.bottom - b.top,
    b.bottom - a.top, a.back - b.front, b.back - a.front)
  return {head, hands, self, eye:Math.min(a.eye,b.eye), left:a.eye,right:b.eye}
}

console.log('Frames per line', frames + 1, 'Mark spacing', spacing, 'Seeds', seeds)
for (const style of ['festival', 'court', 'medieval', 'modern'] as const) {
  if(process.env.STYLE && style!==process.env.STYLE) continue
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
    if (Number.isNaN(value)) throw Error(mark+' '+label)
    if (process.env.DETAIL && label === (process.env.METRIC || 'hands gap') && value < Number(process.env.LIMIT ?? .03) && label!==mark.split(" ")[0]) record(mark.split(' ')[0], value)
  }
  for (const key of Object.keys(courierBits) as (keyof typeof courierBits)[]) for (const seed of seeds) for(const exchange of courierBits[key].keys()) {
    if(process.env.ONLY && !process.env.ONLY.split(',').includes(key+'-'+exchange))continue
    const [,,guest,bRole,friendly] = courierTitles[key]
    const guests = key==='deliverAgain' ? ['p','b','q','r','n'] as const : [guest]
    for(const aRole of guests) {
      const reversed = seed % 2 === 0
      const left = actor(player(aRole, !reversed, seed % 3 !== 0))
      const right = actor(player(bRole, friendly?!reversed:reversed, seed % 3 === 0))
      for (const line of [0,1] as const) for (let f = 0; f <= frames; f++) {
        const t = f / frames
        mark = [key+"-"+exchange, line, t.toFixed(3), seed,aRole].join(' ')
        for (const [index, model] of [left, right].entries()) {
          const s = index ? -1 : 1
          const {pose,reveal}=onBoard?boardPose(key,exchange,index?1:0,line,t,s,seed):
            {pose:courierPose(key,exchange,index?1:0,line,t,s,seed),reveal:1}
          model.pose(pose, 0, .348 * .63 + .016, s * Math.PI / 2, reveal)
          model.root.position.set(-spacing * s / 2, pose.lift, 0)
          model.root.updateMatrixWorld(true)
        }
        const a = measure(left), b = measure(right)
        if(process.env.EYES&&Math.min(a.eye,b.eye)<.051) console.log(mark,[a.left,a.right,b.left,b.right].map(i=>i.toFixed(3)).join(" "))
        record('own eye to glove', Math.min(a.eye,b.eye))
        if (process.env.FULL) {
          const x=extent(left.root),y=extent(right.root)
          record('ground', Math.min(x.bottom,y.bottom))
          if(process.env.EDGES && y.left-x.right<.026) {
            const limits=[x.right,y.left,a.hands.right,b.hands.left,a.head.right,b.head.left]
            console.log(mark,limits.map(i=>i.toFixed(3)).join(' '))
          }
          record('actor gap', y.left-x.right)
        }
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
  }
  console.log(style, count, 'paired frames')
  for (const [key, result] of minimum) console.log(key.padEnd(26), result.value.toFixed(4), result.mark)
  for(const label of ['hands gap','hands to opposite head','hands above board','heads gap','ground','actor gap']) {
    if((minimum.get(label)?.value ?? 0) < -.001)process.exitCode=1
  }
  for (const figure of cast.values()) figure.dispose()
}
