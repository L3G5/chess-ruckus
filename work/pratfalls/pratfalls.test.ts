import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3 } from 'three'
import { Carved, type Figure } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { restPose, type Pose, type Side } from '../choreography/model'
import { glove, opposite } from '../choreography/motion'
import { samplePratfall } from './index'

const variants = [1, 2] as const
const sides = [-1, 1] as const

test('every extra part stays on its square, mirrors and resets after seeking', () => {
  for (const kind of ['slap', 'dodge', 'mock', 'glare'] as const) for (const v of variants) {
    const at = (t: number, s: Side) => samplePratfall(kind, v, t, s)
    for (const edge of [-1, 0, 1, 2]) assert.deepEqual(at(edge, 1), restPose())
    const frame = at(.42, 1)
    at(.42, 1).left.x = 5
    at(.72, 1)
    assert.deepEqual(at(.42, 1), frame)
    for (let i = 1; i < 160; ++i) {
      const a = at(i / 160, 1), b = at(i / 160, -1)
      assert.equal(a.advance, 0)
      assert.equal(a.side, 0)
      assert.equal(a.scale, 1)
      assert.ok(a.lift >= 0 && a.lift < .72)
      assert.ok(a.aim >= 0 && a.aim <= 1)
      assert.ok(a.stretch > .5 && a.stretch < 1.3)
      for (const key of ['yaw', 'headYaw', 'roll', 'headRoll'] as const) assert.ok(a[key] === -b[key])
      for (const s of sides) {
        const left = glove(a, s), right = glove(b, opposite(s))
        assert.ok(['open', 'fist'].includes(left.gesture))
        assert.ok(left.x === -right.x && left.roll === -right.roll)
        assert.equal(left.y, right.y)
        assert.equal(left.z, right.z)
      }
    }
  }
})

function place(actor: Figure, p: Pose, s: Side) {
  actor.pose(p, 0, .22, s * Math.PI / 2, 1)
  actor.root.position.set(-.5 * s, p.lift, 0)
  actor.root.updateMatrixWorld(true)
}

test('both swings clear the other head and the clap passes below the jumping base', () => {
  for (const Rig of [Carved, Puppet]) {
    const attacker = new Rig({ id: 'A:d2', role: 'p', color: 'w' })
    const target = new Rig({ id: 'A:e7', role: 'p', color: 'b' })
    for (const s of sides) for (const v of variants) {
      for (let i = 29; i < 58; ++i) {
        const t = i / 100
        place(attacker, samplePratfall('slap', v, t, s), s)
        place(target, samplePratfall('dodge', v, t, opposite(s)), opposite(s))
        const head = new Box3().setFromObject(target.head, true)
        for (const arm of sides) {
          const hand = new Box3().setFromObject(attacker.handAnchor(arm), true)
          assert.ok(!head.intersectsBox(hand), [Rig.name, s, v, t].join(' '))
          if (i === 42 && v === 1) {
            const jumper = new Box3().setFromObject(target.root, true)
            assert.ok(hand.max.y < jumper.min.y)
          }
        }
      }
    }
  }
})

test('the clap gets applause and the backhand returns to the sender', () => {
  const clap = samplePratfall('slap', 1, .422, 1)
  assert.ok(clap.left.z > .6 && clap.right.z > .6)
  for (const t of [.686, .81]) assert.ok(samplePratfall('dodge', 1, t, -1).right.x < -.13)
  assert.ok(samplePratfall('dodge', 1, .746, -1).right.x > 0)
  assert.ok(samplePratfall('dodge', 2, .422, -1).pitch < -.7)
  assert.ok(samplePratfall('slap', 2, .422, 1).left.z > .54)
  assert.ok(samplePratfall('slap', 2, .59, 1).blink > .9)
  assert.ok(samplePratfall('slap', 2, .69, 1).lift > .23)
})

test('the queen catches a fake crown and a flourish, then calls for two bows', () => {
  for (const v of variants) {
    assert.equal(samplePratfall('glare', v, .18, -1).face, 'smug')
    assert.equal(samplePratfall('glare', v, .47, -1).face, 'angry')
    assert.equal(samplePratfall('mock', v, .48, 1).face, 'shock')
  }
  const crown = samplePratfall('mock', 1, .48, 1)
  const hidden = samplePratfall('mock', 1, .65, 1)
  const giveaway = samplePratfall('mock', 1, .775, 1)
  assert.ok(Math.min(crown.left.y, crown.right.y) > .6)
  assert.ok(Math.max(hidden.left.z, hidden.right.z) < -.35)
  assert.ok(giveaway.left.y > .5 && giveaway.right.z < -.35)
  const bow = (t: number) => samplePratfall('mock', 2, t, 1).pitch
  const cue = (t: number) => samplePratfall('glare', 2, t, -1).right.y
  for (const t of [.643, .798]) {
    assert.ok(bow(t) > .71 && cue(t) < .01)
  }
  assert.ok(bow(.726) < .32 && cue(.726) > .3)
})
