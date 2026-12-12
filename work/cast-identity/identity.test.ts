import assert from 'node:assert/strict'
import test from 'node:test'
import { createPosition, play, transfer } from '../chess/index'
import { appearanceKey, companyFor } from '../writers-room/cast'
import { portraitIndex, recastPhotos } from '../../src/ui/portraits'

test('every Chess960 cast keeps all 32 Classic portraits and photos by name', () => {
  const classic = createPosition()
  const original = companyFor(classic)
  const photos = new Map([...original].map(([id, actor]) => [id, actor.name]))
  const slots = new Map<string,number>()
  for (const p of classic.board) if (p) {
    assert.equal(appearanceKey(p), p.id)
    slots.set(p.id, portraitIndex(p))
  }
  assert.equal(new Set(slots.values()).size, 32)
  photos.set('B:b1', 'Perry')
  for (let i = 0; i < 960; i++) {
    const initial = createPosition('chess960', i)
    for (const p of initial.board) if (p) Object.freeze(p)
    const cast = companyFor(initial)
    const draft = recastPhotos(photos, classic, initial)
    for (const p of initial.board) if (p) {
      const key = appearanceKey(p)
      assert.equal(original.get(key), cast.get(p.id))
      assert.equal(portraitIndex(p), slots.get(key))
      assert.equal(draft.get(p.id), cast.get(p.id)!.name)
    }
    assert.equal(draft.get('B:b1'), 'Perry')
    assert.deepEqual(recastPhotos(draft, initial, classic), photos)
  }
})

test('two actors sharing the same starting ID can coexist in a game and a preview', () => {
  const live = createPosition('chess960', 0)
  const draft = createPosition('chess960', 4)
  companyFor(live)
  companyFor(draft)
  const basil = live.board[1]!, hush = draft.board[1]!
  assert.equal(basil.id, hush.id)
  assert.equal(basil.role, hush.role)
  assert.equal(appearanceKey(basil), 'A:f1')
  assert.equal(appearanceKey(hush), 'A:c1')
  const opened = play(live, {from:10,to:26}).position
  assert.equal(appearanceKey(opened.board[1]!), 'A:f1')
})

test('a transferred actor keeps the partner board appearance and ID', () => {
  const home = createPosition('bughouse')
  const partner = createPosition('bughouse', 518, 'B')
  const cast = companyFor([home, partner])
  const reserve = transfer(home, partner.board[1]!)
  const dropped = play(reserve, {from:null, to:18, drop:'n', dropId:'B:b1'}).position.board[18]!
  assert.equal(dropped.id, 'B:b1')
  assert.equal(appearanceKey(dropped), 'B:b1')
  assert.equal(cast.get(dropped.id)!.name, 'Perry')
  assert.notEqual(appearanceKey(dropped), appearanceKey(home.board[1]!))
})
