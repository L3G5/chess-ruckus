import { Group, Matrix4, Vector3, type Object3D } from 'three'
import type { Figure } from '../../src/art/carved'
import type { PropFrame } from '../props/frame'

export const up = new Vector3(0, 1, 0)
export const along = new Vector3(1, 0, 0)
export const ivory = '#fff3cc', coal = '#212039', cherry = '#e93836', amber = '#ffbb28'
export const teal = '#058888', sky = '#78d5f3', mint = '#bedf38', walnut = '#66351f'

export function assembly(parent: Group, name: string) {
  const obj = new Group()
  obj.name = name
  parent.add(obj)
  return obj
}

export function atGrip(c: PropFrame, out: Vector3) {
  return out.copy(c.palm(c.s, c.human ? .042 : .046, .019))
}

export function onHead(obj: Object3D, actor: Figure, up: number) {
  obj.quaternion.copy(actor.head.quaternion)
  obj.position.copy(actor.head.position)
  obj.translateY(up)
}

export function sizeOf(c: PropFrame) {
  return Math.cbrt(Math.abs(c.root.matrix.determinant()))
}

/** Joint positions and stem direction in the same space as both figures. */
export function betweenHands(c: PropFrame, out: Vector3, rise: number, forward: number) {
  out.copy(c.between(0, 0))
  out.y += rise
  out.z += forward
  return out.applyMatrix4(c.root.matrix)
}

export function shaft(obj: Object3D, from: Vector3, to: Vector3, dir: Vector3, width = 1) {
  dir.subVectors(to, from)
  const length = dir.length()
  obj.visible = length > .001 && width > .001
  obj.position.copy(from).lerp(to, .5)
  obj.quaternion.setFromUnitVectors(up, dir.normalize())
  obj.scale.set(width, length, width)
}

/** A world-space floor prop can inherit the actor's yaw, independent of the tilt. */
export function heading(matrix: Matrix4) {
  const e = matrix.elements
  return Math.atan2(e[8], e[10])
}

/** The dial, doll and booth play to the same side as the actors. A standalone
 * rehearsal without a view defaults to a left-to-right crossing. */
export function house(a: PropFrame, b: PropFrame) {
  return a.facing ?? Math.atan2(b.foot.x-a.foot.x, b.foot.z-a.foot.z)-Math.PI/2
}
