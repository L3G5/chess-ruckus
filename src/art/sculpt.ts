import {
  BufferGeometry, CatmullRomCurve3, Color, type ColorRepresentation, CylinderGeometry, Euler,
  Float32BufferAttribute, LatheGeometry, Matrix3, Matrix4, Mesh, MeshPhongMaterial,
  Quaternion, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type Paint = ColorRepresentation
export type Point = [number, number, number]
type Shape = [number, number][]
const V = (p: Point) => new Vector3(...p)
export const tau = Math.PI * 2
export const halfPi = Math.PI * .5
const sphere = new SphereGeometry(1, 18, 12)
const smallSphere = new SphereGeometry(1, 10, 7)
const tinySphere = new SphereGeometry(1, 7, 5)
const identity: Point = [0, 0, 0]
const unit: Point = [1, 1, 1]

// Author small forms in their local frame, then bake each rigid part into a
// single indexed, vertex-painted mesh. A full hat costs the same draw call as a nose.
export class Clay {
  private points: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private indices: number[] = []

  stamp(geometry: BufferGeometry, paint: Paint, at: Point = identity, size: Point = unit,
        angle: Point = identity, shade = 0) {
    const matrix = new Matrix4().compose(V(at), new Quaternion().setFromEuler(
      new Euler(...angle, 'YXZ')), V(size))
    const normalMatrix = new Matrix3().getNormalMatrix(matrix)
    const { position, normal, occlusion } = geometry.attributes
    const offset = this.points.length / 3
    const point = new Vector3(), tint = new Color(paint)
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(matrix)
      this.points.push(point.x, point.y, point.z)
      point.fromBufferAttribute(normal, i).applyNormalMatrix(normalMatrix)
      this.normals.push(point.x, point.y, point.z)
      const light = 1 - shade * (.5 - point.y * .5)
      this.colors.push(tint.r * light, tint.g * light, tint.b * light)
    }
    // Bake the light reaching a recess into the existing vertex colors.
    // Ordinary shapes keep the same path and the final mesh needs no extra attribute.
    if (occlusion) for (let i = 0, j = offset * 3; i < position.count; i++, j += 3) {
      const light = occlusion.getX(i)
      this.colors[j] *= light
      this.colors[j + 1] *= light
      this.colors[j + 2] *= light
    }
    if (geometry.index) {
      const index = geometry.index.array
      for (let i = 0; i < index.length; i++) this.indices.push(offset + index[i])
    } else {
      for (let i = 0; i < position.count; i++) this.indices.push(offset + i)
    }
    return this
  }

  ball(c: Paint, at: Point, r: number | Point, angles: Point = identity, shade = .23) {
    const size: Point = typeof r === 'number' ? [r, r, r] : r
    const max = Math.max(...size)
    return this.stamp(max > .17 ? sphere : max > .063 ? smallSphere : tinySphere, c, at, size, angles, shade)
  }

  block(c: Paint, at: Point, size: Point, round = .02, angles: Point = identity, covered = false) {
    const box = new RoundedBoxGeometry(...size, 1, round)
    // The shoulders of the frame remain visible. Only skip the two flat top
    // triangles fully inside the moulding above, which span the entire board.
    if (covered) {
      const normal = box.attributes.normal
      const shell: number[] = []
      for (let i = 0; i < normal.count; i += 3) {
        if (normal.getY(i) > .999 && normal.getY(i+1) > .999 && normal.getY(i+2) > .999) continue
        shell.push(i, i+1, i+2)
      }
      box.setIndex(shell)
    }
    return this.stamp(box, c, at, unit, angles, .15)
  }

  lathe(c: Paint, path: Shape, at: Point = identity, angles: Point = identity, sides = 24, scale: Point = unit) {
    return this.stamp(new LatheGeometry(path.map(([r, h]) => new Vector2(r, h)), sides),
      c, at, scale, angles, .28)
  }

  tube(c: Paint, path: Point[], radius: number, sides = 7, steps = 10, caps = true) {
    const curve = new CatmullRomCurve3(path.map(V))
    this.stamp(new TubeGeometry(curve, steps, radius, sides), c, identity, unit, identity, .15)
    if (caps) {
      this.ball(c, path[0], radius)
      this.ball(c, path[path.length - 1], radius)
    }
    return this
  }

  ring(c: Paint, at: Point, radius: number, width: number, angles: Point = [halfPi, 0, 0], sides = 22) {
    return this.stamp(new TorusGeometry(radius, width, 6, sides), c, at, unit, angles, .24)
  }

  drum(c: Paint, at: Point, rTop: number, rBottom: number, h: number, angles: Point = identity, sides = 24) {
    return this.stamp(new CylinderGeometry(rTop, rBottom, h, sides), c, at, unit, angles, .22)
  }

  geometry() {
    const g = new BufferGeometry()
    g.setIndex(this.indices)
    g.setAttribute('position', new Float32BufferAttribute(this.points, 3))
    g.setAttribute('normal', new Float32BufferAttribute(this.normals, 3))
    g.setAttribute('color', new Float32BufferAttribute(this.colors, 3))
    g.computeBoundingSphere()
    return g
  }
}

const molds = new Map<string, BufferGeometry>()
export function cast(id: string, build: (model: Clay) => void) {
  let geo = molds.get(id)
  if (!geo) {
    const model = new Clay()
    build(model)
    geo = model.geometry()
    molds.set(id, geo)
  }
  return geo
}

export const porcelain = new MeshPhongMaterial({
  vertexColors: true, specular: 0x6d6264, shininess: 38,
})
// Warm bounced light along the contour, as on glazed figures.
porcelain.onBeforeCompile = shader => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `float edge = pow(1.0 - max(dot(normal, normalize(vViewPosition)), 0.0), 3.5);
     outgoingLight *= 1.0 - edge * 0.67;
     outgoingLight += edge * vec3(0.24,0.21,0.32) * max(normal.y * 0.95 - 0.13,0.0);
     #include <opaque_fragment>`,
  )
}
export const details = new MeshPhongMaterial({
  vertexColors: true, specular: 0x120f16, shininess: 17,
})

export function part(geometry: BufferGeometry, material = porcelain, shadow = true) {
  const model = new Mesh(geometry, material)
  model.castShadow = shadow
  model.receiveShadow = false
  return model
}
