import {routinesByRole,ordinaryMoves} from '../../tests/expected'
import assert from 'node:assert/strict'
import test from 'node:test'
import {
  captureName, contactAt, dropAt, moveDuration, moveName, moveVariant,
  promotionAt, reactionDuration, restPose, sampleIdle, sampleMove, samplePartner,
  sampleReaction, sampleVictim, variantCount, rotationSize,
} from './index'
import type { MoveSpec, Pose, Reaction, Role } from './index'

const roles: Role[] = ['p', 'n', 'b', 'r', 'q', 'k']
const seeds = [41, 2709, -178, 0, 0xdeadbeef]
const distance: Record<Role, number> = { p: 2, n: Math.sqrt(5), b: Math.sqrt(18), r: 4, q: 7, k: 1 }
const kinds: Reaction[] = [
  'slap', 'dodge', 'mock', 'rude', 'glare', 'check', 'alarm',
  'cheer', 'mate', 'shuffle', 'parcel', 'talk', 'select',
]
const specs: MoveSpec[] = roles.flatMap(role => Array.from({ length: variantCount(role) }, (_, variant) =>
  ({ role, distance: distance[role], seed: 43, variant })))
const duets = roles.flatMap(role => roles.filter(r => r !== 'k').map(captured =>
  ({ role, captured, distance: distance[role], seed: 43 })))
const frames = Array.from({ length: 121 }, (_, i) => i / 120)

function safe(p: Pose, permission: 'kiss' | 'rude' | 'clean' = 'clean') {
  const all = [
    p.advance, p.side, p.lift, p.scale, p.stretch, p.aim,
    p.yaw, p.pitch, p.roll, p.headYaw, p.headPitch, p.headRoll, p.blink,
    p.left.x, p.left.y, p.left.z, p.left.scale, p.left.roll,
    p.right.x, p.right.y, p.right.z, p.right.scale, p.right.roll,
  ]
  assert.ok(all.every(Number.isFinite))
  assert.ok(p.advance > -1e-8 && p.advance < 1 + 1e-8)
  assert.ok(p.aim >= 0 && p.aim <= 1)
  assert.ok(p.blink >= 0 && p.blink <= 1)
  assert.ok(p.lift >= 0 && p.lift <= 2.72)
  assert.ok(p.stretch >= .44 && p.stretch <= 1.46)
  assert.ok(p.scale >= 0 && p.scale < 1.26)
  for (const glove of [p.left, p.right]) {
    assert.ok(glove.scale > 0 && glove.scale < 1.6)
    if (permission !== 'rude') assert.notEqual(glove.gesture, 'rude')
  }
  if (permission !== 'kiss') assert.notEqual(p.face, 'kiss')
}

test('each role has twelve regular moves and can replay all story moves with variation', () => {
  const names = new Set(specs.map(moveName))
  assert.equal(names.size, ordinaryMoves)
  for (const role of roles) {
    assert.equal(rotationSize(role),12)
    assert.equal(variantCount(role),routinesByRole[role])
    const choices = Array.from({ length: 256 }, (_, seed) =>
      moveVariant({ role, distance: distance[role], seed }))
    assert.equal(new Set(choices).size, rotationSize(role))
    const paths = new Set(specs.filter(s => s.role === role).map(spec =>
      JSON.stringify([.17, .34, .54, .78].map(t => sampleMove(spec, t)))))
    assert.equal(paths.size, variantCount(role))
  }
  for (const spec of specs) {
    const poses = new Set(seeds.map(seed => JSON.stringify(sampleMove({ ...spec, seed }, .44))))
    assert.ok(poses.size >= 4, moveName(spec))
  }
})

test('quiet movement stays bounded and legible, including clipped times', () => {
  for (const routine of specs) {
    for (const seed of seeds) {
      const spec = { ...routine, seed }
      assert.deepEqual(sampleMove(spec, -.1), restPose())
      assert.deepEqual(sampleMove(spec, 3), restPose(1))
      let prior = restPose()
      for (const t of frames) {
        const p = sampleMove(spec, t)
        safe(p)
        assert.ok(Math.abs(p.side) <= .268, moveName(spec))
        assert.ok(Math.abs(p.advance - prior.advance) < .073, moveName(spec))
        assert.ok(Math.abs(p.lift - prior.lift) < .215, moveName(spec))
        prior = p
      }
      assert.ok(moveDuration(spec) >= 500 && moveDuration(spec) < 1090)
    }
  }
})

test('the hussar clears the middle of the L, in both quiet moves and captures', () => {
  for (const routine of [...specs, ...duets].filter(m => m.role === 'n')) {
    for (const seed of seeds) for (const t of frames) {
      const p = sampleMove({ ...routine, seed }, t)
      if (p.advance > .25 && p.advance < .75) assert.ok(p.lift > 1.2,
        moveName(routine) + ' at ' + t + ', height ' + p.lift)
    }
  }
})

test('all thirty legal ordered pair scenes animate two different actors and retire the victim', () => {
  assert.equal(duets.length, 30)
  const names = new Set(duets.map(captureName))
  assert.equal(names.size, 30)
  assert.ok(!names.has(undefined))
  const pairs = new Set()
  for (const spec of duets) {
    assert.deepEqual(sampleMove(spec, 0), restPose())
    assert.deepEqual(sampleMove(spec, 1), restPose(1))
    assert.deepEqual(sampleVictim(spec, 0), restPose())
    assert.equal(sampleVictim(spec, contactAt).scale, 1)
    assert.equal(sampleVictim(spec, .8).scale, 0)
    assert.equal(sampleVictim(spec, 1).scale, 0)
    const pair = [sampleMove(spec, contactAt), sampleVictim(spec, contactAt)]
    assert.notDeepEqual(pair[0], pair[1])
    pairs.add(JSON.stringify(pair))
    let lastScale = 1
    for (const t of frames) {
      const mover = sampleMove(spec, t)
      const partner = sampleVictim(spec, t)
      safe(mover)
      safe(partner)
      assert.ok(partner.scale <= lastScale)
      lastScale = partner.scale
      assert.ok(Math.abs(partner.side) < .73)
    }
  }
  assert.equal(pairs.size, 30)
})

test('flirting is explicit and confined to the two matching pair scenes', () => {
  for (const pair of duets) {
    const spec = { ...pair, cheeky: true }
    const allowed = (spec.role === 'q' && spec.captured === 'n') || (spec.role === 'n' && spec.captured === 'q')
    let kissed = false
    for (const t of frames) {
      for (const actor of [sampleMove(spec, t), sampleVictim(spec, t)]) {
        safe(actor, allowed ? 'kiss' : 'clean')
        if (actor.face === 'kiss') kissed = true
      }
    }
    assert.equal(kissed, allowed)
    assert.equal(captureName(spec) !== captureName(pair), allowed)
  }
})

test('every Chess960 king and rook crossing has vertical clearance, including swaps and stationary pieces', () => {
  for (let k = 1; k <= 6; k++) for (let r = 0; r <= 7; r++) {
    if (r === k) continue
    const toK = r < k ? 2 : 6
    const toR = r < k ? 3 : 5
    const spec: MoveSpec = { role: 'k', seed: k * 8 + r, distance: Math.abs(toK - k), special: 'castle960' }
    for (const t of frames) {
      const king = sampleMove(spec, t)
      const rook = samplePartner(spec, t)
      safe(king)
      safe(rook)
      const gap = Math.abs(k + (toK - k) * king.advance - r - (toR - r) * rook.advance)
      if (gap < .84) assert.ok(king.lift - rook.lift > 1, JSON.stringify({ t, k, r, gap }))
    }
    assert.deepEqual(samplePartner(spec, 0), restPose())
    assert.deepEqual(samplePartner(spec, 1), restPose(1))
    assert.notDeepEqual(sampleMove(spec, .493), sampleMove({ ...spec, special: 'castle' }, .493))
  }
})

test('bughouse drops unfold at destination, promotions hide the costume swap, pass-by has its own track', () => {
  for (const role of roles.filter(r => r !== 'k')) for (const seed of seeds) {
    const drop: MoveSpec = { role, seed, distance: 0, special: 'drop' }
    const promotion: MoveSpec = { role: 'p', seed, distance: 1, special: 'promotion' }
    for (const t of frames) {
      const parcel = sampleMove(drop, t)
      assert.equal(parcel.advance, 1)
      safe(parcel)
      safe(sampleMove(promotion, t))
      safe(sampleMove({ ...promotion, captured: role }, t))
    }
    assert.equal(sampleMove(drop, 0).scale, 0)
    assert.equal(sampleMove(drop, dropAt).scale, 1)
    assert.ok(sampleMove(drop, dropAt).stretch < 1)
    assert.deepEqual(sampleMove(drop, 1), restPose(1))
    assert.equal(sampleMove(promotion, promotionAt).scale, 0)
    assert.equal(sampleMove({ ...promotion, captured: role }, promotionAt).scale, 0)
    assert.deepEqual(sampleMove(promotion, 1), restPose(1))
  }
  const pass: MoveSpec = { role: 'p', captured: 'p', seed: 1, distance: Math.sqrt(2), special: 'enPassant' }
  assert.notEqual(captureName(pass), captureName({ ...pass, special: undefined }))
  assert.equal(sampleVictim(pass, .8).scale, 0)
  assert.deepEqual(sampleMove(pass, 1), restPose(1))
})

test('reaction performances begin and end in place and reserve the rude hand for its opt-in cue', () => {
  for (const kind of kinds) {
    assert.ok(reactionDuration(kind) > 0)
    for (const role of roles) for (const seed of seeds) {
      assert.deepEqual(sampleReaction(kind, role, seed, 0), restPose())
      assert.deepEqual(sampleReaction(kind, role, seed, 1), restPose())
      for (const t of frames) {
        const p = sampleReaction(kind, role, seed, t)
        safe(p, kind === 'rude' ? 'rude' : 'clean')
        assert.equal(p.advance, 0)
        assert.equal(p.side, 0)
      }
    }
  }
  for (const side of [-1, 1] as const) {
    const show = sampleReaction('rude', 'p', 12, .31, side)
    const regret = sampleReaction('rude', 'p', 12, .674, side)
    assert.equal((side > 0 ? show.right : show.left).gesture, 'rude')
    assert.equal(regret.left.gesture, 'open')
    assert.equal(regret.right.gesture, 'open')
    assert.equal(sampleReaction('glare', 'q', 9, .54, side).face, 'angry')
    assert.ok(sampleReaction('dodge', 'p', 3, .42, side).stretch < .6)
    const whiff = sampleReaction('slap', 'p', 3, .42, side)
    assert.ok((side > 0 ? whiff.right : whiff.left).z > .53)
  }
})

test('reduced mode only slides and scales', () => {
  for (const base of [...specs, ...duets]) for (const special of [undefined, 'castle960', 'promotion', 'drop'] as const) {
    const spec = { ...base, special, reduced: true }
    assert.equal(moveDuration(spec), 160)
    for (const t of [0, .25, .5, .75, 1]) {
      for (const p of [sampleMove(spec, t), sampleVictim(spec, t), samplePartner(spec, t)]) {
        safe(p)
        assert.deepEqual(p, { ...restPose(p.advance), scale: p.scale })
      }
    }
  }
})

test('samples are independent of evaluation order and return no mutable shared poses', () => {
  for (const spec of [...specs, ...duets]) {
    const first = sampleMove(spec, .55)
    const disposable = sampleMove(spec, .55)
    disposable.right.x = 999
    disposable.yaw = -444
    sampleMove(spec, .702)
    sampleMove(spec, .297)
    assert.deepEqual(sampleMove(spec, .55), first)
    assert.notDeepEqual(first, disposable)
  }
  for (const role of roles) for (const seed of seeds) for (let t = 0; t < 45; t += .077) {
    const p = sampleIdle(role, seed, t)
    safe(p)
    assert.equal(p.advance, 0)
    assert.equal(p.lift, 0)
    assert.ok(Math.abs(p.stretch - 1) < .011)
  }
})
