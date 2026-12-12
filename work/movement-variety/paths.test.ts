import assert from 'node:assert/strict'
import test from 'node:test'
import { moveDuration, sampleMove, variantCount } from '../choreography'
import { compare, roles } from './measure'

test('quiet moves for each role are distinct even with hands, props and turns hidden', () => {
  for (const role of roles) for (const seed of [0, 43, 248, 68772]) {
    const paths = compare(role, seed)
    assert.equal(paths.advance, variantCount(role), role + ' travel at seed ' + seed)
    // Over a tenth of a square between the closest paths at typical distances.
    // Keep a small tolerance for easing changes.
    assert.ok(paths.min > .09, paths.nearest + ' at seed ' + seed + ' RMS ' + paths.min)
  }
})

test('knight routines lift before crossing a crown and finish on their square', () => {
  for (let variant = 0; variant < variantCount('n'); variant++) for (const seed of [0, 43, 248, 68772]) {
    const spec = { role: 'n' as const, distance: Math.sqrt(5), variant, seed }
    let prior = sampleMove(spec, 0)
    for (let i = 1; i <= 240; i++) {
      const p = sampleMove(spec, i / 240)
      if (p.advance >= .25 && p.advance <= .75) {
        assert.ok(p.lift > 1.365, 'knight ' + variant + ' lift ' + p.lift)
      }
      assert.ok(p.advance >= prior.advance && p.advance - prior.advance < .024)
      assert.ok(Math.abs(p.lift - prior.lift) < .112)
      prior = p
    }
    assert.equal(prior.advance, 1)
    assert.equal(prior.lift, 0)
    assert.equal(prior.side, 0)
  }
})

test('at 30 fps a long move at normal speed never jumps over a whole square', () => {
  for (const role of ['b', 'r', 'q'] as const) {
    const distance = role === 'r' ? 7 : Math.sqrt(98)
    for (let variant = 0; variant < variantCount(role); variant++) for (const seed of [0, 16, 42, 43, 248]) {
      const spec = { role, distance, variant, seed }
      const frames = Math.round(1.28 * moveDuration(spec)) * 30 / 1000
      let previous = 0
      for (let i = 1; i <= Math.ceil(frames); i++) {
        const progress = sampleMove(spec, i / frames).advance
        assert.ok(Math.abs(progress - previous) * distance < 1, role + variant + ' at ' + seed)
        previous = progress
      }
      assert.equal(previous, 1)
    }
  }
})
