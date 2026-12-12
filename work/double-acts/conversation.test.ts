import assert from 'node:assert/strict'
import test from 'node:test'
import { restPose, type Pose, type Side } from '../choreography/model'
import { sampleConversation as play } from './index'
import { pairs } from './cast'

function check(p: Pose) {
  assert.equal(p.advance, 0)
  assert.equal(p.side, 0)
  assert.equal(p.scale, 1)
  assert.ok(0 <= p.blink && p.blink <= 1)
  assert.ok(0 <= p.aim && p.aim <= 1)
  assert.ok(0 <= p.lift && p.lift < .45)
  assert.ok(.6 < p.stretch && p.stretch < 1.25)
  for (const track of [p, p.left, p.right]) for (const value of Object.values(track)) {
    if (typeof value === 'number') assert.ok(Number.isFinite(value))
  }
  for (const hand of [p.left, p.right]) {
    assert.ok(['fist', 'open', 'point'].includes(hand.gesture))
    assert.ok(hand.scale > 0 && hand.scale < 1.3)
  }
}

test('every named rivalry remains stationary, finite, family-friendly and scrubbable', () => {
  assert.ok(pairs.length >= 68)
  for (const {a, b, left, right} of pairs) for (const reply of [true, false]) {
    const actor = reply ? right.role : left.role
    const other = reply ? left.role : right.role
    const name = reply ? b : a
    const sample = (t: number, seed: number, s: Side = reply ? -1 : 1) =>
      play(actor, other, seed, t, reply, s, name)
    for (const t of [-1, 0, 1, 2]) assert.deepEqual(sample(t, 0), restPose())
    const before = sample(.58, -1)
    const replay = sample(.58, -1)
    replay.left.x = 300
    replay.right.x = 300
    assert.deepEqual(before, sample(.58, -1))
    for (const seed of [0, 2, 3, 7, 43]) {
      for (let i = 1; i < 100; i++) check(sample(i / 100, seed))
    }
  }
})

test('the same performance mirrors on opposite marks and accepts stand-ins', () => {
  for (const role of ['p', 'n', 'b', 'r', 'q', 'k'] as const) {
    for (const answer of [false, true]) for (const seed of [0, 3, 8, 21, 142]) {
      for (const t of [.066, .231, .37, .47, .59, .68, .737, .821, .904, .98]) {
        const a = play(role, 'q', seed, t, answer, 1)
        const b = play(role, 'q', seed, t, answer, -1)
        check(a)
        for (const k of ['lift', 'pitch', 'headPitch', 'face', 'blink', 'stretch', 'aim'] as const) {
          assert.equal(a[k], b[k])
        }
        for (const k of ['roll', 'headRoll', 'yaw', 'headYaw'] as const) {
          assert.equal(a[k] + b[k], 0)
        }
        for (const [l, r] of [[a.left, b.right], [a.right, b.left]]) {
          assert.equal(l.x + r.x, 0)
          assert.equal(l.roll + r.roll, 0)
          assert.deepEqual([l.y, l.z, l.gesture, l.scale], [r.y, r.z, r.gesture, r.scale])
        }
      }
    }
  }
})

test('the speaker changes, an answer lands, and a silent take follows', () => {
  const dot = (t: number) => play('p', 'p', 7, t, false, 1, 'Dot')
  const sal = (t: number) => play('p', 'p', 7, t, true, -1, 'Sal')
  assert.equal(dot(.21).left.gesture, 'open')
  assert.equal(sal(.21).right.gesture, 'fist')
  assert.ok(sal(.31).stretch > 1.03)
  assert.equal(dot(.61).left.gesture, 'fist')
  assert.equal(sal(.61).right.gesture, 'open')
  const camera = sal(.61)
  assert.ok(Math.abs(camera.yaw - Math.PI / 2 * camera.aim + camera.headYaw) < .1)
  assert.equal(dot(.9).face, 'sad')
  assert.equal(sal(.9).face, 'smug')
  assert.ok(dot(.9).stretch < .84)
})

test('a pawn can jump, inspect an empty palm or test a chair without changing the rig', () => {
  const lou = (t: number) => play('p', 'p', 43, t, false, 1, 'Lou')
  const len = (t: number) => play('p', 'p', 43, t, false, 1, 'Len')
  const bo = (t: number) => play('p', 'p', 43, t, true, -1, 'Bo')
  assert.ok(lou(.212).lift > .28)
  assert.ok(lou(.31).stretch < .86)
  assert.equal(len(.161).left.gesture, 'open')
  assert.ok(len(.161).headPitch > .31)
  assert.ok(bo(.624).stretch < .7)
  const takes = new Set(Array.from({length: 32}, (_, seed) =>
    JSON.stringify(play('p', 'n', seed, .9, false, 1, 'Len'))))
  assert.ok(takes.size >= 3)
})
