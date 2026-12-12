import { strict as assert } from 'node:assert'
import test from 'node:test'
import { restPose, type Side } from '../choreography/model'
import { TAU } from '../choreography/motion'
import { street } from '../ru-street'
import type { Seat } from './actor'
import { streetPose } from './index'

const bits = [...street.slap, ...street.mock]
const part = (id: string, seat: Seat, t: number, s: Side = seat ? -1 : 1) => streetPose(id, seat, t, s, 43)
const A = (id: string, t: number) => part(id, 0, t)
const B = (id: string, t: number) => part(id, 1, t)

test('Each part can be scrubbed or skipped. Both performers stay on their marks and go home', () => {
  const takes = new Set<string>()
  for (const { id } of bits) for (const seat of [0, 1] as const) {
    for (const end of [-1, 0, 1, 2, NaN]) assert.deepEqual(part(id, seat, end), restPose())
    const hold = part(id, seat, .813)
    part(id, seat, .813).left.y = 9
    part(id, seat, .17)
    assert.deepEqual(part(id, seat, .813), hold)
    assert.notEqual(hold.face, 'neutral')
    const frames = []
    for (let k = 1; k < 128; k++) {
      const p = part(id, seat, k / 128)
      assert.equal(p.scale, 1)
      assert.equal(p.advance, 0)
      assert.equal(p.side, 0)
      assert.ok(p.blink >= 0 && p.blink <= 1)
      assert.ok(p.aim >= 0 && p.aim <= 1)
      assert.ok(p.stretch > .59 && p.stretch < 1.33)
      assert.ok(p.lift >= 0 && p.lift < .45)
      if (k % 9 === 1) frames.push(p)
    }
    takes.add(JSON.stringify(frames))
  }
  assert.equal(takes.size, 28)
  for (const bad of ['', '?', 'constructor', '__proto__']) assert.deepEqual(A(bad, .4), restPose())
})

test('The same gestures and expressions work when the two squares trade places', () => {
  for (const { id } of bits) for (const seat of [0, 1] as const) for (let k = 1; k < 96; k++) {
    const p = part(id, seat, k / 96, 1)
    const q = part(id, seat, k / 96, -1)
    for (const key of ['headYaw', 'headRoll', 'yaw', 'roll'] as const) assert.ok(p[key] === -q[key])
    for (const key of ['headPitch', 'pitch', 'face', 'aim', 'lift', 'blink', 'stretch'] as const) {
      assert.equal(p[key], q[key])
    }
    for (const [a, b] of [[p.left, q.right], [p.right, q.left]]) {
      assert.ok(a.x === -b.x && a.roll === -b.roll)
      assert.equal(a.y, b.y)
      assert.equal(a.z, b.z)
      assert.equal(a.gesture, b.gesture)
      assert.equal(a.scale, b.scale)
    }
  }
})

test('Snowball shield, elastic recoil and feather sneeze each have a visible cause', () => {
  assert.ok(A('snowball', .39).right.y > .4)
  assert.ok(B('snowball', .36).right.y < 0 && B('snowball', .53).right.y > .55)
  assert.ok(A('snowball', .69).stretch < .8 && A('snowball', .69).headPitch < -.2)
  assert.ok(A('string', .28).right.scale < .75 && A('string', .5).left.scale < .75)
  assert.ok(A('string', .62).right.x > .24)
  assert.ok(A('string', .78).right.x < -.4 && A('string', .78).left.x > .4)
  assert.ok(A('pillow', .36).right.y > .35 && B('pillow', .36).blink === 1)
  assert.equal(A('pillow', .69).face, 'kiss')
  assert.ok(A('pillow', .813).blink > .99 && B('pillow', .813).blink === 0)
})

test('The goalie taps twice. The doll settles before its opponent', () => {
  assert.ok(B('keeper', .426).lift > .12)
  assert.ok(A('keeper', .47).left.z > .3)
  for (const t of [.63, .75]) assert.ok(B('keeper', t).right.x < B('keeper', .69).right.x - .17)
  assert.equal(A('keeper', .766).face, 'sad')
  const tilts = [.43, .55, .65, .74].map(t => B('rocker', t).roll)
  assert.ok(tilts[0] < -.78 && tilts[1] > .56 && tilts[2] < -.31 && tilts[3] === 0)
  assert.ok(A('rocker', .81).roll > .38)
})

test('The winner counts exactly three blinks. Three claps end with four palms on heads', () => {
  const closed = Array.from({ length: 201 }, (_, i) => A('blink', i / 200).blink > .52)
  assert.equal(closed.filter((v, i) => v && !closed[i - 1]).length, 3)
  for (const t of [.56, .66, .76]) {
    assert.ok(A('blink', t).blink > .99)
    assert.ok(B('blink', t).left.y < B('blink', t + .043).left.y - .1)
    assert.equal(B('blink', t).blink, 0)
  }
  for (const actor of [A, B]) {
    for (const t of [.31, .43, .54]) assert.ok(actor('ladushki', t).aim > .9)
    const p = actor('ladushki', .83)
    assert.ok(p.left.y > .5 && p.right.y > .5)
  }
  assert.equal(A('ladushki', .84).face, 'oops')
  assert.equal(B('ladushki', .84).face, 'smile')
})

test('The judge revises the score. Two bites leave both palms empty. The frog escapes the kiss', () => {
  assert.equal(B('marks', .45).face, 'angry')
  assert.ok(A('marks', .5).lift > .15)
  assert.ok(A('marks', .8).right.y > A('marks', .3).right.y + .2)
  for (const t of [.57, .685]) assert.ok(A('bublik', t).blink > .95)
  assert.equal(A('bublik', .8).right.gesture, 'open')
  assert.equal(B('bublik', .8).left.gesture, 'point')
  assert.equal(B('frog', .61).face, 'kiss')
  assert.ok(A('frog', .68).lift > .32 && A('frog', .78).stretch < .75)
})

test('The stamp interrupts the drum. The hand leaves the pawn’s lips to silence the puppet', () => {
  for (const [t, hand] of [[.19, 'right'], [.35, 'left']] as const) {
    const p = A('drum', t)[hand]
    assert.ok(Math.abs(p.y - .09) < .001 && Math.abs(p.z - .25) < .001)
  }
  assert.ok(B('drum', .53).stretch < .84)
  assert.ok(A('drum', .59).lift > .23 && A('drum', .68).stretch < .72)
  const own = A('puppet', .578).left, toy = A('puppet', .784).left
  assert.ok(own.x < .28 && toy.x > .4 && toy.y > own.y + .1 && toy.z > own.z + .17)
})

test('Two complete turns stop without rewinding. The pawn keeps its own jaw shut as the queen yawns', () => {
  for (const s of [1, -1] as const) {
    const wind = (t: number) => part('whirligig', 0, t, s).yaw * s
    assert.ok(wind(.44) > TAU && wind(.44) < 1.05 * TAU)
    assert.equal(wind(.94), TAU * 2)
    assert.ok(Math.abs(Math.sin(wind(.9999))) < 1e-8)
  }
  assert.ok(A('yawn', .36).pitch < -.35 && B('yawn', .36).pitch === 0)
  assert.ok(B('yawn', .81).pitch < -.35 && A('yawn', .81).right.y > .5)
})
