import assert from 'node:assert/strict'
import test from 'node:test'
import { anecdotes } from '../anekdot'
import { restPose, type Pose } from '../choreography/model'
import { sketchPose } from './index'

const actors = [0, 1] as const
const sides = [1, -1] as const

function valid(p: Pose) {
  assert.equal(p.aim, 1)
  assert.equal(p.advance, 0)
  assert.equal(p.side, 0)
  assert.equal(p.scale, 1)
  assert.ok(p.lift >= 0 && p.lift <= .48)
  assert.ok(p.blink >= 0 && p.blink <= 1)
  assert.ok(p.stretch > .58 && p.stretch < 1.4)
  for (const channel of [p, p.left, p.right]) {
    for (const value of Object.values(channel)) {
      if (typeof value === 'number') assert.ok(Number.isFinite(value))
    }
  }
  assert.notEqual(p.left.gesture, 'rude')
  assert.notEqual(p.right.gesture, 'rude')
}

test('Each sketch is seekable and continuous at every change of speaker', () => {
  for (const {id, lines} of anecdotes) for (const actor of actors) for (const s of sides) {
    for (let i = 0; i < lines.length; ++i) {
      const at = (t: number) => sketchPose(id, actor, i, t, s, 43)
      const mid = at(.421)
      assert.deepEqual(at(-1), at(0))
      assert.deepEqual(at(2), at(1))
      assert.deepEqual(mid, at(.421), id)
      assert.notDeepEqual(at(.18), at(.72), id + ' frozen ' + i)
      if (i) assert.deepEqual(at(0), sketchPose(id, actor, i-1, 1, s, 43), id)
    }
  }
})

test('Both performers stay on their marks, with mirrored roles and safe gestures', () => {
  for (const {id, lines} of anecdotes) for (let i = 0; i < lines.length; ++i) {
    for (const seed of [0, 43]) for (const actor of actors) for (let f = 0; f <= 20; ++f) {
      const a = sketchPose(id, actor, i, f/20, 1, seed)
      const b = sketchPose(id, actor, i, f/20, -1, seed)
      valid(a)
      valid(b)
      assert.ok(Math.abs(a.headYaw + b.headYaw) < 1e-9, id)
      assert.ok(Math.abs(a.roll + b.roll) < 1e-9, id)
      assert.ok(Math.abs(a.right.x + b.left.x) < 1e-9, id)
      assert.equal(a.right.gesture, b.left.gesture)
      assert.equal(a.blink, b.blink)
      assert.equal(a.face, b.face)
    }
  }
})

test('The eye test, jump, sleep switch, workload and return land on their own cues', () => {
  assert.ok(sketchPose('just-asking', 1, 0, .374, -1, 0).lift > .25)
  assert.equal(sketchPose('lights-out', 1, 0, 0, -1, 0).blink, 1)
  assert.equal(sketchPose('lights-out', 0, 4, 1, 1, 0).blink, 1)
  const covered = sketchPose('eye-test', 1, 5, 1, -1, 43)
  assert.equal(covered.blink, 1)
  assert.ok(covered.left.y > .3 && covered.right.y > .3)
  assert.ok(sketchPose('work-party', 1, 2, .95, -1, 43).stretch < .81)
  for (const actor of actors) assert.equal(sketchPose('farewell', actor, 3, 1, actor ? -1 : 1, 0).face, 'smile')
})

test('Invalid selections fall back safely, and the sampler never shares mutable state', () => {
  assert.deepEqual(sketchPose('missing', 0, 2, 0, 1, 0), restPose())
  assert.deepEqual(sketchPose('fork', 0, -1, 0, 1, 0), restPose())
  const take = () => sketchPose('fork', 0, 1, .2, 1, 7)
  const old = take()
  old.left.x = 88
  assert.notEqual(take().left.x, 88)
})
