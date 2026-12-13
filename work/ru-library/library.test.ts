import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { catalogue, scriptsFor } from '../../src/library/catalogue'
import { billing } from '../../src/library/find'
import { defaults } from '../../src/game/options'
import { captureName } from '../choreography'
import { encoreScripts } from '../encore-writing'
import { gagLines } from '../gag-lines'
import { classicRu } from '../ru-classic'
import { medievalRu } from '../ru-medieval'
import { modernRu } from '../ru-modern'
import { libraryRu } from './index'
import { captureTranslations } from '../russian-comedy/pairs'

const dictionary = { ...classicRu, ...medievalRu, ...modernRu, ...libraryRu, ...captureTranslations }
const styles = ['court', 'festival', 'medieval', 'modern'] as const
// This catalogue handles the original releases. New bilingual shows supply their own strings.
const ids = new Set(readFileSync(new URL('titles.ru', import.meta.url), 'utf8')
  .trim().split(/\n+/).map(line => line.split('|')[0]))
const clips = catalogue(true).filter(clip => ids.has(clip.id) || clip.solo || clip.duo)

test('All original library entries have Russian titles and billing, including repeats and joined actor names', () => {
  assert.equal(clips.length, 299)
  for (const clip of clips) {
    assert.ok(libraryRu[clip.name], clip.name)
    assert.ok(libraryRu[billing(clip)], billing(clip))
    if (clip.duo) assert.equal(libraryRu[clip.name], clip.duo.map(name => classicRu[name]).join(' и '))
  }
  const passing = captureName({ role: 'p', captured: 'p', special: 'enPassant', seed: 0, distance: 1 })!
  assert.ok(libraryRu[passing])
  assert.equal(libraryRu['Pawn takes Knight'], 'Пешка берёт коня')
  assert.equal(libraryRu['Bishop takes Queen'], 'Слон берёт ферзя')
  assert.equal(libraryRu['White pawn · Board B'], 'Белая пешка · Доска B')
  assert.equal(libraryRu['Black king · Board A'], 'Чёрный король · Доска A')
})

test('Every conversation, solo and move-library script has a Russian version for all four original styles', () => {
  const options = defaults()
  for (const style of styles) {
    for (const clip of clips) {
      const scripts = scriptsFor(clip, { ...options, style, language: true, cheeky: true })
      for (const cue of scripts) {
        for (const en of [cue.line, cue.reply, cue.callback]) {
          if (!en) continue
          const ru = dictionary[en]
          assert.ok(ru, style + ' ' + clip.id + ' ' + en)
          assert.match(ru, /[а-яё]/iu)
          assert.ok(ru.length <= 42, ru)
        }
      }
    }
  }
})

test('Additional dialogue is distinct, short and preserves the optional strong language setting', () => {
  const seen = new Set<string>()
  const plays = Object.values(encoreScripts).flatMap(actors => Object.values(actors).flat())
  for (const kind of ['slap', 'mock'] as const) {
    for (const variant of [1, 2] as const) {
      for (const style of ['court', 'medieval', 'modern'] as const) plays.push(...gagLines(kind, variant, style))
    }
  }
  assert.equal(plays.length, 186)
  const strong = /(?<![а-яё])(?:блин|дерьм|засран|задниц|обдела|охрен|стерва|сволоч|хер|хрен|чёрт|чертов|гр[её]бан|скотин|гадина)|мать (?:твою|вашу)|твою мать/iu
  for (const cue of plays) {
    assert.ok(cue.reply)
    const [line, reply] = [libraryRu[cue.line], libraryRu[cue.reply]]
    assert.ok(line.length + reply.length <= 68, line + ' / ' + reply)
    assert.equal(strong.test(line + ' ' + reply), Boolean(cue.language), cue.line + ' / ' + cue.reply)
    for (const text of [line, reply]) {
      assert.ok(!seen.has(text), text)
      seen.add(text)
    }
  }
})
