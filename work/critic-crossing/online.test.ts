import test from 'node:test'
import assert from 'node:assert/strict'
import type { Match } from '../../src/game/match'
import { Room } from '../../src/online/room'
import { Table, rulesFor, seat, where, type Action, type Seat } from '../../src/online/table'
import { crossing, crowdedPocket, crownBack } from './fixtures'
import { inBlack, routes } from './routes'

function replay(reference: Match, team = false) {
  const rules = rulesFor({...reference.options, lineup: team ? 'team' : 'four'})
  let table = new Table(rules)
  const guests = new Map<Seat, Room>()
  const members = table.people.filter(who => who !== rules.host).map((_, i) => String(i + 1).repeat(24))
  for (const key of members) {
    const who = table.arrive(key)!
    // Stay entirely in memory. Feed the same ordered JSON payload as a
    // channel would to each guest without starting a transport.
    guests.set(who, Room.join('fixture'))
  }
  assert.ok(table.ready)
  assert.equal(table.act(rules.host, {type:'start'}), 'ok')
  const serialise = <T>(object: T): T => JSON.parse(JSON.stringify(object))
  function sync(all = false) {
    for (const [who, room] of guests) {
      const offset = all ? 0 : room.record?.turns.length ?? 0
      const packet = serialise(table.snapshot(who, offset))
      room['update'](packet)
      const guest = room.record!
      assert.equal(guest.view, where(who))
      assert.deepEqual(guest.positions, table.match.positions)
      assert.equal(guest.turns.length, table.match.turns.length)
      assert.deepEqual(guest.turns.at(-1), table.match.turns.at(-1))
    }
  }
  sync()
  const end = reference.turns.length - 1
  for (const [i, turn] of reference.turns.entries()) {
    const {board, before, result} = turn
    const who = seat(board, before.turn)
    const action: Action = {type:'play', round:table.round, ply:table.match.moves(board).length, move:serialise(result.move)}
    if (table.people.includes(who)) {
      assert.equal(table.act(who, action), 'ok')
      assert.equal(table.act(who, action), 'stale')
    } else {
      assert.ok(table.bot(board, action.move))
    }
    assert.deepEqual(table.match.positions, turn.positions)
    assert.deepEqual(table.match.last(board)?.result, result)
    sync()

    // Rebuild the host from serialized moves with the last piece still in
    // reserve. Reconnect guests using the complete record before the drop.
    if (i === end - 1) {
      const original = table
      table = Table.restore(serialise(table.save()))
      assert.deepEqual(table.match.turns, original.match.turns)
      assert.equal(table.ready, false)
      for (const key of members) assert.equal(table.arrive(key), original.find(key))
      assert.ok(table.live)
      sync(true)
    }
  }
  const saved = Table.restore(serialise(table.save()))
  assert.deepEqual(saved.match.positions, reference.positions)
  assert.deepEqual(saved.match.turns, table.match.turns)
  for (const guest of guests.values()) assert.deepEqual(guest.record!.turns, saved.match.turns)
}

test('four-seat host, live guest deltas and full guest reconnect keep actor IDs, pockets and shared seeds', () => {
  for (const reference of routes()) replay(reference)
})

test('human and bot seats replay identical courier paths in both directions', () => {
  for (const target of [0, 1] as const) {
    for (const fixture of [crowdedPocket(target), crownBack('n', target), crossing('r', target)]) {
      replay(fixture.match, true)
      replay(inBlack(fixture.match), true)
    }
  }
})
