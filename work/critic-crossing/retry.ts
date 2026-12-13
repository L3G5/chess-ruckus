import assert from 'node:assert/strict'
import { Director } from '../writers-room'
import { proposeDelivery } from '../../src/game/couriers'
import { record } from '../../src/game/remarks'
import { retryCrossing } from './fixtures'

const opts = {frequency: 'often', language: false, cheeky: false, antics: true} as const
for (const target of [1, 0] as const) for (const role of ['p', 'n', 'b', 'r', 'q'] as const) {
  const {match, id, kingId, first, repeat, retry} = retryCrossing(role, target)
  assert.ok(match.turns.every(t => !t.result.status.check && !t.result.status.over))
  const director = new Director(match.initial, () => 0)
  for (const i of [first, repeat, retry]) {
    const turn = match.turns[i]
    const cue = proposeDelivery(match.turns, turn, opts)!
    const scene = turn.scene = director.afterMove(turn.before, turn.result, i + 1, opts,
      false, undefined, false, undefined, undefined, undefined, cue)
    // Emulate an occupied Bubbles.say() rejecting only the first repeat.
    turn.remarks = scene && i !== repeat ? record(scene, i + 1, p => director.actor(p)) : []
    const act = scene?.exchange
    console.log(id, kingId, i, turn.result.san, cue, 'cast', act?.key, act?.row, 'lines', turn.remarks.length)
    if (i !== first) assert.deepEqual(cue, {key: 'repeat' + role.toUpperCase(), row: 0})
    assert.equal(act?.key, cue.key, 'a rejected callback must survive to the next eligible encounter')
    assert.equal(act?.row, 0)
    assert.deepEqual(act?.cast.map(piece => piece.id), [id, kingId])
  }
}
