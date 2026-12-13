import { test } from 'node:test'
import assert from 'node:assert/strict'
import { companyFor } from '../writers-room/cast'
import { createPosition } from '../chess'
import { rivals } from '../writers-room/rivals'
import type { Script } from '../writers-room/scripts'
import { productionFor } from '../eras'
import { classicRu } from '../ru-classic'


function collect(group: unknown): Script[] {
  if (typeof group !== 'object' || !group) return []
  return 'line' in group ? [group as Script] : Object.values(group).flatMap(collect)
}

export function checkEra(era: 'medieval' | 'modern', catalog: Record<string,string>) {
  const show = productionFor(era)
  const profiles = [...companyFor([createPosition('bughouse'), createPosition('bughouse', 518, 'B')]).values()]
    .map(actor => show.performer(actor))
  const plays = collect([show.book, show.captures, show.flirt])
  for (const [actor, partners] of Object.entries(rivals)) {
    for (const partner of Object.keys(partners)) plays.push(show.conversation(actor, partner)!)
  }
  const text = { ...classicRu, ...catalog }

  test(era + ' keeps consistent Russian text in scripts, both casts, and shared original lines', () => {
    const entries: string[] = profiles.flatMap(actor => Object.values(actor))
    for (const { line, reply, callback } of plays) {
      entries.push(line)
      if (reply) entries.push(reply)
      if (callback) entries.push(callback)
    }
    assert.equal(plays.length, 560)
    assert.equal(entries.length, 1176)
    assert.deepEqual(entries.filter(key => !text[key]), [])
    assert.deepEqual(Object.keys(catalog).filter(key => !entries.includes(key)), [])
    assert.equal(entries.length, new Set(entries.map(key => text[key])).size)
    for (const [en, ru] of Object.entries(catalog)) {
      if (classicRu[en]) assert.equal(ru, classicRu[en])
      assert.match(ru, /[а-яё]/iu, en)
      assert.doesNotMatch(ru, /[a-z]|\s{2,}|\s[,.!?…]|\.{2}/iu, en)
    }
  })

  test(era + ' keeps short speeches and strong expressions in opt-in scripts only', () => {
    const restricted = /(?<![а-яё])(?:блин|дерьм|засран|задниц|обдела|охрен|стерва|сволоч|хер|хрен|чёрт|чертов|гр[её]бан|скотин)|мать (?:твою|вашу)|твою мать/iu
    function check(key: string, strong = false, bio = false) {
      const ru = text[key]
      assert.ok(ru.length <= (bio ? 58 : 42), key + ' → ' + ru)
      if (!strong) assert.doesNotMatch(ru, restricted, key)
    }
    for (const { name, bio, sample, move, takes, exits } of profiles) {
      assert.equal(catalog[name], classicRu[name])
      check(bio, false, true)
      for (const line of [sample, move, takes, exits]) check(line)
    }
    for (const { line, reply, callback, language } of plays) {
      check(line, language)
      if (reply) {
        check(reply, language)
        assert.ok(text[line].length + text[reply].length <= 68, line + ' / ' + reply)
      }
      if (callback) check(callback, language)
    }
  })
}
