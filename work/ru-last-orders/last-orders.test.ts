import assert from 'node:assert/strict'
import test from 'node:test'
import { Vector3 } from 'three'
import { captureName, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, mirror, opposite } from '../choreography/motion'
import { StageProps } from '../props'
import { actor, studio, styles } from '../ru-door-knock/model'
import { land, latch, rail, release, seat, step } from './marks'

const scene:MoveSpec = { role:'n', captured:'r', seed:42, distance:Math.sqrt(5) }

test('Last orders gives the horse a ride and the keeper another turn at full size', () => {
  assert.equal(captureName(scene), 'Last orders')
  for (const cameraSide of [1, -1, undefined] as const) for (const seed of [41,42]) {
    const spec = { ...scene, cameraSide, seed }
    const near = cameraSide ?? mirror(seed)
    assert.equal(glove(sampleVictim(spec,latch),near).gesture,'open')
    const start = sampleMove(spec,step)
    assert.ok(start.advance < .6 && start.lift > 1.5)
    assert.ok(sampleMove(spec,.416).stretch < .85)
    const wave = sampleMove(spec,.49)
    assert.ok(wave.side * near > 1)
    assert.equal(glove(wave,near).gesture,'open')
    assert.equal(wave.face,'smile')
    assert.ok(sampleMove(spec,release).forward! > 1)
    const stop = sampleVictim(spec,.645)
    assert.equal(stop.scale,1)
    assert.equal(stop.face,'oops')
    assert.ok(Math.abs(stop.yaw - sampleVictim(spec,release).yaw) > Math.PI)
    assert.ok(sampleMove(spec,.645).lift > 1.3)
    assert.equal(sampleVictim(spec,land).scale,0)
    assert.equal(sampleMove(spec,land).advance,1)
    assert.equal(sampleMove(spec,land).lift,0)
    assert.equal(glove(sampleMove(spec,.85),near).gesture,'point')
  }
})

test('The base stays on the rotating pad from either side, including a backward seek', () => studio(() => {
  const props = new StageProps()
  for (const style of styles) for (const seed of [41,42]) {
    const rook = actor(style,seed===42 ? 56 : 0)
    for (const cameraSide of [-1, 1, undefined] as const) {
      const spec = { ...scene, style, cameraSide, seed }
      const near = cameraSide ?? mirror(seed)
      const angle = near * 2.35
      for (const t of [step,.416,.448,.47,.491,.523,release,.45,.49]) {
        const p = sampleVictim(spec,t)
        rook.pose(p,angle,.34,near*Math.PI-angle,1)
        rook.root.updateMatrixWorld(true)
        props.clear()
        props.update(spec,t,rook,p,style,true,angle)
        props.root.updateMatrixWorld(true)
        const gate = props.root.getObjectByName('Turnstile')!
        assert.ok(props.root.visible && gate.parent!.visible)
        const pad = new Vector3(0,rail,seat).applyMatrix4(gate.matrixWorld)
        const n = sampleMove(spec,t)
        const z = (n.advance-1)*scene.distance+(n.forward??0)
        assert.ok(Math.hypot(pad.x-n.side,pad.z-z)<.0001,JSON.stringify({pad,side:n.side,z,spec,t}))
        // A bank lifts the foot centre slightly as the rim takes the load.
        assert.ok(Math.abs(pad.y-n.lift)<.025)
        assert.ok(pad.y>1.57)
      }
      const muted = { ...spec, reduced:true }
      props.update(muted,.5,rook,sampleVictim(muted,.5),style,true)
      assert.equal(props.root.visible,false)
      assert.equal(sampleMove(muted,.5).lift,0)
    }
    rook.dispose()
  }
  props.dispose()
}))

test('A crowded rank keeps the landing small and the jump above the hats', () => {
  for (const style of styles) for (const cameraSide of [-1,1] as const) {
    const busy = { ...scene, style, cameraSide, crowded:true, photo:true }
    const roomy = { ...busy, crowded:false }
    const side = opposite(cameraSide)
    assert.ok(Math.abs(glove(sampleMove(busy,.765),side).x)
      < Math.abs(glove(sampleMove(roomy,.765),side).x))
    for (let i=1;i<1000;i++) {
      const n = sampleMove(busy,i/1000)
      if (n.advance>.25 && n.advance<.75) assert.ok(n.lift>1.4)
      if (i>410 && i<621) assert.ok(n.lift>1.4)
    }
  }
})
