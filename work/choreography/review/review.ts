/**
 * Developer contact sheets, using the same rigs and lighting as the game.
 * Run the root dev server, then open /work/choreography/review/.
 */
import {
  BoxGeometry, DefaultLoadingManager, Mesh, MeshPhongMaterial, OrthographicCamera, Scene, Vector3,
  WebGLRenderer,
} from 'three'
import { Puppet } from '../../../src/art/puppet'
import { Carved, type Figure } from '../../../src/art/carved'
import { woodMap } from '../../../src/art/finish'
import { lights } from '../../../src/art/stage'
import { footShadow } from '../../../src/art/table'
import {
  captureName, moveName, restPose, sampleMove, samplePartner, sampleReaction,
  sampleVictim, variantCount,
} from '../index'
import type { MoveSpec, Pose, Reaction, Role } from '../index'

const params = new URL(location.href).searchParams
const form = document.querySelector('form')!
for (const field of form.querySelectorAll('select, input')) {
  const input = field as HTMLInputElement
  if (params.has(input.name)) input.value = params.get(input.name)!
}
const init = new FormData(form)
const set = String(init.get('set'))
const court = init.get('style') === 'court'
const seed = Number(init.get('seed'))
const elevation = Number(init.get('el')) * Math.PI / 180
const bearing = Number(init.get('dir')) * Math.PI / 180
const opponent = bearing > 0 ? bearing - Math.PI : bearing + Math.PI
const side = Math.sin(bearing) < 0 ? -1 : 1

interface Actor {
  role: Role
  p: Pose
  mark: number
  other?: boolean
}
interface Row {
  text: string
  span?: number
  sample: (t: number) => Actor[]
}
const rows: Row[] = []
const roles: Role[] = ['p', 'n', 'b', 'r', 'q', 'k']
const addMove = (spec: MoveSpec, partner = false) => rows.push({
  text: captureName(spec) || spec.special || moveName(spec),
  span: spec.distance || 1,
  sample(t) {
    const mover = sampleMove(spec, t)
    const a: Actor = {
      role: spec.special === 'promotion' && t >= .78 ? 'q' : spec.role,
      p: mover,
      mark: mover.advance,
    }
    if (spec.captured) return [a, { role: spec.captured, p: sampleVictim(spec, t), mark: 1, other: true }]
    if (partner) {
      const rook = samplePartner(spec, t)
      return [a, { role: 'r', p: rook, mark: 1 - rook.advance, other: true }]
    }
    return [a]
  },
})
function addReaction(kind: Reaction, response: Reaction, role: Role = 'p', other: Role = 'p') {
  rows.push({
    text: [kind, response, role, other].join(' · '),
    sample(t) {
      return [
        { role, p: sampleReaction(kind, role, seed, t, side), mark: 0 },
        { role: other, p: sampleReaction(response, other, seed + 1, t, side === 1 ? -1 : 1), mark: 1, other: true },
      ]
    },
  })
}

let frames = [.15, .285, .415, .50, .593, .73, .85]
if (set === 'reactions') {
  frames = [.125, .267, .419, .519, .637, .72, .857]
  addReaction('slap', 'dodge')
  addReaction('mock', 'glare', 'p', 'q')
  addReaction('talk', 'talk', 'n', 'b')
  addReaction('talk', 'talk', 'q', 'r')
  addReaction('talk', 'talk', 'p', 'k')
} else if (set === 'ensemble') {
  addReaction('check', 'alarm', 'p', 'k')
  addReaction('check', 'alarm', 'q', 'n')
  addReaction('cheer', 'mate', 'r', 'p')
  addReaction('cheer', 'mate', 'n', 'k')
  addReaction('cheer', 'mate', 'b', 'q')
} else if (set === 'specials') {
  addMove({ role: 'k', special: 'castle', distance: 2, seed }, true)
  addMove({ role: 'k', special: 'castle960', distance: 1, seed }, true)
  addMove({ role: 'p', special: 'promotion', distance: 1, seed })
  addMove({ role: 'b', special: 'drop', distance: 0, seed })
  addReaction('shuffle', 'shuffle', 'r', 'k')
  addReaction('parcel', 'parcel', 'p', 'n')
} else if (set === 'cheeky') {
  addReaction('rude', 'glare', 'p', 'q')
  addMove({ role: 'n', captured: 'q', distance: Math.sqrt(5), seed, cheeky: true })
  addMove({ role: 'q', captured: 'n', distance: 1, seed, cheeky: true })
} else {
  const role = roles.find(r => r === set[0]) || 'p'
  const distance = role === 'n' ? Math.sqrt(5) : role === 'b' || (role === 'p' && set.endsWith(' takes')) ? Math.sqrt(2) : 1
  if (set.endsWith(' takes')) {
    for (const captured of roles.slice(0, -1)) addMove({ role, captured, distance, seed })
  } else {
    for (let variant = 0; variant < variantCount(role); variant++) addMove({ role, variant, distance, seed })
  }
}

const w = 203
const h = 171
const canvas = document.querySelector('canvas')!
const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })
renderer.setSize(w * frames.length, h * rows.length)
renderer.setScissorTest(true)
if (court) await new Promise<void>(resolve => {
  DefaultLoadingManager.onLoad = resolve
  if (woodMap().image) resolve()
})
const scene = new Scene()
lights(scene, false)
const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 30)
const axis = new Vector3(Math.sin(bearing), 0, Math.cos(bearing))
const cross = new Vector3(Math.cos(bearing), 0, -Math.sin(bearing))
const stageLeft = new Mesh(new BoxGeometry(1, .09, 1), new MeshPhongMaterial({ color: 0xf5cc87 }))
const stageRight = new Mesh(stageLeft.geometry, new MeshPhongMaterial({ color: 0xb36846 }))
stageLeft.rotation.y = stageRight.rotation.y = bearing - Math.PI / 2
scene.add(stageLeft, stageRight)
const cast = new Map<string, Figure>()
const shadows = [footShadow(), footShadow()]
scene.add(...shadows)
function put(actor: Actor, span: number) {
  const id = (actor.other ? 'd' : 'e') + actor.role
  let puppet = cast.get(id)
  if (!puppet) {
    const Rig = court ? Carved : Puppet
    puppet = new Rig({ id, role: actor.role, color: actor.other ? 'b' : 'w' })
    cast.set(id, puppet)
    scene.add(puppet.root)
  }
  const { p } = actor
  puppet.root.position.copy(axis).multiplyScalar(span * (actor.mark - .5)).addScaledVector(cross, p.side)
  const shadow = shadows[actor.other ? 1 : 0]
  shadow.position.copy(puppet.root.position)
  shadow.position.y = .005
  shadow.scale.setScalar(.96 * p.scale * Math.max(.32, 1 - p.lift * .5))
  shadow.visible = p.scale > .002
  puppet.root.position.y = p.lift
  puppet.pose(p, 0, Math.min(.9, elevation * .63), actor.other ? opponent : bearing, 1)
}
function label(where: string, text: string) {
  const node = document.createElement('div')
  node.textContent = text
  document.getElementById(where)!.append(node)
  return node
}
for (const t of frames) label('top', String(t)).style.width = w + 'px'
for (const [i, row] of rows.entries()) {
  label('labels', row.text).style.height = h + 'px'
  const span = row.span || 1
  stageLeft.position.copy(axis).multiplyScalar(-.5 * span)
  stageRight.position.copy(axis).multiplyScalar(.5 * span)
  stageLeft.position.y = stageRight.position.y = -.045
  const samples = frames.map(row.sample)
  const top = samples.reduce((max, pair) => Math.max(max, ...pair.map(a => a.p.lift)), restPose().lift)
  const center = .56 + .5 * top
  const halfH = Math.max(1.03 + .48 * top * Math.cos(elevation), (.5 * span + .69) * h / w)
  camera.left = -w / h * halfH
  camera.right = -camera.left
  camera.top = halfH
  camera.bottom = -halfH
  camera.position.set(0, Math.sin(elevation) * 8 + center, Math.cos(elevation) * 8)
  camera.lookAt(0, center, 0)
  camera.updateProjectionMatrix()
  for (const [j, actors] of samples.entries()) {
    for (const puppet of cast.values()) puppet.root.visible = false
    for (const shadow of shadows) shadow.visible = false
    for (const actor of actors) put(actor, span)
    const x = w * j
    const y = h * (rows.length - 1 - i)
    renderer.setClearColor((i + j) % 2 ? 0x354465 : 0x3f4b6b)
    renderer.setScissor(x, y, w - 1, h - 1)
    renderer.setViewport(x, y, w - 1, h - 1)
    renderer.render(scene, camera)
  }
}
document.body.dataset.ready = 'yes'
