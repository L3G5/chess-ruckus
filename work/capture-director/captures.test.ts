import assert from 'node:assert/strict'
import test from 'node:test'
import { captureName, sampleMove, sampleVictim, type MoveSpec, type Pose, type Role } from '../choreography'

const roles: Role[] = ['p', 'n', 'b', 'r', 'q', 'k']
const distance = { p: Math.SQRT2, n: Math.sqrt(5), b: Math.sqrt(8), r: 3, q: 3, k: 1 }
const scenes: MoveSpec[] = roles.flatMap(role =>
  roles.slice(0, -1).map(captured => ({ role, captured, distance: distance[role], seed: 43 })))

// Round to a visible fraction of a square. Ignore scale and handedness.
function silhouette(p: Pose) {
  return [p.lift, p.side, p.stretch, p.pitch, p.roll, p.yaw, p.aim]
    .map(value => Math.round(10 * Math.abs(value)))
}

test('each role varies its approach for all five opponents', () => {
  for (const role of roles) {
    const paths = scenes.filter(scene => scene.role === role).map(scene =>
      [.19, .3, .47].flatMap(t => silhouette(sampleMove(scene, t))).join(','))
    assert.equal(new Set(paths).size, 5, role)
  }
})

test('captures have different exits even without gloves, faces or dialogue', () => {
  const exits = new Set<string>()
  for (const scene of scenes) {
    const key = [.55, .59, .63].flatMap(t => silhouette(sampleVictim(scene, t))).join(',')
    assert.ok(!exits.has(key), captureName(scene))
    exits.add(key)
  }
  assert.equal(exits.size, 30)
})

test('captures sustain the exchange through contact and leave the square clear', () => {
  for (const scene of scenes) for (const seed of [12, 43, 2709]) {
    const spec = { ...scene, seed }
    const label = captureName(spec)
    assert.equal(sampleVictim(spec, .5).scale, 1, label)
    assert.ok(sampleVictim(spec, .57).scale > .77, label)
    assert.equal(sampleVictim(spec, .8).scale, 0, label)
    const landing = spec.role === 'n' ? .749 : spec.role === 'q' ? .864 : .795
    assert.equal(sampleMove(spec, landing).advance, 1, label)
    assert.equal(sampleVictim(spec, landing).scale, 0, label)
  }
})
