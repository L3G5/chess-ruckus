import assert from 'node:assert/strict'
import test from 'node:test'
import { Vector3 } from 'three'
import { captureName, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, opposite } from '../choreography/motion'
import { gap, studio, styles } from '../ru-door-knock/model'
import { setup } from './fixture'

test('Noise complaint passes the shush from the rook to the startled bishop', () => {
  for (const cameraSide of [-1, 1] as const) for (const photo of [true, false]) {
    for (const distance of [1, 2, 7]) for (const style of styles) for (const seed of [41, 42]) {
      const far = opposite(cameraSide)
      const spec: MoveSpec = {role:'r', captured:'b', distance, style, photo, cameraSide, seed, propSide:far}
      const rook = (t:number) => sampleMove(spec,t)
      const bishop = (t:number) => sampleVictim(spec,t)
      assert.equal(captureName(spec), 'Noise complaint')
      assert.equal(glove(bishop(.235),far).gesture, 'open')
      // The large portrait clears a spectator's hat with a shallower dip.
      const clearance = photo && style==='festival'
      assert.ok(rook(.419).stretch > rook(.489).stretch + (clearance ? .18 : .25))
      assert.ok(rook(.489).pitch > rook(.419).pitch + (clearance ? .21 : .25))
      for (const t of [.374,.419,.457,.486,.505]) {
        assert.equal(glove(rook(t),cameraSide).gesture, 'point')
        assert.notEqual(glove(rook(t),far).gesture, 'point')
        assert.notEqual(glove(bishop(t),far).gesture, 'point')
        assert.equal(rook(t).advance, rook(.248).advance)
      }
      assert.ok(bishop(.457).lift < .025)
      assert.ok(bishop(.512).lift > .45)
      assert.equal(bishop(.512).face, 'shock')
      assert.equal(bishop(.559).blink, 1)
      assert.ok(bishop(.559).stretch < .95)
      for (const t of [.574,.603,.626,.654]) {
        assert.equal(glove(bishop(t),far).gesture, 'point')
        assert.notEqual(glove(bishop(t),cameraSide).gesture, 'point')
        assert.notEqual(glove(rook(t),cameraSide).gesture, 'point')
        assert.equal(bishop(t).scale, 1)
      }
      const cover = rook(.626)
      assert.equal(cover.face, 'scared')
      assert.equal(cover.blink, 1)
      assert.equal(cover.left.gesture, 'open')
      assert.equal(cover.right.gesture, 'open')
      assert.ok(glove(cover,cameraSide).y > .24)
      assert.ok((rook(.657).lookY ?? 0) > .9)
      assert.ok((glove(rook(.708),cameraSide).x - glove(cover,cameraSide).x) * cameraSide > .14)
      assert.equal(bishop(.742).scale, 0)
      assert.equal(rook(.795).advance, 1)
      assert.deepEqual(rook(1), restPose(1))
      assert.deepEqual(rook(.626), cover)
      spec.reduced = true
      assert.equal(glove(rook(.457),cameraSide).gesture, 'fist')
      assert.equal(bishop(.559).scale, 0)
    }
  }
})

test('Both index fingers rise clear of the collar and stay on their own side', () => studio(() => {
  for (const style of styles) for (const side of [-1,1] as const) for (const photo of [true,false]) {
    const {pose, lead, partner, props, dispose} = setup(style, side, side===1?42:41, photo, photo)
    try {
      const front = lead.handAnchor(side)
      const answer = partner.handAnchor(opposite(side))
      let point = new Vector3()
      for (const t of [.374,.419,.457,.486,.512,.559,.574,.603,.626,.654,.708,.731]) {
        pose(t)
        const d = gap(lead.root,partner.root)
        assert.ok(d.dist>0, [style,side,photo,t,d.dist].join(' '))
        assert.ok(!props.root.children.some(m=>m.visible))
        if (t===.457) {
          point = front.getWorldPosition(new Vector3())
          assert.ok(point.y > .375)
        }
        if (t===.603) assert.ok(answer.getWorldPosition(new Vector3()).y > .5)
      }
      pose(.457,true)
      assert.ok(front.getWorldPosition(new Vector3()).distanceTo(point) < 1e-9)
      pose(.795)
      assert.equal(partner.root.visible,false)
    } finally {
      dispose()
    }
  }
}))
