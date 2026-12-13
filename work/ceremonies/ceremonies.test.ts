import assert from 'node:assert/strict'
import test from 'node:test'
import {
  actionTime, contactAt, dropAt, moveDuration, promotionAt, restPose, sampleMove, samplePartner,
  sampleVictim, type MoveSpec, type Pose,
} from '../choreography'
import { scoreMove } from '../foley/score'

const promoted = ['q','n','b','r'] as const
const delivered = ['p', ...promoted] as const
const frames = Array.from({length:121}, (_,i) => i / 120)
const seeds = [0, 43, -178, 0xdecaf]

function clean(p: Pose) {
  for (const part of [p,p.left,p.right]) for (const value of Object.values(part)) {
    if (typeof value === 'number') assert.ok(Number.isFinite(value))
  }
  assert.ok(p.scale >= 0 && p.scale <= 1.25)
  assert.ok(p.stretch >= .44 && p.stretch <= 1.46)
  assert.ok(p.lift >= 0 && p.lift <= 2.72)
  assert.notEqual(p.face, 'kiss')
  for (const glove of [p.left,p.right]) {
    assert.ok(glove.scale > 0 && glove.scale < 1.6)
    assert.notEqual(glove.gesture, 'rude')
  }
}

function sync(spec: MoveSpec, ...beats: number[]) {
  const score = scoreMove(spec, moveDuration(spec))
  for (const t of beats) {
    assert.ok(score.hits.some(hit => Math.abs(actionTime(hit.at / score.seconds, spec.slow) - t) < 1e-6))
  }
}

test('Bughouse deliveries take separate paths, land on their marked square and settle on cue', () => {
  for (const seed of seeds) {
    const drop = (role: typeof delivered[number], t: number) =>
      sampleMove({role, seed, distance:0, special:'drop'}, t)
    for (const role of delivered) {
      sync({role, seed, distance:0, special:'drop'}, .6, .886)
      let prior = drop(role, 0)
      for (const t of frames) {
        const p = drop(role,t)
        clean(p)
        assert.equal(p.advance, 1)
        if (t < dropAt) assert.ok(p.lift > 0)
        assert.ok(Math.abs(p.lift - prior.lift) < .11)
        assert.ok(Math.abs(p.side - prior.side) < .07)
        prior = p
      }
      for (const t of [dropAt,.886]) {
        const p = drop(role,t)
        assert.ok(Math.abs(p.side) < 1e-8)
        assert.equal(p.lift, 0)
        assert.equal(p.scale, 1)
      }
    }
    assert.ok(drop('p',.79).lift > .3)
    assert.ok(Math.cos(drop('n',.32).roll) < -.99)
    assert.ok(drop('b',.22).side * drop('b',.43).side < -.05)
    assert.equal(drop('r',.15).lift, drop('r',.31).lift)
    assert.ok(drop('r',.886).left.y < -.15)
    assert.ok(Math.cos(drop('q',.32).yaw) < -.94)
    assert.ok(drop('q',.32).right.x > 0 && drop('q',.32).left.x < 0)
  }
})

test('promotion hides the switch, keeps the capture duet and reveals the selected role on cue', () => {
  for (const seed of seeds) for (const captured of [undefined,...delivered]) {
    const base: MoveSpec = {role:'p', seed, distance:captured ? Math.SQRT2 : 1, captured}
    for (const promotion of promoted) {
      const spec: MoveSpec = {...base, special:'promotion', promotion}
      if (captured) {
        for (const t of [0,.32,contactAt]) {
          assert.deepEqual(sampleMove(spec,t), sampleMove(base,t))
          assert.deepEqual(sampleVictim(spec,t), sampleVictim(base,t))
        }
        // The instructor swings broadside just after the wheel comes loose.
        // The foam hand pops open just before the queen ducks.
        sync({...spec, slow:true}, captured==='n'?.515:captured==='q'?.49:.5, .78, .893, .958)
      }
      sync(spec, .78, .893, .958)
      for (const t of frames) clean(sampleMove(spec,t))
      assert.equal(sampleMove(spec,promotionAt).scale, 0)
      assert.equal(sampleMove(spec,.958).lift, 0)
      assert.deepEqual(sampleMove(spec,1), restPose(1))
      const reveal = sampleMove(spec,.893)
      assert.equal(reveal.advance, 1)
      assert.ok(reveal.scale >= 1)
      if (promotion === 'q') assert.ok(Math.max(reveal.left.y,reveal.right.y) > .45)
      if (promotion === 'n') assert.ok(reveal.pitch < -.55 && reveal.lift > .4)
      if (promotion === 'b') assert.ok(Math.abs(reveal.roll) > .28 && reveal.headRoll * reveal.roll < 0)
      if (promotion === 'r') assert.ok(sampleMove(spec,.84).stretch < .65 && reveal.stretch > 1.28)
    }
  }
})

test('Chess960 keeps the stationary file, clears the crossing and lands on both sound cues', () => {
  for (let k = 1; k <= 6; k++) for (let r = 0; r <= 7; r++) {
    if (k === r) continue
    const toK = r < k ? 2 : 6
    const toR = r < k ? 3 : 5
    if (k !== toK && r !== toR) continue
    const stationary = k === toK ? 'king' : 'rook'
    const spec: MoveSpec = {role:'k', seed:8*k+r, distance:Math.abs(k-toK), special:'castle960', stationary}
    sync(spec, .691, .827)
    for (const t of frames) {
      const king = sampleMove(spec,t)
      const rook = samplePartner(spec,t)
      clean(king)
      clean(rook)
      const gap = Math.abs(k + (toK-k)*king.advance - r - (toR-r)*rook.advance)
      if (gap < .84) assert.ok(king.lift - rook.lift > 1)
      assert.equal((stationary === 'rook' ? rook : king).side, 0)
      if (stationary === 'rook') assert.equal(rook.lift, 0)
    }
    if (stationary === 'king') assert.ok(samplePartner(spec,.47).left.y > .55)
    else assert.ok(samplePartner(spec,.47).stretch < .65)
    assert.equal(samplePartner(spec,.691).lift, 0)
    assert.equal(sampleMove(spec,.827).lift, 0)
  }
})
