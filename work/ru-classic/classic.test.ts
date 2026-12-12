import test from 'node:test'
import assert from 'node:assert/strict'
import { createPosition } from '../chess'
import { companyFor } from '../writers-room/cast'
import { captures, flirt } from '../writers-room/captures'
import * as repertoire from '../writers-room/repertoire'
import { rivals, conversation } from '../writers-room/rivals'
import type { Script } from '../writers-room/scripts'
import { classicRu } from './index'
import { namesRu } from './names'

function plays(section: unknown): Script[] {
  if (!section || typeof section !== 'object') return []
  if ('line' in section) return [section as Script]
  return Object.values(section).flatMap(plays)
}

const cast = Array.from(companyFor([createPosition('bughouse'), createPosition('bughouse', 518, 'B')]).values())
const scripts = plays([repertoire, captures, flirt, rivals])

test('Russian classic catalogue matches every runtime string in both companies', () => {
  const keys = new Set(cast.flatMap(actor => Object.values(actor)))
  for (const { line, reply, callback } of scripts) {
    keys.add(line)
    if (reply) keys.add(reply)
    if (callback) keys.add(callback)
  }
  assert.deepEqual(new Set(cast.map(actor => actor.name)), new Set(Object.keys(namesRu)))
  assert.deepEqual(keys, new Set(Object.keys(classicRu)))
  assert.equal(keys.size, new Set(Object.values(classicRu)).size)
  for (const en of keys) {
    const ru = classicRu[en]
    assert.equal(ru, ru.trim(), en)
    assert.match(ru, /[а-яё]/iu, en)
    // Chess files use Latin letters in Russian notation.
    assert.doesNotMatch(ru.replace('вертикали h.', ''), /[a-z]/iu, en)
  }
})

test('The short exchanges, callbacks and profile lines fit the classic caption limits', () => {
  const lines = scripts.flatMap(({ line, reply, callback }) => [line, reply, callback])
  for (const { line, reply } of scripts) {
    assert.ok(classicRu[line].length + (reply ? classicRu[reply].length : 0) <= 68, line)
  }
  for (const { name, bio, sample, move, takes, exits } of cast) {
    assert.equal(classicRu[name], namesRu[name])
    assert.ok(classicRu[bio].length <= 58, bio)
    lines.push(sample, move, takes, exits)
  }
  for (const en of lines) {
    if (en) assert.ok(classicRu[en].length <= 42, en)
  }
})

test('Russian strong expressions stay in opt-in scenes', () => {
  const strong = new Set(scripts.filter(script => script.language)
    .flatMap(({ line, reply, callback }) => [line, reply, callback]))
  const restricted = /(?<![а-яё])(?:блин|дерьм|засран|задниц|обдела|охрен|стерва|сволоч|хер|хрен|ч[её]рт|гр[её]бан|скотин)|мать твою|твою мать/iu
  for (const [en, ru] of Object.entries(classicRu)) {
    if (!strong.has(en)) assert.doesNotMatch(ru, restricted, en)
  }
})

test('Rival exchanges keep both actors and their lines when either one takes the other', () => {
  for (const [first, partners] of Object.entries(rivals)) {
    for (const [second, script] of Object.entries(partners)) {
      assert.ok(namesRu[first] && namesRu[second])
      assert.ok(script.reply)
      const a = conversation(first, second)!
      const b = conversation(second, first)!
      assert.equal(a.lead, 'actor')
      assert.equal(b.lead, 'other')
      assert.equal(classicRu[a.line], classicRu[b.line])
      assert.equal(classicRu[a.reply!], classicRu[b.reply!])
    }
  }
})
